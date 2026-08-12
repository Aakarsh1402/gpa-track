import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// base: './' makes the production build use relative asset paths, so the
// built dist/index.html also works when opened directly via file://.
export default defineConfig({
  base: './',
  plugins: [react()],
})
