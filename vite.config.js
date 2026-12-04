import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Strict CSP for the built page only (dev needs a websocket for hot reload).
// connect-src 'self': the built page can fetch only from its own address (the board file).
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'"

const cspPlugin = {
  name: 'build-csp',
  apply: 'build',
  transformIndexHtml(html) {
    return html.replace('<meta charset="utf-8" />',
      `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`)
  }
}

// base './' so dist/ works from any static server path (python -m http.server)
export default defineConfig({
  base: './',
  plugins: [vue(), cspPlugin],
  server: { port: 4301, strictPort: true },
  build: { assetsInlineLimit: 0 }
})
