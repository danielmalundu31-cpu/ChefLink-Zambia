import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
import vm from 'node:vm'
import { createApp } from '../server.js'
import { openStore, token, root, derive, params } from '../src/database.js'
import { today } from '../src/platform.js'

const photo = readFileSync(resolve(root, 'public/images/mark.png'), 'base64')
const cv = Buffer.from('%PDF-1.4\n%%EOF').toString('base64')
const profile = {
  name: 'Sample Applicant', town: 'Kabwe', qualification: 'Diploma in culinary arts', years: '4', specialities: 'Pastry and baking',
  about: 'Experience with bread, cakes and desserts.', available: 'Available', consent: true, phone: '+260 970000000'
}
const signup = { ...profile, cv, photo, email: 'sample@example.org', password: token() }
const job = { title: 'Test pastry vacancy', town: 'Kitwe', qualification: 'Diploma', kind: 'Full-time', description: 'Prepare desserts for the restaurant.', deadline: today(), published: true }
const client = { name: 'Test client', contact: 'client@example.org', town: 'Lusaka', organisation: 'Test event', role: 'Pastry chef', count: 2, qualification: 'Diploma', kind: 'Event', budget: 'ZMW 1800', message: 'Bread and cakes' }
async function app(t) {
  const dir = mkdtempSync(resolve(tmpdir(), 'cl-platform-'))
  const store = openStore(dir)
  // Simulate an existing v1 installation before the new tables are created.
  const old = store.create({ name: 'Example', contact: 'before@example.org', service: 'event', message: 'Existing record' }, 'c'.repeat(32))
  const password = token()
  await store.reset(password)
  const server = createApp({ store })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = 'http://127.0.0.1:' + server.address().port
  t.after(async () => {
    await new Promise(done => { server.close(done); server.closeAllConnections() })
    rmSync(dir, { recursive: true, force: true })
  })
  const request = (path, data, auth = {}) => fetch(base + path, {
    method: data ? 'POST' : 'GET', headers: { Origin: base, 'Content-Type': 'application/json', 'Idempotency-Key': 'd'.repeat(32), ...auth },
    body: data ? JSON.stringify(data) : undefined
  })
  const json = async (path, data, auth, status = 200) => {
    const res = await request(path, data, auth), result = await res.json()
    assert.equal(res.status, status, path + ' ' + (result.error || ''))
    return result
  }
  const text = async path => (await request(path)).text()
  async function login(path, data) {
    const r = await request(path, data)
    assert.equal(r.status, 200, path)
    const cookie = r.headers.get('set-cookie')
    assert.match(cookie, /HttpOnly/)
    assert.match(cookie, /SameSite=Strict/)
    return { Cookie: cookie.split(';')[0], 'X-CSRF-Token': (await r.json()).csrf }
  }
  const staff = await login('/api/login', { password })
  assert.equal((await json('/api/enquiries', null, staff)).rows[0].ref, old.ref)
  return { store, request, json, text, staff, login }
}

test('chef registration, verification, public search, private files and profile changes', async t => {
  const { json, text, request, login, staff } = await app(t)
  await json('/api/chef/register', { ...signup, cv: photo }, null, 400)
  await json('/api/chef/register', { ...signup, photo: cv }, null, 400)
  const chef = await login('/api/chef/register', signup)
  const me = await json('/api/chef/me', null, chef)
  const { id, revision } = me.profile
  const portrait = '/api/files/photo/' + id, document = '/api/files/cv/' + id
  assert.equal(me.profile.verified, 0)
  assert.ok(me.profile.hasPhoto && me.profile.hasCV)
  assert.doesNotMatch(JSON.stringify(me), /password|"salt"|"hash"/)
  assert.doesNotMatch(await text('/chefs'), /Sample Applicant/)
  assert.equal((await request(portrait)).status, 404)
  assert.equal((await request(document)).status, 404)
  assert.equal((await request(document, null, staff)).status, 200)
  assert.match((await request(document, null, chef)).headers.get('content-disposition'), /attachment/)
  const other = await login('/api/chef/register', { ...signup, email: 'other@example.org', name: 'Other', consent: false })
  assert.equal((await request(document, null, other)).status, 404)
  const otherID = (await json('/api/chef/me', null, other)).profile.id
  await json('/api/desk/chefs', { id: otherID, revision: 1, verified: true }, staff)
  assert.equal((await request('/api/files/photo/' + otherID)).status, 404)
  await json('/api/desk/chefs', { id, revision, verified: true }, chef, 401)
  await json('/api/desk/chefs', { id, revision, verified: true }, { Cookie: staff.Cookie }, 403)
  await json('/api/desk/chefs', { id, revision, verified: true }, staff)
  const dir = await text('/chefs?q=pastry&town=KABWE&availability=Available&years=4')
  assert.match(dir, /Sample Applicant/)
  assert.match(dir, /Request This Chef/)
  assert.doesNotMatch(dir, /970000000|sample@example|\/api\/files\/cv|Other/)
  for (const q of ['years=5', 'town=Kitwe', 'availability=Unavailable', 'q=grill']) assert.doesNotMatch(await text('/chefs?' + q), /Sample Applicant/)
  assert.equal((await request(portrait)).status, 200)
  assert.equal((await request(document)).status, 404)
  assert.match(await text('/hire?chef=' + id), /Request Sample Applicant/)
  const { ref } = await json('/api/staffing', { ...client, chef: id }, null, 201)
  assert.equal((await json('/api/staffing', { ...client, chef: id }, null, 201)).ref, ref)
  const inbox = await json('/api/enquiries?search=' + ref, null, staff)
  assert.equal(inbox.total, 1)
  for (const expected of ['Sample Applicant', '2 × Pastry chef', 'Diploma', 'ZMW 1800', 'Test event']) assert.ok(inbox.rows[0].message.includes(expected))
  await json('/api/staffing', { ...client, count: -1 }, null, 400)
  await json('/api/chef/update', { ...profile, revision, available: 'Unavailable' }, chef)
  assert.match(await text('/chefs?availability=Unavailable'), /Sample Applicant/)
  await json('/api/staffing', { ...client, chef: id }, null, 409)
  await json('/api/chef/update', { ...profile, revision: 2, consent: false }, chef)
  assert.doesNotMatch(await text('/chefs'), /Sample Applicant/)
  assert.equal((await request(portrait)).status, 404)
  await json('/api/chef/update', { ...profile, revision: 3, about: 'A completely revised profile.', removeCV: true }, chef)
  assert.equal((await request(document, null, staff)).status, 404)
  await json('/api/desk/chefs', { id, revision: 3, verified: true }, staff, 409)
  await json('/api/chef/update', { ...profile, revision: 3 }, chef, 409)
  assert.equal((await json('/api/chef/me', null, chef)).profile.verified, 0)
  await json('/api/chef/logout', {}, chef)
  await json('/api/chef/me', null, chef, 401)
  const again = await login('/api/chef/login', { email: signup.email, password: signup.password })
  assert.equal((await json('/api/chef/me', null, again)).profile.id, id)
})

test('career publishing, Zambia closing date and private applications', async t => {
  const { json, text, staff, store, login } = await app(t)
  const chef = await login('/api/chef/register', { ...signup, consent: false })
  await json('/api/desk/jobs', { ...job, deadline: '2019-02-31' }, staff, 400)
  const { id } = await json('/api/desk/jobs', { ...job, published: false }, staff)
  assert.doesNotMatch(await text('/jobs'), /Test pastry vacancy/)
  const application = { job: id, confirm: true, cover: 'I would like to work in this kitchen.' }
  await json('/api/chef/apply', application, chef, 409)
  await json('/api/desk/jobs', { command: 'toggle', id, published: true }, staff)
  assert.match(await text('/jobs'), /Test pastry vacancy/)
  await json('/api/chef/apply', application, null, 401)
  await json('/api/chef/apply', { ...application, confirm: false }, chef, 400)
  const { ref } = await json('/api/chef/apply', application, chef)
  await json('/api/chef/apply', application, chef, 409)
  await json('/api/desk/applications', null, chef, 401)
  assert.equal((await json('/api/desk/applications', null, staff)).rows[0].id, ref)
  assert.equal((await json('/api/chef/me', null, chef)).applications[0].title, job.title)
  assert.doesNotMatch(await text('/chefs'), /Sample Applicant/)
  const past = await json('/api/desk/jobs', { ...job, title: 'Expired role' }, staff)
  store.db.prepare("UPDATE jobs SET deadline='2001-01-01' WHERE id=?").run(past.id)
  assert.doesNotMatch(await text('/jobs'), /Expired role/)
  await json('/api/chef/apply', { ...application, job: past.id }, chef, 409)
})

test('partner publication and removal, content sections, traffic privacy and time ranges', async t => {
  const { json, text, staff, request, store } = await app(t)
  const p = { name: 'Example Training Centre', description: 'A fictional training partner.', link: 'https://example.org', logo: photo }
  await json('/api/desk/partners', { ...p, link: 'http://example.org' }, staff, 400)
  await json('/api/desk/partners', p, null, 401)
  const { id } = await json('/api/desk/partners', p, staff)
  const logo = '/api/files/logo/' + id
  assert.doesNotMatch(await text('/'), /Example Training Centre/)
  assert.equal((await request(logo)).status, 404)
  await json('/api/desk/partners', { id, command: 'toggle', published: true }, staff)
  const html = await text('/')
  assert.ok(html.indexOf(p.name) > html.indexOf('id="partners"') && html.indexOf(p.name) < html.indexOf('<footer>'))
  assert.equal((await request(logo)).status, 200)
  for (const section of ['Academy', 'Championship', 'Success stories', 'Newsroom']) {
    const record = { section, title: 'Sample ' + section, description: 'Private test, <script>hidden</script>', published: false }
    const post = await json('/api/desk/posts', record, staff)
    assert.ok(!(await text('/community')).includes(record.title))
    await json('/api/desk/posts', { command: 'toggle', published: true, id: post.id }, staff)
    const page = await text('/community')
    assert.ok(page.includes(record.title) && page.includes('&lt;script&gt;hidden'))
  }
  await json('/api/metrics', { events: [{ event: 'Page view', item: '/?name=secret' }] }, null, 400)
  await json('/api/metrics', {
    events: [{ event: 'Page view', item: '/' }, { event: 'Visit', item: 'Social' },
    { event: 'Partner impression', item: id }, { event: 'Partner click', item: id }, { event: 'WhatsApp draft', item: 'private text' }]
  })
  store.db.prepare("INSERT INTO metrics VALUES ('2001-01-01','Page view','/',49)").run()
  await json('/api/desk/traffic', null, null, 401)
  await json('/api/desk/traffic?days=2', null, staff, 400)
  for (const n of [1, 7, 30, 90]) {
    const data = await json('/api/desk/traffic?days=' + n, null, staff)
    assert.equal(data.totals.length, 5)
    assert.equal(data.traffic[0].total, 1)
    assert.equal(data.breakdown.find(row => row.event === 'Partner impression').label, p.name)
    assert.doesNotMatch(JSON.stringify(data), /secret|private text/)
  }
  await json('/api/desk/partners', { id, command: 'toggle', published: false }, staff)
  assert.equal((await request(logo)).status, 404)
  assert.doesNotMatch(await text('/'), /Example Training Centre/)
})

test('first-run admin setup on a host with no private shell preserves existing credentials', async t => {
  const dir = mkdtempSync(resolve(tmpdir(), 'cl-seed-')), store = openStore(dir)
  t.after(() => { store.close(); rmSync(dir, { recursive: true, force: true }) })
  const secret = token(), salt = token()
  const verifier = salt + ':' + (await derive(secret, salt, 64, params)).toString('hex')
  assert.throws(() => store.seedAdmin('short'))
  store.seedAdmin(verifier)
  store.seedAdmin(token() + ':' + 'a'.repeat(128))
  assert.ok((await store.login(secret)).id)
})


function simulatedPage({ pathname = '/chefs', dnt = '0', gpc = false, opt = '0', last = 0 } = {}) {
  const calls = [], events = {}, timers = new Map(), observed = new Set()
  let next = 0, intersect
  const logo = { complete: true, naturalWidth: 140, dataset: { partner: 'training' }, matches: k => k === 'img', addEventListener() { } }
  const card = { dataset: { profile: 'sample' }, matches: () => false }
  const doc = {
    hidden: false, referrer: 'https://www.google.com/search?q=private',
    querySelector: () => null, querySelectorAll: k => k === '[data-partner],[data-profile]' ? [logo, card] : [],
    addEventListener: (k, f) => { events[k] = f }
  }
  const win = {
    document: doc, location: { pathname, hostname: 'sample.test', search: '?q=private' },
    navigator: { doNotTrack: dnt, globalPrivacyControl: gpc }, localStorage: { getItem: () => opt },
    sessionStorage: { getItem: () => last, setItem() { } }, URL, addEventListener() { },
    fetch: async (path, opts) => {
      assert.equal(path, '/api/metrics')
      assert.equal(opts.credentials, 'omit')
      calls.push(...JSON.parse(opts.body).events)
    },
    setTimeout(fn, n) { assert.equal(n, 1000); timers.set(++next, fn); return next },
    clearTimeout: n => timers.delete(n),
    IntersectionObserver: class {
      constructor(fn) { intersect = fn }
      observe(el) { observed.add(el) }
      unobserve(el) { observed.delete(el) }
    }
  }
  win.window = win
  vm.runInNewContext(readFileSync(resolve(root, 'public/platform.js'), 'utf8'), win)
  return {
    calls, logo, card, events, doc, timers, look(target, ratio) {
      if (observed.has(target)) intersect([{ target, intersectionRatio: ratio }])
    }, tick() { for (const fn of [...timers.values()]) fn() }
  }
}

test('traffic reports one impression after uninterrupted visibility, without query text', () => {
  const s = simulatedPage()
  assert.deepEqual(s.calls, [{ event: 'Page view', item: '/chefs' }, { event: 'Visit', item: 'Search' }])
  s.look(s.logo, .49)
  s.look(s.card, .50)
  assert.equal(s.timers.size, 1)
  s.doc.hidden = true; s.events.visibilitychange()
  assert.equal(s.timers.size, 0)
  s.doc.hidden = false; s.events.visibilitychange()
  s.look(s.card, .40)
  s.tick()
  assert.equal(s.calls.length, 2)
  for (let i = 0; i < 2; i++) { s.look(s.logo, .5); s.look(s.card, 1); s.tick() }
  assert.deepEqual(s.calls.slice(2), [{ event: 'Partner impression', item: 'training' }, { event: 'Profile impression', item: 'sample' }])
  assert.doesNotMatch(JSON.stringify(s.calls), /private/)
})
test('traffic skips opt-outs, staff, accounts and a second visit on immediate reload', () => {
  for (const settings of [{ opt: '1' }, { dnt: '1' }, { gpc: true }, { pathname: '/admin' }, { pathname: '/account' }]) {
    assert.deepEqual(simulatedPage(settings).calls, [])
  }
  assert.equal(simulatedPage({ last: Date.now() }).calls.length, 1)
  assert.equal(simulatedPage({ last: Date.now() - 31 * 60000 }).calls.length, 2)
})

