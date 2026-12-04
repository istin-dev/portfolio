import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollState } from './scrollState'

gsap.registerPlugin(ScrollTrigger)


const bump = (p: number, edge = 0.22) => Math.min(1, p / edge, (1 - p) / edge)

/**
 * All scroll-driven animation lives here. Called inside useGSAP so everything
 * is reverted automatically on unmount / HMR.
 */
export function setupAnimations() {
  // ---- Values consumed by the WebGL scene -------------------------------
  ScrollTrigger.create({
    trigger: document.documentElement,
    start: 0,
    end: 'max',
    onUpdate: (s) => (scrollState.progress = s.progress),
  })
  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    onUpdate: (s) => (scrollState.heroOut = s.progress),
  })

  const mm = gsap.matchMedia()

  mm.add(
    {
      desktop: '(min-width: 900px)',
      motionOK: '(prefers-reduced-motion: no-preference)',
    },
    (ctx) => {
      const { desktop, motionOK } = ctx.conditions as { desktop: boolean; motionOK: boolean }

      // ---- Hero copy drifts back in 3D as you leave it --------------------
      if (motionOK) {
        gsap.to('.hero-copy', {
          yPercent: -30,
          rotateX: 25,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom 20%', scrub: true },
        })
      }

      // ---- Projects: pinned horizontal scroll on desktop -----------------
      // (created before the triggers below so their positions account for the pin)
      if (desktop) {
        const track = document.querySelector<HTMLElement>('.projects-track')!
        const distance = () => track.scrollWidth - window.innerWidth
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: '.projects',
            pin: '.projects-pin',
            start: 'top top',
            end: () => `+=${distance()}`,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        })
        if (motionOK) {
          gsap.utils.toArray<HTMLElement>('.project-slot').forEach((slot) => {
            gsap.fromTo(
              slot,
              { rotateY: -35, z: -200, opacity: 0.2 },
              {
                rotateY: 0,
                z: 0,
                opacity: 1,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: slot,
                  containerAnimation: tween,
                  start: 'left 95%',
                  end: 'left 45%',
                  scrub: true,
                },
              },
            )
          })
        }
      } else if (motionOK) {
        gsap.utils.toArray<HTMLElement>('.project-slot').forEach((slot) => {
          gsap.from(slot, {
            y: 80,
            rotateX: -25,
            opacity: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: slot, start: 'top 88%' },
          })
        })
      }

      // Skills sphere visibility (after the pin so start/end are correct)
      ScrollTrigger.create({
        trigger: '#skills',
        start: 'top 85%',
        end: 'bottom 15%',
        onUpdate: (s) => (scrollState.skillsIn = bump(s.progress)),
        onLeave: () => (scrollState.skillsIn = 0),
        onLeaveBack: () => (scrollState.skillsIn = 0),
      })
      ScrollTrigger.create({
        trigger: '#contact',
        start: 'top 80%',
        end: 'bottom bottom',
        onUpdate: (s) => (scrollState.contactIn = s.progress),
      })

      if (!motionOK) return

      // ---- Split titles: characters flip up into place --------------------
      gsap.utils.toArray<HTMLElement>('.split-title').forEach((title) => {
        gsap.from(title.querySelectorAll('.char'), {
          yPercent: 120,
          rotateX: -90,
          opacity: 0,
          stagger: 0.022,
          duration: 0.9,
          ease: 'back.out(1.6)',
          scrollTrigger: { trigger: title, start: 'top 85%' },
        })
      })

      // ---- Generic reveal ------------------------------------------------
      gsap.set('[data-reveal]', { opacity: 0, y: 50, rotateX: -18, transformPerspective: 800 })
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 88%',
        onEnter: (els) =>
          gsap.to(els, { opacity: 1, y: 0, rotateX: 0, duration: 1, stagger: 0.1, ease: 'power3.out', overwrite: true }),
      })

      // ---- Timeline line draws as you scroll ------------------------------
      gsap.fromTo(
        '.timeline-line',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: true },
        },
      )

      // ---- Code card "types" itself line by line --------------------------
      gsap.from('.code-line', {
        opacity: 0,
        x: -24,
        stagger: 0.07,
        duration: 0.5,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.code-card', start: 'top 75%' },
      })

      // ---- About card parallax -------------------------------------------
      gsap.fromTo(
        '[data-parallax]',
        { y: 80 },
        { y: -80, ease: 'none', scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'bottom top', scrub: true } },
      )

      // ---- Contact title scales up from depth ------------------------------
      gsap.from('.contact-inner', {
        scale: 0.85,
        z: -200,
        ease: 'none',
        scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'top 30%', scrub: true },
      })
    },
  )

  // fonts/images can shift layout after load
  document.fonts?.ready.then(() => ScrollTrigger.refresh())
}
