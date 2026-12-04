import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Monorepo: mantém o cache no node_modules da raiz, evitando criar
  // um node_modules dentro de FRONTEND/web.
  cacheDir: '../../node_modules/.vite/web',
})
