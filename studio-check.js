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
})()
