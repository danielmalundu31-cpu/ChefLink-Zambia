// Rebuild the optional, portable front-end preview. No server, accounts or customer records are embedded.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, extname } from 'node:path'
import { render, routes } from '../src/pages.js'
import { services } from '../src/content.js'
import { root } from '../src/database.js'

const read=(path,enc='utf8')=>readFileSync(resolve(root,'public',path),enc)
const types={'.woff':'font/woff','.png':'image/png','.webp':'image/webp','.pdf':'application/pdf','.mp4':'video/mp4','.vtt':'text/vtt'}
const assets={}
function cache(path){
  if(!assets[path])assets[path]=[types[extname(path)],read(path.slice(1),'base64')]
  return path
}
<<<<<<< HEAD
const css=(read('style.css')+'\n'+read('platform.css')).replace(/url\("(\/fonts\/[^"]+)"\)/g,(_,path)=>`url("data:font/woff;base64,${read(path.slice(1),'base64')}")`)
=======
const css=read('style.css').replace(/url\("(\/fonts\/[^"]+)"\)/g,(_,path)=>`url("data:font/woff;base64,${read(path.slice(1),'base64')}")`)
>>>>>>> origin/main
const pages={}
for(const path of [...routes,...['hire',...services.map(s=>s.id)].map(id=>'/contact?service='+id)]){
  const {body}=render(new URL(path,'http://preview.local'))
  const html=body.split('<body>')[1].split('</body>')[0]
    .replace(/(?:src|href|poster)="(\/(?:images|media)\/[^"]+)"/g,(all,url)=>{cache(url);return all})
    .replace(/href="(\/(?!media\/)[^"]*)"/g,'href="#$1"')
    .replace(/<button class="btn outline" type="submit" value="website">.*?<\/button>/,'')
    .replace('Choose “Send via website” to save your details in our team’s inbox.','This offline preview uses WhatsApp only. Run the full project to use the website inbox.')
    .replace('Open a draft in WhatsApp or send your enquiry to our team here.','Open a draft in WhatsApp for the team to review.')
<<<<<<< HEAD
  pages[path]={html:html.replaceAll('href="#register"','href="#/account#register"').replaceAll('href="#login"','href="#/account#login"'),title:body.match(/<title>(.+?)<\/title>/)[1]}
=======
  pages[path]={html,title:body.match(/<title>(.+?)<\/title>/)[1]}
>>>>>>> origin/main
}
const script=read('site.js')
  .replace("location.pathname==='/'","route==='/'")
  .replace("el.href=action","el.href='#'+action")
  .replace("e.submitter?.value!=='website'","true")
  .replaceAll("document.addEventListener(","listen(")
  .replace("on(document,event=>","listen('click',event=>")
  .replace("addEventListener('change',()=>mobile(false))","addEventListener('change',()=>mobile(false),{signal})")
const appearance=read('appearance.js').replaceAll("document.addEventListener(","listen(")
const quote=v=>JSON.stringify(v).replaceAll('<','\\u003c')
const output=`<!doctype html><html lang="en-ZM"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>ChefLink Zambia · Preview</title>
<style>${css}</style></head><body><div id="app"></div>
<script>
const pages=${quote(pages)},files=${quote(assets)}
const bundle={}
for(const [url,[type,raw]] of Object.entries(files)){
 const bytes=Uint8Array.from(atob(raw),c=>c.charCodeAt(0))
 bundle[url]=URL.createObjectURL(new Blob([bytes],{type}))
}
let controller
function show(){
 if(location.hash==='#main'){document.querySelector('main')?.scrollIntoView();return}
 controller?.abort()
 controller=new AbortController()
 const signal=controller.signal,listen=(name,fn,options)=>document.addEventListener(name,fn,{...options,signal})
<<<<<<< HEAD
 const [route,tab]=(location.hash.slice(1)||'/').split('#')
=======
 const route=location.hash.slice(1)||'/'
>>>>>>> origin/main
 const view=Object.hasOwn(pages,route)?pages[route]:pages['/']
 document.title=view.title.replaceAll('&amp;','&')+' · Offline preview'
 const app=document.getElementById('app')
 app.innerHTML=view.html.replace(/(src|href|poster)="(\\/(?:images|media)\\/[^"]+)"/g,(_,key,url)=>key+'="'+bundle[url]+'"')
<<<<<<< HEAD
 for(const form of app.querySelectorAll('#member-login,#profile,#staffing,.find-chef')){
   for(const el of form.elements)el.disabled=true
   form.addEventListener('submit',e=>e.preventDefault())
 }
 if(route==='/account'){
   const create=tab==='register'
   app.querySelector('#member-login').hidden=create
   app.querySelector('#profile').hidden=!create
   app.querySelectorAll('#access-tabs a')[create?1:0].classList.add('on')
 }
 const opt=app.querySelector('#no-metrics')
 if(opt){opt.checked=true;opt.disabled=true}
 const notice=document.createElement('div')
 notice.className='demo'
 notice.textContent='Offline preview · Accounts, uploads, search, requests and analytics require the Node server.'
 app.querySelector('main').prepend(notice)
 window.scrollTo({top:0,behavior:'instant'})
 for(const a of app.querySelectorAll('a[download]'))a.download=a.href===bundle['/media/cheflink.mp4']?'cheflink.mp4':a.href===bundle['/media/cheflink-team.pdf']?'cheflink-team.pdf':'cheflink-profile.pdf'
=======
 window.scrollTo({top:0,behavior:'instant'})
 for(const a of app.querySelectorAll('a[download]'))a.download=a.href===bundle['/media/cheflink.mp4']?'cheflink.mp4':'cheflink-profile.pdf'
>>>>>>> origin/main
 ;(function(){
 ${appearance}
 })()
 ;(function(){
 ${script}
 })()
}
window.addEventListener('hashchange',show)
window.addEventListener('DOMContentLoaded',show)
</script></body></html>`
const destination=resolve(process.argv[2]||'ChefLink-Preview.html')
writeFileSync(destination,output)
console.log('Preview written to '+destination)
