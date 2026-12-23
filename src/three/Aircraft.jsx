import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, DoubleSide, Float32BufferAttribute, MeshPhysicalMaterial, MeshStandardMaterial, SphereGeometry, TubeGeometry, Vector3 } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/* A fixed-wing VTOL aircraft: it cruises on the rear propeller and lands on four lift
   rotors. Every part is built in code, so there is no model file to download.
   Measured in metres (1.8 m wingspan), nose to +z, wing at about y = 0, feet at FEET. */
const FEET = -0.262
const SCALE = 2.5

/* Join a stack of closed outlines into one smooth skin. */
function skin(rings) {
  const row = rings[0].length
  const idx = []
  for (let s = 0; s < rings.length - 1; s++)
    for (let i = 0; i < row - 1; i++) {
      const a = s * row + i
      idx.push(a, a + 1, a + row, a + 1, a + row + 1, a + row)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(rings.flat(2), 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  /* the outline starts and ends at the same point, so share that normal or a crease shows */
  const n = g.attributes.normal
  for (let s = 0; s < rings.length; s++) {
    const [a, b] = [s * row, s * row + row - 1]
    const v = new Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize()
    n.setXYZ(a, v.x, v.y, v.z)
    n.setXYZ(b, v.x, v.y, v.z)
  }
  return g
}

/* Fuselage and booms. Section: z, half width, height above, height below, squareness, centre y. */
const hullPoint = ([z, w, top, bottom, n, yc], a) => {
  const c = Math.cos(a)
  const q = Math.sin(a)
  return [Math.sign(c) * Math.abs(c) ** (2 / n) * w, yc + Math.sign(q) * Math.abs(q) ** (2 / n) * (q > 0 ? top : bottom), z]
}
const hull = (keys, around = 36, per = 6) => skin(refine(keys, per).map((s) => Array.from({ length: around + 1 }, (_, i) => hullPoint(s, (i / around) * Math.PI * 2))))

/* Wings, tail and legs share one builder: an aerofoil swept through space.
   Section: x, y, leading edge z, chord, thickness, bank angle. Banking the last few
   sections upwards is what curls a wing into its winglet. */
const foilPoint = ([x, y, z, chord, t, bank], u, side) => {
  const k = 5 * t * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4)
  const h = (side * k + 0.05 * u * (1 - u)) * chord
  return [x - Math.sin(bank) * h, y + Math.cos(bank) * h, z - u * chord]
}
const foil = (keys, per = 5, around = 14) =>
  skin(refine(keys, per).map((s) => {
    const ring = []
    for (let i = 0; i <= around * 2; i++) {
      const f = Math.abs(1 - i / around)
      ring.push(foilPoint(s, (1 - Math.cos(f * Math.PI)) / 2, i < around ? 1 : -1))
    }
    return ring
  }))
/* Mirror right-hand sections to the left. */
const mirror = (keys) => keys.map(([x, y, z, c, t, b]) => [-x, y, z, c, t, -b])

/* A fine dark line lying on a surface: panel gaps and control-surface hinges. */
const line = (points, closed = false, r = 0.0011) => new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p)), closed), points.length === 2 ? 1 : points.length * 6, r, 6, closed)

/* Fill in extra sections between the given ones so curves stay smooth. */
function refine(keys, per = 8) {
  const out = []
  for (let i = 0; i < keys.length - 1; i++) {
    const at = (k) => keys[Math.min(keys.length - 1, Math.max(0, k))]
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let s = 0; s < per; s++) {
      const f = s / per
      out.push(b.map((_, n) => {
        const v = b[n] + 0.5 * f * (c[n] - a[n] + f * (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n] + f * (3 * (b[n] - c[n]) + d[n] - a[n])))
        return v
      }))
    }
  }
  out.push(keys.at(-1))
  return out
}

/* A propeller blade: wide near the root, thin at the tip, twisting flatter as it goes. */
function bladeGeometry(length, mirror) {
  const pos = []
  const idx = []
  const along = 16
  const around = 10
  for (let i = 0; i <= along; i++) {
    const f = i / along
    const chord = 0.036 + 0.062 * Math.sin(Math.min(1, f * 2.1) * Math.PI * 0.5) * (1 - f * 0.62) - (f > 0.94 ? (f - 0.94) * 0.7 : 0)
    const twist = (0.5 - 0.34 * f) * (mirror ? -1 : 1)
    for (let k = 0; k <= around; k++) {
      const a = (k / around) * Math.PI * 2
      const z0 = Math.cos(a) * chord
      const y0 = Math.sin(a) * chord * 0.1 + (1 - (z0 / Math.max(chord, 0.001)) ** 2) * chord * 0.08
      pos.push(0.05 + f * length, y0 * Math.cos(twist) - z0 * Math.sin(twist) + f * f * 0.035, y0 * Math.sin(twist) + z0 * Math.cos(twist))
    }
  }
  const row = around + 1
  for (let i = 0; i < along; i++)
    for (let k = 0; k < around; k++) {
      const a = i * row + k
      idx.push(a, a + row, a + 1, a + 1, a + row, a + row + 1)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/* A spinning propeller as the eye sees it: two soft streaks on a faint disc. */
function propBlur() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const x = c.getContext('2d')
  const g = x.createConicGradient(0, 128, 128)
  for (let i = 0; i <= 24; i++) {
    const a = 0.1 + 0.5 * Math.abs(Math.cos((i / 24) * Math.PI * 2)) ** 5
    g.addColorStop(i / 24, `rgba(255,255,255,${a})`)
  }
  x.fillStyle = g
  x.fillRect(0, 0, 256, 256)
  return new CanvasTexture(c)
}

/* The magnets around a motor, as one piece. The graphics card is slow at being told to draw,
   not at drawing: 14 small boxes cost 14 orders, one ring of boxes costs one. */
const magnets = () => mergeGeometries(Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2
  return new BoxGeometry(0.006, 0.044, 0.018).rotateY(-a).translate(Math.cos(a) * 0.1125, 0.06, Math.sin(a) * 0.1125)
}))

const BELL = [[0.001, 0.112], [0.05, 0.112], [0.085, 0.106], [0.112, 0.09], [0.12, 0.074], [0.12, 0.004], [0.113, 0], [0.001, 0]].map(([x, y]) => ({ x, y }))

const SPINNER = [[0.1, 0], [0.098, 0.03], [0.086, 0.08], [0.062, 0.13], [0.03, 0.165], [0.001, 0.178]].map(([x, y]) => ({ x, y }))

function Rotor({ dir, spin, park, mats, ring, blade, spinner, ...place }) {
  const prop = useRef()
  const blur = useRef()
  useFrame((_, dt) => {
    const s = spin.current
    const r = prop.current.rotation
    r.y += dir * s * 58 * Math.min(dt, 0.05)
    /* When it stops, it settles in line with the airflow, as parked lift rotors do. */
    if (s < 0.05) r.y += Math.sin(2 * (park - r.y)) * 0.5 * Math.min(1, dt * 3)
    /* fast blades read as a disc, slow ones as blades */
    prop.current.visible = s < 0.75
    blur.current.visible = s > 0.12
    blur.current.material.opacity = Math.min(1, s) * 0.5
    blur.current.rotation.z += dt * dir * 3
  })
  return (
    <group {...place}>
      <mesh position={[0, 0.0, 0]} castShadow material={mats.metal}>
        <cylinderGeometry args={[0.104, 0.104, 0.05, 24]} />
      </mesh>
      <mesh position={[0, 0.03, 0]} castShadow material={mats.dark}>
        <latheGeometry args={[BELL, 28]} />
      </mesh>
      <mesh geometry={ring} material={mats.metal} />
      <group ref={prop} position={[0, 0.166, 0]} rotation={[0, park, 0]}>
        <mesh material={mats.metal} castShadow>
          <cylinderGeometry args={[0.036, 0.046, 0.05, 28]} />
        </mesh>
        <mesh position={[0, 0.034, 0]} material={mats.metal}>
          <sphereGeometry args={[0.024, 20, 14]} />
        </mesh>
        {[0, Math.PI].map((r) => (
          <mesh key={r} geometry={blade} rotation={[0, r, 0]} castShadow material={mats.blade} />
        ))}
      </group>
      {spinner && (
        <mesh position={[0, 0.15, 0]} castShadow material={mats.dark}>
          <latheGeometry args={[SPINNER, 24]} />
        </mesh>
      )}
      <mesh ref={blur} position={[0, 0.172, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.06, 0.735, 36]} />
        <meshBasicMaterial map={mats.streaks} color="#c9cfe0" transparent opacity={0} side={DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  )
}

/* ---------- The airframe, as cross-sections ---------- */
const BODY = [
  [-0.476, 0.027, 0.027, 0.027, 2, 0.008],
  [-0.36, 0.0275, 0.028, 0.026, 2, 0.008],
  [-0.2, 0.035, 0.038, 0.03, 2, 0.01],
  [-0.05, 0.052, 0.053, 0.036, 2.1, 0.012],
  [0.1, 0.07, 0.065, 0.042, 2.2, 0.012],
  [0.25, 0.079, 0.068, 0.044, 2.2, 0.01],
  [0.36, 0.0735, 0.057, 0.041, 2.15, 0.006],
  [0.44, 0.054, 0.037, 0.032, 2.1, 0.001],
  [0.482, 0.03, 0.019, 0.02, 2, -0.003],
  [0.498, 0.0125, 0.008, 0.009, 2, -0.005],
  [0.502, 0.0002, 0.0002, 0.0002, 2, -0.005],
]
const WING = [
  [0, -0.012, 0.222, 0.216, 0.14, 0],
  [0.1, -0.012, 0.218, 0.21, 0.13, 0],
  [0.32, -0.012, 0.193, 0.18, 0.115, 0],
  [0.58, -0.011, 0.162, 0.143, 0.105, 0.01],
  [0.8, -0.009, 0.135, 0.112, 0.1, 0.03],
  [0.855, -0.005, 0.122, 0.097, 0.1, 0.25],
  [0.882, 0.007, 0.104, 0.081, 0.1, 0.75],
  [0.896, 0.03, 0.079, 0.058, 0.1, 1.15],
  [0.902, 0.05, 0.053, 0.034, 0.1, 1.25],
  [0.904, 0.058, 0.036, 0.004, 0.1, 1.25],
]
const WINGLET = [
  [0.845, -0.008, 0.118, 0.092, 0.09, 0],
  [0.873, -0.018, 0.098, 0.074, 0.09, -0.75],
  [0.888, -0.042, 0.07, 0.046, 0.09, -1.1],
  [0.896, -0.064, 0.042, 0.018, 0.09, -1.2],
  [0.897, -0.068, 0.034, 0.003, 0.09, -1.2],
]
const TAIL = [
  [0, 0.022, -0.322, 0.152, 0.11, 0.2],
  [0.06, 0.035, -0.341, 0.138, 0.1, 0.22],
  [0.26, 0.082, -0.404, 0.094, 0.09, 0.24],
  [0.284, 0.09, -0.415, 0.084, 0.09, 0.5],
  [0.298, 0.104, -0.435, 0.063, 0.09, 1],
  [0.303, 0.12, -0.462, 0.034, 0.09, 1.2],
  [0.304, 0.125, -0.478, 0.004, 0.09, 1.2],
]
const BOOM_X = 0.302
const BOOM_Y = -0.055
const BOOM = [
  [-0.262, 0.0002, 0.0002, 0.0002, 2, BOOM_Y],
  [-0.257, 0.014, 0.012, 0.012, 2, BOOM_Y],
  [-0.226, 0.029, 0.022, 0.019, 2, BOOM_Y],
  [-0.18, 0.022, 0.018, 0.017, 2, BOOM_Y],
  [-0.12, 0.0135, 0.0135, 0.0135, 2, BOOM_Y],
  [0.15, 0.0125, 0.0125, 0.0125, 2, BOOM_Y],
  [0.42, 0.0135, 0.0135, 0.0135, 2, BOOM_Y],
  [0.49, 0.022, 0.017, 0.018, 2, BOOM_Y],
  [0.534, 0.031, 0.019, 0.023, 2, BOOM_Y],
  [0.565, 0.017, 0.012, 0.014, 2, BOOM_Y],
  [0.571, 0.0002, 0.0002, 0.0002, 2, BOOM_Y],
]
const upright = Math.PI / 2
const legAt = (x) => [
  [x, -0.02, 0.212, 0.125, 0.15, upright],
  [x, -0.065, 0.214, 0.104, 0.15, upright],
  [x, -0.16, 0.258, 0.074, 0.14, upright],
  [x, -0.25, 0.3, 0.049, 0.14, upright],
  [x, FEET, 0.301, 0.04, 0.12, upright],
  [x, FEET, 0.29, 0.004, 0.12, upright],
]
const FIN = [
  [0, 0, -0.345, 0.124, 0.12, upright],
  [0, -0.1, -0.392, 0.094, 0.12, upright],
  [0, -0.24, -0.452, 0.052, 0.12, upright],
  [0, FEET, -0.462, 0.04, 0.12, upright],
  [0, FEET, -0.475, 0.004, 0.12, upright],
]

function build() {
  const both = (keys) => [foil(keys), foil(mirror(keys))]
  const legs = [foil(legAt(BOOM_X)), foil(legAt(-BOOM_X))]
  /* Hatch over the front half, following the skin a hair above it. */
  const sections = refine(BODY, 24)
  const onBody = (z, a) => {
    const i = sections.findIndex((s) => s[0] >= z)
    const [p, x, y] = hullPoint(sections[i], a)
    return [p * 1.004, x + 0.0004, y]
  }
  const hatch = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2
    return onBody(0.255 + Math.cos(a) * 0.2, Math.PI / 2 + Math.sin(a) * 0.98)
  })
  const onFoil = (keys, x, u) => {
    const list = refine(keys, 20)
    const p = foilPoint(list.find((s) => s[0] >= x), u, 1)
    return [p[0], p[1] + 0.0004, p[2]]
  }
  const hinge = (keys, from, to, u) => [onFoil(keys, from, 0.985), onFoil(keys, from, u + 0.02), ...Array.from({ length: 6 }, (_, i) => onFoil(keys, from + ((to - from) * (i + 0.5)) / 6, u)), onFoil(keys, to, u + 0.02), onFoil(keys, to, 0.985)]
  const flip = (pts) => pts.map(([x, y, z]) => [-x, y, z])
  const straight = (pts) => pts.slice(1).map((p, i) => line([pts[i], p], false, 0.0009))
  const lines = [line(hatch, true)]
  for (const h of [hinge(WING, 0.385, 0.8, 0.74), hinge(TAIL, 0.05, 0.255, 0.68)]) lines.push(...straight(h), ...straight(flip(h)))
  const dots = [onBody(0.41, Math.PI / 2), onFoil(WING, BOOM_X, 0.22), onFoil(WING, BOOM_X, 0.6), ...flip([onFoil(WING, BOOM_X, 0.22), onFoil(WING, BOOM_X, 0.6)])]
  /* Parts that share a paint and never move apart are joined, so each paint is one order. */
  return {
    white: mergeGeometries([hull(BODY), ...both(WING), ...both(WINGLET), ...both(TAIL), ...legs, foil(FIN)]),
    boom: hull(BOOM, 24, 6),
    marks: mergeGeometries([...lines, ...dots.map((p) => new SphereGeometry(0.0036, 14, 10).scale(1, 0.3, 1).translate(...p))]),
    ring: magnets(),
    blade: bladeGeometry(0.68, false),
    bladeR: bladeGeometry(0.68, true),
  }
}

/* Built once and shared: the landing page, its reflection and the guide are one shape. */
let shape

/* lift: the four rotors for hovering. push: the rear propeller for cruising. Both 0 to 1. */
export function Aircraft({ lift, push }) {
  const [geo, mats] = useMemo(() => [(shape ??= build()), makeMats()], [])
  return (
    <group scale={SCALE}>
      <group position={[0, -FEET, 0]}>
        <mesh geometry={geo.white} material={mats.white} castShadow receiveShadow />
        <mesh geometry={geo.marks} material={mats.gap} />
        {[1, -1].map((s) => (
          <group key={s}>
            <mesh geometry={geo.boom} position={[s * BOOM_X, 0, 0]} material={mats.white} castShadow receiveShadow />
            {/* front rotors sit on the boom, rear ones hang below it */}
            <Rotor position={[s * BOOM_X, -0.034, 0.534]} scale={0.29} dir={s} spin={lift} park={Math.PI / 2} mats={mats} ring={geo.ring} blade={s > 0 ? geo.blade : geo.bladeR} />
            <Rotor position={[s * BOOM_X, -0.076, -0.226]} rotation={[Math.PI, 0, 0]} scale={0.29} dir={s} spin={lift} park={Math.PI / 2} mats={mats} ring={geo.ring} blade={s > 0 ? geo.blade : geo.bladeR} />
            {/* position lights, as on real aircraft: red on its left wing, green on its right */}
            <mesh position={[s * 0.887, -0.004, 0.106]}>
              <sphereGeometry args={[0.0055, 18, 12]} />
              <meshBasicMaterial color={s > 0 ? [6, 0.25, 0.15] : [3, 3, 2.9]} toneMapped={false} />
            </mesh>
          </group>
        ))}
        <Rotor position={[0, 0.008, -0.482]} rotation={[-Math.PI / 2, 0, 0]} scale={0.265} dir={1} spin={push} park={0} mats={mats} ring={geo.ring} blade={geo.blade} spinner />
        <mesh position={[0, -0.034, 0.22]}>
          <sphereGeometry args={[0.007, 18, 12]} />
          <meshBasicMaterial color="#8a8480" />
        </mesh>
      </group>
    </group>
  )
}

function makeMats() {
  return {
    white: new MeshPhysicalMaterial({ color: '#eceef2', roughness: 0.34, metalness: 0, clearcoat: 0.9, clearcoatRoughness: 0.12, side: DoubleSide }),
    gap: new MeshStandardMaterial({ color: '#4a4f5c', roughness: 0.8 }),
    dark: new MeshStandardMaterial({ color: '#17191e', roughness: 0.42, metalness: 0.55 }),
    metal: new MeshStandardMaterial({ color: '#71767f', roughness: 0.3, metalness: 0.95 }),
    blade: new MeshPhysicalMaterial({ color: '#111216', roughness: 0.32, metalness: 0.1, clearcoat: 0.6, side: DoubleSide }),
    streaks: propBlur(),
  }
}
