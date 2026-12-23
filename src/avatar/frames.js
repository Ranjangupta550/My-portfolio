import { TURN } from './turn.js'

/* The turn is a set of still pictures around the circle. tools/avatar/turn.mjs makes them. */
export const SETS = { large: { dir: 'large', count: 120 }, small: { dir: 'small', count: 90 } }
export const setFor = (width) => (width < 900 ? SETS.small : SETS.large)
const url = (dir, i) => `/turn/${dir}/${String(i).padStart(3, '0')}.webp`
const enough = (count) => Math.ceil(count / 4) // to turn without visible steps

export const frameAt = (angle, count) => ((Math.round((angle / TURN) * count) % count) + count) % count

/* Every 8th picture first, then the ones between, so it can turn before all have arrived. */
export function order(count) {
  const list = []
  for (let step = 8; step >= 1; step /= 2) for (let i = 0; i < count; i += step) if (!list.includes(i)) list.push(i)
  return list
}

/* the closest picture that has arrived, looking both ways round the circle */
export function nearest(frames, i) {
  const n = frames.length
  for (let d = 0; d <= n / 2; d++) {
    const hit = frames[(i + d) % n] || frames[(i - d + n) % n]
    if (hit) return hit
  }
  return null
}

/* Each file is downloaded once, whoever asks first. */
const files = {}
const file = (src, priority) => (files[src] ??= fetch(src, { priority }).then((res) => {
  if (!res.ok) throw new Error(`${src}: ${res.status}`)
  return res.blob()
}).catch((e) => {
  delete files[src]
  throw e
}))

/* Downloads the first pictures and leaves them packed: no work for the page, only waiting. */
export const fetchAhead = ({ dir, count }) => order(count).slice(0, enough(count) + 1).forEach((i) => file(url(dir, i), 'low').catch(() => {}))

/* Unpacked away from the main thread. An ordinary <img> is unpacked the first time it is
   drawn, and that made the arrival stutter. */
const load = async (src) => createImageBitmap(await file(src))

/* Fills `frames` as pictures arrive. Calls `onFirst` when there is something to draw and
   resolves once there are enough to turn smoothly; fails only if not even one loads. */
export async function loadFrames({ dir, count }, frames, stopped, onFirst) {
  const [first, ...rest] = order(count)
  frames[first] = await load(url(dir, first))
  if (stopped()) return () => {}
  onFirst()
  const early = enough(count)
  const run = async (list) => {
    const queue = [...list]
    const worker = async () => {
      while (queue.length && !stopped()) {
        const i = queue.shift()
        try {
          const picture = await load(url(dir, i))
          if (stopped()) picture.close()
          else frames[i] = picture
        } catch { /* its neighbour stands in */ }
      }
    }
    await Promise.all(Array.from({ length: 6 }, worker))
  }
  await run(rest.slice(0, early))
  return () => run(rest.slice(early))
}
