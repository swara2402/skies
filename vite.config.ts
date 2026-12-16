import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // GitHub Pages serves this project from /skies/ (the repository name).
  base: '/skies/',
  plugins: [react()],
})
