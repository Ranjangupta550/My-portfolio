import { useEffect } from 'react'
import { GUIDE } from '../content/guide.js'
import { isHeld, landAt, onScroll, scrollEnd, scrollGoal, seize, setSteer, travel } from '../lib/scroll.js'
import { whenOpened } from '../lib/start.js'
import { prefersReducedMotion } from '../lib/store.js'
import { stretch } from '../lib/stretch.js'
import { placeOf, takeOff, tourState } from './autopilot.js'
import { edgeBetween, nearestStop, nextStop, pushes, zonesFrom } from './steps.js'

/* One scroll plays one step.

   In the sections that hold still while their words change, how far you scroll used to decide
   how much you saw: a small scroll left half a word, a fast one skipped whole answers. Here a
   push only says "next" or "back", and the page travels to the next rest by itself. The rests
   are the ones the tour uses (content/guide.js), so both always show the same thing. */
const HELD = ['about', 'system', 'journey', 'wins']
const READ = 0.45 // seconds every step stays, so its last words have landed
const LIFT = 0.36 // seconds the aircraft is ahead of the page when it leaves
const NAME = 2.3 // seconds the landing page needs until the name stands

const top = (id) => document.getElementById(id)?.offsetTop ?? 0
const rests = (id) => GUIDE.filter((s) => s.stop === id).map(placeOf)

export function useSteps() {
  useEffect(() => {
    if (prefersReducedMotion()) return
    let [key, zones] = ['', []]
    let [movingUntil, restUntil, touchedAt, finger, before, idle, queued] = [0, 0, -Infinity, null, window.scrollY, 0, 0]
    const push = pushes()
    const seen = new Set()
    whenOpened.then(() => { restUntil = performance.now() + NAME * 1000 })

    /* how long this rest needs: its picture's time on the first visit, a moment after that */
    const stay = (y) => {
      const step = GUIDE.find((s) => s.play && Math.abs(placeOf(s) - y) < 4)
      if (!step || seen.has(step)) return READ
      seen.add(step)
      return step.play
    }

    const places = () => {
      const h = window.innerHeight
      const now = `${window.innerWidth} ${h} ${document.documentElement.scrollHeight}`
      if (now !== key) {
        key = now
        /* each zone starts with the end of what came before it and ends at what follows */
        zones = zonesFrom([
          [0, ...rests('about'), ...rests('system'), top('skills')],
          [top('journey') - h, ...rests('journey'), top('voices')],
          [top('wins') - h, ...rests('wins'), top('mentor')],
        ])
      }
      return zones
    }
    const go = (y) => {
      const screens = Math.abs(y - window.scrollY) / window.innerHeight
      const seconds = Math.min(1.6, Math.max(0.6, 0.5 + 0.55 * screens))
      const leaving = window.scrollY < 4 && y > 4
      const lift = leaving ? LIFT : 0
      clearTimeout(queued)
      movingUntil = performance.now() + (lift + seconds) * 1000
      restUntil = movingUntil + stay(y) * 1000
      if (!leaving) return travel(y, seconds)
      takeOff()
      setTimeout(() => travel(y, seconds), lift * 1000)
    }
    /* A push while a picture is still playing is kept, and carried out when it is done.
       Going back never waits: that has been seen. */
    const next = (down) => {
      const y = nextStop(places(), window.scrollY, down)
      if (y === null) return
      const wait = down ? restUntil - performance.now() : 0
      clearTimeout(queued)
      if (wait <= 0) go(y)
      else queued = setTimeout(() => { if (!isHeld() && !tourState().touring && !tourState().busy) next(true) }, wait + 10)
    }

    /* Every wheel, touch and key goes through here first. false: handled, do not scroll. */
    const steer = ({ deltaX, deltaY, event }) => {
      if (event.ctrlKey || isHeld() || tourState().busy || event.target.closest?.('[data-lenis-prevent]')) return true
      const now = performance.now()
      const touch = event.type.startsWith('touch')
      const typed = event.type === 'keydown'
      const taken = () => {
        if (event.cancelable) event.preventDefault()
        return false
      }
      if (typed && (event.key === 'Home' || event.key === 'End')) return true
      if (touch) {
        touchedAt = now
        if (event.type === 'touchstart') finger = { x: 0, y: 0, used: false }
        if (event.type === 'touchend') {
          const used = finger?.used
          finger = null
          if (used || now < movingUntil) return false // or lifting the finger would stop the step
        }
        if (!finger || event.type !== 'touchmove' || event.touches.length > 1) return true
        finger.x += deltaX
        finger.y += deltaY
        finger.across ??= Math.hypot(finger.x, finger.y) > 6 ? Math.abs(finger.x) > Math.abs(finger.y) : undefined
        if (finger.across) return true // turning the avatar, not scrolling
      } else if (Math.abs(deltaX) > Math.abs(deltaY)) return true
      if (!deltaY) return true

      const down = deltaY > 0
      if (now < movingUntil) {
        if (!touch) push(now, deltaY, false)
        return taken()
      }
      if (nextStop(places(), window.scrollY, down) !== null) {
        const pushed = touch ? !finger.used && Math.abs(finger.y) > 28 : typed || push(now, deltaY, true)
        if (pushed) {
          if (finger) finger.used = true
          next(down)
        }
        return taken()
      }
      if (touch) return true
      push(now, deltaY, false)
      if (now < restUntil) return taken()
      const edge = edgeBetween(places(), window.scrollY, scrollGoal() + deltaY)
      if (edge !== null) {
        restUntil = now + READ * 1000
        travel(edge)
        return taken()
      }
      if (!typed && (down ? window.scrollY >= scrollEnd() - 1 : window.scrollY <= 1)) {
        stretch(document.getElementById(down ? 'contact' : 'top'), deltaY)
        return taken()
      }
      return true
    }

    const settle = () => {
      const { touring, launching, busy } = tourState()
      if (touring || launching || busy || isHeld() || finger || performance.now() < movingUntil) return
      const rest = nearestStop(places(), window.scrollY)
      if (rest !== null && Math.abs(rest - window.scrollY) > 3) go(rest)
    }
    const later = () => {
      clearTimeout(idle)
      idle = setTimeout(settle, 420)
    }
    /* A phone scrolls by itself after a flick, so catch it at the edge of a zone. Anything
       else that leaves the page between two rests, like the scrollbar, is tidied up later. */
    const moved = (native) => {
      const y = window.scrollY
      const now = performance.now()
      if (native && now - touchedAt < 4000 && now > movingUntil && !tourState().touring) {
        const edge = edgeBetween(places(), before, y)
        if (edge !== null) {
          movingUntil = now + 380
          restUntil = movingUntil + READ * 1000
          if (finger) finger.used = true
          seize(edge, 0.35)
        }
      }
      before = y
      later()
    }

    setSteer(steer)
    /* a link to one of these sections lands on its first rest, not just above it */
    landAt((id) => (HELD.includes(id) ? rests(id)[0] : null))
    const off = onScroll(moved)
    window.addEventListener('resize', later)
    return () => {
      setSteer(null)
      landAt(null)
      off()
      clearTimeout(idle)
      clearTimeout(queued)
      window.removeEventListener('resize', later)
    }
  }, [])
}
