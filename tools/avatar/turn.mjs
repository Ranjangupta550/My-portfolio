/* Makes the frames the site turns through, from a green-screen video of one full turn.
     node tools/avatar/turn.mjs <video.mp4> <empty work folder>
   The result goes to public/turn/large and public/turn/small. */
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import sharp from 'sharp'

const [video, work] = process.argv.slice(2)
const BLINK = [13, 23] // the eyes close between these two frames
const BOX = { left: 330, top: 40, width: 620, height: 680 } // where the person is, in every frame
const SIZES = [{ dir: 'large', count: 120, width: 620, quality: 82 }, { dir: 'small', count: 90, width: 420, quality: 72 }]
const pad = (n) => String(n).padStart(3, '0')
const ffmpeg = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a])
const { max, min, abs, round } = Math

/* 1. Every frame, with the blink swapped for in-between frames whose eyes are open. */
mkdirSync(`${work}/all`, { recursive: true })
mkdirSync(`${work}/open`, { recursive: true })
ffmpeg('-i', video, `${work}/all/%03d.png`)
const [a, b] = BLINK
const gap = b - a
;[a - gap, a, b, b + gap].forEach((n, i) => ffmpeg('-i', `${work}/all/${pad(max(1, n))}.png`, `${work}/open/key${i}.png`))
ffmpeg('-framerate', '1', '-start_number', '0', '-i', `${work}/open/key%d.png`, '-vf', `minterpolate=fps=${gap}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none`, '-start_number', '0', `${work}/open/%03d.png`)
const total = 240
const files = Array.from({ length: total }, (_, i) => i + 1).map((n) => (n > a && n < b ? `${work}/open/${pad(gap + n - a)}.png` : `${work}/all/${pad(n)}.png`))

/* 2. The video turns faster in some places than others. Measure how much each frame moves,
      so the kept frames are evenly spaced around the circle. */
const tiny = await Promise.all(files.map((f) => sharp(f).resize(160, 90).removeAlpha().raw().toBuffer()))
const travel = [0]
for (let i = 1; i < total; i++) travel.push(travel[i - 1] + tiny[i].reduce((s, v, k) => s + abs(v - tiny[i - 1][k]), 0))
const pick = (count) => Array.from({ length: count }, (_, k) => travel.findIndex((t) => t >= (k / count) * travel.at(-1)))

/* 3. Take the green out. How green a pixel is, compared with the wall beside it, says how
      see-through it is, so hair and clear glasses keep soft edges. */
async function cut(file) {
  const { data, info } = await sharp(file).extract(BOX).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  const out = Buffer.alloc(w * h * 4)
  for (let y = 0; y < h; y++) {
    const wall = [0, 0, 0]
    let n = 0
    for (const x of [0, 1, 2, 3, 4, 5, 6, 7, w - 8, w - 7, w - 6, w - 5, w - 4, w - 3, w - 2, w - 1]) { const i = (y * w + x) * 3; for (let c = 0; c < 3; c++) wall[c] += data[i + c]; n++ }
    for (let c = 0; c < 3; c++) wall[c] /= n
    const green = wall[1] - max(wall[0], wall[2])
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3
      const o = (y * w + x) * 4
      const [r, g, bl] = [data[i], data[i + 1], data[i + 2]]
      const see = max(0, g - max(r, bl)) / green
      const alpha = min(1, max(0, (1 - see - 0.14) / 0.8))
      if (!alpha) continue
      const k = max(alpha, 0.2)
      const c = [r, g, bl].map((v, j) => max(0, min(255, (v - (1 - alpha) * wall[j]) / k)))
      c[1] = min(c[1], max(c[0], c[2])) // no green light left on skin or glasses
      /* and none of its opposite, pink, on the soft edges */
      const pink = alpha < 0.97 ? max(0, min(c[0], c[2]) - c[1]) : 0
      c[0] -= pink
      c[2] -= pink
      for (let j = 0; j < 3; j++) out[o + j] = round(c[j])
      out[o + 3] = round(alpha * 255)
    }
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer()
}

for (const { dir, count, width, quality } of SIZES) {
  mkdirSync(`public/turn/${dir}`, { recursive: true })
  await Promise.all(pick(count).map(async (n, k) => sharp(await cut(files[n])).resize(width).webp({ quality, alphaQuality: 85, effort: 6 }).toFile(`public/turn/${dir}/${pad(k)}.webp`)))
}
console.log('kept', pick(120).map((n) => n + 1).join(' '))
