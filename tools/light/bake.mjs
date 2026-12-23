/* Saves the lights drawn by bake.js as small files. Needs Chrome and the dev server. */
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const KEEP = Number(process.env.KEEP ?? 8) // rounds each number to a step no eye can see: 8 is under 1%
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const dir = mkdtempSync(join(tmpdir(), 'light-'))
const chrome = spawn(CHROME, ['--headless=new', '--enable-gpu', `--user-data-dir=${dir}`, '--remote-debugging-port=9377', 'http://localhost:5173/tools/light/'])
let page
for (let i = 0; i < 40 && !page; i++) {
  await wait(300)
  page = await fetch('http://127.0.0.1:9377/json').then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null)
}
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((r) => { ws.onopen = r })
const run = (expression) => new Promise((done) => {
  ws.onmessage = (e) => {
    const { result, exceptionDetails } = JSON.parse(e.data).result
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    done(result.value)
  }
  ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } }))
})
for (let i = 0; i < 40 && !(await run('!!window.bake')); i++) await wait(300)

for (const name of ['studio', 'guide']) {
  const levels = JSON.parse(await run(`JSON.stringify(window.bake('${name}'))`))
  const size = levels[0].width
  /* Red, green and blue apart, each number stored as its difference from the one before:
     smooth light becomes mostly zeros, which zip away. Read back by src/three/light/room.js. */
  const total = levels.reduce((n, l) => n + l.width * l.width * 6, 0)
  const bytes = new Uint8Array(total * 6)
  let at = 0
  for (const { px } of levels)
    for (let c = 0; c < 3; c++)
      for (let i = c, was = 0; i < px.length; i += 4, at++) {
        const v = (px[i] + KEEP / 2) & (0x10000 - KEEP)
        const d = (v - was) & 0xffff
        was = v
        bytes[at] = d >> 8
        bytes[at + total * 3] = d & 255
      }
  const zip = gzipSync(bytes, { level: 9 })
  writeFileSync(new URL(`../../src/three/light/${name}.bin`, import.meta.url), zip)
  console.log(name, `${size}px, ${levels.length} levels`, (zip.length / 1024).toFixed(1), 'KB', 'brightest', levels[0].px.reduce((a, b) => Math.max(a, b)))
}
ws.close()
chrome.kill()
await wait(400)
rmSync(dir, { recursive: true, force: true })
process.exit()
