/* Clear plastic glasses, cut from a flat sheet to the exact outline in the photo, then
   wrapped round the face. Two arms run back and hook behind the ears. */
import { CatmullRomCurve3, ExtrudeGeometry, Path, Shape, Vector3 } from 'three'

/* read off a 4x enlargement whose corner sits at (315, 345) in the photo */
const real = (list) => list.map(([x, y]) => [x / 4 + 315, y / 4 + 345])
const OUTER = real([[95, 170], [200, 148], [330, 127], [480, 118], [650, 124], [755, 146], [812, 178], [880, 181], [968, 172], [1060, 130], [1180, 105], [1330, 92], [1480, 92], [1600, 104], [1712, 118], [1746, 175], [1754, 242], [1722, 196], [1690, 208], [1665, 280], [1640, 380], [1610, 485], [1540, 568], [1430, 610], [1300, 628], [1200, 618], [1120, 580], [1055, 505], [1000, 400], [966, 300], [945, 260], [900, 241], [852, 258], [834, 300], [805, 390], [762, 482], [700, 575], [610, 630], [480, 642], [340, 632], [252, 594], [196, 500], [162, 400], [145, 310], [124, 252], [82, 284], [74, 220]])
const LEFT = real([[215, 205], [330, 165], [480, 152], [640, 160], [745, 190], [785, 240], [795, 300], [780, 390], [740, 480], [680, 560], [600, 605], [480, 622], [360, 612], [270, 565], [220, 480], [192, 390], [183, 300], [190, 240]])
const RIGHT = real([[1614, 195], [1580, 150], [1500, 127], [1370, 120], [1220, 125], [1100, 145], [1040, 182], [1012, 240], [1015, 310], [1035, 400], [1075, 490], [1130, 560], [1200, 595], [1300, 605], [1420, 590], [1520, 555], [1580, 490], [1605, 410], [1618, 310], [1622, 240]])

const FRONT = 296 // how far forward the bridge sits
const wrap = (x) => FRONT - 48 * ((x - 541) / 208) ** 2
const soft = (list, n) => new CatmullRomCurve3(list.map(([x, y]) => new Vector3(x, y, 0)), true, 'centripetal').getPoints(n)
export const traced = () => ({ outer: soft(OUTER, 260), holes: [soft(LEFT, 120), soft(RIGHT, 120)] })

const ARMS = [
  [[336, 396, wrap(336) - 2], [329, 394, 205], [325, 391, 110], [326, 390, 10], [330, 402, -38], [337, 432, -70], [343, 452, -84]],
  [[752, 389, wrap(752) - 2], [759, 388, 205], [763, 387, 110], [761, 387, 10], [757, 400, -38], [750, 430, -70], [744, 450, -84]],
]
export function makeGlasses() {
  const { outer, holes } = traced()
  const shape = new Shape(outer)
  shape.holes = holes.map((h) => new Path(h))
  const front = new ExtrudeGeometry(shape, { depth: 7, bevelEnabled: true, bevelThickness: 2.4, bevelSize: 1.8, bevelOffset: -1.8, bevelSegments: 2, curveSegments: 1 })
  const p = front.attributes.position.array
  const n = front.attributes.normal.array
  const out = { points: [], faces: [], normals: [] }
  for (let i = 0; i < p.length; i += 3) {
    out.points.push(p[i], p[i + 1], p[i + 2] - 7 + wrap(p[i]))
    /* lean each normal with the wrap, or the flat triangles show as creases */
    const lean = new Vector3(n[i] + (n[i + 2] * 96 * (p[i] - 541)) / 208 ** 2, n[i + 1], n[i + 2]).normalize()
    out.normals.push(lean.x, lean.y, lean.z)
  }
  /* the picture's y points down, which turns every triangle inside out: turn them back */
  for (let i = 0; i < p.length / 3; i += 3) out.faces.push(i, i + 2, i + 1)
  front.dispose()

  /* arms: a flat strip with rounded edges, tall at the hinge and slim behind the ear */
  const [along, around] = [48, 10]
  for (const arm of ARMS) {
    const curve = new CatmullRomCurve3(arm.map((q) => new Vector3(...q)))
    const first = out.points.length / 3
    for (let s = 0; s <= along; s++) {
      const f = s / along
      const c = curve.getPoint(f)
      const t = curve.getTangent(f)
      const up = new Vector3(0, 1, 0).addScaledVector(t, -t.y).normalize()
      const wide = new Vector3().crossVectors(t, up)
      const tall = 7.5 - 4 * f
      for (let k = 0; k < around; k++) {
        const a = (k / around) * Math.PI * 2
        const v = c.clone().addScaledVector(up, Math.cos(a) * tall).addScaledVector(wide, Math.sin(a) * 2.6)
        out.points.push(v.x, v.y, v.z)
        v.sub(c).normalize()
        out.normals.push(v.x, v.y, v.z)
      }
    }
    for (let s = 0; s < along; s++) for (let k = 0; k < around; k++) {
      const [a, b] = [first + s * around + k, first + s * around + ((k + 1) % around)]
      out.faces.push(a, b, a + around, b, b + around, a + around)
    }
  }
  return out
}
