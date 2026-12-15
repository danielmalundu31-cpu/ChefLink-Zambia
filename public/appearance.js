// Apply a saved choice before the stylesheet loads to avoid a colour flash.
;(() => {
  const key='cheflink.appearance'
  const root=document.documentElement
  const choices=['classic','garden','plum','night']
  let active='classic'
  try{const value=localStorage.getItem(key);if(choices.includes(value))active=value}catch{}
  root.dataset.theme=active
  function init(){
    const list=document.querySelector('#theme-options'),trigger=document.querySelector('#theme-trigger')
    if(!list||!trigger)return
    const buttons=[...list.querySelectorAll('[data-theme-choice]')]
    const change=value=>{
      root.dataset.theme=value
      for(const option of buttons)option.setAttribute('aria-pressed',option.dataset.themeChoice===value?'true':'false')
    }
    const toggle=open=>{
      trigger.setAttribute('aria-expanded',open?'true':'false')
      list.hidden=!open
    }
    change(active)
    for(const option of buttons)option.addEventListener('click',()=>{
      const value=option.dataset.themeChoice
      change(value)
      try{localStorage.setItem(key,value)}catch{}
      toggle(false)
      trigger.focus()
    })
    trigger.addEventListener('click',()=>toggle(list.hidden))
    document.addEventListener('click',e=>{if(!e.target.closest('.themes'))toggle(false)})
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!list.hidden){e.stopImmediatePropagation();toggle(false);trigger.focus()}
    })
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true})
  else init()
})()
