(()=>{
'use strict'
const $=q=>document.querySelector(q),M=RW39,root=$('#view'),app=$('#app')
const modes={A:'LIFE',B:'PREMIUM',C:'HYBRID'},mode=Object.keys(modes).find(k=>k===location.hash.slice(1).toUpperCase())||document.documentElement.dataset.mode
const key='relexia68.lab.3.'+mode
app.className=mode
document.title='RELEXIA '+modes[mode]+' · Адлер'
const icons={
map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
hero:'M16.5 7.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0 M4 21a8 7 0 0 1 16 0',
home:'M3 10l9-7 9 7v11h-7v-7h-4v7H3z',
story:'M12 3l2.7 5.9 6.6.7-4.9 4.7 1.4 6.5-5.8-3.3-5.8 3.3 1.4-6.5-4.9-4.7 6.6-.7z',
phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2 M10 5h4m-3 14h2',
hotel:'M4 21V4h11v17m0-12h5v12M8 8h3m-3 4h3m-3 9v-5h3v5M2 21h20',
work:'M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2 M8 7V4h8v3M2 12q10 4 20 0M12 13v3',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
wear:'M3 6l6-3q3 6 6 0l6 3 2 5-4 2-2-3v11H7V10l-2 3-4-2z',
edit:'M4 6h4m4 0h8M4 18h8m4 0h4M4 12h11m4 0h1M8 4h4v4H8zM15 10h4v4h-4zM12 16h4v4h-4z',
zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10h6m-3-3v6',
bed:'M2 5v15m20 0v-7H2m0 4h20M6 9h3v4H6zm6 4V8h7q3 0 3 5',
shower:'M5 20V6q1-6 8-2l1 1M10 10l9-3q-5-7-9 3M13 14v1m4-2v1m3-2v1m-6 5v1m4-2v1',
food:'M6 3v8m-3-8v6q0 3 3 3t3-3V3m-3 9v9m12 0V3q-5 3-5 11h5',
walk:'M14 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M5 12l2-4 5-1 4 4 4 1m-8-5-2 7 5 2 2 6m-7-8-3 6-3 1'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
const logo='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#fff"/><path fill="#ff8851" d="M8 22a12 12 0 0 1 24 0Q20 16 8 22"/><path stroke="#007974" stroke-width="3" fill="none" stroke-linecap="round" d="M6 25q7-4 14 0t14 0M10 30q5-2 10 0t10 0"/></svg>'
let timer
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').className='show';timer=setTimeout(()=>$('#toast').className='',2650)}
const n=x=>Math.round(x).toLocaleString('ru-RU'),rc=x=>n(x)+' RC',sign=x=>(x>0?'+':'')+n(x),delta=x=>x?sign(x)+' RC':'',clamp=x=>Math.min(100,Math.max(0,x))
const files={town:'art/town.webp',room:'art/room.webp',ritsa:'../play/photos/front.webp',hall:'../play/photos/hall.webp',standard:'../play/photos/standard.webp',deluxe:'../play/photos/deluxe.webp',mansard:'../play/photos/mansard.webp',global:'../play/art/global.webp',lazur:'../play/art/lazur.webp',land:'../play/art/dev-growth.webp',coast:'../play/sochi.webp',spa:'../play/art/paraiso.webp',build:'../play/art/ost-overview.webp'}
const photo=k=>typeof k==='number'?'<span class="photo atlas '+(k>=12&&k!==13&&k!==14?'face':'')+'" style="--x:'+k%4*100/3+'%;--y:'+Math.floor(k/4)*100/3+'%"></span>':'<span class="photo" style="background-image:url('+files[k]+');background-position:'+({global:'25% 7%',spa:'90% 94%',lazur:'14% 12%',town:'50% 40%'}[k]||'center')+'"></span>'
const btn=(a,t,c='',extra='')=>'<button class="'+c+'" data-do="'+a+'" '+extra+'>'+t+'</button>'
const go=(id,label,c='')=>btn('go:'+id,label,c)
const card=(a,k,t,u='',c='tile')=>btn(a,photo(k)+'<span class="caption"><strong>'+t+'</strong>'+(u?'<small>'+u+'</small>':'')+'</span>',c)
const feature=(k,t,u='')=>'<div class="feature">'+photo(k)+'<div class="caption"><strong>'+t+'</strong><small>'+u+'</small></div></div>'
const grid=(s,c='')=>'<div class="grid '+c+'">'+s+'</div>',row=s=>'<div class="row">'+s+'</div>',panel=s=>'<div class="panel stack">'+s+'</div>',more=(t,s)=>'<details><summary>'+t+'</summary><p>'+s+'</p></details>'
const tabs=(a,arr,i)=>'<div class="tabs">'+arr.map((v,j)=>btn(a+':'+j,v,i===j?'sel':'')).join('')+'</div>'
const cats=['Хостелы','Гостевые дома','Студии','Квартиры','Апартаменты','Пентхаусы','Виллы']
const flats=[
['Маяк','Вокзал','Общая кухня',0,420,650000],['Чердак','Курортный городок','Локер',1,560,780000],
['Плющ','Чкалова','Сад',2,780,1400000],['Магнолия','Мандарин','Патио',3,950,1650000],
['Лагуна','Центр','Кухня',4,1100,1900000],['Лофт','Южные культуры','Антресоль',5,1150,2100000],
['У моря','Набережная','Балкон',6,1200,2200000],['Парк','Центр','Две спальни',7,1550,2900000],
['Панорама','Имеретинка','Сервис',8,2300,4200000],['Ривьера','Сириус','Вид на море','deluxe',2900,5300000],
['Небо','Сириус','Джакузи',9,6200,12900000],['Свет','Морской бульвар','Мансарда','mansard',4900,11400000],
['Олива','Весёлое','Бассейн',10,8800,21000000],['Кипарис','Высокое','Сад и бассейн',11,11500,28500000]]
const profile={sex:0,face:0,age:26,height:178,weight:77,muscle:28,skin:1,hair:0,style:0,beard:1,shoe:0,extra:0}
function fresh(){return {s:M.step(M.replay(initialEvents),{t:'personal399',kind:'start',day:1}),look:{...profile},hyg:72,lease:null,own:[],dates:0,dateDay:0,desk:{},ledger:[]}}
let g
try{g=JSON.parse(localStorage.getItem(key))}catch{}
if(!g?.s?.personal399)g=fresh()
let s=g.s,stack=[{id:'map',scroll:0}],p=stack[0],actions={},v,ready=false
const sleepHere=()=>g.lease&&g.lease.until>=s.day?flats[g.lease.i]:null
const funds=()=>'<div class="cash">'+rc(s.cash)+'</div>'
const ev=(t,kind,o={})=>({t,kind,day:s.day,...o})
function save(){try{localStorage.setItem(key,JSON.stringify(g))}catch{toast('Память браузера недоступна. Сессия временная.')}}
function take(events=[],change=()=>{},title='Готово'){
 const prev=s.cash,next=structuredClone(g)
 for(let e of events)next.s=M.step(next.s,e)
 change(next)
 if(next.s.cash<0)throw Error('Не хватает RC')
 if(!Number.isSafeInteger(next.s.cash))throw Error('Проверь сумму')
 const d=next.s.cash-prev
 if(d){next.ledger.unshift([s.day,title,d]);next.ledger.length=Math.min(40,next.ledger.length)}
 g=next;s=g.s;save();toast(title+(d?' · '+delta(d):''));return d
}
function remember(){let el=$('section');if(el){p.scroll=el.scrollTop;p.open=Array.from(el.querySelectorAll('details')).map(x=>x.open)}}
function push(id,data={}){remember();p={id,scroll:0,...data};stack.push(p);history.pushState({lab:key,depth:stack.length},'');render()}
function replace(id,data={}){p={id,scroll:0,...data};stack[stack.length-1]=p;render()}
function back(){if(stack.length>1)history.back()}
function again(){remember();render()}
history.replaceState({lab:key,depth:1},'')
addEventListener('popstate',e=>{let depth=e.state?.lab===key?e.state.depth:1;stack.length=Math.max(1,Math.min(stack.length,depth));p=stack.at(-1);render()})
const atHome=()=>sleepHere()?'room':'catalog'
const nav=()=>'<nav>'+[['map','Карта'],['hero','Герой'],['home','Жильё'],['hotel','Бизнес'],['phone','Телефон']].map(([k,t])=>btn('nav:'+k,icon(k)+t,(p.id===k||k==='home'&&['catalog','room'].includes(p.id)?'active ':'')+(k==='phone'&&!s.personal632?.arrival?'unread':''))).join('')+'</nav>'
const title=(t,u='')=>'<h1>'+t+'</h1>'+(u?'<small>'+u+'</small>':'')
const header=()=>'<header>'+btn('back','Назад')+'<small>День '+s.day+'</small>'+funds()+'</header>'
const current=()=>v.available.find(a=>a.type==='main')||v.available.find(a=>!a.id.startsWith('pier.'))
const waitFor=()=>!s.foundation?.done['life.keys']&&!M.life349Night(s)?['catalog',4,'Найти жильё','От 420 RC']:!s.foundation?.done['life.city']&&M.life349State(s).exploreDay!==s.day?['walk',14,'К морю','Бесплатно']:['day','coast','До завтра','Завершить день']
function map(){
 let event=current(),home=sleepHere(),work=s.career.day===s.day
 let next=event?['story',event.id==='life.arrival'?'coast':sceneArt(event),event.title,event.chapter?'Глава '+event.chapter+' из 15':'История']:waitFor()
 const pin=(a,i,t,x,y)=>btn('go:'+a,'<i>'+icon(i)+'</i>'+t,'pin '+i,'style="left:'+x+'%;top:'+y+'%"')
 let a=mode==='A',b=mode==='B',shelf=''
 const offer=card('go:'+next[0],next[1],next[2],next[3],'choice')
 if(!a)shelf='<div class="shelf">'+(b?'<div class="line"><h2>Сегодня в Адлере</h2><small>День '+s.day+'</small></div>':'')+grid(card('go:work',15,work?'Смена сдана':'Работа',work?'До завтра':'от 1 700 RC')+card('go:date',12,'Марина',g.dateDay===s.day?'До завтра':'Встреча'))+'</div>'
 return '<div class="city"><div class="photo"></div><div class="hud">'+btn('go:versions',logo+'<span>RELEXIA<small>'+modes[mode]+'</small></span>','logo')+funds()+'</div>'+btn('go:day',icon('sun')+'Адлер · День '+s.day,'day')+
 pin('hotel','hotel','Отели',59,b?30:24)+pin(atHome(),'home',home?'Дом':'Жильё',61,b?53:43)+
 (b?pin('walk','walk','Море',7,42):pin('walk','walk','Море',6,36))+
 (a?pin('work','work','Работа',9,59)+pin('date','story','Марина',55,67):b?'':pin('tour','food','Курорт',8,60))+
 '<div class="dock">'+offer+'</div></div>'+shelf+nav()
}
function stats(){let r=s.personal399;return '<div class="panel stats">'+[['Энергия',r.energy],['Сытость',r.food],['Настроение',r.mood],['Гигиена',g.hyg]].map(([t,q])=>'<div class="stat"><div class="line">'+t+'<b>'+q+'</b></div><meter value="'+q+'" max="100"></meter></div>').join('')+'</div>'}
function avatar(){return '<div class="avatar"><canvas aria-label="Объёмный герой"></canvas><small>Вращайте пальцем</small>'+btn('zoom',icon('zoom'),'','aria-label="Изменить масштаб"')+'</div>'}
const looks=['basic','beach','sport','formal'],clothes=()=>M.life349State(s)
const swatches={skin:['#ffd9bc','#dfa17a','#b87550','#75422f','#4e2a21'],hair:['#392721','#895035','#d9a968','#21212a','#c4c0b9'],shoe:['#f9f7f1','#252a39','#b64734','#1c7878']}
function options(k,labels){return '<div class="wrap">'+labels.map((x,i)=>btn('set:'+k+':'+i,swatches[k]?'':x,swatches[k]?'swatch '+(p.draft[k]===i?'picked':''):p.draft[k]===i?'on':'','aria-pressed="'+(p.draft[k]===i)+'" aria-label="'+x+'" '+(swatches[k]?'style="background:'+swatches[k][i]+'"':''))).join('')+'</div>'}
function controls(){
 let range=(k,t,l,h)=>'<label><span class="line">'+t+'<b id="'+k+'">'+p.draft[k]+'</b></span><input aria-label="'+t+'" type="range" min="'+l+'" max="'+h+'" value="'+p.draft[k]+'" data-key="'+k+'"></label>'
 const tone=['Фарфор','Песок','Медь','Каштан','Шоколад'],colors=['Тёмные','Каштан','Блонд','Чёрные','Серебро']
 if(p.id==='wear'){
 let i=p.tab,j=p.draft.outfit
 return tabs('tab',['Одежда','Обувь','Детали'],i)+(i===0?grid(looks.map((k,x)=>{let item=M.life349Clothes[k],locked=x>s.career.shifts;return btn('dress:'+x,'<span style="color:'+item.color+'">'+icon('wear')+'</span><span>'+item.name+'<small>'+(locked?'После смены №'+x:clothes().clothes.includes(k)?'В шкафу':rc(item.price))+'</small></span>',x===j?'soft':'','aria-pressed="'+(x===j)+'"')}).join('')):i===1?'<h3>Кеды</h3>'+options('shoe',['Молочные','Графит','Терракота','Изумруд']):'<h3>Аксессуары</h3>'+options('extra',['Снять','Очки','Серьги','Цепочка']))}
 return tabs('tab',['Лицо','Тело','Волосы'],p.tab)+[
 options('sex',['Мужчина','Женщина'])+options('face',['Овал','Круг','Скулы'])+range('age','Возраст',18,75)+'<h3>Тон кожи</h3>'+options('skin',tone),
 range('height','Рост, см',150,207)+range('weight','Вес, кг',47,151)+range('muscle','Мускулатура',0,100),
 options('style',['Короткие','Волны','Пучок','Длинные','Без волос'])+options('hair',colors)+'<h3>Борода</h3>'+options('beard',['Нет','Щетина','Густая'])][p.tab]
}
function editor(){p.tab??=0;p.draft??={...g.look,outfit:looks.indexOf(clothes().outfit)}
 return avatar()+'<div id="options" class="stack">'+controls()+'</div>'}
function priceWear(){let k=looks[p.draft.outfit];return clothes().clothes.includes(k)?0:M.life349Clothes[k].price}
function editorFoot(){let w=p.id==='wear',locked=w&&p.draft.outfit>s.career.shifts,price=w?priceWear():0
return '<div class="foot">'+btn('apply',locked?'Нужно смен · '+p.draft.outfit:price?'Купить · '+rc(price):'Сохранить','primary',locked||price>s.cash?'disabled':'')+'</div>'}
function hero(){return title('Мой герой',(s.career.role?M.careerRole(s.career.role).name:'Новичок')+' · Смен за карьеру '+s.career.shifts)+avatar()+row(go('edit',icon('edit')+'Внешность','soft')+go('wear',icon('wear')+'Гардероб','soft'))+stats()+go('work','На работу','primary')+go('day','Завершить день','wide')}
function catalog(){
 p.tab??=0;p.cat??=-1
 let ids=flats.map((_,i)=>i).filter(i=>p.cat<0||p.cat===Math.floor(i/2))
 return title('Жильё','Адлер · 14 вариантов')+tabs('tab',['Сутки','30 дней','Купить'],p.tab)+'<div class="wrap">'+['Все',...cats].map((x,i)=>btn('filter:'+(i-1),x,p.cat===i-1?'on':'')).join('')+'</div>'+
 (sleepHere()?go('room','Домой · '+sleepHere()[0],'primary'):go('room','Осмотреть интерьер','soft wide'))+
 grid(ids.map(i=>{let [name,loc,perk,k]=flats[i];return card('flat:'+i,k,name,loc+' · '+perk+'<br>'+rc(cost(i,p.tab)))}).join(''),'choices')
}
function cost(i,m){return g.own.includes(i)?0:[flats[i][4],flats[i][4]*20,flats[i][5]][m]}
function flat(){
 let [t,l,u,k]=flats[p.i],q=cost(p.i,p.tab),owned=g.own.includes(p.i),locked=!!sleepHere()&&g.lease.i===p.i
 return title(t,cats[p.i>>1]+' · '+l)+feature(k,u,flats[p.i][0]+' · Адлер')+(owned?'':tabs('tab',['Сутки','30 дней','Купить'],p.tab))+
 panel('<div class="line">Стоимость <b>'+rc(q)+'</b></div><div class="line">'+(s.cash<q?'Не хватает':'Останется')+'<b>'+rc(Math.abs(s.cash-q))+'</b></div>')+
 (sleepHere()&&!locked?'<p>Переезд завершит текущую аренду без возврата.</p>':'')+
 (locked?go('room','Домой','primary'):s.cash<q?go('work','Заработать на смене','primary'):btn('lease',owned?'Переехать':(p.tab===2?'Купить':'Снять')+' · '+rc(q),'primary'))+
 btn('peek','Осмотреть интерьер','wide')+(s.cash<q?btn('trial','Проверить сделку на учебном счёте','soft wide'):'')+more('Условия','Аренда на 30 дней оплачивается сразу. Покупка бессрочная. За ночь дома восстанавливается энергия. '+(p.i<2?'В хостеле нет приватности.':'Можно пригласить Марину.'))
}
function room(){
 let live=sleepHere()&&p.sample==null,i=p.sample??g.lease?.i??4
 return title(live?sleepHere()[0]:'Осмотр жилья',live?(g.own.includes(i)?'В собственности':'Оплачено по день '+g.lease.until):'Пока без заселения')+
 '<div class="flat">'+[['wear','Шкаф',6,17],['shower','Душ',72,18],['bed','Спать',9,66],['food','Еда',72,60]].map(([k,t,x,y])=>btn(k,icon(k)+t,'','style="left:'+x+'%;top:'+y+'%"')).join('')+'</div>'+stats()+
 (live?row(go('date','Пригласить Марину','soft')+go('catalog','Переехать')):btn('rent:'+i,'Выбрать это жильё','primary'))+
 (live?'':btn('shelter','Ночлег в центре помощи · 0 RC','wide'))+go('day','Завершить день','wide')
}
function day(){return title('До завтра?','День '+s.day)+feature('coast','Вечер в Адлере',sleepHere()?'Ночь дома':'Без жилья')+panel(sleepHere()?'Энергия +15 за ночлег. '+(g.lease.until===s.day?'Утром закончится аренда.':''):'На улице теряете ещё 12 энергии и 8 настроения. В центре помощи можно переночевать бесплатно.')+
 (!sleepHere()?btn('shelter','Ночлег в центре · 0 RC','soft wide')+go('catalog','Выбрать жильё','wide'):'')+btn('nextday','Завершить день '+s.day,'primary')+more('Что изменится','Движок рассчитает суточные доходы и расходы, потребности и сроки обещаний. Гигиена снизится на 18.')}

const jobs=['admin','maid','waiter']
function work(){
 const done=s.career.day===s.day
 return title('Работа','Грейс Рица · Без брони')+(done?feature(15,'Смена закрыта','Следующая смена завтра')+go('day','Завершить день','primary'):
 jobs.map((id,i)=>card('shift:'+id,[15,'standard',13][i],M.careerRole(id).name,'от '+rc(M.careerRole(id).pay)+' · −18 энергии',i?'choice':'feature')).join('')+more('Как получить оплату','Выберите вакансию и выполните два задания. При сдаче смены герой вступает в команду. Премию рассчитывает игра. Без сил можно бесплатно отдохнуть.'))+stats()+row(btn('rest','Передохнуть','soft')+btn('snack','Перекусить','soft'))
}
function shift(){
 if(s.career.day===s.day||s.day!==p.day)return work()
 let r=M.careerRole(p.role),game=M.workGame44(s,r),step=p.answers.length,q=game[2][step],order=M.order52(s,r,step)
 return title(q[0],r.name+' · '+(step+1)+' / '+game[2].length)+panel(step?order?'Сначала проверки. Ключ или статус готовности — в конце.':game[1]:game[1])+
 grid(q[2].map(([ic,t,d],i)=>{let ix=p.pick.indexOf(i);return card('pick:'+i,p.role==='waiter'?[13,4,8,14][i]:p.role==='maid'?['standard','room',6,5,'hall'][i]:([['standard','deluxe','mansard'],['hall',15,'ritsa','room']][step]||[])[i]??[4,'room',6,8,2][i],(ix>=0?(order?ix+1+'. ':'✓ '):'')+t,d,'tile '+(ix>=0?'selected':''))}).join(''))+
 btn('submit',step===game[2].length-1?'Сдать смену':'Дальше','primary')+(p.hint?panel(p.hint):'')
}
const sceneArt=e=>e.people.includes('marina')?12:e.id.includes('keys')?4:e.id.includes('money')?15:e.chapter>=10?'build':'coast'
function choiceArt(o,i){
 let t=o.label.toLowerCase()
 return /заработ|смен|работ|гостя|стойк/.test(t)?15:/дом|отд[оы]х|тишин/.test(t)?4:/бизнес|отел|проект/.test(t)?'land':/мор|гуля|вод|берег/.test(t)?14:/ужин|кафе/.test(t)?13:['town',3,6,9,10,12][i%6]
}
const primaryEvent=(e,o)=>ev('story449','choose636',{id:e.id,variant:e.variant,choice:o.id})
function story(){
 let e=v.available.find(x=>x.id===p.focus)||current()
 if(!e){let [id,k,t,u]=waitFor();return title(v.campaign.free?'Свободная игра':'Продолжение истории','Пройдено глав · '+v.campaign.done+' / 15')+card('go:'+id,k,t,u,'feature')+card('go:work',15,'Выйти на смену','Проверить вакансии','choice')+go('phone','Сообщения','wide')+go('day','Завершить день','wide')}
 p.event=e
 let extras=v.available.filter(x=>x!==e&&x.id!==e.id),first=e.id==='life.arrival'
 return title(e.title,(e.chapter?'Глава '+e.chapter+' из 15':'Событие')+' · Адлер')+feature(sceneArt(e),first?'Первые часы у моря':(v.profiles[e.people[0]]?.name||'Адлер'),first?'Какие планы на сегодня?':e.lines.at(-1))+
 grid(e.options.map((o,i)=>{
 let price=''
 try{let next=M.step(structuredClone(s),primaryEvent(e,o));price=Archive.impact(s,next)}catch(err){price=err.message}
 const intro=['Отдых','Работа','Бизнес','Новая жизнь']
 return card('answer:'+i,first?[14,15,'land','town'][i]:choiceArt(o,i),first?intro[i]:o.label,price||(first?['Прогулка','К вакансиям','Посмотреть отель','Найти жильё'][i]:''))}).join(''),'choices')+
 more('Вся сцена',e.lines.join('<br>'))+go('chapters','Сцены всех 15 глав','soft wide')+extras.slice(0,5).map(x=>card('focus:'+x.id,sceneArt(x),x.title,'Ещё одна история','choice')).join('')+go('day','Завершить день','wide')
}
function date(){
 const met=g.dateDay===s.day
 return title('Марина','Встречи · '+g.dates)+feature(12,met?'До завтра!':'Увидимся вечером?',met?g.message:'Я сегодня свободна после шести.')+
 (met?go('day','К следующему дню','primary'):card('meet:0',13,'Ужин у моря','−900 RC · близость +3','choice')+card('meet:1',14,'Прогуляться','Бесплатно · близость +2','choice')+
 (sleepHere()&&g.lease.i>1?card('meet:2','room','Позвать домой','Бесплатно · близость +3','choice'):'')+card('go:work',15,'Сначала работа','Встречу можно выбрать позже','choice'))+
 more('Отношения','Близость в прототипе · '+(g.bond||0)+'. Для встречи дома нужно отдельное жильё. Встречи не меняют обещания основной кампании.')
}
function marina(){
 const x=M.personal632View(s),ep=x.current
 return title('Марина','Доверие '+sign(x.trust)+' · '+x.done+' из '+x.total)+(ep?feature(12,ep.title,'Личная история')+panel(ep.scene)+grid(ep.options.map((o,i)=>{
 let next=M.step(structuredClone(s),ev('story449','personal632',{id:ep.id,choice:o.id}))
 return card('reply:'+i,i?14:12,o.label,'Доверие '+sign(M.personal632View(next).trust-x.trust))}).join(''),'choices'):panel(x.history.at(-1)?.result||'Следующее сообщение придёт позже.'))+go('date','Договориться о встрече','primary')
}
function phone(){let x=M.personal632View(s)
 return title('Смартфон','Адлер · День '+s.day)+card('go:marina',12,'Марина',x.current?.title||'Личная история','choice')+card('go:chapters','town','Все 15 глав','Проверить любую сцену','choice')+card('go:story','coast','Истории',current()?.title||'Как прошёл день?','choice')+grid([['date',13,'Встреча'],['work',15,'Вакансии'],['catalog',5,'Жильё'],['hotel','global','Отели']].map(([a,k,t])=>card('go:'+a,k,t)).join(''))+go('wallet','Кошелёк · '+rc(s.cash),'wide')+go('versions','Дизайн · '+modes[mode],'soft wide')+go('day','Завершить день','wide')}
function hotel(){
 let ids=['ritsa','global','lazur'];p.tab??=0;let id=ids[p.tab],x=g.desk[id]||{rate:0,team:false,ad:false,month:7},r=M.econ229Forecast(id,'base',x.month)
 let occ=r.available?r.sold/r.available:0,k=1+x.rate*.1,used=Math.min(1,occ-x.rate*.055+(x.team?.025:0)+(x.ad?.04:0)),gross=Math.round(r.gross*k*used/(occ||1)),pay=x.team?55000:0,ads=x.ad?35000:0
 let net=Math.round(r.net+(gross-r.gross)*(1-(r.commission+r.reserve+r.fee)/(r.gross||1))-pay-ads)
 let room=M.econ229Data[id],name=room.name
 if(p.id==='report')return title('Финансы',name+' · '+['Январь','Июль','Октябрь'][[1,7,10].indexOf(x.month)])+
 panel('<div class="report">'+[['Выручка',gross],['Расходы по базе',-r.opex],['В т. ч. персонал',-r.staff],['В т. ч. прачечная',-r.laundry],['Резерв по базе',-r.reserve],['Управление по базе',-r.fee],['Усиление смены',-pay],['Реклама',-ads],['Корректировка затрат',net-gross+r.opex+r.reserve+r.fee+pay+ads],['Итог',net]].map(([t,q])=>'<div class="line"><span>'+t+'</span><b>'+rc(q)+'</b></div>').join('')+'</div>')+more('Метод расчёта','Базовый прогноз игры. В корректировке учтены изменения комиссии, резерва и вознаграждения при новой выручке. Остальные расходы постоянны. Округление до 1 RC.')
 actions.adjust=(a,b)=>{if(a==='rate')x.rate=+b-1;else if(a==='month')x.month=[1,7,10][b];else x[a]=!x[a];g.desk[id]=x;save();again();toast('Прогноз обновлён')}
 return title('Управление отелем','Режим управляющего · Прогноз на месяц')+tabs('tab',['Рица','Global','Лазурь'],p.tab)+feature(id,name+' · '+room.rooms+' ном.',n(used*100)+'% занято · '+rc(net)+' прибыли')+
 tabs('month',['Январь','Июль','Октябрь'],[1,7,10].indexOf(x.month))+
 '<h3>Тариф за ночь</h3>'+tabs('rate',[-1,0,1].map(j=>rc(r.gross/(r.sold||1)*(1+j*.1))),x.rate+1)+
 grid(card('team',15,(x.team?'✓ ':'')+'Сотрудник','55 000 RC / мес.')+card('ad',id==='ritsa'?'deluxe':'spa',(x.ad?'✓ ':'')+'Реклама','35 000 RC / мес.'))+
 btn('report','Финансовый отчёт','primary')+more('Влияние решений','Тестовый прогноз без списания личных средств. Сотрудник даёт +2,5 п. п. загрузки, реклама +4 п. п. Изменение тарифа на 10% меняет загрузку на 5,5 п. п. в обратную сторону.')+card('go:tour','land','Объекты у моря','Ресторан, SPA и стройка','choice')
}
function versions(){return title('RELEXIA WORLD','У каждого дизайна своё сохранение')+Object.keys(modes).map((m,i)=>card('mode:'+m,['town','land',14][i],m+' · '+modes[m]+(mode===m?' ✓':''),['Город и люди','Витрина объектов','Быстрые действия'][i],'choice')).join('')+go('reset','Начать этот вариант заново','wide')+more('Прототип 68','Отдельная игра для сравнения интерфейсов. Не переносит прогресс в основную версию. Некоторые поздние задания требуют функций полной игры.')}
const chapterImages=['town',14,15,4,'hall','coast',12,6,'land',8,'global','build',13,10,'lazur']
function chapters(){
 let list=Archive.get()
 return title('15 глав','Пробные сцены · Без изменения сохранения')+grid(list.map((group,i)=>card('sample:'+i,chapterImages[i],(i+1)+' · '+group[0].name,'Сцен · '+group.length)).join(''),'choices')
}
function sample(){
 let group=Archive.get()[p.ch],test=Archive.run(group[p.step].idx),e=test.q
 if(p.answer!=null){
 let o=test.options[p.answer]
 return title('Результат','Пробная сцена · Сохранение не изменено')+feature(choiceArt(o,p.answer),e.title,o.effect)+panel(o.text)+btn('retry','Проверить другой ответ','soft wide')+(p.step+1<group.length?btn('scene:'+(p.step+1),'Следующая сцена из записи','primary'):go('chapters','Все главы','primary'))
 }
 let words=e.lines,phrase=words.find(t=>t.includes(' · ')&&t.length<140)||words[0]
 return title(e.title,'Проба · Глава '+(p.ch+1)+' · День '+test.day+' · '+rc(test.cash))+feature(chapterImages[p.ch],'Сцена '+(p.step+1)+' из '+group.length,phrase)+
 (words.length>1?more('Диалог полностью',words.join('<br>')):'')+
 grid(test.options.map((o,i)=>card('testAnswer:'+i,choiceArt(o,i),o.label,o.effect)).join(''),'choices')+
 '<h3>Сцены из прохождения</h3><div class="wrap">'+group.map((x,j)=>btn('scene:'+j,String(j+1),p.step===j?'on':'','aria-label="'+x.name.replaceAll('"','')+'"')).join('')+'</div>'
}

const screens={chapters,sample,hero,wear:editor,edit:editor,catalog,flat,room,day,work,shift,story,date,marina,phone,hotel,report:hotel,versions,
 wallet:()=>title('Кошелёк',rc(s.cash))+panel(g.ledger.map(([day,t,d])=>'<div class="line"><span>'+day+' · '+t+'</span><b>'+delta(d)+'</b></div>').join('')||'Операций пока нет'),
 walk:()=>title('К морю')+feature(14,'Прогулка','−5 энергии · +10 настроения')+(clothes().exploreDay===s.day?go('story','Продолжить историю','primary'):btn('walk','Пойти пешком','primary')),
 result:()=>title(p.name)+feature(p.k,'Готово',p.note)+panel(p.text)+go(p.target,p.label,'primary')+go('story','К истории','wide'),
 tour:()=>title('Объекты у моря')+['Ресторан','SPA и бассейн','Островский'].map((t,i)=>card('place:'+i,[13,'spa','build'][i],t,'Осмотреть','choice')).join(''),
 place:()=>title(['Ресторан','SPA и бассейн','Островский'][p.i])+feature([13,'spa','build'][p.i],['Вечерняя терраса','Грейс Эль Параисо','Строительство'][p.i])+go('hotel','К управлению','primary'),
 reset:()=>title('Начать заново?')+panel('Сотрётся только тестовая игра '+modes[mode]+'.')+btn('reset','Сбросить '+modes[mode],'primary'),
 trial:()=>title('Учебная сделка')+feature(flats[p.i][3],flats[p.i][0],rc(cost(p.i,p.tab)))+panel('Бюджет 30 000 000 RC. После оплаты останется '+rc(30000000-cost(p.i,p.tab))+'. Личные деньги и жильё не изменятся.')+btn('testBuy','Провести расчёт','primary')}
function render(){
 actions={};v=M.foundationView(s)
 const edit=['edit','wear'].includes(p.id)
 root.innerHTML=p.id==='map'?map():header()+'<section class="'+(edit?'edit':'')+'">'+screens[p.id]()+'</section>'+(edit?editorFoot():nav())
 if($('section')){document.querySelectorAll('details').forEach((el,i)=>el.open=!!p.open?.[i]);$('section').scrollTop=p.scroll||0}
 draw()
}
function draw(){
 let el=$('.avatar')
 if(!el)return Studio.hide()
 Studio.show(el,p.draft||{...g.look,outfit:looks.indexOf(clothes().outfit)},swatches,!!p.zoom)
}
function update(){let el=$('#options');el.innerHTML=controls();$('.foot').outerHTML=editorFoot();draw()}
function settle(){
 let i=p.i,m=p.tab,q=cost(i,m),owner=g.own.includes(i)||m===2
 if(s.cash<q)throw Error('Не хватает RC')
 take([],x=>{
  let z=x.s
  if(!M.life349Night(z)){
   let base=M.life349Housing(z).rent
   z.cash+=base
   x.s=z=M.step(z,ev('life349','sleep'))
   z.life349.spent-=base;z.life349.history.at(-1).delta=-q
  }
  z.cash-=q
  if(z.life349)z.life349.spent+=q
  if(owner&&!x.own.includes(i))x.own.push(i)
  x.lease={i,until:owner?999999:s.day+(m===1?29:0)}
  z.personal399.mood=clamp(z.personal399.mood+Math.floor(i/2))
 },owner?'Свой дом':'Заселение')
 push('room')
}
function finishDay(shelter){
 let home=sleepHere()
 take([{t:'day'}],x=>{
  let a=x.s.personal399;x.hyg=clamp(x.hyg-18);a.energy=clamp(a.energy+(home?15:shelter?10:-12));a.mood=clamp(a.mood+(home?3:shelter?0:-8)-(x.hyg<25?5:0))
  if(shelter){a.energy=Math.max(a.energy,60);a.food=Math.max(a.food,40)}
  if(x.lease?.until>=x.s.day&&x.s.life349)x.s.life349.homeDay=x.s.day
 },'День '+(s.day+1))
 homeMap()
}
function homeMap(){if(stack.length>1)history.go(1-stack.length);else render()}
function submit(){
 let r=M.careerRole(p.role),game=M.workGame44(s,r),i=p.answers.length,q=game[2][i],order=M.order52(s,r,i)
 if(p.pick.length!==q[3].length||!p.pick.every((x,j)=>order?x===order[j]:q[3].includes(x))){p.hint=order?'Проверьте порядок действий':'Проверьте условия и отметки';again();toast(p.hint);return}
 let answers=p.answers.concat([p.pick])
 if(answers.length<game[2].length){p.answers=answers;p.pick=[];p.hint='';p.scroll=0;render();return}
 let events=[]
 if(s.journey330.path!=='team')events.push(ev('journey330','choose',{path:'team'}))
 if(s.career.role!==p.role)events.push({t:'hire43',role:p.role})
 let gain=take([...events,{t:'shift44',role:p.role,answers,rules:52}],()=>{},'Смена')
 replace('result',{name:'Смена закрыта',k:15,note:delta(gain),text:'Смен за карьеру · '+s.career.shifts+(s.career.shifts<=3?'. В гардеробе новый образ.':''),target:'wear',label:'В гардероб'})
}
function act(a,b,c){
 const i=+b
 switch(a){
 case 'sample':return push('sample',{ch:i,step:0})
 case 'testAnswer':p.answer=i;p.scroll=0;return render()
 case 'scene':case 'retry':p.answer=null;p.step=a==='scene'?i:p.step;p.scroll=0;return render()
 case 'go':return push(b)
 case 'nav':if(b==='map')return homeMap();b=b==='home'?atHome():b;if(b!==p.id)push(b);return
 case 'back':return back()
 case 'mode':if(b===mode)return homeMap();location.hash=b;location.reload();return
 case 'reset':g=fresh();s=g.s;save();homeMap();return
 case 'zoom':p.zoom=!p.zoom;return draw()
 case 'tab':p.tab=i;if(p.draft){$('section').scrollTop=0;return update()};return again()
 case 'set':p.draft[b]=+c;if(b==='sex'){p.draft.beard=0;p.draft.style=+c?3:0}return update()
 case 'dress':p.draft.outfit=i;return update()
 case 'apply':{
 let k=looks[p.draft.outfit]
 if(p.id==='wear'&&p.draft.outfit>s.career.shifts)return
 take(k===clothes().outfit?[]:[ev('life349','clothes',{id:k})],x=>x.look={...p.draft},'Образ сохранён');back();return}
 case 'filter':p.cat=i;p.scroll=0;return render()
 case 'flat':return push('flat',{i,tab:p.tab})
 case 'lease':return settle()
 case 'peek':return push('room',{sample:p.i})
 case 'rent':return push('flat',{i,tab:0})
 case 'trial':return push('trial',{i:p.i,tab:p.tab})
 case 'testBuy':return replace('result',{name:'Учебный расчёт',k:flats[p.i][3],note:'Остаток '+rc(30000000-cost(p.i,p.tab)),text:'Расчёт завершён. Личный баланс не изменился.',target:'catalog',label:'К жилью'})
 case 'wear':return push('wear')
 case 'bed':case 'food':case 'shower':
 if(!sleepHere()||p.sample!=null){toast('Для этого нужно заселиться');return push('flat',{i:p.sample??4,tab:0})}
 if(a==='shower'){if(g.showerDay===s.day)return toast('Душ уже принят');take([],x=>{x.showerDay=s.day;x.hyg=100;x.s.personal399.mood=clamp(x.s.personal399.mood+4)},'Гигиена 100');return again()}
 return act(a==='bed'?'rest':'snack')
 case 'rest':case 'snack':{
 let r=M.personal399Activities[a]
 if(M.personal399Used(s,r.slot))return toast('Уже выполнено сегодня')
 let y=s.personal399;take([ev('personal399','activity',{id:a})],()=>{},r.name)
 toast(a==='rest'?'Энергия '+sign(s.personal399.energy-y.energy):'Сытость '+sign(s.personal399.food-y.food));return again()}
 case 'nextday':case 'shelter':return finishDay(a==='shelter')
 case 'shift':return push('shift',{role:b,day:s.day,pick:[],answers:[]})
 case 'pick':{let game=M.workGame44(s,M.careerRole(p.role));p.pick=p.pick.includes(i)?p.pick.filter(j=>j!==i):game[2][p.answers.length][1]==='one'?[i]:p.pick.concat(i);return again()}
 case 'submit':return submit()
 case 'walk':take([ev('life349','explore',{kindOf:'walk'})],()=>{},'Прогулка');return replace('story')
 case 'focus':return push('story',{focus:b})
 case 'answer':{
 let e=p.event,o=e.options[i],d=take([primaryEvent(e,o)],()=>{},'Выбор сделан')
 let h=M.foundationView(s).history.find(x=>x.id===e.id),[target,label]=({earn:['work','К вакансиям'],new:['catalog','Выбрать жильё'],build:['hotel','Осмотреть отель'],rest:['walk','К морю'],walk:['walk','К морю'],quiet:['room','Домой']})[o.id]||['map','На карту']
 return replace('result',{name:e.title,k:choiceArt(o,i),note:o.label+' '+delta(d),text:h?.result||'Ваш выбор сохранён.',target,label})}
 case 'meet':{
 if(g.dateDay===s.day)return
 if(i===2&&(!sleepHere()||g.lease.i<2))return
 let gain=i===1?2:3
 take([],x=>{x.s.cash-=i===0?900:0;x.dateDay=s.day;x.dates++;x.message=['Спасибо за ужин!','Море сегодня удивительное!','У тебя так уютно!'][i];x.bond=(x.bond||0)+gain;x.s.personal399.mood=clamp(s.personal399.mood+8)},'Близость +'+gain)
 return again()}
 case 'reply':{let m=M.personal632View(s).current;take([ev('story449','personal632',{id:m.id,choice:m.options[i].id})],()=>{},'Ответ отправлен');toast(M.personal632View(s).history.at(-1).result);return again()}
 case 'rate':case 'month':case 'team':case 'ad':return actions.adjust(a,b)
 case 'report':return push('report',{tab:p.tab})
 case 'place':return push('place',{i})
 }
}
root.onclick=e=>{let b=e.target.closest('button[data-do]');if(!b||b.disabled)return;try{act(...b.dataset.do.split(':'))}catch(err){toast(err.message);console.warn(err.message)}}
root.oninput=e=>{let k=e.target.dataset.key;if(k){p.draft[k]=+e.target.value;$('#'+k).textContent=p.draft[k];draw()}}
render()
})()
