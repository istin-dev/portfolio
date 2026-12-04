/**
 * Mutable scroll values written by GSAP ScrollTrigger (scrubbed) and read every frame
 * by the WebGL scene. A plain object avoids React re-renders on scroll.
 */
export const scrollState = {
  /** 0 → 1 over the whole page */
  progress: 0,
  /** 0 while the hero is on screen → 1 once it has scrolled away */
  heroOut: 0,
  /** 0 → 1 → 0 as the skills section enters and leaves */
  skillsIn: 0,
  /** 0 → 1 → 0 around the contact section */
  contactIn: 0,
}
