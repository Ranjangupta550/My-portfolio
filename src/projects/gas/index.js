import { lazy } from 'react'
import cover from './cover.webp'

export default {
  id: 'gas',
  name: 'Gas alert',
  tag: 'Dexterix 4.0 winner',
  line: 'LPG & CNG leak protection.',
  part: 'I led the team of three. It shuts the regulator, runs the exhaust, cuts house power, and calls you.',
  cover,
  stack: 'C++, Node.js, React, a gas sensor, an automatic valve and relays',
  logos: ['cplusplus', 'nodejs', 'react'],
  Scene: lazy(() => import('./Leak.jsx')),
  steps: [
    { title: 'Detect', text: 'Checks the kitchen and pipes nonstop for LPG or CNG gas leaks.' },
    { title: 'Shut & vent', text: 'Closes the gas regulator automatically and turns on the exhaust fan to clear the gas outside.' },
    { title: 'Cut power', text: 'Trips the house electrical line right away so no switch or spark can ignite the room.' },
    { title: 'Call & notify', text: 'Sends a push notification and places an emergency call straight to your phone.' },
  ],
}
