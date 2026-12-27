(()=>{
const fees={clarity:500,reset:1500,brand:2750,kit:650,launch:5500,momentum:1250,call:0}
const runs={
 cards:{50:30,100:45,250:75},
 flyers:{25:30,50:48,100:85,250:168,500:290},
 half:{50:35,100:55,250:98,500:169,1000:265},
 stickers:{25:25,50:45,100:82,250:179},
 brochures:{25:60,50:98,100:159},
 menus:{1:12,10:76,25:145,50:249,100:425},
 posters:{1:8,5:35,10:65,25:145,50:260},
 promo:{25:30,50:40,100:58,250:99}
}
const sessionTerms='A session may be credited toward a Brand Reset or larger project signed within 30 days. We’ll confirm eligibility before applying a credit.'
const specs={
 cards:'3.5 × 2 in matte cover stock, single sided.',
 flyers:'8.5 × 11 in matte flyer, single sided with standard margins.',
 half:'5.5 × 8.5 in matte flyer, single sided and trimmed.',
 stickers:'Indoor matte, one simple shape up to 2 in, supplied on sheets.',
 brochures:'8.5 × 11 in matte sheet, both sides with two folds.',
 menus:'Letter size, both sides in a sealed 3 mil clear pouch.',
 posters:'11 × 17 in indoor matte poster, single sided.',
 promo:'4 × 6 in matte insert, single sided with straight cuts.',
 inserts:'A custom piece to include in your packaging.',
 thanks:'A printed thank you for your customers.'
}
const el=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(n)?0:2})
const monthlyIds=new Set(['momentum','support'])
const starts=new Set(['kit','launch'])
const legacy=['brand','site','campaign']
const params=new URLSearchParams(location.search)
function rate(id,price=fees[id]){
 if(price==null)return 'Custom quote'+(id==='support'?' · Monthly scope':'')
 return (starts.has(id)?'Starting at ':'')+money(price)+(id==='momentum'?' per month · Initial 3 months':'')
}
const chooser=el('#plan-form')
if(chooser){
 for(const a of all('a[href*="?service="]')){
  const id=new URL(a.href,location.href).searchParams.get('service')
  const cost=document.createElement('strong')
  cost.className='package-rate'
  cost.textContent=rate(id)
  a.before(cost)
 }
 const select=chooser.elements.service
 for(const o of select.options)if(o.value&&o.value!=='print')o.textContent+=' · '+rate(o.value)
 const first=params.get('service')||legacy[params.get('plan')??params.get('first')]
 if([...select.options].some(o=>o.value===first))select.value=first
 const url=()=>{
  const dest=new URL('/',location.href)
  if(select.value)dest.searchParams.set('service',select.value)
  for(const extra of params.getAll('extra'))if(/^[0-2]$/.test(extra))dest.searchParams.append('extra',extra)
  if(params.has('amount')&&/^\d{1,9}(?:\.\d{1,2})?$/.test(params.get('amount')))dest.searchParams.set('amount',params.get('amount'))
  dest.hash=select.value==='print'?'print-products':'services'
  return dest.href
 }
 const build=el('#open-builder')
 const sync=()=>{build.href=url()}
 select.onchange=sync;sync()
 chooser.onsubmit=e=>{e.preventDefault();location.assign(url())}
 return
}
const form=el('.project-form'),f=form.elements,date=el('#needby'),note=el('#plan-note'),lines=el('#lines')
const target=el('#target'),period=el('#target-period'),budget=el('#inquiry-budget'),unit=el('#inquiry-budget-period')
const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b}
const items=new Map()
let visit=false
const key='communiti-package-v2'
const now=new Date()
date.min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
for(const input of all('[data-item]')){
 const {item:id,title}=input.dataset,box=input.closest('.pick'),wrap=box?.querySelector('.qty')
 const tag=document.createElement('strong')
 tag.className='rate'
 if(box)box.querySelector('label>span').append(tag)
 else input.nextElementSibling.append(tag)
 const row={input,id,title,tag,wrap,box}
 items.set(id,row)
 if(wrap){
  box.querySelector('span span').textContent=specs[id]
  const options=runs[id]||{},sizes=Object.keys(options)
  const shortcuts=sizes.length?sizes:['50','100','250','500','1000']
  const start=sizes.includes('100')?'100':sizes[0]||'100'
  wrap.innerHTML='<label>Copies<input type="number" min="1" max="9999999" required value="'+start+'"></label><div></div><label class="art">Artwork<select><option value="ready">Print-ready artwork</option><option value="help">Design help by quote</option></select></label>'
  if(!['menus','posters','stickers'].includes(id)){
   wrap.insertAdjacentHTML('beforeend','<label class="laminate"><input type="checkbox" aria-label="'+title+' lamination">Lamination by quote</label>')
   row.lam=wrap.querySelector('.laminate input')
  }
  row.qty=wrap.querySelector('input[type=number]');row.art=wrap.querySelector('select')
  row.qty.setAttribute('aria-label',title+' quantity');row.art.setAttribute('aria-label',title+' artwork')
  for(const n of shortcuts){
   const b=button(Number(n).toLocaleString('en-US')+(options[n]?' · '+money(options[n]):''),()=>{row.qty.value=n;draw()})
   b.dataset.q=n;wrap.querySelector('div').append(b)
  }
 }
}
for(const b of all('[data-kit]')){
 const cost=document.createElement('span')
 cost.className='preset-price';b.append(cost)
}
if(sessionTerms)items.get('clarity').box.querySelector('span span').append(' '+sessionTerms)
function openSection(){
 if(!['#print-products','#packages','#creative'].includes(location.hash))return
 const section=el(location.hash)
 if(section)section.open=true
}
window.addEventListener('hashchange',openSection);openSection()
for(const a of all('.shortcuts a'))a.addEventListener('click',()=>{const section=document.getElementById(a.hash.slice(1));if(section?.matches('details'))section.open=true})
function renderItem(row){
 const {id,title,input,tag,wrap,qty,art}=row
 const selected=input.checked
 const monthly=monthlyIds.has(id),from=starts.has(id)
 const n=qty?.valueAsNumber
 const price=qty?(qty.validity.valid?runs[id]?.[n]:undefined):fees[id]
 const included=id==='logo'&&items.get('brand').input.checked
 let text=included?'Included in Brand Foundation':rate(id,price)
 let label=title,help=false
 if(wrap){
  wrap.hidden=!selected
  for(const b of wrap.querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.q)===n))
  if(qty.validity.valid){label+=' × '+n;text=Number(n).toLocaleString('en-US')+(n===1?' copy':' copies')+' · '+text}
  else text='Enter a whole number of copies'
  const separateFlyer=['flyers','half'].includes(id)&&items.get('flyer').input.checked
  art.closest('label').hidden=separateFlyer
  help=art.value==='help'&&!separateFlyer
  if(selected)text+=separateFlyer?' · Design in Flyer design quote':help?' · Design by quote':' · Artwork ready'
 }
 if(row.lam?.checked&&selected){text+=' · Lamination by quote';help=true}
 tag.textContent=text
 return {id,label,price,from,monthly,selected,pending:!included&&(price==null||help),summary:label+' · '+(qty?text.replace(/^.*? cop(?:ies|y) · /,''):text)}
}
const sum=rows=>rows.reduce((total,r)=>total+(r.price??0),0)
// Keep action buttons mounted when an input commits its last edit on blur.
let lastLines=''
function renderLines(picked){
 const key=JSON.stringify(picked.map(r=>[r.id,r.summary,r.label]))
 if(key===lastLines)return
 lastLines=key
 lines.replaceChildren()
 if(!picked.length)lines.textContent='Choose services and print products to see them here.'
 for(const {id,summary,label} of picked){
  const r=items.get(id),line=document.createElement('div')
  const edit=button(summary,()=>{if(r.box)r.box.closest('details').open=true;r.input.focus();r.input.scrollIntoView({block:'center'})})
  const remove=button('×',()=>{r.input.checked=false;draw();(lines.querySelector('button')||el('#review')).focus()})
  remove.setAttribute('aria-label','Remove '+label)
  line.append(edit,remove);lines.append(line)
 }
}
function draw(){
 const rows=[...items.values()].map(renderItem)
 const picked=rows.filter(r=>r.selected)
 for(const kit of all('[data-kit]')){
  const bundle=kit.dataset.kit.split(' ').map(id=>rows.find(r=>r.id===id))
  const amt=sum(bundle)
  kit.querySelector('.preset-price').textContent=amt?money(amt)+(bundle.some(r=>r.pending)?' + quote':''):'Custom quote'
 }
 const cart=picked.map(r=>r.summary)
 f.requestedCall.value=String(items.get('call').input.checked)
 const onlyCall=picked.length===1&&picked[0].id==='call'
 const once=picked.filter(r=>!r.monthly),monthly=picked.filter(r=>r.monthly)
 const pending=rows=>rows.some(r=>r.pending)
 const totals=[]
 const hasItems=rows=>sum(rows)>0||rows.length&&!pending(rows)&&rows.some(r=>r.price===0)
 if(hasItems(once))totals.push('One-time subtotal'+(pending(once)?' (partial)':'')+' · '+(once.some(r=>r.from)?'From ':'')+money(sum(once)))
 if(hasItems(monthly))totals.push('Monthly'+(pending(monthly)?' (partial)':'')+' · '+money(sum(monthly))+' per month · Initial 3 months')
 if(pending(picked))totals.push(totals.length?'Items marked for a quote are excluded from totals.':'We’ll quote your selections together.')
 el('#totals').textContent=totals.join('\n')
 const comparison=period.value==='month'?monthly:once
 const delta=Math.round((sum(comparison)-target.valueAsNumber)*100)/100
 const diff=target.validity.valid&&comparison.length&&delta>0?(comparison.some(r=>r.from)||pending(comparison)?'At least ':'')+money(delta)+' over budget. You can still request a quote.':''
 el('#difference').textContent=el('#inquiry-difference').textContent=diff
 f.budget.value=target.value&&target.validity.valid?money(target.valueAsNumber)+(period.value==='month'?' per month':' one time'):'Not sure yet'
 renderLines(picked)
 el('#cartlink').textContent='Cart ('+picked.length+')'
 el('#review').textContent=onlyCall?'Request a discovery call':picked.length?'Request a quote':'Ask the studio'
 el('#visit-time').hidden=!visit
 if(visit)cart.push('In-person consultation requested'+(el('#availability').value.trim()?' · '+el('#availability').value.trim():''))
 note.hidden=!cart.length
 note.querySelector('span').textContent=f.planning.value=cart.concat(totals).join('\n')
 el('#clear').hidden=!(cart.length||target.value||date.value)
 const first=picked[0]?.id
 const index=visit&&!first?9:picked.length&&picked.every(r=>items.get(r.id).qty)?12:picked.length>1?10:({logo:1,flyer:8,video:6,commercial:6,ads:5,photo:6,packaging:7,merch:7,social:4,brand:1,clarity:9,reset:1,launch:1,site:2,campaign:5,kit:5,call:9,momentum:10,support:10})[first]||(first?10:0)
 if(!f.service.value||f.service.dataset.auto){f.service.selectedIndex=index;f.service.dataset.auto='1'}
 if(onlyCall&&!f.message.value){f.message.value='I’d like to request a free discovery call.';f.message.dataset.auto='1'}
 if(!onlyCall&&f.message.dataset.auto){f.message.value='';delete f.message.dataset.auto}
 try{sessionStorage.setItem(key,JSON.stringify({cart:picked.map(r=>[r.id,items.get(r.id).qty?.value,items.get(r.id).art?.value,!!items.get(r.id).lam?.checked]),budget:target.value,period:period.value,date:date.value}))}catch{}
}
function add(ids){
 for(const id of ids){
  const r=items.get(id)
  if(r){r.input.checked=true;if(r.box)r.box.closest('details').open=true}
 }
 draw()
}
for(const b of all('[data-kit]'))b.onclick=()=>{add(b.dataset.kit.split(' '));if(innerWidth<=900)location.hash='cart'}
for(const a of all('[data-project]'))a.onclick=()=>{a.closest('dialog').close();add([a.dataset.project]);location.hash='services'}
el('#visit').onclick=()=>{visit=true;draw();location.hash='contact'}
el('#services').oninput=el('#services').onchange=()=>{
 budget.value=target.value;unit.value=period.value
 draw()
}
date.oninput=()=>{f.timeline.value=date.value;f.timeline.dataset.auto='1'}
f.timeline.oninput=()=>{delete f.timeline.dataset.auto;date.value=/^\d{4}-\d\d-\d\d$/.test(f.timeline.value)?f.timeline.value:'';draw()}
f.message.oninput=()=>delete f.message.dataset.auto
f.service.onchange=()=>delete f.service.dataset.auto
el('#availability').oninput=draw
budget.oninput=unit.onchange=()=>{target.value=budget.value;period.value=unit.value;draw()}
el('#clear').onclick=el('#remove-plan').onclick=()=>{
 for(const {input,qty,art,lam} of items.values()){input.checked=false;if(lam)lam.checked=false;if(qty){qty.value=qty.defaultValue;art.value='ready'}}
 date.value=target.value=budget.value=el('#availability').value=''
 period.value=unit.value='project'
 if(f.timeline.dataset.auto||/^\d{4}-\d\d-\d\d$/.test(f.timeline.value))f.timeline.value=''
 delete f.timeline.dataset.auto
 visit=false;draw()
}
function valid(e){
 const bad=[...[...items.values()].filter(r=>r.input.checked&&r.qty).map(r=>r.qty),target,date].find(field=>!field.validity.valid)
 if(!bad)return
 e.preventDefault();e.stopImmediatePropagation()
 if(bad.closest('details'))bad.closest('details').open=true
 bad.scrollIntoView({block:'center'});bad.reportValidity()
}
el('#cartlink').onclick=()=>{location.hash='cart';el('#cart').focus({preventScroll:true})}
el('#review').onclick=e=>{
 valid(e)
 if(!e.defaultPrevented){
  location.hash='contact'
  const field=f.namedItem('name')
  field.focus({preventScroll:true})
  if(innerWidth<=900)field.scrollIntoView({block:'center'})
 }
}
form.addEventListener('submit',valid,true)
try{
 const saved=JSON.parse(sessionStorage.getItem(key)||sessionStorage.getItem('communiti-cart-v1'))
 if(saved){
  for(const [id,n,art,lam] of saved.cart){
   const r=items.get(id)
   if(r){r.input.checked=true;if(r.lam)r.lam.checked=lam===true;if(r.qty){r.qty.value=n;r.art.value=art==='help'?'help':'ready'}}
  }
  target.value=saved.period?saved.budget:saved.budget||''
  if(saved.period==='month')period.value='month'
  date.value=saved.date||''
  sessionStorage.removeItem('communiti-cart-v1')
 }
}catch{}
// Keep editable notes through a same-tab visit to service details. Never put them in the URL.
const tempKey='communiti-edit-draft'
// A completed project is removed by the confirmation page, including on Back.
addEventListener('pageshow',event=>{
 if(!event.persisted)return
 try{
  if(!sessionStorage.getItem(key)){
   form.reset()
   el('#clear').click()
   el('#brand-note button').click()
   sessionStorage.removeItem(tempKey)
   sessionStorage.removeItem(key)
  }
 }catch{}
})
addEventListener('pagehide',()=>{
 try{
  sessionStorage.setItem(tempKey,JSON.stringify({message:f.message.dataset.auto?'':f.message.value,timeline:f.timeline.value,
   manualService:f.service.dataset.auto?'':f.service.value,visit,availability:el('#availability').value,at:Date.now()}))
 }catch{}
})
try{
 const draft=JSON.parse(sessionStorage.getItem(tempKey));sessionStorage.removeItem(tempKey)
 if(draft&&Date.now()-draft.at<1800000){
  f.message.value=draft.message||''
  if(!date.value)f.timeline.value=draft.timeline||''
  visit=!!draft.visit;el('#availability').value=draft.availability||''
  if(draft.manualService)f.service.value=draft.manualService
 }
}catch{}
if(['#estimate','#budget','#plan-form'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search+'#services')

const services=[params.get('service')]
if(['service','plan','extra','amount'].some(k=>params.has(k))){
 for(const id of [params.get('plan'),...params.getAll('extra')])if(/^[012]$/.test(id))services.push(legacy[id])
 if(/^\d{1,9}(?:\.\d{1,2})?$/.test(params.get('amount')||'')){target.value=params.get('amount');period.value='project'}
 for(const k of ['service','plan','extra','amount'])params.delete(k)
 history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+(services[0]==='print'?'#print-products':location.hash||'#services'))
 openSection()
}
budget.value=target.value;unit.value=period.value
if(date.value)date.oninput()
add(services)
if(location.hash==='#services'||location.hash==='#print-products'){
 const anchor=document.getElementById(location.hash.slice(1));window.requestAnimationFrame?.(()=>anchor?.scrollIntoView({block:'start'}))
}
})()
