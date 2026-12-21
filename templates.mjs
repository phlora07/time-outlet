import {products,brands,selection,url,services,faq,guidance,pretty} from './data.mjs'
import {art} from './drawings.mjs'
export const heart='<svg viewBox="0 0 24 24"><path d="M12 21 3.5 12C-2 5 7 0 12 6.7 17 0 26 5 20.5 12Z"/></svg>'
export const fav=p=>`<button class="heart" data-fav="${p.id}" aria-label="В избранное · ${p.name}" aria-pressed="false">${heart}</button>`
const label=p=>p.brand+' '+p.name
export const photoClass=p=>p.key?'foreign '+p.key.replace(/\d/g,''):''
export const cards=items=>items.map(p=>`<article class="card"><a class="item" href="${url(p)}">
 <div class="photo ${photoClass(p)}"><img src="${p.image}" loading="lazy" alt="${label(p)}"><img class="dialPic" src="${p.dial}" loading="lazy" alt=""></div>
 <em>${p.brand}</em><strong>${p.name}</strong><span class="material">${p.material} · ${pretty(p.size)} мм</span><span class="price">${p.price}</span>
 </a>${fav(p)}</article>`).join('')
const chapter=(eyebrow,h)=>`<small>${eyebrow}</small><h2>${h}</h2>`
const field=(id,name,first)=>`<label>${name}<select id="${id}"><option value="">${first}</option></select></label>`
export function catalog(home=false){
 return `<section class="block" id="collection"><div class="catalog-title">${chapter('Time outlet · 5 часовых домов','Коллекция часов')}</div>
 <div class="selector">${field('house','Бренд','Все бренды')}${field('family','Линейка','Все линейки')}${field('variant','Модель','Все модели')}<button id="reset">Сбросить</button></div>
 <div class="filters"><div id="filter"><button class="active">Все часы</button><button>Спортивные</button><button>Классические</button><button>Золото</button></div>
 <div class="order"><span id="amount" aria-live="polite"></span><select aria-label="Сортировка" id="sort"><option value="base">Рекомендованные</option><option value="low">Сначала дешевле</option><option value="high">Сначала дороже</option><option value="size">По диаметру</option></select></div></div>
 <div id="cards"></div><button id="more" class="outline">Показать ещё</button>
 ${home?'<div class="all"><a href="/catalog/">Весь каталог</a></div>':''}</section>`
}
const note='<p class="fine">Демонстрационная витрина. Цены указаны для примера.</p>'
export function product(p){
 const rows=[['Референс',p.ref],['Диаметр',pretty(p.size)+' мм'],['Корпус',p.material],['Калибр',p.cal],['Запас хода',p.hours+' ч'],['Водозащита',p.water+' м']]
 return `<div class="product"><div class="gallery"><div class="photo ${photoClass(p)}"><img src="${p.image}" alt="${label(p)}">${fav(p)}</div><div class="views"><button aria-pressed="true">Часы</button><button aria-pressed="false">Циферблат</button></div></div><div><small>${p.brand}</small><h3>${p.name}</h3><p>${p.text}</p><dl>${rows.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')}</dl><strong>${p.price}</strong>${note}<a class="outline solid" href="/appointment/?watch=${p.slug}">Записаться к мастеру</a>
 <a class="subLink" href="/contacts/?watch=${p.slug}">Задать вопрос</a></div></div>`
}
export function watchPage(p){
 const related=selection.filter(x=>x.brand===p.brand&&x.id!==p.id)
 return `<section class="block watchPage"><div class="crumb"><a href="/catalog/">Каталог</a> / <a href="/catalog/?brand=${encodeURIComponent(p.brand)}">${p.brand}</a> / ${p.ref}</div>${product(p)}<h3 class="related">Другие модели ${p.brand}</h3><div class="grid">${cards(related.slice(0,3))}</div></section>`
}
const accordion=rows=>rows.map(([title,text,cost])=>`<details><summary>${title}${cost?'<span>от '+cost+' ₽</span>':''}</summary><p>${text}</p></details>`).join('')
export function workshop(home=false){
 return `<section class="block" id="service">
 <div class="atelier"><div>${chapter('Time outlet · Сервис','Часовая мастерская')}<p>От регулировки браслета до полной разборки калибра. Выберите услугу или начните с диагностики.</p><div class="calls"><a class="outline" href="/appointment/">Запись к мастеру</a><a href="${home?'/workshop/':'#rates'}">${home?'О мастерской':'Работы и цены'}</a></div></div>${art(0)}</div>
 <div class="bench"><div>${chapter('С чего начать','Что случилось с часами?')}<div id="symptoms">${guidance.map((a,i)=>'<button data-issue="'+i+'" aria-pressed="'+(i===0)+'">'+['Отстают или спешат','Стекло запотело','Браслет не по размеру','Снизился запас хода'][i]+'</button>').join('')}</div></div><div id="diagnosis" aria-live="polite"></div></div>
 <div id="rates">${chapter('Мастерская · Прейскурант','Работы и цены')}<p>Добавьте услуги в смету, чтобы узнать ориентировочную стоимость и выбрать время визита.</p><div id="list">${accordion(services)}</div>
 <div id="quote"><div><small>Предварительная смета</small><h3>0 ₽</h3><p class="fine">Запчасти оплачиваются отдельно.</p></div><button hidden>Сбросить</button><a class="outline solid" href="/appointment/">Выбрать время</a></div></div></section>`
}
export const questions=`<section id="questions" class="block">${chapter('Перед визитом','Частые вопросы')}<div id="faq">${accordion(faq)}</div><a href="/contacts/" class="outline">Связаться с бутиком</a></section>`
export const journal=`<section class="block">${chapter('Практика','Журнал мастерской')}<div class="journal">${guidance.map(([title,text],i)=>`<a href="/journal/${i+1}/">${art(i+1)}<h3>${title}</h3><p>${text}</p></a>`).join('')}</div></section>`
export const article=i=>`<section class="block read"><a href="/journal/" class="crumb">Журнал мастерской</a><h2>${guidance[i][0]}</h2>${art(i+1)}<p>${guidance[i][1]}</p><h3>В мастерской</h3><p>${guidance[i][2]}</p><a class="outline solid" href="/appointment/?jobs=${guidance[i][3]}">${services[guidance[i][3]][0]} · Записаться</a></section>`
export const savedPage=`<section class="block">${chapter('Моя подборка','Избранное')}<div id="favorites"></div></section>`
export const lookup=`<section class="block">${chapter('Каталог и мастерская','Поиск')}<input id="query" type="search" placeholder="Бренд, модель, референс или услуга" aria-label="Поиск по сайту"><div id="results"></div></section>`
export const booking=`<section class="block">${chapter('Мастерская · Демо','Запись к мастеру')}<div id="reservation"></div></section>`
export const contacts=`<section class="block">${chapter('Time outlet','Контакты')}<div class="contactGrid"><div><h3>Бутик и мастерская</h3><p>Лондон · Mayfair<br>Вт — Вс, 10:00–19:00<br>Понедельник — выходной</p><p><a href="tel:+442079460187">+44 20 7946 0187</a><br><a href="mailto:concierge@time-outlet.example">concierge@time-outlet.example</a></p><p class="fine">Демонстрационные контакты вымышленного бутика. Телефон и почта не обслуживаются.</p><a class="outline" href="/appointment/">Запись в мастерскую</a></div>
 <form id="contact"><small>Демо · Сообщение</small><h3>Вопрос консультанту</h3><label>Тема<select name="topic"><option>Подбор часов</option><option>Обслуживание</option><option>Визит в бутик</option></select></label><label>Ваш вопрос<textarea required maxlength="800" rows="4" name="question" placeholder="Какую модель вы рассматриваете?"></textarea></label><p class="fine">Сообщение останется в браузере. Вводить личные данные не нужно.</p><button class="outline solid">Подготовить обращение</button><output aria-live="polite"></output></form></div></section>`
