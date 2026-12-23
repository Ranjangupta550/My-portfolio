/* Everything on the avatar is measured in pixels of the photo: x right, y down, z towards
   the viewer. `place` puts such a point into the 3D scene so that, seen from the front,
   it lands exactly on its pixel. That is what keeps the face looking like the photo. */
export const W = 1086
export const H = 1075
const EYE = 2.36 / 1.03 // camera distance, in the scaled group (see Portrait.jsx)
const MIDDLE = 0.0194
export function place(x, y, z) {
  const near = (EYE - z / H) / EYE
  return [((x - W / 2) / H) * near, MIDDLE + (0.5 - y / H - MIDDLE) * near, z / H]
}
export const smooth = (v, a, b) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/* The same "random" numbers every visit, so everybody meets the same avatar. */
export function dice(seed) {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const KIND = { skin: 0, hair: 1, cloth: 2, frame: 3 }
