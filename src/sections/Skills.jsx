import { useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollVelocityContainer, ScrollVelocityRow } from '../components/ScrollVelocity.tsx'
import { BAND, SKILLS } from '../content/profile.js'
import Logo from '../ui/Logo.jsx'
import { useGsap } from '../lib/scroll.js'

const [RED, INK] = ['#ff2a3c', '#f6f1eb']

export default function Skills() {
  const root = useRef()
  /* Each skill swells to full weight and shows its tools as it comes into view. It plays in
     full and stays, so a slow scroll never leaves half a word and a fast one skips nothing.

     One name is always red: the one in the middle of the screen, or the one pointed at. The
     red moves down the list as you read, so the eye has a place to be. */
  useGsap(root, (gsap) => {
    const rows = gsap.utils.toArray('[data-skill]')
    const [names, seen] = [rows.map((row) => row.querySelector('h3')), rows.map(() => false)]
    let [middle, pointed, red] = [-1, -1, -1]
    const paint = () => {
      const now = pointed >= 0 ? pointed : middle
      names.forEach((name, i) => {
        if (i === now || i === red || seen[i] === 'new') gsap.to(name, { color: i === now ? RED : INK, duration: i === now ? 0.2 : 0.45, overwrite: 'auto' })
        if (seen[i] === 'new') seen[i] = true
      })
      if (now >= 0 && now !== red) gsap.fromTo(names[now], { fontWeight: 300 }, { fontWeight: 900, duration: 0.55, ease: 'power3.out', overwrite: 'auto' })
      red = now
    }
    rows.forEach((row, i) => {
      const [tools, logos] = [row.querySelector('[data-tools]'), row.querySelectorAll('[data-logo]')]
      gsap.set(names[i], { fontWeight: 200, color: '#7b726b' })
      gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%' }, onStart: () => { seen[i] = 'new'; paint() } })
        .to(names[i], { fontWeight: 900, duration: 0.5, ease: 'power2.out' })
        .fromTo(tools, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out' }, 0.12)
        .from(logos, { scale: 0, duration: 0.45, stagger: 0.05, ease: 'back.out(2)' }, 0.2)
      ScrollTrigger.create({ trigger: row, start: 'top 46%', end: 'bottom 46%', onToggle: ({ isActive }) => {
        if (isActive) middle = i
        else if (middle === i) middle = -1
        paint()
      } })
      row.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return
        pointed = i
        paint()
        gsap.to(logos, { keyframes: { y: [0, -9, 0] }, duration: 0.45, stagger: 0.05, ease: 'power2.out' })
      })
      row.addEventListener('pointerleave', () => { pointed = -1; paint() })
    })
  })
  return (
    <section ref={root} id="skills" aria-label="What I can do" className="pt-[clamp(6rem,20svh,12rem)]">
      <ul className="page max-[899px]:!pr-9 min-[900px]:!pr-[9.4vw]">
        {SKILLS.map((s, n) => (
          <li key={s.name} data-skill className="grid items-center gap-x-10 gap-y-2 py-[clamp(0.9rem,2.6svh,1.8rem)] min-[900px]:grid-cols-[1.72fr_1fr]">
            <h3 className="display whitespace-nowrap text-[7.35vw] max-[899px]:text-[12.2vw]" style={{ fontWeight: 900 }}>{s.name}</h3>
            <div data-tools>
              {s.logos && <div className="mb-3 flex flex-wrap gap-[clamp(0.9rem,1.4vw,1.4rem)]">{s.logos.map((l) => <Logo key={l} name={l} className="size-[clamp(2.1rem,3vw,2.9rem)]" />)}</div>}
              <p data-point={`skill-${n}`} className="w-fit text-[clamp(1.1rem,1.5vw,1.45rem)] font-medium leading-[1.3]">{s.tools}</p>
            </div>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="display mt-[clamp(5rem,16svh,10rem)] bg-panel py-[0.16em] text-[clamp(3.5rem,8vw,8.5rem)] text-ink">
        <ScrollVelocityContainer>
          <ScrollVelocityRow baseVelocity={3} direction={1}>
            {BAND.map(([logo, name]) => <span key={name} className="inline-flex items-center gap-[0.16em] px-[0.26em]"><Logo name={logo} className="size-[0.72em]" />{name}</span>)}
          </ScrollVelocityRow>
        </ScrollVelocityContainer>
      </div>
    </section>
  )
}
