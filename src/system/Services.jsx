import { SERVICES, services } from './stories.js'
import { INK, Label, RED, fit, mix, moveDot, set, useDraw, wire } from './parts.jsx'

const PARTS = [
  ['Login', 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z'],
  ['Map', 'M12 21s-7-6.5-7-11a7 7 0 0 1 14 0c0 4.5-7 11-7 11zM12 12.500a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  ['Video', 'M3 6h12v12H3zM15 10l6-3v10l-6-3'],
  ['Alerts', 'M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10 21.500h4'],
  ['Data', 'M4 6c0-4 16-4 16 0v12c0 4-16 4-16 0zM4 6c0 4 16 4 16 0M4 12c0 4 16 4 16 0'],
  ['Reports', 'M6 3h9l4 4v14H6zM9 12h7M9 16h7'],
]
const ring = ([cx, cy], [rx, ry], turn) => Array.from({ length: SERVICES }, (_, i) => {
  const a = (i / SERVICES) * Math.PI * 2 + turn
  return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]
})
const WIDE = { view: '60 -15 780 490', app: [450, 225], at: ring([450, 225], [340, 185], 0) }
const NARROW = { view: '0 0 560 620', app: [280, 295], at: ring([280, 295], [215, 235], Math.PI / 6) }

export default function Services({ active, narrow }) {
  const L = narrow ? NARROW : WIDE
  const part = useDraw(active, 2.5, (time, p) => {
    const s = services(time)
    s.dots.forEach((d, i) => {
      const off = i === s.down
      moveDot(p[`dot${i}`], d && mix(L.app, L.at[i], d.t), d?.fade, d?.back ? INK : RED)
      set(p[`box${i}`], { opacity: off ? 0.3 : 1 })
      set(p[`line${i}`], { 'stroke-dasharray': off ? '4 12' : 'none' })
      set(p[`cross${i}`], { opacity: off ? 1 : 0 })
    })
  })
  return (
    <svg viewBox={L.view} preserveAspectRatio={fit(narrow)} className="size-full" role="img" aria-label="An app connected to six separate services. One stops, the other five keep working, then it comes back.">
      {L.at.map(([x, y], i) => <line key={i} ref={part(`line${i}`)} x1={L.app[0]} y1={L.app[1]} x2={x} y2={y} className={wire} />)}
      {PARTS.map(([name], i) => <circle key={name} ref={part(`dot${i}`)} r="10" opacity="0" />)}
      <g transform={`translate(${L.app})`}>
        <rect x="-70" y="-56" width="140" height="112" rx="20" className="fill-red" />
        <text textAnchor="middle" y="17" className="display fill-white" fontSize="54">App</text>
      </g>
      {PARTS.map(([name, icon], i) => (
        <g key={name} transform={`translate(${L.at[i]})`}>
          <g ref={part(`box${i}`)} className="transition-opacity duration-300">
            <rect x="-40" y="-40" width="80" height="80" rx="16" className="fill-panel stroke-ink [stroke-width:2.5]" />
            <path d={icon} transform="translate(-22.8 -22.8) scale(1.9)" className="fill-none stroke-ink [stroke-width:1.6]" strokeLinejoin="round" strokeLinecap="round" />
            <Label narrow={narrow} at={[0, narrow ? 72 : 66]} note={name} />
          </g>
          <path ref={part(`cross${i}`)} d="M-22-22L22 22M22-22L-22 22" className="fill-none stroke-red transition-opacity duration-200 [stroke-width:9]" strokeLinecap="round" opacity="0" />
        </g>
      ))}
    </svg>
  )
}
