'use strict'
;(()=>{
  const one=(s,root=document)=>root.querySelector(s)
  const many=(s,root=document)=>Array.from(root.querySelectorAll(s))
  const optOut=one('#no-metrics')
  let disabled=()=>navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true
  try{
    const signal=disabled()
    disabled=()=>{try{return signal||localStorage.getItem('chef.noAnalytics')==='1'}catch{return true}}
    if(optOut){
      optOut.checked=disabled()
      optOut.disabled=signal
      optOut.onchange=()=>localStorage.setItem('chef.noAnalytics',optOut.checked?'1':'0')
    }
  }catch{disabled=()=>true}
  function analytics(){
    if(!['/','/chefs','/contact','/services','/for-chefs','/privacy','/hire','/jobs','/about','/team','/community'].includes(location.pathname)&&!location.pathname.startsWith('/services/'))return
    if(disabled())return
    const send=(event,item='')=>{
      if(disabled())return
      fetch('/api/metrics',{method:'POST',credentials:'omit',referrerPolicy:'origin',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({events:[{event,item}]})}).catch(()=>{})
    }
    window.chefMetric=send
    send('Page view',location.pathname)
    try{
      const key='chef.lastActivity',last=Number(sessionStorage.getItem(key))
      if(!last||Date.now()-last>=30*60000){
        const ref=document.referrer&&new URL(document.referrer).hostname
        const channel=!ref||ref===location.hostname?'Direct / unknown':/(^|\.)(facebook|instagram|linkedin|whatsapp|tiktok|twitter|x)\./i.test(ref)?'Social':/(^|\.)(google|bing|yahoo|duckduckgo)\./i.test(ref)?'Search':'Other site'
        send('Visit',channel)
      }
      sessionStorage.setItem(key,Date.now())
    }catch{}
    one('video')?.addEventListener('playing',()=>send('Video start'),{once:true})
    document.addEventListener('click',e=>{
      const button=e.target.closest('a,button')
      if(!button)return
      if(button.matches('[data-request]'))send('Request click',button.dataset.request)
      if(button.matches('[data-partner-link]'))send('Partner click',button.dataset.partnerLink)
      if(button.matches('#hint,#guide-launch'))send('Guide open')
      if(button.matches('a[href^="https://wa.me/"]'))send('Contact link')
    })
    for(const detail of many('[data-profile] details')){
      detail.addEventListener('toggle',()=>{
        if(detail.open)send('Profile open',detail.closest('[data-profile]').dataset.profile)
      })
    }
    if(!window.IntersectionObserver)return
    const timers=new Map(),visible=new Set()
    function pause(el){clearTimeout(timers.get(el));timers.delete(el)}
    function start(el){
      if(timers.has(el)||document.hidden||!visible.has(el))return
      if(el.matches('img')&&(!el.complete||!el.naturalWidth))return
      timers.set(el,setTimeout(()=>{
        if(document.hidden||!visible.has(el))return pause(el)
        if(el.dataset.partner)send('Partner impression',el.dataset.partner)
        else send('Profile impression',el.dataset.profile)
        observer.unobserve(el)
        visible.delete(el)
        pause(el)
      },1000))
    }
    const observer=new IntersectionObserver(entries=>{
      for(const a of entries){
        if(a.intersectionRatio>=0.5){visible.add(a.target);start(a.target)}
        else{visible.delete(a.target);pause(a.target)}
      }
    },{threshold:[0,0.5],rootMargin:'-'+(one('.site-head')?.offsetHeight||0)+'px 0px 0px 0px'})
    for(const el of many('[data-partner],[data-profile]')){
      observer.observe(el)
      if(el.matches('img'))el.addEventListener('load',()=>start(el))
    }
    document.addEventListener('visibilitychange',()=>visible.forEach(document.hidden?pause:start))
  }
  try{analytics()}catch{}
  const api=async(path,data,csrf='',id='')=>{
    const res=await fetch('/api/'+path,{method:data?'POST':'GET',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf,'Idempotency-Key':id},body:data?JSON.stringify(data):undefined,cache:'no-store'})
    const value=await res.json()
    if(!res.ok)throw Error(value.error||'Please try again.')
    return value
  }
  const collect=form=>{
    const data={}
    for(const [name,value] of new FormData(form))if(typeof value==='string')data[name]=value
    for(const box of many('[type=checkbox]',form))data[box.name]=box.checked
    return data
  }
  async function upload(el,mb){
    const f=el.files[0]
    if(!f)return undefined
    if(f.size>mb*1024*1024)throw Error('Choose a file smaller than '+mb+' MB.')
    const reader=new FileReader()
    return new Promise((resolve,reject)=>{
      reader.onload=()=>resolve(reader.result.split(',')[1])
      reader.onerror=()=>reject(Error('Unable to read the selected file.'))
      reader.readAsDataURL(f)
    })
  }
  function submit(form,callback){
    form.addEventListener('submit',async e=>{
      e.preventDefault()
      const note=one('.feedback',form),buttons=many('button',form)
      note.textContent='Working…'
      buttons.forEach(b=>b.disabled=true)
      try{await callback(collect(form),note,e.submitter)}
      catch(error){note.textContent=error.message}
      finally{buttons.forEach(b=>b.disabled=false)}
    })
  }
  function member(){
    const form=one('#profile'),login=one('#member-login'),leave=one('#leave'),tabs=one('#access-tabs'),aside=one('#member-note')
    const job=new URLSearchParams(location.search).get('job')
    const returnToJob=()=>{if(job&&/^[a-f0-9-]{36}$/.test(job))location.assign('/jobs#role-'+job)}
    let current=null
    function view(){
      const register=location.hash==='#register'
      login.hidden=!!current||register
      form.hidden=!current&&!register
      tabs.hidden=!!current
      for(const a of many('a',tabs))a.classList.toggle('on',register===(a.hash==='#register'))
      leave.hidden=!current
      one('#credentials').hidden=!!current
      many('input',one('#credentials')).forEach(f=>f.disabled=!!current)
      one('#edit-title').textContent=current?'Edit your profile':'Create a profile'
      one('#save-profile').textContent=current?'Save changes':'Create chef account'
    }
    function display(data){
      current=data
      view()
      const p=data.profile
      form.reset()
      for(const [key,v] of Object.entries(p)){
        const field=form.elements.namedItem(key)
        if(!field)continue
        if(field.type==='checkbox')field.checked=!!v
        else field.value=v
      }
      aside.replaceChildren()
      const note=document.createElement('p')
      note.className='membership'
      note.textContent=p.name+' · '+(p.verified?'Verified':'Awaiting verification')+' · '+(p.verified&&p.consent?'Listed in directory':'Private')
      aside.append(note)
      if(data.applications.length){
        const header=document.createElement('h3')
        header.textContent='Applications sent'
        aside.append(header)
        for(const app of data.applications){
          const line=document.createElement('p')
          line.textContent=app.title+' · '+new Date(app.created).toLocaleDateString('en-GB',{timeZone:'Africa/Lusaka'})
          aside.append(line)
        }
      }
      for(const [kind,exists,title] of [['photo',p.hasPhoto,'Photo'],['cv',p.hasCV,'CV']]){
        const container=one('#current-'+kind)
        container.replaceChildren()
        if(exists){
          const a=document.createElement('a')
          a.href='/api/files/'+kind+'/'+p.id
          a.target='_blank'
          a.rel='noopener'
          a.textContent=kind==='photo'?'View current photo':'Download current CV'
          a.className='link'
          const label=document.createElement('label'),box=document.createElement('input')
          label.className='tick'
          box.name='remove'+title
          box.type='checkbox'
          label.append(box,'Remove '+title)
          container.append(a,label)
        }
      }
    }
    async function enter(data,action){
      await api('chef/'+action,data)
      display(await api('chef/me'))
      login.reset()
      one('.feedback',login).textContent=''
      one('.feedback',form).textContent=action==='register'?'Your chef account has been created.':''
      window.scrollTo(0,0)
      returnToJob()
    }
    submit(login,data=>enter(data,'login'))
    submit(form,async(data,note)=>{
      data.photo=await upload(form.elements.photo,2)
      data.cv=await upload(form.elements.cv,3)
      if(!current)return enter(data,'register')
      data.revision=current.profile.revision
      display(await api('chef/update',data,current.csrf))
      note.textContent='Changes saved. '+(!current.profile.consent?'Your listing is private.':current.profile.verified?'Your listing is public.':'Your profile is waiting for review.')
    })
    leave.onclick=async()=>{
      try{await api('chef/logout',{},current.csrf);location.replace('/account')}
      catch{one('.feedback',form).textContent='Could not confirm sign-out. Reload and try again.'}
    }
    addEventListener('hashchange',view)
    view()
    api('chef/me').then(data=>{display(data);returnToJob()}).catch(e=>{if(e.message!=='Please sign in.')one('.feedback',login).textContent=e.message})
  }
  if(one('#profile'))member()
  if(one('[data-job]')){
    const expand=[...many('.vacancy')].find(el=>'#'+el.id===location.hash)
    if(expand)one('details',expand).open=true
    api('chef/me').then(me=>{
      for(const form of many('[data-job]')){
        const id=form.dataset.job
        const link=form.previousElementSibling
        if(me.applications.some(a=>a.job===id)){
          link.href='/account';link.textContent='Application sent · View your account';continue
        }
        link.hidden=true
        form.hidden=false
        submit(form,async(data,note)=>{
          await api('chef/apply',{...data,job:id},me.csrf)
          form.hidden=true
          link.href='/account';link.textContent='Application sent · View your account';link.hidden=false
          link.focus()
        })
      }
    }).catch(()=>{})
  }
  const staff=one('#staffing')
  if(staff){
    const uuid=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
    let key=uuid()
    staff.oninput=()=>{key=uuid();one('.feedback',staff).textContent=''}
    submit(staff,async(d,note,btn)=>{
      if(d.website)return
      if(btn?.value==='wa'){
        const text=['Hello ChefLink Zambia,',d.name+' · '+d.contact,d.organisation,staff.dataset.person&&'Requested chef — '+staff.dataset.person,
          d.count+' × '+d.role+' · '+d.kind,d.town,d.date,'Qualifications — '+d.qualification,'Budget — '+d.budget,d.message].filter(Boolean).join('\n')
        const url='https://wa.me/'+staff.dataset.wa+'?text='+encodeURIComponent(text)
        window.chefMetric?.('WhatsApp draft')
        window.open(url,'_blank','noopener,noreferrer')
        const fallback=document.createElement('a')
        fallback.href=url;fallback.className='link';fallback.textContent='Open WhatsApp again'
        note.replaceChildren('Review your draft and send it in WhatsApp. ',fallback)
        return
      }
      const before=key
      const {ref}=await api('staffing',d,'',key)
      if(before!==key){note.textContent='Previous request received as '+ref+'. Your changes have not been sent.';return}
      note.textContent='Request received. Keep reference '+ref+' for follow-up. A team member will confirm availability.'
      staff.reset()
      key=uuid()
    })
  }
  addEventListener('pageshow',e=>{if(e.persisted&&['/account','/jobs','/chefs','/hire'].includes(location.pathname))location.reload()})
})()
