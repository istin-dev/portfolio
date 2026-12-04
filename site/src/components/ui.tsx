import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useRef, type ReactNode } from 'react'

/** Title whose characters are split into spans so GSAP can animate them on scroll. */
export function SplitTitle({ text, className = '' }: { text: string; className?: string }) {
  return (
    <h2 className={`split-title ${className}`} aria-label={text}>
      {text.split(' ').map((word, wi) => (
        <span className="word" key={wi} aria-hidden>
          {[...word].map((ch, ci) => (
            <span className="char" key={ci}>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </h2>
  )
}

export function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <p className="section-label" data-reveal>
      <span>{index}</span> {label}
    </p>
  )
}

/** Card that tilts in 3D toward the pointer, with a moving glare highlight. */
export function TiltCard({
  children,
  className = '',
  max = 12,
  style,
}: {
  children: ReactNode
  className?: string
  max?: number
  style?: React.CSSProperties
}) {
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const sx = useSpring(mx, { stiffness: 180, damping: 18 })
  const sy = useSpring(my, { stiffness: 180, damping: 18 })
  const rotateY = useTransform(sx, [0, 1], [-max, max])
  const rotateX = useTransform(sy, [0, 1], [max, -max])
  const glareX = useTransform(sx, (v) => `${v * 100}%`)
  const glareY = useTransform(sy, (v) => `${v * 100}%`)

  return (
    <motion.div
      ref={ref}
      className={`tilt ${className}`}
      style={{ rotateX, rotateY, transformPerspective: 1000, ...style }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = ref.current!.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width)
        my.set((e.clientY - r.top) / r.height)
      }}
      onPointerLeave={() => {
        mx.set(0.5)
        my.set(0.5)
      }}
    >
      {children}
      <motion.span className="glare" style={{ '--gx': glareX, '--gy': glareY } as never} aria-hidden />
    </motion.div>
  )
}

/** Link/button that is gently pulled toward the cursor. */
export function Magnetic({ children, href, className = '' }: { children: ReactNode; href: string; className?: string }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const x = useSpring(0, { stiffness: 220, damping: 15 })
  const y = useSpring(0, { stiffness: 220, damping: 15 })
  const external = href.startsWith('http')
  return (
    <motion.a
      ref={ref}
      href={href}
      className={`magnetic ${className}`}
      style={{ x, y }}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = ref.current!.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * 0.3)
        y.set((e.clientY - (r.top + r.height / 2)) * 0.4)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
      whileTap={{ scale: 0.95 }}
    >
      {children}
    </motion.a>
  )
}
