import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Colors of the installed app, taken from the project CSS:
// --rose (#d94b8c) is the accent, --paper (#fbf7f4) is the cream page background.
const ROSE = '#d94b8c'
const CREAM = '#fbf7f4'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // makes the site installable: it writes manifest.webmanifest and the service worker (sw.js)
    VitePWA({
      // a new deploy installs the new service worker right away (no "update?" popup)
      registerType: 'autoUpdate',
      // adds a small registerSW.js script to index.html, no change in the React code
      injectRegister: 'script-defer',
      // extra files from web/public to keep for repeat visits (the manifest icons are added automatically)
      includeAssets: ['icons/favicon.svg', 'icons/favicon-32.png', 'icons/apple-touch-icon.png'],
      workbox: {
        // PRECACHE: only the built app files. The demo pictures and the video are not
        // precached (they are big and are only needed on some pages).
        globPatterns: ['**/*.{js,css,html,woff,woff2}'],
        // there are NO runtime caching rules on purpose: a request that matches no rule
        // is not touched by the service worker and goes to the network as usual.
        // That covers the API (VITE_API_URL), Supabase (login, data, storage, cutout
        // pictures), Google Fonts and every request with an Authorization header.
        runtimeCaching: [],
        // opening or refreshing /closet, /looks or an unknown address loads the app,
        // and React Router shows the right page (or the 404 page)
        navigateFallback: 'index.html',
        // ...but not for real files such as /cher-cutout.png or /icons.svg
        navigateFallbackDenylist: [/\.[a-z0-9]+$/i],
        // a new deploy: the new service worker takes over at once and deletes the old files
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
      },
      manifest: {
        name: 'AI Digital Closet',
        short_name: 'Digital Closet',
        description:
          'Your wardrobe as an app: upload your clothes, shuffle outfits, save looks and ask an AI stylist what to wear.',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        theme_color: ROSE,
        background_color: CREAM,
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
