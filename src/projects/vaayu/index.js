import { lazy } from 'react'
import sih from '../../photos/sih.webp'
import cover from './cover.webp'

export default {
  id: 'vaayu',
  name: 'Vaayu',
  tag: 'Smart India Hackathon winner',
  line: 'A drone that maps dirty air.',
  part: 'The Delhi government set the problem. I led the team of six.',
  cover,
  stack: 'React, Electron, Node.js, Raspberry Pi',
  logos: ['react', 'electron', 'nodejs', 'raspberrypi'],
  link: { label: 'See the code', href: 'https://github.com/Ranjangupta550/Vigilant-Air-Assessment-and-Yielding-Unit' },
  Scene: lazy(() => import('./Air.jsx')),
  steps: [
    { title: 'Fly', text: 'Sensors on the drone read the air below.' },
    { title: 'Map', text: 'Higher and redder means dirtier air.' },
    { title: 'Win', text: 'Smart India Hackathon 2024. National winners.', photo: { src: sih, alt: 'The team with the Smart India Hackathon trophy and cheque' } },
  ],
}
