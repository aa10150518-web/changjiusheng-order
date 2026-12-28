;(()=>{
  const root=document.getElementById('work-share')
  const course=root.dataset.course
  const article=root.dataset.article
  const cert=root.dataset.cert
  const product=article||course||document.getElementById('cjs-contact').dataset.product
  const name=root.dataset.title||document.getElementById('cjs-contact').dataset.name
  const url=document.querySelector('link[rel=canonical]').href
  const title='昌久貹｜'+name
  const message=title+'\n'+url
  root.innerHTML='<button aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V2M7 7l5-5 5 5M6 10H3v11h18V10h-3"/></svg>分享作品</button><small>把這件作品分享給親友一起挑選</small>'
  const panel=document.createElement('dialog')
  panel.id='work-sheet'
  panel.setAttribute('aria-label','分享作品')
  panel.innerHTML='<div class="ws-title">分享作品<button aria-label="關閉">×</button></div><div class="ws-card"><img alt=""><div><strong></strong><small>昌久貹・作品訂製</small></div></div><div class="ws-row"><button data-method="line"><i>LINE</i>LINE</button><button data-method="facebook"><i>f</i>Facebook</button><button data-method="copy"><i><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H3V3h13v2"/></svg></i>複製連結</button><button data-method="native"><i>•••</i>更多</button></div><output aria-live="polite"></output><textarea readonly hidden aria-label="分享文字"></textarea><button class="ws-cancel">取消</button>'
  if(article){
    root.innerHTML=root.innerHTML.replaceAll('作品','文章').replace('把這件文章分享給親友一起挑選','把這篇文章和昌久貹官網連結分享給親友')
    panel.innerHTML=panel.innerHTML.replaceAll('分享作品','分享文章').replace('作品訂製','金紙小學堂')
    panel.setAttribute('aria-label','分享文章')
  }else if(course){
    root.innerHTML=root.innerHTML.replaceAll('作品','課程')
    panel.innerHTML=panel.innerHTML.replaceAll('作品','課程')
    panel.setAttribute('aria-label','分享課程')
  }
  if(cert){
    root.innerHTML=root.innerHTML.replace('分享作品','分享報考資訊').replace('把這件作品分享給親友一起挑選','傳到 LINE，給想報考的人看')
    panel.innerHTML=panel.innerHTML.replaceAll('分享作品','分享報考資訊').replace('作品訂製','國際認證')
    panel.setAttribute('aria-label','分享報考資訊')
  }
  document.body.append(panel)
  const q=s=>panel.querySelector(s),status=q('output'),manual=q('textarea')
  q('strong').textContent=name
  manual.value=message
  function track(event,method){
    window.gtag?.('event',event,{method,content_type:article?"article":course?'course':cert?'certification':'product',item_id:product,item_name:name})
  }
  root.querySelector('button').onclick=()=>{
    q('img').src=article?document.querySelector(".lead img").src:course?document.querySelector('#hero img:not([hidden])').src:document.querySelector('#hero img')?.currentSrc||'/cjs-elegant-badge.png'
    status.textContent='分享'+title+'與官網連結'
    manual.hidden=true
    panel.showModal()
    track('share_open','menu')
  }
  const fallback=()=>{
    status.textContent='請長按下方文字，複製後分享'
    manual.hidden=false
    manual.focus()
    manual.select()
  }
  panel.onclick=async e=>{
    const button=e.target.closest('button')
    if(!button){
      if(e.target===panel&&e.clientY<panel.getBoundingClientRect().top)panel.close()
      return
    }
    const method=button.dataset.method
    if(!method){panel.close();return}
    track('share_click',method)
    manual.hidden=true
    try{
      if(method==='native'){
        if(!navigator.share)return fallback()
        await navigator.share({title,text:title,url})
        status.textContent='已交給裝置分享'
      }else if(method==='copy'){
        await navigator.clipboard.writeText(message)
        status.textContent='已複製'+title+'與連結'
      }else{
        const target=method==='line'?'https://line.me/R/share?text='+encodeURIComponent(message):'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)
        window.open(target,'_blank','noopener,noreferrer')
        status.textContent='請在分享視窗選擇對象，或複製連結'
      }
      track('share',method)
    }catch(err){
      if(err.name==='AbortError')status.textContent='已取消分享'
      else fallback()
    }
  }
})()
