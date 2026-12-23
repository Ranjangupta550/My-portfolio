import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { DoubleSide, FrontSide, MathUtils } from 'three'
import { loadAvatar } from '../avatar/load.js'
import { DOTS, SOLID } from '../avatar/shaders.js'
import Stage, { useHand } from '../avatar/Stage.jsx'
import { facing, newTurn, stepTurn } from '../avatar/turn.js'
import { pointer, prefersReducedMotion } from '../lib/store.js'

/* The first avatar, built in 3D from the photo. Kept to compare: open the site with ?avatar=3d.
   Red code falls in and builds it while it makes one full turn, a scan
   line makes it solid, then its head follows the cursor. Drag it, or press the button,
   to see it from every side. */
const GLASSES = 3 // the last of the avatar's solid parts, the only see-through one
const { damp, clamp } = MathUtils

function Figure({ avatar, hand, seen, small }) {
  const ref = useRef()
  const still = prefersReducedMotion()
  const s = useRef({ ...newTurn(still), time: 0 })
  const uniforms = useMemo(() => ({ uMap: { value: avatar.map }, uForm: { value: 0 }, uScan: { value: 0 }, uSize: { value: 1 }, uLook: { value: { x: 0, y: 0 } } }), [avatar])
  /* one shared set of uniforms, so every part always shows the same moment */
  const share = (m) => { if (m) m.uniforms = uniforms }

  useFrame(({ size, gl, camera }, frame) => {
    const dt = Math.min(frame, 0.05)
    const m = s.current
    const h = hand.current
    m.time += dt
    stepTurn(m, h, dt, seen)
    uniforms.uForm.value = Math.min(1, m.intro * 1.8)
    uniforms.uScan.value = clamp((m.intro - 0.42) / 0.4, 0, 1)
    uniforms.uSize.value = ((small ? 0.0062 : 0.0044) * size.height * gl.getPixelRatio()) / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)))
    /* it only looks at you while it is facing you */
    const front = still ? 0 : facing(m, h)
    const look = uniforms.uLook.value
    look.x = damp(look.x, front * (pointer.x * 0.34 + Math.sin(m.time * 0.5) * 0.05), 3.5, dt)
    look.y = damp(look.y, front * (-pointer.y * 0.12 + Math.sin(m.time * 0.8) * 0.012), 3.5, dt)
    ref.current.rotation.y = h.angle + look.x * 0.22
  })
  return (
    <group ref={ref} position-y={-0.02} scale={1.03}>
      {avatar.solids.map((g, i) => (
        <mesh key={i} geometry={g} frustumCulled={false} renderOrder={i}><shaderMaterial ref={share} side={i === GLASSES ? FrontSide : DoubleSide} transparent={i === GLASSES} {...SOLID} /></mesh>
      ))}
      <points geometry={avatar.dots} frustumCulled={false}><shaderMaterial ref={share} {...DOTS} /></points>
    </group>
  )
}

export default function Portrait({ active, fallback }) {
  const [avatar, setAvatar] = useState(null)
  const [failed, setFailed] = useState(false)
  const { hand, seen, stage } = useHand()
  const small = window.innerWidth < 900
  useEffect(() => {
    let gone = false
    loadAvatar(small).then((a) => gone || setAvatar(a)).catch((e) => {
      console.error('The avatar failed to load, showing the photo instead', e)
      if (!gone) setFailed(true)
    })
    return () => { gone = true }
  }, [small])
  useEffect(() => () => {
    if (!avatar) return
    avatar.map.dispose()
    for (const g of [...avatar.solids, avatar.dots]) g.dispose()
  }, [avatar])

  if (failed) return fallback
  return (
    <Stage hand={hand} stage={stage}>
      <Canvas frameloop={active ? 'always' : 'never'} flat dpr={[1, 2]} gl={{ alpha: true, antialias: true }} camera={{ fov: 24, near: 0.1, far: 20, position: [0, 0, 2.36] }}>
        {avatar && <Figure avatar={avatar} hand={hand} seen={seen} small={small} />}
      </Canvas>
    </Stage>
  )
}
