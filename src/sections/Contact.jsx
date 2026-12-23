import VariableProximity from '../components/VariableProximity.jsx'
import { PERSON } from '../content/profile.js'
import CopyEmail from '../ui/CopyEmail.jsx'
import Resume from '../ui/Resume.jsx'

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="on-red page max-[899px]:!pr-12 flex min-h-svh flex-col justify-between gap-10 bg-red pb-32 pt-[clamp(3rem,9svh,6rem)] text-white">
      <h2 id="contact-title" className="display text-[min(15.2vw,35svh)] max-[760px]:text-[min(23.5vw,20svh)]">
        <VariableProximity label="Let’s connect" radius={320} falloff="gaussian" style={{ fontFamily: 'inherit' }} fromFontVariationSettings="'wght' 900" toFontVariationSettings="'wght' 200" />
      </h2>
      <div className="flex flex-wrap items-end justify-between gap-8 min-[900px]:pr-[7vw]">
        <div className="transition-opacity duration-200 max-[1199px]:[section:has([data-nodes])_&]:opacity-15">
        <p className="mb-4 text-balance text-[clamp(1.2rem,1.9vw,1.8rem)] font-medium">Hiring a lead who builds? Let’s talk. <span className="block">I’m in {PERSON.city}.</span></p>
        <a href={`mailto:${PERSON.email}`} className="break-all text-[clamp(1.3rem,3vw,2.8rem)] font-semibold leading-tight underline decoration-2 underline-offset-[0.2em] hover:no-underline">{PERSON.email}</a>
        </div>
        {/* on narrow screens the resume comes first, so that its nodes open over no other button */}
        <div className="flex flex-wrap gap-3 max-[1199px]:[&>div]:order-first">
          <CopyEmail className="bg-white text-page hover:bg-page hover:text-white" />
          <Resume className="bg-page text-white" />
          <a className="btn bg-black/20 hover:bg-page" href={PERSON.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="btn bg-black/20 hover:bg-page" href={PERSON.github} target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </div>
    </section>
  )
}
