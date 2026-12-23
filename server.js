import http from 'node:http'
import { createReadStream, readdirSync, statSync } from 'node:fs'
import { join, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isIP } from 'node:net'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { root, openStore, Problem } from './src/database.js'
import { schedule } from './src/snapshots.js'
import { render, routes } from './src/pages.js'

const mime = { '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css', '.js': 'text/javascript', '.woff': 'font/woff', '.vtt': 'text/vtt', '.mp4': 'video/mp4', '.pdf': 'application/pdf' }
const assets = new Map()
for (const folder of ['', 'images', 'media', 'fonts']) {
  const dir = join(root, 'public', folder)
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const type = mime[extname(entry.name)]
    if (entry.isFile() && type) assets.set('/' + (folder ? folder + '/' : '') + entry.name, { path: join(dir, entry.name), type })
  }
}
function send(res, status, body, type = 'application/json; charset=utf-8', headers = {}) {
  const content = typeof body === 'string' ? body : JSON.stringify(body)
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(content), ...headers })
  res.end(content)
}
async function serveFile(req, res, { path, type }) {
  const { size, mtimeMs } = statSync(path)
  const etag = `"${size}-${Math.trunc(mtimeMs)}"`
  res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate')
  res.setHeader('ETag', etag)
  res.setHeader('Accept-Ranges', 'bytes')
  if (req.headers['if-none-match'] === etag) { res.writeHead(304); res.end(); return }
  let start = 0, end = size - 1, status = 200
  if (req.headers.range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
    if (m) {
      start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]))
      if (m[1] && m[2]) end = Math.min(end, Number(m[2]))
    }
    if (!m || start > end || start >= size) { res.writeHead(416, { 'Content-Range': 'bytes */' + size }); res.end(); return }
    res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`)
    status = 206
  }
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': end - start + 1 })
  if (req.method === 'HEAD') return res.end()
  await pipeline(createReadStream(path, { start, end }), res)
}
async function body(req, maximum = 12000) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw new Problem(415, 'JSON required.')
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > 12000) throw new Problem(413, 'Message too long.')
    chunks.push(chunk)
  }
  try {
    const obj = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj
  } catch { }
  throw new Problem(400, 'Invalid request.')
}
function limits() {
  const hits = new Map()
  return (id, max) => {
    const t = Date.now()
    if (hits.size > 2048) for (const [key, h] of hits) if (h.until <= t) hits.delete(key)
    if (!hits.has(id) && hits.size >= 10000) throw new Problem(429, 'Please try again later.')
    if (!hits.has(id) || hits.get(id).until <= t) hits.set(id, { count: 0, until: t + 600000 })
    if (++hits.get(id).count > max) throw new Problem(429, 'Too many attempts. Please try again in ten minutes.')
  }
}
export function createApp({ store = openStore(), origin = '', trustProxy = false, dailyBackups = false } = {}) {
  if (origin && (new URL(origin).origin !== origin || !origin.startsWith('https://'))) throw Error('SITE_URL must be a public HTTPS origin with no trailing slash.')
  const limit = limits()
  const cookie = (id, age = 28800) => `chef_session=${id}; HttpOnly; Path=/api; SameSite=Strict; Max-Age=${age}${origin ? '; Secure' : ''}`
  let pending = 0
  async function api(req, res, url) {
    const path = url.pathname, method = req.method
    const forwarded = req.headers['x-real-ip']
    const ip = trustProxy && typeof forwarded === 'string' && isIP(forwarded) ? forwarded : req.socket.remoteAddress
    if (method !== 'GET') {
      const expected = origin || 'http://' + req.headers.host
      if (req.headers.origin !== expected || req.headers['sec-fetch-site'] === 'cross-site') throw new Problem(403, 'Please use the form on this site.')
    }
    if (path === '/api/enquiries' && method === 'POST') {
      limit('new:' + ip, 12)
      return send(res, 201, store.create(await body(req), req.headers['idempotency-key']))
    }
    if (path === '/api/login' && method === 'POST') {
      limit('login:' + ip, 8)
      const { password } = await body(req)
      if (pending >= 3) throw new Problem(503, 'Please try again shortly.')
      pending++
      try {
        const { id, csrf } = await store.login(password)
        res.setHeader('Set-Cookie', cookie(id))
        return send(res, 200, { csrf })
      } finally { pending-- }
    }
    const id = /(?:^|;\s*)chef_session=([\w-]+)/.exec(req.headers.cookie || '')?.[1]
    const user = id && store.session(id)
    if (!user) throw new Problem(401, 'Please sign in.')
    if (method !== 'GET' && req.headers['x-csrf-token'] !== user.csrf) throw new Problem(403, 'Session changed. Reload this page.')
    if (path === '/api/session' && method === 'GET') return send(res, 200, user)
    if (path === '/api/logout' && method === 'POST') {
      store.logout(id); res.setHeader('Set-Cookie', cookie('', 0))
      return send(res, 200, { ok: true })
    }
    if (path === '/api/enquiries' && method === 'GET') return send(res, 200, store.list(url.searchParams))
    if (path === '/api/export' && method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="cheflink-enquiries.csv"' })
      return pipeline(Readable.from(store.csv()), res)
    }
    const ref = /^\/api\/enquiries\/(CL-[A-F0-9]{10})$/.exec(path)?.[1]
    if (ref && method === 'PATCH') { store.change(ref, (await body(req)).status); return send(res, 200, { ok: true }) }
    if (ref && method === 'DELETE') { store.remove(ref); return send(res, 200, { ok: true }) }
    throw new Problem(404, 'Unknown endpoint.')
  }
  const server = http.createServer({ requestTimeout: 20000, headersTimeout: 15000 }, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Frame-Options', 'DENY')
    res.setHeader('Referrer-Policy', 'same-origin')
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    res.setHeader('Content-Security-Policy', "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
    try {
      const url = new URL(req.url, 'http://local')
      if (url.pathname.startsWith('/api/')) return await api(req, res, url)
      if (!['GET', 'HEAD'].includes(req.method)) throw new Problem(405, 'Please use the website form.')
      const asset = assets.get(url.pathname)
      if (asset) return await serveFile(req, res, asset)
      if (url.pathname === '/healthz') return send(res, 200, { ok: true })
      if (url.pathname === '/robots.txt') return send(res, 200, 'User-agent: *\nDisallow: /admin\nDisallow: /api/\n' + (origin ? 'Sitemap: ' + origin + '/sitemap.xml\n' : ''), 'text/plain')
      if (url.pathname === '/sitemap.xml' && origin) return send(res, 200, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(p => '<url><loc>' + origin + p + '</loc></url>').join('')}</urlset>`, 'application/xml')
      const page = render(url, origin)
      return send(res, page.status, page.body, 'text/html; charset=utf-8')
    } catch (e) {
      if (res.headersSent || res.destroyed) return res.destroy()
      if (e instanceof Problem) return send(res, e.code, { error: e.message })
      console.error('Request failed', e.code || e.name)
      send(res, 500, { error: 'Something went wrong. Please try again or contact us on WhatsApp.' })
    }
  })
  const stopBackups = dailyBackups ? schedule(store) : null
  server.on('close', () => { stopBackups?.(); store.close() })
  return server
}
if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000), host = process.env.HOST || '127.0.0.1'
  const origin = process.env.SITE_URL || ''
  if (process.env.NODE_ENV === 'production' && !origin) throw Error('Set SITE_URL for production. See README.md.')
  const dailyBackups = (process.env.AUTO_BACKUPS ?? (origin ? '1' : '0')) === '1'
  const server = createApp({ origin, trustProxy: process.env.TRUST_PROXY === '1', dailyBackups })
  server.listen(port, host, () => console.log('ChefLink Zambia listening on ' + (origin || 'http://' + host + ':' + port)))
  for (const sig of ['SIGTERM', 'SIGINT']) process.once(sig, () => server.close())
}
