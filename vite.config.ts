/// <reference types="node" />
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'
import { fileURLToPath } from 'url'
import { agentFilesPlugin } from './tooling/agent-files/vitePlugin.ts'
import { buildNotFoundPage } from './tooling/hosting/notFoundPage.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [
    react(),
    agentFilesPlugin({ extraAssets: ({ indexHtml }) => [buildNotFoundPage(indexHtml)] }),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      devOptions: {
        enabled: true,
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}', '**/*-256.webp'],
        // The social cover is only read by crawlers; precaching it would add 248 KB to every install.
        globIgnores: ['og-cover.png'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/pokeapi\.co\/api\/v2\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'pokeapi-cache',
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 },
              cacheableResponse: { statuses: [0, 200] },
              networkTimeoutSeconds: 10,
            },
          },
          {
            // The seed cards are precached; this covers the full artwork and every sound on first use.
            urlPattern: ({ url }) =>
              url.origin === self.location.origin && /^\/(?:pokemon|sounds)\//.test(url.pathname),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'local-media',
              expiration: { maxEntries: 64, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      manifest: {
        name: 'Pokédex',
        short_name: 'Pokédex',
        description: 'Pokédex React - Search Pokémon, types and evolutions',
        theme_color: '#ef4444',
        background_color: '#0f172a',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: '/favicon.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pokeball.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 500,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // React, TanStack Query and Headless UI change only on upgrades, so their chunks stay cached across deploys.
            {
              name: 'react-vendor',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 20,
            },
            {
              name: 'query-vendor',
              test: /[\\/]node_modules[\\/]@tanstack[\\/]/,
              priority: 15,
            },
            {
              name: 'ui-vendor',
              test: /[\\/]node_modules[\\/](@headlessui|@heroicons)[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
  test: {
    globals: true,
    expect: { requireAssertions: true },
    allowOnly: false,
    // A test is a .test.ts or .test.tsx file, the one suffix the lint reads as a test, and the lint refuses
    // one that no include here takes: a new include goes to the lint too, as extraVitestTests of
    // createFsdConfig in eslint.config.js.
    projects: [
      {
        extends: true,
        test: {
          name: 'app',
          include: ['src/**/*.test.{ts,tsx}', 'eslint.config.test.ts'],
          environment: 'jsdom',
          setupFiles: ['src/shared/test/setup.ts'],
          // Vitest hands a test an empty string for any stylesheet it is not told to keep, `?raw` included:
          // the tests that read the global stylesheet would then pass over nothing.
          css: { include: [/\/src\/app\/index\.css/] },
        },
      },
      {
        extends: true,
        test: {
          name: 'tooling',
          include: ['tooling/**/*.test.ts'],
          environment: 'node',
        },
      },
    ],
  },
})
