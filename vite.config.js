import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { sharedSw } from '@lulushu12/la-shared/vite/swPlugin.js'

// Two build targets share this config:
//   `vite build`                 → GitHub Pages, served from /Chess/
//   `vite build --mode android`  → Capacitor, served from the WebView root
// The Android WebView serves the bundled assets from the origin root, so the
// Pages sub-path would 404 there; relative URLs work in both places.
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    sharedSw({
      name: 'chess',
      cacheOnly: [/\/engine\//, /\/games\/ev\//],
      skipPrecache: [/\.nnue$/, /\/games\/ev\//],
    }),
  ],
  define: {
    // Stamped at build time so Settings can show which build is installed:
    // there's no store to ask, so the APK has to carry its own identity.
    __BUILD_ID__: JSON.stringify((process.env.GITHUB_SHA || "").slice(0, 7) || "local"),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
    // Same number the APK's versionCode gets (android/app/build.gradle). Only
    // the APK workflow's run counter means anything; the web build has none.
    __APP_VERSION__: JSON.stringify(
      mode === 'android' && process.env.GITHUB_RUN_NUMBER ? `1.${process.env.GITHUB_RUN_NUMBER}` : ''
    ),
  },
  base: mode === 'android' ? './' : '/Chess/',
  resolve: {
    alias: { '@shared': path.resolve(__dirname, 'node_modules/@lulushu12/la-shared/src') },
    dedupe: ['react', 'react-dom', '@capacitor/core', '@capacitor/app', '@capacitor/local-notifications'],
  },
  // @shared is app source that happens to live in node_modules: serve it
  // as-is in dev rather than pre-bundling it, so every shared module loads
  // once and sees this app's import.meta.env.
  optimizeDeps: { exclude: ['@shared', '@lulushu12/la-shared'] },
}))
