/* Puts the avatar together: head, hair, hoodie and glasses, as geometry in the scene. */
import { BufferAttribute, BufferGeometry } from 'three'
import { makeBody } from './body.js'
import { makeGlasses } from './glasses.js'
import { hairline, makeHair } from './hair.js'
import { KIND, dice, place, smooth } from './space.js'

function toGeometry({ points, faces, tone, normals, flow }, kind) {
  const count = points.length / 3
  const pos = new Float32Array(points.length)
  for (let i = 0; i < count; i++) pos.set(place(points[i * 3], points[i * 3 + 1], points[i * 3 + 2]), i * 3)
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('aPhoto', new BufferAttribute(new Float32Array(points), 3))
  g.setAttribute('aKind', new BufferAttribute(new Float32Array(count).fill(kind), 1))
  g.setAttribute('aTone', new BufferAttribute(tone ? new Float32Array(tone) : new Float32Array(count), 1))
  /* which way a strand of hair runs, for its shine (y points up in the scene) */
  const up = (list) => new BufferAttribute(new Float32Array(list ? list.map((v, i) => (i % 3 === 1 ? -v : v)) : count * 3), 3)
  g.setAttribute('aFlow', up(flow))
  g.setIndex(faces)
  if (normals) g.setAttribute('normal', up(normals))
  else g.computeVertexNormals()
  return g
}
/* Points spread evenly over every surface, for the moment it is made of code. */
function scatter(parts, amount) {
  const random = dice(3)
  const names = ['position', 'normal', 'aPhoto', 'aFlow', 'aKind', 'aTone']
  const lists = Object.fromEntries(names.map((n) => [n, []]))
  for (const [g, share] of parts) {
    const index = g.index.array
    const p = g.attributes.position.array
    const sums = new Float32Array(index.length / 3)
    let total = 0
    for (let t = 0; t < sums.length; t++) {
      const [a, b, c] = [index[t * 3] * 3, index[t * 3 + 1] * 3, index[t * 3 + 2] * 3]
      const [ux, uy, uz, vx, vy, vz] = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2], p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]]
      total += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx)
      sums[t] = total
    }
    for (let k = 0; k < amount * share; k++) {
      const pick = random() * total
      let [lo, hi] = [0, sums.length - 1]
      while (lo < hi) {
        const m = (lo + hi) >> 1
        if (sums[m] < pick) lo = m + 1
        else hi = m
      }
      let [u, v] = [random(), random()]
      if (u + v > 1) [u, v] = [1 - u, 1 - v]
      const w = [1 - u - v, u, v]
      for (const n of names) {
        const { array, itemSize } = g.attributes[n]
        for (let c = 0; c < itemSize; c++) lists[n].push(w[0] * array[index[lo * 3] * itemSize + c] + w[1] * array[index[lo * 3 + 1] * itemSize + c] + w[2] * array[index[lo * 3 + 2] * itemSize + c])
      }
    }
  }
  const g = new BufferGeometry()
  for (const n of names) g.setAttribute(n, new BufferAttribute(new Float32Array(lists[n]), n === 'aKind' || n === 'aTone' ? 1 : 3))
  return g
}
export function makeAvatar(head, row, small) {
  const under = []
  for (let i = 0; i < head.points.length; i += 3) {
    const [, y, z] = head.points.slice(i, i + 3)
    under.push(1 - smooth(y, hairline(z) - 22, hairline(z) + 6))
  }
  const skin = toGeometry({ ...head, tone: under }, KIND.skin)
  const hair = toGeometry(small ? makeHair(620, 11) : makeHair(1050, 17), KIND.hair)
  const cloth = toGeometry(makeBody(row), KIND.cloth)
  const frame = toGeometry(makeGlasses(), KIND.frame)
  return { solids: [skin, cloth, hair, frame], dots: scatter([[skin, 0.3], [hair, 0.3], [cloth, 0.37], [frame, 0.03]], small ? 45000 : 110000) }
}
