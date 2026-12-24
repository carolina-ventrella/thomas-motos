const $=q=>document.querySelector(q)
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
 el.innerHTML='<img loading="lazy" decoding="async" alt="'+s.brand+' '+s.model+'" src="assets/thumbs/'+s.id+'.webp"><small>'+s.brand+'</small><strong><button type="button">'+s.model+'</button></strong><span>'+[s.spec[3],s.spec[4],s.spec[2].includes('N/I')?'Km sob consulta':s.spec[2]].join(' · ')+'</span><b>'+s.price+' ↗</b><a class="whats" target="_blank" rel="noopener" aria-label="WhatsApp sobre '+s.brand+' '+s.model+'" href="'+interest(s)+'"><svg><use href="#wa"/></svg>WhatsApp</a>'
 el.onclick=e=>{if(!e.target.closest('a'))details(s)}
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
 const photos=[s.id+'.jpg',...s.photos]
 let index=0
 $('#details').innerHTML='<div class="gallery"><img alt="'+s.model+'" src="assets/'+photos[0]+'"><button class="circle" aria-label="Foto anterior">‹</button><button class="circle" aria-label="Próxima foto">›</button></div><article><div class="tag">'+s.brand+'</div><h3>'+s.model+'</h3><p>'+[s.spec[3],s.spec[4],s.spec[2].includes('N/I')?'Km sob consulta':s.spec[2]].join(' · ')+'<br>'+s.spec.slice(0,2).join(' · ')+'</p><div class="price">'+s.price+'</div><a class="cta" target="_blank" rel="noopener" href="'+interest(s)+'">Falar no WhatsApp <svg><use href="#wa"/></svg></a><a class="original" target="_blank" rel="noopener" href="'+s.url+'">Ver anúncio original ↗</a></article>'
 document.querySelectorAll('.gallery button').forEach((b,j)=>{b.hidden=photos.length<2;b.onclick=()=>{index=(index+(j?1:-1)+photos.length)%photos.length;$('.gallery img').src='assets/'+photos[index]}})
 modal.showModal()
}
