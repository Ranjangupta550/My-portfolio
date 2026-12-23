import { overlay } from './stories.js'
import { Label, fit, set, useDraw } from './parts.jsx'

/* Each layer is drawn flat, 440 by 280. Pulled apart it is tilted, folded it lies flat. */
const FLAT = [1, 0, 0, 1]
const TILT = [0.8, 0.2, -0.5, 0.42]
const WIDE = { view: '140 0 620 480', at: [450, 235], lean: -60, gap: 88, size: 1.35, tilted: 1 }
const NARROW = { view: '0 0 560 620', at: [280, 300], lean: -52, gap: 118, size: 1.18, tilted: 0.8 }
const NAMES = ['Map', 'Video', 'Data', 'Alerts']
const sheet = <rect x="-220" y="-140" width="440" height="280" rx="16" className="fill-white/4 stroke-white/45 [stroke-width:2]" />

export default function Overlay({ active, narrow }) {
  const L = narrow ? NARROW : WIDE
  const part = useDraw(active, 0, (time, p) => {
    const open = overlay(time)
    const size = L.size + (L.tilted - L.size) * open
    const m = FLAT.map((v, i) => (v + (TILT[i] - v) * open) * size)
    NAMES.forEach((n, i) => {
      const x = L.at[0] + L.lean * open
      const y = L.at[1] + (1.5 - i) * L.gap * open
      set(p[n], { transform: `matrix(${m} ${x} ${y})` })
      set(p[`${n}-name`], { opacity: Math.max(0, open * 3 - 2), transform: `translate(${x + 272 * L.tilted} ${y})` })
      if (i) set(p[`${n}-sheet`], { opacity: open })
    })
  })
  return (
    <svg viewBox={L.view} preserveAspectRatio={fit(narrow)} className="size-full" role="img" aria-label="Four layers, map, video, data and alerts, fold together into one screen.">
      <g ref={part('Map')}>
        <rect x="-220" y="-140" width="440" height="280" rx="16" className="fill-panel stroke-ink [stroke-width:2.5]" />
        <path d="M-220-60C-120-90-60 0 40-30S170-80 220-40M-220 60C-140 20-60 90 30 50S160 20 220 70M-90-140C-60-60-120 20-70 140M90-140C60-50 130 40 80 140" className="fill-none stroke-white/22 [stroke-width:3]" />
        <path d="M-150 20L-60-50L50-10L110-80" className="fill-none stroke-red [stroke-width:5]" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 12" />
        <circle cx="110" cy="-80" r="9" className="fill-red" />
      </g>
      <g ref={part('Video')}>
        <g ref={part('Video-sheet')}>{sheet}</g>
        <rect x="-204" y="28" width="156" height="96" rx="10" className="fill-page stroke-ink [stroke-width:2.5]" />
        <path d="M-202 104l44-38 32 26 26-18 50 38v6a8 8 0 0 1-8 6h-136a8 8 0 0 1-8-8z" className="fill-white/25" />
        <path d="M-138 60v28l24-14z" className="fill-ink" />
      </g>
      <g ref={part('Data')}>
        <g ref={part('Data-sheet')}>{sheet}</g>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${32 + i * 60} 124)`}>
            <rect y="-84" width="46" height="84" rx="8" className="fill-page stroke-white/50 [stroke-width:2]" />
            <rect x="9" y={-10 - [52, 34, 62][i]} width="28" height={[52, 34, 62][i]} rx="4" className="fill-ink" />
          </g>
        ))}
      </g>
      <g ref={part('Alerts')}>
        <g ref={part('Alerts-sheet')}>{sheet}</g>
        <rect x="-204" y="-124" width="190" height="42" rx="21" className="fill-red" />
        <path d="M-182-114v14M-182-93v1" className="stroke-white [stroke-width:6]" strokeLinecap="round" />
        <path d="M-160-103H-36" className="stroke-white [stroke-width:6]" strokeLinecap="round" />
      </g>
      {NAMES.map((n) => <g key={n} ref={part(`${n}-name`)}><Label narrow={narrow} anchor="start" at={[0, 0]} note={n} /></g>)}
    </svg>
  )
}
