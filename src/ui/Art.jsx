/* Small moving pictures that sit in a headline like an emoji, so the answer can be
   understood before it is read. The movements are in index.css (art-...). */

/* Design draws the outline, build fills it. */
const App = () => (
  <svg viewBox="0 0 150 100" className="h-full w-auto">
    <path d="M20 10H130a10 10 0 0 1 10 10V80a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10V20a10 10 0 0 1 10-10z" pathLength="100" className="art-draw fill-none stroke-ink [stroke-width:6]" strokeLinecap="round" />
    <rect x="24" y="26" width="42" height="50" rx="6" className="art-pop fill-red" />
    <rect x="76" y="26" width="50" height="18" rx="5" className="art-pop fill-ink" style={{ animationDelay: '.22s' }} />
    <rect x="76" y="54" width="50" height="22" rx="5" className="art-pop fill-ink" style={{ animationDelay: '.44s' }} />
  </svg>
)

/* A drone circling: nearer and larger in front, smaller behind. */
const Drone = () => (
  <svg viewBox="0 0 160 100" className="h-full w-auto overflow-visible">
    <g className="art-orbit">
      <path d="M60 52L28 38M100 52L132 38" className="fill-none stroke-ink [stroke-width:8]" strokeLinecap="round" />
      <path d="M66 62L58 84M94 62L102 84M50 84H66M94 84H110" className="fill-none stroke-ink [stroke-width:5]" strokeLinecap="round" />
      <rect x="52" y="40" width="56" height="28" rx="14" className="fill-ink" />
      <circle cx="80" cy="56" r="8" className="fill-page" />
      <circle cx="80" cy="56" r="4" className="fill-red" />
      {[28, 132].map((x) => <ellipse key={x} cx={x} cy="28" rx="27" ry="4.5" className="art-blade fill-red" />)}
    </g>
  </svg>
)

/* Six in formation. The red one moves first, the others follow: that is leading. */
const TEAM = [[128, 50], [92, 27], [92, 73], [56, 4], [56, 50], [56, 96]]
const Team = () => (
  <svg viewBox="0 -14 170 128" className="h-full w-auto overflow-visible">
    {TEAM.map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <path d="M-8-15L32 0L-8 15L2 0z" className={`art-follow ${i ? 'fill-ink' : 'fill-red'}`} style={{ animationDelay: `${(i ? 1 + (i > 2) : 0) * 0.24}s` }} />
      </g>
    ))}
  </svg>
)

const Cup = () => (
  <svg viewBox="0 0 108 112" className="art-cup h-full w-auto overflow-visible">
    <path d="M26 18H10c0 24 8 36 24 38M82 18h16c0 24-8 36-24 38" className="fill-none stroke-ink [stroke-width:7]" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M24 6h60v26c0 26-12 42-30 42S24 58 24 32z" className="fill-ink" />
    <path d="M47 72h14v18H47z" className="fill-ink" />
    <rect x="30" y="90" width="48" height="16" rx="4" className="fill-red" />
    <path d="M47 26l10-7v36" className="fill-none stroke-red [stroke-width:8]" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/* The team flies to the cup, the leader in front. */
const Win = () => (
  <span className="flex h-full items-center gap-[0.13em]">
    <span className="h-[62%]"><Team /></span>
    <Cup />
  </span>
)

/* `size` is the height in letters. The picture is centred on the capitals. */
const ART = { app: [App, 0.54], drone: [Drone, 0.43], win: [Win, 0.78] }
export default function Art({ name }) {
  const [Picture, size] = ART[name]
  return <span className="block" style={{ height: `${size}em`, marginTop: `${(0.95 - size) / 2}em` }}><Picture /></span>
}
