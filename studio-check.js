(() => {
  const head = document.querySelector('header')
  let previous = scrollY
  function scrollHeader(){
    if(Math.abs(scrollY-previous)<8 && scrollY>100) return
    head.classList.toggle('stowed',scrollY>100 && scrollY>previous && !document.body.classList.contains('menu-open'))
    previous=scrollY
  }
  addEventListener('scroll',scrollHeader,{passive:true})
  const menu=document.querySelector('.menu-button')
  if(menu){
    const panel=document.querySelector('.mobile-menu')
    panel.id='studio-nav'
    menu.setAttribute('aria-controls',panel.id)
    const update=()=>{
      const open=panel.classList.contains('open')
      panel.inert=!open
      menu.setAttribute('aria-label',open?'Close menu':'Open menu')
      document.querySelector('main').inert=open
      document.querySelector('footer').inert=open
    }
    update()
    new MutationObserver(update).observe(panel,{attributeFilter:['class']})
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&panel.classList.contains('open')){menu.click();menu.focus()}
    })
    matchMedia('(min-width:921px)').addEventListener('change',e=>{
      if(e.matches&&panel.classList.contains('open'))menu.click()
    })
  }
  const box=document.getElementById('brand-check')
  if(!box)return
  const questions=[
    ['Identity','If you hid the name, would customers recognize your brand?',['Probably not yet','In a few places','Yes, across our materials'],
     'Make the brand easier to recognize','Put a product photo, your homepage and a recent post side by side. Hide the names. Pick one distinctive color, shape or type treatment to repeat across all three.','Brand Foundation'],
    ['Positioning','Can customers explain why they chose you over another option?',['We haven’t asked','We hear different reasons','They name a specific advantage'],
     'Find the reason people choose you','Ask three recent customers what nearly stopped them from buying and why they chose you. Try their most specific answer in your homepage headline.','Brand Clarity Session'],
    ['Digital presence','When someone looks you up on a phone, how easy is it to act?',['They hit a dead end','They have to hunt for the next step','They can book, buy or inquire easily'],
     'Shorten the path to an inquiry','Open your site on a phone and try to book or buy as a new visitor. Remove the first unnecessary step and make the main action visible on the opening screen.','Website'],
    ['Customer experience','After someone reaches out, do they know what happens next?',['We leave it open','It depends on who responds','We explain timing and next steps'],
     'Make the first reply useful','Write a short reply that confirms what you heard, explains the next step and gives a realistic time for a response. Test it with the next inquiry.','Brand Clarity Session'],
    ['Consistency','How well do your website, social posts and customer materials match?',['They feel unrelated','Some pieces match','They share a clear look and voice'],
     'Bring the pieces together','Choose the strongest example of your brand and turn it into a one-page reference for type, colors and tone. Use it to update one mismatched piece.','Brand Reset']
  ]
  const answers=[]
  let step=0
  const note=document.getElementById('brand-note')
  const field=document.querySelector('input[name="diagnostic"]')
  function detach(){field.value='';note.hidden=true;note.querySelector('span').textContent=''}
  note.querySelector('button').onclick=detach
  function result(){
    const order=[1,2,3,0,4]
    const index=order.find(i=>answers[i]===Math.min(...answers))
    if(answers[index]===2)return ['Test a focused campaign','Pick one offer, one audience and one action. Run a small campaign and track qualified inquiries against your previous week before increasing the budget.','Campaign Kit']
    return questions[index].slice(3)
  }
  function render(focus=true){
    if(step<5){
      const [label,title,choices]=questions[step]
      box.innerHTML='<div class="steptext">'+label+'<span>0'+(step+1)+' / 05</span></div><div class="meter" aria-hidden="true">'+questions.map((_,i)=>'<i class="'+(i<=step?'done':'')+'"></i>').join('')+'</div><h3 tabindex="-1">'+title+'</h3>'+
        choices.map((a,i)=>'<button type="button" class="answer" aria-pressed="'+(answers[step]===i)+'"><span>'+('ABC'[i])+'</span>'+a+'</button>').join('')+
        (step?'<button type="button" data-back><svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12H3m8-8-8 8 8 8"/></svg> Back</button>':'')
      box.querySelectorAll('.answer').forEach((el,i)=>el.onclick=()=>{if(answers[step]!==i)detach();answers[step++]=i;render()})
    }else{
      const [title,advice,offer]=result()
      box.innerHTML='<div class="steptext">Your first priority <span>05 / 05</span></div><h3 tabindex="-1">'+title+'</h3><p>'+advice+'</p><p>Want help? Ask us about <strong>'+offer+'</strong>.</p><div class="actions"><button type="button" class="go">Include result in inquiry <svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18m-8-8 8 8 8-8"/></svg></button><button type="button" data-back><svg aria-hidden="true" width="1em" height="1em" style="vertical-align:-.13em;flex:none;pointer-events:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12H3m8-8-8 8 8 8"/></svg> Back</button><button type="button" data-reset>Start over</button></div>'
      box.querySelector('[data-reset]').onclick=()=>{detach();answers.length=0;step=0;render()}
      box.querySelector('.go').onclick=()=>{
        field.value='Brand diagnostic · '+title+' · Suggested service — '+offer
        note.querySelector('span').textContent=field.value
        note.hidden=false
        location.hash='contact'
        note.scrollIntoView({block:'center'})
        document.querySelector('.project-form [name=name]').focus({preventScroll:true})
      }
    }
    const back=box.querySelector('[data-back]')
    if(back)back.onclick=()=>{step--;render()}
    if(focus){
      box.querySelector('h3').focus({preventScroll:true})
      const bounds=box.getBoundingClientRect()
      if(bounds.top<80||bounds.bottom>innerHeight)box.scrollIntoView({block:'center'})
    }
  }
  render(false)
})()