import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dns from 'node:dns'
import https from 'node:https'

// Some computers (like WSL) have a broken IPv6 route. Use IPv4 first so the connection to MangaDex works.
dns.setDefaultResultOrder('ipv4first')

// MangaDex does not allow direct calls from other websites (no CORS),
// so we send requests to "/mdx-api" and Vite forwards them to MangaDex.
const mangadexProxy = {
  '/mdx-api': {
    target: 'https://api.mangadex.org',
    changeOrigin: true,
    secure: true,
    agent: new https.Agent({ family: 4 }),
    rewrite: (path) => path.replace(/^\/mdx-api/, ''),
    configure: (proxy) => {
      // Send a clean request: no browser Origin/Referer, and a clear User-Agent.
      proxy.on('proxyReq', (proxyReq) => {
        proxyReq.removeHeader('origin')
        proxyReq.removeHeader('referer')
        proxyReq.setHeader('User-Agent', 'ComicsWorld/1.0 (student project)')
      })
      // These lines show in your terminal and help to find problems.
      proxy.on('proxyRes', (proxyRes, req) => {
        console.log('[MangaDex]', proxyRes.statusCode, req.url)
      })
      proxy.on('error', (err) => {
        console.log('[MangaDex proxy error]', err.code || err.message)
      })
    },
  },
}

// Loads MangaDex images (covers and chapter pages) through our own server.
// Only MangaDex addresses are allowed.
const ALLOWED_HOST = /(^|\.)mangadex\.(org|network)$/

async function imageHandler(req, res) {
  try {
    const target = new URL(new URL(req.url, 'http://localhost').searchParams.get('url'))
    if (target.protocol !== 'https:' || !ALLOWED_HOST.test(target.hostname)) {
      res.statusCode = 400
      return res.end('Not allowed')
    }
    const upstream = await fetch(target, { headers: { 'User-Agent': 'ComicsWorld/1.0 (student project)' } })
    if (upstream.status >= 400) console.log('[MangaDex image]', upstream.status, target.hostname)
    res.statusCode = upstream.status
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'image/jpeg')
    res.setHeader('Cache-Control', 'public, max-age=3600')
    res.end(Buffer.from(await upstream.arrayBuffer()))
  } catch (err) {
    console.log('[MangaDex image error]', err.cause?.code || err.message)
    res.statusCode = 502
    res.end('Image failed')
  }
}

const mangadexImageProxy = {
  name: 'mangadex-image-proxy',
   configureServer(server) {
    server.middlewares.use('/mdx-image', imageHandler)
  },
  configurePreviewServer(server) {
    server.middlewares.use('/mdx-image', imageHandler)
  },
}

export default defineConfig({
  plugins: [react(), mangadexImageProxy],
  server: { proxy: mangadexProxy },
  preview: { proxy: mangadexProxy },
})
