/* Building the avatar takes a few tenths of a second. Here, off the page's own thread,
   scrolling never notices. */
import { outline } from './body.js'
import { makeAvatar } from './index.js'

const pack = (g) => ({
  index: g.index?.array ?? null,
  attributes: Object.entries(g.attributes).map(([name, a]) => [name, a.array, a.itemSize]),
})
onmessage = async ({ data: { pixels, columns, rows, small, head } }) => {
  const shape = await (await fetch(head)).json()
  const { solids, dots } = makeAvatar(shape, outline((i, j) => pixels[(j * columns + i) * 4 + 3], columns, rows), small)
  const out = { solids: solids.map(pack), dots: pack(dots) }
  const buffers = [...out.solids, out.dots].flatMap((g) => [g.index, ...g.attributes.map((a) => a[1])]).filter(Boolean).map((a) => a.buffer)
  postMessage(out, { transfer: buffers })
}
