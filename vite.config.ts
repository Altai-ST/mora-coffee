import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// BASE_PATH задаётся при сборке для GitHub Pages (/mora-coffee/); по умолчанию сайт работает из корня домена
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
})
