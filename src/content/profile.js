/* What the site says about you. Projects live in src/projects, one folder each. */

export const PERSON = {
  name: 'Ranjan Gupta',
  email: 'ranjan101.works@gmail.com',
  github: 'https://github.com/Ranjangupta550',
  linkedin: 'https://www.linkedin.com/in/ranjan-gupta-1a1b13250/',
  city: 'Kolkata, India',
  /* Paste the Google Drive share link of your resume here, once. The Resume buttons appear
     by themselves. For a new resume do not make a new link: in Drive, right-click the same
     file, Manage versions, Upload new version. */
  resume: 'https://drive.google.com/file/d/1sCcyMSfOKvGY_iIuEZswatLD5jv-CqCl/view?usp=sharing',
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

/* What someone hiring has on their mind, in the order they think of it. The visitor is the
   one speaking in `ask`, so each has an "I" or a "my" in it: without that it reads as if the
   site were questioning them. The last answer closes what the landing page opened with
   ("Looking for an engineer who can lead?"), and the face appears together with the name.
   art: a small moving picture (src/ui/Art.jsx) at the end of row number `after`, from 0. */
export const ABOUT = [
  { ask: 'Can you build what I need?', line: 'I design.\nI build.', art: 'app', after: 1, proof: 'Complete software, end to end.' },
  { ask: 'How do I know it works?', line: 'Drones\nfly on it.', art: 'drone', after: 0, proof: 'Skynet ground control station. I built the app from scratch: UI, architecture, code.' },
  { ask: 'Can you lead my team?', line: 'I led.\nWe won.', art: 'win', after: 0, proof: 'Three hackathons: Smart India, Dexterix 4.0, UP Trade Show.' },
  { ask: 'Who am I talking to?', line: 'I’m\nRanjan\nGupta.', proof: 'The software engineer you’re looking for.' },
]

export const JOURNEY = [
  { title: 'First product', text: 'I led six people. We built Vaayu.', product: 'Vaayu' },
  { title: 'Then we won', text: 'Two hackathons: UP Trade Show, then Smart India Hackathon.' },
  { title: 'Internship', text: 'Sidak Defence. Flight systems and control software.' },
  { title: 'First job', text: 'DronesTechLab. I took Skynet’s app from zero to beta in one year.' },
]

/* Each stop holds for 1, then takes MOVE to slide to the next. */
export const MOVE = 0.8
export const TRIP = JOURNEY.length + (JOURNEY.length - 1) * MOVE
export const stopAt = (i) => (i * (1 + MOVE) + 0.5) / TRIP

/* The first three are backed by a project, the rest by the tools used. */
export const SKILLS = [
  { name: 'Team leadership', tools: 'Team Vaayu. Skynet’s desktop app.' },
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
