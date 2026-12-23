import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../../lib/store.js'
import { gasState } from './safety.js'

/* Interactive schematic showing the full LPG/CNG safety response across four steps:
   sensor spike -> regulator shutoff + exhaust fan -> main power cutoff -> mobile call & push. */
function Pill({ label, value, alert, ok }) {
  const tone = alert
    ? 'border-red bg-red/20 text-white'
    : ok
      ? 'border-white/30 bg-white/10 text-ink'
      : 'border-white/12 bg-black/40 text-soft'
  return (
    <div className={`rounded-xl border px-3.5 py-2.5 backdrop-blur-sm transition-colors duration-300 ${tone}`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-soft">{label}</p>
      <p className="mt-0.5 text-[15px] font-semibold leading-tight tabular-nums">{value}</p>
    </div>
  )
}

export default function Leak({ step }) {
  const still = prefersReducedMotion()
  const [time, setTime] = useState(0)
  const [tick, setTick] = useState(0)
  const startRef = useRef(0)

  useEffect(() => {
    startRef.current = performance.now()
    if (still) {
      setTime(3)
      return
    }
    setTime(0)
    let id = 0
    const loop = (now) => {
      const elapsed = (now - startRef.current) / 1000
      setTime(elapsed)
      setTick(now / 1000)
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [step, still])

  const s = gasState(step, still ? 3 : time)
  const spin = still ? 0 : (tick * 420) % 360
  const pulse = still ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(tick * 4))

  return (
    <div className="page relative flex size-full items-start justify-end pb-[clamp(12rem,28svh,18rem)] pt-24 max-[899px]:justify-center max-[899px]:pb-56 max-[899px]:pt-20">
      <div className="w-full max-w-[40rem] rounded-2xl border border-white/12 bg-panel/80 p-4 shadow-2xl backdrop-blur-md max-[520px]:p-3">
        {/* Top live status strip */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Pill label="LPG / CNG" value={`${s.ppm} PPM`} alert={s.leak && step === 1} ok={step > 1} />
          <Pill label="Regulator" value={s.valveClosed ? 'CLOSED' : 'OPEN'} ok={s.valveClosed} />
          <Pill label="Exhaust" value={s.exhaustOn ? 'VENTING' : 'STANDBY'} ok={s.exhaustOn} />
          <Pill label="House power" value={s.powerCut ? 'CUT OFF' : 'LIVE'} alert={s.leak && !s.powerCut && step >= 2} ok={s.powerCut} />
        </div>

        {/* Schematic flow diagram */}
        <div className="relative mt-3 overflow-hidden rounded-xl border border-white/10 bg-page/90 p-3 max-[520px]:p-2">
          <svg viewBox="0 0 640 228" className="h-auto max-h-[34svh] w-full max-[899px]:max-h-[26svh]" role="img" aria-label="Gas leak safety system diagram">
            {/* Gas pipe from cylinder/regulator to sensor zone */}
            <path d="M56 145 H185" stroke={s.valveClosed ? '#5a524c' : '#e3172a'} strokeWidth="8" strokeLinecap="round" />
            {/* Gas cylinder */}
            <rect x="24" y="108" width="48" height="76" rx="14" fill="#221d1b" stroke="#f6f1eb" strokeWidth="2.5" />
            <text x="48" y="150" textAnchor="middle" fill="#f6f1eb" fontSize="12" fontWeight="700">LPG</text>
            <text x="48" y="166" textAnchor="middle" fill="#b0a79e" fontSize="10" fontWeight="600">CNG</text>

            {/* Motorized regulator valve */}
            <g transform="translate(128 145)">
              <circle r="24" fill="#171311" stroke={s.valveClosed ? '#f6f1eb' : '#e3172a'} strokeWidth="2.5" />
              <line x1="-13" y1="0" x2="13" y2="0" stroke={s.valveClosed ? '#f6f1eb' : '#e3172a'} strokeWidth="5" strokeLinecap="round" transform={`rotate(${s.valveClosed ? 90 : 0})`} />
            </g>
            <text x="128" y="190" textAnchor="middle" fill={s.valveClosed ? '#f6f1eb' : '#b0a79e'} fontSize="12" fontWeight="600">
              {s.valveClosed ? 'VALVE SHUT' : 'REGULATOR'}
            </text>

            {/* Gas plume / particles */}
            {Array.from({ length: 12 }, (_, i) => {
              const drift = s.exhaustOn ? ((tick * 1.4 + i * 0.19) % 1) : 0
              const cx = 205 + ((i % 4) * 28) + drift * 130
              const cy = 142 - (Math.floor(i / 4) * 22) - Math.sin(tick * 2 + i) * 6 - drift * 38
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={5 + (i % 3) * 3}
                  fill="#e3172a"
                  opacity={s.plume * (1 - drift * 0.7) * 0.55}
                />
              )
            })}

            {/* Room gas sensor node */}
            <rect x="200" y="102" width="110" height="72" rx="14" fill="#221d1b" stroke={s.leak ? '#e3172a' : '#f6f1eb'} strokeWidth="2.5" />
            <circle cx="222" cy="124" r="5" fill="#e3172a" opacity={s.leak ? pulse : 0.3} />
            <text x="255" y="138" textAnchor="middle" fill="#f6f1eb" fontSize="13" fontWeight="700">SENSOR</text>
            <text x="255" y="158" textAnchor="middle" fill={s.leak ? '#ff4355' : '#b0a79e'} fontSize="12" fontWeight="600">
              {s.leak ? 'LEAK ALERT' : 'SCANNING'}
            </text>

            {/* Exhaust fan */}
            <g transform="translate(390 78)">
              <circle r="34" fill="#171311" stroke={s.exhaustOn ? '#f6f1eb' : '#5a524c'} strokeWidth="2.5" />
              <g transform={`rotate(${s.exhaustOn ? spin : 20})`}>
                <path d="M0 -24 C8 -16, 8 -4, 0 0 C-8 -4, -8 -16, 0 -24 Z" fill={s.exhaustOn ? '#f6f1eb' : '#5a524c'} />
                <path d="M24 0 C16 8, 4 8, 0 0 C4 -8, 16 -8, 24 0 Z" fill={s.exhaustOn ? '#f6f1eb' : '#5a524c'} />
                <path d="M0 24 C-8 16, -8 4, 0 0 C8 4, 8 16, 0 24 Z" fill={s.exhaustOn ? '#f6f1eb' : '#5a524c'} />
                <path d="M-24 0 C-16 -8, -4 -8, 0 0 C-4 8, -16 8, -24 0 Z" fill={s.exhaustOn ? '#f6f1eb' : '#5a524c'} />
              </g>
            </g>
            <text x="390" y="132" textAnchor="middle" fill={s.exhaustOn ? '#f6f1eb' : '#b0a79e'} fontSize="12" fontWeight="600">
              {s.exhaustOn ? 'EXHAUST ON' : 'EXHAUST'}
            </text>
            {s.exhaustOn && <path d="M432 78 H478 M466 68 L478 78 L466 88" stroke="#f6f1eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />}

            {/* Main home power breaker */}
            <g transform="translate(340 160)">
              <rect width="102" height="54" rx="10" fill="#171311" stroke={s.powerCut ? '#f6f1eb' : '#5a524c'} strokeWidth="2" />
              <line x1="20" y1="27" x2="40" y2="27" stroke="#f6f1eb" strokeWidth="3" />
              <line x1="40" y1="27" x2="64" y2={s.powerCut ? 12 : 27} stroke={s.powerCut ? '#e3172a' : '#f6f1eb'} strokeWidth="3.5" strokeLinecap="round" />
              <line x1="64" y1="27" x2="82" y2="27" stroke={s.powerCut ? '#5a524c' : '#f6f1eb'} strokeWidth="3" />
              <text x="51" y="46" textAnchor="middle" fill={s.powerCut ? '#f6f1eb' : '#b0a79e'} fontSize="11" fontWeight="700">
                {s.powerCut ? 'MAINS CUT' : 'HOUSE LINE'}
              </text>
            </g>

            {/* Mobile phone push + call card */}
            <g transform="translate(494 26)">
              <rect width="124" height="190" rx="18" fill="#171311" stroke={s.notifySent || s.callActive ? '#e3172a' : '#5a524c'} strokeWidth="2.5" />
              <rect x="44" y="10" width="36" height="4" rx="2" fill="#5a524c" />
              <rect x="10" y="28" width="104" height="54" rx="10" fill={s.notifySent ? '#e3172a' : '#221d1b'} />
              <text x="18" y="48" fill="#ffffff" fontSize="10" fontWeight="700">
                {s.notifySent ? 'GAS ALERT' : 'MOBILE'}
              </text>
              <text x="18" y="63" fill="#f6f1eb" fontSize="9.5" fontWeight="500">
                {s.notifySent ? 'Valve shut. Fan on.' : 'Waiting...'}
              </text>
              <text x="18" y="75" fill="#f6f1eb" fontSize="9.5" fontWeight="500">
                {s.notifySent ? 'House power cut.' : ''}
              </text>
              <rect x="10" y="94" width="104" height="82" rx="12" fill={s.callActive ? '#221d1b' : '#181412'} stroke={s.callActive ? '#f6f1eb' : 'none'} strokeWidth="1.5" />
              <circle cx="62" cy="126" r="16" fill={s.callActive ? '#e3172a' : '#3a3330'} opacity={s.callActive ? pulse : 0.7} />
              <text x="62" y="130" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">CALL</text>
              <text x="62" y="160" textAnchor="middle" fill={s.callActive ? '#ffffff' : '#b0a79e'} fontSize="10.5" fontWeight="700">
                {s.callActive ? 'RINGING YOU' : 'STANDBY'}
              </text>
            </g>
          </svg>
        </div>
      </div>
    </div>
  )
}
