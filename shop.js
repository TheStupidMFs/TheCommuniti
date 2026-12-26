(()=>{
 const el=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
 const form=el('.project-form'),f=form.elements,items=all('[data-item]'),goals=all('[data-suggest]')
 const byId=id=>items.find(x=>x.dataset.item===id)
 const qty=x=>x.closest('.pick')?.querySelector('input[type=number]')
 const spend=el('#spend'),date=el('#needby'),note=el('#plan-note'),lines=el('#lines')
 const original=f.planning.value
 let prior=original,visit=false
 const now=new Date()
 date.min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
 const key='communiti-cart-v1'
 function auto(field,value){
  if(!field.value||field.dataset.from==='cart'){
   field.value=value
   field.dataset.from='cart'
  }
 }
 function draw(){
  const chosen=items.filter(x=>x.checked),budget=Number(spend.value),sum=[],amount=money(budget)
  const callOnly=chosen.length===1&&chosen[0]===byId('call')
  const suggestions=[...new Set(goals.filter(x=>x.checked).flatMap(x=>x.dataset.suggest.split(' ')))]
  el('#suggestion').textContent=suggestions.length?'Suggested for you — '+suggestions.map(id=>byId(id).dataset.title).join(', '):''
  el('#apply').hidden=!suggestions.length
  el('#apply').onclick=()=>{window.addStudioItems(suggestions);location.hash='cart'}
  for(const x of items){
   const q=qty(x)
   if(q){
    q.closest('.qty').hidden=!x.checked
    for(const b of q.closest('.qty').querySelectorAll('button')) b.setAttribute('aria-pressed',b.dataset.q===q.value)
   }
  }
  lines.replaceChildren()
  if(!chosen.length)lines.textContent='Choose services and print products to see them here.'
  for(const x of chosen){
   const q=qty(x),title=x.dataset.title
   const line=title+(q?' × '+(q.validity.valid?Number(q.value).toLocaleString('en-US'):'Enter quantity'):x===byId('call')?' · $0':'')
   sum.push(line)
   const row=document.createElement('div'),label=document.createElement('button'),remove=document.createElement('button')
   label.textContent=line
   label.onclick=()=>{const group=x.closest('details');if(group)group.open=true;(q||x).focus();(q||x).scrollIntoView({block:'center'})}
   remove.setAttribute('aria-label','Remove '+title);remove.textContent='×'
   remove.onclick=()=>{x.checked=false;draw()}
   row.append(label,remove);lines.append(row)
  }
  el('#cartlink').textContent='Cart ('+chosen.length+')'
  el('#clear').hidden=!chosen.length&&!budget&&!date.value&&!prior&&!visit
  el('#review').innerHTML=callOnly?'Request a free call <svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18m-8-8 8 8 8-8"/></svg>':chosen.length?'Request a quote <svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18m-8-8 8 8 8-8"/></svg>':'Ask the studio <svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18m-8-8 8 8 8-8"/></svg>'
  el('#amount').textContent=budget?amount:'Open'
  spend.setAttribute('aria-valuetext',budget?amount:'Open budget')
  spend.style.setProperty('--pct',budget/200+'%')
  if(prior)sum.unshift(prior)
  el('#visit-time').hidden=!visit
  if(visit)sum.push('In-person consultation requested'+(f.availability.value.trim()?' · '+f.availability.value.trim():''))
  if(budget)sum.push('Budget target '+amount)
  if(date.value)sum.push('Requested date '+date.value)
  const active=sum.length>0
  note.hidden=!active
  note.querySelector('span').textContent=f.planning.value=sum.join('\n')
  note.querySelector('a').hidden=false;note.querySelector('a').href='#services'
  const index=chosen.length>1?10:({logo:1,flyer:8,video:6,ads:5,photo:6,packaging:7,brand:1,clarity:9,site:2,campaign:5,call:9})[chosen[0]?.dataset.item]||10
  if(chosen.length&&!prior)f.service.dataset.from="cart"
  if(budget)f.budget.dataset.from="cart"
  auto(f.service,chosen.length?f.service.options[index].value:visit?f.service.options[9].value:'')
  auto(f.budget,active?f.budget.options[budget?1+[1000,2500,5000,10000].filter(v=>budget>=v).length:6].value:'')
  auto(f.timeline,date.value)
  f.service.closest('label').hidden=chosen.length>0&&!!f.service.value
  f.budget.closest('label').hidden=!!budget&&!!f.budget.value
  f.timeline.closest('label').hidden=!!date.value&&f.timeline.value===date.value
  if(callOnly&&!f.message.value){f.message.value='I’d like to request a free discovery call.';f.message.dataset.auto='call'}
  if(!callOnly&&f.message.dataset.auto){f.message.value='';delete f.message.dataset.auto}
  try{sessionStorage.setItem(key,JSON.stringify({cart:chosen.map(x=>[x.dataset.item,qty(x)?.value]),budget,date:date.value}))}catch{}
 }
 f.message.oninput=()=>delete f.message.dataset.auto
 f.timeline.oninput=()=>delete f.timeline.dataset.from
 window.addStudioItems=ids=>{for(const id of ids)byId(id).checked=true;draw()}
 for(const b of all('[data-kit]'))b.onclick=()=>{window.addStudioItems(b.dataset.kit.split(' '));if(innerWidth<=900)location.hash='cart'}
 for(const b of all('[data-q]'))b.onclick=()=>{b.closest('.qty').querySelector('input').value=b.dataset.q;draw()}
 for(const a of all('[data-project]'))a.onclick=()=>{a.closest('dialog').close();window.addStudioItems([a.dataset.project]);location.hash='services'}
 f.availability.oninput=draw
 el('#visit').onclick=()=>{visit=true;draw();location.hash='contact'}
 el('#services').oninput=draw;
 for(const x of items){const q=qty(x);if(q)q.oninput=()=>{if(!q.validity.valid)q.closest('details').open=true}}
 el('#goals').onchange=draw
 const resetPlan=el('#remove-plan').onclick
 el('#clear').onclick=()=>{
  for(const x of items){x.checked=false;const q=qty(x);if(q)q.value=q.defaultValue}
  date.value='';spend.value=0;prior='';visit=false;f.availability.value=''
  for(const field of [f.service,f.budget])if(field.dataset.from==='plan')field.selectedIndex=0
  draw()
 }
 el('#remove-plan').onclick=()=>{resetPlan();el('#clear').click()}
 function valid(e){
  const bad=items.find(x=>x.checked&&qty(x)&&!qty(x).validity.valid)
  if(!bad&&date.validity.valid)return
  e.preventDefault();e.stopImmediatePropagation()
  if(bad)bad.closest('details').open=true
  const field=bad?qty(bad):date
  field.scrollIntoView({block:'center'});field.reportValidity()
 }
 el('#cartlink').onclick=()=>{location.hash='cart'}
 el('#review').onclick=e=>{valid(e);if(!e.defaultPrevented)location.hash='contact'}
 form.addEventListener('submit',valid,true)
 try{
  const saved=JSON.parse(sessionStorage.getItem(key))
  if(saved&&!prior){
   for(const [id,n] of saved.cart){const x=byId(id);if(x){x.checked=true;if(qty(x))qty(x).value=n}}
   spend.value=saved.budget;date.value=saved.date
  }
 }catch{}
 draw()
})()
