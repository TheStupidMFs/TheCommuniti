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
 function openAqua(){if(location.hash==='#aquavaults')showSlide(slides.findIndex(s=>s.dataset.category==='5'))}
 openAqua()
 window.addEventListener('hashchange',openAqua)
 function openIcy(){showSlide(slides.findIndex(s=>s.dataset.category==='4'))}
 if(location.hash==='#icyeuro')openIcy()
 window.addEventListener('hashchange',()=>{if(location.hash==='#icyeuro')openIcy()})
 document.querySelectorAll('a[href="#icyeuro"]').forEach(a=>a.addEventListener('click',openIcy))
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
 ['Story','What are you building?',['A name for myself','A business or team','A new product or event']],
 ['Audience','Who do you want to reach?',['People discovering us','People who already know us','Future partners or collaborators']],
 ['Strength','What’s working well today?',['Personal referrals','Our work speaks for itself','Our online presence','We’re just getting started']],
 ['Opportunity','What do you want people to understand better?',['Who we are','How we work','What we offer','How to reach us']],
 ['Direction','What would you like to do over the next three months?',['Introduce ourselves','Share more of our work','Launch something','Make it easier to get in touch']]
 ]
 const profiles=['Introduce the person behind the work','Show your process','Give your launch a clear story','Make the next step easy','Put something useful in their hands','Bring your visuals together','Find the story worth telling','Introduce the people behind the business']
 function recommend(selected){
  const [who,audience,strength,gap,goal]=answers
  const needs=selected.map(g=>g.dataset.suggest)
  const tips=[
   'Record a short introduction about the moment you knew you wanted to do this work.',
   'Film one job from start to finish. Cut a short clip around the decision that changed the result.',
   'Show the product or event in action and give people one clear way to take part.',
   'Follow the path from your profile to your contact page on a phone. Make the next step easy to find.',
   'Choose a print run. Use print-ready artwork or request design help if you need it.',
   'Put your website, latest post and a printed piece side by side. Choose one visual detail to repeat across all three.',
   'Ask someone who knows your work what they remember most. Use their answer as the opening of your story.',
   'Let one team member walk us through a real customer question. Keep the look and voice of the company consistent.'
  ]
  const focus={'flyer flyers':4,site:3,'video ads':1,brand:5,clarity:6}
  const wanted=needs.map(k=>focus[k])
  const aim=[who===1?7:who===2?2:0,1,2,3][goal]
  const i=wanted.includes(aim)||!wanted.length?aim:wanted[0]
  const context=['Give someone new a reason to remember you.', 'Give returning customers a reason to share your work.', 'Show potential partners what working together feels like.'][audience]
  const source=['Use a question people ask when they refer a friend.', 'Pick one finished project as the example.', 'Build on a post that already sparked a conversation.', 'Start with one example you can make this week.'][strength]
  const angle=['the person behind it','a choice you make on the job','what someone gets','how to start a conversation'][gap]
  const advice=[context,tips[i],source,'Focus on '+angle+'.',...wanted.filter(x=>x!==i).map(x=>tips[x])].join(' ')
  return {i,advice,offer:i===4?'Browse print products':i===6?'Explore studio packages':'Browse services',href:i===4?'#print-products':i===6?'#packages':'#services'}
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
   box.innerHTML='<div class="steptext">'+label+'<span>0'+(step+1)+' / 05</span></div><progress aria-label="Brand Discovery progress" aria-valuetext="Question '+(step+1)+' of 5" max="5" value="'+(step+1)+'"></progress><h3 tabindex="-1">'+title+'</h3>'+
   choices.map((a,i)=>'<button class="answer" aria-pressed="'+(answers[step]===i)+'">'+('ABCD'[i])+' &nbsp; '+a+'</button>').join('')+
   (step?'<button data-back><svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12H3m8-8-8 8 8 8"/></svg> Back</button>':'')
   box.querySelectorAll('.answer').forEach((el,i)=>el.onclick=()=>{if(answers[step]!==i)detach();answers[step++]=i;render()})
  }else{
   const selected=goals.filter(g=>g.checked)
   const {i,advice,offer,href}=recommend(selected)
   const summary=profiles[i]+' · '+advice+' · '+questions.map(([label,,options],j)=>options[answers[j]]).join(' / ')+(selected.length?' · '+selected.map(g=>g.parentNode.textContent.trim()).join(', '):'')
   const report=['The Communiti — '+new Date().toLocaleDateString(),summary,'https://thecommuniti.com/#diagnostic'].join('\n\n')
   let prior=''
   try{prior=localStorage.getItem('studioDiscovery1')||''}catch{}
   box.innerHTML='<small>Your creative opportunities</small><h3 tabindex="-1">'+profiles[i]+'</h3><p id="prior"></p><b>Where to start</b><p>'+advice+'</p>'+'<p>No purchase or inquiry is required.</p>'+'<p><a href="'+href+'">'+offer+'</a></p><button class="cta" id="include">Include result in inquiry</button><div class="actions"><button id="print">Print / PDF</button><button id="save">Save text</button><button id="compare">Remember on device</button><button id="remind">30-day reminder</button><button id="share">Share direction</button></div><button data-back><svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12H3m8-8-8 8 8 8"/></svg> Back</button><button data-reset>Start over</button>'
   box.querySelector('a').onclick=()=>{
    const section=$(href)
    if(section?.matches('details'))section.open=true
   }
   if(prior)$('#prior').textContent='Previous discovery · '+prior
   $('#compare').onclick=e=>{try{localStorage.setItem('studioDiscovery1',new Date().toLocaleDateString()+' · '+summary);e.target.textContent='Saved on this device'}catch{e.target.textContent='Use Save text instead'}}
   $('#print').onclick=()=>window.print()
   $('#save').onclick=()=>download(report,'Brand-Discovery.txt','text/plain')
   $('#share').onclick=async e=>{
    const text='My next creative step is '+profiles[i]+'. Check yours at https://thecommuniti.com/#diagnostic'
    try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);e.target.textContent='Copied'}}catch(err){if(err.name!=='AbortError')e.target.textContent=text}
   }
   $('#remind').onclick=()=>{
    const d=new Date();d.setDate(d.getDate()+30)
    const date=String(d.getFullYear())+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')
    download(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//The Communiti//Brand Discovery//EN','BEGIN:VEVENT','UID:'+date+'@thecommuniti.com','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART;VALUE=DATE:'+date,'SUMMARY:Retake your discovery questions','URL:https://thecommuniti.com/#diagnostic','END:VEVENT','END:VCALENDAR',''].join('\r\n'),'Brand-Discovery.ics','text/calendar')
   }
   $('#include').onclick=()=>{
    note.hidden=false;note.querySelector('span').textContent=f.diagnostic.value='Brand Discovery · '+summary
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

