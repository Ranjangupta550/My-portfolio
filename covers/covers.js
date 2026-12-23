/* Renders the project covers (src/projects/<name>/cover.webp). Development only: the site ships the
   finished images, so visitors never pay for these scenes.
   Open /covers/index.html while the dev server runs, then save the canvases. */
import '@fontsource-variable/big-shoulders/wght.css'
import '@fontsource-variable/host-grotesk'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const RED = '#cf1020'
const COAL = '#151211'
const PAPER = '#ece8e2'
const W = 1600
const H = 1200
const V = (...a) => new T.Vector3(...a)

const gl = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
gl.setPixelRatio(2)
gl.setSize(W, H, false)
gl.shadowMap.enabled = true
gl.toneMapping = T.NeutralToneMapping

/* Softboxes, the way a product photographer lights: big white panels, dark gaps. */
const softboxes = () => {
  const s = new T.Scene()
  s.background = new T.Color('#3a3735')
  const panel = (w, h, p, k) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: 2 }))
    m.position.set(...p)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  panel(8, 4, [0, 7, 1], 6)
  panel(2, 7, [-7, 2, 2], 7)
  panel(2, 6, [7, 2, 4], 3.4)
  panel(6, 1, [0, 1, 9], 1.4)
  return new T.PMREMGenerator(gl).fromScene(s, 0.02).texture
}
const env = softboxes()

const mat = (color, rough = 0.4, metal = 0, more = {}) => new T.MeshPhysicalMaterial({ color, roughness: rough, metalness: metal, ...more })
const add = (parent, geo, m, p = [0, 0, 0], r = [0, 0, 0]) => {
  const x = new T.Mesh(geo, m)
  x.position.set(...p)
  x.rotation.set(...r)
  x.castShadow = x.receiveShadow = true
  parent.add(x)
  return x
}
const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 8, r)
const cyl = (a, b, h) => new T.CylinderGeometry(a, b, h, 72)

function stage(wall, { eye = [0, 3.2, 9], at = [0, 0.6, 0], fov = 28, key = 190, side = -4, floor = true, fill = 0.85 } = {}) {
  const s = new T.Scene()
  s.background = new T.Color(wall)
  s.environment = env
  s.environmentIntensity = fill
  const cam = new T.PerspectiveCamera(fov, W / H, 0.1, 80)
  cam.position.set(...eye)
  cam.lookAt(...at)
  const k = new T.SpotLight('#fffaf3', key, 0, 0.6, 1)
  k.position.set(side, 8, 4.5)
  k.castShadow = true
  k.shadow.mapSize.set(4096, 4096)
  k.shadow.radius = 9
  k.shadow.blurSamples = 22
  k.shadow.bias = -0.0002
  k.shadow.normalBias = 0.02
  s.add(k, k.target)
  if (floor) {
    const f = add(s, new T.PlaneGeometry(80, 80), new T.ShadowMaterial({ color: '#000', opacity: wall === COAL ? 0.6 : 0.34 }), [0, 0, 0], [-Math.PI / 2, 0, 0])
    f.castShadow = false
  }
  return { s, cam }
}
const picture = (w, h, draw) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 16
  return t
}
const display = (px, w = 800) => `${w} ${px}px "Big Shoulders Variable"`
const text = (px, w = 500) => `${w} ${px}px "Host Grotesk Variable"`

function plane(x, px, py, a, s, fill) {
  x.save()
  x.translate(px, py)
  x.rotate(a)
  x.scale(s, s)
  x.fillStyle = fill
  x.beginPath()
  for (const [i, [u, v]] of [[0, -30], [4, -20], [4, -7], [44, -1], [44, 5], [4, 6], [3, 22], [15, 28], [15, 32], [0, 30], [-15, 32], [-15, 28], [-3, 22], [-4, 6], [-44, 5], [-44, -1], [-4, -7], [-4, -20]].entries()) x[i ? 'lineTo' : 'moveTo'](u, v)
  x.fill()
  x.restore()
}

/* ---------- 1. Skynet: live video, the map, and one button ---------- */
const land = (x, z) => 1.5 * Math.sin(x * 0.42 + 0.7) * Math.cos(z * 0.36) + 0.7 * Math.sin(x * 0.95 - z * 0.7) + 0.24 * Math.sin(x * 2.3 + z * 1.9) + 0.1 * Math.sin(x * 5.1 - z * 4.3)
/* What the aircraft's camera sees: hills in low sun, with haze between them. */
function videoFrame(w, h) {
  const s = new T.Scene()
  const haze = new T.Color('#b9a79a')
  s.background = haze
  s.fog = new T.Fog(haze, 6, 34)
  const g = new T.PlaneGeometry(90, 70, 520, 420)
  g.rotateX(-Math.PI / 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const [x, z] = [p.getX(i), p.getZ(i)]
    p.setY(i, land(x, z) * (1 + Math.max(0, -z) * 0.05) - 2.6)
  }
  g.computeVertexNormals()
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#5d5148', roughness: 1 }))
  m.castShadow = m.receiveShadow = true
  s.add(m, new T.HemisphereLight('#d9cdc4', '#2a2220', 0.9))
  const sun = new T.DirectionalLight('#ffd9b8', 4.2)
  sun.position.set(-14, 7, -9)
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 60 })
  sun.shadow.bias = -0.001
  s.add(sun)
  const cam = new T.PerspectiveCamera(46, w / h, 0.1, 120)
  cam.position.set(0, 2.4, 13)
  cam.lookAt(0.6, -0.4, -6)
  gl.setPixelRatio(1)
  gl.setSize(w, h, false)
  gl.render(s, cam)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  c.getContext('2d').drawImage(gl.domElement, 0, 0, w, h)
  gl.setPixelRatio(2)
  gl.setSize(W, H, false)
  return c
}
const pill = (x, a, b, w, h, fill) => {
  x.fillStyle = fill
  x.beginPath()
  x.roundRect(a, b, w, h, h / 2)
  x.fill()
}
const skynetScreen = () => picture(2400, 1500, (x, w, h) => {
  const V0 = 1560
  x.fillStyle = '#0d0b0a'
  x.fillRect(0, 0, w, h)
  x.drawImage(videoFrame(V0, h), 0, 0)
  const shade = x.createLinearGradient(0, h, 0, h - 620)
  shade.addColorStop(0, 'rgba(13,11,10,.94)')
  shade.addColorStop(1, 'rgba(13,11,10,0)')
  x.fillStyle = shade
  x.fillRect(0, h - 620, V0, 620)
  /* the route, laid over the video */
  x.strokeStyle = '#ff2a3c'
  x.lineWidth = 11
  x.lineCap = x.lineJoin = 'round'
  x.beginPath()
  x.moveTo(770, 800)
  x.bezierCurveTo(800, 690, 1010, 700, 1120, 640)
  x.stroke()
  x.lineWidth = 7
  x.beginPath()
  x.moveTo(1120, 640)
  x.bezierCurveTo(1230, 580, 1130, 555, 1050, 540)
  x.stroke()
  x.save()
  x.translate(750, 860)
  x.scale(1, 0.62)
  plane(x, 0, 0, 0.12, 6, '#ffffff')
  x.restore()
  pill(x, 60, 60, 330, 92, 'rgba(13,11,10,.72)')
  x.fillStyle = '#ff2a3c'
  x.beginPath()
  x.arc(112, 106, 15, 0, 7)
  x.fill()
  x.fillStyle = '#fff'
  x.font = text(44, 650)
  x.fillText('Live video', 146, 121)
  ;[['Height', '120 M', 60], ['Speed', '21 M/S', 540], ['Battery', '86%', 1130]].forEach(([n, v, a]) => {
    x.fillStyle = '#cfc5bb'
    x.font = text(46, 500)
    x.fillText(n, a, h - 246)
    x.fillStyle = '#fff'
    x.font = display(168, 850)
    x.fillText(v, a, h - 76)
  })
  /* map */
  const M = V0 + 24
  const mh = 930
  x.save()
  x.beginPath()
  x.rect(M, 0, w - M, mh)
  x.clip()
  for (let py = 0; py < mh; py += 3) for (let px = M; px < w; px += 3) {
    const k = land((px - M) / 120, py / 120)
    const line = Math.abs((((k * 3.2) % 1) + 1) % 1 - 0.5) < 0.05
    const g = 34 + k * 7
    x.fillStyle = line ? '#5a4f49' : `rgb(${g} ${g - 5} ${g - 8})`
    x.fillRect(px, py, 3, 3)
  }
  const way = [[1720, 800], [1720, 210], [1900, 210], [1900, 800], [2080, 800], [2080, 210], [2260, 210], [2260, 800]]
  x.strokeStyle = '#ff2a3c'
  x.lineWidth = 11
  x.beginPath()
  way.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b))
  x.stroke()
  way.forEach(([a, b]) => {
    x.fillStyle = '#fff'
    x.beginPath()
    x.arc(a, b, 20, 0, 7)
    x.fill()
  })
  plane(x, 1900, 520, Math.PI, 2.5, '#fff')
  x.restore()
  /* one button */
  x.fillStyle = '#e3172a'
  x.beginPath()
  x.roundRect(M + 36, mh + 44, w - M - 72, h - mh - 88, 56)
  x.fill()
  x.fillStyle = '#fff'
  x.font = display(400, 900)
  x.textAlign = 'center'
  x.fillText('FLY', (M + w) / 2 - 60, h - 138)
  x.textAlign = 'left'
  /* pointer */
  x.save()
  x.translate(2180, 1290)
  x.scale(6.4, 6.4)
  x.beginPath()
  ;[[0, 0], [0, 22], [5, 17.4], [8.6, 25], [12, 23.4], [8.6, 16], [15.6, 15.6]].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b))
  x.closePath()
  x.fillStyle = '#fff'
  x.strokeStyle = '#0d0b0a'
  x.lineWidth = 1.8
  x.fill()
  x.stroke()
  x.restore()
})
/* A screen standing on a dark, polished table: the reflection is a second copy, upside
   down, seen faintly through the table top. */
function screenOnTable(s, map, { w, h, at, turn, dim = 1 }) {
  const make = (glow) => {
    const g = new T.Group()
    add(g, box(w + 0.16, h + 0.16, 0.12, 0.055), mat('#2a2523', 0.3, 0.85))
    add(g, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, toneMapped: false, color: new T.Color(glow, glow, glow) }), [0, 0, 0.0615]).castShadow = false
    return g
  }
  const up = make(dim)
  up.position.set(at[0], h / 2 + 0.16, at[1])
  up.rotation.y = turn
  const down = make(dim * 0.16)
  down.position.set(at[0], -h / 2 - 0.16, at[1])
  down.rotation.y = turn
  down.scale.y = -1
  down.traverse((m) => { if (m.material) { m.material = m.material.clone(); m.material.side = T.DoubleSide; m.castShadow = false } })
  s.add(up, down)
}
const table = (s) => {
  const t = add(s, new T.PlaneGeometry(80, 80), mat('#1a1614', 0.5, 0, { transparent: true, opacity: 0.72, envMapIntensity: 0.12 }), [0, 0, 0], [-Math.PI / 2, 0, 0])
  t.castShadow = false
}
function gcs() {
  const { s, cam } = stage(COAL, { eye: [-1.5, 2.5, 9.4], at: [0, 1.55, 0], fov: 27, key: 40, side: -5, floor: false, fill: 0.35 })
  table(s)
  screenOnTable(s, skynetScreen(), { w: 5.12, h: 3.2, at: [0, 0], turn: 0.1 })
  const glow = new T.PointLight('#ff4a50', 1.6, 6)
  glow.position.set(1.6, 1.3, 1.5)
  s.add(glow)
  return [s, cam]
}

/* ---------- 2. Flight data recorder: cameras, the recorder, its own ground station ---------- */
function dial(x, a, b, r, angle, red) {
  x.fillStyle = '#0a0909'
  x.beginPath()
  x.arc(a, b, r, 0, 7)
  x.fill()
  x.strokeStyle = '#6d635c'
  x.lineWidth = r * 0.07
  x.stroke()
  x.strokeStyle = '#efe8e0'
  for (let i = 0; i <= 10; i++) {
    const t = Math.PI * (0.75 + i * 0.15)
    const big = i % 5 === 0
    x.lineWidth = r * (big ? 0.05 : 0.028)
    x.beginPath()
    x.moveTo(a + Math.cos(t) * r * 0.86, b + Math.sin(t) * r * 0.86)
    x.lineTo(a + Math.cos(t) * r * (big ? 0.64 : 0.72), b + Math.sin(t) * r * (big ? 0.64 : 0.72))
    x.stroke()
  }
  x.strokeStyle = red ? '#ff2a3c' : '#fff'
  x.lineWidth = r * 0.075
  x.lineCap = 'round'
  x.beginPath()
  x.moveTo(a - Math.cos(angle) * r * 0.18, b - Math.sin(angle) * r * 0.18)
  x.lineTo(a + Math.cos(angle) * r * 0.66, b + Math.sin(angle) * r * 0.66)
  x.stroke()
}
const playbackScreen = () => picture(2200, 1375, (x, w, h) => {
  x.fillStyle = '#0d0b0a'
  x.fillRect(0, 0, w, h)
  const view = (a, b, vw, vh, draw) => {
    x.save()
    x.beginPath()
    x.roundRect(a, b, vw, vh, 26)
    x.clip()
    const g = x.createRadialGradient(a + vw / 2, b + vh / 2, 20, a + vw / 2, b + vh / 2, vw * 0.7)
    g.addColorStop(0, '#4b423d')
    g.addColorStop(1, '#1c1816')
    x.fillStyle = g
    x.fillRect(a, b, vw, vh)
    draw()
    x.restore()
  }
  view(50, 50, 1370, 800, () => {
    dial(x, 285, 450, 195, 3.9, true)
    dial(x, 735, 450, 195, 5.2)
    dial(x, 1185, 450, 195, 4.5)
  })
  view(1470, 50, 680, 375, () => { dial(x, 1650, 240, 135, 4.2); dial(x, 1970, 240, 135, 5.7, true) })
  view(1470, 475, 680, 375, () => { dial(x, 1650, 665, 135, 5.0, true); dial(x, 1970, 665, 135, 3.4) })
  /* the same moment, as lines */
  const track = (y, amp, seed, c, lw) => {
    x.strokeStyle = c
    x.lineWidth = lw
    x.lineJoin = 'round'
    x.beginPath()
    for (let i = 0; i <= 420; i++) {
      const t = i / 420
      const v = Math.sin(t * 9 + seed) * 0.5 + Math.sin(t * 23 + seed * 2) * 0.22 + Math.sin(t * 57 + seed) * 0.07
      x[i ? 'lineTo' : 'moveTo'](50 + t * 2100, y - v * amp)
    }
    x.stroke()
  }
  track(1000, 90, 1, '#f6f1eb', 9)
  track(1130, 80, 3.2, '#8d827a', 8)
  track(1255, 70, 5.1, '#8d827a', 8)
  x.fillStyle = '#ff2a3c'
  x.fillRect(1294, 895, 10, 430)
  x.beginPath()
  x.arc(1299, 900, 24, 0, 7)
  x.fill()
})
function recorder() {
  const { s, cam } = stage(COAL, { eye: [-2.3, 2.9, 9.6], at: [0.16, 1.02, 0], fov: 26, key: 210, side: -5, floor: false, fill: 0.55 })
  table(s)
  screenOnTable(s, playbackScreen(), { w: 4.0, h: 2.5, at: [1.0, -1.5], turn: -0.16, dim: 0.92 })
  const dark = mat('#26211f', 0.42, 0.6)
  const steel = mat('#cfc8bf', 0.25, 1)
  /* the recorder */
  const g = new T.Group()
  g.position.set(-1.25, 0.62, 0.95)
  g.rotation.y = 0.32
  s.add(g)
  add(g, box(2.1, 1.0, 1.35, 0.09), mat('#d3142a', 0.42, 0.1, { clearcoat: 0.35, clearcoatRoughness: 0.4 }))
  for (const y of [-0.53, 0.53]) add(g, box(2.2, 0.09, 1.45, 0.035), dark, [0, y, 0])
  for (let i = -5; i <= 5; i++) add(g, box(0.07, 0.1, 1.2, 0.02), dark, [i * 0.17, 0.6, 0])
  for (const x of [-0.98, 0.98]) for (const z of [-0.6, 0.6]) add(g, cyl(0.045, 0.045, 0.03), steel, [x, 0.585, z])
  const label = picture(1024, 420, (x) => {
    x.fillStyle = '#fff'
    x.font = display(205, 900)
    x.fillText('FLIGHT DATA', 0, 176)
    x.fillText('RECORDER', 0, 366)
  })
  add(g, new T.PlaneGeometry(1.12, 0.46), new T.MeshBasicMaterial({ map: label, transparent: true, color: '#efe9e3' }), [-0.33, 0.13, 0.678]).castShadow = false
  ;[0.2, 0.52, 0.84].forEach((x) => {
    add(g, cyl(0.115, 0.125, 0.14), steel, [x, -0.26, 0.72], [Math.PI / 2, 0, 0])
    add(g, cyl(0.085, 0.085, 0.16), dark, [x, -0.26, 0.76], [Math.PI / 2, 0, 0])
  })
  add(g, new T.SphereGeometry(0.035, 24, 16), new T.MeshBasicMaterial({ color: new T.Color(4, 3.4, 3), toneMapped: false }), [-0.82, -0.27, 0.68])
  /* three small cameras, each on its own cable */
  ;[[0.35, 2.25, -0.35], [1.35, 1.9, -0.2], [2.3, 1.35, -0.05]].forEach(([x, z, turn], i) => {
    const c = new T.Group()
    c.position.set(x, 0.33, z)
    c.rotation.y = turn
    s.add(c)
    add(c, box(0.5, 0.46, 0.44, 0.06), dark)
    add(c, box(0.62, 0.06, 0.5, 0.02), dark, [0, -0.29, 0])
    add(c, cyl(0.19, 0.205, 0.22), mat('#171312', 0.4, 0.6), [0, 0, 0.29], [Math.PI / 2, 0, 0])
    add(c, new T.TorusGeometry(0.185, 0.016, 16, 70), mat('#d3142a', 0.35, 0.3), [0, 0, 0.4])
    add(c, new T.SphereGeometry(0.15, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2), mat('#120607', 0.03, 0.1, { clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, envMapIntensity: 2 }), [0, 0, 0.37], [Math.PI / 2, 0, 0]).scale.y = 0.4
    c.updateMatrixWorld()
    g.updateMatrixWorld()
    const a = g.localToWorld(V([0.2, 0.52, 0.84][i], -0.26, 0.84))
    const b = c.localToWorld(V(-0.24, -0.06, -0.12))
    const curve = new T.CatmullRomCurve3([a, a.clone().add(V(0.1, -0.14, 0.24)), V((a.x + b.x) / 2, 0.045, (a.z + b.z) / 2 + 0.12 - i * 0.05), b.clone().add(V(-0.22, -0.16, 0)), b])
    add(s, new T.TubeGeometry(curve, 80, 0.032, 14), mat('#1a1615', 0.5, 0.2))
  })
  return [s, cam]
}

/* ---------- 3. Sensor network: units reporting to one hub ---------- */
function sensors() {
  const { s, cam } = stage(COAL, { eye: [0, 6.2, 8.4], at: [0, 0.1, 0.2], fov: 29, key: 330, side: -5, fill: 0.5 })
  add(s, new T.PlaneGeometry(80, 80), mat('#1d1917', 0.55), [0, -0.01, 0], [-Math.PI / 2, 0, 0])
  const white = mat('#ece8e2', 0.35, 0, { clearcoat: 0.6 })
  const glow = new T.MeshBasicMaterial({ color: new T.Color(3.2, 0.18, 0.22), toneMapped: false })
  const puck = (x, z, r, h) => {
    add(s, cyl(r, r * 1.02, h), white, [x, h / 2, z])
    add(s, new T.TorusGeometry(r * 0.98, 0.02, 16, 90), white, [x, h, z], [Math.PI / 2, 0, 0])
    const ring = add(s, new T.TorusGeometry(r * 0.62, 0.026, 16, 90), glow, [x, h + 0.012, z], [Math.PI / 2, 0, 0])
    ring.castShadow = false
    const l = new T.PointLight('#ff2030', 1.1, 2.2)
    l.position.set(x, h + 0.25, z)
    s.add(l)
  }
  puck(0, 0.1, 0.82, 0.62)
  const at = [[-2.7, -1.2], [-1.15, -2.2], [1.35, -2.0], [2.85, -0.7], [2.2, 1.6], [-0.3, 2.35], [-2.5, 1.35]]
  for (const [x, z] of at) {
    puck(x, z, 0.4, 0.3)
    const d = V(-x, 0, 0.1 - z)
    const n = d.clone().normalize()
    const a = V(x, 0.035, z).addScaledVector(n, 0.42)
    const b = V(0, 0.035, 0.1).addScaledVector(n, -0.84)
    add(s, new T.TubeGeometry(new T.LineCurve3(a, b), 2, 0.022, 10), glow).castShadow = false
  }
  return [s, cam]
}

/* ---------- 4. Vaayu: the drone, over the air it measured ---------- */
/* The same drone as src/projects/vaayu/Quad.jsx, caught in mid-flight. */
function quad(s, at, turn) {
  const q = new T.Group()
  q.position.set(...at)
  q.rotation.set(...turn)
  q.scale.setScalar(1.15)
  s.add(q)
  const [black, dark, bright] = [mat('#2b2827', 0.4, 0.3, { clearcoat: 0.6 }), mat('#4a4441', 0.35, 0.4), mat('#e3172a', 0.4, 0, { clearcoat: 0.6 })]
  add(q, box(0.62, 0.22, 0.9, 0.1), black)
  add(q, box(0.42, 0.12, 0.54, 0.05), mat(PAPER, 0.4, 0, { clearcoat: 0.6 }), [0, 0.15, -0.02])
  add(q, cyl(0.14, 0.18, 0.17), mat(PAPER, 0.4), [0, -0.19, 0.1])
  add(q, cyl(0.1, 0.1, 0.04), new T.MeshBasicMaterial({ color: new T.Color(4, 0.2, 0.25), toneMapped: false }), [0, -0.29, 0.1])
  ;[[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([x, z], i) => {
    const arm = new T.Group()
    arm.rotation.y = Math.atan2(x, z)
    q.add(arm)
    add(arm, cyl(0.05, 0.05, 0.8), dark, [0, 0.02, 0.66], [Math.PI / 2, 0, 0])
    add(arm, box(0.18, 0.14, 0.16, 0.03), bright, [0, 0.02, 0.36])
    add(arm, cyl(0.1, 0.12, 0.22), bright, [0, 0.07, 1.05])
    add(arm, cyl(0.024, 0.024, 0.44), dark, [0, -0.2, 0.52], [0.28, 0, 0])
    const blur = add(arm, new T.CircleGeometry(0.54, 64), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.13, side: 2, depthWrite: false }), [0, 0.2, 1.05], [-Math.PI / 2, 0, 0])
    blur.castShadow = false
    add(arm, box(1.06, 0.014, 0.075, 0.007), mat(PAPER, 0.4), [0, 0.205, 1.05], [0, 0.5 + i * 0.8, 0]).castShadow = false
  })
}
function air() {
  const { s, cam } = stage(COAL, { eye: [-4.4, 6.5, 11.2], at: [0.35, 1.95, 0], fov: 27, key: 420, side: -6, floor: true, fill: 0.7 })
  add(s, new T.PlaneGeometry(400, 400), mat('#1d1917', 0.6), [0, -0.01, 0], [-Math.PI / 2, 0, 0])
  const n = [58, 44]
  const m = new T.InstancedMesh(new T.SphereGeometry(1, 28, 20), mat('#fff', 0.35, 0, { clearcoat: 0.5 }), n[0] * n[1])
  m.castShadow = m.receiveShadow = true
  const o = new T.Object3D()
  const c = new T.Color()
  const [low, high] = [new T.Color('#f6f2ec'), new T.Color(RED)]
  let i = 0
  for (let a = 0; a < n[0]; a++) for (let b = 0; b < n[1]; b++) {
    const x = (a - n[0] / 2) * 0.17
    const z = (b - n[1] / 2) * 0.17
    const v = Math.min(1, 1.05 * Math.exp(-((x - 0.9) ** 2 + (z + 0.3) ** 2) / 1.5) + 0.62 * Math.exp(-((x + 2.1) ** 2 + (z - 1.2) ** 2) / 1.1) + 0.3 * Math.exp(-((x - 3.2) ** 2 + (z - 1.9) ** 2) / 1.3))
    const r = 0.028 + v * 0.052
    o.position.set(x, r + v * v * 1.9, z)
    o.scale.setScalar(r)
    o.updateMatrix()
    m.setMatrixAt(i, o.matrix)
    m.setColorAt(i++, c.lerpColors(low, high, Math.min(1, v * 1.5)))
  }
  s.add(m)
  const top = [0.9, 3.6, -0.3]
  quad(s, top, [0.1, 0.62, -0.08])
  const reach = 1.75
  const fade = picture(4, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#fff')
    g.addColorStop(1, '#000')
    x.fillStyle = g
    x.fillRect(0, 0, w, h)
  })
  const beam = add(s, new T.ConeGeometry(0.8, reach, 72, 1, true), new T.MeshBasicMaterial({ color: '#ff2a3c', alphaMap: fade, transparent: true, opacity: 0.42, side: 2, depthWrite: false, blending: T.AdditiveBlending }), [top[0], top[1] - 0.3 - reach / 2, top[2]])
  beam.castShadow = beam.receiveShadow = false
  return [s, cam]
}

/* ---------- 5. Gas alert: the detector and the text it sends ---------- */
function gas() {
  const { s, cam } = stage(COAL, { eye: [1.6, 3.6, 10.6], at: [-0.1, 1.75, 0], fov: 27, key: 330, side: -4.5, fill: 0.6 })
  add(s, new T.PlaneGeometry(80, 80), mat('#1d1917', 0.55), [0, -0.01, 0], [-Math.PI / 2, 0, 0])
  const phone = new T.Group()
  phone.position.set(1.05, 1.92, 0)
  phone.rotation.set(-0.14, -0.3, 0.05)
  s.add(phone)
  add(phone, box(1.86, 3.8, 0.17, 0.082), mat('#2b2725', 0.25, 0.9))
  const face = picture(1000, 2100, (x, w, h) => {
    x.beginPath()
    x.roundRect(0, 0, w, h, 96)
    x.clip()
    x.fillStyle = RED
    x.fillRect(0, 0, w, h)
    x.fillStyle = '#fff'
    x.textAlign = 'center'
    x.font = display(330, 800)
    x.fillText('GAS', w / 2, 560)
    x.fillText('LEAK', w / 2, 850)
    x.textAlign = 'left'
    x.beginPath()
    x.roundRect(60, 1130, w - 120, 400, 60)
    x.fill()
    x.fillStyle = '#151211'
    x.font = text(58, 700)
    x.fillText('Text from the detector', 120, 1235)
    x.font = text(54, 450)
    x.fillText('Gas is rising in the kitchen.', 120, 1335)
    x.fillText('Open a window and stay out.', 120, 1412)
  })
  add(phone, new T.PlaneGeometry(1.7, 3.57), new T.MeshBasicMaterial({ map: face, transparent: true, toneMapped: false }), [0, 0, 0.0865]).castShadow = false
  const unit = new T.Group()
  unit.position.set(-1.55, 0.86, 0.5)
  unit.rotation.set(-0.08, 0.42, 0)
  s.add(unit)
  add(unit, box(1.7, 1.7, 0.56, 0.2), mat('#ece8e2', 0.38, 0, { clearcoat: 0.6 }))
  add(unit, cyl(0.52, 0.52, 0.06), mat('#d8d1c8', 0.5), [0, 0.1, 0.28], [Math.PI / 2, 0, 0])
  for (let r = 0; r < 4; r++) for (let i = 0; i < (r ? r * 7 : 1); i++) {
    const a = (i / (r * 7 || 1)) * Math.PI * 2
    add(unit, cyl(0.032, 0.032, 0.02), mat('#151211', 0.7), [Math.cos(a) * r * 0.13, 0.1 + Math.sin(a) * r * 0.13, 0.312], [Math.PI / 2, 0, 0])
  }
  add(unit, new T.SphereGeometry(0.055, 30, 20), new T.MeshBasicMaterial({ color: new T.Color(4, 0.2, 0.25), toneMapped: false }), [0.6, -0.62, 0.27])
  const l = new T.PointLight('#ff2030', 1.6, 2)
  l.position.set(-1.1, 0.4, 1.2)
  s.add(l)
  return [s, cam]
}

await Promise.all([document.fonts.load(display(100, 900)), document.fonts.load(display(100, 800)), document.fonts.load(text(40)), document.fonts.load(text(40, 700))])
for (const [name, make] of Object.entries({ gcs, recorder, sensors, air, gas })) {
  const [scene, cam] = make()
  gl.render(scene, cam)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  c.id = name
  c.getContext('2d').drawImage(gl.domElement, 0, 0, W, H)
  document.body.append(c)
}
window.ready = true
