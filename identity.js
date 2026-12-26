const $=s=>document.querySelector(s)
const query=new URLSearchParams(location.search)
function track(event,detail=''){
 (window.dataLayer ||= []).push({event:'studio_'+event,detail})
}
const menu=$('#menu'),nav=$('#nav')
function toggle(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'Close −':'Menu +'
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
const form=$('#plan-form')
const labels=['Brand Foundation','Website Coordination','Brand Activation']
const ideas=['A creative brief, mark and sample applications','A page plan and a route from first visit to booking','Launch artwork and digital or print adaptations']
const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
const ids=['0','1','2']
function planFor(first,amount,extras){
 const selected=[first,...ids.filter(id=>id!==first&&extras.includes(id))]
 if(!ids.includes(first)||!Number.isInteger(amount)||amount<selected.length||amount>9999999)return
 const share=Math.max(1,Math.round(amount*.4/(selected.length-1||1)))
 return selected.map((id,i)=>({id,value:i?share:amount-share*(selected.length-1)}))
}
if(form){
 const extras=[...form.querySelectorAll('[name=extra]')]
 const f=form.elements
 if(ids.includes(query.get('plan')))f.first.value=query.get('plan')
 if(query.has('amount'))f.amount.value=query.get('amount')
 extras.forEach(el=>el.checked=query.getAll('extra').includes(el.value))
 function draw(){
  for(const el of extras){
   el.closest('label').hidden=el.value===f.first.value
   if(el.value===f.first.value)el.checked=false
  }
  const amount=f.amount.valueAsNumber,output=$('#plan-output')
  const parts=planFor(f.first.value,amount,extras.filter(el=>el.checked).map(el=>el.value))
  if(!parts){output.textContent='Allow at least one whole dollar per selection, up to $9,999,999.';return}
  output.innerHTML='<strong>'+money(amount)+'</strong><div class="allocation">'+parts.map(p=>'<i style="flex:'+p.value+';background:'+['#286fff','#ffd21c','#fa554b'][p.id]+'"></i>').join('')+'</div>'+parts.map(p=>'<div class="part"><b>'+labels[p.id]+'</b><b>'+money(p.value)+'</b></div><p>Discuss '+ideas[p.id].toLowerCase()+'.</p>').join('')+(parts.length>1?'<p>About 60% goes to your first priority. This split is a planning exercise, not a quote.</p>':'')
  return parts
 }
 form.oninput=draw
 form.onreset=()=>requestAnimationFrame(draw)
 form.onsubmit=e=>{
  e.preventDefault()
  if(!draw())return
  const params=new URLSearchParams(new FormData(form))
  params.set('plan',f.first.value);params.delete('first')
  track('plan_added')
  window.open('/?'+params+'#contact','_blank','noopener,noreferrer')
 }
 draw()
}
const hero=$('#heroFilm')
if(hero){
 hero.ontimeupdate=()=>{if(hero.currentTime>=11)hero.currentTime=1.2}
 const pause=$('#pause')
 const play=v=>v.play().catch(()=>{})
 const sync=()=>{pause.innerHTML=hero.paused?'<svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4v16l14-8Z"/></svg>':'<svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5v14M16 5v14"/></svg>';pause.setAttribute('aria-label',hero.paused?'Play background video':'Pause background video')}
 hero.onplay=hero.onpause=sync
 pause.onclick=()=>hero.paused?play(hero):hero.pause()
 sync()
 const previews=[...document.querySelectorAll('.card video')]
 const visible=new Set()
 const motion=matchMedia('(prefers-reduced-motion:reduce)')
 function updatePreviews(){
  for(const clip of previews){
   if(clip.closest("[hidden]")||!visible.has(clip)||motion.matches||navigator.connection?.saveData||document.hidden||document.querySelector('dialog[open]')){
    clip.pause()
    continue
   }
   if(!clip.hasAttribute('src'))clip.src=clip.dataset.src
   clip.muted=true
   play(clip)
  }
 }
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(entry.isIntersecting)visible.add(entry.target)
    else visible.delete(entry.target)
   }
   updatePreviews()
  })
  previews.forEach(clip=>observer.observe(clip))
  document.addEventListener('visibilitychange',updatePreviews)
  motion.addEventListener('change',updatePreviews)
 }
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!navigator.connection?.saveData)play(hero)
 const work=$('#work')
 const slides=[...work.querySelectorAll('.slide')]
 const groups=[...work.querySelectorAll('[data-group]')]
 let current=0
 function showSlide(index){
  slides[current].querySelector('video')?.pause()
  slides[current].hidden=true
  current=(index+slides.length)%slides.length
  const active=slides[current]
  active.hidden=false
  $('#position').textContent=String(current+1).padStart(2,'0')+' / '+slides.length
  for(const b of groups)b.setAttribute('aria-pressed',String(b.dataset.group===active.dataset.category))
 }
 $('#previous').onclick=()=>showSlide(current-1)
 $('#next').onclick=()=>showSlide(current+1)
 for(const b of groups)b.onclick=()=>showSlide(slides.findIndex(s=>s.dataset.category===b.dataset.group))
 work.addEventListener('keydown',e=>{
  if(e.target.closest('dialog')||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  const refocus=e.target.closest('.slide')
  showSlide(current+(e.key==='ArrowRight'?1:-1))
  if(refocus)slides[current].querySelector('button').focus({preventScroll:true})
 })
 const deck=work.querySelector('.slides')
 let start=null,swiped=false
 deck.addEventListener('touchstart',e=>{
  start=e.touches.length===1?e.touches[0]:null
  swiped=false
 },{passive:true})
 deck.addEventListener('touchend',e=>{
  if(!start)return
  const dx=e.changedTouches[0].clientX-start.clientX
  const dy=e.changedTouches[0].clientY-start.clientY
  start=null
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5){
   swiped=true
   showSlide(current+(dx<0?1:-1))
   setTimeout(()=>{swiped=false},400)
  }
 },{passive:true})
 deck.addEventListener('click',e=>{if(swiped&&e.detail){e.preventDefault();e.stopPropagation()}},true)
 for(const trigger of document.querySelectorAll('[data-open]')){
  const dialog=document.getElementById(trigger.dataset.open)
  const video=dialog.querySelector('video')
  trigger.onclick=()=>{
   const resume=!hero.paused
   hero.pause();dialog.showModal();dialog.scrollTop=0
   updatePreviews()
   if(video){video.muted=true;play(video)}
   track('work_open',dialog.id)
   dialog.onclose=()=>{if(video)video.pause();updatePreviews();if(resume)play(hero)}
  }
  dialog.querySelector('.close').onclick=()=>dialog.close()
 }
 const contact=$('.project-form'),f=contact.elements,service=f.service
 const plan=planFor(query.get('plan'),Number(query.get('amount')),query.getAll('extra'))
 
 function pick(i,from){
  if(!service.value||service.dataset.from===from){service.selectedIndex=i;service.dataset.from=from}
 }
 service.onchange=()=>delete service.dataset.from
 f.budget.onchange=()=>delete f.budget.dataset.from
 if(plan){
  const n=Number(query.get('amount'))
  $('#plan-note').hidden=false
  $('#plan-note span').textContent=f.planning.value='Working budget · '+money(n)+'\n'+plan.map(p=>labels[p.id]+' — '+money(p.value)).join('\n')
  $('#plan-note a').href='/packages/'+location.search+'#estimate'
  pick(plan.length>1?10:[1,2,5][plan[0].id],'plan')
  f.budget.selectedIndex=1+[1000,2500,5000,10000].filter(v=>n>=v).length
  f.budget.dataset.from='plan'
  history.replaceState(null,'','/#contact')
 }
 const requested=new Map([['brand',1],['clarity',9],['campaign',5],['site',2],['support',10]])
 const key=query.get('service')
 if(requested.has(key)){
  pick(requested.get(key),'plan')
  $('#plan-note').hidden=false;$('#plan-note a').hidden=true
  $('#plan-note span').textContent=f.planning.value='Interested in '+({brand:'Brand Foundation',clarity:'Brand Clarity Session',campaign:'Brand Activation',site:'Website Coordination',support:'ongoing creative support'})[key]
 }
 $('#remove-plan').onclick=()=>{
  f.planning.value='';$('#plan-note').hidden=true
  for(const el of [service,f.budget])if(el.dataset.from==='plan'){el.selectedIndex=0;delete el.dataset.from}
  history.replaceState(null,'','/#contact')
 }
 contact.addEventListener('submit',()=>track('inquiry_submit',service.value))
 const box=$('#brand-check')
  const questions=[
    ['Identity','If you hid the name, would customers recognize your brand?',['Probably not yet','In a few places','Yes, across our materials'],
     'Make the brand easier to recognize','Put a product photo, your homepage and a recent post side by side. Hide the names. Pick one distinctive color, shape or type treatment to repeat across all three.','Brand Foundation'],
    ['Positioning','Can customers explain why they chose you over another option?',['We haven’t asked','We hear different reasons','They name a specific advantage'],
     'Find the reason people choose you','Ask three recent customers what nearly stopped them from buying and why they chose you. Try their most specific answer in your homepage headline.','Brand Clarity Session'],
    ['Digital presence','When someone looks you up on a phone, how easy is it to act?',['They hit a dead end','They have to hunt for the next step','They can book, buy or inquire easily'],
     'Shorten the path to an inquiry','Open your site on a phone and try to book or buy as a new visitor. Remove the first unnecessary step and make the main action visible on the opening screen.','Website Coordination'],
    ['Customer experience','After someone reaches out, do they know what happens next?',['We leave it open','It depends on who responds','We explain timing and next steps'],
     'Make the first reply useful','Write a short reply that confirms what you heard, explains the next step and gives a realistic time for a response. Test it with the next inquiry.','Brand Clarity Session'],
    ['Consistency','How well do your website, social posts and customer materials match?',['They feel unrelated','Some pieces match','They share a clear look and voice'],
     'Bring the pieces together','Choose the strongest example of your brand and turn it into a one-page reference for type, colors and tone. Use it to update one mismatched piece.','Brand Foundation']
  ]
 const profiles=['The Hidden Gem','The Emerging Voice','The Offline Favorite','The Open Door','The Mixed Signals','The Recognizable Brand']
 const answers=[]
 let step=0
 const note=$('#brand-note')
 function detach(){
  f.diagnostic.value='';note.hidden=true
  if(service.dataset.from==='check'){service.selectedIndex=0;delete service.dataset.from}
 }
 note.querySelector('button').onclick=detach
 function download(text,name,type){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 function render(focus=true){
  if(step<5){
   const [label,title,choices]=questions[step]
   box.innerHTML='<div class="steptext">'+label+'<span>0'+(step+1)+' / 05</span></div><progress max="5" value="'+(step+1)+'"></progress><h3 tabindex="-1">'+title+'</h3>'+
   choices.map((a,i)=>'<button class="answer" aria-pressed="'+(answers[step]===i)+'">'+('ABC'[i])+' &nbsp; '+a+'</button>').join('')+
   (step?'<button data-back><svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12H3m8-8-8 8 8 8"/></svg> Back</button>':'')
   box.querySelectorAll('.answer').forEach((el,i)=>el.onclick=()=>{if(!step)track('check_start');if(answers[step]!==i)detach();answers[step++]=i;render()})
  }else{
   const rank=[1,2,3,0,4].sort((a,b)=>answers[a]-answers[b])
   const i=answers[rank[0]]===2?5:rank[0]
   const offer=i===5?'Brand Activation':questions[i][5]
   const steps=i===5?['Choose a single offer that customers already ask about.','Make one post with one clear next step.','Compare qualified inquiries with the previous week.']:rank.slice(0,3).map(j=>questions[j][4])
   const score=answers.reduce((a,b)=>a+b)*10
   const summary=profiles[i]+' · '+score+'/100 · '+offer
   const report=['The Communiti — '+new Date().toLocaleDateString(),summary,...questions.map(([label,,options],j)=>label+' — '+options[answers[j]]),'This week',...steps,'Self-assessment only. Each answer contributes 0, 10 or 20 points.','https://thecommuniti.com/#diagnostic'].join('\n\n')
   let prior=''
   try{prior=localStorage.getItem('studioCheck')||''}catch{}
   box.innerHTML='<small>Your profile · '+score+'/100</small><h3 tabindex="-1">'+profiles[i]+'</h3><p>Self-assessment only. Each answer adds 0, 10 or 20 points.</p><p id="prior"></p><b>Three things to try this week</b><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol><p>Suggested service · '+offer+'</p><button class="cta" id="include">Add result &amp; service to cart <svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V3m-8 8 8-8 8 8"/></svg></button><div class="actions"><button id="print">Print / PDF</button><button id="save">Save text <svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18m-8-8 8 8 8-8"/></svg></button><button id="compare">Remember on device</button><button id="remind">30-day reminder <svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18m-8-8 8 8 8-8"/></svg></button><button id="share">Share profile <svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M5 5h14v14"/></svg></button></div><button data-back><svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12H3m8-8-8 8 8 8"/></svg> Back</button><button data-reset>Start over</button>'
   if(prior)$('#prior').textContent='Previous check · '+prior
   $('#compare').onclick=e=>{try{localStorage.setItem('studioCheck',new Date().toLocaleDateString()+' · '+summary);e.target.textContent='Saved on this device'}catch{e.target.textContent='Use Save report instead'}}
   $('#print').onclick=()=>window.print()
   $('#save').onclick=()=>download(report,'Brand-check.txt','text/plain')
   $('#share').onclick=async e=>{
    const text='My Communiti brand profile is '+profiles[i]+'. Check yours at https://thecommuniti.com/#diagnostic'
    try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);e.target.textContent='Copied'}}catch(err){if(err.name!=='AbortError')e.target.textContent=text}
   }
   $('#remind').onclick=()=>{
    const d=new Date();d.setDate(d.getDate()+30)
    const date=String(d.getFullYear())+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')
    download(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//The Communiti//Brand Check//EN','BEGIN:VEVENT','UID:'+date+'@thecommuniti.com','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+date,'SUMMARY:Retake your brand check','URL:https://thecommuniti.com/#diagnostic','END:VEVENT','END:VCALENDAR',''].join('\r\n'),'Brand-check.ics','text/calendar')
   }
   $('#include').onclick=()=>{
    pick([1,9,2,9,1,5][i],'check')
    note.hidden=false;note.querySelector('span').textContent=f.diagnostic.value='Brand diagnostic · '+summary
    window.addStudioItems?.([['brand','clarity','site','clarity','brand','campaign'][i]]);location.hash='cart'
   }
   $('[data-reset]').onclick=()=>{step=0;answers.length=0;detach();render()}
   track('check_complete',offer)
  }
  if($('[data-back]'))$('[data-back]').onclick=()=>{step--;render()}
  if(focus){box.querySelector('h3').focus({preventScroll:true});box.scrollIntoView({block:'start'})}
 }
 render(false)
}
