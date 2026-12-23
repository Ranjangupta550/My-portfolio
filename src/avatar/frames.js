import { TURN } from './turn.js'

/* The turn is a set of still pictures around the circle. tools/avatar/turn.mjs makes them. */
export const SETS = { large: { dir: 'large', count: 120 }, small: { dir: 'small', count: 90 } }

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

/* Unpacked away from the main thread. An ordinary <img> is unpacked the first time it is
   drawn, and that made the arrival stutter. */
const load = async (src) => {
  const res = await fetch(src)
  if (!res.ok) throw new Error(`${src}: ${res.status}`)
  return createImageBitmap(await res.blob())
}

/* Fills `frames` as pictures arrive. Resolves once there are enough to start turning;
   fails only if not even the first one loads. */
export async function loadFrames({ dir, count }, frames, stopped) {
  const url = (i) => `/turn/${dir}/${String(i).padStart(3, '0')}.webp`
  const [first, ...rest] = order(count)
  frames[first] = await load(url(first))
  const early = Math.ceil(count / 4)
  const run = async (list) => {
    const queue = [...list]
    const worker = async () => {
      while (queue.length && !stopped()) {
        const i = queue.shift()
        try {
          const picture = await load(url(i))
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
