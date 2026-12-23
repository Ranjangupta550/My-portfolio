/* The plane is also the page's progress: it starts at the top of its line at 0% and comes
   down a little with every scroll, to land at 100%. Going on is always down and going back is
   always up, so it can never bob. Plain functions, so they can be tested without a browser. */
export const share = (scroll, end) => Math.min(1, Math.max(0, end > 0 ? scroll / end : 0))

/* the line on the screen: from under the top edge to just above the tour bar */
export const scale = (width, height) => {
  const narrow = width < 900
  return { from: height * (narrow ? 0.1 : 0.13), to: height - (narrow ? 128 : 116) }
}
export const heightAt = (part, { from, to }) => from + (to - from) * part
