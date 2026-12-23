import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { GUIDE, MORE } from '../content/guide.js'
import { STOPS } from '../content/profile.js'
import { prefersReducedMotion } from '../lib/store.js'
import SceneGuard from '../ui/SceneGuard.jsx'
import { setSaying, stepNow, useTour } from './autopilot.js'
import { buildRoute, lengthAt } from './route.js'

const GuidePlane = lazy(() => import('./GuidePlane.jsx'))

/* The plane that leads the way along one line. Both are worked out from the scroll
   position alone, so they can never drift apart. It stays in
   the empty margin and speaks through the tour bar, so it never covers the page. */
export default function Guide() {
  const { busy } = useTour()
  const box = useRef()
  const shadow = useRef()
  const map = useRef()
  const ahead = useRef()
  const flown = useRef()
  const branch = useRef()
  const tip = useRef()
  const asked = useRef(0)
  const flight = useRef({ vx: 0, vy: 0, face: -1, parked: false })
  const [step, setStep] = useState(-1)
  const [awake, setAwake] = useState(false)
  const [route, setRoute] = useState(null)
  const still = prefersReducedMotion()

  useEffect(() => {
    if (still) return
    const f = flight.current
    let [r, total, size, smooth, last, px, py] = [null, 0, '', window.scrollY, -2, 0, 0]
    let [offset, reach, target] = [0, 0, null]
    const tick = (time, ms) => {
      const dt = Math.max(0.001, Math.min(ms / 1000, 0.05))
      const now = `${window.innerWidth} ${window.innerHeight} ${document.documentElement.scrollHeight}`
      if (now !== size) {
        size = now
        r = buildRoute()
        ahead.current.setAttribute('d', r.d)
        flown.current.setAttribute('d', r.d)
        total = flown.current.getTotalLength()
        flown.current.setAttribute('stroke-dasharray', total)
        setRoute(r)
      }
      const at = stepNow()
      if (at !== last) {
        setStep((last = at))
        const name = GUIDE[at]?.point
        target = name ? document.querySelector(`[data-point="${name}"]`) : null
        reach = 0
      }
      const y = window.scrollY
      smooth += (y - smooth) * (1 - Math.exp(-dt * 7))
      /* When it has something to point at, it leaves its usual height and flies level
         with that thing, however the page moves. */
      let length = lengthAt(smooth, r, total)
      const b = target?.getBoundingClientRect()
      const seen = b && b.bottom > r.h * 0.06 && b.top < r.h * 0.86
      const top = GUIDE[at]?.from === 'top'
      const level = b && (top ? b.top - 26 : (b.top + b.bottom) / 2)
      const want = seen ? Math.min(r.h * 0.8, Math.max(r.h * 0.12, level)) + y - r.top - length : 0
      offset += (want - offset) * (1 - Math.exp(-dt * 5))
      length = Math.min(total, Math.max(0, length + offset))
      const p = flown.current.getPointAtLength(length)
      const shy = Math.max(0, 1 - (y - r.h * 0.45) / (r.h * 0.4)) // comes in from above
      const vy = Math.min(r.h * 0.86, Math.max(r.h * 0.1, p.y - y)) - shy * shy * r.h * 0.5
      const vx = p.x - (r.w < 900 ? 20 : 0)
      f.vx = (vx - px) / dt
      f.vy = (vy - py) / dt
      ;[px, py] = [vx, vy]
      f.parked = total - length < 3
      const bob = f.parked ? 0 : Math.sin(time * 1.7) * 3
      reach += ((seen && Math.abs(want - offset) < 40 ? 1 : 0) - reach) * (1 - Math.exp(-dt * 6))
      branch.current.style.opacity = tip.current.style.opacity = reach
      if (seen) {
        const [ex, ey] = top ? [(b.left + b.right) / 2, b.top - 6] : [Math.min(b.right + 14, r.x - 20), level]
        const cx = r.x + (ex - r.x) * reach
        branch.current.setAttribute('d', top ? `M${r.x} ${level}H${cx}${reach > 0.97 ? `V${ey}` : ''}` : `M${r.x} ${level}H${cx}`)
        tip.current.setAttribute('cx', cx)
        tip.current.setAttribute('cy', top && reach > 0.97 ? ey : level)
      }
      map.current.setAttribute('transform', `translate(0 ${-y})`)
      flown.current.setAttribute('stroke-dashoffset', total - length)
      box.current.style.transform = `translate3d(${vx}px, ${vy + bob}px, 0) translate(-50%, -50%)`
      shadow.current.style.opacity = Math.max(0, 1 - (total - length) / 120)
      setAwake(y > r.h * 0.45)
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
      <svg aria-hidden="true" className="absolute inset-0 size-full">
        <g ref={map} fill="none" strokeWidth="2">
          <path ref={ahead} className="stroke-white/22" />
          <path ref={flown} className={`transition-[stroke] duration-500 ${onRed ? 'stroke-white' : 'stroke-red'}`} />
          {route && STOPS.map((s) => {
            const el = document.getElementById(s.id)
            return s.id !== 'contact' && <circle key={s.id} cx={route.x} cy={el.offsetTop + route.h * 0.3} r="5" strokeWidth="2.5" className={`fill-page transition-[stroke] duration-500 ${onRed ? 'stroke-white' : 'stroke-red'}`} />
          })}
        </g>
        <path ref={branch} fill="none" strokeWidth="2" className={onRed ? 'stroke-white' : 'stroke-red'} style={{ opacity: 0 }} />
        <circle ref={tip} r="5" className={onRed ? 'fill-white' : 'fill-red'} style={{ opacity: 0 }} />
      </svg>
      <div ref={box} className="absolute left-0 top-0 h-[clamp(58px,6vw,96px)] w-[clamp(87px,9vw,144px)] max-[899px]:h-[45px] max-[899px]:w-[68px] drop-shadow-[0_8px_10px_rgb(0_0_0/.45)]" style={{ transform: 'translate3d(90vw, -200px, 0)' }}>
        <span ref={shadow} aria-hidden="true" className="absolute inset-x-[10%] bottom-[2%] h-[18%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(0_0_0/.5),transparent)]" style={{ opacity: 0 }} />
        <SceneGuard><Suspense fallback={null}><GuidePlane motion={flight} active={awake && !busy} /></Suspense></SceneGuard>
        <button onClick={tellMore} aria-label="Ask the guide to tell you more" className="pointer-events-auto absolute inset-0 cursor-pointer rounded-full" />
      </div>
    </div>
  )
}
