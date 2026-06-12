import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // TF.js is loaded via CDN script tag in index.html — NOT bundled by Vite.
  // This sidesteps all CJS/ESM compatibility issues with @tensorflow/tfjs.
  server: {
    allowedHosts: ['wages-renovate-salutary.ngrok-free.dev']
  }
})
