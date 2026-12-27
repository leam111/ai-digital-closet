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
    // makes the site installable: it writes manifest.webmanifest during the build
    VitePWA({
      // the service worker is switched on in a later step
      injectRegister: false,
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
