# Istin B: 3D Portfolio

```
site/    React + Vite app (React Three Fiber, Drei, GSAP, Framer Motion)
```

## Run
```
cd site
npm run dev          # http://localhost:5173
npm run build        # production build → site/dist
npx playwright test  # builds, then tests desktop + mobile and writes screenshots/ 
```
Force a quality tier for testing: `?quality=high | medium | low`.

## Change content
All text, skills, projects and links live in `site/src/data.ts`.

## Hero 3D core
`site/src/three/MorphCore.tsx`: a particle core that follows the cursor, sends out a
shockwave on click, and morphs on scroll: sphere → DNA helix → torus knot → galaxy → sphere.
Shapes and scroll keyframes (`KEYS`) are at the top of the file.

## Performance
`site/src/lib/quality.ts` picks a tier from the GPU (discrete → high, integrated → medium,
phones/software → low): core particle count, star count, max DPR, shader effects.
Drei `PerformanceMonitor` lowers DPR at runtime if FPS drops. Reduced-motion users get static
3D and no scroll animations. Without WebGL, a CSS glow orb is shown.
