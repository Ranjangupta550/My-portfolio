import gsap from 'gsap'

/* The page gives a little when you pull past its end, then springs back. The section grows
   from the edge it is held at, so no gap ever shows behind it. */
const MOST = 0.05 // of the section's height
let [el, pull, size, speed] = [null, 0, 0, 0]

function tick(_, ms) {
  const dt = Math.min(0.033, ms / 1000)
  pull *= Math.exp(-dt * 8)
  /* a spring with too little damping to stop dead: that is the elastic part */
  speed += ((pull - size) * 300 - speed * 19) * dt
  size += speed * dt
  if (pull < 0.0004 && Math.abs(size) < 0.0004 && Math.abs(speed) < 0.004) {
    gsap.ticker.remove(tick)
    el.style.transform = el.style.transformOrigin = ''
    ;[el, pull, size, speed] = [null, 0, 0, 0]
    return
  }
  el.style.transform = `scaleY(${1 + Math.max(0, size)})`
}

export function stretch(section, delta) {
  if (!section || (el && el !== section)) return
  if (!el) {
    el = section
    el.style.transformOrigin = delta > 0 ? '50% 100%' : '50% 0%'
    gsap.ticker.add(tick)
  }
  /* the further it is pulled, the harder it gets */
  pull += Math.min(0.03, Math.abs(delta) * 0.0003) * (1 - pull / MOST)
}
