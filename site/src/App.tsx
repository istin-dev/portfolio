import { useGSAP } from '@gsap/react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { CursorGlow, Loader, Nav } from './components/Chrome'
import { About, Contact, Experience, Hero, Projects, Skills } from './components/Sections'
import { setupAnimations } from './lib/animations'
import { detectQuality } from './lib/quality'

// The 3D bundle (three + R3F + drei) loads separately so the page shell paints first.
const Scene = lazy(() => import('./three/Scene'))

export default function App() {
  const quality = useMemo(detectQuality, [])
  const [sceneReady, setSceneReady] = useState(!quality.webgl)
  const [minTimeDone, setMinTimeDone] = useState(false)
  const ready = sceneReady && minTimeDone

  const onSceneReady = useCallback(() => setSceneReady(true), [])

  useEffect(() => {
    const t = setTimeout(() => setMinTimeDone(true), 900)
    // never trap visitors behind the loader
    const failSafe = setTimeout(() => setSceneReady(true), 6000)
    if (import.meta.env.DEV) console.info('[quality]', quality.tier, quality.renderer)
    return () => {
      clearTimeout(t)
      clearTimeout(failSafe)
    }
  }, [quality])

  useEffect(() => {
    document.documentElement.classList.toggle('is-loading', !ready)
  }, [ready])

  useGSAP(() => setupAnimations(), [])

  return (
    <>
      <Loader done={ready} />
      {quality.webgl ? (
        <Suspense fallback={null}>
          <Scene quality={quality} onReady={onSceneReady} />
        </Suspense>
      ) : (
        <div className="webgl webgl-fallback" aria-hidden />
      )}
      {!quality.isTouch && <CursorGlow />}
      <Nav />
      <main>
        <Hero ready={ready} showOrb={!quality.webgl} />
        <About />
        <Experience />
        <Skills />
        <Projects />
        <Contact />
      </main>
    </>
  )
}
