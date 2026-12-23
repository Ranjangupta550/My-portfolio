/* Every project on the site, in the order shown.

   Add one:    make a folder here with an index.js and a cover.webp (copy `gas`, the
               simplest), import it below and put it in the list.
   Remove one: take it out of the list and delete its folder.

   `tag` is the one fact to know before opening it. `logos` are file names in src/assets/logos.

   A step is { title, text, focus }. `focus` is where the camera moves on the cover
   picture: [across %, down %, zoom]. A project can bring its own animated `Scene`
   instead, as `skynet` and `vaayu` do; it receives the current step number. A step can also have a
   `photo: { src, alt }`, shown beside the words. */
import skynet from './skynet/index.js'
import recorder from './recorder/index.js'
import vaayu from './vaayu/index.js'
import sensors from './sensors/index.js'
import gas from './gas/index.js'

export const PROJECTS = [skynet, recorder, vaayu, sensors, gas]
