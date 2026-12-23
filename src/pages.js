<<<<<<< HEAD
import { account,directory,jobs,hire,community,quickLinks,ending,roster,workspace,notice } from './portal.js'
=======
>>>>>>> origin/main
import { company, services, team, approach, mission, values, commitments, advantages, questions, industries } from './content.js'
import { shell, calls, icon, html, cta, link, label, picture, dest, list, profile, social, phone, brand } from './ui.js'

const categories = services.slice(0,4)
const filmButton = `<button class="watch" data-play><span class="play">${icon('play',17)}</span>Watch our story <small>0:30</small></button>`
const slides = [
 ['chef', 'Culinary staffing in Zambia', 'Connecting culinary<br> talent to <em>opportunity.</em>',
<<<<<<< HEAD
 'We connect skilled, verified chefs with hotels, restaurants, private homes and events across Zambia.', 'Hire a chef', '/hire', 'Chef adding fresh basil to a plated dish'],
=======
 'We connect skilled, verified chefs with hotels, restaurants, private homes and events across Zambia.', 'Hire a chef', '/contact?service=hire', 'Chef adding fresh basil to a plated dish'],
>>>>>>> origin/main
 ['career', 'For culinary professionals', 'Your craft deserves<br> the right <em>kitchen.</em>',
 'Find opportunities that fit your skills, gain experience and plan your next move with ChefLink Zambia.', 'Explore career support','/for-chefs',services[4].alt],
 ['service', 'Chefs for every occasion', 'Bring people<br> to the <em>table.</em>',
 'From a family celebration to a corporate dinner, find chefs who can cook for your guests and your occasion.', 'Find an event chef','/services/event','Food being prepared for a large gathering']
]
function hero(){
 return `<section class="hero" aria-label="ChefLink highlights" aria-roledescription="carousel">
  <div id="slides" aria-live="polite">${slides.map(([src,eyebrow,title,desc,action,url,alt],i)=>`<div class="slide slide-${i}" ${i?'hidden':''}>
    ${picture(src,alt,'hero-img',!!i)}
    <div class="wrap hero-content">${label(eyebrow)}
    <${i?'h2':'h1'} class="hero-title">${title}</${i?'h2':'h1'}><p>${desc}</p><div class="actions">${cta(action,url)} ${filmButton}</div></div>
  </div>`).join('')}</div>
  <div class="wrap controls"><div class="arrows"><button aria-label="Previous slide" data-move="-1">${icon('left',19)}</button><button aria-label="Next slide" data-move="1">${icon('arrow',19)}</button></div><div class="count"><b>01</b><span class="track"><i></i></span>03</div></div>
 </section>`
}
function serviceGrid(){
 return `<div class="cards">${categories.map(s=>`<a class="service-card ${s.id}" href="${dest(s)}">
   <div class="card-img">${picture(s.id,s.alt)}</div>
   <div class="service-body"><span class="token">${icon(s.icon,23)}</span>
   <h3>${s.short} ${icon('up',19)}</h3><p>${s.intro}</p></div>
 </a>`).join('')}</div>`
}
function careers(){
 return `<section class="wrap careers"><div class="career-box">
   ${picture('career',services[4].alt)}<div>${label('For chefs')}<h2>Looking for your<br>next <em>kitchen?</em></h2>
   <p>Tell us what you cook best and where you’d like to work. We help chefs find placements, build experience and plan their careers.</p>
   ${cta('Explore career support','/for-chefs','light')}</div>
 </div></section>`
}
function process(){
 return `<section class="wrap section process">${label('How it works')}<h2>From first call to <em>first shift.</em></h2>
 <div class="columns">${approach.map(([title,desc],i)=>`<article><span>0${i+1}</span><h3>${title}</h3><p>${desc}</p></article>`).join('')}</div></section>`
}
function markets(){
 return `<section class="tone sage"><div class="wrap section duo"><div>${label('Who we serve')}<h2>Every kind<br> of <em>kitchen.</em></h2>
 <p>From a private household in Lusaka to a lodge preparing for peak season, we match our search to the way you work.</p>${link('Tell us about your needs','/contact')}</div>
 <div>${list(industries)}</div></div></section>`
}
function faq(){
 return `<section class="wrap section duo faq" id="questions"><div>${label('Common questions')}<h2>Good to <em>know.</em></h2>${link('Ask the team','/contact')}</div>
 <div>${questions.map(([q,a])=>`<details><summary>${q} ${icon('plus',18)}</summary><p>${a}</p></details>`).join('')}</div></section>`
}
const contactStrip=`<section class="strip"><div class="wrap"><h2>Let’s talk <em>food.</em></h2>${cta('Get in touch','/contact','navy','up')}</div></section>`
<<<<<<< HEAD
function home(info){
 return hero()+quickLinks()+`<section class="wrap section showcase" id="services"><div class="section-heading"><div>${label('Our services')}<h2>Find the right <em>chef.</em></h2></div>${link('View all services','/services')}</div>${serviceGrid()}</section>
 <section class="tone dark"><div class="wrap section duo story"><div class="story-pic">${picture('permanent',services[0].alt)}<button aria-label="Watch our 30-second film" data-play class="play">${icon('play',23)}</button></div>
 <div>${label('About ChefLink Zambia')}<h2>Built around the people <em>behind the food.</em></h2><p>Finding a dependable chef is hard. So is finding a kitchen where you can grow. From our base in Lusaka, we bring both sides together through specialist culinary recruitment.</p>
 ${cta('Get to know us','/about','light')}</div></div></section>`+process()+careers()+faq()+ending(info)+contactStrip
=======
function home(){
 return hero()+`<section class="wrap section showcase" id="services"><div class="section-heading"><div>${label('Our services')}<h2>Find the right <em>chef.</em></h2></div>${link('View all services','/services')}</div>${serviceGrid()}</section>
 <section class="tone dark"><div class="wrap section duo story"><div class="story-pic">${picture('permanent',services[0].alt)}<button aria-label="Watch our 30-second film" data-play class="play">${icon('play',23)}</button></div>
 <div>${label('About ChefLink Zambia')}<h2>Built around the people <em>behind the food.</em></h2><p>Finding a dependable chef is hard. So is finding a kitchen where you can grow. From our base in Lusaka, we bring both sides together through specialist culinary recruitment.</p>
 ${cta('Get to know us','/about','light')}</div></div></section>`+process()+careers()+faq()+contactStrip
>>>>>>> origin/main
}
function intro(tag,title,text,extra='',tone='cream'){
 return `<section class="intro tone ${tone}"><div class="wrap">${label(tag)}<h1>${title}</h1><p>${text}</p>${extra}</div></section>`
}
function serviceIndex(){
 return intro('Our services','One shift or a <em>new team?</em>','Choose a service to see what’s included and what to share with us. Chefs looking for work can go straight to career support.',link('I’m looking for work','/for-chefs'))+
 `<section class="wrap index-grid">${serviceGrid()}</section>`+careers()+markets()+faq()+contactStrip
}
function servicePage(s){
 const isChef=s.id==='career'
<<<<<<< HEAD
 const target=isChef?'/account#register':'/contact?service='+s.id
 return `<section class="tone ${s.id}"><div class="wrap detail-hero duo">
 <div><a class="back" href="/services">${icon('left',17)} All services</a>
 <h1>${s.name}</h1><p>${s.intro}</p>${cta(isChef?'Register as a chef':s.action,target,'navy','up')} ${isChef?link('Browse jobs','/jobs'):''}</div>
=======
 const target='/contact?service='+s.id
 return `<section class="tone ${s.id}"><div class="wrap detail-hero duo">
 <div><a class="back" href="/services">${icon('left',17)} All services</a>
 <h1>${s.name}</h1><p>${s.intro}</p>${cta(s.action,target,'navy','up')}</div>
>>>>>>> origin/main
 ${picture(s.id,s.alt,'detail-img',false)}
 </div></section>
 <section class="wrap section duo"><div>${label(isChef?'For chefs':'How we help')}<h2>${isChef?'Plan your <em>next move.</em>':'What to <em>expect.</em>'}</h2><p>${s.text}</p></div>
 <div class="inclusion"><h3>${isChef?'Career services':s.id==='permanent'?'Where we place chefs':'What we cover'}</h3>${list(s.includes)}</div></section>
 <section class="tone dark"><div class="wrap section duo brief"><h2>${isChef?'Tell us about <em>your work.</em>':'Tell us about <em>your plans.</em>'}</h2><div><p>${s.prompt} ${isChef?'Please leave out personal identification documents.':'Include your town so we can check availability.'}</p>${cta(s.action,target)}</div></div></section>`+faq()
}
function about(){
 return `<section class="tone cream"><div class="wrap section duo about">
 <div>${label('About us')}<h1>ChefLink <em>Zambia.</em></h1><p>We’re a specialist culinary staffing and recruitment agency in Lusaka. We connect skilled, trained and verified chefs with hospitality businesses, institutions and private clients across Zambia.</p>
 <p>We started ChefLink because good chefs struggled to find steady work while employers struggled to find dependable kitchen staff. Our focus is exclusively on culinary professionals.</p>
 <div class="actions">${cta('Meet our team','/team','navy')} ${profile}</div></div>
 <div class="about-pic">${picture('career',services[4].alt,'photo',false)}${filmButton}</div>
 </div></section>
 <section class="wrap section duo about-details"><div>${label('Company overview')}<h2>Better kitchens.<br>Stronger <em>careers.</em></h2></div>
 <div><p>We specialise in recruitment, assessment and placement. Our structured processes, clear documentation and attention to each client’s needs help kitchens hire efficiently and raise service standards. They also give chefs a clear path into employment as their careers grow.</p>
<<<<<<< HEAD
 <dl>${[['Company',company.name],['Industry',company.industry],['Office',company.office],['Business type',company.type]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></section>
=======
 <dl>${[['Company',company.name],['Industry',company.industry],['Location',company.location],['Business type',company.type]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></section>
>>>>>>> origin/main
 <section class="tone dark"><div class="wrap section duo values"><div>${label('Our vision')}<h2>To become Zambia’s most trusted and leading culinary staffing and recruitment agency.</h2>
 <p>We want to be recognised for excellence, professionalism and the difference we make in hospitality.</p></div>
 <div>${label('Our mission')}${list(mission)}</div></div></section>
 <section class="wrap section principles">${label('Our core values')}<h2>What guides <em>our work.</em></h2>
 <div class="columns">${values.map(([name,text],i)=>`<article><span>0${i+1}</span><h3>${name}</h3><p>${text}</p></article>`).join('')}</div></section>`
 +markets()+process()+`<section class="wrap duo section why"><div><h2>Why <em>ChefLink?</em></h2>${list(advantages)}</div><div><h2>Our <em>commitment.</em></h2>${list(commitments)}</div></section>`+contactStrip
}
<<<<<<< HEAD
function leadership(){return roster()+contactStrip}
=======
function leadership(){
 return intro('Executive structure','Meet <em>our team.</em>','The people behind ChefLink Zambia, from culinary placements and client relationships to company operations.')+
 `<section class="wrap teams">${team.map(([name,role,abbr,duties],i)=>`<article>
   ${picture('team-'+(i+1),name,'portrait',i>3)}<div><h2>${name}</h2><p>${role} (${abbr})</p></div>
   <details><summary>Responsibilities ${icon('plus',18)}</summary>${list(duties)}</details>
 </article>`).join('')}</section>`+contactStrip
}
>>>>>>> origin/main
function contact(service){
 const options=[{id:'general',name:'General enquiry',prompt:'Describe what you need and any questions for our team.'},{id:'hire',name:'Hire a chef · help me choose',prompt:'Tell us about the kitchen, occasion, dates and type of chef you’re looking for.'},...services]
 const selected=options.find(s=>s.id===service)||options[0]
 return `<section class="tone cream"><div class="wrap contact">
 <div>${label('Contact ChefLink')}<h1>Get in <em>touch.</em></h1>
 <p>Tell us what you need. Open a draft in WhatsApp or send your enquiry to our team here.</p>
 <div class="contact-links">
 <div>${icon('wa',23)}<div><h3>WhatsApp</h3><a href="https://wa.me/${company.whatsapp}" rel="noreferrer" target="_blank">${phone(company.whatsapp)} ${icon('up',15)}</a></div></div>
 <div>${icon('phone',22)}<div><h3>Call our team</h3>${calls}</div></div>
 <div>${icon('mail',22)}<div><h3>Email</h3><a href="mailto:${company.email}">${company.email}</a></div></div>
<<<<<<< HEAD
 <div>${icon('pin',22)}<div><h3>Office location</h3>${company.office}</div></div></div>
=======
 <div>${icon('pin',22)}<div><h3>Office location</h3>${company.location} · Serving Zambia</div></div></div>
>>>>>>> origin/main
 <p class="social">Search for Cheflink Zambia on ${social}</p>${profile}</div>
 <div class="enquiry-box"><form id="enquiry" method="post" action="/contact" data-number="${company.whatsapp}">
 <h2>Send a message</h2>
 <label>How can we help?<select name="service">${options.map(s=>`<option value="${s.id}" data-prompt="${html(s.prompt)}" ${s===selected?'selected':''}>${s.name}</option>`).join('')}</select></label>
 <label>Your name<input name="name" maxlength="90" autocomplete="name" placeholder="Full name" required></label>
 <label>Phone or email <small>Required for website enquiries</small><input name="contact" maxlength="140" placeholder="How can we reach you?"></label>
 <div class="form-row"><label>Town or city <small>Optional</small><input name="town" autocomplete="address-level2" maxlength="80" placeholder="e.g. Lusaka"></label>
 <label id="date-label">Preferred date <small>Optional</small><input type="date" name="date"></label></div>
 <label>Your message<textarea rows="4" minlength="5" maxlength="1200" name="message" required placeholder="${html(selected.prompt)}"></textarea></label>
 <div class="trap" aria-hidden="true"><label>Leave empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
 <p class="fine">WhatsApp opens a draft for you to review and send. Choose “Send via website” to save your details in our team’s inbox. <a href="/privacy">Privacy details</a></p>
 <button class="btn green" type="submit" value="whatsapp">${icon('wa',22)} Continue to WhatsApp</button>
 <button class="btn outline" type="submit" value="website">Send via website ${icon('send',18)}</button>
 <div role="status" class="feedback"></div>
 <noscript>Please enable JavaScript to use this form or use the direct WhatsApp, phone and email links.</noscript>
 </form><div class="success" hidden tabindex="-1"><span>${icon('check',32)}</span><h2>Enquiry received.</h2><p>Your reference is <strong></strong>. Keep it for follow-up. Your enquiry is in the ChefLink inbox. Availability and terms still need to be confirmed.</p><button class="btn navy">Send another message</button></div></div>
 </div></section>`
}
function privacy(){
 return `<section class="wrap section prose">${label('Website information')}<h1>Your <em>privacy.</em></h1>
<<<<<<< HEAD
 <h2>Website enquiries</h2><p>When you choose “Send via website”, ChefLink Zambia stores your name, contact details, service choice, message, optional town and date, and enquiry reference so the team can respond and manage follow-up. Authorised staff can view, update, export and delete records. Staffing requests also include your staffing requirements, budget, organisation if supplied and any chef you select. Backup copies may remain after an enquiry is removed from the active inbox. Please leave out medical details, ID documents and payment information.</p>
 <h2>Chef accounts and applications</h2><p>ChefLink stores your profile, optional photo and CV, email and any phone number you provide. Staff review these details and can see your current profile when you apply. Your CV, email and phone are private. Only verified profiles with permission appear publicly. Your biography is public if listed. Remove contact details from it and location metadata from your photo. To withdraw permission, untick the directory option in your account and save. This removes the listing but cannot recall copies others have saved.</p>
 <h2>Traffic and impressions</h2><p>Our site counts page views, visits by broad source, visible profiles and partner logos, and selected actions. We count a display once per page when at least half the item stays visible for one second. A timestamp in this browser tab estimates visits after 30 minutes of inactivity. Analytics do not store IP addresses, search terms, form data or personal tracking IDs. The hosting service may keep its own logs.</p>
 <label class="tick"><input type="checkbox" id="no-metrics">Exclude this browser from website analytics</label>
 <h2>WhatsApp and other services</h2><p>Choosing WhatsApp opens your draft via a WhatsApp link. The contents go to WhatsApp and may appear in your browser history. Press Send there to deliver the message to ChefLink. WhatsApp drafts are not saved to our website inbox. External services, including social media and email providers, have their own privacy practices.</p>
 <h2>Automatic guide and storage</h2><p>The guide uses local rules in your browser. Its messages stay on the page and disappear when you leave. Your browser remembers whether you’ve seen the welcome prompt and which colour theme you chose. The staff inbox and chef accounts use separate temporary sign-in cookies. Our web host may keep technical access logs.</p>
=======
 <h2>Website enquiries</h2><p>When you choose “Send via website”, ChefLink Zambia stores your name, contact details, service choice, message, optional town and date, and enquiry reference so the team can respond and manage follow-up. Authorised staff can view, update, export and delete records. Backup copies may remain after an enquiry is removed from the active inbox. Please leave out medical details, ID documents and payment information.</p>
 <h2>WhatsApp and other services</h2><p>Choosing WhatsApp opens your draft via a WhatsApp link. The contents go to WhatsApp and may appear in your browser history. Press Send there to deliver the message to ChefLink. WhatsApp drafts are not saved to our website inbox. External services, including social media and email providers, have their own privacy practices.</p>
 <h2>Automatic guide and storage</h2><p>The guide uses local rules in your browser. Its messages stay on the page and disappear when you leave. Your browser remembers whether you’ve seen the welcome prompt and which colour theme you chose. The staff inbox uses a temporary sign-in cookie. Our web host may keep technical access logs.</p>
>>>>>>> origin/main
 <h2>Contact and removal</h2><p>For questions about your data or to request correction or deletion, email <a class="link" href="mailto:${company.email}">${company.email}</a> with your reference. The team may need to verify your request.</p></section>`
}
function admin(){
 return `<section class="wrap admin"><div class="admin-head">${brand}<button id="signout" class="btn outline" hidden>Sign out</button></div>
<<<<<<< HEAD
 <form id="login" method="post" class="enquiry-box" hidden>${label('Staff only')}<h1>Staff sign-in</h1>
 <label>Admin password<input type="password" name="password" maxlength="256" autocomplete="current-password" required></label>
 <button class="btn navy">Sign in</button></form><div role="status" id="admin-status"></div>
 <div id="desk" hidden>${workspace()}<div id="inbox-pane"><div class="section-heading"><h1>Enquiries</h1><a class="link" href="/api/export">Export CSV ${icon('download')}</a></div>
=======
 <form id="login" method="post" class="enquiry-box" hidden>${label('Staff only')}<h1>Enquiry inbox</h1>
 <label>Admin password<input type="password" name="password" maxlength="256" autocomplete="current-password" required></label>
 <button class="btn navy">Sign in</button></form><div role="status" id="admin-status"></div>
 <div id="desk" hidden><div class="section-heading"><h1>Enquiries</h1><a class="link" href="/api/export">Export CSV ${icon('download')}</a></div>
>>>>>>> origin/main
 <div id="stats"></div>
 <form id="filters"><input aria-label="Search enquiries" placeholder="Name, contact or reference" type="search" name="search" maxlength="100">
 <select name="status" aria-label="Status"><option value="">All statuses</option><option>New</option><option>In progress</option><option>Closed</option></select>
 <button class="btn navy">Search</button></form>
<<<<<<< HEAD
 <div id="results"></div><div class="pager"><button class="btn outline" id="previous">Previous</button><span></span><button class="btn outline" id="next">Next</button></div></div>
 </div></section>`
}
export const routes=['/','/services',...categories.map(dest),'/about','/team','/for-chefs','/contact','/privacy','/chefs','/jobs','/hire','/community','/account']
export function render(url,origin,info={}){
 const path=url.pathname
 const s=services.find(s=>dest(s)===path)
 const pages={
  '/':['Culinary staffing & recruitment','Hire verified chefs for hotels, restaurants, homes and events across Zambia or find your next role as a chef.',()=>home(info)],
  '/services':['Our services','Explore permanent and temporary staffing, private chefs, event chefs and career support.',serviceIndex],
  '/about':['About us','Learn about ChefLink Zambia, our approach, mission, values and commitment to the hospitality sector.',about],
  '/team':['Our team','Meet the eight team members at ChefLink Zambia and explore their responsibilities.',leadership],
  '/contact':['Get in touch','Describe your culinary staffing needs and contact ChefLink Zambia by WhatsApp, phone, email or website.',()=>contact(url.searchParams.get('service'))],
  '/privacy':['Privacy','How ChefLink Zambia uses your enquiry information.',privacy],
  '/chefs':['Chef directory','Browse verified culinary professionals across Zambia.',()=>directory(info,url)],
  '/hire':['Request staff','Tell our team how many chefs you need and where.',()=>hire(info)],
  '/jobs':['Career opportunities','Explore open culinary vacancies and apply online.',()=>jobs(info)],
  '/account':['Chef account','Update your professional chef profile and availability.',account],
  '/community':['Community','ChefLink Academy, competitions, success stories and industry news.',()=>community(info)],
  '/admin':['Staff dashboard','Private area',admin]
 }
 const page=s?[s.name,s.intro,()=>servicePage(s)]:pages[path]
 const [title,description,view]=page||['Page not found','No such page.',()=>intro('404','Page <em>not found.</em>','Try the services directory or return to the home page.',cta('Go home','/'))]
 return {status:page?200:404,body:shell({title,description,content:(path==='/admin'?'':notice)+view(),path,origin,admin:path==='/admin',movieEnabled:path==='/'||path==='/about'})}
=======
 <div id="results"></div><div class="pager"><button class="btn outline" id="previous">Previous</button><span></span><button class="btn outline" id="next">Next</button></div>
 </div></section>`
}
export const routes=['/','/services',...categories.map(dest),'/about','/team','/for-chefs','/contact','/privacy']
export function render(url,origin){
 const path=url.pathname
 const s=services.find(s=>dest(s)===path)
 const pages={
  '/':['Culinary staffing & recruitment','Hire verified chefs for hotels, restaurants, homes and events across Zambia or find your next role as a chef.',home],
  '/services':['Our services','Explore permanent and temporary staffing, private chefs, event chefs and career support.',serviceIndex],
  '/about':['About us','Learn about ChefLink Zambia, our approach, mission, values and commitment to the hospitality sector.',about],
  '/team':['Our team','Meet the eight executives at ChefLink Zambia and explore their responsibilities.',leadership],
  '/contact':['Get in touch','Describe your culinary staffing needs and contact ChefLink Zambia by WhatsApp, phone, email or website.',()=>contact(url.searchParams.get('service'))],
  '/privacy':['Privacy','How ChefLink Zambia uses your enquiry information.',privacy],
  '/admin':['Staff inbox','Private area',admin]
 }
 const page=s?[s.name,s.intro,()=>servicePage(s)]:pages[path]
 const [title,description,view]=page||['Page not found','No such page.',()=>intro('404','Page <em>not found.</em>','Try the services directory or return to the home page.',cta('Go home','/'))]
 return {status:page?200:404,body:shell({title,description,content:view(),path,origin,admin:path==='/admin',movieEnabled:path==='/'||path==='/about'})}
>>>>>>> origin/main
}
