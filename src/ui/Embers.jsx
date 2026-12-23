import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/store.js'
import { subscribe, tourState } from '../guide/autopilot.js'

/* Slow sparks behind the whole page. They drift up, stream past as you scroll, and move
   aside for the pointer. Pauses automatically when hidden or covered by a project dialog. */
export default function Embers() {
  const ref = useRef()
  useEffect(() => {
    if (prefersReducedMotion()) return
    const c = ref.current
    const x = c.getContext('2d')
    let w, h, list
    const fit = () => {
      w = c.width = window.innerWidth
      h = c.height = window.innerHeight
      list = Array.from({ length: Math.min(110, Math.round(w / 10)) }, () => ({ x: Math.random() * w, y: Math.random() * h, z: Math.random() ** 2, p: Math.random() * 7, red: Math.random() < 0.7, dx: 0, dy: 0 }))
    }
    fit()
    const at = { x: -999, y: -999 }
    const point = (e) => { at.x = e.clientX; at.y = e.clientY }
    let from = window.scrollY
    let id = 0
    const draw = (t) => {
      if (document.hidden || tourState().busy) {
        id = 0
        return
      }
      const moved = window.scrollY - from
      from = window.scrollY
      x.clearRect(0, 0, w, h)
      for (const s of list) {
        const [ax, ay] = [s.x - at.x, s.y - at.y]
        const near = Math.max(0, 1 - Math.hypot(ax, ay) / 150)
        s.dx = (s.dx + (ax / 150) * near * 1.4) * 0.93
        s.dy = (s.dy + (ay / 150) * near * 1.4) * 0.93
        s.x += s.dx + Math.sin(t / 2600 + s.p) * 0.22
        s.y += s.dy - 0.12 - s.z * 0.45 - moved * (0.08 + s.z * 0.5)
        if (s.y < -8 || s.y > h + 8) s.x = Math.random() * w
        s.y = ((s.y + 8) % (h + 16) + h + 16) % (h + 16) - 8
        x.globalAlpha = (0.16 + s.z * 0.6) * (0.65 + 0.35 * Math.sin(t / 700 + s.p * 3))
        x.fillStyle = s.red ? '#ff3344' : '#fff1ea'
        x.beginPath()
        x.arc(s.x, s.y, 0.7 + s.z * 1.7, 0, 7)
        x.fill()
      }
      id = requestAnimationFrame(draw)
    }
    const sync = () => {
      if (!document.hidden && !tourState().busy && !id) {
        from = window.scrollY
        id = requestAnimationFrame(draw)
      }
    }
    sync()
    const offTour = subscribe(sync)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('resize', fit)
    window.addEventListener('pointermove', point, { passive: true })
    return () => {
      cancelAnimationFrame(id)
      offTour()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('resize', fit)
      window.removeEventListener('pointermove', point)
    }
  }, [])
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 size-full" />
}
