import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { PERSON } from '../content/profile.js'

/* Copying works for everyone; a mailto link does nothing without a mail app set up. */
export default function CopyEmail({ className = '', idle = 'Copy email' }) {
  const [state, setState] = useState('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PERSON.email)
      setState('copied')
    } catch {
      window.location.href = `mailto:${PERSON.email}`
      return
    }
    setTimeout(() => setState('idle'), 2200)
  }
  return (
    <button onClick={copy} data-state={state} className={`btn overflow-hidden data-[state=copied]:!bg-white data-[state=copied]:!text-page ${className}`} aria-label={state === 'idle' ? `${idle} address` : 'Copied email address'}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={state} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.14 }} role="status">
          {state === 'idle' ? idle : 'Copied'}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
