import { use, useEffect, useLayoutEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { loadRoom } from './light/room.js'

/* The light around the aircraft, worked out once by tools/light/bake.mjs. Drawing it live
   made every visitor's computer repeat the same second of work.

   Then it gets the shaders ready while the page stays free. Drawing before they are ready
   freezes the page until they are, so `onReady` is the moment to start drawing. */
export default function Room({ light, intensity = 1, onReady }) {
  const { gl, scene, camera } = useThree()
  const room = use(loadRoom(light))
  useLayoutEffect(() => {
    scene.environment = room
    scene.environmentIntensity = intensity
  }, [scene, room, intensity])
  useEffect(() => {
    let gone = false
    /* asking the graphics card for error reports also makes it stop and wait */
    gl.debug.checkShaderErrors = import.meta.env.DEV
    gl.compileAsync(scene, camera).then(() => { if (!gone) onReady() })
    return () => { gone = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}
