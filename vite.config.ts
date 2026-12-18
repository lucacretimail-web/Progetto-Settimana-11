import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Vite e Vitest: i test girano in jsdom, coi globali di Vitest e i matcher di jest-dom (slide W10-D4)
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
})
