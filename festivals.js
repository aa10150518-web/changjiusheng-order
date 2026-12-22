(()=>{
const {events,names,rows}=window.CJSFestivalData
const today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10)
const dateLabel=d=>d.replaceAll('-','/')
const diff=(d,t)=>(Date.parse(d)-Date.parse(t))/86400000
function status(d,t){
const n=diff(d,t)
return n<0?'已過':n===0?'今天':n===1?'明天':'還有 '+n+' 天'
}
const quick=document.getElementById('festival-preview'),list=document.querySelector('#year-events'),year=document.querySelector('#cal-year'),cat=document.querySelector('#cal-type')
const links=i=>events[i][4].split(' ').map(k=>'<a href="'+k+'.html">'+names[k]+'</a>').join('')
let last='',manual=false
function show(t){
last=t
if(quick){
const next=rows.filter(([d])=>d>=t).slice(0,4)
quick.innerHTML=next.map(([d,i,l],n)=>`<div class="soon-row"><div><a class="soon-name" href="festivals.html#day-${d}-${i}">${events[i][1]} ›</a><div class="works">${links(i)}</div></div><div class="when"><strong>${status(d,t)}</strong><time datetime="${d}">${dateLabel(d)}</time>農曆 ${l}</div></div>`).join('')||'新年度日期待更新，請依廟方公告為準。'
return
}
if(!list)return
if(!manual)year.value=(rows.find(([d])=>d>=t)?.[0]||t).slice(0,4)
const subset=rows.filter(([d,i])=>d.startsWith(year.value||'none')&&(!cat.value||events[i][2]===cat.value))
const next=rows.find(([d,i])=>d>=t&&(!cat.value||events[i][2]===cat.value))
const soon=document.querySelector('#next-date')
soon.innerHTML=next?`<a href="#day-${next[0]}-${next[1]}">最近一場　${dateLabel(next[0])}　${events[next[1]][1]}　${status(next[0],t)} ↓</a>`:'新年度日期待更新'
const upcoming=subset.filter(([d])=>d>=t), past=subset.filter(([d])=>d<t)
list.innerHTML=[...upcoming,...past].map(([d,i,l],idx)=>{
const [,name,group,note]=events[i]
return (idx===upcoming.length?'<h2>本年度已過節日</h2>':'')+`<article id="day-${d}-${i}" class="${d<t?'past':d===t?'today':''}"><div class="stamp"><time datetime="${d}">${d.slice(5).replace('-',' / ')}</time><span>農曆 ${l}</span><b>${status(d,t)}</b></div><div><small>${group}</small><h2>${name}</h2><p>${note}</p><div class="works">${links(i)}</div></div></article>`
}).join('')||'<p>本年度資料待更新，請選擇其他年份。</p>'
}
function jump(){
const id=location.hash.slice(1)
if(!rows.some(([d,i])=>id==='day-'+d+'-'+i))return
manual=true;year.value=id.slice(4,8);cat.value='';show(today())
document.getElementById(id)?.scrollIntoView({block:'center'})
}
if(list){
year.innerHTML=[...new Set(rows.map(r=>r[0].slice(0,4)))].map(y=>'<option>'+y+'</option>').join('')
for(const input of [year,cat])input.onchange=()=>{manual=true;if(location.hash)history.replaceState(null,'',location.pathname+location.search);show(today())}
addEventListener('hashchange',jump)
document.querySelector('#next-date').onclick=e=>{if(e.target.hash===location.hash)jump()}
}
show(today());if(list)jump()
function tick(){if(today()!==last)show(today())}
function schedule(){tick();setTimeout(schedule,86400000-(Date.now()+28800000)%86400000+100)}
schedule();addEventListener('pageshow',tick);document.addEventListener('visibilitychange',tick)
})()
