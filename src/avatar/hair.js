/* The hair, in two steps. First a volume, whose outline is the photo from the front and the
   video from the side. Then clumps of fine strands laid along its surface, all flowing away
   from the crown, which is what makes it read as combed hair and not as spikes. */
import { dice, smooth } from './space.js'

/* [height, left edge, right edge, front, back], in photo pixels */
const VOLUME = [
  [38, 515, 650, 95, -5], [46, 455, 690, 160, -45], [60, 418, 708, 195, -72], [75, 396, 722, 218, -92], [107, 348, 754, 250, -132], [150, 302, 778, 300, -172],
  [180, 297, 794, 326, -204], [211, 297, 802, 345, -224], [240, 300, 810, 352, -238], [275, 302, 807, 335, -247], [310, 305, 797, 318, -251],
  [350, 313, 776, 300, -250], [395, 330, 757, 290, -244], [450, 345, 746, 280, -229], [520, 362, 728, 270, -203], [580, 382, 706, 260, -176], [700, 400, 690, 240, -160],
]
/* Where the hair ends on the skin, as [depth, height]: temple, in front of the ear, over it, nape. */
const LINE = [[330, 246], [290, 250], [240, 280], [181, 318], [120, 370], [104, 402], [60, 404], [20, 392], [-46, 398], [-60, 450], [-72, 525], [-114, 562], [-160, 576], [-340, 580]]
const CROWN = [660, 46, -34]
const MIDDLE = [552, 320, 20]

const between = (table, key, v, out) => {
  let i = 1
  while (i < table.length - 1 && key(table[i], v)) i++
  const [a, b] = [table[i - 1], table[i]]
  return out(a, b)
}
export const hairline = (z) => between(LINE, (r) => z < r[0], z, (a, b) => {
  const t = Math.min(1, Math.max(0, (z - a[0]) / (b[0] - a[0])))
  return a[1] + (b[1] - a[1]) * t
})
/* The fringe hangs lower on one side, the way it is combed. */
const edge = (x, z) => hairline(z) + smooth(z, 200, 260) * Math.max(0, x - 575) ** 2 * 0.0036

const unit = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]

function inside([x, y, z]) {
  if (y < VOLUME[0][0] || y > 700) return false
  return between(VOLUME, (r) => y > r[0], y, (a, b) => {
    const t = (y - a[0]) / (b[0] - a[0])
    const [l, r, f, k] = [1, 2, 3, 4].map((c) => a[c] + (b[c] - a[c]) * t)
    return (Math.abs(x - (l + r) / 2) / ((r - l) / 2)) ** 2.25 + (Math.abs(z - (f + k) / 2) / ((f - k) / 2)) ** 2.25 < 1
  })
}
/* How far the volume reaches in every direction, measured once and smoothed. */
function measure() {
  const [rows, columns] = [72, 144]
  let far = []
  for (let j = 0; j <= rows; j++) for (let i = 0; i < columns; i++) {
    const [a, b] = [(j / rows) * Math.PI, (i / columns) * Math.PI * 2]
    const d = [Math.sin(a) * Math.sin(b), -Math.cos(a), Math.sin(a) * Math.cos(b)]
    let [lo, hi] = [60, 460]
    for (let k = 0; k < 14; k++) {
      const m = (lo + hi) / 2
      if (inside(add(MIDDLE, d, m))) lo = m
      else hi = m
    }
    far.push(lo)
  }
  const at = (list, j, i) => list[Math.min(rows, Math.max(0, j)) * columns + ((i + columns) % columns)]
  for (let pass = 0; pass < 2; pass++) far = far.map((v, o) => {
    const [j, i] = [Math.floor(o / columns), o % columns]
    return v * 0.4 + 0.15 * (at(far, j - 1, i) + at(far, j + 1, i) + at(far, j, i - 1) + at(far, j, i + 1))
  })
  return (d) => {
    const u = (Math.acos(Math.min(1, Math.max(-1, -d[1]))) / Math.PI) * rows
    const v = (((Math.atan2(d[0], d[2]) / (Math.PI * 2)) % 1) + 1) * columns
    const [j, i] = [Math.floor(u), Math.floor(v)]
    const [s, t] = [u - j, v - i]
    return (at(far, j, i) * (1 - t) + at(far, j, i + 1) * t) * (1 - s) + (at(far, j + 1, i) * (1 - t) + at(far, j + 1, i + 1) * t) * s
  }
}

const STEPS = 9
export function makeHair(clumps, each) {
  const random = dice(11)
  const reach = measure()
  const point = (d, k = 1) => add(MIDDLE, d, reach(d) * k)
  const facing = (d) => {
    const a = unit(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]))
    const b = cross(d, a)
    const [p, q, r] = [point(d), point(unit(add(d, a, 0.05))), point(unit(add(d, b, 0.05)))]
    const n = unit(cross(add(q, p, -1), add(r, p, -1)))
    return dot(n, d) < 0 ? [-n[0], -n[1], -n[2]] : n
  }
  /* close to its edge the hair lies down onto the skin, except the fringe, which overhangs */
  const lie = (p) => 1 - 0.11 * smooth(p[1], edge(p[0], p[2]) - 75, edge(p[0], p[2])) * (1 - smooth(p[2], 170, 250))
  const out = { points: [], faces: [], tone: [], normals: [], flow: [] }
  const put = (p, n, t, tone) => {
    out.points.push(...p)
    out.normals.push(...n)
    out.flow.push(...t)
    out.tone.push(tone)
  }

  /* a dark layer underneath, so no skin shows between the strands */
  const [rows, columns] = [60, 110]
  const grid = []
  for (let j = 0; j <= rows; j++) for (let i = 0; i < columns; i++) {
    const [a, b] = [(j / rows) * 2.7, (i / columns) * Math.PI * 2]
    const d = [Math.sin(a) * Math.sin(b), -Math.cos(a), Math.sin(a) * Math.cos(b)]
    const p = point(d)
    grid.push(p[1] < edge(p[0], p[2]) - 7 - 26 * smooth(p[2], 200, 270))
    put(point(d, 0.925 * lie(p)), facing(d), [0, 1, 0], 0)
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
    const q = [j * columns + i, j * columns + ((i + 1) % columns), (j + 1) * columns + i, (j + 1) * columns + ((i + 1) % columns)]
    if (q.every((o) => grid[o])) out.faces.push(q[0], q[2], q[1], q[1], q[2], q[3])
  }

  const crown = unit(add(CROWN, MIDDLE, -1))
  for (let made = 0, tries = 0; made < clumps && tries < clumps * 12; tries++) {
    const y = random() * 2 - 1
    const a = random() * Math.PI * 2
    let d = [Math.sqrt(1 - y * y) * Math.sin(a), y, Math.sqrt(1 - y * y) * Math.cos(a)]
    const root = point(d)
    if (root[1] > edge(root[0], root[2]) - 16) continue
    const top = 1 - smooth(root[1], 130, 330)
    const front = smooth(root[2], 40, 230)
    const back = smooth(-root[2], -20, 120)
    const nape = smooth(root[1], 400, 570)
    const length = (105 + 45 * top + 25 * front - 58 * nape) * (0.75 + random() * 0.5)
    const [phase, wave] = [random() * 6.3 + root[0] * 0.02, (7 + 7 * back) * (1 - 0.7 * nape)]
    /* no two clumps end at the same height, or it looks cut with a bowl */
    const end = (random() - 0.6) * (16 + 26 * smooth(root[2], 60, 200))
    /* walk along the surface, away from the crown */
    const path = []
    for (let s = 0; s <= STEPS; s++) {
      const p = point(d)
      if (s > 2 && p[1] > edge(p[0], p[2]) + end) break
      const away = unit(add([d[0] * dot(d, crown), d[1] * dot(d, crown), d[2] * dot(d, crown)], crown, -1))
      const side = cross(d, away)
      const turn = Math.sin(phase + s * 0.62) * wave * 0.05 + (random() - 0.5) * 0.05
      const t = unit(add(away, side, turn))
      path.push({ d, n: facing(d), t, side: unit(cross(d, t)), low: lie(p) })
      d = unit(add(d, t, length / STEPS / reach(d)))
    }
    if (path.length < 4) continue
    made++
    const layer = random()
    const shade = random()
    const lift = (random() < 0.2 ? 20 : 6) * (0.35 + top + 0.3 * back) * (1 - nape)
    for (let h = 0; h < each; h++) {
      const spread = (random() + random() - 1) * 27
      const height = (layer * 0.6 + random() * 0.4 - 1) * 0.072
      const wild = random() < 0.07 ? 17 * (1 - nape) : 0
      const [w, late, own] = [1.5 + random() * 1.7, random() * 0.22, random() * 6.3]
      const tone = 0.12 + 0.88 * (0.25 + 0.75 * (layer * 0.6 + random() * 0.4)) * (0.45 + 0.35 * shade + 0.2 * random())
      const first = out.points.length / 3
      const last = path.length - 1
      for (let s = 0; s <= last; s++) {
        const f = s / last
        const g = Math.min(last, (late + f * (1 - late * 1.5)) * last)
        const [i, t] = [Math.min(last - 1, Math.floor(g)), g - Math.min(last - 1, Math.floor(g))]
        const [A, B] = [path[i], path[i + 1]]
        const mix = (k) => unit([0, 1, 2].map((c) => A[k][c] * (1 - t) + B[k][c] * t))
        const [dir, n, along, side] = [mix('d'), mix('n'), mix('t'), mix('side')]
        const rise = 1 - 0.07 * (1 - smooth(f, 0, 0.25)) // it comes up from below
        let p = point(dir, (A.low * (1 - t) + B.low * t) * (1 + height) * rise)
        /* the strands of a clump draw together towards its tip */
        p = add(p, side, spread * (1 - 0.78 * f ** 1.3) + Math.sin(own + f * 5) * 1.6 + wild * f * f * Math.sin(own))
        p = add(p, n, lift * f ** 2.6 + wild * f * f + Math.sin(phase + f * 6.5) * 0.17 * wave)
        const half = w * (1 - f ** 2.2 * 0.88)
        for (const e of [-1, 1]) put(add(p, side, e * half), unit(add(n, side, e * 0.5)), along, tone)
      }
      for (let s = 0; s < last; s++) {
        const o = first + s * 2
        out.faces.push(o, o + 1, o + 2, o + 1, o + 3, o + 2)
      }
    }
  }
  return out
}
