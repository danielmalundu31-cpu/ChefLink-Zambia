// Exercise the shipped front-end script without network access or a WhatsApp send.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'
import { webcrypto } from 'node:crypto'

const code = readFileSync(new URL('../public/site.js', import.meta.url), 'utf8')
class Element {
  constructor(value = '') {
    this.value = value
    this.dataset = {}
    this.children = []
    this.listeners = {}
    this.classList = { toggle() { }, contains: () => false }
    this.hidden = true
  }
  addEventListener(type, fn) { this.listeners[type] = fn }
  setAttribute(name, v) { this[name] = v }
  append(...items) { this.children.push(...items) }
  focus() { }
  setCustomValidity(s) { this.warning = s }
  reportValidity() { }
  click() { this.listeners.click?.({ target: this }) }
  submit(value) { return this.listeners.submit({ preventDefault() { }, submitter: { value } }) }
}
function fixture() {
  const nodes = new Map()
  const el = s => {
    if (!nodes.has(s)) {
      const o = new Element()
      o.querySelector = child => el(s + ' ' + child)
      o.querySelectorAll = () => []
      nodes.set(s, o)
    }
    return nodes.get(s)
  }
  const doc = new Element()
  doc.querySelector = selector => ['.hero', '#film'].includes(selector) ? null : el(selector)
  doc.querySelectorAll = () => []
  doc.createElement = () => new Element()
  const enquiry = el('#enquiry')
  enquiry.hidden = false
  const raw = { name: 'Test Visitor', contact: 'visitor@example.org', date: '', town: 'Lusaka', service: 'event', message: 'Dinner & dessert for 80 + tea?', website: '' }
  enquiry.elements = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, new Element(v)]))
  enquiry.elements.service.selectedOptions = [{ textContent: 'Event & function chefs' }]
  enquiry.dataset.number = '260963703478'
  const opened = [], requests = []
  const window = { matchMedia: () => new Element(), open: url => opened.push(url) }
  const context = {
    document: doc, crypto: webcrypto, location: { pathname: '/contact' }, window, AbortSignal, URLSearchParams,
    FormData: class { constructor() { return Object.entries(raw) } },
    fetch: async (url, options) => { requests.push([url, options]); return { ok: true, json: async () => ({ ref: 'CL-EXAMPLE' }) } }
  }
  vm.runInNewContext(code, context)
  return { el, enquiry, opened, requests, raw }
}
test('WhatsApp opens an encoded message for the requested number without storing a record', async () => {
  const { enquiry, opened, requests, raw } = fixture()
  await enquiry.submit('whatsapp')
  assert.equal(opened.length, 1)
  const link = new URL(opened[0])
  assert.equal(link.origin + link.pathname, 'https://wa.me/260963703478')
  for (const key of ['name', 'message', 'contact', 'town']) assert.ok(link.searchParams.get('text').includes(raw[key]))
  assert.equal(requests.length, 0)
})
test('website submission sends the form and shows its acknowledgement', async () => {
  const { enquiry, opened, requests, el, raw } = fixture()
  await enquiry.submit('website')
  assert.equal(requests[0][0], '/api/enquiries')
  assert.deepEqual(JSON.parse(requests[0][1].body), raw)
  assert.match(requests[0][1].headers['Idempotency-Key'], /^[a-f0-9]{32}$/)
  assert.equal(opened.length, 0)
  assert.equal(el('.success strong').textContent, 'CL-EXAMPLE')
  assert.equal(enquiry.hidden, true)
})
test('the local guide recommends event and career paths and closes', () => {
  const { el, requests } = fixture()
  el('#guide-launch').click()
  assert.equal(el('#guide-panel').hidden, false)
  for (const [message, path] of [['I need someone for a wedding', 'event'], ['I am a chef looking for work', 'career'], ['we need weekend cover', 'temporary'], ['a family meal', 'private'], ['a permanent hire', 'permanent']]) {
    el('#guide-form input').value = message
    el('#guide-form').submit()
    assert.ok(el('.thread').children.some(e => e.href === '/contact?service=' + path))
  }
  el('#guide-close').click()
  assert.equal(el('#guide-panel').hidden, true)
  assert.equal(requests.length, 0)
})
