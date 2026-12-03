import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Local AI recommendation proxy (see server/index.js). Keeps the ICA key server-side.
      '/api': 'http://127.0.0.1:8787',
    },
  },
})
