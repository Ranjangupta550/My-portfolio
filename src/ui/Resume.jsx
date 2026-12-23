import { PERSON } from '../content/profile.js'
import { resumeLink } from '../lib/resume.js'

/* Nothing is shown until PERSON.resume in content/profile.js has a link. */
export const hasResume = Boolean(PERSON.resume)

export default function Resume({ className = '' }) {
  if (!hasResume) return null
  return (
    <a href={resumeLink(PERSON.resume)} target="_blank" rel="noreferrer" aria-label="Resume, download as PDF" className={`btn gap-2 ${className}`}>
      <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 3v9.500M6 8.800l4 4 4-4M4 16.500h12" /></svg>
      Resume
    </a>
  )
}
