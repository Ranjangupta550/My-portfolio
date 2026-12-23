/* Every project on the site, in the order shown.

   Add one:    make a folder here with an index.js and a cover.webp (copy `recorder`, the
               simplest), import it below and put it in the list.
   Remove one: take it out of the list and delete its folder.

   `tag` is the one fact to know before opening it. `logos` are file names in src/assets/logos.
   `note` says why there is no code to see. `link` is a button to it: { label, href }.
   `Mark` is the product's own logo, drawn before its name (leave out if it has none).

   A step is { title, text, focus }. `focus` is where the camera moves on the cover
   picture: [across %, down %, zoom]. A project can bring its own animated `Scene`
   instead, as `skynet`, `vaayu`, and `gas` do; it receives the current step number. A step can also have a
   `photo: { src, alt }`, shown beside the words. */
import skynet from './skynet/index.js'
import recorder from './recorder/index.js'
import vaayu from './vaayu/index.js'
import gas from './gas/index.js'

export const PROJECTS = [skynet, recorder, vaayu, gas]
