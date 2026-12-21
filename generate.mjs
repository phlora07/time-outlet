import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {products,url,guidance} from './data.mjs'
import * as view from './templates.mjs'
const html=readFileSync('dist/index.html','utf8')
const head=html.slice(0,html.indexOf('<div id="story">'))
const tail=html.slice(html.indexOf('<footer>'))
function create(path,title,body,image){
 const prefix=head.replace('<body id="top">','<body id="top" class="inner">').replace(/<title>.*?<\/title>/,'<title>'+title+' · time outlet</title>').replace('time outlet — Бутик часов и мастерская',title+' · time outlet').replace('/preview.png',image||'/preview.png')
 mkdirSync('dist'+path,{recursive:true})
 writeFileSync('dist'+path+'index.html',prefix+'<div id="page">'+body+'</div>'+tail)
}
writeFileSync('dist/index.html',html.replace('<div id="homeContent"></div>',view.catalog(true)+view.workshop(true)+view.questions))
for(const item of products)create(url(item),item.brand+' '+item.name+' · '+item.ref,view.watchPage(item),item.image)
create('/catalog/','Каталог',view.catalog())
create('/workshop/','Мастерская',view.workshop())
create('/search/','Поиск',view.lookup)
create('/favorites/','Избранное',view.savedPage)
create('/questions/','Вопросы',view.questions)
create('/contacts/','Контакты',view.contacts)
create('/appointment/','Запись к мастеру',view.booking)
create('/journal/','Журнал',view.journal)
guidance.forEach(([title],i)=>create('/journal/'+(i+1)+'/',title,view.article(i)))
