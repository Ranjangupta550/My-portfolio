import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/store.js'

const LIFE = 240 // ms before trail fades completely away

/* Silky aerodynamic cursor slipstream + soft ambient glow for fine pointers.
   Never covers text with heavy crosshairs, and stops drawing immediately once still. */
export default function PointerEffect() {
  const glow = useRef()
  const canvas = useRef()

  useEffect(() => {
    if (prefersReducedMotion()) return
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return

    const c = canvas.current
    const g = c.getContext('2d')
    let w = 0
    let h = 0
    let dpr = 1
    let active = false
    let onRed = false
    let hovering = false
    let tx = -200
    let ty = -200
    let gx = -200
    let gy = -200
    let id = 0
    const pts = []

    const fit = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      w = window.innerWidth
      h = window.innerHeight
      c.width = Math.max(1, Math.round(w * dpr))
      c.height = Math.max(1, Math.round(h * dpr))
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    fit()

    const draw = (now) => {
      if (document.hidden) {
        id = 0
        return
      }
      g.clearRect(0, 0, w, h)

      /* Smooth ambient glow behind content */
      gx += (tx - gx) * 0.14
      gy += (ty - gy) * 0.14
      if (glow.current) {
        glow.current.style.transform = `translate3d(${gx}px, ${gy}px, 0) translate(-50%, -50%)`
        glow.current.style.opacity = !active || onRed ? '0' : hovering ? '0.85' : '0.55'
      }

      /* Prune expired trail points */
      while (pts.length && now - pts[0].t > LIFE) pts.shift()

      if (pts.length >= 2) {
        g.lineCap = 'round'
        g.lineJoin = 'round'
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1]
          const b = pts[i]
          const age = 1 - (now - b.t) / LIFE
          if (age <= 0) continue
          const progress = i / (pts.length - 1)
          const alpha = age * age * progress * (onRed ? 0.55 : 0.65)
          g.strokeStyle = onRed
            ? `rgba(255, 255, 255, ${alpha.toFixed(3)})`
            : i > pts.length * 0.55
              ? `rgba(227, 23, 42, ${alpha.toFixed(3)})`
              : `rgba(246, 241, 235, ${(alpha * 0.65).toFixed(3)})`
          g.lineWidth = Math.max(0.6, progress * age * 2.2)
          g.beginPath()
          const mx = (a.x + b.x) / 2
          const my = (a.y + b.y) / 2
          g.moveTo(a.x, a.y)
          g.quadraticCurveTo(a.x, a.y, mx, my)
          g.lineTo(b.x, b.y)
          g.stroke()
        }
      }

      const movingGlow = active && (Math.abs(tx - gx) > 0.25 || Math.abs(ty - gy) > 0.25)
      if (pts.length > 1 || movingGlow) id = requestAnimationFrame(draw)
      else id = 0
    }

    const wake = () => {
      if (!id && !document.hidden) id = requestAnimationFrame(draw)
    }

    const onMove = (e) => {
      if (e.pointerType === 'touch') {
        active = false
        pts.length = 0
        if (glow.current) glow.current.style.opacity = '0'
        return
      }
      const now = performance.now()
      if (!active) {
        active = true
        gx = e.clientX
        gy = e.clientY
      }
      tx = e.clientX
      ty = e.clientY
      const last = pts[pts.length - 1]
      if (!last || Math.hypot(tx - last.x, ty - last.y) >= 3) {
        pts.push({ x: tx, y: ty, t: now })
        if (pts.length > 22) pts.shift()
      }
      const target = e.target
      hovering = !!target?.closest?.('a, button, [role="button"], [data-card]')
      onRed = !!target?.closest?.('.on-red')
      wake()
    }

    const onLeave = () => {
      active = false
      hovering = false
      wake()
    }

    window.addEventListener('resize', fit)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', wake)

    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('resize', fit)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [])

  return (
    <>
      <div
        ref={glow}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-0 size-72 rounded-full opacity-0 transition-opacity duration-300 max-[899px]:hidden"
        style={{ background: 'radial-gradient(circle, rgba(227,23,42,0.12) 0%, rgba(246,241,235,0.03) 38%, transparent 70%)' }}
      />
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 size-full max-[899px]:hidden" />
    </>
  )
}
