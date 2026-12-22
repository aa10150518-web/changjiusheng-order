;(()=>{
 const root=document.querySelector('[data-course]')
 const params={item_id:root.dataset.course,item_name:root.dataset.title,item_category:'課程',item_brand:'昌久貹'}
 const track=(event,data)=>window.gtag?.('event',event,data)
 track('view_item',{items:[params]})
 document.querySelectorAll('a[href*="?enrol="]').forEach(a=>a.addEventListener('click',()=>track('course_enrol_click',params)))
 const images=[...document.querySelectorAll('#hero img')]
 let index=0
 document.querySelectorAll('#hero button').forEach((btn,i)=>btn.onclick=()=>{
   images[index].hidden=true
   index=(index+(i?1:-1)+images.length)%images.length
   images[index].hidden=false
   document.querySelector('#hero span').textContent=(index+1)+' / '+images.length
 })
 const inquiry=document.querySelector('.actions a')
 document.querySelector('.cjs-line').href=inquiry.href
})()
