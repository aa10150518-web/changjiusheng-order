/* Photos: try again when one fails to load. */
(()=>{
  const waits=[1000,3000,8000],tries=new WeakMap()
  const local=u=>u&&u.startsWith(location.origin+'/images/')
  const tag=(u,n)=>u.split('?')[0]+'?retry='+n
  function again(img){
    if(!local(img.src))return
    const n=tries.get(img)||0
    if(n>=waits.length)return
    tries.set(img,n+1)
    const src=img.src.split('?')[0]
    setTimeout(()=>{
      if(img.src.split('?')[0]!==src)return
      img.loading='eager'
      const set=img.getAttribute('srcset')
      if(set)img.srcset=set.split(',').map(p=>{const q=p.trim().split(/\s+/);q[0]=tag(q[0],n+1);return q.join(' ')}).join(', ')
      img.src=tag(src,n+1)
    },waits[n])
  }
  document.addEventListener('error',e=>{if(e.target.tagName==='IMG')again(e.target)},true)
  const failed=i=>i.complete&&i.currentSrc&&!i.naturalWidth
  document.querySelectorAll('img').forEach(i=>{if(failed(i))again(i)})
  addEventListener('online',()=>document.querySelectorAll('img').forEach(i=>{if(failed(i)){tries.delete(i);again(i)}}))
})();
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
  const brand='<a class="m-brand" href="/"><img width="160" height="160" style="height:auto" src="/cjs-badge-160.png" alt="">昌久貹</a>'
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
;(()=>{
  const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
  const mobile=matchMedia('(max-width:760px)')
  const line=text=>'https://line.me/R/oaMessage/%40929rrwer/?'+encodeURIComponent(text)
  const inquire=name=>line('您好，我想詢問昌久貹的「'+name+'」。想了解訂製價格、製作時間及取貨方式，謝謝。')
  const work=q('#cjs-contact')?.dataset.name
  if(work)all('a[href="https://line.me/R/ti/p/@929rrwer"]').forEach(a=>a.href=inquire(work))
  if(!q('#tab-products'))return
  function node(tag,cls,text){
    const el=document.createElement(tag)
    el.className=cls
    if(text)el.textContent=text
    return el
  }
  function jump(parent,label,target){
    const btn=node('button','easy-jump',label)
    btn.type='button'
    btn.onclick=()=>scrollToTarget(target,12)
    parent.append(btn)
  }
  const courses=node('section','easy-box easy-courses')
  courses.innerHTML='<h2>想學什麼課程？</h2><div class="easy-grid"></div><details><summary>查看課程與場次選項</summary></details>'
  q('#cjs-mobile').after(courses)
  const grid=courses.querySelector('div'),list=courses.querySelector('details')
  jump(grid,'紙藝入門',q('#course-bouquet'))
  jump(grid,'進階課程',q('#course-haoshen'))
  grid.insertAdjacentHTML('beforeend','<a href="/#tab-cert">國際認證</a>')
  jump(grid,'行銷課程',q('#sec-marketing'))
  all('#tab-courses .card[id^="course-"]').forEach(card=>jump(list,card.querySelector('.card-title').textContent,card))
  const ask=node('a','easy-ask','LINE 詢問近期開課日期')
  ask.href=line('您好，我想了解近期開課的日期、上課地點和剩餘名額，謝謝。')
  ask.target='_blank';ask.rel='noopener'
  list.querySelector("summary").after(ask)
  const intro=q('.brand-intro-inner.home-only')
  if(intro){
    const btn=node('button','easy-story','展開品牌與服務介紹 ＋')
    btn.setAttribute('aria-expanded','false')
    btn.onclick=()=>{
      const on=intro.classList.toggle('easy-expanded')
      btn.setAttribute('aria-expanded',String(on))
      btn.textContent=on?'收合介紹 －':'展開品牌與服務介紹 ＋'
    }
    intro.before(btn)
    intro.classList.add('easy-intro')
  }
  const cats=q('#product-category-switch'),anchor=document.createComment('categories')
  cats.before(anchor)
  const products=node('div','easy-box easy-products')
  q('#product-monthly-offers').before(products)
  const positionCats=()=>mobile.matches?products.prepend(cats):anchor.after(cats)
  positionCats();mobile.addEventListener('change',positionCats)
  for(const type of ['blessing','memorial']){
    const links=node('div','easy-grid easy-'+type)
    products.append(links)
    const cards=all('#tab-products .product-'+type+' .mini-card[id],#tab-products .card.product-'+type+'[id]')
    for(const card of cards){
      const title=card.querySelector('.mini-title,.card-title')?.textContent.trim()
      if(!title)continue
      jump(links,title.split('｜')[0],card)
      const contact=card.querySelectorAll('a[href="https://line.me/R/ti/p/@929rrwer"]')
      contact.forEach(a=>a.href=inquire(title))
      if(!contact.length&&!card.querySelector('a[href*="line.me"]')){
        const link=node('a','easy-inquire','LINE 詢問')
        link.href=inquire(title);link.target='_blank';link.rel='noopener'
        link.onclick=e=>e.stopPropagation()
        card.append(link)
      }
    }
  }
  const labels={course:'課程',product:'作品',certification:'認證',competition:'競賽'}
  const notice=node('dialog','easy-dialog')
  notice.innerHTML='<h2>不同類別需分開下單</h2><p></p><button type="button">先結帳</button><button type="button">繼續瀏覽</button>'
  document.body.append(notice)
  notice.lastElementChild.onclick=()=>notice.close()
  notice.querySelector('button').onclick=()=>{
    notice.close()
    closeOverlay('pickerOverlay')
    openCart()
  }
  window.cjsCheckCart=name=>{
    const old=cartCategories()[0],next=orderCategoryForItem(name)
    if(!old||old===next)return true
    notice.querySelector('p').textContent='購物車已有'+labels[old]+'，這次選的'+labels[next]+'尚未加入。原有清單已保留。'
    notice.querySelector('button').textContent='先結帳'+labels[old]
    notice.showModal()
    return false
  }
  const form=q('#modalBody')
  const review=node('div','easy-review')
  form.querySelector('.submit-btn').before(review)
  const summary=q('#summaryItems')
  new MutationObserver(()=>{
    review.textContent='送出前確認'
    for(const item of cart)review.append(node('div','',item.name+' × '+item.qty))
    review.append(node('strong','','總計　'+q('#summaryTotal').textContent))
    if(cart.some(i=>!i.price)&&cart.some(i=>i.price))review.append(node('div','','以上金額未含洽詢項目'))
    form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'))
    form.querySelectorAll('.easy-error').forEach(el=>el.remove())
  }).observe(summary,{childList:true})
  for(const el of form.querySelectorAll('input,textarea,select')){
    const label=el.parentElement.querySelector('label')
    if(label&&el.id)label.htmlFor=el.id
    el.addEventListener('input',()=>{
      el.removeAttribute('aria-invalid')
      if(el.nextElementSibling?.classList.contains('easy-error'))el.nextElementSibling.remove()
    })
  }
  form.querySelector('.submit-btn').addEventListener('click',e=>{
    const required=['name','phone','line','email','delivery-method','city','district','address','team-members']
    for(const id of required){
      if((id==='city'||id==='district')&&(currentOrderType()!=='product'||!deliveryNeedsRegion(q('#f-delivery-method').value)))continue
      const el=q('#f-'+id)
      if(!el?.offsetWidth||el.disabled||el.readOnly)continue
      const invalid=id==='email'&&el.value.trim()&&!isValidEmail(el.value.trim())
      if(!invalid&&el.value.trim())continue
      e.stopImmediatePropagation();e.preventDefault()
      if(!el.hasAttribute('aria-invalid')){
        el.setAttribute('aria-invalid','true')
        const err=node('div','easy-error',invalid?'請確認 Email 格式':'請填寫或選擇此欄位')
        err.setAttribute('role','alert');el.after(err)
      }
      el.focus({preventScroll:true})
      el.scrollIntoView({block:'center'})
      break
    }
  },true)
})()
