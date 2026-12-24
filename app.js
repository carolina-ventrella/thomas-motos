const $=q=>document.querySelector(q)
const featured=['2936489','4613524','5521411'].map(id=>stock.find(s=>s.id===id))
const names=['GSX-8R','GSX-S <small>1000GT</small>','V-Strom <small>650</small>']
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const videos=['hero','red','gold'].map(name=>{
 const scene=document.createElement('div')
 scene.className='scene'
 scene.innerHTML='<video muted playsinline preload="auto" aria-hidden="true" poster="assets/'+name+'.webp" src="assets/'+name+'.mp4"></video>'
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
 if(v.seeking||!v.duration)return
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
 position+=reduced.matches?target-position:(target-position)*.21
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
$('header').onclick=e=>{
 stop()
 const open=e.target.closest('#menu')&&!$('nav').classList.contains('open')
 $('nav').classList.toggle('open',!!open)
 $('#menu').setAttribute('aria-expanded',!!open)
}
const ordered=[...featured,...stock.filter(x=>!featured.includes(x))]
for(const b of [...new Set(stock.map(s=>s.brand))].sort())$('#brand').add(new Option(b,b))
let limit=9
const price=s=>Number(s.price.replace(/\D/g,''))
const clean=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'')
function list(){
 const items=ordered.filter(s=>(!$('#brand').value||s.brand===$('#brand').value)&&clean(s.brand+s.model).includes(clean($('#search').value)))
 if($('#sort').value)items.sort((a,b)=>(price(a)-price(b))*Number($('#sort').value))
 $('#grid').replaceChildren()
 $('#count').textContent=items.length?items.length+' veículo'+(items.length>1?'s':''):'Nenhum veículo encontrado. Tente outro modelo ou marca.'
 for(const s of items.slice(0,limit)){
 const el=document.createElement('button')
 el.className='card'
 el.innerHTML='<img loading="lazy" alt="" src="assets/'+s.id+'.jpg"><small>'+s.brand+'</small><strong>'+s.model+'</strong><span>'+[s.spec[3],s.spec[4],s.spec[2].includes('N/I')?'Km sob consulta':s.spec[2]].join(' · ')+'</span><b>'+s.price+' ↗</b>'
 el.onclick=()=>details(s)
 $('#grid').append(el)
 }
 $('#more').hidden=limit>=items.length
}
$('.filters').oninput=()=>{limit=9;list()}
$('#more').onclick=()=>{limit+=9;list()}
list()
const modal=$('dialog')
$('.close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
function details(s){
 stop()
 const photos=[s.id+'.jpg',...s.photos]
 let index=0
 $('#details').innerHTML='<div class="gallery"><img alt="'+s.model+'" src="assets/'+photos[0]+'"><button class="circle" aria-label="Foto anterior">‹</button><button class="circle" aria-label="Próxima foto">›</button></div><article><div class="tag">'+s.brand+'</div><h3>'+s.model+'</h3><p>'+[s.spec[3],s.spec[4],s.spec[2].includes('N/I')?'Km sob consulta':s.spec[2]].join(' · ')+'<br>'+s.spec.slice(0,2).join(' · ')+'</p><div class="price">'+s.price+'</div><a class="cta" target="_blank" rel="noopener" href="https://wa.me/5514996891134?text='+encodeURIComponent('Olá, tenho interesse na '+s.brand+' '+s.model+'. Ainda está disponível? '+s.url)+'">Falar no WhatsApp <svg><use href="#wa"/></svg></a><a class="original" target="_blank" rel="noopener" href="'+s.url+'">Ver anúncio original ↗</a></article>'
 document.querySelectorAll('.gallery button').forEach((b,j)=>{b.hidden=photos.length<2;b.onclick=()=>{index=(index+(j?1:-1)+photos.length)%photos.length;$('.gallery img').src='assets/'+photos[index]}})
 modal.showModal()
}
for(const [town,address] of [['Botucatu','Rua Curuzu, 1666 – Centro'],['Botucatu','Av. Dep. Dante Delmanto, 1561 – Vila Paulista'],['Bauru','Av. Nações Unidas, 1488 – Vila Antônio']]){
 $('#addresses').innerHTML+='<a href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address+', '+town+' SP')+'" target="_blank" rel="noopener"><b>'+town+' ↗</b><p>'+address+'</p></a>'
}

