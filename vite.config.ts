import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@kalam/cutoff-calculator': resolve(root, 'packages/cutoff-calculator/src/index.ts'),
    },
  },
  build: {
    rollupOptions: {
      input: {
        home: resolve(root, 'index.html'),
        about: resolve(root, 'about.html'),
        services: resolve(root, 'services.html'),
        courses: resolve(root, 'courses.html'),
        allCourses: resolve(root, 'all-courses.html'),
        colleges: resolve(root, 'colleges.html'),
        contact: resolve(root, 'contact.html'),
        cutoff: resolve(root, 'cutoff-calculator.html'),
      },
    },
  },
})
