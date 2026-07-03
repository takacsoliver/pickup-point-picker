/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // az API csak a localhost:3000 referrert engedi, ezért fix a dev port
    port: 3000,
    host: true,
  },
  preview: {
    port: 3000,
    host: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./test/setup.ts'],
    // config.ts .env nélküli betöltése miatt (pl. CI-ban) kell
    env: {
      VITE_GRAPHQL_ENDPOINT: 'https://example.test/graphql',
      VITE_SESSION_ID: 'test-session',
      VITE_NOMINATIM_ENDPOINT: 'https://example.test/search',
    },
  },
})
