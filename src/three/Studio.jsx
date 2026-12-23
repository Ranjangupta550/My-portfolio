import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { NeutralToneMapping, AdditiveBlending, BufferAttribute, CanvasTexture, BufferGeometry, MathUtils, Quaternion, Vector3 } from 'three'
import { pointer, prefersReducedMotion } from '../lib/store.js'
import { opened } from '../lib/start.js'
import { subscribe, tourState } from '../guide/autopilot.js'
import { FLIGHT, guideAt } from '../guide/handoff.js'
import { Aircraft } from './Aircraft.jsx'
import Room from './Room.jsx'
import light from './light/studio.bin?url'

const { smoothstep: smooth, lerp, damp } = MathUtils

/* Seconds since the scene became visible, shared by the lights and the drone. */
const show = { time: 0, wash: 0, landed: false, floorFade: 1, bright: 0 }
/* It leaves when the tour starts, or when you scroll on by yourself, and comes back when
   you return to the top. */
const leaving = () => !prefersReducedMotion() && (tourState().touring || tourState().launching || window.scrollY > window.innerHeight * 0.15)
const AWAY = 11 // how far off it is when it hands over to the guide
const ray = new Vector3()

/* ---------- The drone's entrance and landing ---------- */
const UP = new Vector3(0, 1, 0)
const GUIDE_VIEW = 2 * Math.tan((13 * Math.PI) / 180) * Math.hypot(1.5, 7.4) // how much of the world the guide's own camera sees, top to bottom
const G = 9.8

function Display({ yaw, primed, onPass, onLand }) {
  const body = useRef()
  const lift = useRef(0)
  const push = useRef(0)
  const s = useRef(null)
  const mirror = useRef()
  const tmp = useMemo(() => ({ acc: new Vector3(), up: new Vector3(), aim: new Vector3(), goal: new Vector3(), tilt: new Quaternion(), turn: new Quaternion() }), [])
  const still = prefersReducedMotion()

  s.current ??= still
    ? { pos: new Vector3(0, 0, 0), start: new Vector3(), vel: new Vector3(), heading: 0, landed: true, back: 0, left: 0, launch: false }
    : { pos: new Vector3(-0.9, 3.1, 13), start: new Vector3(), vel: new Vector3(0, 0, -13), heading: Math.PI, landed: false, back: 1.7, left: 0, launch: false }

  useFrame(({ gl, camera, size }, frame) => {
    const d = s.current
    const t = show.time
    let dt = Math.min(frame, 0.05)
    const { touring, launching } = tourState()
    const out = leaving() && (launching || t > 1.7)
    if (out !== !!d.out) {
      d.out = out
      d[out ? 'left' : 'back'] = t
      d.launch = out && (launching || touring)
      if (out) {
        d.landed = false
        d.handed = 0
        d.start.copy(d.pos)
      }
    }
    show.landed = d.landed
    let scale = 1
    let fade = 1
    if (d.out && d.launch) {
      /* One flight, from the floor to the top of the line at the right. It lifts straight up
         on its rotors, turns, and flies off to where the guide plane is on the screen at this
         moment. There it is as large as the guide and turned the same way, and the guide
         takes its place. */
      const e = t - d.left
      const rise = smooth(e, 0, FLIGHT.rise)
      const go = smooth(e, FLIGHT.turn, FLIGHT.there)
      ray.set((guideAt.x / size.width) * 2 - 1, 1 - (guideAt.y / size.height) * 2, 0.5).unproject(camera).sub(camera.position).normalize()
      const small = (AWAY * 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * guideAt.size) / (GUIDE_VIEW * size.height)
      scale = small ** go // shrinks evenly to the eye, like something flying away
      tmp.goal.copy(camera.position).addScaledVector(ray, AWAY)
      tmp.goal.y -= 0.72 * small // the guide turns about its middle, this one stands on its feet
      d.pos.copy(d.start)
      d.pos.y += rise * 1.15
      d.pos.lerp(tmp.goal, go)
      d.pos.y += Math.sin(go * Math.PI) * 0.35
      d.vel.set(0, 2, 0)
      /* leans back to lift, then into the turn, and is level again on arrival */
      tmp.up.set(0.42 * Math.sin(go * Math.PI), 1, 0.16 * Math.sin(rise * Math.PI) - 0.2 * Math.sin(go * Math.PI)).normalize()
      d.arrive = -0.02 - Math.atan2(ray.x, -ray.z) - yaw.current.angle
      if (e > FLIGHT.heroOut && guideAt.ready) d.handed += dt
      fade = 1 - smooth(d.handed, 0, FLIGHT.swap)
      show.bright = go // out of the lamp's reach it would go dark, so the sky lights it instead
      show.floorFade = 1 - smooth(e, 0.15, 0.6)
    } else {
      show.bright = 0
      show.floorFade = damp(show.floorFade, 1, 5, dt)
      if (!d.landed && t > 0.8) {
        /* The flight is simulated, not keyframed. A controller asks for the push that would
           bring the aircraft to its target, and the airframe pitches towards that push, so
           the nose-up braking flare comes out of the physics instead of being drawn. */
        for (let n = 0; n < 2; n++) {
          const h = dt / 2
          if (d.out) {
            const up = t - d.left
            tmp.aim.set(up < 0.8 ? 0 : 0.9, up < 0.8 ? 0.9 : 6, up < 0.8 ? 0 : -1.5)
          } else tmp.aim.set(0, t < 1.75 ? 1.9 : Math.max(-0.05, 1.2 - Math.max(0, t - d.back - 1.2) * 0.85), t < 1.6 ? -3.2 : 0)
          tmp.acc.copy(tmp.aim).sub(d.pos).multiplyScalar(6.2).addScaledVector(d.vel, -3.7).clampLength(0, d.out ? 5 : 17)
          d.vel.addScaledVector(tmp.acc, h)
          d.pos.addScaledVector(d.vel, h)
        }
        if (!d.passed && d.pos.z < 2.5) {
          d.passed = true
          onPass()
        }
        if (d.pos.y <= 0 && !d.out) {
          d.pos.y = 0
          d.vel.set(0, 0, 0)
          d.landed = true
          onLand()
        }
        /* The rear propeller and wings share the work, so it leans less than a quadcopter. */
        tmp.up.copy(tmp.acc).multiplyScalar(0.45).add({ x: 0, y: G, z: 0 }).normalize()
      } else tmp.up.copy(UP)
    }

    const targetHeading = d.out && d.launch ? (t - d.left < FLIGHT.turn ? 0 : d.arrive) : t > 1.7 || still ? 0 : Math.PI
    d.heading = damp(d.heading, targetHeading, d.out && d.launch ? 7 : 2.6, dt)
    /* Transition: cruise on the rear propeller, then hand over to the lift rotors. */
    push.current = still ? 0 : d.out && d.launch ? damp(push.current, t - d.left > FLIGHT.turn ? 0.8 : 0, 6, dt) : 1 - smooth(t, 1.7, 2.6)
    const idleLift = d.landed && primed ? 0.42 : 0
    lift.current = still ? 0 : d.landed ? damp(lift.current, idleLift, primed ? 5 : 1.15, dt) : damp(lift.current, d.out ? 1 : smooth(t, 1.3, 1.85), 9, dt)
    if (lift.current < 0.004) lift.current = 0
    show.wash = d.landed ? (primed ? 0.14 : damp(show.wash, 0, 1.5, dt)) : 1 - smooth(d.pos.y, 0.1, 2)

    /* drag to turn + subtle pointer bank while parked */
    const y = yaw.current
    if (!y.held) {
      y.v *= Math.exp(-dt * 2.4)
      y.angle += y.v * dt
    }
    const lookYaw = d.landed && !still ? pointer.x * 0.18 : 0
    const lookPitch = d.landed && !still ? -pointer.y * 0.04 : 0
    tmp.tilt.slerp(tmp.turn.setFromUnitVectors(UP, tmp.up), 1 - Math.exp(-dt * 9))
    body.current.position.copy(d.pos)
    body.current.scale.setScalar(scale)
    body.current.quaternion.copy(tmp.tilt).multiply(tmp.turn.setFromAxisAngle(UP, d.heading - 0.6 + y.angle + lookYaw))
    body.current.rotation.x += lookPitch
    /* the reflection sinks away faster than the aircraft climbs: without its floor it would
       look like a second aircraft */
    const gone = d.out && d.launch ? t - d.left : 0
    mirror.current.visible = gone < 0.4
    mirror.current.position.set(d.pos.x, -d.pos.y * (1 + gone * 7) - 0.02, d.pos.z)
    mirror.current.scale.set(scale, -scale, scale)
    mirror.current.quaternion.copy(body.current.quaternion)
    mirror.current.quaternion.x *= -1
    mirror.current.quaternion.z *= -1
    gl.domElement.style.opacity = String(fade)
  })

  return (
    <>
      <group ref={body}>
        <Aircraft lift={lift} push={push} />
      </group>
      {/* The reflection is a second aircraft, upside down under a see-through floor. A real
          mirror would draw the whole scene again and then blur it: four times the cost. */}
      <group ref={mirror} scale={[1, -1, 1]}>
        <Aircraft lift={lift} push={push} />
      </group>
    </>
  )
}

/* A little dust pushed outwards by the propellers as it comes down. */
function Sparks({ count = 700 }) {
  const ref = useRef()
  const geometry = useMemo(() => {
    const g = new BufferGeometry()
    const seed = new Float32Array(count * 3)
    for (let i = 0; i < seed.length; i++) seed[i] = Math.random()
    g.setAttribute('position', new BufferAttribute(seed, 3))
    return g
  }, [count])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uWash: { value: 0 }, uScale: { value: 1 } }), [])
  useFrame(({ size, gl }, dt) => {
    const u = ref.current.material.uniforms
    u.uWash.value = show.wash
    u.uTime.value += dt * (0.05 + show.wash)
    u.uScale.value = size.height * gl.getPixelRatio()
    ref.current.visible = show.wash > 0.01
  })
  return (
    <points ref={ref} geometry={geometry} frustumCulled={false}>
      <shaderMaterial transparent depthWrite={false} blending={AdditiveBlending} args={[{
        uniforms,
        vertexShader: /* glsl */ `
          uniform float uTime, uWash, uScale; varying float vA; varying float vW;
          void main(){
            float life = fract(position.x + uTime * (0.5 + position.z * 0.5));
            float a = position.y * 6.2831 + life * 0.6;
            float r = 0.7 + life * 4.6;
            vec4 mv = modelViewMatrix * vec4(cos(a) * r, 0.03 + life * position.z * position.z * 1.7 * (1.0 - life * 0.5), sin(a) * r, 1.0);
            vA = uWash * smoothstep(0.0, 0.12, life) * pow(1.0 - life, 1.4); vW = step(0.82, fract(position.z * 17.0));
            gl_PointSize = (0.012 + fract(position.z * 31.0) * 0.022) * uScale / -mv.z;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `varying float vA; varying float vW; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(mix(vec3(0.75,0.68,0.64), vec3(1.0,0.3,0.32), vW), vA * 0.6 * smoothstep(0.5, 0.05, d)); }`,
      }]} />
    </points>
  )
}

/* ---------- The room ---------- */

/* One soft white light that fades up as the aircraft arrives. The red edge is not a lamp:
   it is a red card in the reflections (see tools/light/bake.js), so it can only ever draw a thin
   line on the aircraft and never spill onto the floor. */
function Lights() {
  const key = useRef()
  useFrame(({ scene }) => {
    const up = prefersReducedMotion() ? 1 : smooth(show.time, 0.6, 3.4)
    key.current.intensity = up * 120
    scene.environmentIntensity = 0.12 + up * 0.38 + show.bright * 0.9
  })
  return (
    <>
      <spotLight ref={key} position={[2.2, 7.4, 2.6]} angle={0.42} penumbra={1} color="#fff6ee" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.00012} shadow-normalBias={0.02} shadow-radius={5} shadow-camera-near={2} shadow-camera-far={14} />
      <hemisphereLight args={['#ffffff', '#1a1514', 0.12]} />
    </>
  )
}

/* A dark, polished floor. It is slightly see-through, which is what lets the reflection
   show, and it fades out before its own edge so there is no horizon line. */
function Floor() {
  const paint = useRef()
  /* No light, no floor: it fades in with the lamp. */
  useFrame(() => { paint.current.opacity = (prefersReducedMotion() ? 1 : smooth(show.time, 0.6, 3)) * show.floorFade })
  const pool = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 512
    const x = c.getContext('2d')
    const g = x.createRadialGradient(256, 256, 20, 256, 256, 256)
    g.addColorStop(0, '#d6d6d6')
    g.addColorStop(0.62, '#e2e2e2')
    g.addColorStop(0.82, '#7a7a7a')
    g.addColorStop(1, '#000')
    x.fillStyle = g
    x.fillRect(0, 0, 512, 512)
    return new CanvasTexture(c)
  }, [])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]} receiveShadow>
      <planeGeometry args={[15, 9.6]} />
      {/* Matte on purpose: a shiny floor turns every lamp into a glowing stripe. It glows
          faintly in the page colour, so where no light falls it disappears into the page. */}
      <meshLambertMaterial ref={paint} color="#343134" emissive="#0d0b0a" toneMapped={false} transparent alphaMap={pool} depthWrite={false} />
    </mesh>
  )
}

const eye = new Vector3()
function Camera() {
  const sway = useRef({ x: 0, y: 0 })
  useFrame(({ camera, size }, dt) => {
    if (opened.now) show.time += Math.min(dt, 0.05)
    const s = sway.current
    s.x = damp(s.x, pointer.x, 2.5, dt)
    s.y = damp(s.y, pointer.y, 2.5, dt)
    const pull = prefersReducedMotion() ? 1 : smooth(show.time, 0.8, 4.2)
    /* step back in narrow windows so the wingtips always fit */
    const fit = Math.max(1, 1.2 / (size.width / size.height))
    eye.set(s.x * 0.45, 2.3 + s.y * 0.2, lerp(9, 6.7 * fit, pull))
    camera.position.copy(eye)
    camera.lookAt(0, 0.5, 0)
    camera.fov = 32
    camera.setViewOffset(size.width, size.height, 0, size.height * (size.width < size.height ? -0.03 : 0.055), size.width, size.height)
    camera.updateProjectionMatrix()
  })
  return null
}

/* Once the aircraft is parked and nothing is moving, stop drawing. A still picture
   costs no battery, and the next mouse move wakes it. */
function Rest({ yaw, primed, asleep, setAsleep }) {
  const seen = useRef({ x: 0, y: 0, since: 0 })
  useFrame((_, dt) => {
    const s = seen.current
    const busy = show.time < 11 || !show.landed || primed || tourState().launching || yaw.current.held || Math.abs(yaw.current.v) > 0.01 || s.x !== pointer.x || s.y !== pointer.y
    s.since = busy ? 0 : s.since + dt
    s.x = pointer.x
    s.y = pointer.y
    if (s.since > 2.5) setAsleep(true)
  })
  useEffect(() => {
    if (!asleep) return
    const wake = () => {
      seen.current.since = 0
      setAsleep(false)
    }
    window.addEventListener('pointermove', wake, { once: true })
    window.addEventListener('pointerdown', wake, { once: true })
    window.addEventListener('scroll', wake, { once: true, passive: true })
    const off = subscribe(wake)
    return () => {
      off()
      window.removeEventListener('scroll', wake)
      window.removeEventListener('pointermove', wake)
      window.removeEventListener('pointerdown', wake)
    }
  }, [asleep, setAsleep])
  return null
}

/* Horizontal drags turn the aircraft. Vertical ones still scroll the page. */
function Drag({ yaw }) {
  const { gl } = useThree()
  useEffect(() => {
    const el = gl.domElement
    el.style.touchAction = 'pan-y'
    el.style.cursor = 'grab'
    let last = null
    const down = (e) => {
      last = { x: e.clientX, t: e.timeStamp }
      yaw.current.held = true
      yaw.current.v = 0
      el.style.cursor = 'grabbing'
      el.setPointerCapture(e.pointerId)
    }
    const move = (e) => {
      if (!last) return
      const d = (e.clientX - last.x) * 0.0075
      yaw.current.angle += d
      yaw.current.v = d / Math.max(0.008, (e.timeStamp - last.t) / 1000)
      last = { x: e.clientX, t: e.timeStamp }
    }
    const up = () => {
      last = null
      yaw.current.held = false
      el.style.cursor = 'grab'
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [gl, yaw])
  return null
}

export default function Studio({ active, primed = false, onReady, onPass, onLand }) {
  const small = window.innerWidth < 900
  const [level, setLevel] = useState(small ? 1 : 2)
  const [asleep, setAsleep] = useState(false)
  const [lit, setLit] = useState(false)
  const yaw = useRef({ angle: 0, v: 0, held: false })
  return (
    <Canvas
      /* The default kind is swapped for this one on the first frame, which would throw away
         every shader Room has just got ready and build them again while the page waits. */
      shadows="percentage"
      frameloop={!active || !lit ? 'never' : asleep ? 'demand' : 'always'}
      dpr={Math.min(window.devicePixelRatio, [1, 1.35, 1.75][level])}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: NeutralToneMapping, toneMappingExposure: 1 }}
      camera={{ fov: 32, near: 0.1, far: 60, position: [0, 1.3, 8.8] }}
      onCreated={() => { show.time = 0 }}
    >
      {!asleep && <PerformanceMonitor onDecline={() => setLevel((l) => Math.max(0, l - 1))} />}
      <Camera />
      <Drag yaw={yaw} />
      <Rest yaw={yaw} primed={primed} asleep={asleep} setAsleep={setAsleep} />
      <Lights />
      <Room light={light} onReady={() => { setLit(true); requestAnimationFrame(onReady) }} />
      <Floor />
      <Display yaw={yaw} primed={primed} onPass={onPass} onLand={onLand} />
      <Sparks />
    </Canvas>
  )
}
