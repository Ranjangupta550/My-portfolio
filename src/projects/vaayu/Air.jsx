import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdditiveBlending, BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, MathUtils, TubeGeometry, Vector3 } from 'three'
import { prefersReducedMotion } from '../../lib/store.js'
import { DEEP, HEIGHT, WIDE, dirt, route, seenAt } from './air.js'
import Quad from './Quad.jsx'

/* Vaayu's tour. The drone flies its route, and the ground below rises and reddens where
   it has measured dirty air. Then the camera pulls back to show the finished map, and the
   drone waits over the dirtiest place. */
const { damp, clamp, smoothstep, lerp } = MathUtils
const OVER = [2.6, 3.4, -0.9] // above the big peak in air.js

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

function World({ step }) {
  const craft = useRef()
  const beam = useRef()
  const geo = useMemo(() => ({ field: makeField(), path: makePath() }), [])
  const still = prefersReducedMotion()
  const s = useRef({ step: -1, time: 0, fly: 0, wait: 0, eye: new Vector3(-9, 5, 4.6), look: new Vector3(-5.5, 2, -2.4), to: new Vector3() })
  const u = useMemo(() => ({ uFly: { value: 0 }, uSize: { value: 1 }, uTime: { value: 0 }, uAt: { value: new Vector3() }, uLine: { value: 1 } }), [])

  useFrame(({ camera, size, gl }, frame) => {
    const dt = Math.min(frame, 0.05)
    const m = s.current
    if (m.step !== step) {
      m.step = step
      m.time = 0
      if (step === 1) m.fly = still ? 0.62 : 0.02
    }
    m.time += dt
    if (step === 1 && !still) m.fly = Math.min(1, m.fly + dt / 26)
    if (step >= 2) m.fly = still ? 1 : Math.min(1, m.fly + dt / 2.6)
    const p = route(m.fly)
    const bob = still ? 0 : Math.sin(m.time * 2.1) * 0.04
    m.wait = damp(m.wait, step >= 2 && m.fly === 1 ? 1 : 0, still ? 99 : 1.6, dt)
    const over = smoothstep(m.wait, 0, 1)
    craft.current.position.set(lerp(p.x, OVER[0], over), lerp(HEIGHT, OVER[1], over) + bob, lerp(p.z, OVER[2], over))
    const turn = MathUtils.euclideanModulo((over > 0.01 ? -0.7 : Math.atan2(p.dx, p.dz)) - craft.current.rotation.y + Math.PI, Math.PI * 2) - Math.PI
    craft.current.rotation.y += turn * (still ? 1 : 1 - Math.exp(-dt * 7))
    craft.current.rotation.z = damp(craft.current.rotation.z, clamp(-turn * 0.9, -0.4, 0.4), 5, dt)
    craft.current.rotation.x = 0.1
    beam.current.position.set(p.x, HEIGHT / 2 - 0.1, p.z)
    beam.current.material.opacity = damp(beam.current.material.opacity, m.fly < 1 ? 0.13 : 0, 4, dt)
    u.uFly.value = m.fly
    u.uLine.value = damp(u.uLine.value, step >= 2 ? 0 : 1, still ? 99 : 1.8, dt)
    u.uAt.value.copy(craft.current.position)
    u.uTime.value += dt
    u.uSize.value = size.height * gl.getPixelRatio()

    const tall = size.width < size.height
    if (step <= 1) m.to.set(p.x * 0.8 - 1.8, 4.9, p.z * 0.5 + (tall ? 8 : 6.6))
    else {
      /* on a phone it looks along the map, so both dirty places fit */
      const a = (tall ? 1.05 : -0.3) + Math.sin(m.time * 0.16) * 0.16
      const far = tall ? 14.5 : 11.6
      m.to.set(Math.sin(a) * far, tall ? 7.6 : 6.6, Math.cos(a) * far)
    }
    m.eye.lerp(m.to, 1 - Math.exp(-dt * (still ? 99 : 1.7)))
    if (step <= 1) m.to.set(p.x * 0.92, 2.2, p.z * 0.7)
    else m.to.set(0, 1.85, 0)
    m.look.lerp(m.to, 1 - Math.exp(-dt * (still ? 99 : 2.4)))
    camera.position.copy(m.eye)
    camera.lookAt(m.look)
    camera.fov = tall ? 54 : 40
    camera.setViewOffset(size.width, size.height, tall ? 0 : -size.width * 0.12, size.height * (tall ? 0.18 : 0.1), size.width, size.height)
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
      <group ref={craft} scale={0.82}><Quad /></group>
    </>
  )
}

export default function Air({ step }) {
  return (
    <Canvas flat dpr={[1, 1.75]} frameloop={step === 1 || step === 2 ? 'always' : 'never'} camera={{ fov: 40, near: 0.1, far: 60, position: [-9, 5, 6] }}>
      <World step={step} />
    </Canvas>
  )
}
