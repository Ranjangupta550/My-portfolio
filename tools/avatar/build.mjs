/* Makes public/head.json: the CC0 MakeHuman head, bent so its features sit exactly where
   they do in the photo. Run once: node tools/avatar/build.mjs <folder with base.obj> */
import fs from 'node:fs'
import { load } from './load.mjs'

const { v, groups } = load(process.argv[2])
const top = Math.max(...groups.body.flat().map((i) => v[i][1]))
const K = 235 // pixels per unit in the picture the left-hand numbers were read from
const flat = (p) => [450 + p[0] * K, 20 + (top - p[1]) * K]

/* [where it is on the base head] -> [where it is in the photo] */
const MATCH = [
  [377, 281, 448, 409], [523, 281, 634, 405], [412, 284, 478, 415], [343, 281, 414, 411], [488, 284, 605, 411], [557, 281, 667, 408], // eyes
  [377, 245, 440, 362], [523, 245, 645, 354], [450, 250, 540, 375], // brow
  [450, 368, 541, 484], [413, 378, 489, 507], [488, 378, 597, 505], [450, 392, 542, 521], // nose
  [396, 443, 470, 577], [505, 443, 612, 575], [450, 443, 541, 578], [450, 425, 541, 561], [450, 471, 541, 604], // mouth
  [450, 540, 543, 716], [385, 525, 462, 692], [515, 525, 636, 692], [340, 490, 402, 645], [560, 490, 690, 645], [312, 440, 364, 580], [590, 440, 727, 578], // jaw
  [283, 281, 342, 410], [622, 281, 748, 405], // cheekbones
  [250, 290, 314, 432], [283, 383, 350, 560], [262, 262, 321, 405], [652, 290, 783, 424], [617, 383, 742, 553], [640, 262, 775, 394], // ears
  [450, 20, 548, 95], [283, 200, 341, 305], [622, 200, 754, 303], [320, 80, 385, 170], [580, 80, 712, 170], // skull
  [320, 535, 398, 725], [582, 535, 712, 725], [300, 600, 385, 805], [603, 600, 725, 805], // neck
]

/* A thin-plate spline: the smoothest bend that passes through every pair above. */
const U = (r2) => (r2 ? r2 * Math.log(r2) : 0)
const n = MATCH.length
const M = Array.from({ length: n + 3 }, () => Array(n + 5).fill(0))
MATCH.forEach(([x, y, tx, ty], i) => {
  MATCH.forEach(([a, b], j) => { M[i][j] = U((x - a) ** 2 + (y - b) ** 2) })
  M[i][i] += 60
  ;[1, x, y].forEach((q, k) => { M[i][n + k] = M[n + k][i] = q })
  M[i][n + 3] = tx
  M[i][n + 4] = ty
})
for (let c = 0; c < n + 3; c++) {
  let p = c
  for (let r = c + 1; r < n + 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r
  ;[M[c], M[p]] = [M[p], M[c]]
  for (let r = 0; r < n + 3; r++) if (r !== c) {
    const f = M[r][c] / M[c][c]
    if (f) for (let k = c; k < n + 5; k++) M[r][k] -= f * M[c][k]
  }
}
const bend = (x, y) => [3, 4].map((o) => {
  const w = (i) => M[i][n + o] / M[i][i]
  let s = w(n) + w(n + 1) * x + w(n + 2) * y
  MATCH.forEach(([a, b], i) => { s += w(i) * U((x - a) ** 2 + (y - b) ** 2) })
  return s
})

const Z = 291 // photo pixels per unit
/* The model's head is longer than Ranjan's, measured from a side view. Everything behind
   the ears moves forward; the ears themselves keep their shape. */
const ease = (t) => { const q = Math.min(1, Math.max(0, t)); return q * q * (3 - 2 * q) }
const back = (x, y, z) => {
  const ear = ease((Math.abs(x - 548) - 186) / 20) * ease((y - 375) / 15) * ease((585 - y) / 15)
  return z < -26 ? z + (-26 + (z + 26) * 0.67 - z) * (1 - ear) : z
}
/* and the neck, seen from behind, is slimmer */
const slim = (x, y, z) => 548 + (x - 548) * (1 - 0.17 * ease((y - 535) / 75) * ease((70 - z) / 70))
const AXIS = 0.55 // the depth it turns round
/* the inside of the mouth: never seen, and it glints through the lips */
const MOUTH = (p) => { const [x, y] = flat(p); return x > 400 && x < 500 && y > 425 && y < 462 && p[2] > 0.8 && p[2] < 1.33 }
const keep = (f) => f.every((i) => v[i][1] > top - 2.95 && !MOUTH(v[i]) && Math.abs(v[i][0]) < 1.05)
const ids = new Map()
const out = { points: [], faces: [], eyes: 0 }
const take = (list) => {
  for (const f of list.filter(keep)) {
    const q = f.map((i) => {
      if (!ids.has(i)) {
        ids.set(i, ids.size)
        const [x, y] = bend(...flat(v[i]))
        const z = (v[i][2] - AXIS) * Z
        out.points.push(+slim(x, y, z).toFixed(1), +y.toFixed(1), +back(x, y, z).toFixed(1))
      }
      return ids.get(i)
    })
    /* whatever the hoodie covers is left out, so it cannot poke through */
    if (q.some((i) => out.points[i * 3 + 1] > 850 || (out.points[i * 3 + 1] > 742 && out.points[i * 3 + 2] < 20))) continue
    out.faces.push(q[0], q[1], q[2])
    if (q.length === 4 && q[3] !== q[0]) out.faces.push(q[0], q[2], q[3])
  }
}
take(groups.body)
take([...groups['helper-l-eye'], ...groups['helper-r-eye']])
fs.writeFileSync(new URL('../../public/head.json', import.meta.url), JSON.stringify(out))
const range = [0, 1, 2].map((a) => { const l = out.points.filter((_, i) => i % 3 === a); return [Math.min(...l), Math.max(...l)] })
console.log('points', ids.size, 'triangles', out.faces.length / 3, 'range', JSON.stringify(range))
