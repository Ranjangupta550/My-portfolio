import { Color, CubeCamera, DoubleSide, HalfFloatType, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, WebGLCubeRenderTarget, WebGLRenderer } from 'three'

/* The lights around each aircraft never change, so they are worked out here, once, and saved.
   Change a light below, then run: node tools/light/bake.mjs (with npm run dev open). */
const card = (intensity, color, position, scale, { turn, target } = {}) => ({ intensity, color, position, scale, turn, target })
const ROOMS = {
  studio: {
    background: '#2b2523',
    cards: [
      card(3.4, '#fffaf2', [0, 6, 0.5], [6, 2.4], { turn: Math.PI / 2 }),
      card(3, '#ffffff', [-6, 2.6, 1], [0.6, 5], { target: [0, 0.8, 0] }),
      card(2, '#fff1de', [5, 3, 4], [0.8, 4], { target: [0, 0.8, 0] }),
      card(3.6, '#ff1f33', [-2, 1.6, -6], [9, 0.7], { target: [0, 0.8, 0] }),
      /* black cards either side: how photographers give white objects a crisp edge */
      card(1, '#0d0b0a', [-3.5, 0.6, 5], [2.4, 2.4], { target: [0, 0.8, 0] }),
      card(1, '#0d0b0a', [6, 0.6, -2], [2.4, 2.4], { target: [0, 0.8, 0] }),
    ],
  },
  guide: {
    background: '#3a3432',
    cards: [
      card(3, '#ffffff', [0, 6, 1], [6, 3], { turn: Math.PI / 2 }),
      card(3, '#ff1f33', [-2, 1.4, -6], [9, 0.7], { target: [0, 0.6, 0] }),
    ],
  },
}

const gl = new WebGLRenderer()
window.bake = (name) => {
  const { background, cards } = ROOMS[name]
  const scene = new Scene()
  scene.background = new Color(background)
  for (const c of cards) {
    const m = new Mesh(new PlaneGeometry(), new MeshBasicMaterial({ color: new Color(c.color).multiplyScalar(c.intensity), side: DoubleSide, toneMapped: false }))
    m.position.set(...c.position)
    m.scale.set(...c.scale, 1)
    if (c.turn) m.rotation.x = c.turn
    if (c.target) m.lookAt(...c.target)
    scene.add(m)
  }
  const cube = new WebGLCubeRenderTarget(64, { type: HalfFloatType })
  new CubeCamera(0.1, 1000, cube).update(gl, scene)
  const filter = new PMREMGenerator(gl)
  filter._setSize = function () { this._cubeSize = 128 } // the source is 64, so the usual 256 only adds weight
  const out = filter.fromCubemap(cube.texture)
  /* Six faces at each level, from sharp (level 0) to fully blurred. Read with plain WebGL,
     because three.js only reads back the sharpest level. */
  const g = gl.getContext()
  const id = gl.properties.get(out.texture).__webglTexture
  const from = g.createFramebuffer()
  const levels = out.texture.mipmaps.map(({ width }, lod) => {
    const faces = new Uint16Array(width * width * 4 * 6)
    const row = width * 4
    for (let face = 0; face < 6; face++) {
      /* three.js looks at a loaded cube in a mirror (left and right swapped), so save it mirrored */
      const drawn = [1, 0, 2, 3, 4, 5][face]
      const px = new Uint16Array(width * row)
      g.bindFramebuffer(g.READ_FRAMEBUFFER, from)
      g.framebufferTexture2D(g.READ_FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_CUBE_MAP_POSITIVE_X + drawn, id, lod)
      g.readPixels(0, 0, width, width, g.RGBA, g.HALF_FLOAT, px)
      for (let y = 0; y < width; y++)
        for (let x = 0; x < width; x++) faces.set(px.subarray(y * row + (width - 1 - x) * 4, y * row + (width - x) * 4), (face * width + y) * row + x * 4)
    }
    return { width, px: Array.from(faces) }
  })
  if (g.getError()) throw new Error('Could not read the light back')
  gl.resetState()
  return levels
}
