/* Shared navigation, contact and measurement for the public website. */
(()=>{
  const dock=document.getElementById('cjs-tools')
  if(!dock || dock.dataset.bound)return
  dock.dataset.bound='true'
  const top=dock.querySelector('[data-top]'),toggle=dock.querySelector('[aria-controls]'),menu=document.getElementById('cjs-networks')
  const footer=document.getElementById('cjs-contact')
  footer.querySelector('[data-year]').textContent=new Date().getFullYear()
  const setOpen=open=>{
    toggle.setAttribute('aria-expanded',String(open))
    menu.hidden=!open
  }
  toggle.onclick=()=>setOpen(menu.hidden)
  document.addEventListener('click',e=>{if(!toggle.contains(e.target))setOpen(false)})
  document.addEventListener('focusin',e=>{if(!dock.contains(e.target))setOpen(false)})
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!menu.hidden){setOpen(false);toggle.focus()}
  })
  top.onclick=()=>{
    if(typeof closeTopMenus==='function')closeTopMenus()
    if(typeof closeCourseMenus==='function')closeCourseMenus()
    window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  let scheduled=false
  function position(){
    scheduled=false
    top.hidden=scrollY<240
    const mobile=matchMedia('(max-width: 1150px)').matches
    let shift=0
    if(mobile&&menu.hidden&&dock.offsetWidth){
      const edge=innerWidth-dock.offsetWidth-14
      const bottom=innerHeight-parseFloat(getComputedStyle(dock).bottom)
      for(const y of [bottom-5,bottom-24,bottom-43]){
        for(let x=edge+8;x<innerWidth-8;x+=26){
          const el=document.elementsFromPoint(x,y).find(node=>!dock.contains(node)&&node.closest('a,button,input,select,textarea,summary,[onclick]'))
          if(!el)continue
          const rect=el.closest('a,button,input,select,textarea,summary,[onclick]').getBoundingClientRect()
          if(rect.height<=100)shift=Math.max(shift,bottom-rect.top+7)
        }
      }
    }
    dock.style.transform='translateY(-'+Math.ceil(shift)+'px)'
  }
  function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(position)}}
  addEventListener('scroll',queue,{passive:true})
  addEventListener('resize',queue)
  addEventListener('pageshow',queue)
  document.addEventListener('click',queue)
  position()

  const product=footer.dataset.product
  const item=product?{item_id:product,item_name:footer.dataset.name,item_category:'金紙藝品',item_brand:'昌久貹'}:null
  if(item)gtag('event','view_item',{items:[item]})
  const networks={'line.me':'line','lin.ee':'line','instagram.com':'instagram','facebook.com':'facebook','tiktok.com':'tiktok'}
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href]')
    const payment=e.target.closest('button[onclick*="openLineForPayment"]')
    if(!link&&!payment)return
    const channel=payment?'line':networks[link.hostname.replace(/^www\./,'')]
    const location=dock.contains(e.target)?'floating':footer.contains(e.target)?'footer':payment?'payment':'content'
    if(channel){
      const card=e.target.closest('.mini-card,.offer-item,.card')
      const name=card?.querySelector('.mini-title,.offer-name,.card-title')?.textContent.trim()||item?.item_name
      const params={method:channel,link_position:location,link_url:payment?'https://line.me/R/ti/p/@929rrwer':link.origin+link.pathname}
      if(name)params.item_name=name.slice(0,90)
      const event='click_'+channel
      if(typeof window.trackEvent==='function'&&['line','facebook'].includes(channel))window.trackEvent(event,params)
      else gtag('event',event,params)
    }else if(link.classList.contains('work-link')){
      const title=link.closest('.mini-card')?.querySelector('.mini-title')?.textContent.trim()
      gtag('event','select_item',{item_list_name:'作品訂製',items:[{item_id:link.pathname.split('/').pop().replace('.html',''),item_name:title}]})
    }
  },true)
})()
