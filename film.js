(()=>{
const names=['GSX-8R','GSX-S <small>1000GT</small>','V-Strom <small>650</small>']
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const videos=['hero','red','gold'].map(name=>{
 const scene=document.createElement('div')
 scene.className='scene'
 scene.innerHTML='<video muted playsinline preload="none" aria-hidden="true" poster="assets/'+name+'.webp" data-src="assets/'+name+'.mp4"></video>'
 $('#scenes').append(scene)
 const video=scene.firstChild
 video.onloadedmetadata=()=>render(position)
 video.onseeked=()=>seek(video)
 return video
})
let active=-1,position=0,playback=0,frame=0
const clamp=n=>Math.max(0,Math.min(1,n))
const step=()=>($('#inicio').offsetHeight-$('.stage').offsetHeight)/2.55
function seek(v){
 if(v.seeking||!v.duration||v.targetTime==null)return
 const time=v.targetTime*(v.duration-.035)
 if(Math.abs(v.currentTime-time)>.016)v.currentTime=time
}
function render(p){
 const idx=Math.min(2,Math.floor(p)),f=p-idx
 const blend=idx===2?0:clamp((f-.68)/.29)
 const cur=idx+Number(blend>.5)
 if(active!==cur){
 active=cur
 const s=featured[cur]
 $('#number').textContent='0'+(cur+1)
 $('#copy').innerHTML='<div class="tag">SUZUKI</div><h1 class="'+(cur?'long':'')+'">'+names[cur]+'</h1><div class="specs"><span><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>'+s.spec[3]+'</span><span><svg viewBox="0 0 24 24"><path d="M3 18a10 10 0 1 1 18 0H3zm9-4 5-6M5 13h1m1-5 1 1m4-4v1m6 7h1"/></svg>'+(s.spec[2].includes('N/I')?'Manual':s.spec[2])+'</span></div><div class="price">'+s.price+'</div><button class="cta">Ver detalhes <svg><use href="#arrow"/></svg></button>'
 $('#copy button').onclick=()=>details(s)
 }
 $('.line i').style.width=(1+idx+blend)*100/3+'%'
 $('#copy').style.opacity=1-1.15*Math.min(blend,1-blend)
 $('#copy').style.marginLeft=(reduced.matches?0:(blend>.5?1-blend:-blend)*7)+'vw'
 videos.forEach((v,i)=>{
 const opacity=i===idx?1-blend:i===idx+1?blend:0
 const scene=v.parentElement
 scene.style.opacity=opacity
 if(!opacity)return
 const t=i===idx?clamp((f-.09)/(idx===2?.73:.85)):0
 v.targetTime=reduced.matches?0:t
 if(!v.src && !reduced.matches && p>0 && p<2.55 && scrollY<step()*2.55){
  v.src=v.dataset.src
  v.preload='auto'
 }
 seek(v)
 scene.style.transform=reduced.matches?'none':'scale('+(i===idx?1+.48*blend*blend:.82+.18*blend)+')'
 })
}
const links=[...document.querySelectorAll('nav a')]
function update(){
 let current=links.findLast(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.32)||links[0]
 if(current.hash==='#financiamento'&&location.hash==='#venda'&&innerWidth>700)current=links[2]
 links.forEach(a=>a.classList.toggle('current',a===current))
 $('header').classList.toggle('solid',scrollY>step()*2.5)
 const target=Math.min(2.55,Math.max(0,scrollY/step()))
 position+=reduced.matches||target===2.55?target-position:(target-position)*.21
 if(Math.abs(target-position)<.001)position=target
 render(position)
 frame=position===target?0:requestAnimationFrame(update)
}
addEventListener('scroll',()=>{if(!frame)update()},{passive:true})
addEventListener('resize',update)
update()
function stop(){
 cancelAnimationFrame(playback); playback=0
 $('#label').textContent='Ver filme';$('#play span').textContent='▶'
}
function go(n){
 stop()
 scrollTo({top:Math.round(step()*n),behavior:reduced.matches?'instant':'smooth'})
}
$('.next').onclick=()=>go((active+1)%3)
$('.back').onclick=()=>go((active+2)%3)
$('#scroll').onclick=()=>active===2?$('#estoque').scrollIntoView({behavior:'smooth'}):go(active+1)
$('#play').onclick=()=>{
 if(playback)return stop()
 $('#label').textContent='Pausar';$('#play span').textContent='Ⅱ'
 const start=performance.now(),from=position>2.05?0:position
 function tick(now){
 const n=from+(now-start)/5300
 if(n>2.54){stop();go(2);return}
 scrollTo(0,n*step())
 playback=requestAnimationFrame(tick)
 }
 playback=requestAnimationFrame(tick)
}
for(const e of ['wheel','touchstart','keydown'])addEventListener(e,()=>{if(playback)stop()},{passive:true})
stopFilm=stop
})()
