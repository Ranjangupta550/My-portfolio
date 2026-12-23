import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/* The site's public address. LinkedIn and WhatsApp need it in full to show the preview
   picture, so change it here if the site ever gets another name. */
const SITE = 'https://ranjan-gupta.vercel.app'
const siteAddress = { name: 'site-address', transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%SITE%', SITE) } }

/* Puts the 10 KB of styles inside the page itself, so the first screen does not have to
   wait for a second download before it can show. */
const inlineStyles = {
  name: 'inline-styles',
  enforce: 'post',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html, { bundle }) => html.replace(/<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/g, (tag, file) => (bundle[file] ? `<style>${bundle[file].source}</style>` : tag)),
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), siteAddress, inlineStyles],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|scheduler)/ },
            { name: 'three-vendor', test: /node_modules[\\/](three|@react-three)/ },
            { name: 'motion-vendor', test: /node_modules[\\/](gsap|@gsap|motion|lenis)/ },
          ],
        },
      },
    },
  },
})
