import { useRef } from 'react'
import { VOICES } from '../content/voices.js'
import { useGsap } from '../lib/scroll.js'

const initials = (name) => name.split(' ').map((w) => w[0]).join('')

/* One post with the comment someone left on it. The whole box opens the post. */
function Voice({ post, photo, focus, link, who, how, face, words, n }) {
  return (
    <a href={link} target="_blank" rel="noreferrer" data-voice data-point={`voice-${n}`} aria-label={`${who} on my post “${post}” Opens LinkedIn.`} className={`group block ${n % 2 ? 'min-[900px]:mt-[7vw]' : ''}`}>
      <div className="relative aspect-[16/10] overflow-hidden rounded-[10px]">
        <img src={photo} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" style={{ objectPosition: focus }} />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(13_11_10/.92)_12%,rgb(13_11_10/.35)_48%,transparent_70%)]" />
        <p className="absolute inset-x-5 top-4 max-w-[17em] text-[clamp(1.15rem,1.7vw,1.6rem)] font-semibold leading-[1.2]">{post}</p>
      </div>
      <div data-box className="relative z-10 -mt-[clamp(1.1rem,2.2vw,2rem)] ml-[clamp(0.75rem,2vw,2rem)] mr-3 origin-top-left rounded-[20px] rounded-tl-[4px] bg-ink px-5 py-4 text-page transition-colors duration-300 group-hover:bg-white">
        <div className="flex items-center gap-3">
        {face ? <img src={face} alt="" loading="lazy" className="size-11 shrink-0 rounded-full object-cover" />
          : <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-red font-semibold text-white">{initials(who)}</span>}
          <p className="font-semibold leading-tight">{who} <span className="block font-normal text-[#6b625b]">{how}</span></p>
        </div>
        <p className="mt-3 text-[clamp(1.15rem,1.55vw,1.5rem)] font-medium leading-[1.3]">{words}</p>
        <p className="mt-3 w-fit border-b-2 border-red pb-0.5 text-[15px] font-semibold transition-colors group-hover:text-red">See the post</p>
      </div>
    </a>
  )
}

/* What other people said, shown the way they said it: as a comment on a post. */
export default function Voices() {
  const root = useRef()
  useGsap(root, (gsap) => {
    gsap.fromTo('[data-title]', { yPercent: 110 }, { yPercent: 0, ease: 'power2.out', scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'top 30%', scrub: 0.5 } })
    /* the post is there first, then the message arrives on it */
    gsap.utils.toArray('[data-voice]').forEach((el) => {
      gsap.from(el.querySelector('[data-box]'), { scale: 0.6, autoAlpha: 0, duration: 0.55, ease: 'back.out(1.7)', scrollTrigger: { trigger: el, start: 'top 55%' } })
    })
  })
  return (
    <section ref={root} id="voices" aria-labelledby="voices-title" className="page py-[clamp(5rem,16svh,10rem)] max-[899px]:!pr-9 min-[900px]:!pr-[9.4vw]">
      <h2 id="voices-title" className="display overflow-hidden pt-[0.06em] text-[min(13vw,26svh)] max-[899px]:text-[17vw]"><span data-title className="block">In their words</span></h2>
      <div className="mt-[clamp(2.5rem,8svh,5rem)] grid items-start gap-x-[4vw] gap-y-[clamp(3.5rem,10svh,6rem)] min-[900px]:grid-cols-2">
        {VOICES.map((v, n) => <Voice key={v.who} n={n} {...v} />)}
      </div>
    </section>
  )
}
