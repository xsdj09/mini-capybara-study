import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const root = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        "closing-screen": resolve(root, 'pages/closing-screen/index.html'),
        "goose-question": resolve(root, 'pages/goose-question/index.html'),
        "mini-capybara-study": resolve(root, 'pages/mini-capybara-study/index.html'),
        "privacy": resolve(root, 'pages/privacy/index.html'),
        "title-screen": resolve(root, 'pages/title-screen/index.html'),
        "your-cards": resolve(root, 'pages/your-cards/index.html'),
      },
    },
  },
})
