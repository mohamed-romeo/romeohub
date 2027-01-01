import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The site is a single-page app: every route is rendered from the URL, so the host
// only has to serve index.html for unknown paths (see public/_redirects).
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'build-assets',
  },
})
