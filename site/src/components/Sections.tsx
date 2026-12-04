import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { experience, profile, projects, skillGroups } from '../data'
import { Magnetic, SectionLabel, SplitTitle, TiltCard } from './ui'

const ease = [0.22, 1, 0.36, 1] as const

function RotatingRole() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % profile.roles.length), 2600)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="role-rotator">
      <AnimatePresence initial={false}>
        <motion.span
          key={profile.roles[i]}
          initial={{ y: '90%', opacity: 0, rotateX: -70 }}
          animate={{ y: '0%', opacity: 1, rotateX: 0 }}
          exit={{ y: '-90%', opacity: 0, rotateX: 70 }}
          transition={{ duration: 0.6, ease }}
        >
          {profile.roles[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export function Hero({ ready, showOrb }: { ready: boolean; showOrb?: boolean }) {
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12, delayChildren: 0.5 } },
  }
  const item = {
    hidden: { y: 40, opacity: 0, filter: 'blur(8px)' },
    show: { y: 0, opacity: 1, filter: 'blur(0px)', transition: { duration: 0.9, ease } },
  }
  return (
    <section id="hero" className="hero">
      {showOrb && <div className="hero-orb" aria-hidden />}
      <motion.div className="hero-copy" variants={container} initial="hidden" animate={ready ? 'show' : 'hidden'}>
        <motion.p className="eyebrow" variants={item}>
          <span className="dot" /> Available for opportunities · 2027 grad
        </motion.p>
        <motion.h1 className="hero-name" variants={item}>
          <span className="hero-hi">Hi, I'm</span>
          <span className="hero-big" data-text={profile.name}>
            {profile.name}
          </span>
        </motion.h1>
        <motion.p className="hero-role" variants={item}>
          <RotatingRole />
        </motion.p>
        <motion.p className="hero-tagline" variants={item}>
          {profile.tagline}
        </motion.p>
        <motion.div className="hero-cta" variants={item}>
          <Magnetic href="#projects" className="btn btn-primary">
            View my work
          </Magnetic>
          <Magnetic href={profile.github} className="btn btn-ghost">
            GitHub ↗
          </Magnetic>
        </motion.div>
      </motion.div>
      <motion.a
        href="#about"
        className="scroll-hint"
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ delay: 1.6 }}
        aria-label="Scroll to about"
      >
        <span className="mouse" />
        scroll
      </motion.a>
    </section>
  )
}

const CODE: [string, string][][] = [
  [['k', 'public class '], ['t', 'Istin '], ['k', 'extends '], ['t', 'Developer'], ['p', ' {']],
  [['p', '  '], ['t', 'String '], ['v', 'college'], ['p', ' = '], ['s', '"Saveetha Engg. College"'], ['p', ';']],
  [['p', '  '], ['t', 'int '], ['v', 'gradYear'], ['p', ' = '], ['n', '2027'], ['p', ';']],
  [['p', '  '], ['t', 'List'], ['p', '<'], ['t', 'String'], ['p', '> '], ['v', 'stack'], ['p', ' = List.of(']],
  [['p', '    '], ['s', '"Java"'], ['p', ', '], ['s', '"Spring Boot"'], ['p', ', '], ['s', '"React"'], ['p', ',']],
  [['p', '    '], ['s', '"Python"'], ['p', ', '], ['s', '"OpenCV"'], ['p', ', '], ['s', '"YOLO"']],
  [['p', '  );']],
  [['p', '']],
  [['p', '  '], ['a', '@Override']],
  [['p', '  '], ['k', 'public '], ['t', 'Product '], ['f', 'build'], ['p', '('], ['t', 'Idea '], ['v', 'idea'], ['p', ') {']],
  [['p', '    '], ['k', 'return '], ['f', 'ship'], ['p', '(idea, '], ['t', 'Quality'], ['p', '.'], ['n', 'HIGH'], ['p', ');']],
  [['p', '  }']],
  [['p', '}']],
]

export function About() {
  return (
    <section id="about" className="section about">
      <div className="about-visual" data-parallax>
        <div className="about-orb" aria-hidden />
        <TiltCard className="glass code-card" max={12}>
          <div className="code-bar" aria-hidden>
            <i />
            <i />
            <i />
            <em>Istin.java</em>
          </div>
          <pre aria-label="Java class describing Istin">
            {CODE.map((line, li) => (
              <code className="code-line" key={li}>
                <span className="ln">{String(li + 1).padStart(2, ' ')}</span>
                {line.map(([cls, txt], ti) => (
                  <span className={`c-${cls}`} key={ti}>
                    {txt}
                  </span>
                ))}
              </code>
            ))}
          </pre>
        </TiltCard>
      </div>
      <div className="about-copy">
        <SectionLabel index="01" label="About" />
        <SplitTitle text="Code that ships. Models that see." />
        {profile.bio.map((p, i) => (
          <p key={i} className="lead" data-reveal>
            {p}
          </p>
        ))}
        <div className="stat-row" data-reveal-group>
          <div className="stat" data-reveal>
            <span className="stat-k">B.E. CSE</span>
            <span className="stat-v">{profile.education.school}</span>
          </div>
          <div className="stat" data-reveal>
            <span className="stat-k">2027</span>
            <span className="stat-v">Graduating class</span>
          </div>
          <div className="stat" data-reveal>
            <span className="stat-k">Intern</span>
            <span className="stat-v">Rocket India · 2026</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Experience() {
  return (
    <section id="experience" className="section experience">
      <SectionLabel index="02" label="Experience" />
      <SplitTitle text="Where I've been building" />
      <div className="timeline">
        <div className="timeline-track" aria-hidden>
          <div className="timeline-line" />
        </div>
        {experience.map((e) => (
          <article className="timeline-item" key={e.org} data-reveal>
            <span className="timeline-node" aria-hidden />
            <TiltCard className="glass exp-card" max={6}>
              <div className="exp-head">
                <div>
                  <h3>{e.role}</h3>
                  <p className="exp-org">{e.org}</p>
                </div>
                <span className="exp-period">{e.period}</span>
              </div>
              <ul>
                {e.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <div className="chips">
                {e.tags.map((t) => (
                  <span className="chip" key={t}>
                    {t}
                  </span>
                ))}
              </div>
            </TiltCard>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Skills() {
  return (
    <section id="skills" className="section skills">
      <div className="skills-copy">
        <SectionLabel index="03" label="Skills" />
        <SplitTitle text="My toolkit, in orbit" />
        <p className="lead" data-reveal>
          Drag your cursor across the sphere. Every tag is a tool I use to take ideas from a sketch to production.
        </p>
        <div className="skill-groups">
          {skillGroups.map((g) => (
            <div className="skill-group" key={g.title} data-reveal style={{ '--c': g.color } as React.CSSProperties}>
              <h3>{g.title}</h3>
              <div className="chips">
                {g.items.map((s) => (
                  <motion.span className="chip" key={s} whileHover={{ y: -3, scale: 1.06 }}>
                    {s}
                  </motion.span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Projects() {
  return (
    <section id="projects" className="projects">
      <div className="projects-pin">
        <div className="projects-track">
          <div className="projects-intro">
            <SectionLabel index="04" label="Featured work" />
            <SplitTitle text="Things I've built" />
            <p className="lead" data-reveal>
              From a live property marketplace to medical-imaging ML, here's a selection of recent work.
            </p>
          </div>
          {projects.map((p, i) => (
            <div className="project-slot" key={p.title}>
              <TiltCard className="project-card" max={10} style={{ '--accent': p.accent } as React.CSSProperties}>
                <div className="project-visual" aria-hidden>
                  <span className="project-glyph">{p.glyph}</span>
                  <span className="project-num">0{i + 1}</span>
                  <div className="project-grid" />
                </div>
                <div className="project-body">
                  <p className="project-sub">{p.subtitle}</p>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <div className="chips">
                    {p.stack.map((s) => (
                      <span className="chip" key={s}>
                        {s}
                      </span>
                    ))}
                  </div>
                  <a className="project-link" href={p.link} target="_blank" rel="noreferrer">
                    {p.linkLabel} <span aria-hidden>↗</span>
                  </a>
                </div>
              </TiltCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  return (
    <section id="contact" className="section contact">
      <div className="contact-inner">
        <SectionLabel index="05" label="Contact" />
        <SplitTitle text="Let's build something great." className="contact-title" />
        <p className="lead" data-reveal>
          Open to internships, full-time roles and interesting collaborations. The fastest way to reach me is LinkedIn.
        </p>
        <div className="contact-links" data-reveal>
          <Magnetic href={profile.linkedin} className="btn btn-primary btn-lg">
            Connect on LinkedIn ↗
          </Magnetic>
          <Magnetic href={profile.github} className="btn btn-ghost btn-lg">
            Explore GitHub ↗
          </Magnetic>
        </div>
      </div>
      <footer className="footer">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>Built with React Three Fiber · GSAP · Framer Motion</span>
      </footer>
    </section>
  )
}
