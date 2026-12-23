import cover from './cover.webp'

export default {
  id: 'recorder',
  name: 'Flight data recorder',
  tag: 'iDEX defence project',
  line: 'A black box that sees.',
  part: 'Cameras record the flight. I design the system and its ground station.',
  cover,
  stack: 'Embedded Linux, C++, Qt 6, ArcGIS Maps SDK',
  logos: ['linux', 'cplusplus', 'qt', 'gis'],
  note: 'Company project. The code is private.',
  steps: [
    { title: 'One system', text: 'Cameras, recorder, ground station. Built for iDEX, India’s defence innovation programme.', focus: [75, 72, 1.7] },
    { title: 'Starts by itself', text: 'Power on. Recording.', focus: [27, 76, 2.1] },
    { title: 'Keeps time', text: 'Every picture, matched to its moment.', focus: [66, 62, 1.9] },
    { title: 'Stays locked', text: 'Only the ground team can open it.', focus: [66, 30, 1.7] },
  ],
}
