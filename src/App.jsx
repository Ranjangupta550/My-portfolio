import { useSmoothScroll } from './lib/scroll.js'
import Embers from './ui/Embers.jsx'
import Loader from './ui/Loader.jsx'
import PointerEffect from './ui/PointerEffect.jsx'
import TourBar from './ui/TourBar.jsx'
import Guide from './guide/Guide.jsx'
import { useSteps } from './guide/useSteps.js'
import Hero from './sections/Hero.jsx'
import About from './sections/About.jsx'
import System from './sections/System.jsx'
import Voices from './sections/Voices.jsx'
import Wins from './sections/Wins.jsx'
import Mentor from './sections/Mentor.jsx'
import Journey from './sections/Journey.jsx'
import Skills from './sections/Skills.jsx'
import Work from './sections/Work.jsx'
import Contact from './sections/Contact.jsx'

/* The page is a tour: each section is one stop, in the order of STOPS in content/profile.js. */
export default function App() {
  useSmoothScroll()
  useSteps()
  return (
    <>
      <Embers />
      <main className="relative z-10">
        <Hero />
        <About />
        <System />
        <Skills />
        <Work />
        <Journey />
        <Voices />
        <Wins />
        <Mentor />
        <Contact />
      </main>
      <Guide />
      <TourBar />
      <PointerEffect />
      <Loader />
    </>
  )
}
