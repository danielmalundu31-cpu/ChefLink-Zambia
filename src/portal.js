import { availability, jobTypes, sections, today } from './platform.js'
import { label, html as h, icon, cta, link, picture } from './ui.js'
import { company, team } from './content.js'

const options = (arr, current) => arr.map(v => `<option ${v === current ? 'selected' : ''}>${h(v)}</option>`).join('')
const date = d => new Date(d.length === 10 ? d + 'T12:00:00Z' : d).toLocaleDateString('en-GB', { timeZone: 'Africa/Lusaka', day: 'numeric', month: 'short', year: 'numeric' })
const img = (s, alt) => picture(s, alt, 'port-photo', false)
const honey = '<label class="trap" aria-hidden="true">Leave empty<input tabindex="-1" name="website" autocomplete="off"></label>'
const hint = '<p role="status" class="feedback"></p>'
const input = (title, name, max, more = '', required = true) => `<label>${title}<input name="${name}" maxlength="${max}" ${more} ${required ? 'required' : ''}></label>`
const demo = process.env.DEMO_MODE === '1' || ((process.env.RENDER === 'true' || process.env.VERCEL === '1') && process.env.DEMO_MODE !== '0')
export const notice = demo ? '<div class="demo">Presentation site · Use fictional details only. Demo records are temporary.</div>' : ''
const panel = (tag, heading, desc, photo, action = '') => `<section class="port-hero hero-${photo}"><div class="wrap"><div>${label(tag)}<h1>${heading}</h1><p>${desc}</p>${action}</div>${img(photo, '')}</div></section>`
export function quickLinks() {
    return `<nav class="quick" aria-label="ChefLink portals"><div class="wrap">${[
        ['chef', 'Find a chef', '/chefs'], ['case', 'Browse jobs', '/jobs'], ['cloche', 'Request staff', '/hire'], ['plus', 'Register as a chef', '/account#register']
    ].map(([glyph, title, href]) => `<a href="${href}">${icon(glyph, 24)} ${title} ${icon('up', 15)}</a>`).join('')}</div></nav>`
}
export function directory({ directory: d = { results: [], count: 0, search: '', place: '', min: 0 } }, url) {
    const pageLink = (n, name) => { const qs = new URLSearchParams(url.searchParams); qs.set('page', n); return link(name, '/chefs?' + h(qs.toString())) }
    const searched = d.search || d.place || d.min || d.status
    return panel('Chef directory', 'Find a <em>chef.</em>', 'Search by town, experience or speciality. Every listed chef has passed a staff review and agreed to share their profile.', 'permanent', cta('Request staff', '/hire', 'orange')) +
        `<section class="wrap portal-list">
 <form class="find-chef" action="/chefs" method="get">
 <label>Chef or skill<input type="search" name="q" maxlength="80" placeholder="Name, pastry, grill…" value="${h(d.search)}"></label>
 <label>Location<input type="search" name="town" maxlength="70" placeholder="Town or city" value="${h(d.place)}"></label>
 <label>Minimum years<input type="number" min="0" max="80" name="years" value="${d.min || ''}" placeholder="Any"></label>
 <label>Availability<select name="availability"><option value="">Any availability</option>${options(availability, d.status)}</select></label>
 <button class="btn navy">Search ${icon('arrow', 17)}</button></form>
 <div class="list-head">${label(`${d.count} verified ${d.count === 1 ? 'chef' : 'chefs'}`)}${searched ? link('Clear filters', '/chefs') : link('Join the directory', '/account#register')}</div>
 ${d.results.length ? `<div class="people">${d.results.map(c => `<article class="person" data-profile="${c.id}">
 <div class="person-top">${c.hasPhoto ? `<img src="/api/files/photo/${c.id}" alt="${h(c.name)}" loading="lazy">` : `<span class="initial">${h(c.name[0])}</span>`}
 <div><span class="badge">${icon('check', 15)} Verified</span><h2>${h(c.name)}</h2><small>${icon('pin', 16)} ${h(c.town)}</small></div></div>
 <p><b>${h(c.specialities)}</b></p>
 <p>${h(c.qualification)} · ${c.years} ${c.years === 1 ? 'year' : 'years'} of experience</p>
 <details><summary>Chef profile ${icon('plus', 16)}</summary><p class="copy">${h(c.about)}</p></details>
 <div class="row"><b>${c.available}</b>${c.available === 'Unavailable' ? link('Find cover', '/hire') : `<a class="btn navy" data-request="${c.id}" href="/hire?chef=${c.id}">Request This Chef ${icon('arrow', 16)}</a>`}</div></article>`).join('')}</div>
 <div class="row">${d.page > 1 ? pageLink(d.page - 1, 'Previous') : ''}${d.page * 12 < d.count ? pageLink(d.page + 1, 'Next') : ''}</div>` :
            empty(searched ? 'No matching chefs.' : 'Tell us who you need.', searched ? 'Try a different speciality or ask our team for help.' : 'There are no public profiles yet. Send us your requirements and the team can search on your behalf.', 'Request staff', '/hire', 'prep')}
 </section>`
}
function empty(title, body, action, href, photo) {
    return `<div class="port-empty">${img(photo, '')}<div><h2>${title}</h2><p>${body}</p>${cta(action, href, 'navy')}</div></div>`
}
export function account() {
    return `<div class="wrap split portal-list"><aside>${label('Chef account')}<h1>Your chef<br><em>profile.</em></h1>
 <p>Keep your experience and availability up to date. You can apply for work privately or ask to join the public directory.</p>
 <div id="member-note"></div>${img('career', 'An experienced chef showing a colleague how to prepare herbs')}
 <div class="row">${link('Explore jobs', '/jobs')} ${link('View directory', '/chefs')}</div></aside>
 <section class="panel forms">
 <div id="access-tabs" class="switch"><a href="#login">Sign in</a><a href="#register">Register</a></div>
 <form id="member-login" method="post"><h2>Welcome back.</h2>
 ${input('Email', 'email', 180, 'type="email" autocomplete="username"')}
 ${input('Password', 'password', 160, 'type="password" autocomplete="current-password" minlength="12"')}
 <button class="btn navy">Sign in ${icon('arrow')}</button>${hint}<p>New to ChefLink? <a href="#register" class="link">Create a profile</a></p></form>
 <form id="profile" method="post" hidden>
 <div class="row"><h2 id="edit-title">Create a profile</h2><button id="leave" class="link" type="button" hidden>Sign out</button></div>
 <div class="form-row">${input('Full name', 'name', 80, 'autocomplete="name" minlength="2"')}${input('Town or city', 'town', 70, 'minlength="2" autocomplete="address-level2"')}</div>
 <div id="credentials">${input('Email · private', 'email', 180, 'type="email" autocomplete="username"')}
 ${input('Password · at least 12 characters', 'password', 160, 'type="password" minlength="12" autocomplete="new-password"')}</div>
 ${input('Phone · private, optional', 'phone', 30, 'type="tel" autocomplete="tel"', false)}
 <div class="form-row">${input('Years of experience', 'years', 2, 'type="number" min="0" max="80"')}<label>Availability<select name="available">${options(availability)}</select></label></div>
 ${input('Qualifications or training', 'qualification', 220, 'placeholder="Qualification or practical training"')}
 ${input('Specialities', 'specialities', 180, 'placeholder="e.g. Zambian cuisine, pastry" minlength="2"')}
 <label>Professional experience<textarea name="about" rows="4" minlength="10" maxlength="800" required placeholder="Tell clients about your kitchens and the dishes you prepare. Leave out personal contact details."></textarea></label>
 <h3>Supporting files</h3><p class="fine">Optional. Your photo can appear with your public profile. Your CV stays private. Leave out identification documents and bank details.</p>
 <label>Portrait · image up to 2 MB<input name="photo" type="file" accept="image/png,image/jpeg,image/webp"></label><div id="current-photo"></div>
 <label>CV · PDF up to 3 MB<input name="cv" type="file" accept="application/pdf"></label><div id="current-cv"></div>
 <label class="tick"><input name="consent" type="checkbox">I agree to show my name, photo, location, qualifications, experience, specialities and availability publicly after verification.</label>
 <p class="fine">You can untick this box and save to withdraw consent. Changes to your professional details or files require another review. <a href="/privacy">Privacy details</a></p>${honey}
 <button class="btn navy" id="save-profile">Create chef account</button>${hint}</form>
 <noscript>Enable JavaScript to manage your chef account.</noscript></section></div>`
}
export function jobs({ jobs: roles = [] }) {
    return panel('Career opportunities', 'Your next <em>role.</em>', 'Explore kitchens hiring across Zambia. Apply with a ChefLink profile and a short introduction.', 'career', cta('Chef account', '/account')) +
        `<section class="wrap portal-list">
 <div class="list-head">${label('Current openings')}${link('Register as a chef', '/account#register')}</div>
 ${roles.length ? roles.map(j => `<article id="role-${j.id}" class="vacancy panel"><div class="row">${label(h(j.kind) + ' · ' + h(j.town))}<span class="deadline">Closes ${date(j.deadline)} · 23:59 CAT</span></div>
 <h2>${h(j.title)}</h2><p class="copy">${h(j.description)}</p><h3>Qualifications</h3><p class="copy">${h(j.qualification)}</p>
 <details><summary>Apply for this job ${icon('plus', 18)}</summary>
 <a class="link job-login" href="/account?job=${j.id}">Sign in or register to apply ${icon('arrow')}</a>
 <form data-job="${j.id}" method="post" hidden><label>Why are you interested?<textarea name="cover" rows="4" maxlength="1400" minlength="10" required></textarea></label>
 <label class="tick"><input name="confirm" type="checkbox" required>I agree to share my current profile, contact details and any attached CV with ChefLink for this application.</label>
 <button class="btn navy">Submit application</button>${hint}</form></details></article>`).join('') :
            empty('No open roles today.', 'Create your chef profile now so you can apply when a vacancy is posted.', 'Create a profile', '/account#register', 'temporary')}
 </section>`
}
export function hire(info) {
    const chef = info.selected
    const unavailable = chef === null || chef?.available === 'Unavailable'
    if (unavailable) return `<section class="wrap portal-list">${empty('Chef unavailable.', 'This profile is no longer accepting requests. Choose another professional or send a general staffing brief.', 'Back to directory', '/chefs', 'service')}</section>`
    return `<div class="wrap split portal-list"><aside>${label('Client portal')}<h1>Request <em>staff.</em></h1>
 <p>From a single private dinner to a full hotel team, tell us what you need. Our team will confirm availability, fees and next steps.</p>${img('service', 'Food being prepared for a large gathering')}
 ${link('Browse the chef directory', '/chefs')}</aside>
 <section class="panel forms"><form method="post" id="staffing" data-wa="${company.whatsapp}" data-person="${h(chef?.name || '')}">
 <h2>${chef ? 'Request ' + h(chef.name) : 'Your staffing brief'}</h2><input type="hidden" name="chef" value="${chef?.id || ''}">
 <div class="form-row">${input('Contact name', 'name', 90, 'autocomplete="name"')}${input('Phone or email', 'contact', 140, 'minlength="4"')}</div>
 ${input('Organisation · optional', 'organisation', 90, 'autocomplete="organization"', false)}
 <div class="form-row">${input('Type of chef', 'role', 80, 'placeholder="e.g. Sous chef"')}${input('Number required', 'count', 4, 'type="number" min="1" max="1000" value="1"')}</div>
 ${input('Required qualifications', 'qualification', 160, 'placeholder="e.g. Culinary diploma or equivalent"')}
 <div class="form-row"><label>Employment type<select name="kind">${options(jobTypes)}</select></label>${input('Location', 'town', 70, 'minlength="2" placeholder="Town or venue"')}</div>
 <div class="form-row">${input('Budget · ZMW', 'budget', 90, 'placeholder="e.g. K1,200 per shift"')}${input('Start date · optional', 'date', 10, `type="date" min="${today()}"`, false)}</div>
 <label>Additional details · optional<textarea rows="3" name="message" maxlength="480" placeholder="Hours, menu, covers or special requirements"></textarea></label>
 ${honey}<p class="fine">A website request goes to our staffing inbox. WhatsApp opens a draft. A request does not confirm a booking. <a href="/privacy">Privacy details</a></p>
 <div class="row"><button class="btn navy" value="web">Send request ${icon('arrow', 17)}</button><button class="btn outline" value="wa">${icon('wa')} WhatsApp</button></div>${hint}
 </form></section></div>`
}

function post(p, short = false) {
    return `<article id="post-${p.id}" class="panel feature">${label(h(p.section))}<h3>${h(p.title)}</h3>
 <small>${date(p.created)}</small><p class="copy">${h(short && p.description.length > 130 ? p.description.slice(0, 130) + '…' : p.description)}</p>
 ${short ? link('Read more', '/community#post-' + p.id) : p.link ? `<a class="link" href="${h(p.link)}" rel="noopener noreferrer" target="_blank">Learn more ${icon('up', 16)}</a>` : ''}</article>`
}
export function community({ posts = [] }) {
    const blocks = sections.map(s => [s, posts.filter(p => p.section === s)]).filter(([, items]) => items.length)
    return panel('ChefLink Zambia', 'Community <em>news.</em>', 'Training, competitions, chef stories and news from ChefLink Zambia.', 'banquet') +
        `<div class="wrap portal-list">${blocks.length ? blocks.map(([name, items]) => `<section class="collection"><h2>${name === 'Academy' ? 'ChefLink Academy' : name}</h2><div class="people">${items.map(p => post(p)).join('')}</div></section>`).join('') : empty('Meet the team.', 'Our team can help with training enquiries, events and partnership proposals.', 'Contact ChefLink', '/contact', 'prep')}</div>`
}
export function ending({ news = [], partners = [] }) {
    return `${news.length ? `<section class="wrap updates"><div class="section-heading"><h2>At <em>ChefLink.</em></h2>${link('All updates', '/community')}</div><div class="people">${news.map(p => post(p, true)).join('')}</div></section>` : ''}
 <section id="partners"><div class="wrap">
 <div class="section-heading"><div>${label('Hotels · Restaurants · Institutions')}<h2>Partners &amp; <em>collaborators.</em></h2></div>${link('Partner with us', '/contact')}</div>
 ${partners.length ? `<div class="partner-grid">${partners.map(p => `<article>
 <img data-partner="${p.id}" loading="lazy" src="/api/files/logo/${p.id}" alt="${h(p.name)} logo">
 <h3>${h(p.name)}</h3><p>${h(p.description)}</p>${p.link ? `<a class="link" href="${h(p.link)}" data-partner-link="${p.id}" target="_blank" rel="noopener noreferrer">Visit website ${icon('up', 15)}</a>` : ''}</article>`).join('')}</div>` :
            '<p>We welcome partnerships with hotels, restaurants and institutions that want to train, hire or mentor culinary professionals in Zambia.</p>'}
 </div></section>`
}
export function roster() {
    const card = ([name, role, abbr, duty, photo]) => `<article class="leader"><div class="face"><img src="/images/${photo}.webp" class="${photo}" alt="${name}"></div><div>
 <span>${abbr}</span><h3>${name}</h3><b>${role}</b><p>${duty}</p></div></article>`
    return `<section class="wrap team-list"><div>${label('ChefLink Zambia')}<h1>Meet <em>our team.</em></h1>
 <p>Meet the people who run ChefLink, support clients and represent our chefs.</p><a class="link team-download" href="/media/cheflink-team.pdf" download>Download team sheet (PDF) ${icon('download', 17)}</a></div>
 ${[['Executive leadership', 0, 2], ['Operations & client relations', 2, 5], ['Marketing & brand', 5, 8]].map(([name, start, end]) => `<section><h2>${name}</h2><div class="leaders">${team.slice(start, end).map(card).join('')}</div></section>`).join('')}</section>`
}
export function workspace() {
    return `<nav class="staff-nav" aria-label="Staff"><button data-desk="inbox" aria-pressed="true">Enquiries</button>
 ${[['traffic', 'Traffic'], ['chefs', 'Verification'], ['jobs', 'Jobs'], ['applications', 'Applications'], ['partners', 'Partners'], ['posts', 'Publishing']].map(([key, name]) => `<button data-desk="${key}" aria-pressed="false">${name}</button>`).join('')}</nav>
 <section id="desk-content" hidden></section>`
}
