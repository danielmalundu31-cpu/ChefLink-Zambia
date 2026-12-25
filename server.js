
import { platform } from './src/platform.js'

import http from 'node:http'
import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs'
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
  // Vercel serves public/ from its CDN and leaves it out of the function bundle.
  if (!existsSync(dir)) continue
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
    if (size > maximum) throw new Problem(413, 'Message too long.')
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
export function createApp({ store = openStore(), origin = '', trustProxy = false, dailyBackups = false, httpsHost = false } = {}) {
  if (origin && (new URL(origin).origin !== origin || !origin.startsWith('https://'))) throw Error('SITE_URL must be a public HTTPS origin with no trailing slash.')

  const limit = limits(), tools = platform(store)

  const cookie = (id, age = 28800) => `chef_session=${id}; HttpOnly; Path=/api; SameSite=Strict; Max-Age=${age}${origin || httpsHost ? '; Secure' : ''}`
  let pending = 0
  async function api(req, res, url) {
    const path = url.pathname, method = req.method
    const forwarded = req.headers['x-real-ip']
    const ip = trustProxy && typeof forwarded === 'string' && isIP(forwarded) ? forwarded : req.socket.remoteAddress
    if (method !== 'GET') {
      const expected = origin || (httpsHost ? 'https://' : 'http://') + req.headers.host
      if (req.headers.origin !== expected || req.headers['sec-fetch-site'] === 'cross-site') throw new Problem(403, 'Please use the form on this site.')
    }
    const staffKey = /(?:^|;\s*)chef_session=([\w-]+)/.exec(req.headers.cookie || '')?.[1]
    const chefKey = /(?:^|;\s*)cl_profile=([\w-]+)/.exec(req.headers.cookie || '')?.[1]
    const csrfGuard = who => {
      if (!who) throw new Problem(401, 'Please sign in.')
      if (method !== 'GET' && req.headers['x-csrf-token'] !== who.csrf) throw new Problem(403, 'Session changed. Reload this page.')
    }
    const assetMatch = /^\/api\/files\/(cv|photo|logo)\/([a-f0-9-]{36})$/.exec(path)
    if (assetMatch && ['GET', 'HEAD'].includes(method)) {
      const [, type, key] = assetMatch
      const { blob, mime } = tools.media(type, key, tools.chefSession(chefKey), staffKey && store.session(staffKey))
      res.writeHead(200, {
        'Content-Type': mime, 'Content-Length': blob.length, 'Cross-Origin-Resource-Policy': 'same-origin',
        'Content-Disposition': type === 'cv' ? 'attachment; filename="chef-cv.pdf"' : 'inline'
      })
      return res.end(blob)
    }
    if (method === 'POST' && path === '/api/metrics') {
      limit('traffic:' + ip, 1200)
      const metric = await body(req)
      if (!Array.isArray(metric.events) || metric.events.length > 20) throw new Problem(400, 'Invalid events.')
      for (const m of metric.events) if (m && typeof m.event === 'string' && typeof m.item === 'string') tools.measure(m)
      return send(res, 200, { ok: true })
    }
    if (method === 'POST' && path === '/api/staffing') {
      limit('new:' + ip, 12)
      return send(res, 201, tools.staffing(await body(req), req.headers['idempotency-key']))
    }
    const member = /^\/api\/chef\/(register|login|me|update|apply|logout)$/.exec(path)
    if (member) {
      const action = member[1]
      if (method !== (action === 'me' ? 'GET' : 'POST')) throw new Problem(405, 'Incorrect method.')
      const profileCookie = (key, age = 28800) => cookie(key, age).replace('chef_session=', 'cl_profile=')
      if (action === 'register' || action === 'login') {
        limit('member:' + ip, 12)
        if (pending >= 3) throw new Problem(503, 'Please try again shortly.')
        pending++
        try {
          const auth = await tools.access(action, await body(req, action === 'register' ? 7100000 : 12000))
          res.setHeader('Set-Cookie', profileCookie(auth.key))
          return send(res, 200, { csrf: auth.csrf })
        } finally { pending-- }
      }
      if (method === 'POST') limit('edit:' + ip, 60)
      const payload = method === 'GET' ? {} : await body(req, action === 'update' ? 7100000 : 12000)
      const who = tools.chefSession(chefKey)
      csrfGuard(who)
      const result = tools.account(who, action, payload, chefKey)
      if (action === 'logout') res.setHeader('Set-Cookie', profileCookie('', 0))
      return send(res, 200, result)
    }
    const staffPath = /^\/api\/desk\/(traffic|chefs|jobs|applications|posts|partners)$/.exec(path)
    if (staffPath && ['GET', 'POST'].includes(method)) {
      const section = staffPath[1]
      csrfGuard(staffKey && store.session(staffKey))
      if (method === 'GET') return send(res, 200, tools.desk(section, url.searchParams))
      const data = await body(req, section === 'partners' ? 2850000 : 24000)
      csrfGuard(store.session(staffKey))
      return send(res, 200, tools.manage(section, data))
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
      const page = render(url, origin, tools.publicInfo(url))
      return send(res, page.status, page.body, 'text/html; charset=utf-8')
    } catch (e) {
      if (res.headersSent || res.destroyed) return res.destroy()
      if (e instanceof Problem) return send(res, e.code, { error: e.message })
      console.error('Request failed', e)
      send(res, 500, { error: 'Something went wrong. Please try again or contact us on WhatsApp.' })
    }
  })
  const stopBackups = dailyBackups ? schedule(store) : null
  server.on('close', () => { stopBackups?.(); store.close() })
  return server
}
const onVercel = process.env.VERCEL === '1'
const isMain = resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)
let server
if (isMain || onVercel) {
  const origin = process.env.SITE_URL || ''
  if (process.env.NODE_ENV === 'production' && !origin && !onVercel) throw Error('Set SITE_URL for production. See README.md.')
  // Vercel's /tmp is wiped between instances, so snapshots there would protect nothing.
  const dailyBackups = !onVercel && (process.env.AUTO_BACKUPS ?? (origin ? '1' : '0')) === '1'
  const store = openStore()
  if (typeof store.seedAdmin === 'function') store.seedAdmin(process.env.ADMIN_VERIFIER)
  server = createApp({ store, origin, trustProxy: onVercel || process.env.TRUST_PROXY === '1', dailyBackups, httpsHost: onVercel })
  if (isMain) {
    const port = Number(process.env.PORT || 3000), host = process.env.HOST || '127.0.0.1'
    server.listen(port, host, () => console.log('ChefLink Zambia listening on ' + (origin || 'http://' + host + ':' + port)))
    for (const sig of ['SIGTERM', 'SIGINT']) process.once(sig, () => server.close())
  }
}
export default function handler(req, res) {
  server.emit('request', req, res)
}
