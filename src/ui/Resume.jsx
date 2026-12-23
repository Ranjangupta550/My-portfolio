import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { PERSON } from '../content/profile.js'
import { setBusy } from '../guide/autopilot.js'
import { resumeDownload, resumeView } from '../lib/resume.js'
import { holdScroll } from '../lib/scroll.js'
import ResumeNodes, { placeNodes } from './ResumeNodes.jsx'

/* Nothing is shown until PERSON.resume in content/profile.js has a link. */
export const hasResume = Boolean(PERSON.resume)
const icon = { viewBox: '0 0 20 20', className: 'size-4', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

/* The resume itself, read without leaving the site. Google shows it, so it is always the
   newest version. It is only fetched once someone asks for it. */
function Preview({ onClose }) {
  const box = useRef()
  const [shown, setShown] = useState(false)
  useEffect(() => {
    box.current.showModal()
    holdScroll(true)
    setBusy(true)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      holdScroll(false)
      setBusy(false)
      document.documentElement.style.overflow = ''
    }
  }, [])
  return (
    <motion.dialog
      ref={box}
      aria-labelledby="resume-title"
      data-lenis-prevent
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === box.current) onClose() }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-page/80 p-0 text-ink backdrop:bg-transparent min-[700px]:px-6 min-[700px]:py-[3svh]"
    >
      <motion.div initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 40 }} transition={{ type: 'spring', stiffness: 300, damping: 32 }} className="mx-auto flex h-full max-w-[58rem] flex-col overflow-hidden bg-panel min-[700px]:rounded-[24px]">
        <header className="flex items-center gap-2.5 py-3 pl-5 pr-3">
          <h2 id="resume-title" className="display mr-auto text-[2.1rem]">Resume</h2>
          <a href={resumeDownload(PERSON.resume)} target="_blank" rel="noreferrer" aria-label="Download the resume as PDF" className="btn min-h-11 gap-2 bg-red !px-5 text-white hover:bg-white hover:text-page"><svg {...icon}><path d="M10 3v9.500M6 8.800l4 4 4-4M4 16.500h12" /></svg>Download</a>
          <button onClick={onClose} className="btn min-h-11 bg-white/12 !px-5 hover:bg-white hover:text-page">Close</button>
        </header>
        <div className="relative min-h-0 flex-1 bg-[#e9e6e1]">
          {!shown && <p role="status" className="absolute inset-0 grid place-content-center text-lg font-medium text-page">Opening the resume…</p>}
          <iframe src={resumeView(PERSON.resume)} title={`Resume of ${PERSON.name}`} onLoad={() => setShown(true)} className="relative size-full border-0" />
        </div>
      </motion.div>
    </motion.dialog>
  )
}

/* Point at it, or tap it on a phone, and it offers to show the resume or to download it. */
export default function Resume({ className = '' }) {
  const [reading, setReading] = useState(false)
  const [open, setOpen] = useState(null) // where the two nodes go, or null while they are away
  const button = useRef()
  const all = useRef()
  const closing = useRef()
  const touch = useRef(false)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const away = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !all.current.contains(e.target)) setOpen(null) }
    window.addEventListener('pointerdown', away)
    window.addEventListener('keydown', away)
    return () => {
      window.removeEventListener('pointerdown', away)
      window.removeEventListener('keydown', away)
    }
  }, [open])
  if (!hasResume) return null

  const over = (e) => {
    if (e.pointerType !== 'mouse') return
    clearTimeout(closing.current)
    setOpen((o) => o ?? placeNodes(button.current))
  }
  /* a moment's grace, so that a hand that slips off the edge does not lose the choices */
  const out = (e) => { if (e.pointerType === 'mouse') closing.current = setTimeout(() => setOpen(null), 180) }
  const read = () => {
    setOpen(null)
    setReading(true)
  }
  /* A mouse has the choices already, so its click goes straight to the resume. A finger or
     the keyboard opens and closes them. */
  const press = (e) => (e.detail && !touch.current ? read() : setOpen((o) => (o ? null : placeNodes(button.current))))
  return (
    <div ref={all} onPointerEnter={over} onPointerLeave={out} className="relative">
      <button ref={button} onPointerDown={(e) => { touch.current = e.pointerType !== 'mouse' }} onClick={press} aria-expanded={!!open} aria-controls={id} className={`btn gap-2 ${className}`}>
        <svg {...icon}><path d="M5 2.500h6.500L15.500 6.500v11h-10.500zM11 2.800v4h4M8 10.500h4.500M8 13.800h4.500" /></svg>
        Resume
      </button>
      <AnimatePresence>{open && <ResumeNodes key="nodes" id={id} at={open} download={resumeDownload(PERSON.resume)} onRead={read} onDone={() => setOpen(null)} />}</AnimatePresence>
      {createPortal(
        <AnimatePresence onExitComplete={() => button.current?.focus({ preventScroll: true })}>{reading && <Preview onClose={() => setReading(false)} />}</AnimatePresence>,
        document.body,
      )}
    </div>
  )
}
