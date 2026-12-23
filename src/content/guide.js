import { stopAt } from './profile.js'
import { WINS, winAt } from './wins.js'

/* What the plane does on the tour, in order. To change the tour, edit this list only.

   stop   the section it is in (its id on the page)
   at     how far through that section, 0 to 1
   card   instead of `at`: stop where this project's card fills the screen
   say    a short line about what is on screen (leave out to fly quietly)
   point  what it is talking about: a data-point name. A branch leaves the line there.
   from   how the branch reaches that thing: 'side' or 'top'
   red    the screen is red here, so the line turns white
   fly    seconds to scroll there when the tour is playing itself
   hold   seconds to wait there, so people can read
   play   seconds the picture there needs to make its point. Someone scrolling by hand is
          kept that long, the first time only. */
export const GUIDE = [
  { stop: 'about', at: 0.1, say: 'Follow me. I land at 100%.', point: 'proof-0', from: 'side', fly: 1.8, hold: 2 },
  { stop: 'about', at: 0.34, say: 'I should know.', point: 'proof-1', from: 'side', fly: 1.5, hold: 1.8 },
  { stop: 'about', at: 0.6, say: 'Team first.', point: 'proof-2', from: 'side', fly: 1.5, hold: 1.8 },
  { stop: 'about', at: 0.95, red: true, say: 'Meet Ranjan.', point: 'proof-3', from: 'side', fly: 2.4, hold: 2 },
  { stop: 'system', at: 0.12, play: 2, say: 'New screen. Same app.', point: 'design', from: 'side', fly: 1.5, hold: 2.7 },
  { stop: 'system', at: 0.38, play: 1.5, say: 'One stops. Five keep going.', point: 'design', from: 'side', fly: 1.1, hold: 2.6 },
  { stop: 'system', at: 0.63, play: 1.7, say: 'Watch them fold.', point: 'design', from: 'side', fly: 1.1, hold: 2.6 },
  { stop: 'system', at: 0.9, play: 1.6, say: 'Just plugged in.', point: 'design', from: 'side', fly: 1.1, hold: 2.5 },
  { stop: 'skills', at: 0, say: 'Leading comes first.', point: 'skill-0', from: 'side', fly: 1.4, hold: 1 },
  { stop: 'skills', at: 0.5, say: 'Then the tools.', point: 'skill-4', from: 'side', fly: 2.8, hold: 0.6 },
  { stop: 'skills', at: 0.95, fly: 2, hold: 0.3 },
  { stop: 'work', at: 0, say: 'Now, the projects.', fly: 1.6, hold: 0.6 },
  { stop: 'work', card: 'skynet', say: 'One click, and I fly.', point: 'project-skynet', from: 'top', fly: 1.6, hold: 2 },
  { stop: 'work', card: 'vaayu', say: 'Press any picture.', point: 'project-vaayu', from: 'side', fly: 2, hold: 1.8 },
  { stop: 'work', at: 1, fly: 2, hold: 0.8 },
  { stop: 'journey', at: stopAt(0), say: 'It started with a team.', fly: 1.6, hold: 1.4 },
  { stop: 'journey', at: stopAt(1), say: 'That team won.', fly: 1.4, hold: 1.4 },
  { stop: 'journey', at: stopAt(2), fly: 1.4, hold: 1.6 },
  { stop: 'journey', at: stopAt(3), say: 'Zero to beta.', fly: 1.4, hold: 1.4 },
  { stop: 'voices', at: 0, say: 'Real people. Real posts.', point: 'voices', from: 'side', fly: 1.8, hold: 4 },
  ...WINS.map((w, i) => ({ stop: 'wins', at: winAt(i), say: w.say, point: `win-${i}`, from: 'side', fly: 1.5, hold: 1.8 })),
  { stop: 'mentor', at: 0, say: 'Now they help others win.', point: 'mentor-line', from: 'side', fly: 1.6, hold: 1.8 },
  { stop: 'mentor', at: 1, say: 'Same hackathon. New seat.', point: 'mentor-judge', from: 'side', fly: 1.4, hold: 1.8 },
  { stop: 'contact', at: 1, red: true, say: 'Landed. Say hello!', fly: 1.6, hold: 0 },
]

/* What it says when someone clicks it, one line per click. */
export const MORE = {
  about: ['Smart India Hackathon. National winners.', 'Now: Skynet’s desktop app, at DronesTechLab.'],
  wins: ['Dexterix: 36 hours. 144 teams.', 'Smart India Hackathon: one lakh rupees.', 'They got in on a wild card. Then won.'],
  mentor: ['Dexterix 4.0: winner. Dexterix 5.0: judge.'],
  system: ['Small parts. Easy to change.', 'Easy to change means cheap to grow.'],
  skills: ['Skynet: C++ and Qt.', 'Vaayu: React and Electron.'],
  work: ['Skynet: what Mission Planner does, made easy.', 'The flight data recorder is its own project.', 'Two of these won hackathons.'],
  journey: ['Now a team works on that app.'],
  voices: ['Real comments, from LinkedIn.'],
  contact: ['Copy email. One second.'],
}
