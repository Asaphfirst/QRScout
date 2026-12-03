import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// https://vitejs.dev/config/
export default defineConfig({
  base: '/QRScout/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      manifest: false,
      workbox: {
        // Only the app itself is downloaded up front. The ~1,500 one-per-icon
        // files (loaded only by the optional action tracker input) are left
        // out, so an update is small and finishes quickly on a slow connection.
        globPatterns: [
          '**/*.{css,html,ico,png,svg,json,woff,woff2}',
          'assets/index-*.js',
          'assets/DynamicIcon-*.js',
        ],
        // The design mock-up page lives beside the app. Keep it out of the
        // offline cache and stop the app's own page replacing it.
        globIgnores: ['mockup/**'],
        navigateFallbackDenylist: [/\/mockup\//],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  assetsInclude: ['assets/**/*'],
});
