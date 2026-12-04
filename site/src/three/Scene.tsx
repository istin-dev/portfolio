import { PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useState } from 'react'
import * as THREE from 'three'
import type { Quality } from '../lib/quality'
import { scrollState } from '../lib/scrollState'
import { FloatingShapes, Starfield } from './Environment'
import { MorphCore } from './MorphCore'
import { SkillSphere } from './SkillSphere'

function CameraRig({ isTouch }: { isTouch: boolean }) {
  useFrame((state, dt) => {
    const { camera, pointer } = state
    const px = isTouch ? 0 : pointer.x
    const py = isTouch ? 0 : pointer.y
    const p = scrollState.progress
    camera.position.x = THREE.MathUtils.damp(camera.position.x, px * 0.35, 2.5, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, py * 0.25, 2.5, dt)
    // dolly in slightly through the middle of the page, back out at contact
    camera.position.z = THREE.MathUtils.damp(camera.position.z, 6 - Math.sin(p * Math.PI) * 0.6, 2, dt)
    camera.lookAt(0, 0, 0)
  })
  return null
}

export default function Scene({ quality, onReady }: { quality: Quality; onReady: () => void }) {
  const [dpr, setDpr] = useState(Math.min(quality.maxDpr, window.devicePixelRatio || 1))

  return (
    <Canvas
      className="webgl"
      dpr={dpr}
      camera={{ position: [0, 0, 6], fov: 45, near: 0.1, far: 80 }}
      gl={{ antialias: quality.antialias, powerPreference: 'high-performance', alpha: false, stencil: false }}
      aria-hidden
    >
      <color attach="background" args={['#05060a']} />
      {/* Drop resolution if the frame rate sags, raise it again when there is headroom */}
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(1, d - 0.25))}
        onIncline={() => setDpr((d) => Math.min(quality.maxDpr, d + 0.25))}
        flipflops={4}
        onFallback={() => setDpr(1)}
      />
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 3, 4]} color="#5ce1ff" intensity={60} />
      <pointLight position={[-5, -2, 3]} color="#a855f7" intensity={60} />
      <directionalLight position={[0, 5, 5]} intensity={0.6} />
      <CameraRig isTouch={quality.isTouch} />
      <Starfield count={quality.stars} />
      <FloatingShapes count={quality.shapes} distort={quality.distort} reducedMotion={quality.reducedMotion} />
      <MorphCore count={quality.coreParticles} reducedMotion={quality.reducedMotion} isTouch={quality.isTouch} onReady={onReady} />
      <SkillSphere />
    </Canvas>
  )
}
