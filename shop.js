import '@fontsource/manrope/latin-600.css'
import '@fontsource/manrope/cyrillic-600.css'
import '@fontsource/manrope/latin-800.css'
import './style.css'
import './boutique.css'
import {products,selection,brands,services,url,guidance} from './data.mjs'
import {cards,product} from './templates.mjs'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const params=new URLSearchParams(location.search)
const route=location.pathname
const one=(items,key)=>items.find(p=>p.slug===key)
const store=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
const load=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
const money=n=>n.toLocaleString('ru-RU')+' ₽'
const num=n=>n+' '+(n%10===1&&n!==11?'модель':n%10>=2&&n%10<=4&&(n<10||n>20)?'модели':'моделей')
function menu(open){
 document.body.classList.toggle('menu',open)
 $('#menu').setAttribute('aria-expanded',open)
}
$('#menu').onclick=()=>menu(!document.body.classList.contains('menu'))
window.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
all('nav a,.tools a').forEach(a=>{if(a.pathname===route)a.setAttribute('aria-current','page')})
let saved=new Set((Array.isArray(load('outlet-saved'))?load('outlet-saved'):[]).filter(i=>products[i]))
function hearts(){
 const badge=$('sup');badge.hidden=!saved.size;badge.textContent=saved.size
 all('[data-fav]').forEach(btn=>{
  const id=Number(btn.dataset.fav),active=saved.has(id)
  btn.setAttribute('aria-pressed',active)
  btn.setAttribute('aria-label',(active?'Удалить из избранного · ':'В избранное · ')+products[id].name)
 })
}
function favorites(){
 if($('#favorites'))$('#favorites').innerHTML=saved.size?'<div class="grid">'+cards([...saved].map(i=>products[i]))+'</div>':'<p>Нажмите на сердце рядом с моделью, чтобы сохранить её на этом устройстве.</p><a class="outline" href="/catalog/">Посмотреть коллекцию</a>'
 hearts()
}
document.addEventListener('click',e=>{
 const hit=e.target.closest('[data-fav]')
 if(!hit)return
 const id=Number(hit.dataset.fav)
 if(saved.has(id))saved.delete(id);else saved.add(id)
 store('outlet-saved',[...saved]);favorites()
})
window.addEventListener('pageshow',()=>{
 const ids=load('outlet-saved')
 if(Array.isArray(ids))saved=new Set(ids.filter(i=>products[i]))
 favorites()
})
function setupGallery(p){
 const photo=$('.gallery img'),views=all('.views button')
 views.forEach((v,i)=>v.onclick=()=>{
  photo.src=i?p.dial:p.image
  photo.alt=(i?'Циферблат ':'')+p.brand+' '+p.name
  photo.classList.toggle('detailDial',!!i)
  views.forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
 })
 hearts()
}
const active=one(products,route.split('/').filter(Boolean).at(-1))
if(active&&$('.gallery'))setupGallery(active)
function initCatalog(){
 const house=$('#house'),family=$('#family'),variant=$('#variant'),sort=$('#sort')
 const filters=all('#filter button')
 let filter=Number(params.get('type'))||0,limit=Math.max(9,Math.min(products.length,Number(params.get('limit'))||9))
 if(!filters[filter])filter=0
 function fill(select,items,value){
  select.length=1
  for(const [key,text] of items)select.add(new Option(text,key))
  select.value=items.some(([k])=>k===value)?value:''
 }
 function families(value){
  const set=new Set(products.filter(p=>!house.value||p.brand===house.value).map(p=>p.family))
  fill(family,[...set].sort().map(v=>[v,v]),value)
 }
 function options(value){
  const items=products.filter(p=>(!house.value||p.brand===house.value)&&(!family.value||p.family===family.value))
  fill(variant,items.map(p=>[p.slug,p.name+' · '+p.ref]),value)
 }
 function render(){
  const list=selection.filter(p=>(!house.value||house.value===p.brand)&&(!family.value||family.value===p.family)&&(!variant.value||variant.value===p.slug)&&(!filter||(filter===3?/золот/i.test(p.material):p.type===filter-1)))
  const order=sort.value
  if(order!=='base')list.sort((a,b)=>order==='size'?a.size-b.size:order==='low'?a.cost-b.cost:b.cost-a.cost)
  filters.forEach((b,i)=>{b.classList.toggle('active',filter===i);b.setAttribute('aria-pressed',filter===i)})
  $('#cards').innerHTML=cards(list.slice(0,limit))
  if(!list.length)$('#cards').innerHTML='<p class="empty">С этими параметрами моделей нет. Выберите другую категорию или сбросьте фильтры.</p>'
  $('#amount').textContent=num(list.length)
  $('#more').hidden=list.length<=limit
  $('#more').textContent='Показать ещё '+Math.min(9,Math.max(0,list.length-limit))
  hearts()
 }
 function refresh(more=false){
  if(!more)limit=9
  const q=new URLSearchParams()
  for(const [key,v] of Object.entries({brand:house.value,family:family.value,model:variant.value,type:filter,sort:sort.value==='base'?'':sort.value,limit:limit>9?limit:0}))if(v)q.set(key,v)
  history.replaceState(null,'',route+(q.toString()?'?'+q:'')+location.hash)
  render()
 }
 fill(house,brands.map(b=>[b,b]),params.get('brand'));families(params.get('family'));options(params.get('model'))
 if(['low','size','high'].includes(params.get('sort')))sort.value=params.get('sort')
 house.onchange=()=>{families();options();filter=0;refresh()}
 family.onchange=()=>{options();filter=0;refresh()}
 variant.onchange=()=>{filter=0;refresh()}
 sort.onchange=()=>refresh()
 filters.forEach((btn,i)=>btn.onclick=()=>{filter=i;refresh()})
 $('#reset').onclick=()=>{filter=0;house.value='';families();options();sort.value='base';refresh()}
 $('#more').onclick=()=>{limit+=9;refresh(true)}
 render()
}
if($('#collection'))initCatalog()
favorites()
const aliases={'Audemars Piguet':'ap ап одемар пиге аудемар пигет','Patek Philippe':'патек филипп филип патэк','Vacheron Constantin':'вашерон константин вашерон константен vc',Omega:'омега',Rolex:'ролекс'}
const words={ap:'audemars',ап:'audemars',pp:'patek',пп:'patek',vc:'vacheron',вк:'vacheron',оверсиз:'overseas',наутилус:'nautilus',акванавт:'aquanaut',калатрава:'calatrava',дайтона:'daytona',субмаринер:'submariner',саммаринер:'submariner',эксплорер:'explorer',спидмастер:'speedmaster',симастер:'seamaster',роял:'royal',оук:'oak',офшор:'offshore',дейтджаст:'datejust',сталь:'steel',золото:'золот',синие:'син',черные:'черн',зеленые:'зелен'}
const normalize=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]/gi,'')
function initSearch(){
 const input=$('#query')
 input.value=params.get('q')||''
 function find(){
  const tokens=input.value.toLowerCase().trim().split(/\s+/).map(w=>normalize(Object.hasOwn(words,w)?words[w]:w)).filter(Boolean)
  const match=s=>tokens.every(q=>normalize(s).includes(q))
  const list=selection.filter(p=>match([p.brand,aliases[p.brand],p.name,p.ref,p.material,p.size+' мм',p.cal,p.text,/стал|steel/i.test(p.material)?'сталь steel':''].join(' ')))
  const jobs=services.map(([title,text],i)=>({title,text,i})).filter(j=>tokens.length&&match(j.title+' '+j.text+' ремонт мастерская'))
  $('#results').innerHTML=(jobs.length?'<h3>Услуги</h3>'+jobs.map(j=>'<a class="result" href="/workshop/?job='+j.i+'#rates">'+j.title+'</a>').join(''):'')+(list.length?'<h3>'+num(list.length)+'</h3><div class="grid">'+cards(list)+'</div>':'')+(!list.length&&!jobs.length?'<p>Совпадений нет. Попробуйте название бренда, референс или услугу.</p><a class="outline" href="/catalog/">Весь каталог</a>':'')
  hearts()
 }
 input.oninput=()=>{history.replaceState(null,'',route+'?q='+encodeURIComponent(input.value));find()}
 find();input.focus({preventScroll:true})
}
if($('#query'))initSearch()
function setupWorkshop(){
 const issues=all('#symptoms button')
 issues.forEach((btn,i)=>btn.onclick=()=>{
  issues.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  const [title,text,,job]=guidance[i]
  $('#diagnosis').innerHTML='<small>Рекомендация мастера</small><h3>'+services[job][0]+'</h3><p>'+text+'</p><a class="outline solid" href="/appointment/?jobs='+job+'">Выбрать время</a><a href="/journal/'+(i+1)+'/" class="subLink">Читать подробнее</a>'
 })
 issues[0].click()
 const selected=new Set()
 const rows=all('#list details')
 const reset=$('#quote button')
 function update(){
  const price=[...selected].reduce((sum,i)=>sum+Number(services[i][2].replace(/\D/g,'')),0)
  $('#quote h3').textContent=(price?'от ':'')+money(price)
  reset.hidden=!price
  $('#quote a').href='/appointment/'+(price?'?jobs='+[...selected].join(','):'')
  rows.forEach((row,i)=>{
   const button=row.querySelector('button')
   button.textContent=selected.has(i)?'Убрать из сметы':'Добавить в смету'
   button.setAttribute('aria-pressed',selected.has(i))
   row.classList.toggle('chosen',selected.has(i))
  })
 }
 rows.forEach((row,i)=>{
  const btn=document.createElement('button');btn.className='outline'
  btn.onclick=()=>{if(selected.has(i))selected.delete(i);else selected.add(i);update()}
  row.append(btn)
 })
 if(/^\d+$/.test(params.get('job'))&&rows[Number(params.get('job'))])rows[Number(params.get('job'))].open=true
 reset.onclick=()=>{selected.clear();update()}
 update()
}
if($('#service'))setupWorkshop()
const dialog=$('dialog'),content=$('#content')
function show(html){content.innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function calibre(){
 show(`<div class="product"><div><img class="reference" alt="Фотография механизма Rolex 3230" src="/3230.jpg"><p class="fine">Фото Rolex · <a href="https://calibercorner.com/rolex-caliber-3230/" target="_blank" rel="noopener">Caliber Corner</a></p></div><div><small>Rolex / Submariner</small><h3>Калибр 3230</h3><p>На снимке настоящего калибра полукруглый ротор закрывает часть мостов. Под поперечным мостом вверху видны золотистый обод баланса и синяя спираль.</p><dl><dt>Тип</dt><dd>Автоподзавод</dd><dt>Частота</dt><dd>28 800 пк/ч</dd><dt>Камни</dt><dd>31</dd><dt>Спуск</dt><dd>Chronergy</dd><dt>Запас хода</dt><dd>Около 70 часов</dd></dl><p class="fine">В анимации мосты, колёсная система и посадочные места показаны упрощённо.</p><button class="outline" id="backSpec">Характеристики часов</button></div></div>`,'calibre')
 $('#backSpec').onclick=()=>location.assign(url(products[0]))
}
if($('#story')){
 $('#spec').onclick=()=>{
  if($('#spec').dataset.mode==='calibre')return calibre()
  show(product(products[0]));setupGallery(products[0])
 }
 import('./main.js').catch(()=>{
  $('#stage').innerHTML='<img class="still" src="/collection/m124060-0001.png" alt="Rolex Submariner">'
  $('#story').style.height='100dvh';$('#prompt').textContent='Листайте к коллекции'
  $('#zoom').hidden=true
 })
}
if($('#reservation'))import('./booking.js')
if($('#contact')){
 const form=$('#contact')
 const model=one(products,params.get('watch'))
 if(model)form.elements.question.value='Меня интересует '+model.brand+' '+model.name+' ('+model.ref+'). '
 form.onsubmit=e=>{
  e.preventDefault()
  const msg=form.elements.question.value.trim()
  const output=form.querySelector('output')
  if(!msg){output.textContent='Напишите вопрос.';return}
  output.textContent=form.elements.topic.value+'\n'+msg+'\n\nЧерновик готов. Сообщение не отправлено.'
  const copy=document.createElement('button')
  copy.type='button';copy.className='outline';copy.textContent='Скопировать'
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(form.elements.topic.value+'\n'+msg);copy.textContent='Скопировано'}catch{form.elements.question.select();copy.textContent='Выделено для копирования'}}
  output.append(copy)
 }
}
