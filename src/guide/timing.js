/* Pure duration and countdown helpers for the guided tour, kept dependency-free for Node tests. */
export const TAKEOFF_SECONDS = 0.42

const stepDuration = (s) => (s.fly ?? 0) + (s.hold ?? 0)

export function buildSuffixSeconds(steps) {
  const out = new Array(steps.length + 1).fill(0)
  for (let i = steps.length - 1; i >= 0; i--) out[i] = out[i + 1] + stepDuration(steps[i])
  return out
}

export function remainingFromStep(steps, stepIndex, suffix = buildSuffixSeconds(steps)) {
  if (stepIndex < 0) return TAKEOFF_SECONDS + suffix[0]
  const next = Math.min(steps.length, stepIndex + 1)
  return suffix[next]
}

export function formatTourTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds))
  const m = Math.floor(whole / 60)
  const s = whole % 60
  return `${m}:${String(s).padStart(2, '0')}`
}
