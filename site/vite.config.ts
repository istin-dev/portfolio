import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // the 3D chunk (three + R3F + drei) is lazy-loaded on purpose
  build: { chunkSizeWarningLimit: 1000 },
})
