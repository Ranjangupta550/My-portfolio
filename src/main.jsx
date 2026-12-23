import { startTransition } from 'react'
import { createRoot } from 'react-dom/client'
import "@fontsource-variable/big-shoulders/wght.css"
import "@fontsource-variable/host-grotesk"
import './index.css'
import App from './App.jsx'

/* Browsers reopen a reloaded page where it was left, halfway through the story. A reload
   starts from the beginning instead. A link to a section still opens that section. */
if (performance.getEntriesByType('navigation')[0]?.type === 'reload') {
  history.scrollRestoration = 'manual'
  history.replaceState(null, '', location.pathname + location.search)
  window.scrollTo(0, 0)
} else history.scrollRestoration = 'auto'

/* A transition lets React pause while it builds the page, so the loading screen keeps moving. */
const root = createRoot(document.getElementById('root'))
startTransition(() => root.render(<App />))
