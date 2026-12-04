"""Local portrait pipeline (fully offline after the first model download).

  photo -> clean-up (denoise, local contrast, sharpen)
        -> BiRefNet-portrait matte (hair-accurate)
        -> edge defringe (removes background colour bleeding into edges)
        -> head-and-shoulders crop with soft bottom fade
        -> RGBA WebP + pseudo depth map (for 3D relief in the particle portrait)

Usage:  tools/.venv/Scripts/python.exe -I tools/process_portraits.py [model]
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "source" / "3.png"
OUT = ROOT.parent / "site" / "public" / "img"
OUT.mkdir(parents=True, exist_ok=True)

MODEL = sys.argv[1] if len(sys.argv) > 1 else "birefnet-portrait"
CROP_FRACTION = 0.6  # keep the top 60% of the subject: head, shoulders, chest
OUT_HEIGHT = 1600


def enhance(bgr: np.ndarray) -> np.ndarray:
    # remove JPEG / messaging-app compression noise while keeping edges
    den = cv2.fastNlMeansDenoisingColored(bgr, None, 2.5, 2.5, 7, 21)
    # gentle local contrast on luminance only (keeps skin tones natural)
    lab = cv2.cvtColor(den, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    l = cv2.createCLAHE(clipLimit=1.15, tileGridSize=(4, 4)).apply(l)
    out = cv2.cvtColor(cv2.merge((l, a, b)), cv2.COLOR_LAB2BGR)
    # unsharp mask
    blur = cv2.GaussianBlur(out, (0, 0), 1.6)
    return cv2.addWeighted(out, 1.55, blur, -0.55, 0)


def clean_matte(alpha: np.ndarray) -> np.ndarray:
    a = alpha.astype(np.float32) / 255.0
    # keep only the largest connected region (drops stray background blobs)
    n, labels, stats, _ = cv2.connectedComponentsWithStats((a > 0.5).astype(np.uint8))
    if n > 2:
        keep = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        region = cv2.dilate((labels == keep).astype(np.uint8), np.ones((15, 15), np.uint8))
        a *= region
    # tighten the soft halo slightly, then feather by ~1px for smooth edges
    a = np.clip((a - 0.08) / 0.84, 0, 1)
    return cv2.GaussianBlur(a, (0, 0), 0.8)


def defringe(rgb: np.ndarray, a: np.ndarray) -> np.ndarray:
    """Replace colour at semi-transparent edges with colour pulled from the solid interior."""
    solid = (a > 0.97).astype(np.float32)
    rgbf = rgb.astype(np.float32)
    est = np.zeros_like(rgbf)
    num = rgbf * solid[..., None]
    den = solid.copy()
    for k in (5, 11, 21, 41):
        n_ = cv2.GaussianBlur(num, (0, 0), k / 3)
        d_ = cv2.GaussianBlur(den, (0, 0), k / 3)[..., None]
        fill = (est.sum(axis=2) == 0) & (d_[..., 0] > 1e-3)
        est[fill] = (n_ / np.maximum(d_, 1e-6))[fill]
    edge = (a < 0.97)[..., None]
    return np.where(edge, est, rgbf).clip(0, 255).astype(np.uint8)


def depth_map(a: np.ndarray) -> np.ndarray:
    """Rounded pseudo-depth from distance-to-silhouette: makes the bust read as a 3D volume."""
    mask = (a > 0.5).astype(np.uint8)
    d = cv2.distanceTransform(mask, cv2.DIST_L2, 5)
    # saturate at ~20% of the width: every part (head, neck, shoulders) gets the same
    # rounded edge and a full-height front, instead of the wide torso dominating
    cap = mask.shape[1] * 0.2
    d = np.minimum(d / cap, 1.0)
    d = np.sqrt(d)
    return (cv2.GaussianBlur(d, (0, 0), 24) * 255).astype(np.uint8)


def main() -> None:
    bgr = cv2.imread(str(SRC), cv2.IMREAD_COLOR)
    h, w = bgr.shape[:2]
    if h > 2600:
        bgr = cv2.resize(bgr, (round(w * 2600 / h), 2600), interpolation=cv2.INTER_AREA)
    print("enhancing", bgr.shape)
    bgr = enhance(bgr)
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)

    print("matting with", MODEL)
    session = new_session(MODEL)
    mask = remove(Image.fromarray(rgb), session=session, only_mask=True, post_process_mask=False)
    a = clean_matte(np.array(mask.convert("L")))
    rgb = defringe(rgb, a)

    # head-and-shoulders crop
    ys, xs = np.where(a > 0.3)
    top, bottom = ys.min(), ys.max()
    left, right = xs.min(), xs.max()
    crop_bottom = top + int((bottom - top) * CROP_FRACTION)
    pad = 16
    t, l, r = max(0, top - pad), max(0, left - pad), min(a.shape[1], right + pad)
    rgb, a = rgb[t:crop_bottom, l:r], a[t:crop_bottom, l:r]

    # soft fade at the bottom edge so the crop never looks cut off
    ch = a.shape[0]
    ramp = np.ones(ch, np.float32)
    fade = int(ch * 0.16)
    ramp[-fade:] = np.linspace(1, 0, fade) ** 1.4
    depth = depth_map(a)  # before the fade, so the bottom edge isn't treated as a silhouette
    a = a * ramp[:, None]
    scale = OUT_HEIGHT / ch
    size = (round(a.shape[1] * scale), OUT_HEIGHT)
    rgba = np.dstack([rgb, (a * 255).astype(np.uint8)])
    img = Image.fromarray(rgba, "RGBA").resize(size, Image.LANCZOS)
    img.save(OUT / "portrait-hero.webp", "WEBP", quality=92, method=6, alpha_quality=100)
    img.save(ROOT / "portrait-hero.png")
    Image.fromarray(depth).resize(size, Image.LANCZOS).save(OUT / "portrait-hero-depth.webp", "WEBP", quality=80)
    print("saved", size)


if __name__ == "__main__":
    main()
