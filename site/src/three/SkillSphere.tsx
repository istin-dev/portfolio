import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { sphereSkills } from '../data'
import { scrollState } from '../lib/scrollState'

const RADIUS = 2.1
const LABEL_H = 0.24

type Label = { texture: THREE.CanvasTexture; aspect: number; position: THREE.Vector3 }

function makeLabel(text: string, color: string): { texture: THREE.CanvasTexture; aspect: number } {
  const font = '600 54px "Space Grotesk Variable", system-ui, sans-serif'
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d')!
  ctx.font = font
  const padX = 34
  const h = 96
  const w = Math.ceil(ctx.measureText(text).width + padX * 2)
  c.width = w
  c.height = h
  ctx.font = font
  // pill
  const r = h / 2 - 4
  ctx.beginPath()
  ctx.roundRect(3, 3, w - 6, h - 6, r)
  ctx.fillStyle = 'rgba(10, 12, 24, 0.72)'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = color
  ctx.stroke()
  // text
  ctx.fillStyle = '#f1f5ff'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  ctx.fillText(text, w / 2, h / 2 + 3)
  const texture = new THREE.CanvasTexture(c)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return { texture, aspect: w / h }
}

export function SkillSphere() {
  const group = useRef<THREE.Group>(null)
  const sprites = useRef<(THREE.Sprite | null)[]>([])
  const [labels, setLabels] = useState<Label[] | null>(null)
  const tmp = useRef(new THREE.Vector3())

  useEffect(() => {
    let made: Label[] = []
    let cancelled = false
    document.fonts
      .load('600 54px "Space Grotesk Variable"')
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return
        const n = sphereSkills.length
        made = sphereSkills.map((s, i) => {
          // Fibonacci sphere: evenly spread points
          const y = 1 - (i / (n - 1)) * 2
          const rad = Math.sqrt(1 - y * y)
          const theta = Math.PI * (3 - Math.sqrt(5)) * i
          const position = new THREE.Vector3(Math.cos(theta) * rad, y, Math.sin(theta) * rad).multiplyScalar(RADIUS)
          return { ...makeLabel(s.label, s.color), position }
        })
        setLabels(made)
      })
    return () => {
      cancelled = true
      made.forEach((l) => l.texture.dispose())
    }
  }, [])

  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    const s = scrollState.skillsIn
    const { viewport, pointer } = state
    const portrait = viewport.width / viewport.height < 0.85
    g.visible = s > 0.01
    if (!g.visible) return
    // desktop: sphere fills the empty right half; phones: faint backdrop behind the cards
    const fit = portrait
      ? (viewport.width * 0.42) / RADIUS
      : Math.min(viewport.height * 0.3, viewport.width * 0.17) / RADIUS
    g.position.set(portrait ? 0 : viewport.width * 0.26, 0, 0)
    g.scale.setScalar(fit * (0.6 + 0.4 * s))
    g.rotation.y += dt * (0.18 + pointer.x * 0.25)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.y * 0.35 + 0.15, 2, dt)
    const dim = portrait ? 0.16 : 1
    sprites.current.forEach((sp) => {
      if (!sp) return
      sp.getWorldPosition(tmp.current)
      // fade labels on the far side of the sphere
      const depth = THREE.MathUtils.clamp((tmp.current.z - g.position.z) / (RADIUS * g.scale.x) * 0.5 + 0.5, 0, 1)
      ;(sp.material as THREE.SpriteMaterial).opacity = (0.15 + 0.85 * depth) * s * dim
    })
  })

  return (
    <group ref={group} visible={false}>
      <mesh>
        <icosahedronGeometry args={[RADIUS * 0.92, 2]} />
        <meshBasicMaterial color="#5ce1ff" wireframe transparent opacity={0.06} />
      </mesh>
      {labels?.map((l, i) => (
        <sprite
          key={i}
          ref={(el) => {
            sprites.current[i] = el
          }}
          position={l.position}
          scale={[LABEL_H * l.aspect, LABEL_H, 1]}
        >
          <spriteMaterial map={l.texture} transparent depthWrite={false} opacity={0} />
        </sprite>
      ))}
    </group>
  )
}
