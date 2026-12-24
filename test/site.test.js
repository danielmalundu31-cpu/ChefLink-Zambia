import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { tmpdir } from 'node:os'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createApp } from '../server.js'
import { openStore, root, token, validate } from '../src/database.js'
import { routes } from '../src/pages.js'
import { team, services } from '../src/content.js'

const sample = { name: 'Test Chef', service: 'event', town: 'Kabwe', contact: 'chef@example.org', message: 'Dinner for sixteen guests, vegetarian options please.' }
async function fixture(t, origin = '') {
  const dir = mkdtempSync(resolve(tmpdir(), 'cheflink-test-'))
  const store = openStore(dir)
  const app = createApp({ store, origin })
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  const base = 'http://127.0.0.1:' + app.address().port
  t.after(async () => {
    await new Promise(done => { app.close(done); app.closeAllConnections() })
    rmSync(dir, { recursive: true, force: true })
  })
  const http = (path, method = 'GET', obj, headers = {}) => fetch(base + path, {
    method, headers: { Origin: origin || base, 'Content-Type': 'application/json', 'Idempotency-Key': 'ab'.repeat(16), ...headers },
    body: obj ? JSON.stringify(obj) : undefined
  })
  return { store, http, dir }
}
test('all public pages, internal links, assets and creator credit', async t => {
  const { http } = await fixture(t)
  const local = new Set()
  for (const path of routes) {
    const res = await http(path), text = await res.text()
    assert.equal(res.status, 200, path)
    assert.ok(text.includes('Daniel Malundu'))
    assert.ok(text.indexOf('Daniel Malundu') > text.indexOf('cheflinkzambia@gmail.com'))
    assert.ok(!text.includes('undefined'), path)
    for (const match of text.matchAll(/(?:src|href)="(\/[^"]*)"/g)) local.add(match[1])
    if (path === '/team') for (const [name] of team) assert.ok(text.includes(name))
    if (path === '/contact') {
      assert.match(text, /data-number="260963703478"/)
      for (const s of services) assert.ok(text.includes(s.name))
    }
  }
  for (const path of local) assert.equal((await http(path, 'HEAD')).status, 200, path)
  for (const path of ['/missing', '/data/cheflink.sqlite', '/.env', '/src/content.js', '/server.js']) assert.equal((await http(path)).status, 404)
  const body = await (await http('/contact?service=event')).text()
  assert.match(body, /<option value="event" [^>]+ selected>/)
})
test('video supports seeking, captions and the original profile is present', async t => {
  const { http } = await fixture(t)
  const path = '/media/cheflink.mp4'
  const res = await http(path, 'GET', null, { range: 'bytes=0-99' })
  assert.equal(res.status, 206)
  const buf = Buffer.from(await res.arrayBuffer())
  assert.equal(buf.byteLength, 100)
  assert.equal(buf.toString('ascii', 4, 8), 'ftyp')
  assert.equal((await http(path, 'GET', null, { range: 'bytes=-12' })).headers.get('content-length'), '12')
  assert.equal((await http(path, 'GET', null, { range: 'bytes=900000000-' })).status, 416)
  assert.match(await (await http('/media/cheflink.vtt')).text(), /WEBVTT/)
  assert.match(readFileSync(resolve(root, 'public/media/cheflink-profile.pdf')).toString('ascii', 0, 5), /%PDF-/)
})
test('inbox, retry protection, admin authentication, status, export, backup, removal and logout', async t => {
  const { http, store, dir } = await fixture(t)
  assert.equal((await http('/api/enquiries')).status, 401)
  assert.equal((await http('/api/export')).status, 401)
  const password = token()
  await store.reset(password)
  const initial = await http('/api/enquiries', 'POST', sample)
  assert.equal(initial.status, 201)
  const { ref } = await initial.json()
  assert.match(ref, /^CL-[A-Z0-9]{10}$/)
  const retry = await http('/api/enquiries', 'POST', sample)
  assert.equal((await retry.json()).ref, ref)
  assert.equal((await http('/api/login', 'POST', { password: 'wrong' })).status, 401)
  const login = await http('/api/login', 'POST', { password })
  assert.equal(login.status, 200)
  assert.match(login.headers.get('set-cookie'), /HttpOnly.+SameSite=Strict/)
  const cookie = login.headers.get('set-cookie').split(';')[0]
  const { csrf } = await login.json()
  const staff = { cookie, 'X-CSRF-Token': csrf }
  const inbox = '/api/enquiries'
  const path = inbox + '/' + ref
  const get = async query => (await http(inbox + query, 'GET', null, staff)).json()
  assert.equal((await get('')).total, 1)
  assert.equal((await get('?search=TEST')).rows[0].message, sample.message)
  assert.equal((await get('?search=nothing')).total, 0)
  assert.equal((await http(path, 'PATCH', { status: 'Closed' }, { cookie })).status, 403)
  assert.equal((await http(path, 'PATCH', { status: 'Closed' }, staff)).status, 200)
  assert.equal((await get('?status=Closed')).total, 1)
  assert.equal((await get('?status=New')).total, 0)
  const csv = await (await http('/api/export', 'GET', null, staff)).text()
  assert.ok(csv.includes(ref) && csv.includes('Closed'))
  const file = resolve(dir, 'copy.sqlite')
  await store.snapshot(file)
  const copy = new DatabaseSync(file, { readOnly: true })
  assert.equal(copy.prepare('SELECT ref FROM enquiries').get().ref, ref)
  copy.close()
  assert.equal((await http(path, 'DELETE', null, staff)).status, 200)
  assert.equal((await get('')).total, 0)
  assert.equal((await http('/api/logout', 'POST', {}, staff)).status, 200)
  assert.equal((await http('/api/session', 'GET', null, staff)).status, 401)
})
test('invalid data, stale dates and cross-site requests are rejected', async t => {
  const { http } = await fixture(t)
  for (const change of [{ contact: 'none' }, { name: '  ' }, { service: 'unknown' }, { date: '2020-01-01' }, { date: '2099-02-30' }, { message: ' ' }, { website: 'trap' }]) {
    assert.equal((await http('/api/enquiries', 'POST', { ...sample, ...change })).status, 400)
  }
  assert.equal((await http('/api/enquiries', 'POST', sample, { Origin: 'https://other.invalid' })).status, 403)
  assert.equal((await http('/api/enquiries', 'POST', sample, { 'Content-Type': 'text/plain' })).status, 415)
  for (const service of [...services.map(s => s.id), 'general', 'hire']) assert.equal(validate({ ...sample, service, contact: '+260 000 000 000' }).service, service)
})
test('persistent records, reset revokes sessions, worksheet cells are escaped', async t => {
  const folder = mkdtempSync(resolve(tmpdir(), 'cheflink-persist-'))
  t.after(() => rmSync(folder, { recursive: true, force: true }))
  let db = openStore(folder)
  const password = token()
  await db.reset(password)
  const { id } = await db.login(password)
  const { ref } = db.create({ ...sample, name: '=12+45' }, '1'.repeat(32))
  db.close()
  db = openStore(folder)
  assert.ok(db.session(id))
  assert.ok([...db.csv()].join('').includes("'=12+45"))
  assert.equal(db.list(new URLSearchParams()).rows[0].ref, ref)
  await db.reset(token())
  assert.ok(!db.session(id))
  db.close()
})
test('production URLs, secure cookie and throttling', async t => {
  const { http, store } = await fixture(t, 'https://example.org')
  const password = token()
  await store.reset(password)
  const login = await http('/api/login', 'POST', { password })
  assert.match(login.headers.get('set-cookie'), /Secure/)
  assert.match(await (await http('/sitemap.xml')).text(), /https:\/\/example.org\/about/)
  for (let i = 0; i < 12; i++)await http('/api/enquiries', 'POST', sample)
  assert.equal((await http('/api/enquiries', 'POST', sample)).status, 429)
})
test('backup rotation keeps seven daily snapshots and preserves manual backups', async t => {
  const { saveBackup } = await import('../src/snapshots.js')
  const { existsSync, readdirSync } = await import('node:fs')
  const { store, dir } = await fixture(t)
  const manual = await saveBackup(store, { folder: dir })
  for (let day = 1; day <= 10; day++)await saveBackup(store, { folder: dir, daily: true, day: new Date(Date.UTC(2026, 0, day)) })
  assert.equal(readdirSync(resolve(dir, 'backups')).length, 8)
  assert.ok(existsSync(manual))
  assert.ok(!existsSync(resolve(dir, 'backups', 'daily-2026-01-01.sqlite')))
  assert.ok(existsSync(resolve(dir, 'backups', 'daily-2026-01-10.sqlite')))
})
