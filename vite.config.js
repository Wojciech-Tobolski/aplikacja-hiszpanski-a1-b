import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Nazwa repozytorium = ścieżka na GitHub Pages
const base = process.env.VITE_BASE || '/aplikacja-hiszpanski-a1-b/'

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Español A1–B2',
        short_name: 'Español',
        description: 'Nauka hiszpańskich czasowników A1–B2',
        lang: 'pl',
        theme_color: '#c2410c',
        background_color: '#fff7ed',
        display: 'standalone',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallbackDenylist: [/^\/auth/],
      },
    }),
  ],
})
