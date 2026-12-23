import dexterix from '../photos/dexterix.webp'
import trade from '../photos/trade-show.webp'
import sih from '../photos/sih.webp'
import lead from '../photos/team-lead.webp'
import yukti from '../photos/yukti.webp'
import mentor from '../photos/mentor.webp'
import judge from '../photos/judge.webp'

/* One screen each, in the order they happened. To add or remove one, edit this list only:
   the scroll length and the drone's stops follow it.

   title  the result, one short line per row
   line   what it was (leave out if the title says it all)
   say    what the drone says there
   tall   the photo is upright
   focus  which part of the photo to keep when it is cropped (x% y%) */
export const WINS = [
  { photo: dexterix, tall: true, focus: '50% 30%', title: ['First', 'hackathon.', 'First win.'], line: 'Dexterix 4.0. 144 teams.', say: 'It started here.', alt: 'Ranjan holding the Dexterix 4.0 winner’s cheque' },
  { photo: trade, focus: '50% 50%', title: ['Then', 'first', 'place.'], line: 'Hackathon at UP International Trade Show, with Vaayu.', say: 'New team. Another win.', alt: 'The team receiving the first-place award on stage' },
  { photo: sih, focus: '50% 30%', title: ['National', 'winners.'], line: 'Smart India Hackathon 2024.', say: 'Won again. All of India.', alt: 'The Sky Guardians team with the Smart India Hackathon trophy and cheque' },
  { photo: lead, tall: true, focus: '50% 40%', title: ['I led', 'that team.'], say: 'Six of us.', alt: 'Ranjan holding the trophy beside the board that names them team lead' },
  { photo: yukti, focus: '50% 60%', title: ['Selected', 'for round', 'two.'], line: 'Yukti Innovation, national level.', say: 'Vaayu goes national.', alt: 'Ranjan at the Vaayu stand with the drone' },
]

/* After the wins: back at the first hackathon, on the other side of the table. */
export const MENTOR = {
  title: ['Won it.', 'Came back', 'to judge it.'],
  line: 'Mentor and judge, Dexterix 5.0.',
  photos: [
    { photo: mentor, focus: '62% 25%', caption: 'Mentor', alt: 'Ranjan helping a student team at their laptop' },
    { photo: judge, focus: '50% 25%', caption: 'Judge', alt: 'Ranjan receiving a plaque at Dexterix 5.0' },
  ],
}

/* Each win holds for 1, then takes SWAP to change to the next. */
export const SWAP = 0.6
export const LENGTH = WINS.length + (WINS.length - 1) * SWAP
export const winAt = (i) => (i * (1 + SWAP) + 0.5) / LENGTH
