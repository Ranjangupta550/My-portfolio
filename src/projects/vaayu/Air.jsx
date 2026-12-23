import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, MathUtils, TubeGeometry, Vector3 } from 'three'
import { prefersReducedMotion } from '../../lib/store.js'
import { DEEP, GCS, HEIGHT, WIDE, dirt, route, seenAt, telemetryAt } from './air.js'
import Quad from './Quad.jsx'

/* Vaayu's tour. The drone flies its route, scans air quality, streams readings back to
   the ground control station (GCS), and builds the 3D pollution map. */
const { damp, clamp, smoothstep, lerp } = MathUtils
const OVER = [2.6, 3.4, -0.9] // above the big peak in air.js
const GCS_POS = new Vector3(GCS[0], GCS[1], GCS[2])
const PACKETS = 8

function makeField() {
  const [pos, info] = [[], []]
  for (let i = 0; i < 112; i++) for (let j = 0; j < 68; j++) {
    const x = (i / 111 - 0.5) * WIDE
    const z = (j / 67 - 0.5) * DEEP
    pos.push(x, 0, z)
    info.push(dirt(x, z), seenAt(x, z))
  }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)).setAttribute('info', new BufferAttribute(new Float32Array(info), 2))
}
function makePath() {
  const pts = Array.from({ length: 201 }, (_, i) => { const p = route(i / 200); return new Vector3(p.x, HEIGHT, p.z) })
  return new TubeGeometry(new CatmullRomCurve3(pts), 500, 0.016, 6)
}

function World({ step, aqiRef, pktsRef }) {
  const craft = useRef()
  const beam = useRef()
  const link = useRef()
  const gcsRing = useRef()
  const packets = useRef([])
  const geo = useMemo(() => ({ field: makeField(), path: makePath() }), [])
  const still = prefersReducedMotion()
  const s = useRef({ step: -1, time: 0, fly: 0, wait: 0, eye: new Vector3(-9, 5, 4.6), look: new Vector3(-5.5, 2, -2.4), to: new Vector3(), linkPos: new Vector3() })
  const u = useMemo(() => ({ uFly: { value: 0 }, uSize: { value: 1 }, uTime: { value: 0 }, uAt: { value: new Vector3() }, uLine: { value: 1 } }), [])

  useFrame(({ camera, size, gl }, frame) => {
    const dt = Math.min(frame, 0.05)
    const m = s.current
    if (m.step !== step) {
      m.step = step
      m.time = 0
      if (step === 1) m.fly = still ? 0.45 : 0.02
      if (step === 2) m.fly = still ? 0.72 : Math.max(m.fly, 0.28)
    }
    m.time += dt
    if (step === 1 && !still) m.fly = Math.min(1, m.fly + dt / 24)
    if (step === 2 && !still) m.fly = Math.min(1, m.fly + dt / 16)
    if (step >= 3) m.fly = still ? 1 : Math.min(1, m.fly + dt / 2.2)

    const p = route(m.fly)
    const bob = still ? 0 : Math.sin(m.time * 2.1) * 0.04
    m.wait = damp(m.wait, step >= 3 && m.fly === 1 ? 1 : 0, still ? 99 : 1.6, dt)
    const over = smoothstep(m.wait, 0, 1)
    craft.current.position.set(lerp(p.x, OVER[0], over), lerp(HEIGHT, OVER[1], over) + bob, lerp(p.z, OVER[2], over))
    const turn = MathUtils.euclideanModulo((over > 0.01 ? -0.7 : Math.atan2(p.dx, p.dz)) - craft.current.rotation.y + Math.PI, Math.PI * 2) - Math.PI
    craft.current.rotation.y += turn * (still ? 1 : 1 - Math.exp(-dt * 7))
    craft.current.rotation.z = damp(craft.current.rotation.z, clamp(-turn * 0.9, -0.4, 0.4), 5, dt)
    craft.current.rotation.x = 0.1
    beam.current.position.set(p.x, HEIGHT / 2 - 0.1, p.z)
    beam.current.material.opacity = damp(beam.current.material.opacity, m.fly < 1 ? 0.13 : 0, 4, dt)

    /* Live telemetry uplink from the flying drone down to the GCS station. */
    const streaming = step === 1 || step === 2
    const activeLink = streaming && m.fly < 0.995
    if (link.current) {
      const from = craft.current.position
      const dist = from.distanceTo(GCS_POS)
      link.current.position.copy(from).lerp(GCS_POS, 0.5)
      link.current.lookAt(GCS_POS)
      link.current.scale.set(1, 1, dist)
      link.current.material.opacity = damp(link.current.material.opacity, activeLink ? (step === 2 ? 0.6 : 0.25) : 0, 5, dt)
    }
    packets.current.forEach((dot, i) => {
      if (!dot) return
      const phase = ((m.time * 0.7 + i / PACKETS) % 1)
      dot.position.copy(craft.current.position).lerp(GCS_POS, phase)
      dot.position.y += Math.sin(phase * Math.PI) * 0.45
      const show = activeLink ? Math.sin(phase * Math.PI) * (step === 2 ? 1.15 : 0.7) : 0.001
      dot.scale.setScalar(Math.max(0.001, show))
    })
    if (gcsRing.current) {
      const ringPhase = (m.time * 0.65) % 1
      gcsRing.current.scale.setScalar(0.55 + ringPhase * 1.1)
      gcsRing.current.material.opacity = activeLink ? (1 - ringPhase) * 0.65 : 0
    }

    const tel = telemetryAt(m.fly)
    if (aqiRef.current) aqiRef.current.textContent = `${tel.aqi} AQI`
    if (pktsRef.current) pktsRef.current.textContent = `${tel.packets}`

    u.uFly.value = m.fly
    u.uLine.value = damp(u.uLine.value, step >= 3 ? 0 : 1, still ? 99 : 1.8, dt)
    u.uAt.value.copy(craft.current.position)
    u.uTime.value += dt
    u.uSize.value = size.height * gl.getPixelRatio()

    const tall = size.width < size.height
    if (step <= 1) m.to.set(p.x * 0.8 - 1.8, 4.9, p.z * 0.5 + (tall ? 8 : 6.6))
    else if (step === 2) m.to.set(-10.4, tall ? 7.8 : 6.2, tall ? 11.4 : 9.4)
    else {
      /* on a phone it looks along the map, so both dirty places fit */
      const a = (tall ? 1.05 : -0.3) + Math.sin(m.time * 0.16) * 0.16
      const far = tall ? 14.5 : 11.6
      m.to.set(Math.sin(a) * far, tall ? 7.6 : 6.6, Math.cos(a) * far)
    }
    m.eye.lerp(m.to, 1 - Math.exp(-dt * (still ? 99 : 1.7)))
    if (step <= 1) m.to.set(p.x * 0.92, 2.2, p.z * 0.7)
    else if (step === 2) m.to.set((p.x + GCS[0]) * 0.48, 0.9, (p.z + GCS[2]) * 0.48)
    else m.to.set(0, 1.85, 0)
    m.look.lerp(m.to, 1 - Math.exp(-dt * (still ? 99 : 2.4)))
    camera.position.copy(m.eye)
    camera.lookAt(m.look)
    camera.fov = tall ? 54 : 40
    camera.setViewOffset(size.width, size.height, tall ? 0 : -size.width * 0.14, size.height * (tall ? 0.22 : 0.15), size.width, size.height)
    camera.updateProjectionMatrix()
  })
  return (
    <>
      <hemisphereLight args={['#fff3ea', '#2a1512', 1.6]} />
      <directionalLight position={[-4, 8, 5]} intensity={2.6} />
      <points geometry={geo.field} frustumCulled={false}>
        <shaderMaterial transparent depthWrite={false} args={[{
          uniforms: u,
          vertexShader: /* glsl */ `
            attribute vec2 info; uniform float uFly, uSize; uniform vec3 uAt; varying vec3 vC; varying float vA;
            void main(){
              float done = smoothstep(info.y - 0.004, info.y + 0.022, uFly);
              vec3 p = position; p.y = info.x * 2.15 * done;
              float bad = smoothstep(0.14, 0.62, info.x) * done;
              float under = (1.0 - smoothstep(0.55, 0.8, distance(p.xz, uAt.xz))) * step(uFly, 0.999);
              vC = mix(mix(vec3(0.44, 0.38, 0.35), vec3(0.96, 0.93, 0.89), done), vec3(0.95, 0.09, 0.17), max(bad, under));
              vA = mix(0.34, 0.82, done) + 0.2 * max(bad, under);
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              gl_PointSize = clamp(uSize * (0.052 + 0.05 * bad + 0.02 * under) / -mv.z, 1.5, 22.0);
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vC, vA * smoothstep(0.5, 0.36, d)); }`,
        }]} />
      </points>
      <mesh geometry={geo.path} frustumCulled={false}>
        <shaderMaterial transparent args={[{
          uniforms: u,
          vertexShader: `varying float vT; void main(){ vT = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
          fragmentShader: `uniform float uFly, uLine; varying float vT; void main(){ if (vT > uFly) discard; gl_FragColor = vec4(0.95, 0.09, 0.17, 0.85 * uLine); }`,
        }]} />
      </mesh>
      <mesh ref={beam}>
        <coneGeometry args={[0.72, HEIGHT - 0.2, 48, 1, true]} />
        <meshBasicMaterial color="#ff2a3c" transparent opacity={0.13} depthWrite={false} side={DoubleSide} blending={AdditiveBlending} />
      </mesh>
      {/* Ground Control Station beacon & live telemetry beam */}
      <group position={[GCS[0], 0, GCS[2]]}>
        <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.24, 0.34, 0.32, 24]} /><meshStandardMaterial color="#f6f1eb" roughness={0.45} /></mesh>
        <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.03, 0.04, 0.34, 12]} /><meshStandardMaterial color="#e3172a" /></mesh>
        <mesh position={[0, 0.6, 0]}><sphereGeometry args={[0.08, 16, 12]} /><meshBasicMaterial color="#ff2a3c" /></mesh>
        <mesh ref={gcsRing} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.62, 0.68, 48]} />
          <meshBasicMaterial color="#ff2a3c" transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
      <mesh ref={link}>
        <boxGeometry args={[0.02, 0.02, 1]} />
        <meshBasicMaterial color="#ff2a3c" transparent opacity={0} depthWrite={false} />
      </mesh>
      {Array.from({ length: PACKETS }, (_, i) => (
        <mesh key={i} ref={(m) => { if (m) packets.current[i] = m }} scale={0.001}>
          <sphereGeometry args={[0.085, 12, 10]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      <group ref={craft} scale={0.82}><Quad /></group>
    </>
  )
}

export default function Air({ step }) {
  const aqiRef = useRef()
  const pktsRef = useRef()
  const showHud = step >= 1 && step <= 3
  return (
    <>
      <Canvas flat dpr={[1, 1.75]} frameloop={step >= 1 && step <= 3 ? 'always' : 'never'} camera={{ fov: 40, near: 0.1, far: 60, position: [-9, 5, 6] }}>
        <World step={step} aqiRef={aqiRef} pktsRef={pktsRef} />
      </Canvas>
      <div aria-hidden={!showHud} className={`page pointer-events-none absolute right-0 top-24 transition-opacity duration-500 ${showHud ? '' : 'opacity-0'}`}>
        <div className="flex gap-6 rounded-2xl border border-white/10 bg-page/75 px-4 py-2.5 text-right backdrop-blur-sm max-[520px]:gap-4 max-[520px]:px-3 max-[520px]:py-2">
          <div>
            <p className="text-soft max-[520px]:text-xs">Air reading</p>
            <p ref={aqiRef} className="display text-[clamp(1.8rem,3.6vw,3.2rem)] tabular-nums">62 AQI</p>
          </div>
          <div>
            <p className="text-soft max-[520px]:text-xs">Sent to GCS</p>
            <p ref={pktsRef} className="display text-[clamp(1.8rem,3.6vw,3.2rem)] tabular-nums text-red">1</p>
          </div>
        </div>
      </div>
    </>
  )
}
