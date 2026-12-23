import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { MathUtils, NeutralToneMapping } from 'three'
import { Aircraft } from '../three/Aircraft.jsx'

const { damp, clamp } = MathUtils

/* Leans and turns with its own movement. `motion` is written by Guide.jsx every frame. */
function Pose({ motion }) {
  const body = useRef()
  const lift = useRef(1)
  const push = useRef(0)
  useFrame((_, dt) => {
    const m = motion.current
    const [vx, vy] = [clamp(m.vx / 900, -1, 1), clamp(m.vy / 900, -1, 1)]
    const r = body.current.rotation
    r.y = damp(r.y, m.face * 0.62 + vx * 0.95, 4, dt)
    r.z = damp(r.z, -vx * 0.5, 5, dt)
    r.x = damp(r.x, 0.12 + vy * 0.35, 5, dt)
    lift.current = damp(lift.current, m.parked ? 0 : 1, m.parked ? 1.3 : 4, dt)
    if (lift.current < 0.004) lift.current = 0
    push.current = damp(push.current, Math.min(1, Math.abs(vx) * 1.6), 4, dt)
  })
  return <group ref={body}><group position={[0, -0.72, 0]}><Aircraft lift={lift} push={push} /></group></group>
}

export default function GuidePlane({ motion, active }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={Math.min(window.devicePixelRatio, 1.75)} gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping }} camera={{ fov: 26, position: [0, 1.5, 7.4] }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)} style={{ pointerEvents: 'none' }}>
      <directionalLight position={[2, 6, 4]} intensity={2.6} color="#fff6ee" />
      <Environment resolution={64} frames={1} environmentIntensity={0.6}>
        <color attach="background" args={['#3a3432']} />
        <Lightformer form="rect" intensity={3} position={[0, 6, 1]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#ff1f33" position={[-2, 1.4, -6]} scale={[9, 0.7, 1]} target={[0, 0.6, 0]} />
      </Environment>
      <Pose motion={motion} />
    </Canvas>
  )
}
