const $=s=>document.querySelector(s)
const menu=$('#menu'),nav=$('#nav')
function toggle(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'Close −':'Menu +'
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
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
   dialog.onclose=()=>{if(video)video.pause();updatePreviews();if(resume)play(hero)}
  }
  dialog.querySelector('.close').onclick=()=>dialog.close()
 }
 const contact=$('.project-form'),f=contact.elements
 const box=$('#brand-check')
 const questions=[
 ['Clarity','Can a new customer tell what you offer in five seconds?',['It’s hard to tell','It takes a little reading','Yes, right away'],'Write one sentence naming your customer, what you offer and the result. Read it aloud in five seconds.'],
 ['Positioning','Can customers explain why they chose you over a competitor?',['We don’t know yet','We hear mixed answers','They name a clear reason'],'Ask your last three customers why they chose you. Try their most specific reason in your headline.'],
 ['Digital presence','On a phone, how easy is it to book, buy or contact you?',['There’s no clear way','It takes some searching','It’s easy'],'Try booking or buying on your phone. Put the main action where a customer can see it without scrolling.'],
 ['Promotions','How often do customers notice your promotions in time to act?',['Rarely or we’re unsure','Sometimes','Regularly'],'Put the deadline beside the offer and schedule a reminder while customers still have time to respond.'],
 ['Consistency','Would someone recognize your business across a sign, a social post and a printed flyer?',['They look unrelated','Some pieces match','They clearly belong together'],'Place your sign, latest post and flyer side by side. Repeat one color and type treatment across all three.']
 ]
 const profiles=['Make the offer clear','Give people a reason','Make it easier to act','Get the timing right','Connect the pieces','The Recognizable Brand']
 // Each need names its most relevant answers first, breaking a tie in that order.
 const paths={
  'flyer flyers':{order:[4,0,3,1,2],label:'Browse print products',href:'#print-products',
   advice:[
    'Give the handout a headline that names the offer and who it’s for. Test it with a five-second glance.',
    'Put one clear reason to choose you near the top of the handout, in a customer’s words.',
    'Test the link on your handout from a phone before printing. Make the first screen lead straight to the offer.',
    'Put the offer deadline beside the headline so readers know when to act.',
    'Compare the handout with your sign and social posts. Use the same colors and lettering so customers recognize you.'
   ],strong:'Choose a print run. Use print-ready artwork or request design help if you need it.'},
  site:{order:[2,0,1,3,4],label:'Explore website services',href:'#packages',
   advice:[
    'Use the first line of your mobile homepage to name the offer and who it’s for.',
    'Put a customer’s reason for choosing you beside the main button on your website.',
    'Test your site on a phone. Put the main booking, buying or contact button where visitors can see it without scrolling.',
    'Put the current offer and deadline beside the main button on your homepage.',
    'Match the colors and lettering on your mobile homepage to your sign so visitors know they’re in the right place.'
   ],strong:'Ask a new visitor to test your booking or contact page on a phone.'},
  brand:{order:[4,0,1,2,3],advice:[
    'Use the same short description of what you do on your sign, website and printed materials.',
    'Ask three customers why they chose you. Repeat the most specific reason wherever you introduce the business.',
    'Use the same words for your main action on your website and printed materials so customers know what to look for.',
    'Show the same offer and deadline on your sign, social post and flyer.'
   ],strong:'Keep a sample of your strongest work as a reference for your next design.'},
  'video ads':{order:[3,1,0,2,4],advice:[
    'Lead your next promotion with a single sentence naming the offer and who it’s for.',
    'Build the headline of your next promotion around the reason a customer chose you.',
    'Follow your promotion’s link on a phone and make sure the first screen lets you claim the offer.',
    'Schedule one reminder while customers still have time to act, with the deadline beside the offer.',
    'Use the same colors and lettering for the promotion on your sign, social post and flyer.'
   ],strong:'Save the timing and wording of your most effective promotion for next time.'}
 }
 function recommend(selected,score){
  const specific=Object.keys(paths).filter(key=>selected.some(g=>g.dataset.suggest===key))
  const choices=(specific.length?specific.map(key=>paths[key]):[{order:[0,1,2,3,4]}])
  const ranked=choices.flatMap(path=>path.order.map((i,priority)=>({path,i,priority})))
  // Prioritize the two or three directly relevant answers for each stated need.
  // If those are all strong, address a remaining weak answer in the same context.
  const direct=ranked.filter(({path,priority,i})=>answers[i]<2&&(!path.advice||priority<(path===paths['flyer flyers']?3:2)))
  const best=(direct.length?direct:ranked).sort((a,b)=>answers[a.i]-answers[b.i]||a.priority-b.priority)[0]
  const path=best.path,i=score===100?5:best.i
  const advice=i===5?(path.strong||'Keep what works and check again after your next promotion.'):(path.advice?.[i]||questions[i][3])
  return {i,advice,offer:path.label||'Browse services',href:path.href||'#services'}
 }
 const goals=[...document.querySelectorAll('[data-suggest]')]
 $('#goals').onchange=()=>{detach();if(step===5)render(false)}
 const answers=[]
 let step=0
 const note=$('#brand-note')
 function detach(){
  f.diagnostic.value='';note.querySelector('span').textContent='';note.hidden=true
 }
 note.querySelector('button').onclick=detach
 function download(text,name,type){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 function render(focus=true){
  if(step<5){
   const [label,title,choices]=questions[step]
   box.innerHTML='<div class="steptext">'+label+'<span>0'+(step+1)+' / 05</span></div><progress aria-label="Brand check progress" aria-valuetext="Question '+(step+1)+' of 5" max="5" value="'+(step+1)+'"></progress><h3 tabindex="-1">'+title+'</h3>'+
   choices.map((a,i)=>'<button class="answer" aria-pressed="'+(answers[step]===i)+'">'+('ABC'[i])+' &nbsp; '+a+'</button>').join('')+
   (step?'<button data-back><svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12H3m8-8-8 8 8 8"/></svg> Back</button>':'')
   box.querySelectorAll('.answer').forEach((el,i)=>el.onclick=()=>{if(answers[step]!==i)detach();answers[step++]=i;render()})
  }else{
   const selected=goals.filter(g=>g.checked)
   const score=answers.reduce((a,b)=>a+b)*10
   const {i,advice,offer,href}=recommend(selected,score)
   const summary=profiles[i]+' · '+score+'/100 · '+advice+(selected.length?' · '+selected.map(g=>g.parentNode.textContent.trim()).join(', '):'')
   const report=['The Communiti — '+new Date().toLocaleDateString(),summary,...questions.map(([label,,options],j)=>label+' — '+options[answers[j]]),'Self-assessment only. Each answer contributes 0, 10 or 20 points.','https://thecommuniti.com/#diagnostic'].join('\n\n')
   let prior=''
   try{prior=localStorage.getItem('studioCheck')||''}catch{}
   box.innerHTML='<small>Your profile · '+score+'/100</small><h3 tabindex="-1">'+profiles[i]+'</h3><p>Self-assessment only. Each answer adds 0, 10 or 20 points.</p><p id="prior"></p><b>One next step</b><p>'+advice+'</p>'+(score===100?'<p>You can finish here. No purchase or inquiry is required.</p>':'')+'<p><a href="'+href+'">'+offer+'</a></p><button class="cta" id="include">Include result in inquiry</button><div class="actions"><button id="print">Print / PDF</button><button id="save">Save text</button><button id="compare">Remember on device</button><button id="remind">30-day reminder</button><button id="share">Share profile</button></div><button data-back><svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12H3m8-8-8 8 8 8"/></svg> Back</button><button data-reset>Start over</button>'
   box.querySelector('a').onclick=()=>{
    const section=$(href)
    if(section?.matches('details'))section.open=true
   }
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
    note.hidden=false;note.querySelector('span').textContent=f.diagnostic.value='Brand diagnostic · '+summary
    location.hash='contact'
    f.namedItem('name')?.focus()
   }
   $('[data-reset]').onclick=()=>{step=0;answers.length=0;detach();render()}
  }
  if($('[data-back]'))$('[data-back]').onclick=()=>{detach();step--;render()}
  if(focus){box.querySelector('h3').focus({preventScroll:true});box.scrollIntoView({block:'start'})}
 }
 render(false)
}
