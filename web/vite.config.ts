import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Im Entwicklungsmodus leitet Vite API- und Admin-Aufrufe an das lokale PocketBase weiter.
// In Produktion liefert PocketBase das gebaute Frontend selbst aus (gleiche Domain).
const pocketbase = 'http://127.0.0.1:8090'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: pocketbase, changeOrigin: true },
      '/_': { target: pocketbase, changeOrigin: true },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
})
