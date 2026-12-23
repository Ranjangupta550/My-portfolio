import VariableProximity from '../components/VariableProximity.jsx'
import { PERSON } from '../content/profile.js'
import CopyEmail from '../ui/CopyEmail.jsx'

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="on-red page flex min-h-svh flex-col justify-between gap-10 bg-red pb-32 pt-[clamp(3rem,9svh,6rem)] text-white">
      <h2 id="contact-title" className="display text-[min(29vw,37svh)]">
        <VariableProximity label="Say hello" radius={320} falloff="gaussian" style={{ fontFamily: 'inherit' }} fromFontVariationSettings="'wght' 900" toFontVariationSettings="'wght' 200" />
      </h2>
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
        <p className="mb-4 text-[clamp(1.2rem,1.9vw,1.8rem)] font-medium">Need a lead who builds? Write to me.</p>
        <a href={`mailto:${PERSON.email}`} className="break-all text-[clamp(1.3rem,3vw,2.8rem)] font-semibold leading-tight underline decoration-2 underline-offset-[0.2em] hover:no-underline">{PERSON.email}</a>
        </div>
        <div className="flex flex-wrap gap-3">
          <CopyEmail className="bg-white text-page hover:bg-page hover:text-white" />
          <a className="btn bg-black/20 hover:bg-page" href={PERSON.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="btn bg-black/20 hover:bg-page" href={PERSON.github} target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </div>
    </section>
  )
}
