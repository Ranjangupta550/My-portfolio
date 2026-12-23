/* Where the little guide plane is on the screen right now, in pixels, and how large its box
   is. Guide.jsx writes it every frame and the landing page's aircraft (three/Studio.jsx)
   flies to exactly that spot, so one can take the other's place without anyone seeing it. */
export const guideAt = { x: 0, y: 0, size: 90, ready: false }

/* Seconds after take-off, the same for both. The guide is only built once the visitor moves,
   so it may not be ready on arrival: the aircraft then waits at the line, up to `latest`. */
export const FLIGHT = { rise: 0.5, turn: 0.3, there: 1.12, guideIn: 1, heroOut: 1.12, swap: 0.12, over: 1.4, latest: 3.2 }

/* runs `done` once the aircraft has handed over */
export const afterFlight = (done) => {
  const start = performance.now()
  const look = () => {
    const t = (performance.now() - start) / 1000
    if (t < FLIGHT.latest && (t < FLIGHT.over || !guideAt.ready)) return setTimeout(look, 60)
    /* it became ready only now: leave time for the swap itself */
    setTimeout(done, t > FLIGHT.over + 0.1 ? FLIGHT.swap * 2500 : 0)
  }
  look()
}
