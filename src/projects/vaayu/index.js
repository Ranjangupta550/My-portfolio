import { lazy } from 'react'
import sih from '../../photos/sih.webp'
import stand from '../../photos/yukti.webp'
import cover from './cover.webp'
import Mark from './Mark.jsx'

export default {
  id: 'vaayu',
  name: 'Vaayu',
  Mark,
  tag: 'Smart India Hackathon winner',
  line: 'A drone that maps dirty air.',
  part: 'The Delhi government set the problem. I led the team of six.',
  cover,
  stack: 'React, Electron, Node.js, Raspberry Pi',
  logos: ['react', 'electron', 'nodejs', 'raspberrypi'],
  link: { label: 'See the code', href: 'https://github.com/Ranjangupta550/Vigilant-Air-Assessment-and-Yielding-Unit' },
  Scene: lazy(() => import('./Air.jsx')),
  steps: [
    { title: 'Fly & scan', text: 'The drone flies a survey route, measuring gas and dust in the air below.' },
    { title: 'Send to GCS', text: 'Live readings stream straight from the flying drone to the ground control station.' },
    { title: 'Map', text: 'The GCS builds a 3D map — higher and redder means dirtier air.' },
    { title: 'Win', text: 'Smart India Hackathon 2024. National winners.', photo: { src: sih, alt: 'The team with the Smart India Hackathon trophy and cheque' } },
    { title: 'The bigger plan', text: 'Next: a ground station with plug-in modules, to make any drone smart.', photo: { src: stand, alt: 'Ranjan at the Vaayu stand, with the drone and the Vaayu logo' } },
  ],
}
