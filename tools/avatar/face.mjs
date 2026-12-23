/* Makes public/face.webp: the photo with the glasses taken out, used as the avatar's skin.
   Otherwise they would stay painted on the cheeks while the 3D pair moves in front. */
import sharp from 'sharp'
import { traced } from '../../src/avatar/glasses.js'

const at = (p) => new URL(`../../public/${p}`, import.meta.url).pathname.replace(/^\/(\w:)/, '$1')
const { data, info } = await sharp(at('portrait.webp')).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const { width: W, height: H } = info
const { outer, holes } = traced()
const within = (line, x, y) => {
  let odd = false
  for (let i = 0, j = line.length - 1; i < line.length; j = i++) if (line[i].y > y !== line[j].y > y && x < ((line[j].x - line[i].x) * (y - line[i].y)) / (line[j].y - line[i].y) + line[i].x) odd = !odd
  return odd
}
/* the plastic itself, plus a few pixels for its shadow */
const hole = new Uint8Array(W * H)
const R = 7
for (let y = 360; y < 512; y++) for (let x = 328; x < 758; x++) if (within(outer, x, y) && !holes.some((h) => within(h, x, y))) for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
  const [a, b] = [Math.round(x + i), Math.round(y + j)]
  if (i * i + j * j <= R * R && a > 0 && b > 0 && a < W - 1 && b < H - 1) hole[b * W + a] = 1
}
const list = []
hole.forEach((h, o) => h && data[o * 4 + 3] > 200 && list.push(o))
/* let the skin around each line flow into it until nothing changes */
const px = Float32Array.from(data)
for (let pass = 0; pass < 900; pass++) for (const o of pass % 2 ? list : [...list].reverse()) for (let c = 0; c < 3; c++) {
  px[o * 4 + c] = (px[(o - 1) * 4 + c] + px[(o + 1) * 4 + c] + px[(o - W) * 4 + c] + px[(o + W) * 4 + c]) / 4
}
for (const o of list) for (let c = 0; c < 3; c++) data[o * 4 + c] = px[o * 4 + c] + (Math.random() - 0.5) * 7
await sharp(data, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 88 }).toFile(at('face.webp'))
console.log('cleaned', list.length, 'pixels of', W, 'x', H)
