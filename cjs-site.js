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
    if(mobile&&menu.hidden&&dock.offsetWidth&&getComputedStyle(dock).flexDirection==="row"){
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
;(()=>{
  const items=[
    ['🏠','官網首頁','/'],['📚','手作課程','/courses.html'],['🌸','作品訂製','/#tab-products'],
    ['📜','國際認證','/#tab-cert'],['👩‍🏫','國際講師名錄','/international-paper-art-instructors.html'],
    ['📅','全年節慶日曆','/festivals.html'],['📖','金紙小學堂','/paper-school.html'],
    ['🏆','國際競賽回顧','/#tab-comp'],['💬','顧客評價','/changjiusheng-reviews.html'],
    ['❤️','關於昌久貹','/about.html'],['💳','補填匯款後五碼','/#payment-lookup']
  ]
  const cartLink='<a class="m-cart" href="/#shopping-cart"><svg width="20" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M1 3h3l3 13h13l3-10H5"/><circle cx="9" cy="20" r="1"/><circle cx="19" cy="20" r="1"/></svg>購物車<span></span></a>'
  const brand='<a class="m-brand" href="/"><img src="/cjs-elegant-badge.png" alt="">昌久貹</a>'
  const bar=document.createElement('div')
  bar.id='cjs-mobile'
  bar.innerHTML='<div class="m-row"><button aria-controls="cjs-menu" aria-expanded="false">☰ 選單</button>'+brand+cartLink+'</div><div class="m-links">'+items.slice(1,4).map(([,label,url])=>'<a href="'+url+'">'+label+'</a>').join('')+'</div>'
  const panel=document.createElement('dialog')
  panel.id='cjs-menu'
  panel.setAttribute('aria-label','網站選單')
  panel.innerHTML='<div class="m-row"><button autofocus>✕ 關閉</button>'+brand+cartLink+'</div><div class="m-list">'+items.map(([icon,label,url])=>'<a href="'+url+'"><span aria-hidden="true">'+icon+'</span>'+label+'</a>').join('')+'<a class="m-line" href="https://line.me/R/ti/p/@929rrwer" target="_blank" rel="noopener">LINE　聯絡昌久貹</a></div>'
  document.body.prepend(bar,panel)
  const trigger=bar.querySelector('button')
  const mobile=matchMedia('(max-width: 760px)')
  trigger.onclick=()=>{
    panel.showModal()
    panel.scrollTop=0
    trigger.setAttribute('aria-expanded','true')
    document.documentElement.classList.add('m-lock')
  }
  panel.querySelector('button').onclick=()=>panel.close()
  panel.onclose=()=>{
    trigger.setAttribute('aria-expanded','false')
    document.documentElement.classList.remove('m-lock')
  }
  mobile.addEventListener('change',()=>panel.close())
  function mark(){
    const path=location.pathname.replace(/index\.html$/,'')+(location.hash.startsWith('#tab-')?location.hash:'')
    panel.querySelectorAll('.m-list a').forEach(a=>{
      if(a.getAttribute('href')===path)a.setAttribute('aria-current','page')
      else a.removeAttribute('aria-current')
    })
  }
  mark()
  window.addEventListener('hashchange',mark)
  function action(hash){
    if(hash==='#shopping-cart'&&typeof openCart==='function'){openCart();return true}
    if(hash==='#payment-lookup'&&typeof openPaymentLookup==='function'){openPaymentLookup();return true}
    return false
  }
  for(const root of [bar,panel])root.addEventListener('click',e=>{
    const a=e.target.closest('a')
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return
    panel.close()
    if(action(a.hash))e.preventDefault()
    else if(a.hash.startsWith('#tab-')&&window.CJS_PAGE==='home'){
      e.preventDefault()
      history.replaceState(null,'',a.href)
      goTab(a.hash.slice(5))
      mark()
    }
  })
  if(action(location.hash))history.replaceState(null,'',location.pathname+location.search)
  function restore(){
    try{
      const saved=JSON.parse(sessionStorage.getItem('cjs-basket')||'[]')
      if(!Array.isArray(saved)||!saved.every(i=>i&&typeof i.name==='string'&&!/[<>]/.test(i.name)&&Number.isFinite(i.price)&&Number.isSafeInteger(i.qty)&&i.qty>0))return
      if(typeof updateCount==='function'){cart=saved;updateCount()}
      else document.querySelectorAll('.m-cart span').forEach(el=>el.textContent=saved.reduce((n,i)=>n+i.qty,0)||'')
    }catch{}
  }
  restore()
  window.addEventListener('pageshow',e=>{if(e.persisted){restore();if(document.querySelector('#cartOverlay.open'))renderCart()}})
  if(document.querySelector('#cartOverlay.open'))renderCart()
})()
