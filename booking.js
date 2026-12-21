import {products,services} from './data.mjs'
const $=s=>document.querySelector(s),host=$('#reservation')
const key='timeoutlet-demo-visit-01'
const params=new URLSearchParams(location.search)
const hours=['10:00','11:30','13:00','14:30','16:00','17:30']
const dayName=date=>new Intl.DateTimeFormat('ru-RU',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(date))
function calendar(){
 const london=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
 const start=new Date(london+'T12:00:00Z')
 const days=[]
 for(let i=1;i<=21;i++){
  const d=new Date(start.getTime()+i*86400000)
  if(d.getUTCDay()!==1)days.push(d.toISOString().slice(0,10))
 }
 return days
}
const days=calendar()
const model=id=>products.find(p=>p.slug===id)
const title=p=>p.brand+' '+p.name+' · '+p.ref
const valid=ids=>[...new Set(ids.filter(i=>Number.isInteger(i)&&services[i]))]
const requested=valid((params.get('jobs')||'').split(',').filter(Boolean).map(Number))
const defaults=()=>({watch:model(params.get('watch'))?.slug||'',jobs:requested.length?[...requested]:[0],day:days[0],time:''})
let state=defaults(),previous=null
try{
 const data=JSON.parse(localStorage.getItem(key))
 if(data&&/^\d{4}-\d{2}-\d{2}$/.test(data.day)&&hours.includes(data.time)&&Array.isArray(data.jobs)&&valid(data.jobs).length){
  previous={watch:model(data.watch)?.slug||'',jobs:valid(data.jobs),day:data.day,time:data.time}
 }
}catch{}
const note='<p class="fine">Демонстрация записи. Время указано для Лондона. Слот не бронируется, информация не передаётся в магазин.</p>'
function amount(){
 const sum=state.jobs.reduce((v,i)=>v+Number(services[i][2].replace(/\D/g,'')),0)
 return (sum?'от ':'')+sum.toLocaleString('ru-RU')+' ₽'
}
function preview(){
 return '<small>Ваш визит</small><h3>'+dayName(state.day)+(state.time?' · '+state.time:'')+'</h3><p>'+(model(state.watch)?title(model(state.watch)):'Модель уточним при встрече')+'</p><ul>'+state.jobs.map(i=>'<li>'+services[i][0]+'</li>').join('')+'</ul><strong>'+amount()+'</strong><p class="fine">Стоимость работ без запчастей. Первичный приём занимает около 30 минут.</p>'
}
function change(){
 state={...previous,jobs:[...previous.jobs]}
 if(!days.includes(state.day)){state.day=days[0];state.time=''}
 editor()
}
function cancel(){
 host.innerHTML='<div class="receipt"><h3>Отменить демо-запись?</h3><p>'+dayName(previous.day)+' · '+previous.time+'</p><div class="calls"><button id="keep" class="outline">Оставить</button><button id="erase" class="outline solid">Отменить запись</button></div></div>'
 $('#keep').onclick=()=>receipt(true)
 $('#erase').onclick=()=>{
  try{localStorage.removeItem(key)}catch{}
  previous=null;state=defaults()
  host.innerHTML='<div class="receipt"><h3>Запись отменена</h3><button class="outline" id="restart">Выбрать другой день</button></div>'
  $('#restart').onclick=editor
 }
}
function receipt(stored){
 state={...previous,jobs:[...previous.jobs]}
 host.innerHTML='<div class="receipt"><h3>Демо-запись '+(stored?'сохранена в браузере':'создана на этой странице')+'</h3>'+preview()+note+'<div class="calls"><button class="outline solid" id="edit">Перенести или изменить</button><button class="outline" id="cancel">Отменить запись</button></div></div>'
 $('#edit').onclick=change;$('#cancel').onclick=cancel
}
function review(){
 host.innerHTML='<div class="receipt"><h3>Проверьте детали</h3>'+preview()+note+(previous?'<p>Новые данные заменят текущую демо-запись.</p>':'')+'<div class="calls"><button id="edit" class="outline">Изменить</button><button id="save" class="outline solid">Подтвердить демо-запись</button></div></div>'
 $('#edit').onclick=editor
 $('#save').onclick=()=>{
  if(!calendar().includes(state.day)){location.reload();return}
  previous={...state,jobs:[...state.jobs]}
  let ok=false
  try{localStorage.setItem(key,JSON.stringify(previous));ok=true}catch{}
  receipt(ok)
 }
}
function editor(){
 host.innerHTML=`<div class="booking"><form id="visit">
 <label>Часы<select id="piece"><option value="">Другая модель или не знаю</option>${products.map(p=>'<option value="'+p.slug+'">'+title(p)+'</option>').join('')}</select></label>
 <fieldset><legend>Услуги</legend>${services.map(([job,,cost],i)=>`<label class="job"><input type="checkbox" value="${i}" ${state.jobs.includes(i)?'checked':''}>${job}<span>от ${cost} ₽</span></label>`).join('')}</fieldset>
 <label>Дата визита<select id="date">${days.map(d=>'<option value="'+d+'">'+dayName(d)+'</option>').join('')}</select></label>
 <fieldset><legend>Время · Лондон</legend><div class="slots">${hours.map(t=>`<button type="button" class="slot" aria-pressed="${state.time===t}">${t}</button>`).join('')}</div></fieldset>
 </form><aside><div id="recap" aria-live="polite"></div>${note}<p id="validation" role="alert"></p><button class="solid outline" type="submit" form="visit">Продолжить</button>${previous?'<button id="prior" class="outline">Текущая запись</button>':''}</aside></div>`
 const render=()=>{$('#recap').innerHTML=preview();$('#validation').textContent=''}
 $('#piece').value=state.watch
 $('#date').value=state.day
 $('#piece').onchange=e=>{state.watch=e.target.value;render()}
 const slots=[...host.querySelectorAll('.slot')]
 $('#date').onchange=e=>{state.day=e.target.value;state.time='';slots.forEach(b=>b.setAttribute('aria-pressed','false'));render()}
 slots.forEach(b=>b.onclick=()=>{state.time=b.textContent;slots.forEach(el=>el.setAttribute('aria-pressed',el===b));render()})
 host.querySelectorAll('.job input').forEach(box=>box.onchange=()=>{
  state.jobs=[...host.querySelectorAll('.job input:checked')].map(b=>Number(b.value))
  render()
 })
 $('#visit').onsubmit=e=>{
  e.preventDefault()
  if(!state.jobs.length||!state.time){$('#validation').textContent=!state.jobs.length?'Выберите хотя бы одну услугу.':'Выберите время визита.';return}
  review();window.scrollTo(0,0)
 }
 if(previous)$('#prior').onclick=()=>receipt(true)
 render()
}
if(previous&&!params.has('jobs')&&!params.has('watch'))receipt(true)
else editor()
