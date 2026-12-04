import { Float, MeshDistortMaterial } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { scrollState } from '../lib/scrollState'

/** Deep-space dust that slowly rotates and drifts with scroll. */
export function Starfield({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null)
  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const palette = [new THREE.Color('#5ce1ff'), new THREE.Color('#a78bfa'), new THREE.Color('#ffffff'), new THREE.Color('#ff6bd6')]
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(8 + Math.random() * 22)
      pos.set([v.x, v.y, v.z - 6], i * 3)
      const c = palette[i % palette.length]
      col.set([c.r, c.g, c.b], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return g
  }, [count])

  useFrame((_, dt) => {
    if (!ref.current) return
    ref.current.rotation.y += dt * 0.012
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, scrollState.progress * 1.2, 2, dt)
  })

  return (
    <points ref={ref} geometry={geometry} frustumCulled={false}>
      <pointsMaterial size={0.06} vertexColors transparent opacity={0.8} sizeAttenuation depthWrite={false} />
    </points>
  )
}

type ShapeDef = {
  kind: 'ico' | 'torus' | 'octa' | 'knot' | 'blob' | 'ring'
  pos: [number, number, number]
  scale: number
  color: string
  wire?: boolean
}

// Spread down the page (y) and pushed to the sides so content stays readable.
// Pushed deep (z) and to the far edges so they frame the page instead of covering text.
const SHAPES: ShapeDef[] = [
  { kind: 'ico', pos: [-7.4, 3.4, -6], scale: 0.9, color: '#5ce1ff' },
  { kind: 'blob', pos: [-7.6, -6, -6], scale: 1.5, color: '#8b5cf6' },
  { kind: 'torus', pos: [8.6, -3.6, -6], scale: 0.9, color: '#ff6bd6', wire: true },
  { kind: 'knot', pos: [-7.4, -11.5, -6], scale: 0.9, color: '#fbbf24' },
  { kind: 'octa', pos: [7.4, -13, -6], scale: 0.9, color: '#4ade80', wire: true },
  { kind: 'blob', pos: [7.6, -19, -6], scale: 1.6, color: '#5ce1ff' },
  { kind: 'ring', pos: [-7.2, -17, -7], scale: 1.6, color: '#a78bfa' },
  { kind: 'ico', pos: [-7, -22.5, -6], scale: 0.8, color: '#ff6bd6', wire: true },
  { kind: 'octa', pos: [7.2, 4, -7], scale: 0.6, color: '#fbbf24' },
]

const PAGE_DEPTH = 22

function Geometry({ kind }: { kind: ShapeDef['kind'] }) {
  switch (kind) {
    case 'ico':
      return <icosahedronGeometry args={[1, 0]} />
    case 'torus':
      return <torusGeometry args={[1, 0.32, 24, 64]} />
    case 'octa':
      return <octahedronGeometry args={[1, 0]} />
    case 'knot':
      return <torusKnotGeometry args={[0.8, 0.26, 160, 24]} />
    case 'ring':
      return <torusGeometry args={[1, 0.04, 12, 96]} />
    case 'blob':
      return <icosahedronGeometry args={[1, 24]} />
  }
}

export function FloatingShapes({ count, distort, reducedMotion }: { count: number; distort: boolean; reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null)
  const shapes = SHAPES.slice(0, count)

  useFrame((state, dt) => {
    if (!group.current) return
    // shapes rise as the page scrolls → parallax depth
    const target = scrollState.progress * PAGE_DEPTH
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, target, 4, dt)
    const wide = state.viewport.width / state.viewport.height
    group.current.scale.x = wide < 0.85 ? 0.34 : Math.min(1, wide / 1.6)
  })

  const speed = reducedMotion ? 0 : 1.2
  return (
    <group ref={group}>
      {shapes.map((s, i) => (
        <Float key={i} position={s.pos} speed={speed} rotationIntensity={reducedMotion ? 0 : 1.4} floatIntensity={1.2}>
          <mesh scale={s.scale}>
            <Geometry kind={s.kind} />
            {s.kind === 'blob' && distort ? (
              <MeshDistortMaterial color={s.color} distort={0.45} speed={reducedMotion ? 0 : 2} roughness={0.15} metalness={0.7} />
            ) : s.wire ? (
              <meshBasicMaterial color={s.color} wireframe transparent opacity={0.55} />
            ) : (
              <meshStandardMaterial color={s.color} roughness={0.25} metalness={0.65} flatShading={s.kind !== 'blob'} emissive={s.color} emissiveIntensity={0.12} />
            )}
          </mesh>
        </Float>
      ))}
    </group>
  )
}
