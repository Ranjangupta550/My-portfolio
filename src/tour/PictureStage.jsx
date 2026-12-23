import { useSyncExternalStore } from 'react'
import { motion } from 'motion/react'

const onResize = (f) => {
  window.addEventListener('resize', f)
  return () => window.removeEventListener('resize', f)
}
const shape = () => `${window.innerWidth} ${window.innerHeight}`
const RATIO = 4 / 3 // every cover is 1600 x 1200

/* The simplest scene: a camera that moves over the project's cover picture. The whole picture
   is there, larger than the window, so `focus` means the same place on every screen. */
export default function PictureStage({ project, focus = [50, 50, 1] }) {
  const [w, h] = useSyncExternalStore(onResize, shape).split(' ').map(Number)
  const [x, y, near] = focus
  const tall = w < h
  const wide = Math.max(w, h * RATIO)
  const high = wide / RATIO
  /* a phone already shows a narrow piece of the picture, so it needs less zoom */
  const zoom = tall ? 1 + (near - 1) * 0.3 : near
  /* On a phone the words cover the bottom, so aim below the subject. In a short, wide window
     the top gets cut, so aim above it. */
  const lift = tall ? 22 : w > h * 2 ? -4 : 0
  const move = (at, size, view) => {
    const limit = 50 * (zoom - view / size)
    return `${Math.max(-limit, Math.min(limit, (50 - at) * zoom))}%`
  }
  return (
    <motion.div className="absolute" style={{ width: wide, height: high, left: (w - wide) / 2, top: (h - high) / 2 }} animate={{ x: move(x, wide, w), y: move(y + lift / zoom, high, h), scale: zoom }} initial={false} transition={{ duration: 1.3, ease: [0.65, 0, 0.2, 1] }}>
      <img src={project.cover} alt="" width={1600} height={1200} decoding="async" className="size-full object-cover" />
    </motion.div>
  )
}
