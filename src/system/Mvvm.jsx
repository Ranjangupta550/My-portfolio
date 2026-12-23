import { mvvm } from './stories.js'
import { Label, box, fit, mix, moveDot, set, useDraw, wire } from './parts.jsx'

const WIDE = { view: '35 0 790 470', at: [[170, 230], [470, 230], [750, 230]], label: [0, 142] }
const NARROW = { view: '0 0 560 620', at: [[200, 115], [200, 345], [200, 530]], label: [150, 9] }
/* The same app on a desktop, a tablet and a phone. */
const SCREENS = [[250, 164], [150, 196], [104, 196]]
const sized = (w, h) => ({ width: `${w}px`, height: `${h}px`, x: `${-w / 2}px`, y: `${-h / 2}px` })

export default function Mvvm({ active, narrow }) {
  const L = narrow ? NARROW : WIDE
  const part = useDraw(active, 0.45, (time, p) => {
    const s = mvvm(time)
    const [w, h] = SCREENS[s.kind]
    Object.assign(p.screen.style, sized(w, h))
    p.count.textContent = s.count
    p.button.style.transform = `scale(${s.pressed ? 0.82 : 1})`
    set(p.data, { 'fill-opacity': s.saving ? 1 : 0 })
    moveDot(p.dot, s.dot && mix(L.at[s.dot.from], L.at[s.dot.to], s.dot.t))
  })
  const names = ['Screen', 'Logic', 'Data']
  return (
    <svg viewBox={L.view} preserveAspectRatio={fit(narrow)} className="size-full" role="img" aria-label="A press on the screen goes to the logic, then the data, and the answer comes back. The screen changes from desktop to tablet to phone, the rest stays the same.">
      <path d={`M${L.at[0]}L${L.at[1]}L${L.at[2]}`} className={`fill-none ${wire}`} />
      <circle ref={part('dot')} r="11" opacity="0" />
      <g transform={`translate(${L.at[0]})`}>
        <rect ref={part('screen')} style={sized(...SCREENS[0])} rx="16" className={`${box} transition-all duration-500`} />
        <text ref={part('count')} textAnchor="middle" y="8" className="display fill-ink" fontSize="76" />
        <g ref={part('button')} className="transition-transform duration-150"><rect x="-34" y="34" width="68" height="26" rx="13" className="fill-red" /></g>
      </g>
      <g transform={`translate(${L.at[1]})`}>
        <rect x="-66" y="-66" width="132" height="132" rx="20" className="fill-red" />
        <path d="M-32-16H26M12-30l16 14-16 14M32 18H-26M-12 4l-16 14 16 14" className="fill-none stroke-white [stroke-width:7]" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform={`translate(${L.at[2]})`}>
        <path d="M-62-52c0-30 124-30 124 0V52c0 30-124 30-124 0z" className={box} />
        <path ref={part('data')} d="M-62-52c0-30 124-30 124 0V52c0 30-124 30-124 0z" className="fill-red transition-[fill-opacity] duration-300" fillOpacity="0" />
        <path d="M-62-52c0 30 124 30 124 0M-62-17c0 30 124 30 124 0M-62 18c0 30 124 30 124 0" className="fill-none stroke-ink [stroke-width:2.5]" />
      </g>
      {names.map((n, i) => <Label key={n} narrow={narrow} anchor={narrow ? 'start' : 'middle'} at={[L.at[i][0] + L.label[0], L.at[i][1] + L.label[1]]} note={n} />)}
    </svg>
  )
}
