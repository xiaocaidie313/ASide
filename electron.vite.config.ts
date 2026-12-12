import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'
import type { Plugin } from 'vite'

const rendererCsp: Plugin = {
  name: 'aside-renderer-csp',
  transformIndexHtml: {
    order: 'post',
    handler(_html, { server }) {
      const policy = [
        "default-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
        "img-src 'self' data:",
        "font-src 'self'",
        server ? "script-src 'self' 'unsafe-inline'" : "script-src 'self'",
        server ? "style-src 'self' 'unsafe-inline'" : "style-src 'self'",
        server ? "connect-src 'self' ws://127.0.0.1:*" : "connect-src 'none'"
      ]

      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: policy.join('; ') },
          injectTo: 'head-prepend'
        }
      ]
    }
  }
}

export default defineConfig({
  main: {},
  preload: {
    build: {
      rolldownOptions: {
        // Electron's sandboxed preload runs as CommonJS even though the main process uses ESM.
        output: { format: 'cjs', entryFileNames: 'index.cjs' }
      }
    }
  },
  renderer: {
    resolve: {
      alias: { '@': resolve(import.meta.dirname, 'src/renderer/src') }
    },
    server: { host: '127.0.0.1' },
    plugins: [rendererCsp, react(), tailwindcss()]
  }
})
