export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* Pointer position, -1..1. Mutable, because it changes on every mouse move and
   only the 3D loops read it; React state would re-render the page each time. */
export const pointer = { x: 0, y: 0 }
if (typeof window !== 'undefined')
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = 1 - (e.clientY / window.innerHeight) * 2
  })
