/* How I design, one principle at a time. `word` is for everyone, `pattern` is the name an
   engineer looks for, `scene` is the moving picture (a file in src/system).
   To add one, add an entry here and its picture to SCENES in src/system/index.js. */
export const SYSTEM = [
  { word: 'Split', pattern: 'MVVM', text: 'Change the screen. Nothing else breaks.', scene: 'mvvm' },
  { word: 'Isolate', pattern: 'Microservices', text: 'One part fails. The rest keep running.', scene: 'services' },
  { word: 'Layer', pattern: 'Overlays', text: 'Many layers. One clear screen.', scene: 'overlay' },
  { word: 'Plug in', pattern: 'Adapters', text: 'New device. Same app.', scene: 'adapters' },
]
