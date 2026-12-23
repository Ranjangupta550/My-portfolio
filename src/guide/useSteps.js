import { useEffect } from 'react'
import { GUIDE } from '../content/guide.js'
import { isHeld, landAt, onScroll, scrollEnd, scrollGoal, seize, setSteer, travel } from '../lib/scroll.js'
import { hurryName, whenOpened } from '../lib/start.js'
import { prefersReducedMotion } from '../lib/store.js'
import { stretch } from '../lib/stretch.js'
import { placeOf, takeOff, tourState } from './autopilot.js'
import { headFor } from './heading.js'
import { edgeBetween, nearestStop, nextStop, pushes, zonesFrom } from './steps.js'

/* One scroll plays one step.

   In the sections that hold still while their words change, how far you scroll used to decide
   how much you saw: a small scroll left half a word, a fast one skipped whole answers. Here a
   push only says "next" or "back", and the page travels to the next rest by itself. The rests
   are the ones the tour uses (content/guide.js), so both always show the same thing.

   Nobody is ever made to wait. The page sets off at full speed on the first push, and pushing
   on while it is still under way sends it straight on to the rest after that. Holding a step
   until its animation had finished made the site feel stuck. */
const HELD = ['about', 'system', 'journey', 'wins']
const SAME = 0.65 // seconds: pushes this close together are one gesture, however wild
const LIFT = 0.16 // seconds the aircraft is ahead of the page when it leaves
const OPENING = 1.75 // seconds until the aircraft is in the picture on the landing page
const NAME = 0.7 // seconds the name needs to stand, once it is hurried

const top = (id) => document.getElementById(id)?.offsetTop ?? 0
const rests = (id) => GUIDE.filter((s) => s.stop === id).map(placeOf)

export function useSteps() {
  useEffect(() => {
    if (prefersReducedMotion()) return
    let [key, zones] = ['', []]
    let [movingUntil, touchedAt, finger, before, idle, waiting, openedAt] = [0, -Infinity, null, window.scrollY, 0, 0, Infinity]
    let [began, goal, heading] = [-Infinity, 0, 0] // the step being made: since when, to where, which way
    const push = pushes()
    whenOpened.then(() => { openedAt = performance.now() })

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
      const seconds = Math.min(1.1, Math.max(0.55, 0.45 + 0.4 * screens))
      const leaving = window.scrollY < 4 && y > 4
      const lift = leaving ? LIFT : 0
      clearTimeout(waiting)
      began = performance.now()
      ;[goal, heading] = [y, Math.sign(y - window.scrollY)]
      movingUntil = began + (lift + seconds) * 1000
      headFor(y)
      if (!leaving) return travel(y, seconds)
      takeOff()
      waiting = setTimeout(() => travel(y, seconds), lift * 1000)
    }
    /* On to the next rest, or the one before. While a step is under way "next" means after
       the one it is heading for; turning round counts from where the page is now. */
    const next = (down) => {
      const moving = performance.now() < movingUntil
      const y = nextStop(places(), moving && heading === (down ? 1 : -1) ? goal : window.scrollY, down)
      if (y === null) return
      if (window.scrollY < 4 && down) {
        /* Someone who scrolls during the opening gets the name at once, then the take-off. */
        const now = performance.now()
        const wait = Math.max(openedAt + OPENING * 1000, hurryName() + NAME * 1000) - now
        if (wait > 0) {
          clearTimeout(waiting)
          ;[began, movingUntil, goal, heading] = [now, now + wait, window.scrollY, 1]
          waiting = setTimeout(() => { if (!isHeld() && !tourState().touring) go(y) }, wait)
          return
        }
      }
      go(y)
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
      const moving = now < movingUntil
      const turned = moving && heading !== (down ? 1 : -1)
      const ready = !moving || turned || now - began > SAME * 1000
      const from = moving && !turned ? goal : window.scrollY
      if (nextStop(places(), from, down) !== null) {
        const pushed = touch ? ready && !finger.used && Math.abs(finger.y) > 18 : typed ? ready : push(now, deltaY, ready)
        if (pushed) {
          if (finger) finger.used = true
          next(down)
        }
        return taken()
      }
      if (!ready) {
        if (!touch) push(now, deltaY, false)
        return taken()
      }
      if (touch) return true
      push(now, deltaY, false)
      movingUntil = 0
      const edge = edgeBetween(places(), window.scrollY, scrollGoal() + deltaY)
      if (edge !== null) {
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
          movingUntil = now + 350
          ;[began, goal, heading] = [now, edge, Math.sign(edge - before)]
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
      clearTimeout(waiting)
      window.removeEventListener('resize', later)
    }
  }, [])
}
