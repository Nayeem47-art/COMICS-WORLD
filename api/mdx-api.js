// Vercel function: sends requests to the MangaDex API from our server with clean headers.
// (MangaDex can answer 403 when the browser's Origin/Referer headers are forwarded.)
const ALLOWED_PATH = /^(manga|at-home|statistics)(\/[a-zA-Z0-9_-]+)*$/

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).send('Only GET is allowed')
  try {
    const incoming = new URL(req.url, 'https://example.com')
    const path = (incoming.searchParams.get('path') || '').replace(/^\/+|\/+$/g, '')
    incoming.searchParams.delete('path')

    if (!ALLOWED_PATH.test(path)) return res.status(400).send('Not allowed')

    const target = new URL(`https://api.mangadex.org/${path}`)
    target.search = incoming.search

    const upstream = await fetch(target, {
      headers: { 'User-Agent': 'ComicsWorld/1.0 (student project)', Accept: 'application/json' },
    })
    res.setHeader('Content-Type', 'application/json')
    // Image server links must always be fresh. Other answers can be saved for a short time.
    res.setHeader('Cache-Control', path.startsWith('at-home') ? 'no-store' : 'public, s-maxage=120, stale-while-revalidate=300')
    return res.status(upstream.status).send(await upstream.text())
  } catch {
    return res.status(502).send('MangaDex request failed')
  }
}
