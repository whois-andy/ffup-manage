import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The site lives at https://whois-andy.github.io/ffup-manage/
export default defineConfig({
  base: '/ffup-manage/',
  plugins: [react()],
})
