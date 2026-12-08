import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  envPrefix: ['VITE_', 'BACKEND_'],
  plugins: [
    tailwindcss(),
  ],
})