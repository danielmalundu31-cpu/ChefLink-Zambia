import { company, creator, services } from './content.js'
const paths = {
  palette:'<path d="M12 2a10 10 0 1 0 0 20h1.3c1.6 0 2.1-1.4 1.3-2.6l-.8-1.3c-.8-1.2 0-2.9 1.5-2.9H18c2.6 0 4-1.6 4-4.2C22 6 17.6 2 12 2Z"/><path d="M6.9 13h.01m1.6-5H8.5M13 6.8h.01M17.5 10h.01" stroke-width="3"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  up:'<path d="M5 19 19 5M6 5h13v13"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  chat:'<path d="M21 11.5a9 9 0 0 1-9 9c-1.8 0-3-.2-4.6-1L3 21l1.3-4.6A9 9 0 1 1 21 11.5Z"/><path stroke-width="2.5" d="M8.4 11.6h.01m3.59 0h.01m3.59 0h.01"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>',
  play:'<path fill="currentColor" stroke="none" d="M6.6 4.5Q6.6 2.6 8.3 3.6L21 11q1.7 1 0 2L8.3 20.4q-1.7 1-1.7-.9Z"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  pin:'<path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m2 6 10 7L22 6"/>',
  phone:'<path d="M5 3h3l2.1 5.3-2.2 2.2a13 13 0 0 0 5.6 5.6l2.2-2.2L21 16v3a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4"/>',
  chef:'<path d="M5 13a4.5 4.5 0 1 1 2.3-8.6 5.3 5.3 0 0 1 9.4 0A4.5 4.5 0 1 1 19 13v8H5v-8ZM5 17h14M9 13l-1-3m7 3 1-3m-4 3v-3"/>',
  home:'<path d="m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9"/>',
  cloche:'<path d="M2 17h20M5 20h14M4 17v-2a8 8 0 1 1 16 0v2M12 7V4m-2 0h4"/>',
  case:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V3h8v4M2 12q10 5 20 0m-10 1v3"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  send:'<path d="m21 3-6 18-4-8-8-4 18-6ZM11 13 21 3"/>',
  wa:'<path d="M21.5 11.7a9.5 9.5 0 0 1-14 8.4L2 21.6l1.5-5.3a9.5 9.5 0 1 1 18-4.6Z"/><path fill="currentColor" stroke="none" d="M8.4 6.8q.8-.2 1.2.5l1 2.2q.2.5-.7 1.4l-.3.4a7 7 0 0 0 3.4 3q.4.2.7-.2l.8-1q.2-.3.6-.2l2.3 1.1q.4.2.3.8c-.2 1.6-1.9 2.6-3.7 2C10 15.7 7 12 6.8 9.8c-.2-1.5.8-2.9 1.6-3Z"/>'
}
export const icon = (name,size=20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${paths[name]}</svg>`
export const html = s => String(s).replace(/[&<>"']/g, v => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[v])
export const phone = n => '+' + n.match(/.{3}/g).join(' ')
export const dest = s => s.id === 'career' ? '/for-chefs' : '/services/'+s.id
export const cta = (label,href,style='orange',glyph='arrow') => `<a class="btn ${style}" href="${href}">${label} ${icon(glyph,19)}</a>`
export const link = (label,href) => `<a class="link" href="${href}">${label} ${icon('arrow',18)}</a>`
export const label = text => `<div class="label">${text}</div>`
export const picture = (src,alt='',cls='photo',lazy=true) => `<img class="${cls}" src="/images/${src}.webp" alt="${html(alt)}" ${lazy?'loading="lazy"':'fetchpriority="high"'}>`
<<<<<<< HEAD
export const profile = `<a class="link" href="/media/cheflink-profile.pdf" download>Original company profile (PDF) ${icon('download',17)}</a>`
export const list = items => `<ul class="checks">${items.map(i=>`<li>${icon('check',16)}<span>${i}</span></li>`).join('')}</ul>`
export const brand = `<a href="/" class="brand" aria-label="ChefLink Zambia home"><img src="/images/mark.png" alt="" width="59" height="49"><span>Chef<b>Link</b><small>Zambia</small></span></a>`
const nav = [
  ['Home','/'],['Services','/services'],['Chef directory','/chefs'],['Jobs','/jobs'],['About us','/about'],['Our team','/team']
=======
export const profile = `<a class="link" href="/media/cheflink-profile.pdf" download>Company profile (PDF) ${icon('download',17)}</a>`
export const list = items => `<ul class="checks">${items.map(i=>`<li>${icon('check',16)}<span>${i}</span></li>`).join('')}</ul>`
export const brand = `<a href="/" class="brand" aria-label="ChefLink Zambia home"><img src="/images/mark.png" alt="" width="59" height="49"><span>Chef<b>Link</b><small>Zambia</small></span></a>`
const nav = [
  ['Home','/'],['Services','/services'],['About us','/about'],['Our team','/team'],['For chefs','/for-chefs']
>>>>>>> origin/main
]
function header(path) {
  const links=nav.map(([title,url]) => {
    const active=path===url || url==='/services' && path.startsWith('/services/')
    const anchor=`<a href="${url}" ${active?'aria-current="page"':''}>${title}</a>`
    return url!=='/services' ? anchor : `<div class="nav-services">${anchor}<button type="button" id="drop" aria-expanded="false" aria-controls="dropmenu" aria-label="Service menu">${icon('down',15)}</button>
<<<<<<< HEAD
      <div id="dropmenu" hidden><a href="/hire">${icon('chef')} Request staff</a>${services.map(s=>`<a href="${dest(s)}">${icon(s.icon)} ${s.name}</a>`).join('')}</div></div>`
  }).join('')
  return `<a class="skip" href="#main">Skip to content</a><header class="site-head"><div class="wrap bar">${brand}
    <nav id="navigation" aria-label="Main">${links}<a class="mobile-contact" href="/contact">Contact us</a><div class="themes">
        <button id="theme-trigger" aria-controls="theme-options" aria-expanded="false" aria-label="Change appearance" title="Change appearance">${icon('palette',21)}<span>Appearance</span></button>
        <div id="theme-options" hidden><strong>Appearance</strong>${[['classic','ChefLink classic'],['garden','Royal blue'],['plum','Warm orange'],['night','Midnight']].map(([key,name])=>`<button data-theme-choice="${key}" aria-pressed="false"><i></i>${name}${icon('check',17)}</button>`).join('')}</div>
      </div></nav>
    <div class="head-actions"><a class="chef-access" href="/account">Chef account</a>${cta('Get in touch','/contact','navy','up')}<button aria-controls="navigation" aria-expanded="false" id="menu" aria-label="Toggle navigation">${icon('menu',27)}</button></div>
=======
      <div id="dropmenu" hidden>${services.map(s=>`<a href="${dest(s)}">${icon(s.icon)} ${s.name}</a>`).join('')}</div></div>`
  }).join('')
  return `<a class="skip" href="#main">Skip to content</a><header class="site-head"><div class="wrap bar">${brand}
    <nav id="navigation" aria-label="Main">${links}<div class="themes">
        <button id="theme-trigger" aria-controls="theme-options" aria-expanded="false" aria-label="Change appearance" title="Change appearance">${icon('palette',21)}<span>Appearance</span></button>
        <div id="theme-options" hidden><strong>Appearance</strong>${[['classic','Classic orange'],['garden','Garden green'],['plum','Wild berry'],['night','Midnight']].map(([key,name])=>`<button data-theme-choice="${key}" aria-pressed="false"><i></i>${name}${icon('check',17)}</button>`).join('')}</div>
      </div></nav>
    <div class="head-actions">${cta('Get in touch','/contact','navy','up')}<button aria-controls="navigation" aria-expanded="false" id="menu" aria-label="Toggle navigation">${icon('menu',27)}</button></div>
>>>>>>> origin/main
  </div></header>`
}
export const calls=company.phones.map(n=>`<a href="tel:+${n}">${phone(n)}</a>`).join('')
export const social=company.social.map(([name,url])=>`<a rel="noopener noreferrer" target="_blank" href="${url}">${name} ${icon('up',14)}</a>`).join('')
function footer(){
 return `<footer><div class="wrap">
  <div class="foot-grid"><div>${brand}<p>Connecting culinary talent to opportunity across Zambia.</p>${profile}</div>
<<<<<<< HEAD
    <div><h3>Explore</h3>${[...nav.slice(1),['Community','/community'],['Chef account','/account'],['Request staff','/hire'],['Contact','/contact'],['Privacy','/privacy']].map(([n,u])=>`<a href="${u}">${n}</a>`).join('')}</div>
    <div><h3>Services</h3>${services.map(s=>`<a href="${dest(s)}">${s.short}</a>`).join('')}</div>
    <div><h3>Contact ChefLink</h3><span>${company.office}</span><a href="mailto:${company.email}">${company.email}</a>${calls}
=======
    <div><h3>Explore</h3>${[...nav.slice(1),['Contact','/contact'],['Privacy','/privacy']].map(([n,u])=>`<a href="${u}">${n}</a>`).join('')}</div>
    <div><h3>Services</h3>${services.map(s=>`<a href="${dest(s)}">${s.short}</a>`).join('')}</div>
    <div><h3>Contact ChefLink</h3><span>${company.location}</span><a href="mailto:${company.email}">${company.email}</a>${calls}
>>>>>>> origin/main
      <a class="wlink" href="https://wa.me/${company.whatsapp}" rel="noreferrer" target="_blank">${icon('wa',18)} ${phone(company.whatsapp)}</a>
    </div>
  </div>
  <div class="copyright"><span>© ${new Date().getFullYear()} ChefLink Zambia</span><div>Search Cheflink Zambia on ${social}</div></div>
  <div class="credit">${creator.role} <strong>${creator.name}</strong><span>${creator.location}</span><a href="mailto:${creator.email}">${creator.email}</a></div>
 </div></footer>`
}
const guide = `<aside id="guide" aria-label="ChefLink guide">
  <div id="welcome" hidden><button id="hint">Need a hand?</button><button id="dismiss" aria-label="Dismiss guide invitation">${icon('close',15)}</button></div>
  <button id="guide-launch" aria-controls="guide-panel" aria-label="Open ChefLink guide" aria-expanded="false">${icon('chat',28)}<span></span></button>
  <section id="guide-panel" aria-label="Automatic service guide" hidden>
    <div class="guide-title"><img src="/images/mark.png" width="43" alt=""><div><strong>ChefLink guide</strong><small>Automated service finder</small></div><button id="guide-close" aria-label="Close guide">${icon('close')}</button></div>
    <div class="thread" role="log" aria-live="polite" aria-label="Conversation"></div>
    <form id="guide-form"><input aria-label="Ask the guide" autocomplete="off" maxlength="220" placeholder="Try “chef for a wedding”" required><button aria-label="Ask">${icon('send',19)}</button></form>
  </section>
</aside>`
const movie = `<dialog id="film" aria-labelledby="film-title"><div class="film-bar"><strong id="film-title">ChefLink Zambia · Our story</strong><button aria-label="Close video">${icon('close',24)}</button></div>
<video controls playsinline preload="none" poster="/images/chef.webp" src="/media/cheflink.mp4"><track kind="captions" src="/media/cheflink.vtt" srclang="en" label="English"></video>
<div class="film-bar"><a href="/media/cheflink.mp4" download>Download film ${icon('download',15)}</a><a href="/contact">Enquire now ${icon('up',15)}</a></div></dialog>`
export function shell({title,description,content,path,origin='',admin=false,movieEnabled=false}){
 const url=origin+path
 return `<!doctype html>
<html lang="en-ZM"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${html(title)} | ChefLink Zambia</title>
<meta name="description" content="${html(description)}">
<<<<<<< HEAD
<meta name="theme-color" content="#19427C"><link rel="icon" href="/images/mark.png">
=======
<meta name="theme-color" content="#102541"><link rel="icon" href="/images/mark.png">
>>>>>>> origin/main
${admin?'<meta name="robots" content="noindex,nofollow">':`<meta property="og:type" content="website"><meta property="og:title" content="${html(title)} | ChefLink Zambia">
<meta property="og:description" content="${html(description)}">
<meta property="og:image" content="${origin}/images/chef.webp">${origin?`<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">`:''}`}
<link rel="preload" href="/fonts/DMSans_400Regular.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="/fonts/Fraunces_400Regular.woff" as="font" type="font/woff" crossorigin>
<<<<<<< HEAD
${admin?'':'<script src="/appearance.js"></script>'}<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/platform.css"><script src="/${admin?'admin':'site'}.js" defer></script><script src="/${admin?'staff':'platform'}.js" defer></script></head>
=======
${admin?'':'<script src="/appearance.js"></script>'}<link rel="stylesheet" href="/style.css"><script src="/${admin?'admin':'site'}.js" defer></script></head>
>>>>>>> origin/main
<body>${admin?'':header(path)}<main id="main">${content}</main>${admin?'':footer()+guide}${movieEnabled?movie:''}</body></html>`
}
