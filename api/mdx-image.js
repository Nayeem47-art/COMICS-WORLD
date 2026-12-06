// Vercel function: loads MangaDex images for the app. Only MangaDex addresses are allowed.
const ALLOWED_HOST = /(^|\.)mangadex\.(org|network)$/

export default async function handler(req, res) {
  try {
    const target = new URL(req.query.url)
    if (target.protocol !== 'https:' || !ALLOWED_HOST.test(target.hostname)) {
      return res.status(400).send('Not allowed')
    }
    const upstream = await fetch(target, { headers: { 'User-Agent': 'ComicsWorld/1.0 (student project)' } })
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'image/jpeg')
    res.setHeader('Cache-Control', 'public, max-age=3600')
    return res.status(upstream.status).send(Buffer.from(await upstream.arrayBuffer()))
  } catch {
    return res.status(502).send('Image failed')
  }
}
