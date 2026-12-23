/* Loads the picture, has the worker build the shape, and hands back ready geometry. */
import { BufferAttribute, BufferGeometry, Texture } from 'three'

const unpack = ({ index, attributes }) => {
  const g = new BufferGeometry()
  for (const [name, array, size] of attributes) g.setAttribute(name, new BufferAttribute(array, size))
  if (index) g.setIndex(new BufferAttribute(index, 1))
  return g
}
export async function loadAvatar(small) {
  const image = new Image()
  image.src = '/face.webp'
  await image.decode()
  const [columns, rows] = [270, 268]
  const x = Object.assign(document.createElement('canvas'), { width: columns, height: rows }).getContext('2d', { willReadFrequently: true })
  x.drawImage(image, 0, 0, columns, rows)
  const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
  try {
    const made = await new Promise((done, fail) => {
      worker.onmessage = (e) => done(e.data)
      worker.onerror = (e) => fail(new Error(e.message || 'The avatar worker stopped'))
      worker.onmessageerror = () => fail(new Error('The avatar could not be read'))
      worker.postMessage({ pixels: x.getImageData(0, 0, columns, rows).data, columns, rows, small, head: new URL('/head.json', location.href).href })
    })
    const map = new Texture(image)
    map.anisotropy = 8
    map.needsUpdate = true
    return { map, solids: made.solids.map(unpack), dots: unpack(made.dots) }
  } finally {
    worker.terminate()
  }
}
