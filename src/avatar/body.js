/* The hoodie: its outline comes from the photo, row by row, then it is given a chest, a
   back and a hood lying on the shoulders. */
import { H, W, smooth } from './space.js'

export function outline(alpha, columns, rows) {
  const ends = []
  for (let j = 0; j < rows; j++) {
    let [l, r] = [-1, -1]
    for (let i = 0; i < columns; i++) if (alpha(i, j) > 128) {
      if (l < 0) l = i
      r = i
    }
    ends.push(l < 0 ? (ends[j - 1] ?? [0.4 * W, 0.6 * W]) : [(l / columns) * W, ((r + 1) / columns) * W])
  }
  return (y) => {
    const j = (y / H) * rows
    let [l, r, n] = [0, 0, 0]
    for (let d = -6; d <= 6; d++) {
      const e = ends[Math.min(rows - 1, Math.max(0, Math.round(j + d)))]
      l += e[0]
      r += e[1]
      n++
    }
    return { mid: (l + r) / 2 / n, half: (r - l) / 2 / n }
  }
}
const TOP = 652
const ROWS = 76
const AROUND = 144
export function makeBody(row) {
  const out = { points: [], faces: [] }
  /* the collar rises at the back of the neck and drops towards the chest */
  const rise = (y, c) => 54 * Math.max(0, -c) ** 0.8 * (1 - smooth(y, 660, 860))
  for (let j = 0; j <= ROWS; j++) {
    const y = TOP + (j / ROWS) * (H + 12 - TOP)
    const { mid, half } = row(Math.min(H - 2, y))
    const low = smooth(y, 690, 960)
    for (let i = 0; i < AROUND; i++) {
      const a = (i / AROUND) * Math.PI * 2
      const [s, c] = [Math.sin(a), Math.cos(a)]
      const x = mid + half * s
      let z
      if (c >= 0) z = c * (62 + 88 * low)
      else {
        /* the hood: a soft bag behind the neck, with a fold where it meets the back */
        const across = (x - mid) / 330
        const bag = Math.max(0, 1 - across ** 2) ** 0.7
        const hood = bag * (112 * Math.exp(-(((y - 775) / 88) ** 2)) + 34 * Math.exp(-(((y - 680) / 26) ** 2)) - 26 * Math.exp(-(((y - 905) / 26) ** 2)))
        z = c * (150 + 95 * low) - hood * Math.min(1, -c * 2)
      }
      out.points.push(x, y - rise(y, c), z * (c < 0 ? 0.86 : 1) - 18)
    }
  }
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < AROUND; i++) {
    const [a, b] = [j * AROUND + i, j * AROUND + ((i + 1) % AROUND)]
    out.faces.push(a, a + AROUND, b, b, a + AROUND, b + AROUND)
  }
  return out
}
