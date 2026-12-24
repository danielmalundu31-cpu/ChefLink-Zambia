'use strict'
const get = selector => document.querySelector(selector)
const login = get('#login'), desk = get('#desk'), signout = get('#signout'), filters = get('#filters'), results = get('#results')
const message = get('#admin-status'), next = get('#next'), previous = get('#previous')
const states = ['New', 'In progress', 'Closed']
const labels = { general: 'General enquiry', hire: 'Hire a chef', permanent: 'Full-time placement', temporary: 'Temporary staffing', event: 'Event chefs', private: 'Private chefs', career: 'Career support' }
let csrf = '', page = 1, loading = 0
function create(tag, content, cls = '') {
  const el = document.createElement(tag)
  el.textContent = content
  el.className = cls
  return el
}
function signedIn(active) {
  login.hidden = active
  desk.hidden = signout.hidden = !active
  if (!active) {
    csrf = ''
    loading++
    results.replaceChildren()
    get('#stats').replaceChildren()
    filters.reset()
    login.reset()
    login.elements.password.focus()
  }
}
async function request(url, method = 'GET', data) {
  const res = await fetch('/api/' + url, {
    method, headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
    body: data ? JSON.stringify(data) : undefined, cache: 'no-store'
  })
  const obj = await res.json()
  if (!res.ok) {
    if (res.status === 401) signedIn(false)
    throw Error(obj.error || 'Please try again.')
  }
  return obj
}
function failed(err) {
  message.textContent = err.message
  message.scrollIntoView({ block: 'nearest' })
}
function card(row) {
  const box = create('article', '', 'record')
  const top = create('div', '', 'record-head')
  const date = new Date(row.created).toLocaleString('en-GB', { timeZone: 'Africa/Lusaka', dateStyle: 'medium', timeStyle: 'short' })
  top.append(create('span', row.ref + ' · ' + date + ' CAT'), create('span', row.status, 'status-pill'))
  const title = create('h3', row.name + ' · ' + labels[row.service])
  const contact = create('a', row.contact)
  contact.href = row.contact.includes('@') ? 'mailto:' + encodeURIComponent(row.contact).replace('%40', '@') : 'tel:' + row.contact.replace(/[^\d+]/g, '')
  const select = create('select', '')
  select.setAttribute('aria-label', 'Status of ' + row.ref)
  for (const s of states) select.add(new Option(s, s, false, s === row.status))
  const del = create('button', 'Delete')
  const actions = create('div', '', 'record-actions')
  actions.append(contact, select, del)
  box.append(top, title)
  if (row.town || row.date) box.append(create('p', [row.town, row.date].filter(Boolean).join(' · ')))
  box.append(create('p', row.message), actions)
  select.onchange = async () => {
    select.disabled = true
    try { await request('enquiries/' + row.ref, 'PATCH', { status: select.value }); await load() }
    catch (e) { failed(e); select.value = row.status; select.disabled = false }
  }
  del.onclick = async () => {
    if (!confirm('Permanently delete enquiry ' + row.ref + ' from the live inbox?')) return
    del.disabled = true
    try { await request('enquiries/' + row.ref, 'DELETE'); await load() }
    catch (e) { failed(e); del.disabled = false }
  }
  return box
}
async function load() {
  const id = ++loading
  message.textContent = ''
  const qs = new URLSearchParams(new FormData(filters))
  qs.set('page', page)
  const data = await request('enquiries?' + qs)
  if (id !== loading) return
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize))
  if (page > pages) { page = pages; return load() }
  get('#stats').replaceChildren(...states.map(status => create('span', status + ' · ' + (data.counts.find(c => c.status === status)?.total || 0))))
  results.replaceChildren(...data.rows.map(card))
  if (!data.rows.length) results.append(create('p', 'No enquiries found.'))
  previous.disabled = page <= 1
  next.disabled = page >= pages
  get('.pager span').textContent = 'Page ' + page + ' of ' + pages
}
async function enter(session) {
  csrf = session.csrf
  signedIn(true)
  page = 1
  await load()
}
login.onsubmit = async e => {
  e.preventDefault()
  get('#login button').disabled = true
  try {
    const session = await request('login', 'POST', { password: login.elements.password.value })
    login.reset()
    await enter(session)
  } catch (e) { failed(e) }
  finally { get('#login button').disabled = false }
}
signout.onclick = async () => {
  try { await request('logout', 'POST'); signedIn(false); message.textContent = 'Signed out.' }
  catch (e) { failed(e) }
}
filters.onsubmit = e => { e.preventDefault(); page = 1; load().catch(failed) }
filters.elements.status.onchange = () => filters.requestSubmit()
function go(n) { page += n; load().catch(failed); filters.scrollIntoView() }
previous.onclick = () => go(-1)
next.onclick = () => go(1)
window.addEventListener('pageshow', e => { if (e.persisted) location.reload() })
request('session').then(enter).catch(e => { signedIn(false); if (e.message !== 'Please sign in.') failed(e) })
