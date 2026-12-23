/* What the site says about you. Projects live in src/projects, one folder each. */

export const PERSON = {
  name: 'Ranjan Gupta',
  email: 'ranjan101.works@gmail.com',
  github: 'https://github.com/Ranjangupta550',
  linkedin: 'https://www.linkedin.com/in/ranjan-gupta-1a1b13250/',
  /* Asked first, before the name. The roles are the answer. */
  question: ['Looking for', 'an engineer', 'who can lead?'],
  roles: ['Team lead', 'Software architect', 'Developer'],
}

/* The order answers what someone hiring asks, in the order they ask it: who is this,
   what can they do, can they prove it, how did they get here, how do I reach them. */
export const STOPS = [
  { id: 'about', name: 'What I do' },
  { id: 'system', name: 'How I design' },
  { id: 'skills', name: 'What I can do' },
  { id: 'work', name: 'My projects' },
  { id: 'journey', name: 'My journey' },
  { id: 'voices', name: 'What they say' },
  { id: 'wins', name: 'What I won' },
  { id: 'contact', name: 'Say hello' },
]

/* One big line at a time, each with its evidence underneath. */
export const ABOUT = [
  { line: 'I’m Ranjan.', proof: 'I lead teams. I build software.' },
  { line: 'I led.\nWe won.', proof: 'UP Trade Show. Smart India Hackathon.' },
  { line: 'I design the system.', proof: 'Every part, before any code.' },
  { line: 'Then I\nbuild it.', proof: 'From first sketch to real flight.' },
]

export const JOURNEY = [
  { title: 'First product', text: 'I led six people. We built Vaayu.' },
  { title: 'Then we won', text: 'UP Trade Show. Then Smart India Hackathon.' },
  { title: 'First job', text: 'Sidak Defence. A control app and a sensor network.' },
  { title: 'Leading again', text: 'I lead Skynet’s pilot screen, at DronesTechLab.' },
]

/* Each stop holds for 1, then takes MOVE to slide to the next. */
export const MOVE = 0.8
export const TRIP = JOURNEY.length + (JOURNEY.length - 1) * MOVE
export const stopAt = (i) => (i * (1 + MOVE) + 0.5) / TRIP

/* The first three are backed by a project, the rest by the tools used. */
export const SKILLS = [
  { name: 'Team leadership', tools: 'Team Vaayu. Skynet’s pilot screen.' },
  { name: 'System design', tools: 'What goes where, and why.' },
  { name: 'Architecture', tools: 'MVVM, microservices, overlays, adapters' },
  { name: 'Full-stack web', tools: 'React, JavaScript, Node.js, Python, MongoDB, MySQL', logos: ['react', 'javascript', 'nodejs', 'python', 'mongodb', 'mysql'] },
  { name: 'Desktop apps', tools: 'C++, Qt 6, QML, Electron', logos: ['cplusplus', 'qt', 'electron'] },
  { name: 'Maps and GIS', tools: 'ArcGIS Maps SDK, map layers, live tracking', logos: ['gis'] },
  { name: 'Interface design', tools: 'Figma, user flows, design systems', logos: ['figma'] },
  { name: 'Embedded Linux', tools: 'C++, systemd, Raspberry Pi', logos: ['linux', 'cplusplus', 'raspberrypi'] },
  { name: 'Drone systems', tools: 'Autopilots: ArduPilot, PX4. Their language: MAVLink.' },
]

export const BAND = [
  ['cplusplus', 'C++'], ['javascript', 'JavaScript'], ['nodejs', 'Node.js'], ['vscode', 'VS Code'], ['react', 'React'],
  ['python', 'Python'], ['qt', 'Qt'], ['linux', 'Linux'], ['gis', 'ArcGIS'], ['figma', 'Figma'], ['mongodb', 'MongoDB'],
]
