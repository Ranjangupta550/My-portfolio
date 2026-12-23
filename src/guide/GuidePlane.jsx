import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { MathUtils, NeutralToneMapping } from 'three'
import { Aircraft } from '../three/Aircraft.jsx'
import Room from '../three/Room.jsx'
import light from '../three/light/guide.bin?url'
import { guideAt } from './handoff.js'

const { damp, clamp } = MathUtils

/* A VTOL holds itself level: it comes down on its four lift rotors, nose towards the page,
   and only leans a little with its own movement. `motion` is written by Guide.jsx every frame. */
function Pose({ motion }) {
  const body = useRef()
  const lift = useRef(1)
  const push = useRef(0)
  useFrame(({ clock }, dt) => {
    const m = motion.current
    const [vx, vy] = [clamp(m.vx / 900, -1, 1), clamp(m.vy / 900, -1, 1)]
    const r = body.current.rotation
    const air = m.parked ? 0 : 1 // the small corrections of something held up by air
    const t = clock.elapsedTime
    r.y = damp(r.y, m.face * 0.62 + vx * 0.95 + air * Math.sin(t * 0.7) * 0.06, 4, dt)
    r.z = damp(r.z, -vx * 0.5 + air * Math.sin(t * 1.3) * 0.045, 5, dt)
    r.x = damp(r.x, 0.12 + vy * 0.35 + air * Math.sin(t * 1.05) * 0.03, 5, dt)
    lift.current = damp(lift.current, m.parked ? 0 : 1, m.parked ? 1.3 : 4, dt)
    if (lift.current < 0.004) lift.current = 0
    push.current = damp(push.current, Math.min(1, Math.abs(vx) * 1.6), 4, dt)
  })
  return <group ref={body}><group position={[0, -0.72, 0]}><Aircraft lift={lift} push={push} /></group></group>
}

export default function GuidePlane({ motion, active }) {
  const [lit, setLit] = useState(false)
  /* drawn at least once, so it can take over from the landing page's aircraft */
  useEffect(() => {
    if (!lit || !active) return
    const t = setTimeout(() => { guideAt.ready = true }, 60)
    return () => clearTimeout(t)
  }, [lit, active])
  return (
    <Canvas frameloop={active && lit ? 'always' : 'never'} dpr={Math.min(window.devicePixelRatio, 1.75)} gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping }} camera={{ fov: 26, position: [0, 1.5, 7.4] }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)} style={{ pointerEvents: 'none' }}>
      <directionalLight position={[2, 6, 4]} intensity={2.6} color="#fff6ee" />
      <Room light={light} intensity={0.6} onReady={() => setLit(true)} />
      <Pose motion={motion} />
    </Canvas>
  )
}
