import { stopAt } from './profile.js'
import { WINS, winAt } from './wins.js'

/* What the plane does on the tour, in order. To change the tour, edit this list only.

   stop   the section it is in (its id on the page)
   at     how far through that section, 0 to 1
   card   instead of `at`: stop where this project's card fills the screen
   say    a short line about what is on screen (leave out to fly quietly)
   point  what it is talking about: a data-point name. The plane flies level with it.
   from   how its branch line reaches that thing: 'side' or 'top'
   spot   where it waits when it points at nothing: 'high' or 'low' ('land' to finish)
   red    the screen is red here, so the line turns white
   fly    seconds to scroll there when the tour is playing itself
   hold   seconds to wait there, so people can read */
export const GUIDE = [
  { stop: 'about', at: 0.08, spot: 'high', say: 'Follow me.', fly: 2, hold: 2.2 },
  { stop: 'about', at: 0.32, say: 'Team first.', point: 'proof-1', from: 'side', fly: 1.6, hold: 2.8 },
  { stop: 'about', at: 0.58, say: 'Plan first. Code second.', point: 'proof-2', from: 'side', fly: 1.6, hold: 2.4 },
  { stop: 'about', at: 1, red: true, say: 'Then build it.', point: 'proof-3', from: 'side', fly: 1.8, hold: 2.2 },
  { stop: 'system', at: 0.12, say: 'New screen. Same app.', point: 'design', from: 'side', fly: 1.8, hold: 4.6 },
  { stop: 'system', at: 0.38, say: 'One stops. Five keep going.', point: 'design', from: 'side', fly: 1.3, hold: 4.4 },
  { stop: 'system', at: 0.63, say: 'Watch them fold.', point: 'design', from: 'side', fly: 1.3, hold: 4.4 },
  { stop: 'system', at: 0.9, say: 'Just plugged in.', point: 'design', from: 'side', fly: 1.3, hold: 4.2 },
  { stop: 'skills', at: 0, say: 'Leading comes first.', point: 'skill-0', from: 'side', fly: 1.8, hold: 1.2 },
  { stop: 'skills', at: 0.5, say: 'Then the tools.', point: 'skill-4', from: 'side', fly: 4, hold: 0.8 },
  { stop: 'skills', at: 0.95, spot: 'low', fly: 3, hold: 0.4 },
  { stop: 'work', at: 0, spot: 'low', say: 'Now, the projects.', fly: 2, hold: 0.8 },
  { stop: 'work', card: 'skynet', say: 'One click, and I fly.', point: 'project-skynet', from: 'top', fly: 2, hold: 2.6 },
  { stop: 'work', card: 'vaayu', say: 'Press any picture.', point: 'project-vaayu', from: 'side', fly: 2.6, hold: 2.4 },
  { stop: 'work', at: 1, spot: 'low', fly: 2.6, hold: 1 },
  { stop: 'journey', at: stopAt(0), spot: 'low', say: 'It started with a team.', fly: 2, hold: 1.8 },
  { stop: 'journey', at: stopAt(1), spot: 'low', say: 'That team won.', fly: 1.8, hold: 1.8 },
  { stop: 'journey', at: stopAt(2), spot: 'low', fly: 1.8, hold: 2 },
  { stop: 'journey', at: stopAt(3), spot: 'low', say: 'Leading again.', fly: 1.8, hold: 1.8 },
  { stop: 'voices', at: 0.4, say: 'Real people. Real posts.', point: 'voice-1', from: 'side', fly: 2.4, hold: 3.4 },
  { stop: 'voices', at: 1, say: 'Click one. See the post.', point: 'voice-3', from: 'side', fly: 2.4, hold: 3 },
  ...WINS.map((w, i) => ({ stop: 'wins', at: winAt(i), say: w.say, point: `win-${i}`, from: 'side', fly: 1.9, hold: 2.4 })),
  { stop: 'mentor', at: 0, say: 'Now they help others win.', point: 'mentor-line', from: 'side', fly: 2, hold: 2.2 },
  { stop: 'mentor', at: 1, say: 'Same hackathon. New seat.', point: 'mentor-judge', from: 'side', fly: 1.8, hold: 2.4 },
  { stop: 'contact', at: 1, spot: 'land', red: true, say: 'That was the tour. Say hello!', fly: 2, hold: 0 },
]

/* What it says when someone clicks it, one line per click. */
export const MORE = {
  about: ['Smart India Hackathon. National winners.', 'Now: Skynet’s pilot screen, at DronesTechLab.'],
  wins: ['Dexterix: 36 hours. 144 teams.', 'Smart India Hackathon: one lakh rupees.', 'They got in on a wild card. Then won.'],
  mentor: ['Dexterix 4.0: winner. Dexterix 5.0: judge.'],
  system: ['Small parts. Easy to change.', 'Easy to change means cheap to grow.'],
  skills: ['Skynet: C++ and Qt.', 'Vaayu: React and Electron.'],
  work: ['Skynet: what Mission Planner does, made easy.', 'The flight data recorder is its own project.', 'Two of these won hackathons.'],
  journey: ['Lead. Engineer. Lead again.'],
  voices: ['Real comments, from LinkedIn.'],
  contact: ['Copy email. One second.'],
}
