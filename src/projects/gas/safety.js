/* Pure state model for the Gas Alert safety sequence across 4 steps:
   1 Detect (LPG/CNG leak) -> 2 Shut regulator & run exhaust -> 3 Cut house power -> 4 Call & notify. */

export const SAFE_PPM = 45
export const ALARM_PPM = 180
export const PEAK_PPM = 520

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const smooth = (t, a, b) => {
  const x = clamp01((t - a) / Math.max(1e-6, b - a))
  return x * x * (3 - 2 * x)
}

export function gasState(step, t = 0) {
  const time = Math.max(0, t)
  if (step <= 1) {
    const rise = smooth(time, 0.2, 2.2)
    const ppm = Math.round(SAFE_PPM + (PEAK_PPM - SAFE_PPM) * rise)
    return {
      ppm,
      leak: ppm >= ALARM_PPM,
      valveClosed: false,
      exhaustOn: false,
      powerCut: false,
      notifySent: false,
      callActive: false,
      plume: 0.25 + 0.75 * rise,
    }
  }
  if (step === 2) {
    const vent = smooth(time, 0.3, 2.6)
    const ppm = Math.round(PEAK_PPM - (PEAK_PPM - 140) * vent)
    return {
      ppm,
      leak: true,
      valveClosed: time >= 0.25,
      exhaustOn: time >= 0.45,
      powerCut: false,
      notifySent: false,
      callActive: false,
      plume: Math.max(0.18, 1 - vent * 0.82),
    }
  }
  if (step === 3) {
    const clear = smooth(time, 0.2, 2.0)
    const ppm = Math.round(140 - (140 - 68) * clear)
    return {
      ppm,
      leak: true,
      valveClosed: true,
      exhaustOn: true,
      powerCut: time >= 0.25,
      notifySent: false,
      callActive: false,
      plume: Math.max(0.08, 0.18 * (1 - clear)),
    }
  }
  return {
    ppm: 58,
    leak: true,
    valveClosed: true,
    exhaustOn: true,
    powerCut: true,
    notifySent: true,
    callActive: true,
    plume: 0.05,
  }
}
