import { AnimatePresence, motion, useMotionValue, useScroll, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Work' },
  { id: 'contact', label: 'Contact' },
]

export function Nav() {
  const [active, setActive] = useState('')
  const { scrollYProgress } = useScroll()
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 25 })

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ;['hero', ...LINKS.map((l) => l.id)].forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  return (
    <motion.header
      className="nav"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div className="nav-progress" style={{ scaleX: bar }} />
      <a href="#hero" className="logo" aria-label="Back to top">
        IB<span>.</span>
      </a>
      <nav aria-label="Sections">
        {LINKS.map((l) => (
          <a key={l.id} href={`#${l.id}`} className={active === l.id ? 'active' : ''}>
            {active === l.id && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
            <span className="nav-text">{l.label}</span>
          </a>
        ))}
      </nav>
    </motion.header>
  )
}

export function Loader({ done }: { done: boolean }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      setCount((c) => {
        const target = done ? 100 : 90
        return c >= target ? c : c + Math.max(1, Math.round((target - c) * 0.08))
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [done])

  return (
    <AnimatePresence>
      {!(done && count >= 100) && (
        <motion.div
          className="loader"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="loader-inner">
            <span className="loader-name">ISTIN B</span>
            <span className="loader-count">{String(Math.min(count, 100)).padStart(3, '0')}</span>
          </div>
          <div className="loader-bar">
            <motion.span style={{ scaleX: Math.min(count, 100) / 100 }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Soft glowing cursor follower (mouse devices only). */
export function CursorGlow() {
  const x = useMotionValue(-200)
  const y = useMotionValue(-200)
  const sx = useSpring(x, { stiffness: 400, damping: 40 })
  const sy = useSpring(y, { stiffness: 400, damping: 40 })
  const [hover, setHover] = useState(false)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setHover(!!(e.target as HTMLElement).closest('a, button, .tilt'))
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [x, y])

  return (
    <motion.div className="cursor" style={{ x: sx, y: sy }} animate={{ scale: hover ? 2.4 : 1 }} transition={{ duration: 0.25 }} aria-hidden />
  )
}
