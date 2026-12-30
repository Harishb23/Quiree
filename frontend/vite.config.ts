/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const apiTarget = process.env.VITE_DEV_API_TARGET ?? 'http://localhost:5080'

export default defineConfig(({ mode }) => {
  // Vercel has no API of its own: without the address every request would end in a 404 there.
  if (process.env.VERCEL && !loadEnv(mode, process.cwd(), 'VITE_').VITE_API_URL) {
    throw new Error('Set VITE_API_URL (for example https://api.example.com) in the Vercel project settings, then deploy again.')
  }

  return {
    plugins: [react()],
    server: {
      port: 5175,
      strictPort: true,
      proxy: {
        '/api': { target: apiTarget, changeOrigin: true },
        '/uploads': { target: apiTarget, changeOrigin: true },
      },
    },
    css: {
      preprocessorOptions: {
        scss: { api: 'modern-compiler' },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      testTimeout: 20000,
      css: { modules: { classNameStrategy: 'non-scoped' } },
    },
  }
})
