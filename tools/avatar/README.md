# The avatar

Built from one front photo. Head length, hair volume and beard line were measured from a side
view in a short video. The very back is still a guess.

- `public/head.json`: the head, from the MakeHuman base mesh (released as CC0), bent until its
  features sit where they do in the photo. Remake it with
  `node tools/avatar/build.mjs <folder with base.obj and the .target files>`.
- `public/face.webp`: the photo without the glasses, used as skin. Remake it with
  `node tools/avatar/face.mjs` after changing `public/portrait.webp`.
- `src/avatar/`: hair, hoodie, glasses, colours. In `hair.js`, `VOLUME` is the shape of the hair,
  `LINE` is where it ends on the skin, and `CROWN` is the point it flows from.
- `view.html`: with the dev server running, open `/tools/avatar/view.html?at=0,90,180` to see
  any angles side by side.

## The turning avatar (the one the site shows)

`turn.mjs` makes it from a green-screen video of one full turn:

    node tools/avatar/turn.mjs video.mp4 some-empty-folder

It removes the green, swaps the blink for open eyes, and writes evenly spaced pictures to
`public/turn/large` (120) and `public/turn/small` (90, for phones). For another video, check
`BLINK`, `BOX` and `total` at the top first. The older modelled avatar still opens with `?avatar=3d`.
