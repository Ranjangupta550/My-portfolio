import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { GUIDE, MORE } from '../content/guide.js'
import { prefersReducedMotion } from '../lib/store.js'
import SceneGuard from '../ui/SceneGuard.jsx'
import { STOPS } from '../content/profile.js'
import { placeOf, setSaying, stepNow, tourState, useTour } from './autopilot.js'
import { FLIGHT, guideAt } from './handoff.js'
import { heightAt, scale, share } from './height.js'

const GuidePlane = lazy(() => import('./GuidePlane.jsx'))

/* True from the visitor's first move. The guide only shows after a scroll, so building its
   3D while the landing page opens would slow that page down for something nobody can see. */
const MOVES = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll']
function useFirstMove() {
  const [moved, setMoved] = useState(false)
  useEffect(() => {
    if (moved) return
    const go = () => setMoved(true)
    MOVES.forEach((m) => window.addEventListener(m, go, { once: true, passive: true }))
    return () => MOVES.forEach((m) => window.removeEventListener(m, go))
  }, [moved])
  return moved
}

/* The plane that leads the way. Its height is how much of the page you have seen, written
   next to it in percent, on a line that stands still like the scale of an altimeter. It
   stays in the empty margin and speaks through the tour bar, so it never covers the page. */
export default function Guide() {
  const { busy } = useTour()
  const box = useRef()
  const shadow = useRef()
  const flown = useRef()
  const branch = useRef()
  const tip = useRef()
  const label = useRef()
  const land = useRef()
  const asked = useRef(0)
  const flight = useRef({ vx: 0, vy: 0, face: -1, parked: false })
  const [step, setStep] = useState(-1)
  const [awake, setAwake] = useState(false)
  const [line, setLine] = useState(null)
  const wanted = useFirstMove() || awake
  const still = prefersReducedMotion()

  useEffect(() => {
    if (still) return
    const f = flight.current
    let [r, size, last, before, speed, shown] = [null, '', -2, window.scrollY, 0, -1]
    let [reach, target, isAwake, launchTime, taken] = [0, null, false, 0, 0]
    const tick = (time, ms) => {
      const { busy, launching } = tourState()
      if (busy) return
      const dt = Math.max(0.001, Math.min(ms / 1000, 0.05))
      const y = window.scrollY
      const h = window.innerHeight
      const nowAwake = launching || y > h * 0.45
      if (nowAwake !== isAwake) {
        isAwake = nowAwake
        if (launching) launchTime = taken = 0
        setAwake(nowAwake)
      }
      if (!nowAwake && y < h * 0.35) return
      const now = `${window.innerWidth} ${h} ${document.documentElement.scrollHeight}`
      if (now !== size) {
        size = now
        const w = window.innerWidth
        const end = document.documentElement.scrollHeight - h
        /* measured without the scrollbar, or the plane's wing and the percent end up under it */
        const x = w < 900 ? document.documentElement.clientWidth - 24 : Math.min(w * 0.957, document.documentElement.clientWidth - Math.min(144, Math.max(87, w * 0.09)) / 2 - 6)
        r = { w, h, x, end, pad: w < 900 ? 10 : 15, ...scale(w, h) }
        /* one mark where each part of the page begins */
        setLine({ ...r, dots: STOPS.map((s) => ({ id: s.id, y: heightAt(share(placeOf(GUIDE.find((g) => g.stop === s.id)), end), r) })) })
      }
      const at = stepNow()
      if (at !== last) {
        setStep((last = at))
        const name = GUIDE[at]?.point
        target = name ? document.querySelector(`[data-point="${name}"]`) : null
        reach = 0
      }
      const part = share(y, r.end)
      speed += ((y - before) / dt - speed) * (1 - Math.exp(-dt * 10))
      before = y
      const high = heightAt(part, r)
      const shy = launching ? 0 : Math.max(0, 1 - (y - r.h * 0.45) / (r.h * 0.4)) // comes in from above on manual scroll
      const vy = high - shy * shy * r.h * 0.4
      const vx = r.x
      let arrived = 1
      if (launching) {
        /* the aircraft from the landing page is on its way here; take over when it arrives */
        launchTime += dt
        if (guideAt.ready && launchTime > FLIGHT.guideIn) taken += dt
        const u = Math.min(1, taken / FLIGHT.swap)
        arrived = u * u * (3 - 2 * u)
      }
      Object.assign(guideAt, { x: vx, y: vy, size: box.current.offsetHeight })
      f.vx = 0
      f.vy = Math.max(-500, Math.min(500, speed * 0.25))
      f.parked = part > 0.998

      /* What it is talking about. Words that have faded out are still in the page, so ask
         before pointing at them. */
      const b = target?.getBoundingClientRect()
      const seen = b && target.style.visibility !== 'hidden' && b.bottom > r.h * 0.06 && b.top < r.h * 0.86
      reach += ((seen && Math.abs(speed) < 260 ? 1 : 0) - reach) * (1 - Math.exp(-dt * 6))
      branch.current.style.opacity = tip.current.style.opacity = reach
      if (seen) {
        const top = GUIDE[at]?.from === 'top'
        const level = Math.max(r.h * 0.05, top ? b.top - 26 : (b.top + b.bottom) / 2)
        const [ex, ey] = top ? [(b.left + b.right) / 2, b.top - 6] : [Math.min(b.right + 14, r.x - 20), level]
        const cx = r.x + (ex - r.x) * reach
        branch.current.setAttribute('d', `M${r.x} ${vy}V${level}H${cx}${top && reach > 0.97 ? `V${ey}` : ''}`)
        tip.current.setAttribute('cx', cx)
        tip.current.setAttribute('cy', top && reach > 0.97 ? ey : level)
      }
      flown.current.setAttribute('d', `M${r.x} ${r.from}V${Math.max(r.from, vy)}`)
      const percent = Math.round(part * 100)
      if (percent !== shown) label.current.firstChild.textContent = `${(shown = percent)}%`
      box.current.style.opacity = flown.current.style.opacity = String(arrived)
      box.current.style.transform = `translate3d(${vx}px, ${vy}px, 0) translate(-50%, -50%)`
      if (land.current) land.current.style.opacity = part > 0.9 ? 0 : 1
      shadow.current.style.opacity = Math.max(0, (part - 0.985) / 0.015)
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [still])

  /* It says its line, then keeps quiet. */
  const say = GUIDE[step]?.say
  useEffect(() => {
    if (!say) return
    setSaying(say)
    asked.current = 0
    const t = setTimeout(() => setSaying(null), 5200)
    return () => {
      clearTimeout(t)
      setSaying(null)
    }
  }, [say])

  /* Click it and it tells you more about where you are. */
  const tellMore = () => {
    const lines = MORE[GUIDE[step]?.stop]
    if (lines) setSaying(lines[asked.current++ % lines.length])
  }

  if (still) return null
  const onRed = GUIDE[step]?.red
  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" style={{ visibility: awake ? 'visible' : 'hidden' }}>
      {line && (
        <svg aria-hidden="true" className="guide-line absolute inset-0 size-full" data-awake={awake || undefined} fill="none" strokeWidth="2">
            <path d={`M${line.x} ${line.from}V${line.to}`} className={`transition-[stroke] duration-500 ${onRed ? 'stroke-white/40' : 'stroke-white/22'}`} />
            {/* a mark every twentieth of the way */}
            <path d={`M${line.x} ${line.from - 1}V${line.to + 1}`} strokeWidth="11" strokeDasharray={`2 ${(line.to - line.from) / 20 - 2}`} className={`transition-[stroke] duration-500 ${onRed ? 'stroke-white/60' : 'stroke-white/28'}`} />
            {line.dots.slice(0, -1).map((dot) => (
              <circle key={dot.id} cx={line.x} cy={dot.y} r="4.5" strokeWidth="2.5" className={`transition-[stroke,fill] duration-500 ${onRed ? 'fill-red stroke-white' : 'fill-page stroke-red'}`} />
            ))}
            {/* where all of this is going: the landing pad, there from the first moment */}
            <g className={onRed ? 'stroke-white' : 'stroke-ink'}>
              <circle cx={line.x} cy={line.to} r={line.pad} className={onRed ? 'fill-red' : 'fill-page'} />
              <path d={`M${line.x - line.pad * 0.32} ${line.to - line.pad * 0.45}v${line.pad * 0.9}M${line.x + line.pad * 0.32} ${line.to - line.pad * 0.45}v${line.pad * 0.9}M${line.x - line.pad * 0.32} ${line.to}h${line.pad * 0.64}`} strokeWidth="2.4" />
            </g>
            <text ref={land} x={line.x} y={line.to + line.pad + 16} textAnchor="middle" fontSize={line.w < 900 ? 10.5 : 12} className={`font-sans font-semibold transition-opacity duration-300 ${onRed ? 'fill-white' : 'fill-soft'}`}>Land</text>
            <circle cx={line.x} cy={line.to} r={line.pad} className="guide-ping stroke-red" />
            <circle cx={line.x} cy={line.from} r="4" className="guide-fall fill-red" style={{ '--fall': `${line.to - line.from}px` }} />
        </svg>
      )}
      <svg aria-hidden="true" className="absolute inset-0 size-full" fill="none" strokeWidth="2">
        <path ref={flown} className={`transition-[stroke] duration-500 ${onRed ? 'stroke-white' : 'stroke-red'}`} />
        <path ref={branch} className={onRed ? 'stroke-white' : 'stroke-red'} style={{ opacity: 0 }} />
        <circle ref={tip} r="5" className={onRed ? 'fill-white' : 'fill-red'} style={{ opacity: 0 }} />
      </svg>
      <div ref={box} className="absolute left-0 top-0 h-[clamp(58px,6vw,96px)] w-[clamp(87px,9vw,144px)] max-[899px]:h-[31px] max-[899px]:w-[46px] drop-shadow-[0_8px_10px_rgb(0_0_0/.45)]" style={{ transform: 'translate3d(90vw, -200px, 0)' }}>
        <span ref={shadow} aria-hidden="true" className="absolute inset-x-[10%] bottom-[2%] h-[18%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(0_0_0/.5),transparent)]" style={{ opacity: 0 }} />
        <SceneGuard><Suspense fallback={null}>{wanted && <GuidePlane motion={flight} active={awake && !busy} />}</Suspense></SceneGuard>
        <span ref={label} aria-hidden="true" className="absolute left-1/2 top-[calc(100%-2px)] -translate-x-1/2 rounded-[10px] bg-page px-2 py-0.5 text-center text-[17px] font-semibold leading-tight text-ink max-[899px]:px-1.5 max-[899px]:text-[11.5px]"><span className="block tabular-nums" /><span className="block whitespace-nowrap text-[11.5px] font-medium text-soft max-[899px]:hidden">{STOPS.find((s) => s.id === GUIDE[step]?.stop)?.name ?? 'What I did'}</span></span>
        <button onClick={tellMore} aria-label="Ask the guide to tell you more" className="pointer-events-auto absolute inset-0 cursor-pointer rounded-full" />
      </div>
    </div>
  )
}
