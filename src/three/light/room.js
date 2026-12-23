import { CompressedCubeTexture, DataUtils, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, RGBAFormat } from 'three'

/* Undoes the packing done by tools/light/bake.mjs: a cube of light, from sharp to fully
   blurred, ready for the graphics card. */
const SIZE = 128
const LEVELS = 5
export function unpack(bytes) {
  const ONE = DataUtils.toHalfFloat(1)
  const half = bytes.length / 2
  const faces = Array.from({ length: 6 }, () => ({ width: SIZE, height: SIZE, mipmaps: [] }))
  let at = 0
  for (let lod = 0; lod < LEVELS; lod++) {
    const width = SIZE >> lod
    const face = width * width
    const px = new Uint16Array(face * 6 * 4).fill(ONE)
    for (let c = 0; c < 3; c++)
      for (let i = c, was = 0; i < px.length; i += 4, at++) px[i] = was = (was + (bytes[at] << 8) + bytes[at + half]) & 0xffff
    faces.forEach((f, n) => f.mipmaps.push({ width, height: width, data: px.subarray(n * face * 4, (n + 1) * face * 4) }))
  }
  if (at !== half) throw new Error('This light file does not fit: run tools/light/bake.mjs again')
  return faces
}

const rooms = {}
export const loadRoom = (url) => (rooms[url] ??= fetch(url)
  .then((r) => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  .then((b) => {
    const light = new CompressedCubeTexture(unpack(new Uint8Array(b)), RGBAFormat, HalfFloatType)
    light.minFilter = LinearMipmapLinearFilter
    light.magFilter = LinearFilter
    light.isPMREMTexture = true // already blurred for every roughness, so three.js uses it as it is
    light.needsUpdate = true
    return light
  })
  /* an old browser still gets the aircraft, only with plainer reflections */
  .catch((e) => { console.warn('No baked light', e); return null }))
