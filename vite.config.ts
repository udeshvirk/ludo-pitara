import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// `--mode itch` builds the itch.io upload: relative asset paths (itch serves
// it from its own CDN folder) and no service worker (it can't install from
// itch's iframe). See scripts/build-itch.mjs.
export default defineConfig(({ mode }) => ({
  base: mode === 'itch' ? './' : '/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      disable: mode === 'itch',
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
      manifest: {
        // Stable identity for installs and the Android (TWA) app.
        id: '/',
        name: 'Ludo Pitara',
        short_name: 'Ludo Pitara',
        description: 'Free Ludo, Snakes & Ladders and Dice. No ads, plays offline.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        lang: 'en',
        categories: ['games', 'entertainment'],
        // Allow installed PWAs to rotate freely — wide layout handles
        // landscape on iPad, tablet/phone layouts handle portrait.
        orientation: 'any',
        background_color: '#190a2e',
        theme_color: '#190a2e',
        // Phone screenshots give Android Chrome its richer install sheet.
        screenshots: [
          { src: 'screenshots/ludo.png?v=340336a525', sizes: '585x1266', type: 'image/png', form_factor: 'narrow', label: 'Ludo' },
          { src: 'screenshots/snakes-and-ladders.png?v=4e5d64b9e4', sizes: '585x1266', type: 'image/png', form_factor: 'narrow', label: 'Snakes & Ladders' },
          { src: 'screenshots/game-select.png?v=6ee3f1cfc1', sizes: '585x1266', type: 'image/png', form_factor: 'narrow', label: 'Choose a game' },
        ],
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        // Marketing images aren't needed to play offline.
        globIgnores: ['og-image*.png', 'screenshots/**', 'privacy.html'],
        // Real pages outside the app: never answer them with the app shell.
        navigateFallbackDenylist: [/^\/privacy\.html/, /^\/\.well-known\//],
      },
    }),
  ],
}))
