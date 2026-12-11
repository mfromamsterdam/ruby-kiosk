import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dev server is reachable from other devices on the network (your iPad):
// run `npm run dev` and open the "Network" address it prints.
export default defineConfig({
  plugins: [react()],
  // Relative paths so the build also works inside a native wrapper (Capacitor).
  base: './',
  server: {
    host: true,
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: true,
    port: 4173,
    strictPort: true,
  },
  build: {
    target: 'safari16',
    assetsInlineLimit: 0,
    // Two pages: the kiosk (index.html) and the Bell lab playground (bell-lab.html).
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        bellLab: resolve(import.meta.dirname, 'bell-lab.html'),
      },
    },
  },
})
