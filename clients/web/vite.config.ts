import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // GitHub Pages usa el nombre real del repositorio; Vercel conserva la raíz /.
  base: process.env.GITHUB_PAGES === 'true' ? '/Yom_Dental_Analisis_Dentales/' : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['Logotipo Yom Dental con Colibrí.png'],
      manifest: {
        name: 'Yom Dental: Análisis Dentales',
        short_name: 'Yom Dental',
        description: 'Herramientas de análisis odontológico y dental.',
        theme_color: '#48263F',
        background_color: '#FFFFFF',
        display: 'standalone',
        start_url: './',
        icons: [{ src: 'Logotipo Yom Dental con Colibrí.png', sizes: 'any', type: 'image/png', purpose: 'any' }]
      },
      workbox: {
        // Keep installation light: palette artwork and bird audio are
        // fetched only when needed, then cached for subsequent offline use.
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        globIgnores: ['**/birdAudio-*.js'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: ({ url }) =>
              url.origin === self.location.origin &&
              /(?:palette-birds|palette-logos)\/.*\.(?:png|jpe?g|webp)$/i.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'avis-palette-images',
              expiration: { maxEntries: 40, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          {
            // Cache the lazy bird-audio chunk and individual recordings after
            // first use, without increasing the initial precache payload.
            urlPattern: ({ url }) =>
              url.origin === self.location.origin &&
              (/\\/assets\\/birdAudio-[^/]+\\.js$/i.test(url.pathname) ||
                /\\/audioParts\\/[^/]+\\.(?:mp3|m4a|wav|ogg|aac)$/i.test(url.pathname)),
            handler: 'CacheFirst',
            options: {
              cacheName: 'avis-bird-audio',
              expiration: { maxEntries: 40, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
    }),
  ],
  server: { host: '0.0.0.0' }
});
