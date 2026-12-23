import cover from './cover.webp'

export default {
  id: 'gas',
  name: 'Gas alert',
  tag: 'Dexterix hackathon winner',
  line: 'It smells gas. It texts you.',
  part: 'My first hackathon.',
  cover,
  stack: 'a gas sensor, a small control board and text alerts',
  steps: [
    { title: 'Smell', text: 'Checks the room, nonstop.', focus: [25, 63, 2.1] },
    { title: 'Tell', text: 'Gas rises. You get a text.', focus: [68, 36, 1.9] },
  ],
}
