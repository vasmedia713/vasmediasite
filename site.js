'use strict'
document.documentElement.classList.remove('no-js')
const $=sel=>document.querySelector(sel),all=sel=>[...document.querySelectorAll(sel)]
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
const nav=$('#mainnav'),burger=$('.burger'),services=$('.services-toggle'),popup=$('.pop')
function expandMenu(yes){services.setAttribute('aria-expanded',yes);popup.hidden=!yes}
function mobileMenu(yes){burger.setAttribute('aria-expanded',yes);nav.classList.toggle('open',yes);expandMenu(false);if(yes)services.focus()}
services.onclick=e=>{e.preventDefault();expandMenu(popup.hidden)}
burger.onclick=()=>mobileMenu(!nav.classList.contains('open'))
all('nav a:not(.services-toggle):not([data-service])').forEach(a=>a.onclick=()=>mobileMenu(false))
document.addEventListener('click',e=>{if(!e.target.closest('.services-menu'))expandMenu(false);if(!e.target.closest('.mast'))mobileMenu(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('.services-menu'))expandMenu(false);if(!e.target.closest('.mast'))mobileMenu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(!popup.hidden){expandMenu(false);services.focus()}
  else if(nav.classList.contains('open')){mobileMenu(false);burger.focus()}
 }
})
for(let d of all('dialog')){
 d.querySelector('.x').onclick=()=>{if(d.id!=='request'||!$('#submit-request').disabled)d.close()}
 d.addEventListener('click',e=>{if(e.target!==d||(d.id==='request'&&$('#submit-request').disabled))return;let r=d.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)d.close()})
}

// Keep the same section or selected service on a language change. No form data is stored.
function updateLocaleLinks(){
  const onContact=document.body.classList.contains('page-contact')
  const service=onContact?['websites','tools','networks'][$('#job').selectedIndex]:null
  const project=$('.pick[aria-pressed="true"]')?.dataset.key
  for(const link of all('.languages a')){
    const u=new URL(link.href)
    if(service)u.searchParams.set('service',service)
    else u.searchParams.delete('service')
    if(project&&project!=='pes')u.searchParams.set('project',project)
    else u.searchParams.delete('project')
    u.hash=location.hash
    link.href=u.href
  }
}
updateLocaleLinks()
window.addEventListener('hashchange',updateLocaleLinks)
const format=(s,...args)=>s.replace(/\{(\d+)\}/g,(_,n)=>args[n])
const deviceTotal=n=>n===1?copy.one:format(copy.many,n)
function wireQuotes(){
  const form=$('#draft'), modal=$('#request'), contact=!modal
  const f=form.elements, type=f.service, review=$('#review'), receipt=$('#receipt')
  const local=location.protocol==='file:', send=$('#submit-request'), mail=$('#mail-request')
  const error=$('#send-error'), feedback=$('.feedback'), brief=$('#brief')
  let sending=false
  const hints=copy.hints
  const resetField=e=>e.target.setCustomValidity('')
  // Localized native validation bubbles for both the modal and the standalone form.
  for(const [field,message] of Object.entries(copy.errors)){
    const input=f[field]
    input.addEventListener('input',resetField)
    input.addEventListener('invalid',()=>input.setCustomValidity(message))
  }
  function sync(){
    const fieldVisit=type.selectedIndex===2, email=f.method.selectedIndex===0
    $('#site-info').hidden=!fieldVisit
    f.zip.disabled=f.devices.disabled=!fieldVisit
    f.zip.required=fieldVisit
    $('#email-wrap').hidden=f.email.disabled=!email
    $('#phone-wrap').hidden=f.phone.disabled=email
    f.email.required=email
    f.phone.required=!email
    f.message.placeholder=hints[type.selectedIndex]
    if(contact)updateLocaleLinks()
    for(const el of [f.phone,f.email,f.zip,f.devices])el.setCustomValidity('')
  }
  const intro=$('#request-intro')
  const equipment=$('#equipment-summary')
  function setEquipment(list=''){
    if(!equipment)return
    equipment.textContent=list
    equipment.hidden=!list
  }
  if(equipment){
    f.devices.addEventListener('input',()=>setEquipment())
    type.addEventListener('change',()=>{equipment.hidden=type.selectedIndex!==2||!equipment.textContent})
  }
  function requestData(){
    const data=new FormData(form)
    if(equipment&&!equipment.hidden&&type.selectedIndex===2)
      data.set('message',equipment.textContent+'\n\n'+f.message.value)
    return data
  }
  function startAtTitle(){
    const start=modal?$('#requesttitle'):intro
    start.focus({preventScroll:true})
    if(modal)modal.scrollTop=0
    else start.scrollIntoView({block:'start'})
  }
  function edit(move=true){
    intro.hidden=false
    form.hidden=false
    review.hidden=receipt.hidden=error.hidden=true
    feedback.textContent=''
    sync()
    if(move)startAtTitle()
  }
  function clear(){
    form.reset()
    setEquipment()
    brief.textContent=''
    mail.removeAttribute('href')
    for(const key in copy.errors)f[key].setCustomValidity('')
    edit(false)
  }
  function openQuote(index=3,plan){
    if(sending){if(modal&&!modal.open)modal.showModal();return}
    if(!receipt.hidden)clear()
    if(!f.message.value || index!==3)type.selectedIndex=index
    if(equipment){
      if(plan){
        f.devices.value=plan.total||''
        setEquipment(plan.list)
      }
      equipment.hidden=type.selectedIndex!==2||!equipment.textContent
    }
    edit(false)
    mobileMenu(false)
    if(modal){
      for(const other of all('dialog[open]'))if(other!==modal)other.close()
      if(!modal.open)modal.showModal()
    }
    startAtTitle()
  }
  $('#next').textContent=copy.review
  type.onchange=f.method.onchange=sync
  f.message.oninput=()=>f.message.setCustomValidity('')
  f.phone.oninput=()=>f.phone.setCustomValidity('')
  form.onsubmit=e=>{
    e.preventDefault()
    if(sending||f['bot-field'].value)return
    if(!f.message.value.trim())f.message.setCustomValidity(copy.errors.message)
    if(!f.phone.disabled && (!/^[+() .0-9-]+$/.test(f.phone.value) || !/^\d{10,15}$/.test(f.phone.value.replace(/\D/g,'')))) f.phone.setCustomValidity(copy.errors.phone)
    if(!form.reportValidity())return
    const v=Object.fromEntries(requestData())
    const lines=[v.service, [v.name.trim(),v.company.trim()].filter(Boolean).join(' · '),
      [v.zip?format(copy.zip,v.zip):'',v.devices?deviceTotal(Number(v.devices)):''].filter(Boolean).join(' · '),
      v.message.trim(), format(copy.reply[f.method.selectedIndex],(v.email||v.phone).trim())]
    brief.textContent=lines.filter(Boolean).join('\n\n')
    send.hidden=local
    mail.hidden=$('#local-note').hidden=!local
    if(local)mail.href='mailto:info@vasmedia.net?subject='+encodeURIComponent(format(copy.subject,v.service))+'&body='+encodeURIComponent(brief.textContent)
    form.hidden=intro.hidden=true
    review.hidden=false
    review.querySelector('h3').focus()
    if(modal)modal.scrollTop=0
  }
  $('#edit').onclick=()=>edit()
  $('#reset').onclick=()=>{clear();startAtTitle()}
  $('#copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(brief.textContent);feedback.textContent=copy.copied}
    catch{let range=document.createRange();range.selectNodeContents(brief);getSelection().removeAllRanges();getSelection().addRange(range);feedback.textContent=copy.manualCopy}
  }
  send.onclick=async()=>{
    if(local||sending||review.hidden)return
    const abort=new AbortController()
    const timer=setTimeout(()=>abort.abort(),18000)
    sending=true
    error.hidden=true
    feedback.textContent=copy.sending
    for(const button of review.querySelectorAll('button'))button.disabled=true
    try{
      const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(requestData()).toString(),signal:abort.signal,credentials:'same-origin'})
      if(!response.ok||response.status===202||/id="draft"|id="missing-page"/.test(await response.text()))throw Error('Unconfirmed')
      $('#how').textContent=copy.how[f.method.selectedIndex]
      clear()
      form.hidden=intro.hidden=true
      receipt.hidden=false
      if(!modal||modal.open)receipt.querySelector('h3').focus()
    }catch{error.hidden=false;feedback.textContent='';if(!modal||modal.open)send.focus()}
    finally{clearTimeout(timer);sending=false;for(const button of review.querySelectorAll('button'))button.disabled=false}
  }
  if(contact){
    const initial=['websites','tools','networks'].indexOf(new URLSearchParams(location.search).get('service'))
    if(initial>=0)type.selectedIndex=initial
  }else{
    for(const el of all('[data-quote]'))el.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
      e.preventDefault()
      openQuote(el.dataset.quote===''?3:Number(el.dataset.quote))
    })
    modal.addEventListener('cancel',e=>{if(sending)e.preventDefault()})
  }
  sync()
  return openQuote
}

const openQuote=$('#draft')?wireQuotes():null
services.setAttribute('role','button')
services.addEventListener('keydown',event=>{
  if(event.key===' '){event.preventDefault();services.click()}
  if(event.key==='ArrowDown'){event.preventDefault();expandMenu(true);popup.querySelector('a').focus()}
})
popup.addEventListener('keydown',event=>{
  if(event.key!=='ArrowUp'&&event.key!=='ArrowDown')return
  const items=all('.pop a')
  const step=event.key==='ArrowDown'?1:-1
  event.preventDefault()
  items[(items.indexOf(event.target)+items.length+step)%items.length].focus()
})
if(document.body.classList.contains('page-contact')){
  $('.mast>.action').addEventListener('click',event=>{
    event.preventDefault()
    if(!$('#receipt').hidden)openQuote()
    else if(!$('#review').hidden)$('#review h3').focus()
    else {$('#request-intro').focus({preventScroll:true});$('#request-intro').scrollIntoView({block:'start'})}
  })
}
for(const frame of all('[data-image]')){
  frame.onclick=()=>{
    const viewer=$('#large')
    const image=frame.querySelector('img')
    viewer.querySelector('img').src=image.src
    viewer.querySelector('img').alt=image.alt
    viewer.showModal()
    viewer.scrollTop=0
  }
}
const samples=all('.sample-orders input')
function countOrders(){
  let beans=0, cheese=0
  for(const order of samples)if(order.checked){
    beans+=Number(order.dataset.bean)
    cheese+=Number(order.dataset.cheese)
  }
  const count=beans+cheese
  $('#total').textContent=count?format(copy.total,count,beans,cheese):copy.empty
  const t=copy.run
  $('#prep-all').textContent=count
  $('#prep-a').textContent=beans
  $('#prep-b').textContent=cheese
  const list=$('#drop-list')
  list.replaceChildren()
  const active=samples.filter(o=>o.checked)
  for(const [idx,site] of t.floors.entries()){
    const orders=active.filter(o=>Number(o.dataset.site)===idx)
    if(!orders.length)continue
    const group=document.createElement('div')
    const title=document.createElement('strong')
    title.textContent=site
    group.append(title)
    for(const input of orders){
      const row=document.createElement('div')
      const label=document.createElement('span')
      label.textContent=t.order+' 0'+(samples.indexOf(input)+1)
      const parts=[input.dataset.bean,input.dataset.cheese].map((n,i)=>Number(n)?n+' × '+[t.a,t.b][i]:'').filter(Boolean)
      const portion=document.createElement('span')
      portion.textContent=parts.join(' · ')
      row.append(label,portion)
      group.append(row)
    }
    list.append(group)
  }
  const stops=list.childElementCount
  $('#route-totals').textContent=active.length?[active.length===1?t.one:format(t.many,active.length),stops===1?t.oneStop:format(t.manyStops,stops)].join(' · '):t.zero
  $('#print-ticket').disabled=!count
}
for (const input of samples)input.onchange=countOrders
if(samples.length){
  countOrders()
  $('#print-ticket').onclick=()=>window.print()
  window.addEventListener('pageshow',countOrders)
}
const diagram=$('#shop-wiring')
if(diagram){
  const choices=all('.routes [data-run]')
  function showRun(n){
    diagram.dataset.run=n
    for(const choice of choices){
      const active=choice.dataset.run===n
      choice.setAttribute('aria-pressed',String(active))
      document.getElementById(choice.getAttribute('aria-controls')).setAttribute('aria-hidden',String(!active))
    }
  }
  choices.forEach(el=>el.onclick=()=>showRun(el.dataset.run))
  const paths=diagram.querySelector('.paths')
  paths.onclick=event=>{
    const cable=event.target.closest('.wire-run')
    if(cable){
      const index=Array.from(paths.querySelectorAll('.wire-run')).indexOf(cable)
      choices[index]?.click()
      return
    }
    const box=paths.getBoundingClientRect()
    const row=Math.floor(3*(event.clientY-box.top)/box.height)
    choices[row]?.click()
  }
  showRun('1')
}
const counters=all('.counter')
function updateCounters(){
  let n=0
  for(const row of counters){
    const num=Number(row.querySelector('output').textContent)
    row.querySelector('[data-step="-1"]').disabled=num===0
    row.querySelector('[data-step="1"]').disabled=num>=99
    n+=num
  }
  $('#device-count').textContent=deviceTotal(n)
  $('#clear-shop').disabled=n===0
  $('[data-network] span').textContent=n?copy.cable.use:copy.cable.none
  return n
}
for(const button of all('[data-step]')){
  button.onclick=()=>{
    const out=button.parentNode.querySelector('output')
    out.textContent=Number(out.textContent)+Number(button.dataset.step)
    updateCounters()
  }
}
if(counters.length){
  function loadShop(quantities){
    counters.forEach((row,i)=>row.querySelector('output').textContent=quantities[i]||0)
    updateCounters()
  }
  $('#sample-shop').onclick=()=>loadShop([1,1,0,1])
  $('#clear-shop').onclick=()=>loadShop([])
  updateCounters()
  $('[data-network]').onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return
    e.preventDefault()
    const total=updateCounters()
    const items=counters.flatMap(row=>{
      const n=Number(row.querySelector('output').textContent)
      return n?[row.querySelector('span').textContent+' × '+n]:[]
    })
    openQuote(2,{total,list:total?copy.cable.devices+' — '+items.join(' · '):''})
  }
}
if($('#sky-source')){
  const compareLink=()=>{if(location.hash==='#sky-source'&&!$('dialog[open]'))$('#sky-source').click()}
  window.addEventListener('DOMContentLoaded',compareLink,{once:true})
  window.addEventListener('hashchange', compareLink)
  $('#comparison').addEventListener('close',()=>{if(location.hash==='#sky-source')location.hash='home'})
}
window.addEventListener('pageshow',()=>{
  if($('#draft'))$('#job').dispatchEvent(new Event('change'))
})


if($('.strip')){
const strip=$('.strip'),street=$('.street'),pins=all('.pin'),dots=all('.stepper button'),phone=matchMedia('(max-width:660px)')
let idx=1,drag
function showShop(i,reset=false){
 idx=(i+3)%3;let active=phone.matches
 if(reset)strip.style.transition='none'
 strip.style.transform=active?'translateX('+(-100*idx/3)+'%)':'none'
 pins.forEach((el,j)=>{el.inert=active&&idx!==j;el.setAttribute('aria-hidden',el.inert);dots[j].setAttribute('aria-pressed',idx===j)})

 if(reset){strip.offsetHeight;strip.style.transition=''}
}
showShop(idx,true);phone.onchange=()=>showShop(idx,true)
dots.forEach((el,i)=>el.onclick=()=>{if(i===idx){pins[i].focus({preventScroll:true});pins[i].click()}else showShop(i)})
street.addEventListener('pointerdown',e=>{if(phone.matches&&e.isPrimary&&e.target.closest('.strip'))drag={x:e.clientX,y:e.clientY}})
street.addEventListener('pointercancel',()=>drag=null)
let moved=0
street.addEventListener('pointerup',e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy)){moved=Date.now();showShop(idx+(dx>0?-1:1))}})
street.addEventListener('keydown',e=>{if(!phone.matches||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();showShop(idx+(e.key==='ArrowRight'?1:-1));if(e.target.closest('.pin'))pins[idx].focus({preventScroll:true})})
const projects={
 pes:{img:$('#screen').src,text:$('.what').innerText},
 cuts:{img:copy.assets+'maribels.webp',text:copy.project.cuts},
 dora:{img:copy.assets+'dora-menu.png',text:copy.project.dora},
 power:{img:copy.assets+'texas-power-watch.webp',text:copy.project.power}
}
const picks=all('.pick'),screenImage=$('#screen'),large=$('#large')
function choose(key,move=false){
 const selected=picks.find(s=>s.dataset.key===key)
 for(let p of picks)p.setAttribute('aria-pressed',p===selected)
 screenImage.src=projects[key].img;screenImage.alt=copy.alt[key]
 $('.test-drive').hidden=key!=='dora'
 $('.what').textContent=projects[key].text
 $('#case-link').href='work.html#'+({"pes":"pesmera","dora":"dona-dora","cuts":"maribels","power":"texas-power-watch"})[key]
 updateLocaleLinks()
 if(!reduced.matches)$('#case').animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:260})
 if(move){$('#case').focus({preventScroll:true});$(matchMedia('(max-width:795px)').matches?'#case':'#work').scrollIntoView({block:'center'})}
}
const selectedProject=new URLSearchParams(location.search).get('project')
if(picks.some(p=>p.dataset.key===selectedProject))choose(selectedProject)
for(let p of picks)p.onclick=()=>{choose(p.dataset.key);if(matchMedia('(max-width:795px)').matches&&$('#case').getBoundingClientRect().bottom>innerHeight)$('#case').scrollIntoView({block:'center'})}
$('.frame').onclick=()=>{large.querySelector('img').src=screenImage.src;large.querySelector('img').alt=screenImage.alt;large.showModal();large.scrollTop=0}
const jobs=copy.jobs
const service=$('#service')
let current=0
all('[data-service]').forEach(el=>el.onclick=e=>{
 if(el.classList.contains('pin')&&e.detail&&Date.now()-moved<300)return
 e.preventDefault()
 current=Number(el.dataset.service)
 $('#more-service').href=['websites.html','tools.html#kitchen','networks.html'][current]
 $('#more-service').textContent=copy.more[current]+' →'
 if(el.closest('.pop')){(nav.classList.contains('open')?burger:services).focus();mobileMenu(false)}
 $('#servicetitle').textContent=pins.find(el=>Number(el.dataset.service)===current).textContent
 $('#servicebody').textContent=jobs[current][0]
 $('#includes').replaceChildren(...jobs[current][1].map(t=>{let li=document.createElement('li');li.textContent=t;return li}))
 $('.scene').style.backgroundImage='url('+$('.panorama').src+')';$('.scene').style.backgroundPosition=['50% 77%','0% 86%','100% 96%'][current]
 $('#example').hidden=current===2
 $('#example').textContent=jobs[current][2]+' →'
 $('#servicequote').firstChild.textContent=(current===2?jobs[2][2]:copy.quote)+' '
 $('.car image').setAttribute('href',$('.panorama').src)
 $('.scene').classList.toggle('network',current===2)
 service.showModal();service.scrollTop=0
})
$('#example').onclick=()=>{service.close();if(jobs[current][3])choose(jobs[current][3],true)}

$('#servicequote').onclick=()=>{service.close();openQuote(current)}

const compare=$('#comparison'),slider=$('#split')
function comparePhoto(percent){
 const width=916*percent/100
 $('#reveal').setAttribute('width',width)
 $('#rule').setAttribute('transform','translate('+width+' 0)')
 slider.value=percent
 slider.setAttribute('aria-valuetext',format(copy.photo,percent))
 for(let btn of all('[data-view]'))btn.setAttribute('aria-pressed',Number(btn.dataset.view)===percent)
}
slider.oninput=()=>comparePhoto(slider.valueAsNumber)
for(let btn of all('[data-view]'))btn.onclick=()=>comparePhoto(Number(btn.dataset.view))
$('#sky-source').onclick=()=>{comparePhoto(50);compare.showModal();compare.scrollTop=0}


}
