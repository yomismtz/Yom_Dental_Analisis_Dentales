import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // GitHub Pages publica el sitio bajo /PackAanlisisDentales/; Vercel conserva la raíz /.
  base: process.env.GITHUB_PAGES === 'true' ? '/PackAanlisisDentales/' : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['avis-icon.svg', 'avis-logo.svg', 'avis-slogan.svg', 'avis-colibri.svg'],
      manifest: {
        name: 'AVIS · Análisis Odontológico Integral',
        short_name: 'AVIS',
        description: 'Observa • Analiza • Integra',
        theme_color: '#48263F',
        background_color: '#FFFFFF',
        display: 'standalone',
        start_url: './',
        icons: [{ src: 'avis-icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }]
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
        ],
      },
    }),
  ],
  server: { host: '0.0.0.0' }
});
