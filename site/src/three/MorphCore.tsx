import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { scrollState } from '../lib/scrollState'

/**
 * The hero centrepiece: a glowing particle "core" that reacts to the cursor and
 * morphs into a new shape for each part of the page as you scroll:
 *   sphere (hero) → DNA helix (about) → torus knot (experience) → galaxy (projects) → sphere (contact)
 */

const R = 1.6

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uIntro;
  uniform float uPulse;
  uniform float uSize;
  uniform vec2 uMouse;
  attribute vec3 aHelix;
  attribute vec3 aKnot;
  attribute vec3 aGalaxy;
  attribute vec3 aRandom;
  attribute float aSeed;
  varying vec3 vColor;
  varying float vGlow;

  float stage(float k) {
    // per-particle stagger makes every morph ripple through the cloud
    float t = clamp((uMorph - k) * 1.35 - aSeed * 0.35, 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  void main() {
    vec3 p = position;                 // sphere
    p = mix(p, aHelix, stage(0.0));
    p = mix(p, aKnot, stage(1.0));
    p = mix(p, aGalaxy, stage(2.0));
    p = mix(p, position, stage(3.0));  // back to the sphere for contact

    // living surface: slow flowing turbulence
    float t = uTime;
    p += vec3(
      sin(p.y * 2.1 + t * 0.7 + aSeed * 6.0),
      sin(p.z * 2.3 + t * 0.6 + aSeed * 4.0),
      sin(p.x * 1.9 + t * 0.8 + aSeed * 5.0)
    ) * 0.045;

    // intro: particles rush in from far away
    p = mix(p * 3.5 + aRandom * 4.0, p, uIntro);

    // click pulse: a shockwave that throws particles outward
    p += normalize(p + 1e-4) * uPulse * (0.35 + aSeed * 0.5);

    // cursor: particles near the pointer get pushed away and light up
    vec2 d = p.xy - uMouse;
    float f = smoothstep(0.7, 0.0, length(d));
    p.xy += normalize(d + 1e-4) * f * 0.3;
    p.z += f * 0.2;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.55 + aSeed * 0.9) * (1.0 + f * 0.4) / -mv.z;

    // cyan → violet → pink gradient across the shape, with sparkles
    float g = clamp(p.y * 0.28 + 0.5 + (aSeed - 0.5) * 0.25, 0.0, 1.0);
    vec3 cyan = vec3(0.36, 0.88, 1.0);
    vec3 violet = vec3(0.6, 0.48, 1.0);
    vec3 pink = vec3(1.0, 0.42, 0.84);
    vec3 col = g < 0.5 ? mix(pink, violet, g * 2.0) : mix(violet, cyan, (g - 0.5) * 2.0);
    if (aSeed > 0.97) col = vec3(1.0);
    vColor = col;
    vGlow = f * 0.45 + uPulse * 0.5;
  }
`

const fragment = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vGlow;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = pow(smoothstep(0.5, 0.0, d), 1.6) * uOpacity * (0.55 + vGlow * 0.3);
    gl_FragColor = vec4(vColor * (1.0 + vGlow * 0.5), a);
  }
`

function buildGeometry(n: number) {
  const sphere = new Float32Array(n * 3)
  const helix = new Float32Array(n * 3)
  const knot = new Float32Array(n * 3)
  const galaxy = new Float32Array(n * 3)
  const random = new Float32Array(n * 3)
  const seed = new Float32Array(n)
  const v = new THREE.Vector3()
  const golden = Math.PI * (3 - Math.sqrt(5))
  const jitter = (s: number) => (Math.random() - 0.5) * s

  for (let i = 0; i < n; i++) {
    const i3 = i * 3

    // Sphere: mostly an even shell (Fibonacci) + a soft inner volume
    if (i % 10 < 8) {
      const y = 1 - (i / (n - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = golden * i
      v.set(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(R + jitter(0.06))
    } else {
      v.randomDirection().multiplyScalar(R * Math.cbrt(Math.random()) * 0.92)
    }
    sphere.set([v.x, v.y, v.z], i3)

    // DNA double helix with rungs
    const t = Math.random()
    const ang = t * Math.PI * 6
    const hy = (t - 0.5) * 4.4
    const hr = 0.85
    if (i % 5 === 0) {
      // rung between the two strands
      const k = Math.random()
      const a1 = Math.round(t * 24) / 24
      const aa = a1 * Math.PI * 6
      const y2 = (a1 - 0.5) * 4.4
      helix.set(
        [Math.cos(aa) * hr * (1 - 2 * k), y2 + jitter(0.03), Math.sin(aa) * hr * (1 - 2 * k)],
        i3,
      )
    } else {
      const off = i % 2 === 0 ? 0 : Math.PI
      helix.set([Math.cos(ang + off) * hr + jitter(0.08), hy + jitter(0.06), Math.sin(ang + off) * hr + jitter(0.08)], i3)
    }

    // Torus knot (2,3) with a fuzzy tube
    const kt = Math.random() * Math.PI * 2
    const p = 2
    const q = 3
    const rr = 1.05 + 0.42 * Math.cos(q * kt)
    v.set(rr * Math.cos(p * kt), rr * Math.sin(p * kt), 0.42 * Math.sin(q * kt))
    v.add(new THREE.Vector3().randomDirection().multiplyScalar(0.16 * Math.random()))
    knot.set([v.x, v.y, v.z], i3)

    // Spiral galaxy, tilted toward the camera
    const gr = Math.pow(Math.random(), 0.6) * 2.4
    const branch = ((i % 3) / 3) * Math.PI * 2
    const spin = gr * 1.9
    const spread = Math.pow(Math.random(), 3) * 0.5 * (Math.random() < 0.5 ? 1 : -1)
    const gx = Math.cos(branch + spin) * gr + spread
    const gz = Math.sin(branch + spin) * gr + jitter(0.4) * Math.pow(Math.random(), 3)
    const gy = jitter(0.12) * (1 - gr / 2.4)
    // tilt ~60° so the disc reads as a galaxy, not a line
    galaxy.set([gx, gy * Math.cos(1.05) - gz * Math.sin(1.05), gy * Math.sin(1.05) + gz * Math.cos(1.05)], i3)

    v.randomDirection()
    random.set([v.x, v.y, v.z], i3)
    seed[i] = Math.random()
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(sphere, 3))
  geo.setAttribute('aHelix', new THREE.BufferAttribute(helix, 3))
  geo.setAttribute('aKnot', new THREE.BufferAttribute(knot, 3))
  geo.setAttribute('aGalaxy', new THREE.BufferAttribute(galaxy, 3))
  geo.setAttribute('aRandom', new THREE.BufferAttribute(random, 3))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
  return geo
}

// scroll progress → morph stage (0 sphere, 1 helix, 2 knot, 3 galaxy, 4 sphere)
const KEYS: [number, number][] = [
  [0, 0],
  [0.07, 0],
  [0.2, 1],
  [0.36, 2],
  [0.58, 3],
  [0.86, 3],
  [0.97, 4],
  [1, 4],
]
function morphAt(p: number) {
  for (let i = 1; i < KEYS.length; i++) {
    const [p1, m1] = KEYS[i]
    const [p0, m0] = KEYS[i - 1]
    if (p <= p1) return m0 + ((p - p0) / Math.max(p1 - p0, 1e-6)) * (m1 - m0)
  }
  return 4
}

type Props = { count: number; reducedMotion: boolean; isTouch: boolean; onReady?: () => void }

export function MorphCore({ count, reducedMotion, isTouch, onReady }: Props) {
  const group = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Mesh>(null)
  const rings = useRef<THREE.Group>(null)
  const mouse = useRef(new THREE.Vector2(99, 99))
  const { size, gl } = useThree()

  const geometry = useMemo(() => buildGeometry(count), [count])
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uMorph: { value: 0 },
          uIntro: { value: reducedMotion ? 1 : 0 },
          uPulse: { value: 0 },
          uSize: { value: 10 },
          uOpacity: { value: 1 },
          uMouse: { value: new THREE.Vector2(99, 99) },
        },
      }),
    [reducedMotion],
  )

  useEffect(() => {
    onReady?.()
    if (!reducedMotion) gsap.to(material.uniforms.uIntro, { value: 1, duration: 3, ease: 'expo.out', delay: 0.5 })
  }, [material, reducedMotion, onReady])

  // click / tap anywhere on the hero → shockwave
  useEffect(() => {
    if (reducedMotion) return
    const onDown = () => {
      if (scrollState.heroOut > 0.5) return
      gsap.killTweensOf(material.uniforms.uPulse)
      gsap.fromTo(material.uniforms.uPulse, { value: 1 }, { value: 0, duration: 1.6, ease: 'expo.out' })
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [material, reducedMotion])

  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => material.dispose(), [material])

  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    const { viewport, pointer, clock } = state
    const vw = viewport.width
    const vh = viewport.height
    const phone = vw / vh < 0.85
    const out = THREE.MathUtils.smootherstep(scrollState.heroOut, 0, 1)
    const t = clock.elapsedTime

    // Hero: big and bright beside the headline. Afterwards: centred, larger, dimmer — a backdrop.
    const heroScale = phone ? (vw * 0.36) / R : Math.min(vh * 0.27, vw * 0.17) / R
    const bgScale = phone ? (vw * 0.48) / R : (vh * 0.36) / R
    const heroX = phone ? 0 : vw * 0.24
    const heroY = phone ? -vh * 0.24 : 0
    g.position.x = THREE.MathUtils.damp(g.position.x, THREE.MathUtils.lerp(heroX, 0, out), 5, dt)
    g.position.y = THREE.MathUtils.damp(g.position.y, THREE.MathUtils.lerp(heroY, 0, out), 5, dt)
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x || heroScale, THREE.MathUtils.lerp(heroScale, bgScale, out), 5, dt))

    const spin = reducedMotion ? 0 : t * 0.12
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, spin + pointer.x * 0.5, 2.5, dt)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.y * 0.3 + 0.15, 2.5, dt)

    const u = material.uniforms
    u.uTime.value = t
    u.uMorph.value = THREE.MathUtils.damp(u.uMorph.value, morphAt(scrollState.progress), 3, dt)
    const contactBoost = scrollState.contactIn * 0.12
    const opacity = THREE.MathUtils.lerp(1, 0.24, out) * (1 - scrollState.skillsIn * 0.9) + contactBoost
    u.uOpacity.value = THREE.MathUtils.damp(u.uOpacity.value, opacity, 4, dt)

    // pointer → local coordinates (rotation ignored: close enough for a soft falloff)
    if (!isTouch) mouse.current.set(((pointer.x * vw) / 2 - g.position.x) / g.scale.x, ((pointer.y * vh) / 2 - g.position.y) / g.scale.x)
    ;(u.uMouse.value as THREE.Vector2).lerp(mouse.current, Math.min(1, dt * 6))

    const fov = (state.camera as THREE.PerspectiveCamera).fov
    const pxPerUnit = (size.height * gl.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)))
    u.uSize.value = 0.03 * g.scale.x * pxPerUnit

    // energy core + orbit rings live only in the hero
    const heroVis = (1 - out) * u.uIntro.value
    if (inner.current) {
      inner.current.rotation.set(t * 0.3, t * 0.4, 0)
      const s = 0.42 + Math.sin(t * 2) * 0.03 + u.uPulse.value * 0.3
      inner.current.scale.setScalar(s * (1 - u.uMorph.value * 0.5))
      ;(inner.current.material as THREE.MeshBasicMaterial).opacity = 0.55 * heroVis
    }
    if (rings.current) {
      rings.current.rotation.z = t * 0.2
      rings.current.children.forEach((r, i) => {
        r.rotation.y = t * (0.25 + i * 0.12) * (i % 2 ? -1 : 1)
        ;((r as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (0.4 - i * 0.08) * heroVis
      })
    }
  })

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
      <mesh ref={inner}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial color="#5ce1ff" wireframe transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <group ref={rings}>
        {[1.75, 1.95, 2.2].map((r, i) => (
          <mesh key={r} rotation={[Math.PI / 2 + i * 0.5, i * 0.7, 0]}>
            <torusGeometry args={[r, 0.006, 8, 200]} />
            <meshBasicMaterial
              color={['#5ce1ff', '#a78bfa', '#ff6bd6'][i]}
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}
