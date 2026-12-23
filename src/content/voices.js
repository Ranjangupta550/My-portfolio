import mentor from '../photos/mentor.webp'
import sih from '../photos/sih.webp'
import dexterix from '../photos/dexterix.webp'
import skynet from '../projects/skynet/cover.webp'
import lakshya from '../photos/people/lakshya-solanki.webp'
import parveen from '../photos/people/parveen-mishra.webp'
import patel from '../photos/people/shekhar-patel.webp'

const POSTS = 'https://www.linkedin.com/posts/ranjan-gupta-1a1b13250_'

/* Real comments on my LinkedIn posts, word for word. "…" marks where one was cut short.
   Never write one yourself: every box opens the post, so anyone can check.

   post   what the post was about, so the comment makes sense
   photo  the picture shown for the post, and focus: which part to keep (x% y%)
   who    their name, how: who they are, face: their picture (leave out for initials) */
export const VOICES = [
  {
    post: 'I came back to Dexterix 5.0 to mentor.', photo: mentor, focus: '60% 40%', link: `${POSTS}dexterix5-mentorship-growth-ugcPost-7429965184473055232-eyLd/`,
    who: 'Lakshya Solanki', how: 'I mentored their team', face: lakshya, words: 'I learned a lot during the mentoring round Thank you for your valuable guidance…',
  },
  {
    post: 'Our drone control software flew in the field.', photo: skynet, focus: '50% 100%', link: `${POSTS}building-a-complete-ground-control-station-ugcPost-7462943139092275202-0k9c/`,
    who: 'Parveen Mishra', how: 'Founder, Pixliqe', face: parveen, words: '…the surprise is that you engineered the whole stack 100 percent in house…',
  },
  {
    post: 'We won Smart India Hackathon.', photo: sih, focus: '50% 35%', link: `${POSTS}from-disappointment-to-victory-team-sky-ugcPost-7273346009617883137-hfed/`,
    who: 'Shekhar Dahiya', how: 'Our mentor', words: 'Good Team work 💯',
  },
  {
    post: 'We won Dexterix 4.0.', photo: dexterix, focus: '50% 14%', link: `${POSTS}leakageabrbusters-dexterix-leakagebusters-ugcPost-7185839535908388865-AZW2/`,
    who: 'Shekhar Patel', how: 'Hackathon mentor', face: patel, words: 'It was wonderful experience with y’all',
  },
]
