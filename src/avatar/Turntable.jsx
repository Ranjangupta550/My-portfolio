import { useEffect, useRef, useState } from 'react'
import { pointer, prefersReducedMotion } from '../lib/store.js'
import { SETS, frameAt, loadFrames, nearest } from './frames.js'
import Stage, { useHand } from './Stage.jsx'
import { damp, facing, newTurn, stepTurn } from './turn.js'

/* a sheet of red code, used to draw the avatar before it turns solid */
function codeSheet(size) {
  const c = document.createElement('canvas')
  c.width = c.height = size * 24
  const g = c.getContext('2d')
  g.font = `600 ${size}px ui-monospace, Consolas, monospace`
  for (let y = 0; y < 24; y++) for (let x = 0; x < 40; x++) {
    g.fillStyle = `rgba(255, ${40 + Math.random() * 60}, ${50 + Math.random() * 40}, ${0.35 + Math.random() * 0.65})`
    g.fillText('01{}<>/=;+'[Math.floor(Math.random() * 10)], x * size * 0.6, (y + 0.85) * size)
  }
  return c
}

/* Ranjan's avatar. It arrives as red code while it makes one full turn, a scan line makes
   it solid, then it follows the cursor. Drag it, or press the button, to see every side. */
export default function Turntable({ active, fallback }) {
  const canvas = useRef()
  const { hand, seen, stage } = useHand()
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [set] = useState(() => (window.innerWidth < 900 ? SETS.small : SETS.large))
  const frames = useRef(null)
  frames.current ??= new Array(set.count).fill(null)
  const turn = useRef(null)
  turn.current ??= { ...newTurn(prefersReducedMotion()), look: 0 }

  useEffect(() => {
    let gone = false
    loadFrames(set, frames.current, () => gone).then((more) => { if (!gone) { setReady(true); more() } }).catch((e) => {
      console.error('The avatar failed to load, showing one picture instead', e)
      if (!gone) setFailed(true)
    })
    return () => {
      gone = true
      frames.current.forEach((f, i, all) => { f?.close(); all[i] = null })
    }
  }, [set])

  useEffect(() => {
    if (!active || !ready || failed) return
    const el = canvas.current
    const g = el.getContext('2d')
    const still = prefersReducedMotion()
    const layer = document.createElement('canvas')
    const l = layer.getContext('2d')
    let sheet, code, W, H, id, shown, last = performance.now()
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      W = el.width = layer.width = Math.max(1, Math.round(el.clientWidth * dpr))
      H = el.height = layer.height = Math.max(1, Math.round(el.clientHeight * dpr))
      g.imageSmoothingQuality = 'high'
      sheet = codeSheet(Math.max(9, Math.round(H / 62)))
      code = l.createPattern(sheet, 'repeat')
      shown = null
    }
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    fit()
    const draw = (now) => {
      id = requestAnimationFrame(draw)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const m = turn.current
      const h = hand.current
      stepTurn(m, h, dt, seen)
      m.look = damp(m.look, still ? 0 : facing(m, h) * pointer.x * 0.32, 4, dt)
      const img = nearest(frames.current, frameAt(h.angle + m.look, set.count))
      if (!img) return
      const forming = m.intro < 1
      if (img === shown && !forming) return
      shown = forming ? null : img
      const k = Math.min(H / img.height, W / img.width)
      const [w, t] = [img.width * k, img.height * k]
      const [x, y] = [(W - w) / 2, H - t]
      g.clearRect(0, 0, W, H)
      if (!forming) return g.drawImage(img, x, y, w, t)
      /* code above the line, the real picture below it */
      const line = H - t * Math.min(1, Math.max(0, (m.intro - 0.4) / 0.45))
      l.globalCompositeOperation = 'source-over'
      l.clearRect(0, 0, W, H)
      l.drawImage(img, x, y, w, t)
      l.globalCompositeOperation = 'source-in'
      l.fillStyle = code
      const fall = (now * H * 0.00012) % sheet.height
      l.setTransform(1, 0, 0, 1, 0, fall)
      l.fillRect(0, -fall, W, H)
      l.setTransform(1, 0, 0, 1, 0, 0)
      g.globalAlpha = Math.min(1, m.intro * 5)
      if (line > 0) g.drawImage(layer, 0, 0, W, line, 0, 0, W, line)
      g.globalAlpha = 1
      g.save()
      g.beginPath()
      g.rect(0, line, W, H - line)
      g.clip()
      g.drawImage(img, x, y, w, t)
      g.restore()
      if (line < H && line > y) {
        g.fillStyle = 'rgba(255, 45, 62, .28)'
        g.fillRect(x, line - H * 0.012, w, H * 0.024)
        g.fillStyle = '#ff2d3e'
        g.fillRect(x, line - 1, w, 2)
      }
    }
    id = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(id); watch.disconnect() }
  }, [active, ready, failed, seen, set, hand])

  if (failed) return fallback
  return <Stage hand={hand} stage={stage}><canvas ref={canvas} className="block size-full" /></Stage>
}
