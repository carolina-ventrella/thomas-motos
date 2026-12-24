const $=q=>document.querySelector(q)
// Também aceita a primeira versão do catálogo, com fotos extras e sem selos.
for(const s of stock){
 const [fuel,gear,km,year,color]=s.spec
 s.badges??=[]
 s.features??=[]
 s.version??=''
 s.fields??={Ano:year,'Câmbio':gear,'Combustível':fuel,Km:km.replace(/ km$/i,''),Cor:color}
 s.photos??=[]
 const cover=s.id+'.jpg'
 if(!s.photos.includes(cover))s.photos.unshift(cover)
}
const featured=['2936489','4613524','5521411'].map(id=>stock.find(s=>s.id===id))
let stopFilm=()=>{}
const whatsapp='https://wa.me/5514996891134?text='
function interest(s){
 return whatsapp+encodeURIComponent('Olá! Tenho interesse no veículo '+s.brand+' '+s.model+' ('+s.spec[3]+', '+s.spec[4]+'). Ainda está disponível? '+s.url)
}
$('#evaluation').onsubmit=e=>{
 e.preventDefault()
 const data=new FormData(e.currentTarget)
 const message=['Olá! Gostaria de avaliar minha moto.',
  'Nome: '+data.get('nome').trim(), 'Modelo: '+data.get('modelo').trim(),
  'Ano: '+data.get('ano'), 'Quilometragem: '+data.get('km')+' km',
  'Estado de conservação: '+data.get('estado').trim()].join('\n')
 window.open(whatsapp+encodeURIComponent(message),'_blank','noopener,noreferrer')
}
$('header').onclick=e=>{
 stopFilm()
 const open=e.target.closest('#menu')&&!$('nav').classList.contains('open')
 $('nav').classList.toggle('open',!!open)
 $('#menu').setAttribute('aria-expanded',!!open)
}
const ordered=[...featured,...stock.filter(x=>!featured.includes(x))]
for(const b of [...new Set(stock.map(s=>s.brand))].sort())$('#brand').add(new Option(b,b))
let limit=9
const price=s=>s.price.includes('R$')?Number(s.price.replace(/\D/g,'')):null
const clean=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'')
function list(){
 const items=ordered.filter(s=>(!$('#brand').value||s.brand===$('#brand').value)&&clean(s.brand+s.model).includes(clean($('#search').value)))
 if($('#sort').value)items.sort((a,b)=>(price(a)===null)-(price(b)===null)||(price(a)-price(b))*Number($('#sort').value))
 $('#grid').replaceChildren()
 $('#count').textContent=items.length?items.length+' veículo'+(items.length>1?'s':''):'Nenhum veículo encontrado. Tente outro modelo ou marca.'
 for(const s of items.slice(0,limit)){
 const el=document.createElement('article')
 el.className='card'

 const mileage=s.badges.includes('Zero Km')?'Zero Km':s.spec[2].includes('N/I')?'Km sob consulta':s.spec[2]
 el.innerHTML='<img loading="lazy" decoding="async" alt="" src="assets/thumbs/'+s.id+'.webp"><small></small><strong></strong><span></span><b></b><button type="button" class="whats" aria-haspopup="dialog">VER MAIS <svg aria-hidden="true"><use href="#arrow"/></svg></button>'
 el.querySelector('img').alt=s.brand+' '+s.model
 el.querySelector('small').textContent=s.brand
 el.querySelector('strong').textContent=s.model
 el.querySelector('span').textContent=[s.spec[3],s.spec[4],mileage].join(' · ')
 el.querySelector('b').textContent=s.price
 el.querySelector('button').setAttribute('aria-label','Ver mais sobre '+s.brand+' '+s.model+' '+s.spec[3]+' '+s.spec[4])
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
 stopFilm()
 const panel=$('#details')
 const title=s.brand+' '+s.model
 const photos=s.photos
 const escapeHTML=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const fields=Object.entries(s.fields).map(([key,value])=>{
  if(key==='Km') value=s.badges.includes('Zero Km')?'Zero Km':value==='N/I'?'Sob consulta':value+' km'
  return '<div><dt>'+escapeHTML(key)+'</dt><dd>'+escapeHTML(value)+'</dd></div>'
 }).join('')
 panel.innerHTML=`
 <div class="photos">
  <div class="gallery">
   <img alt="">
   <output aria-live="polite"></output>
   <button class="circle" aria-label="Foto anterior">‹</button>
   <button class="circle" aria-label="Próxima foto">›</button>
  </div>
  <div class="strip" aria-label="Fotos do veículo"></div>
 </div>
 <article>
  <div class="tag">${escapeHTML(s.brand)}</div>
  <h3 id="vehicle-title">${escapeHTML(s.model)}</h3>
  <div class="version">${escapeHTML(s.version)} ${s.badges.map(b=>'<em>'+escapeHTML(b)+'</em>').join('')}</div>
  <div class="price">${escapeHTML(s.price)}</div>
  <dl>${fields}</dl>
  <a class="cta" target="_blank" rel="noopener" href="${escapeHTML(interest(s))}">Falar no WhatsApp <svg><use href="#wa"/></svg></a>
  <div class="actions"><a href="tel:+551438132186">Ligar (14) 3813-2186</a>
  <a href="https://thomasmotos.com.br/Financiamento" target="_blank" rel="noopener">Financiamento no site oficial ↗</a></div>
  ${s.features.length?'<h4>Características</h4><ul>'+s.features.map(f=>'<li>'+escapeHTML(f)+'</li>').join('')+'</ul>':''}
  ${s.about?'<h4>Sobre este veículo</h4><p>'+escapeHTML(s.about)+'</p>':''}
  <a class="original" target="_blank" rel="noopener" href="${escapeHTML(s.url)}">Ver anúncio original ↗</a>
 </article>`
 let index=0
 const strip=$('.strip'),image=$('.gallery img')
 const thumbnails=photos.map((path,i)=>{
  const btn=document.createElement('button')
  btn.setAttribute('aria-label','Ver foto '+(i+1))
  const thumb=new Image()
  thumb.alt=''
  thumb.loading='lazy'
  thumb.src='assets/'+path
  btn.append(thumb)
  btn.onclick=()=>show(i)
  strip.append(btn)
  return btn
 })
 function show(i){
  index=(i+photos.length)%photos.length
  image.alt=title+' — foto '+(index+1)
  image.src='assets/'+photos[index]
  $('.gallery output').textContent=(index+1)+' / '+photos.length
  thumbnails.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===index)))
  strip.scrollLeft=thumbnails[index].offsetLeft-(strip.clientWidth-thumbnails[index].offsetWidth)/2
 }
 document.querySelectorAll('.gallery button').forEach((b,j)=>{b.hidden=photos.length<2;b.onclick=()=>show(index+(j?1:-1))})
 modal.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault()
   show(index+(e.key==='ArrowLeft'?-1:1))
  }
 }
 let startX
 image.ontouchstart=e=>{startX=e.touches[0].clientX}
 image.ontouchend=e=>{
  const delta=e.changedTouches[0].clientX-startX
  if(Math.abs(delta)>45)show(index-Math.sign(delta))
 }
 modal.setAttribute('aria-labelledby','vehicle-title')
 modal.showModal()
 modal.scrollTop=0
 panel.scrollTop=0
 show(0)
}
