import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'logo192.png', 'logo512.png'],
      manifest: {
        name: 'JarvisEdu — Assistant éducatif',
        short_name: 'JarvisEdu',
        description: 'Prototype JarvisEdu — assistant IA éducatif',
        theme_color: '#0f1720',
        background_color: '#0b1220',
        display: 'standalone',
        start_url: '.',
        icons: [
          { src: 'logo192.png', sizes: '192x192', type: 'image/png' },
          { src: 'logo512.png', sizes: '512x512', type: 'image/png' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
        globIgnores: ['**/node_modules/**/*', 'sw.js', 'workbox-*.js'],
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        runtimeCaching: [
          // Assets (JS/CSS/fonts) — Cache-First, max 30 days
          {
            urlPattern: /\.(js|css|woff|woff2)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'jarvis-assets-cache',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 30 * 24 * 60 * 60 // 30 days
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          // Images — Cache-First, max 7 days
          {
            urlPattern: /\.(png|jpg|jpeg|svg|gif)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'jarvis-images-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 7 * 24 * 60 * 60 // 7 days
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          // API calls (backend) — Network-First, max 5 minutes fallback cache
          {
            urlPattern: /^http:\/\/localhost:4000.*$/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'jarvis-api-cache',
              networkTimeoutSeconds: 5,
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 5 * 60 // 5 minutes
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          // HTML documents — Network-First, fallback to cached
          {
            urlPattern: /\.html$/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'jarvis-pages-cache',
              networkTimeoutSeconds: 3,
              expiration: {
                maxAgeSeconds: 24 * 60 * 60 // 1 day
              }
            }
          }
        ],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/admin\//]
      }
    })
  ],
  test: {
    globals: true,
    environment: 'jsdom',
  },
});
