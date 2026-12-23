import cover from './cover.webp'

export default {
  id: 'sensors',
  name: 'Sensor network',
  tag: 'Built at Sidak Defence',
  line: 'Many sensors. One live picture.',
  part: 'I built the app and the server.',
  cover,
  stack: 'Electron, Node.js, WebSocket',
  logos: ['electron', 'nodejs'],
  steps: [
    { title: 'Collect', text: 'Every sensor. All the time.', focus: [20, 60, 2.2] },
    { title: 'Combine', text: 'One server. Straight to the screen.', focus: [50, 40, 2] },
    { title: 'Grow', text: 'Plug in one more. It joins.', focus: [50, 48, 1.1] },
  ],
}
