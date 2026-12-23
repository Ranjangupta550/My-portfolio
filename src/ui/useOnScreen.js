import { useEffect, useRef, useState } from 'react'

/* `near` turns true once, when it's worth loading. `on` follows visibility, so a
   3D scene stops drawing the moment nobody can see it. */
export function useOnScreen(margin = '600px') {
  const ref = useRef()
  const [near, setNear] = useState(false)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const load = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: margin })
    const show = new IntersectionObserver(([e]) => setOn(e.isIntersecting))
    load.observe(ref.current)
    show.observe(ref.current)
    return () => {
      load.disconnect()
      show.disconnect()
    }
  }, [margin])
  return [ref, near, on]
}
