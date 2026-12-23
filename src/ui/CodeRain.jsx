import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/store.js'

const GLYPHS = '01{}[]<>/=+*;:#&|01ABCDEF'
const pick = () => GLYPHS[(Math.random() * GLYPHS.length) | 0]

/* Falling code. Each column has a bright leading character and a red tail that fades. */
export default function CodeRain({ active, className = '' }) {
  const ref = useRef()
  useEffect(() => {
    const c = ref.current
    const x = c.getContext('2d')
    const still = prefersReducedMotion()
    const size = 19
    let drops = []
    const fit = () => {
      c.width = c.clientWidth
      c.height = c.clientHeight
      drops = Array.from({ length: Math.ceil(c.width / size) }, () => ({ y: Math.random() * -60, speed: 0.35 + Math.random() * 0.65 }))
      x.font = `600 ${size - 3}px ui-monospace, Consolas, monospace`
      x.textAlign = 'center'
    }
    const step = () => {
      /* rub out a little of everything, so old characters fade but the page shows through */
      x.globalCompositeOperation = 'destination-out'
      x.fillStyle = 'rgba(0,0,0,.075)'
      x.fillRect(0, 0, c.width, c.height)
      x.globalCompositeOperation = 'source-over'
      drops.forEach((d, i) => {
        const before = Math.floor(d.y)
        d.y += d.speed
        const row = Math.floor(d.y)
        if (row === before) return
        const px = i * size + size / 2
        x.fillStyle = '#e3172a'
        x.fillText(pick(), px, before * size)
        x.fillStyle = '#ffe9e4'
        x.fillText(pick(), px, row * size)
        if (row * size > c.height + 40 && Math.random() > 0.9) d.y = Math.random() * -20
      })
    }
    fit()
    const resize = new ResizeObserver(fit)
    resize.observe(c)
    if (still) {
      for (let i = 0; i < 90; i++) step()
      return () => resize.disconnect()
    }
    if (!active) return () => resize.disconnect()
    let last = 0
    let id = requestAnimationFrame(function tick(t) {
      if (t - last > 42) {
        last = t
        step()
      }
      id = requestAnimationFrame(tick)
    })
    return () => {
      cancelAnimationFrame(id)
      resize.disconnect()
    }
  }, [active])
  return <canvas ref={ref} aria-hidden="true" className={className} />
}
