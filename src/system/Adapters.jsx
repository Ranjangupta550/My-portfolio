import { adapters } from './stories.js'
import { INK, Label, RED, box, fit, mix, moveDot, set, useDraw, wire } from './parts.jsx'

/* Wide screens join left to right, phones top to bottom. `away` is where a device waits. */
const lanes = (at) => [0, 1, 2].map(at)
const WIDE = {
  view: '66 30 740 450', app: [70, 60, 190, 370], name: [165, 263], away: [150, 0],
  port: lanes((i) => [260, 105 + i * 140]), adapter: lanes((i) => [455, 105 + i * 140]), device: lanes((i) => [735, 105 + i * 140]),
  labels: [[455, 466], [735, 466]],
}
const NARROW = {
  view: '0 0 560 620', app: [40, 20, 480, 120], name: [280, 98], away: [0, 120],
  port: lanes((i) => [110 + i * 170, 140]), adapter: lanes((i) => [110 + i * 170, 285]), device: lanes((i) => [110 + i * 170, 475]),
  labels: [[280, 380], [280, 575]],
}
/* Every device has its own shape. The adapter carries the same shape on its side. */
const SHAPES = {
  round: (r) => <circle r={r} />,
  square: (r) => <rect x={-r * 0.9} y={-r * 0.9} width={r * 1.8} height={r * 1.8} rx={r * 0.2} />,
  triangle: (r) => <path d={`M0${-r}L${r} ${r * 0.8}H${-r}z`} strokeLinejoin="round" />,
  diamond: (r) => <path d={`M0${-r * 1.1}L${r * 1.1} 0L0 ${r * 1.1}L${-r * 1.1} 0z`} strokeLinejoin="round" />,
}
const Device = ({ shape }) => <><g className={box}>{SHAPES[shape](44)}</g><g className="fill-ink">{SHAPES[shape](15)}</g></>
const Adapter = ({ shape }) => <><rect x="-46" y="-46" width="92" height="92" rx="18" className="fill-page stroke-red [stroke-width:3.5]" /><g className="fill-ink">{SHAPES[shape](19)}</g></>

export default function Adapters({ active, narrow }) {
  const L = narrow ? NARROW : WIDE
  const part = useDraw(active, 2.5, (time, p) => {
    const s = adapters(time)
    s.dots.forEach((d, i) => {
      const [from, to] = d?.translated ? [L.adapter[i], L.port[i]] : [L.device[i], L.adapter[i]]
      moveDot(p[`dot${i}`], d && mix(from, to, d.t), d?.fade, d?.translated ? RED : INK)
    })
    const off = 1 - s.joined
    set(p.guest, { transform: `translate(${L.away[0] * off} ${L.away[1] * off})`, opacity: s.joined })
    set(p.guestWire, { opacity: s.joined > 0.98 ? 1 : 0 })
    set(p.kind0, { opacity: s.kind ? 0 : 1 })
    set(p.kind1, { opacity: s.kind })
  })
  const place = ([x, y]) => `translate(${x} ${y})`
  const line = (i) => <path d={`M${L.port[i]}L${L.device[i]}`} className={wire} />
  const joint = (i, shape) => <><g transform={place(L.adapter[i])}><Adapter shape={shape} /></g><g transform={place(L.device[i])}><Device shape={shape} /></g></>
  const [x, y, w, h] = L.app
  return (
    <svg viewBox={L.view} preserveAspectRatio={fit(narrow)} className="size-full" role="img" aria-label="Devices of different shapes each connect to the same app through a small adapter. A new one plugs in and the app does not change.">
      {line(0)}{line(1)}<g ref={part('guestWire')} className="transition-opacity duration-200">{line(2)}</g>
      {[0, 1, 2].map((i) => <circle key={i} ref={part(`dot${i}`)} r="10" opacity="0" />)}
      <rect x={x} y={y} width={w} height={h} rx="22" className="fill-red" />
      <text x={L.name[0]} y={L.name[1]} textAnchor="middle" className="display fill-white" fontSize="70">App</text>
      {joint(0, 'round')}{joint(1, 'square')}
      <g ref={part('guest')}>
        <g ref={part('kind0')}>{joint(2, 'triangle')}</g>
        <g ref={part('kind1')} opacity="0">{joint(2, 'diamond')}</g>
      </g>
      <Label narrow={narrow} at={L.labels[0]} note="Adapters" />
      <Label narrow={narrow} at={L.labels[1]} note="Any device" />
    </svg>
  )
}
