import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, CatmullRomCurve3, MathUtils, Shape, TubeGeometry, Vector3 } from 'three'
import { prefersReducedMotion } from '../../lib/store.js'
import { HILL, LAND, PAD, ROUTE, SAFE, SAMPLES, STOPS, along, ground } from './route.js'

/* The Skynet tour: one small world, shown five ways. Every step only sets targets;
   `world` eases towards them, so going back or skipping ahead always looks smooth. */
const { damp, smoothstep, clamp, lerp } = MathUtils
const attribute = (list, size) => new BufferAttribute(new Float32Array(list), size)

const RED = 'vec3(0.95, 0.09, 0.17)'
const WHITE = 'vec3(0.96, 0.93, 0.89)'

function makeLand() {
  const pos = []
  for (let i = 0; i < 210; i++) for (let j = 0; j < 144; j++) {
    const x = (i / 209 - 0.5) * LAND.width
    const z = (j / 143 - 0.5) * LAND.depth
    pos.push(x, ground(x, z), z)
  }
  return new BufferGeometry().setAttribute('position', attribute(pos, 3))
}
function makeLine() {
  const pick = (heights) => {
    const pts = []
    for (let i = 0; i <= SAMPLES; i += 2) pts.push(new Vector3(ROUTE.xs[i], heights[i], ROUTE.zs[i]))
    return new TubeGeometry(new CatmullRomCurve3(pts), 300, 0.035, 8)
  }
  const g = pick(ROUTE.low)
  return g.setAttribute('high', pick(ROUTE.high).attributes.position)
}
/* Plumb lines from the route down to the ground. They show how much room there is. */
function makeDrops() {
  const pos = []
  const info = []
  for (let i = 0; i <= SAMPLES; i += 2) for (const top of [0, 1]) {
    pos.push(ROUTE.xs[i], ROUTE.land[i], ROUTE.zs[i])
    info.push(i / SAMPLES, top ? ROUTE.low[i] : ROUTE.land[i], top ? ROUTE.high[i] : ROUTE.land[i], ROUTE.low[i] - ROUTE.land[i] < SAFE ? 1 : 0)
  }
  return new BufferGeometry().setAttribute('position', attribute(pos, 3)).setAttribute('info', attribute(info, 4))
}
function arrow() {
  const s = new Shape()
  s.moveTo(0, 0.42)
  s.lineTo(0.3, -0.3)
  s.lineTo(0, -0.14)
  s.lineTo(-0.3, -0.3)
  return s
}

function World({ step, height }) {
  const land = useRef()
  const line = useRef()
  const drops = useRef()
  const stops = useRef([])
  const craft = useRef()
  const ring = useRef()
  const geo = useMemo(() => ({ land: makeLand(), line: makeLine(), drops: makeDrops(), arrow: arrow() }), [])
  const still = prefersReducedMotion()
  const w = useRef({ step: -1, time: 0, draw: 0, scan: 0, lift: 0, fly: 0, down: 0, eye: new Vector3(0, 13, 6), look: new Vector3(), p: new Vector3(), q: new Vector3(), aim: new Vector3(), to: new Vector3() })
  const u = useMemo(() => ({ uDraw: { value: 0 }, uScan: { value: 0 }, uLift: { value: 0 }, uFade: { value: 1 }, uPad: { value: 0 }, uBlow: { value: 0 }, uTime: { value: 0 }, uSize: { value: 1 } }), [])

  useFrame(({ camera, size, gl }, frame) => {
    const dt = Math.min(frame, 0.05)
    const s = w.current
    if (s.step !== step) {
      s.step = step
      s.time = still ? 60 : 0
      if (step === 1) s.draw = 0
      if (step === 2) s.scan = s.lift = 0
      if (step === 3) s.fly = still ? 0.55 : 0
    }
    s.time += dt
    const t = s.time
    const ease = still ? 99 : 4

    s.draw = step <= 1 ? smoothstep(t, 0.5, 3.6) : damp(s.draw, 1, ease, dt)
    s.scan = step < 2 ? damp(s.scan, 0, ease, dt) : step === 2 ? smoothstep(t, 0.7, 2.7) : 1
    s.lift = step < 2 ? damp(s.lift, 0, ease, dt) : step === 2 ? smoothstep(t, 3.4, 4.8) : damp(s.lift, 1, ease, dt)
    if (step === 3 && !still) s.fly = Math.min(0.93, s.fly + dt / 15)
    else if (step > 3) s.fly = damp(s.fly, 1, still ? 99 : 1.6, dt)
    s.down = step >= 4 ? smoothstep(t, 2.6, 6) : damp(s.down, 0, ease, dt)

    u.uDraw.value = s.draw
    u.uScan.value = s.scan
    u.uLift.value = s.lift
    u.uFade.value = damp(u.uFade.value, step === 2 ? 1 : step === 5 ? 0.5 : 0, 3, dt)
    u.uPad.value = damp(u.uPad.value, step === 4 ? 1 : 0, 3, dt)
    u.uBlow.value = s.down * (1 - smoothstep(t, 6, 7.4)) * (step === 4 ? 1 : 0)
    u.uTime.value += dt
    u.uSize.value = size.height * gl.getPixelRatio()

    stops.current.forEach((m, i) => {
      along(ROUTE.at[i], s.lift, m.position)
      m.scale.setScalar(damp(m.scale.x, s.draw >= ROUTE.at[i] - 0.004 && s.draw > 0.001 ? 1 : 0.001, 11, dt))
    })

    /* the aircraft, as the marker a pilot sees on the map */
    along(s.fly, s.lift, s.p)
    along(Math.min(1, s.fly + 0.012), s.lift, s.q)
    if (s.fly > 0.985) along(0.985, s.lift, s.aim).sub(s.q).negate()
    else s.aim.copy(s.q).sub(s.p)
    const heading = Math.atan2(-s.aim.x, -s.aim.z)
    const floor = ground(s.p.x, s.p.z)
    s.p.y = lerp(s.p.y, floor + 0.06, s.down)
    craft.current.position.copy(s.p)
    const turn = MathUtils.euclideanModulo(heading - craft.current.rotation.y + Math.PI, Math.PI * 2) - Math.PI
    craft.current.rotation.y += turn * (1 - Math.exp(-dt * 6))
    craft.current.rotation.z = damp(craft.current.rotation.z, clamp(turn * 1.6, -0.7, 0.7), 5, dt)
    craft.current.scale.setScalar(damp(craft.current.scale.x, step >= 3 ? 0.62 : 0.001, 6, dt))
    ring.current.scale.setScalar(0.55 + ((t * 0.5) % 1) * 0.9)
    ring.current.material.opacity = u.uPad.value * (1 - ((t * 0.5) % 1)) * 0.9
    if (height.current) height.current.textContent = `${Math.max(0, Math.round((s.p.y - floor - 0.06) * 50))} m`

    /* where to stand for each step. A tall window sees less from side to side, so step back. */
    const tall = size.width < size.height
    const back = s.aim.normalize()
    if (step === 2) s.to.set(HILL[0] - 3.8, 3.5, HILL[1] + 6.6)
    else if (step === 3) s.to.copy(s.p).addScaledVector(back, -3.3).setY(s.p.y + 1.35)
    else if (step === 4) s.to.set(PAD[0] + 2.6 * Math.cos(t * 0.09 + 1), 2.1, PAD[1] + 3.9)
    else if (step === 5) s.to.set(-5, 6.6, 11.5).multiplyScalar(tall ? 1.6 : 1)
    else s.to.set(0, tall ? 27 : 15.5, tall ? 5.5 : 3.6)
    s.eye.lerp(s.to, 1 - Math.exp(-dt * (still ? 99 : step === 3 ? 2.6 : 1.9)))
    if (step === 2) s.to.set(HILL[0] - 0.3, 2.35, HILL[1])
    else if (step === 3) s.to.copy(s.p).addScaledVector(back, 1.6).setY(s.p.y + 0.4)
    else if (step === 4) s.to.set(PAD[0], lerp(1.1, 0.4, s.down), PAD[1])
    else if (step === 5) s.to.set(0, 2, 0)
    else s.to.set(0, 0, -1.5)
    s.look.lerp(s.to, 1 - Math.exp(-dt * (still ? 99 : 3)))
    camera.position.copy(s.eye)
    camera.lookAt(s.look)
    /* leave room for the words: they sit bottom left, or at the bottom of a phone */
    camera.fov = tall ? 52 : 38
    camera.setViewOffset(size.width, size.height, tall ? 0 : -size.width * 0.1, size.height * (tall ? 0.2 : 0.12), size.width, size.height)
    camera.updateProjectionMatrix()
  })

  const lifted = 'attribute vec3 high; uniform float uLift;'
  return (
    <>
      <points ref={land} geometry={geo.land} frustumCulled={false}>
        <shaderMaterial transparent depthWrite={false} args={[{
          uniforms: { ...u, uPadAt: { value: new Vector3(PAD[0], 0, PAD[1]) }, uHill: { value: new Vector3(HILL[0], 0, HILL[1]) } },
          vertexShader: /* glsl */ `
            uniform float uSize, uTime, uScan, uLift, uFade, uPad, uBlow; uniform vec3 uPadAt, uHill; varying vec3 vC; varying float vA;
            void main(){
              vec3 p = position;
              /* air from the propellers pushes the ground points outwards */
              vec2 away = p.xz - uPadAt.xz; float d = length(away);
              float gust = uBlow * exp(-d * 0.9) * (0.6 + 0.4 * sin(d * 9.0 - uTime * 16.0));
              p.xz += normalize(away + 0.0001) * gust * 0.55; p.y += gust * 0.16;
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              float high = smoothstep(0.1, 2.3, p.y);
              float danger = uFade * uScan * (1.0 - uLift) * smoothstep(1.25, 0.2, distance(p.xz, uHill.xz));
              float wave = uFade * (1.0 - smoothstep(0.0, 0.45, abs(p.x - mix(-7.0, 7.0, uScan)))) * step(uScan, 0.995);
              float pad = uPad * (1.0 - smoothstep(0.55, 0.75, d));
              vC = mix(mix(vec3(0.42, 0.36, 0.33), ${WHITE}, high), ${RED}, clamp(danger + pad + wave * 0.8, 0.0, 1.0));
              float edge = smoothstep(9.5, 6.0, abs(p.x)) * smoothstep(6.5, 3.8, abs(p.z));
              vA = edge * (0.34 + high * 0.66 + danger + pad + wave);
              gl_PointSize = clamp(uSize * (0.034 + 0.018 * (danger + wave)) / -mv.z, 1.0, 14.0);
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vC, vA * smoothstep(0.5, 0.3, d)); }`,
        }]} />
      </points>
      <mesh ref={line} geometry={geo.line} frustumCulled={false}>
        <shaderMaterial args={[{
          uniforms: u,
          vertexShader: `${lifted} varying float vT; void main(){ vT = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(mix(position, high, uLift), 1.0); }`,
          fragmentShader: `uniform float uDraw; varying float vT; void main(){ if (vT > uDraw) discard; gl_FragColor = vec4(${RED}, 1.0); }`,
        }]} />
      </mesh>
      <lineSegments ref={drops} geometry={geo.drops} frustumCulled={false}>
        <shaderMaterial transparent depthWrite={false} blending={AdditiveBlending} args={[{
          uniforms: u,
          vertexShader: /* glsl */ `
            attribute vec4 info; uniform float uLift, uScan, uFade; varying vec3 vC; varying float vA;
            void main(){
              float bad = info.w * (1.0 - uLift);
              vC = mix(${WHITE}, ${RED}, bad);
              vA = uFade * step(info.x, uScan) * mix(0.3, 1.0, bad);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, mix(info.y, info.z, uLift), position.z, 1.0);
            }`,
          fragmentShader: `varying vec3 vC; varying float vA; void main(){ gl_FragColor = vec4(vC, vA); }`,
        }]} />
      </lineSegments>
      {STOPS.map((_, i) => (
        <mesh key={i} ref={(m) => { if (m) stops.current[i] = m }} scale={0.001}>
          <sphereGeometry args={[0.13, 24, 16]} />
          <meshBasicMaterial color="#fff6ef" />
        </mesh>
      ))}
      <group ref={craft} scale={0.001}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <extrudeGeometry args={[geo.arrow, { depth: 0.07, bevelEnabled: false }]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
      <mesh ref={ring} position={[PAD[0], 0.05, PAD[1]]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.96, 1, 80]} />
        <meshBasicMaterial color="#ff2a3c" transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  )
}

export default function Flight({ step }) {
  const height = useRef()
  const flying = step === 3 || step === 4
  return (
    <>
      <Canvas flat dpr={[1, 1.75]} frameloop={step ? 'always' : 'never'} camera={{ fov: 38, near: 0.1, far: 60, position: [0, 13, 6] }}>
        <World step={step} height={height} />
      </Canvas>
      <div aria-hidden={!flying} className={`page pointer-events-none absolute right-0 top-24 text-right transition-opacity duration-500 ${flying ? '' : 'opacity-0'}`}>
        <p className="text-soft">Height above ground</p>
        <p ref={height} className="display text-[clamp(3rem,6vw,6rem)] tabular-nums">0 m</p>
      </div>
    </>
  )
}
