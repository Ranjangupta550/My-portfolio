import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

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
  plugins: [react(), tailwindcss(), inlineStyles],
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
