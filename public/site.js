'use strict'
const find = (selector,root=document) => root.querySelector(selector)
const all = (selector,root=document) => [...root.querySelectorAll(selector)]
const on = (el,fn) => el.addEventListener('click',fn)

// Header navigation and keyboard dismissal
const menu=find('#menu'), nav=find('#navigation'), dropdown=find('#dropmenu'), drop=find('#drop')
function sub(open){
  dropdown.hidden=!open
  drop.setAttribute('aria-expanded',String(open))
}
function mobile(open){
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
  if(!open)sub(false)
}
on(drop,()=>sub(dropdown.hidden))
on(menu,()=>mobile(!nav.classList.contains('open')))
on(document,event=>{
  if(!event.target.closest('.nav-services'))sub(false)
  if(!event.target.closest('.site-head'))mobile(false)
})
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return
  if(!dropdown.hidden){sub(false);drop.focus()}
  else if(nav.classList.contains('open')){mobile(false);menu.focus()}
})
<<<<<<< HEAD
window.matchMedia('(max-width:1120px)').addEventListener('change',()=>mobile(false))
=======
window.matchMedia('(max-width:925px)').addEventListener('change',()=>mobile(false))
>>>>>>> origin/main

const hero=find('.hero')
if(hero){
  const slides=all('.slide',hero)
  let index=0,x,y
  function move(by){
    index=(index+by+slides.length)%slides.length
    slides.forEach((s,i)=>{s.hidden=i!==index})
    hero.dataset.view=index
    find('.count b',hero).textContent=String(index+1).padStart(2,'0')
  }
  all('[data-move]').forEach(b=>on(b,()=>move(Number(b.dataset.move))))
  hero.addEventListener('touchstart',e=>{
    x=e.touches[0].clientX;y=e.touches[0].clientY
  },{passive:true})
  hero.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-x
    if(Math.abs(dx)>60 && Math.abs(dx)>1.4*Math.abs(e.changedTouches[0].clientY-y))move(dx>0?-1:1)
  },{passive:true})
}
const film=find('#film')
if(film){
  const video=find('video',film)
  all('[data-play]').forEach(el=>on(el,()=>{
    film.showModal()
    video.play().catch(()=>{}) // Native controls remain available if autoplay is blocked.
  }))
  on(find('button',film),()=>film.close())
  film.addEventListener('close',()=>video.pause())
  on(film,e=>{if(e.target===film)film.close()})
}

<<<<<<< HEAD
// Guide responses are local. Only opening the guide is counted, never its messages.
=======
// Guide responses are local, with no analytics or remote chat request.
>>>>>>> origin/main
function guide(){
  const panel=find('#guide-panel'), launch=find('#guide-launch'), log=find('.thread')
  const invitation=find('#welcome'), form=find('#guide-form'), input=find('input',form)
  const storageKey='cheflink.welcomeSeen'
  const markSeen=()=>{try{localStorage.setItem(storageKey,'yes')}catch{}}
  const seen=()=>{try{return !!localStorage.getItem(storageKey)}catch{return false}}
  function dismiss(){invitation.hidden=true;markSeen()}
  function open(){
    dismiss()
    mobile(false)
    launch.hidden=true
    launch.setAttribute('aria-expanded','true')
    panel.hidden=false
    find('#guide-close').focus()
    log.scrollTop=log.scrollHeight
  }
  function close(){
    launch.hidden=false
    launch.setAttribute('aria-expanded','false')
    panel.hidden=true
    launch.focus()
  }
  function say(text,user=false){
    const el=document.createElement('p')
    if(user)el.className='user'
    el.textContent=text
    log.append(el)
  }
  function choice(text,action){
    const el=document.createElement(typeof action==='string'?'a':'button')
    el.textContent=text
    if(typeof action==='string')el.href=action
    else on(el,()=>respond(text,action))
    log.append(el)
  }
  const services={
    permanent:['Full-time placement','For a permanent hire, tell us the role, kitchen type, town and start date.'],
    temporary:['Temporary staffing','For a few shifts, a peak season or leave cover, tell us the dates, hours and number of chefs.'],
    private:['Private chefs','For meals at home, share the number of people, food preferences and how often you’d like a chef.'],
    event:['Event chefs','For your event, include the date, venue, guest count and whether you’re planning a buffet or plated service.'],
    career:['Chef career support','Tell us your training, experience, location and preferred role. Leave out identity documents. ChefLink can discuss suitable opportunities with you.']
  }
  function recommend(id){
    const [title,text]=services[id]
    say(title+'. '+text)
    choice(id==='career'?'Register interest':'Start an enquiry','/contact?service='+id)
<<<<<<< HEAD
    if(id==='career'){choice('Create a profile','/account#register');choice('Browse jobs','/jobs')}
    else choice('Browse chefs','/chefs')
=======
>>>>>>> origin/main
    choice('See details',id==='career'?'/for-chefs':'/services/'+id)
  }
  function hire(){
    say('Where do you need a chef?')
    for(const id of ['permanent','temporary','private','event'])choice(services[id][0],()=>recommend(id))
  }
  function main(){
    choice('Hire a chef',hire)
    choice('I’m a chef',()=>recommend('career'))
<<<<<<< HEAD
    choice('Browse chefs','/chefs')
    choice('Browse jobs','/jobs')
    choice('Request staff','/hire')
=======
>>>>>>> origin/main
    choice('Request a quote',pricing)
    choice('About ChefLink','/about')
    choice('Talk to the team','/contact')
  }
  function pricing(){
    say('The team confirms prices and availability individually. Include the location, date, hours and size of the job in your message.')
    choice('Ask for a quote','/contact?service=hire')
  }
  function respond(question,fn){
    say(question,true)
    fn()
    if(fn!==main)choice('Start over',main)
    log.scrollTop=log.scrollHeight
  }
  function match(text){
    const value=text.toLowerCase()
<<<<<<< HEAD
    if(/directory|find a chef|available chef|browse chef/.test(value))return choice('Search our chef directory','/chefs')
    if(/register|sign in|profile|my account/.test(value))return choice('Open your chef account','/account')
    if(/office|findeco/.test(value)){say('Visit Mr. Handsen’s office in Room 19 on the 8th Floor of Findeco House, Lusaka.');return choice('Contact our office','/contact')}
=======
>>>>>>> origin/main
    if(/price|cost|quote|fee\b|charge|how much|rate\b/.test(value))return pricing()
    if(/job|work as|i['’ ]?m a chef|i am a chef|vacanc|careers?|apply|application|looking for work|training/.test(value))return recommend('career')
    if(/wedding|reception|event|party|birthday|banquet|function|guest|catering/.test(value))return recommend('event')
    if(/home|family|private|household|meal plan/.test(value))return recommend('private')
    if(/leave|temp|part.?time|short.?term|season|weekend|urgent|cover|shift|replace/.test(value))return recommend('temporary')
    if(/full.?time|permanent|hotel|lodge|café|cafe|school|restaurant|hospital/.test(value))return recommend('permanent')
    if(/address|location|where|which town|based|area|lusaka/.test(value)){
<<<<<<< HEAD
      say('ChefLink is in Room 19 on the 8th Floor of Findeco House, Lusaka, and serves clients across Zambia. Ask the team about availability in your town.')
=======
      say('ChefLink is based in Lusaka and serves clients across Zambia. Ask the team about availability in your town.')
>>>>>>> origin/main
      return choice('Contact ChefLink','/contact')
    }
    if(/phone|call|whats|email|contact|speak|human|person/.test(value)){
      say('Use the contact page for WhatsApp, phone numbers, email or a website enquiry.')
      return choice('Talk to ChefLink','/contact')
    }
    if(/about|who|company|director|team/.test(value)){
      say('ChefLink Zambia specialises in culinary staffing and recruitment.')
      choice('Our story','/about');return choice('Our team','/team')
    }
    if(/chef|staff|hire|book|kitchen/.test(value))return hire()
    say('I can help you choose a service. For specific questions, our team can help directly.')
    main()
  }
  say('Welcome to ChefLink Zambia! I’m your automatic guide. Are you hiring or looking for work?')
  main()
  on(launch,open);on(find('#hint'),open);on(find('#dismiss'),dismiss);on(find('#guide-close'),close)
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close()})
  form.addEventListener('submit',e=>{
    e.preventDefault()
    const text=input.value.trim()
    if(text){respond(text,()=>match(text));input.value=''}
  })
  if(location.pathname==='/'&&!seen())setTimeout(()=>{
    if(panel.hidden&&!seen()&&!film?.open&&window.scrollY<180){
      invitation.hidden=false
      markSeen()
      setTimeout(()=>{if(!invitation.contains(document.activeElement))invitation.hidden=true},9000)
    }
  },3500)
}
guide()

const enquiry=find('#enquiry')
if(enquiry){
  const fields=enquiry.elements, feedback=find('.feedback'), done=find('.success')
  const submitters=all('button[type=submit]',enquiry)
  const unique=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('')
  let key=unique()
  fields.date.min=new Date(Date.now()+7200000).toISOString().slice(0,10)
  fields.service.addEventListener('change',()=>{
    fields.message.placeholder=fields.service.selectedOptions[0].dataset.prompt
  })
  enquiry.addEventListener('input',e=>{
    key=unique()
    e.target.setCustomValidity('')
    feedback.textContent=''
  })
  function error(el,msg){el.setCustomValidity(msg);el.reportValidity()}
  enquiry.addEventListener('submit',async e=>{
    e.preventDefault()
    const data=Object.fromEntries(new FormData(enquiry))
    for(const name in data)data[name]=data[name].trim()
    if(data.website)return
    if(!data.name)return error(fields.namedItem('name'),'Please enter your name.')
    if(data.message.length<5)return error(fields.message,'Please describe what you need.')
    if(e.submitter?.value!=='website'){
      const text=[
        'Hello ChefLink Zambia,',
        'My name is '+data.name+'.',
        'Service: '+fields.service.selectedOptions[0].textContent,
        data.town&&'Location: '+data.town,
        data.date&&'Preferred date: '+data.date,
        data.contact&&'Contact: '+data.contact,
        '\n'+data.message
      ].filter(Boolean).join('\n')
      const url='https://wa.me/'+enquiry.dataset.number+'?text='+encodeURIComponent(text)
<<<<<<< HEAD
      window.chefMetric?.('WhatsApp draft')
=======
>>>>>>> origin/main
      window.open(url,'_blank','noopener,noreferrer')
      feedback.textContent='Review your message and press Send in WhatsApp. If a new tab didn’t open, '
      const retry=document.createElement('a')
      retry.href=url
      retry.className='link'
      retry.textContent='continue here'
      feedback.append(retry)
      return
    }
    if(!data.contact){fields.contact.focus();feedback.textContent='Please add a phone number or email for our reply.';return}
    const oldText=fields.message.value
    const currentKey=key
    feedback.textContent='Sending your enquiry…'
    submitters.forEach(b=>b.disabled=true)
    try{
      const res=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':currentKey},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)})
      const obj=await res.json()
      if(!res.ok){feedback.textContent=obj.error;return}
      if(key!==currentKey||fields.message.value!==oldText){
        feedback.textContent='Previous message received as '+obj.ref+'. Your changes have not been sent.'
        return
      }
      find('strong',done).textContent=obj.ref
      enquiry.hidden=true
      done.hidden=false
      done.focus()
    }catch{feedback.textContent='We couldn’t confirm receipt. Retry without changing your message or contact us on WhatsApp.'}
    finally{submitters.forEach(b=>b.disabled=false)}
  })
  on(find('button',done),()=>{
    key=unique()
    enquiry.reset()
    fields.service.dispatchEvent(new Event('change'))
    feedback.textContent=''
    done.hidden=true
    enquiry.hidden=false
    fields.service.focus()
  })
}
