import { randomUUID, timingSafeEqual } from 'node:crypto'
import { token, digest, derive, params, field, Problem } from './database.js'
const now = () => new Date().toISOString()
const fail = (message, code = 400) => { throw new Problem(code, message) }
const text = (v, max = 100, min = 1) => field(v ?? '', max, min)
const line = (v, max = 100, min = 1) => text(v, max, min).replace(/\s+/g, ' ')
const option = (v, choices) => choices.includes(v) ? v : fail('Please choose a valid option.')
function bounded(v, n, m) {
  if (!/^\d{1,5}$/.test(String(v)) || !['string', 'number'].includes(typeof v) || +v < n || +v > m) fail(`Enter a whole number between ${n} and ${m}.`)
  return +v
}
function imageType(bytes) {
  const b = Buffer.from(bytes.subarray(0, 12))
  if (b.subarray(0, 3).toString('hex') === 'ffd8ff') return 'image/jpeg'
  if (b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'image/png'
  if (b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8).toString() === 'WEBP') return 'image/webp'
}
function file(raw, pdf = false) {
  if (!raw) return null
  if (typeof raw !== 'string' || !/^[\w+/]+={0,2}$/.test(raw)) fail('Invalid upload.')
  const buf = Buffer.from(raw, 'base64')
  if (buf.length > (pdf ? 3 : 2) * 1024 ** 2) fail(pdf ? 'CV must be under 3 MB.' : 'Image must be under 2 MB.', 413)
  if (pdf) {
    if (buf.subarray(0, 5).toString() !== '%PDF-' || !buf.subarray(-1024).includes('%%EOF')) fail('Select a PDF document.')
  } else if (!imageType(buf)) fail('Upload a JPEG, PNG or WebP image.')
  return buf
}
function website(v) {
  if (!v) return ''
  let url
  try { url = new URL(text(v, 500)) } catch { fail('Please enter an HTTPS address.') }
  if (url.protocol !== 'https:' || url.username || url.password) fail('Use an HTTPS link without credentials.')
  return url.href
}
function profile(d) {
  const phone = line(d.phone, 30, 0)
  if (phone && (!/^\+?[\d ()-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, '')))) fail('Enter a valid phone number.')
  return {
    name: line(d.name, 80, 2), phone, town: line(d.town, 70, 2), qualification: line(d.qualification, 220),
    years: bounded(d.years, 0, 80), specialities: line(d.specialities, 180, 2), about: text(d.about, 800, 10),
    available: option(d.available, availability), consent: d.consent === true ? 1 : 0
  }
}
export const availability = ['Available', 'Unavailable']
export const jobTypes = ['Permanent', 'Temporary', 'Event', 'Private']
export const sections = ['News', 'Community', 'Guides']
export function today() {
  return new Date(Date.now() + 7200000).toISOString().slice(0, 10)
}
const partnerFields = 'id,name,description,link,logo,published,created'
const postFields = 'id,section,title,description,link,published,created'
const publicJobs = 'id,title,town,kind,description,qualification,deadline,created'
const listing = 'id,name,town,qualification,years,specialities,about,available,verified,photo IS NOT NULL AS hasPhoto'
const personal = 'id,email,name,phone,town,qualification,years,specialities,about,available,consent,verified,revision,photo IS NOT NULL AS hasPhoto,cv IS NOT NULL AS hasCV,created,consent_time,review_time'
const visible = "consent=1 AND verified=1 AND available<>'Unavailable'"
export function platform(store) {
  const db = store?.db
  if (!db) throw new Error('Store is missing db handle')

  const one = (sql, ...args) => db.prepare(sql).get(...args)
  const run = (sql, ...args) => db.prepare(sql).run(...args)
  const rows = (sql, ...args) => db.prepare(sql).all(...args)

  db.exec(`
    PRAGMA foreign_keys=ON;
    BEGIN IMMEDIATE;
    CREATE TABLE IF NOT EXISTS chefs(
      id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,salt TEXT NOT NULL,hash TEXT NOT NULL,
      name TEXT NOT NULL,phone TEXT NOT NULL,town TEXT NOT NULL,qualification TEXT NOT NULL,
      years INTEGER NOT NULL,specialities TEXT NOT NULL,about TEXT NOT NULL,available TEXT NOT NULL,
      consent INTEGER NOT NULL DEFAULT 0,verified INTEGER NOT NULL DEFAULT 0,revision INTEGER NOT NULL DEFAULT 1,
      photo BLOB,cv BLOB,created TEXT NOT NULL,consent_time TEXT,review_time TEXT
    );
    CREATE INDEX IF NOT EXISTS by_directory ON chefs(verified,consent,town);
    CREATE TABLE IF NOT EXISTS chef_sessions(
      hash TEXT PRIMARY KEY,chef TEXT REFERENCES chefs(id) ON DELETE CASCADE,csrf TEXT NOT NULL,expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS jobs(
      id TEXT PRIMARY KEY,title TEXT NOT NULL,town TEXT NOT NULL,kind TEXT NOT NULL,
      description TEXT NOT NULL,qualification TEXT NOT NULL,deadline TEXT NOT NULL,published INTEGER NOT NULL,created TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS by_deadline ON jobs(published,deadline);
    CREATE TABLE IF NOT EXISTS applications(
      id TEXT PRIMARY KEY,job TEXT REFERENCES jobs(id) ON DELETE CASCADE,chef TEXT REFERENCES chefs(id) ON DELETE CASCADE,
      cover TEXT NOT NULL,created TEXT NOT NULL,UNIQUE(job,chef)
    );
    CREATE TABLE IF NOT EXISTS partners(
      id TEXT PRIMARY KEY,name TEXT NOT NULL,description TEXT NOT NULL,link TEXT NOT NULL,
      logo BLOB NOT NULL,published INTEGER NOT NULL,created TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS posts(
      id TEXT PRIMARY KEY,section TEXT NOT NULL,title TEXT NOT NULL,description TEXT NOT NULL,
      link TEXT NOT NULL,published INTEGER NOT NULL,created TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS metrics(
      day TEXT NOT NULL,event TEXT NOT NULL,item TEXT NOT NULL,total INTEGER NOT NULL,PRIMARY KEY(day,event,item)
    );
    PRAGMA user_version=2;
    COMMIT;
  `)

  // Match these to your existing helpers / exports in src/database.js or src/platform.js:
  // fail, text, line, bounded, option, profile, file, website, token, digest, derive, params,
  // now, today, imageType, visible, partnerFields, postFields, listing, publicJobs, personal,
  // jobTypes, sections

  function publicInfo(url) {
    const path = url.pathname
    const q = url.searchParams
    const out = {}
    out.partners = rows(`SELECT ${partnerFields} FROM partners WHERE published=1 ORDER BY name`)
    out.news = rows(`SELECT ${postFields} FROM posts WHERE published=1 ORDER BY created DESC LIMIT 3`)
    if (path === '/community') out.posts = rows(`SELECT ${postFields} FROM posts WHERE published=1 ORDER BY created DESC`)
    if (path === '/chefs') {
      const needle = (name, max) => String(q.get(name) || '').trim().slice(0, max)
      const search = needle('q', 80), place = needle('town', 70), status = needle('availability', 30)
      const min = /^\d{1,2}$/.test(q.get('years')) ? Number(q.get('years')) : 0
      const args = [search, place, status, status, min]
      const where = ` FROM chefs WHERE ${visible}
        AND instr(lower(name||' '||specialities||' '||qualification||' '||about),lower(?))>0
        AND instr(lower(town),lower(?))>0 AND (?='' OR available=?) AND years>=?`
      const count = one('SELECT COUNT(*) n' + where, ...args).n
      const page = Math.max(1, Math.min(Math.ceil(count / 12), parseInt(q.get('page')) || 1))
      out.directory = { search, place, status, min, count, page, results: rows(`SELECT ${listing}${where} ORDER BY available,name COLLATE NOCASE,id LIMIT 12 OFFSET ?`, ...args, (page - 1) * 12) }
    }
    if (path === '/hire' && q.get('chef')) out.selected = one(`SELECT id,name,available FROM chefs WHERE ${visible} AND id=?`, q.get('chef')) || null
    if (path === '/jobs') out.jobs = rows(`SELECT ${publicJobs} FROM jobs WHERE published=1 AND deadline>=? ORDER BY deadline,created DESC`, today())
    return out
  }

  function chefSession(id) {
    if (!id) return
    return one('SELECT chef,csrf FROM chef_sessions WHERE hash=? AND expires>?', digest(id), Date.now())
  }
  function session(id) {
    const key = token(), csrf = token()
    run('DELETE FROM chef_sessions WHERE expires<=?', Date.now())
    run('INSERT INTO chef_sessions VALUES(?,?,?,?)', digest(key), id, csrf, Date.now() + 8 * 3600000)
    return { key, csrf }
  }
  async function access(action, d) {
    const email = text(d.email, 180).toLowerCase(), password = d.password
    if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) fail('Enter a valid email.')
    if (typeof password !== 'string' || password.length < 12 || password.length > 160 || !password.trim()) fail('Use a password of 12 to 160 characters.')
    if (d.website) fail('Please try again.')
    if (action === 'register') {
      const p = profile(d), photo = file(d.photo), cv = file(d.cv, true)
      const salt = token(), id = randomUUID(), date = now()
      const hash = (await derive(password, salt, 64, params)).toString('hex')
      const result = run(`INSERT INTO chefs(id,email,salt,hash,name,phone,town,qualification,years,specialities,about,available,consent,photo,cv,created,consent_time)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(email) DO NOTHING`, id, email, salt, hash, ...Object.values(p), photo, cv, date, p.consent ? date : null)
      if (!result.changes) fail('An account already uses that email. Try signing in.', 409)
      return session(id)
    }
    const user = one('SELECT id,salt,hash FROM chefs WHERE email=?', email)
    const hash = await derive(password, user?.salt || token(), 64, params)
    if (!user || !timingSafeEqual(hash, Buffer.from(user.hash, 'hex')) || !one('SELECT id FROM chefs WHERE id=? AND hash=?', user.id, user.hash)) fail('Check your email and password.', 401)
    return session(user.id)
  }
  function account(who, action, d, key) {
    const id = who.chef
    if (action === 'logout') { run('DELETE FROM chef_sessions WHERE hash=?', digest(key)); return { ok: true } }
    if (action === 'apply') {
      const job = one('SELECT id FROM jobs WHERE id=? AND published=1 AND deadline>=?', text(d.job, 36), today())
      if (!job) fail('Applications have closed for this position.', 409)
      if (d.confirm !== true) fail('Confirm that you want to submit your profile to ChefLink.')
      const ref = randomUUID()
      if (!run('INSERT INTO applications VALUES(?,?,?,?,?) ON CONFLICT(job,chef) DO NOTHING', ref, job.id, id, text(d.cover, 1400, 10), now()).changes) fail('You already applied for this position.', 409)
      return { ref }
    }
    if (action === 'update') {
      const before = one(`SELECT ${personal} FROM chefs WHERE id=?`, id)
      const p = profile(d), photo = file(d.photo), cv = file(d.cv, true)
      const changed = Object.keys(p).some(k => !['consent', 'available'].includes(k) && p[k] !== before[k]) || photo || cv || d.removePhoto || d.removeCV
      const result = run(`UPDATE chefs SET name=?,phone=?,town=?,qualification=?,years=?,specialities=?,about=?,available=?,consent=?,
        verified=?,photo=CASE WHEN ? THEN NULL ELSE coalesce(?,photo) END,cv=CASE WHEN ? THEN NULL ELSE coalesce(?,cv) END,
        revision=revision+1,consent_time=? WHERE id=? AND revision=?`, ...Object.values(p), changed ? 0 : before.verified,
        d.removePhoto ? 1 : 0, photo, d.removeCV ? 1 : 0, cv, p.consent ? now() : null, id, Number(d.revision))
      if (!result.changes) fail('This profile changed. Refresh before saving.', 409)
    }
    return {
      csrf: who.csrf, profile: one(`SELECT ${personal} FROM chefs WHERE id=?`, id),
      applications: rows('SELECT a.id,a.job,a.created,j.title FROM applications a JOIN jobs j ON a.job=j.id WHERE a.chef=? ORDER BY a.created DESC', id)
    }
  }
  function staffing(d, key) {
    let target = ''
    if (d.chef) {
      const row = one(`SELECT id,name,available FROM chefs WHERE ${visible} AND id=?`, text(d.chef, 36))
      if (!row || row.available === 'Unavailable') fail('This chef is currently unavailable. Please choose another chef.', 409)
      target = `Requested chef — ${row.name} (${row.id})\n`
    }
    const amount = bounded(d.count, 1, 1000)
    const type = option(d.kind, jobTypes)
    const message = target + `${amount} × ${line(d.role, 80)} · ${type}\nQualifications — ${line(d.qualification, 160)}\nBudget — ${line(d.budget, 90)}\nOrganisation — ${line(d.organisation, 90, 0) || 'Private client'}\n${text(d.message, 480, 0)}`
    return store.create({ ...d, town: line(d.town, 70, 2), message, service: 'hire' }, key)
  }
  function media(type, id, who, staff) {
    const priv = staff || who?.chef === id
    let blob
    if (type === 'cv' && priv) blob = one('SELECT cv FROM chefs WHERE id=?', id)?.cv
    if (type === 'photo') blob = one(`SELECT photo FROM chefs WHERE id=? AND (? OR (${visible}))`, id, priv ? 1 : 0)?.photo
    if (type === 'logo') blob = one('SELECT logo FROM partners WHERE id=? AND (published=1 OR ?)', id, staff ? 1 : 0)?.logo
    if (!blob) fail('File unavailable.', 404)
    return { blob, mime: type === 'cv' ? 'application/pdf' : imageType(blob) }
  }

  function track(event, item = '') {
    run(`INSERT INTO metrics VALUES (?,?,?,1) ON CONFLICT(day,event,item) DO UPDATE SET total=total+1`, today(), event, item)
  }
  function measure({ event, item }) {
    // No arbitrary page names, form fields, URLs, visitor IDs or query strings.
    if (event === 'Page view') {
      if (!/^\/(?:about|chefs|contact|jobs|hire|community|team|for-chefs|privacy|services(?:\/(?:event|permanent|temporary|private))?)?$/.test(item)) fail('Unknown page.')
    } else if (event === 'Visit') {
      option(item, ['Direct / unknown', 'Social', 'Search', 'Other site'])
    } else if (event === 'Partner impression' || event === 'Partner click') {
      if (!one('SELECT id FROM partners WHERE published=1 AND id=?', text(item, 36))) return
    } else if (event === 'Profile impression' || event === 'Profile open' || event === 'Request click') {
      if (!one(`SELECT id FROM chefs WHERE ${visible} AND id=?`, text(item, 36))) return
    } else {
      option(event, ['WhatsApp draft', 'Video start', 'Guide open', 'Contact link'])
      item = ''
    }
    track(event, item)
  }
  function insights(days) {
    const period = option(Number(days || 30), [1, 7, 30, 90])
    const start = new Date(Date.now() + 7200000 - (period - 1) * 86400000).toISOString().slice(0, 10)
    return {
      start, end: today(), period,
      totals: rows('SELECT event,sum(total) total FROM metrics WHERE day>=? GROUP BY event ORDER BY total DESC', start),
      traffic: rows(`SELECT day,sum(total) total FROM metrics WHERE event='Page view' AND day>=? GROUP BY day ORDER BY day`, start),
      breakdown: rows(`SELECT m.event,COALESCE(p.name,c.name,m.item) label,sum(m.total) total
        FROM metrics m LEFT JOIN partners p ON m.item=p.id LEFT JOIN chefs c ON m.item=c.id
        WHERE m.day>=? AND m.item<>'' GROUP BY m.event,m.item ORDER BY total DESC`, start)
    }
  }
  function desk(key, query) {
    if (key === 'traffic') return insights(query.get('days'))
    const page = Math.max(1, Math.min(999999, parseInt(query.get('page')) || 1))
    const select = {
      chefs: `SELECT ${personal} FROM chefs ORDER BY verified,created DESC`,
      jobs: `SELECT ${publicJobs},published FROM jobs ORDER BY created DESC`,
      applications: `SELECT a.id,a.created,a.cover,a.chef,j.title,c.name,c.town,c.email,c.phone,c.qualification,c.years,c.specialities,c.about,c.cv IS NOT NULL AS hasCV,c.verified
        FROM applications a JOIN jobs j ON j.id=a.job JOIN chefs c ON c.id=a.chef ORDER BY a.created DESC`,
      partners: `SELECT ${partnerFields} FROM partners ORDER BY created DESC`,
      posts: `SELECT ${postFields} FROM posts ORDER BY created DESC`
    }
    if (!Object.hasOwn(select, key)) fail('Unknown section.', 404)
    return { page, rows: rows(select[key] + ' LIMIT 20 OFFSET ?', (page - 1) * 20), count: one('SELECT count(*) n FROM ' + key).n }
  }
  function manage(key, d) {
    const id = d.id ? text(d.id, 36) : randomUUID()
    if (key === 'chefs') {
      const result = run('UPDATE chefs SET verified=?,review_time=? WHERE id=? AND revision=?', d.verified === true ? 1 : 0, now(), id, Number(d.revision))
      if (!result.changes) fail('Please reload this profile before reviewing it.', 409)
      return { ok: true }
    }
    option(key, ['jobs', 'partners', 'posts'])
    if (d.command === 'toggle') {
      if (!run('UPDATE ' + key + ' SET published=? WHERE id=?', d.published === true ? 1 : 0, id).changes) fail('No such record.', 404)
      return { ok: true }
    }
    let values = {}
    if (key === 'jobs') {
      const deadline = line(d.deadline, 10)
      const dt = new Date(deadline + 'T00:00:00Z')
      if (!Number.isFinite(dt.getTime()) || dt.toISOString().slice(0, 10) !== deadline || deadline < today()) fail('Choose a deadline today or later.')
      values = { title: line(d.title, 120), town: line(d.town, 80), kind: option(d.kind, jobTypes), description: text(d.description, 2400, 10), qualification: text(d.qualification, 600), deadline }
    }
    if (key === 'partners') {
      values = { name: line(d.name, 100), description: text(d.description, 320), link: website(d.link) }
      if (d.logo) values.logo = file(d.logo)
      else if (!d.id) fail('Add the partner’s approved logo.')
    }
    if (key === 'posts') values = { section: option(d.section, sections), title: line(d.title, 110), description: text(d.description, 3200, 10), link: website(d.link) }
    values.published = d.published === true ? 1 : 0
    const names = Object.keys(values)
    if (d.id) {
      if (!run(`UPDATE ${key} SET ${names.map(n => n + '=?').join(',')} WHERE id=?`, ...Object.values(values), id).changes) fail('No such record.', 404)
    } else {
      run(`INSERT INTO ${key}(${names.join(',')},id,created) VALUES(${names.map(() => '?').join(',')},?,?)`, ...Object.values(values), id, now())
    }
    return { id }
  }
  return { publicInfo, chefSession, access, account, staffing, media, measure, desk, manage }
}
