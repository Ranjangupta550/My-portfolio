import { useRef } from 'react'
import { MENTOR } from '../content/wins.js'
import { useGsap } from '../lib/scroll.js'

/* The other side of the table: guiding and judging the next teams. */
export default function Mentor() {
  const root = useRef()
  useGsap(root, (gsap) => {
    gsap.fromTo('[data-w]', { yPercent: 110 }, { yPercent: 0, duration: 0.8, stagger: 0.12, ease: 'power4.out', scrollTrigger: { trigger: root.current, start: 'top 60%' } })
    gsap.utils.toArray('[data-photo]').forEach((el) => {
      const scrollTrigger = { trigger: el, start: 'top 85%' }
      gsap.fromTo(el, { clipPath: 'inset(22% 10% 0% 10% round 10px)' }, { clipPath: 'inset(0% 0% 0% 0% round 10px)', duration: 0.9, ease: 'power3.out', scrollTrigger })
      gsap.fromTo(el.firstChild, { scale: 1.2 }, { scale: 1, duration: 1.1, ease: 'power3.out', scrollTrigger: { ...scrollTrigger } })
    })
  })
  return (
    <section ref={root} id="mentor" aria-label="Mentor and judge" className="page py-[clamp(5rem,16svh,10rem)] max-[899px]:!pr-9 min-[900px]:!pr-[9.4vw]">
      <h2 aria-label={MENTOR.title.join(' ')} className="display text-[min(11vw,22svh)] max-[899px]:text-[17vw]">
        {MENTOR.title.map((row) => <span key={row} aria-hidden="true" className="block overflow-hidden whitespace-nowrap pt-[0.06em]"><span data-w className="block">{row}</span></span>)}
      </h2>
      <p data-point="mentor-line" className="mt-6 w-fit text-[clamp(1.2rem,2.3vw,2.2rem)] font-medium leading-[1.25]">{MENTOR.line}</p>
      <div className="mt-[clamp(3rem,9svh,6rem)] grid gap-x-5 gap-y-12 min-[900px]:grid-cols-2">
        {MENTOR.photos.map(({ photo, alt, focus, caption }) => (
          <figure key={photo} data-point={`mentor-${caption.toLowerCase()}`}>
            <div data-photo className="aspect-[4/3] overflow-hidden rounded-[10px]">
              <img src={photo} alt={alt} width={800} height={533} loading="lazy" decoding="async" className="size-full object-cover" style={{ objectPosition: focus }} />
            </div>
            <figcaption className="display mt-4 text-[clamp(1.9rem,3.1vw,3.4rem)]">{caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
