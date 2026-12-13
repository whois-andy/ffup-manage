import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// The site lives at https://whois-andy.github.io/ffup-manage/
export default defineConfig({
  base: '/ffup-manage/',
  plugins: [
    react(),
    // Keeps the app (and the product pictures) on the phone so it opens without internet.
    VitePWA({
      registerType: 'autoUpdate',
      manifest: false, // we ship our own public/manifest.webmanifest
      injectRegister: 'auto',
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,webmanifest}'],
        navigateFallback: '/ffup-manage/index.html',
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // pictures uploaded in the app (Supabase storage) and the product pictures with ?v=
            urlPattern: ({ url }) =>
              url.pathname.includes('/storage/v1/object/public/') || url.pathname.includes('/ffup-manage/products/'),
            handler: 'CacheFirst',
            options: { cacheName: 'product-pictures', expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 60 } },
          },
        ],
      },
    }),
  ],
})
