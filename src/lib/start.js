/* The page opens in one order: loading screen, question, name. `begin` is the moment the
   loading screen lifts, and everything on the landing page waits for it. */
let open
export const opened = { now: false }
export const whenOpened = new Promise((done) => { open = done })
export const begin = () => {
  opened.now = true
  open()
}

let sceneDone
export const sceneReady = new Promise((done) => { sceneDone = done })
export const markSceneReady = () => sceneDone()
