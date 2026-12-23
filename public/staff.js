'use strict'
// Uses the staff session and request helper from admin.js. All free text is rendered with textContent.
;(()=>{
  const body=get('#desk-content'),inbox=get('#inbox-pane')
  const tabs=[...document.querySelectorAll('[data-desk]')]
  let section='inbox',index=1,days=30,version=0
  const node=(tag,cls,...children)=>{
    const el=document.createElement(tag)
    el.className=cls
    el.append(...children)
    return el
  }
  const strong=s=>create('b',s)
  const p=s=>create('p',s,'copy')
  const action=(title,fn,cls='btn outline')=>{
    const b=create('button',title,cls)
    b.type='button'
    b.onclick=async()=>{
      b.disabled=true
      try{await fn()}catch(e){failed(e)}finally{b.disabled=false}
    }
    return b
  }
  const fileLink=(id)=>{
    const a=create('a','Download CV','link')
    a.href='/api/files/cv/'+id
    return a
  }
  const photo=(kind,id)=>{
    const el=document.createElement('img')
    el.src='/api/files/'+kind+'/'+id
    el.alt=kind==='logo'?'Partner logo':'Chef portrait'
    el.loading='lazy'
    el.className='desk-photo '+kind
    return el
  }
  const date=value=>new Date(value).toLocaleDateString('en-GB',{timeZone:'Africa/Lusaka',dateStyle:'medium'})
  const nextDay=()=>new Date(Date.now()+7200000).toISOString().slice(0,10)
  const list={chefs:'Chef verification',jobs:'Career opportunities',partners:'Partners',posts:'Publishing',applications:'Applications'}
  const titleFor={jobs:'vacancy',partners:'partner',posts:'story or notice'}
  function statsPane(data){
    const picker=node('div','range',...[1,7,30,90].map(n=>action(n===1?'Today':n+' days',()=>{days=n;return show()},n===days?'active':'')))
    const header=node('div','row',create('h1','Traffic & impressions'),picker)
    const metrics=node('div','totals')
    for(const key of ['Page view','Visit','Profile impression','Request click','Partner impression','Partner click','WhatsApp draft','Video start','Guide open','Profile open']){
      const total=data.totals.find(v=>v.event===key)?.total||0
      metrics.append(node('div','',create('small',key==='Visit'?'Estimated visits':key+'s'),strong(total.toLocaleString('en-GB'))))
    }
    const chart=node('section','panel chart',create('h2','Daily page views'))
    const max=Math.max(1,...data.traffic.map(v=>v.total))
    const bars=node('div','bars')
    for(let i=0;i<days;i++){
      const stamp=new Date(Date.parse(data.start)+86400000*i).toISOString().slice(0,10)
      const n=data.traffic.find(t=>t.day===stamp)?.total||0
      const bar=document.createElement('progress')
      bar.max=max;bar.value=n
      bar.setAttribute('aria-label',date(stamp)+' · '+n+' views')
      bar.title=date(stamp)+' · '+n+' views'
      bars.append(bar)
    }
    chart.append(bars,node('div','row',date(data.start),date(data.end)))
    const groups=node('div','analysis')
    const links=data.totals.find(v=>v.event==='Contact link')?.total||0
    const names={'Visit':'Traffic sources','Page view':'Most viewed pages','Partner impression':'Partner impressions','Partner click':'Partner clicks','Profile impression':'Chef impressions','Profile open':'Profile opens','Request click':'Chef request clicks'}
    for(const [event,title] of Object.entries(names)){
      const entries=data.breakdown.filter(a=>a.event===event)
      const box=node('article','panel',create('h3',title))
      if(!entries.length)box.append(p('No activity in this period.'))
      for(const row of entries)box.append(node('div','readout',row.label==='/'?'Home':row.label,strong(String(row.total))))
      groups.append(box)
    }
    const print=action('Print or save as PDF',()=>window.print(),'link')
    const csv=action('Export traffic CSV',()=>{
      const cell=s=>'"'+String(s).replace(/^[\s]*[=+@-]/,v=>"'"+v).replaceAll('"','""')+'"'
      const rows=[['Period start','Period end','Metric','Item','Count'],
        ...data.totals.map(r=>[data.start,data.end,r.event,'Total',r.total]),
        ...data.breakdown.map(r=>[data.start,data.end,r.event,r.label,r.total]),
        ...data.traffic.map(r=>[r.day,r.day,'Page view','Daily',r.total])]
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv'}))
      a.download='ChefLink-traffic-'+data.end+'.csv';a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),10000)
    },'link')
    body.append(header,node('div','report-tools',action('Refresh',show,'link'),csv,print),
      p('Lusaka time. Visits are estimated per tab after 30 minutes of inactivity. An impression means at least half the logo or profile was visible for one second. Clicks and WhatsApp drafts do not confirm a booking or sent message.'),
      metrics,chart,groups,p('Direct WhatsApp link clicks · '+links))
  }
  const upload=async f=>{
    if(!f?.size)return
    if(f.size>2*1024*1024)throw Error('Choose a logo up to 2 MB.')
    const reader=new FileReader()
    return new Promise((resolve,reject)=>{
      reader.onload=()=>resolve(reader.result.split(',')[1])
      reader.onerror=()=>reject(Error('Could not read your file.'))
      reader.readAsDataURL(f)
    })
  }
  function editor(row={}){
    const key=section
    const form=node('form','panel editor',create('h2',(row.id?'Edit ':'Add ')+titleFor[key]))
    form.method='post'
    function field(label,name,max,kind='input',required=true){
      const el=document.createElement(Array.isArray(kind)?'select':kind==='textarea'?'textarea':'input')
      el.name=name;el.required=required
      if(Array.isArray(kind)){
        for(const option of kind)el.add(new Option(option,option,false,option===row[name]))
      }else{
        if(kind==='textarea')el.rows=4
        else el.type=kind==='input'?'text':kind
        if(kind==='date')el.min=nextDay()
        if(kind==='file')el.accept='image/jpeg,image/png,image/webp'
        else el.value=row[name]||''
        if(max)el.maxLength=max
      }
      form.append(node('label','',label,el))
    }
    if(key==='jobs'){
      field('Job title','title',120)
      field('Location','town',80)
      field('Employment type','kind',0,['Full-time','Part-time','Temporary','Private household','Event','Contract','Internship'])
      field('Job description','description',2400,'textarea')
      field('Required qualifications','qualification',600,'textarea')
      field('Application deadline · Zambia time','deadline',0,'date')
    }else{
      if(key==='posts'){
        field('Section','section',0,['Academy','Championship','Success stories','Newsroom'])
        field('Headline','title',110)
        field('Approved story, programme or announcement','description',3200,'textarea')
      }else{
        field('Partner name','name',100)
        field('Partnership description','description',320,'textarea')
        field(row.id?'Replace logo · optional':'Approved logo · up to 2 MB','logo',0,'file',!row.id)
      }
      field('Website · HTTPS link, optional','link',500,'url',false)
    }
    const box=document.createElement('input')
    box.type='checkbox';box.checked=!!row.published
    const btn=create('button','Save','btn navy')
    const feedback=create('p','','feedback')
    feedback.setAttribute('role','status')
    form.append(node('label','tick',box,'Approved for publication · show on the website'),node('div','row',btn,action('Cancel',show)),feedback)
    form.onsubmit=async e=>{
      e.preventDefault()
      btn.disabled=true
      try{
        const data=Object.fromEntries(new FormData(form))
        if(key==='partners')data.logo=await upload(data.logo)
        await request('desk/'+key,'POST',{...data,published:box.checked,id:row.id})
        if(section===key)await show()
      }catch(e){feedback.textContent=e.message}
      finally{btn.disabled=false}
    }
    body.replaceChildren(form)
    form.scrollIntoView({block:'start'})
  }
  function staffCard(r){
    const key=section
    const box=node('article','record')
    const save=async d=>{await request('desk/'+key,'POST',{id:r.id,...d});await show()}
    if(key==='chefs'||key==='applications'){
      const id=r.chef||r.id
      const review=key==='chefs'
      if(review&&r.hasPhoto)box.append(photo('photo',id))
      box.append(node('div','row',create('h3',r.name),create('span',r.verified?'Verified':'Unverified','badge')),
        p([r.town,r.phone,r.email].filter(Boolean).join(' · ')),p(r.specialities+' · '+r.years+' years · '+r.qualification),p(r.about))
      if(review)box.append(p(r.available+' · '+(r.consent?'Directory consent given':'No consent · always private')))
      else box.append(node('div','cover',strong(r.title+' · '+date(r.created)),p(r.cover)))
      const actions=node('div','row')
      if(r.hasCV)actions.append(fileLink(id))
      if(review)actions.append(action(r.verified?'Revoke verification':'Verify profile',async()=>{
        if(confirm(r.verified?'Remove verification and hide this profile?':'Have you checked this chef’s identity and qualifications? A consenting chef will become publicly visible.'))await save({verified:!r.verified,revision:r.revision})
      },'btn navy'))
      box.append(actions)
    }else{
      const expired=key==='jobs'&&r.deadline<nextDay()
      if(key==='partners')box.append(photo('logo',r.id))
      box.append(node('div','row',create('h3',r.title||r.name),create('span',expired?'Expired':r.published?'Published':'Hidden','badge')))
      if(r.section)box.append(p(r.section))
      if(r.kind)box.append(p([r.town,r.kind,'Closes '+r.deadline].join(' · ')))
      box.append(p(r.description))
      if(r.link)box.append(p(r.link))
      const actions=node('div','row',action('Edit',()=>editor(r)))
      if(!expired)actions.append(action(r.published?'Unpublish':'Publish',()=>save({command:'toggle',published:!r.published}),'btn navy'))
      box.append(actions)
    }
    return box
  }
  async function show(){
    const id=++version
    const key=section
    message.textContent=''
    for(const el of tabs)el.setAttribute('aria-pressed',String(el.dataset.desk===key))
    body.hidden=key==='inbox'
    inbox.hidden=!body.hidden
    body.replaceChildren()
    if(key==='inbox')return load()
    body.textContent='Loading…'
    const data=await request('desk/'+key+'?page='+index+'&days='+days)
    if(id!==version||!csrf)return
    body.replaceChildren()
    if(key==='traffic')return statsPane(data)
    const header=node('div','row',create('h1',list[key]+' · '+data.count))
    if(titleFor[key])header.append(action('Add '+titleFor[key],()=>editor(),'btn navy'))
    else header.append(action('Refresh',show,'link'))
    body.append(header)
    const explain={chefs:'Verify qualifications and identity first. Only chefs who opted in will appear publicly. Treat CV attachments as untrusted files.',applications:'Each application links to the current profile and CV. Check supporting documents before opening them.',posts:'Publish approved notices, training listings and stories with permission. The three latest items appear on the homepage.',partners:'Publish only confirmed relationships. Upload an approved logo to display it just above the footer.',jobs:'Open roles appear on the Jobs page until the end of the deadline in Lusaka.'}
    body.append(p(explain[key]),...data.rows.map(staffCard))
    if(!data.rows.length)body.append(node('div','record','No records yet.'))
    const nav=node('div','row')
    if(index>1)nav.append(action('Previous',()=>{index--;return show()}))
    if(data.count>20*index)nav.append(action('Next',()=>{index++;return show()}))
    body.append(nav)
  }
  for(const el of tabs)el.onclick=()=>{
    section=el.dataset.desk
    index=1
    show().catch(failed)
  }
  window.closeStaffPanels=()=>{
    version++
    section='inbox';index=1;body.replaceChildren();body.hidden=true;inbox.hidden=false
    for(const el of tabs)el.setAttribute('aria-pressed',String(el.dataset.desk===section))
  }
})()
