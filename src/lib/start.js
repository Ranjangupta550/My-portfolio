/* The page opens in one order: loading screen, question, name. `begin` is the moment the
   loading screen lifts, and everything on the landing page waits for it. */
let open
export const opened = { now: false }
export const whenOpened = new Promise((done) => { open = done })
export const begin = () => {
  opened.now = true
  open()
}

/* The name on the landing page can be asked to come now. Returns when it did, in ms. */
let name = () => -Infinity
export const setHurry = (f) => { name = f }
export const hurryName = () => name()

let sceneDone
export const sceneReady = new Promise((done) => { sceneDone = done })
export const markSceneReady = () => sceneDone()
