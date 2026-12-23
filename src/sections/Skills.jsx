import { useRef } from 'react'
import { ScrollVelocityContainer, ScrollVelocityRow } from '../components/ScrollVelocity.tsx'
import { BAND, SKILLS } from '../content/profile.js'
import Logo from '../ui/Logo.jsx'
import { useGsap } from '../lib/scroll.js'

export default function Skills() {
  const root = useRef()
  /* Each skill swells to full weight and shows its tools as it crosses the middle. */
  useGsap(root, (gsap) => {
    gsap.utils.toArray('[data-skill]').forEach((row) => {
      const [name, tools] = [row.querySelector('h3'), row.querySelector('[data-tools]')]
      gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 82%', end: 'bottom 22%', scrub: 0.3 } })
        .fromTo(name, { fontWeight: 200, color: '#544a45' }, { fontWeight: 900, color: '#ff2a3c', duration: 0.4, ease: 'power1.in' })
        .fromTo(tools, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.25 }, 0.18)
        .to(name, { color: '#f6f1eb', duration: 0.3 }, 0.7)
    })
  })
  return (
    <section ref={root} id="skills" aria-label="What I can do" className="pt-[clamp(6rem,20svh,12rem)]">
      <ul className="page max-[899px]:!pr-9 min-[900px]:!pr-[9.4vw]">
        {SKILLS.map((s, n) => (
          <li key={s.name} data-skill className="grid items-center gap-x-10 gap-y-2 py-[clamp(0.9rem,2.6svh,1.8rem)] min-[900px]:grid-cols-[1.72fr_1fr]">
            <h3 className="display whitespace-nowrap text-[7.35vw] max-[899px]:text-[12.2vw]" style={{ fontWeight: 900 }}>{s.name}</h3>
            <div data-tools>
              {s.logos && <div className="mb-3 flex flex-wrap gap-[clamp(0.9rem,1.4vw,1.4rem)]">{s.logos.map((l) => <Logo key={l} name={l} className="size-[clamp(2rem,2.9vw,2.8rem)]" />)}</div>}
              <p data-point={`skill-${n}`} className="w-fit text-[clamp(1.1rem,1.5vw,1.45rem)] font-medium leading-[1.3]">{s.tools}</p>
            </div>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="display mt-[clamp(5rem,16svh,10rem)] bg-red py-[0.16em] text-[clamp(3.5rem,8vw,8.5rem)] text-white">
        <ScrollVelocityContainer>
          <ScrollVelocityRow baseVelocity={3} direction={1}>
            {BAND.map(([logo, name]) => <span key={name} className="inline-flex items-center gap-[0.16em] px-[0.26em]"><Logo name={logo} className="size-[0.72em]" />{name}</span>)}
          </ScrollVelocityRow>
        </ScrollVelocityContainer>
      </div>
    </section>
  )
}
