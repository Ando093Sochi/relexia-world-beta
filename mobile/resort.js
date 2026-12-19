// Runs at the existing v56 bridge, with access to the same read model and native commands.
const resort57 = (() => {
'use strict'
/* GLYPHS */
const shell = document.createElement('section')
shell.id='rwResort'
shell.hidden=true
shell.setAttribute('aria-label','Большой Сочи')
root.append(shell)
const shadow=shell.attachShadow({mode:'open'})
shadow.innerHTML='<style>/* RESORT_CSS */</style><main><header></header><section id="stage"></section><nav></nav></main>'
const $r=q=>shadow.querySelector(q), stage=$r('#stage')
const device=$r('main'), hud=$r('header'), bottom=$r('nav')
const plain=(text)=>{const a=document.createElement('span');a.textContent=text;return a.innerHTML}
const label={front:'Фасад',reception:'Ресепшен',hall:'Коридор',lobby:'Холл',restaurant:'Ресторан',room:'Номер',spa:'SPA',pool:'Бассейн'}
const ico={front:'hotel',reception:'bell',restaurant:'food',room:'bed',spa:'spa',pool:'pool',hall:'hall',lobby:'hall'}
const six=id=>({front:[id,0],reception:[id,2],restaurant:[id,3],room:[id,4],pool:[id,1],spa:[id,5]})
/* OSTROVSKY */
// Anchors are in % of the unscaled illustration. Each hit area includes its building.
const sites={
 nairi:['Наири',4,29,13,13,{front:['bay',0]}],
 ostrovsky:['Островский',0,77,12,14,ost.pics],
 arli:['Грейс Арли',3,33,27,15,{front:['suite',3],wings:['suite',3],reception:['bay',3],pool:['bay',2]}],
 cruise:['Грейс Круиз',3,79,27,14,six('cruise')],
 lazur:['Грейс Лазурь',4,34,43,13,six('lazur')],
 ritsa:['Грейс Рица',0,79,46,13,{front:['front'],lobby:['hall'],hall:['corridor'],room:['standard']}],
 paraiso:['Эль Параисо',4,37,60,17,six('paraiso')],
 global:['Грейс Global',4,74,66,19,{front:['global',0],reception:['global',1],restaurant:['global',2],pool:['global',3],spa:['suite',2],room:['suite',0],hall:['suite',1]}]
}
const isProject=()=>id==='ostrovsky'
const fullName=k=>k==='paraiso'?'Грейс Эль Параисо':sites[k][0]
const region=k=>k==='ostrovsky'?'central':M.network269Region(k)
const viewRooms=k=>Object.hasOwn(sites[k][5],'room')
// desk() enables season53 on first use. Mirror that read on a copy until it does.
function roomState(){
 const state=S()
 return state.season53?state:{...state,season53:{start:state.day}}
}
function roomFlags(k){
 const state=roomState()
 const dirty=new Set(state.live319?.hotels?.[k]?.dirty||[])
 return roomDoorSnapshot50(M,state,k,M.guest309AllRooms(k),stay()?.hotel===k?stay().room:null)
  .map(f=>dirty.has(f.id)&&f.status==='free'?{...f,label:'Нужна уборка'}:f)
}
const medallion=n=>'<span class="stars">'+glyph('star',13).repeat(n)+'</span>'
const cmd=(a,k,title,extra='')=>'<button type="button" class="'+extra+'" data-a="'+a+'">'+glyph(k)+'<span>'+title+'</span></button>'
function art([name,i],cls=''){
 const photo=i===undefined, cols=['lazur','paraiso','cruise'].includes(name)?3:2
 const attr=photo?'':';--cols:'+cols+';--x:'+((i%cols)*100/(cols-1))+'%;--y:'+Math.floor(i/cols)*100+'%'
 return '<span class="art '+(photo?'photo ':'')+cls+'"><i style="--image:var(--rw57-'+name+')'+attr+'"></i></span>'
}
let id='',zone='front',currentRoom=null,serviceArea='',previousDay=0
let player='Андраник'
try{player=localStorage.getItem('rw57-display')||player}catch{}
function header(){
 const s=S(),t=today(),c=t.cal,level=M.level(s),ix=M.levels.indexOf(level),nextLevel=M.levels[ix+1]
 const progress=nextLevel?Math.round(100*(s.xp-level.xp)/(nextLevel.xp-level.xp)):100
 const month='янв фев мар апр мая июн июл авг сен окт ноя дек'.split(' ')[c.month-1]
 const money=fmt(s.cash)
 const shortCash=money.length>13?new Intl.NumberFormat('ru-RU',{notation:'compact',maximumFractionDigits:1}).format(s.cash):money.replace(/\s*RC$/,'')
 hud.innerHTML='<div class="top"><button class="user" data-a="profile"><i></i><span><b>'+plain(player)+'</b><small>Ур. '+(ix+1)+'</small><em style="--xp:'+progress+'%"></em></span></button>'+
 '<div class="center"><strong>'+glyph('crown',16)+'RELEXIA WORLD</strong><button class="wallet" data-a="wallet" aria-label="Кошелёк, '+money+'"><i>RC</i><b style="font-size:'+ (shortCash.length>9?12:shortCash.length>7?13:16)+'px">'+shortCash+'</b>'+glyph('plus',15)+'</button></div>'+
 '<button data-a="relex" class="pet"><i></i>Релекс</button><button data-a="lexi" class="pet cat"><i></i>Лекси</button></div>'+
 '<div class="clock"><button data-a="day">'+glyph('calendar',16)+c.date+' '+month+' '+c.year+'<span>День '+s.day+'</span></button>'+
 '<button data-a="weather">'+glyph(t.weather==='sun'?'sun':'cloud',19)+(t.temp>0?'+':'')+t.temp+'°C</button><button data-a="menu" aria-label="Меню">'+glyph('menu',21)+'</button></div>'
}
function projectText(){
 const p=M.build289Ost(S())
 return p?(p.opened?'Введён в эксплуатацию':'Этап '+(p.stage+1)+' из 6'):'Проект'
}
const network=[['map','map','Карта'],['hotels','hotel','Отели'],['project','build','Стройка'],['staff','staff','Персонал'],['finance','cash','Финансы']]
const mainNav=[['map','map','Карта'],['profile','staff','Герой'],['tasks','tasks','Задания'],['business','cash','Бизнес'],['phone','phone','Телефон']]
const menuBar=arr=>arr.map(([a,k,t],i)=>cmd(a,k,t,i?'':'gold')).join('')
function map(){
 id='';zone='front';currentRoom=null
 device.className='regional'
 bottom.innerHTML=menuBar(mainNav)
 stage.innerHTML='<div class="world"><div class="land">'+
 Object.entries(sites).map(([k,[name,n,x,y,h]])=>'<button aria-label="'+name+'" data-k="'+k+'" data-a="site-'+k+'" class="marker '+(k==='global'?'hero':'')+'" style="left:'+x+'%;top:'+y+'%;height:'+h+'%"><span>'+name+(n?medallion(n):'<small>'+(k==='ritsa'?'Гостевой дом':projectText())+'</small>')+'</span></button>').join('')+
 '<i class="sea">Чёрное море</i><div class="surf"></div></div></div>'+
 '<button class="region" data-a="regions">'+glyph('mountain',23)+'Большой Сочи'+glyph('next',15)+'</button>'+
 '<div class="lens">'+cmd('plus','plus','Приблизить')+cmd('minus','minus','Отдалить')+'</div>'+
 '<button class="diary" data-a="project">'+glyph('build',24)+'Стройка</button>'
 transform()
}
function zoneName(z){
 if(isProject())return ost.names[z]
 if(id==='arli'&&z==='wings')return 'Корпуса'
 if(id==='arli'&&z==='front')return 'Комплекс'
 return label[z]
}
function hotelArt(k,z,q,room){
 if(k==='ritsa'&&z==='room'&&room)return [M.ritsaRoom251(room).category]
 const image=sites[k][5][z]
 if(k!=='global'||image[0]!=='global'||!q?.open)return image
 if(z==='restaurant'||z==='pool'){
  const area=[...catalog50[k].zones].find(a=>zone540Keys[a]===z)
  const service=area&&service540View(S(),k,area)
  if(!service?.open||service.total<2)return image
 }else if(q.load<50)return image
 return ['guests',image[1]]
}
function areaKey(){
 return [...catalog50[id].zones].find(a=>zone540Keys[a]===zone)
}
function detailBlock(q){
 const l=q.open?q.load+'%':'Закрыто'
 return '<button class="dataCard" data-a="stats"><span>'+glyph('bed',22)+'<small>Номера</small><b>'+q.total+'</b></span>'+
 '<span>'+glyph('chart',21)+'<small>Загрузка</small><b>'+l+'</b></span></button>'
}
function sceneActions(q){
 const base=[['manage','gear','Управление'],['rooms','bed','Номера'],['guests','guests','Гости'],['staff','staff','Персонал'],['finance','cash','Финансы']]
 const back=['z-front','back','Отель'],staff=['staff','staff','Персонал'],info=['stats','info','Сводка']

 if(zone==='front')return base
 if(zone==='reception'||zone==='lobby')return [['book','key','Заселение'],['rooms','bed','Номера'],['guests','guests','Гости'],['service','bell','Сервис'],back]
 if(zone==='room'){
  const primary=currentRoom.mine?['day','suitcase','Выезд']:!q.local?['book','pin','Поехать']:
   currentRoom.status==='free'?['book','key','Бронь']:['z-'+(id==='ritsa'?'lobby':'reception'),'bell',id==='ritsa'?'Холл':'Стойка']
  return [primary,['rooms','bed','Номера'],['service','bell','Сервис'],['roomInfo','info','Детали'],back]
 }
 if(zone==='hall')return [['z-room','bed','Номер'],['rooms','key','Выбрать'],[id==='ritsa'?'z-lobby':'z-reception','bell',id==='ritsa'?'Холл':'Ресепшен'],staff,back]
 return [['venue',ico[zone],zone==='restaurant'?'Заказы':'Сервис'],['guests','guests','Гости'],staff,info,back]
}
function venueUI(q){
 const area=areaKey(),v=area&&service540View(S(),id,area)
 if(!v)return cmd('manage','gear','Управление','quickSingle')
 const summary=v.open?(v.managed?'Гости':'Прогноз')+' · '+v.total:'Закрыто'
 return '<button class="miniStatus" data-a="venue">'+glyph(ico[zone],19)+summary+glyph('next',15)+'</button>'
}
// The five pins share the existing Arli illustration, not five independent ledgers.
const arliWings=[[23,61],[55,44],[67,31],[77,17],[20,40]]
let wing=0
function arliPlan(){
 const clear=device.classList.contains('clear')
 device.className='hotelView arliMap'+(clear?' clear':'')
 const pins=arliWings.map(([x,y],j)=>'<button data-a="wing-'+(j+1)+'" class="ostPin" style="left:'+x+'%;top:'+y+'%" aria-label="Корпус '+(j+1)+'"><span>'+(j+1)+'</span></button>').join('')
 const go=(a,icon,label)=>'<button data-a="'+a+'" aria-label="'+label+'">'+glyph(icon,18)+'</button>'
 stage.innerHTML='<div class="backdrop" data-scene="arli"><div class="arliCanvas">'+art(sites.arli[5].front,'large')+pins+'</div></div>'+
  '<button class="ostTitle" data-a="stats"><b>Грейс Арли'+glyph('next',17)+'</b><small>Пять корпусов</small></button>'+
  '<button class="focus" data-a="focus" aria-pressed="'+clear+'" aria-label="Скрыть панели">'+glyph('focus',21)+'</button>'+
  '<div class="actions"><div class="switch">'+go('wingPrev','prev','Предыдущий корпус')+
   '<button data-a="wingAll">Все корпуса</button>'+go('wingNext','next','Следующий корпус')+'</div></div>'
 bottom.innerHTML=menuBar([['z-front','hotel','Комплекс'],['z-reception','bell','Стойка'],['z-pool','pool','Бассейн'],['rooms','bed','Номера'],['map','map','Карта']])
 selectWing(wing)
}
function selectWing(n){
 if(id!=='arli'||zone!=='wings'||!Number.isInteger(n)||n<0||n>5)return
 wing=n
 const map=$r('.arliCanvas'),pic=map.querySelector('i')
 const [x,y]=arliWings[n-1]||[50,50]
 const origin=t=>Math.max(0,Math.min(100,(1.75*t-50)/.75))
 pic.style.transformOrigin=origin(x)+'% '+origin(y)+'%'
 map.classList.toggle('detail',!!n)
 $r('.ostTitle small').textContent=!n?'Пять корпусов':n===5?'Корпус 5 · за бассейном':'Корпус '+n+' · вдоль дороги'
 $r('[data-a="wingAll"]').textContent=n?'Все корпуса':'Крупнее · корпус 1'
}
function propertyUI(){
 if(id==='arli'&&zone==='wings')return arliPlan()
 if(isProject())return ost.render()
 const q=atlasState().hotels[id], [,n,,,,pics]=sites[id],front=zone==='front'
 const key=zone==='room'
 const address=({global:'Адлер · Демократическая, 6/9',arli:'Адлер · 5 корпусов',ritsa:'Адлер · Корпус 2',cruise:'Адлер · Курортный городок',lazur:'Адлер · Первая линия',nairi:'Центральный Сочи',paraiso:'Адлер',ostrovsky:'Центральный Сочи'})[id]
 const ttl=front?fullName(id):key?'Номер '+currentRoom.id:zoneName(zone)
 const details=key&&id==='ritsa'?M.ritsaRoom251(currentRoom.id):null
 const sub=front?address:details?M.ritsa250[details.category].name+' · этаж '+details.floor:fullName(id)
 const rail=network.concat([['tasks','tasks','Задания']])
 let options=''
 if(front){
  const zones=Object.keys(pics).slice(1)
  if(zones.length)options='<div class="thumbs count-'+zones.length+'" style="--n:'+zones.length+'">'+zones.map(z=>'<button data-a="z-'+z+'">'+art(hotelArt(id,z,q))+'<span>'+zoneName(z)+'</span></button>').join('')+'</div>'
  else options=cmd('book','key','Бронирование','quickSingle')
 }else if(key){
  const status=currentRoom.status
  const rate=status==='free'?M.journey339Quote(roomState(),id,currentRoom.id):null
  const firstFree=q.local&&['booked','occupied','unavailable'].includes(status)&&roomFlags(id).find(f=>f.status==='free')
  const offer=rate!=null?'<button class="rate" data-a="book">'+glyph('key',18)+fmt(rate)+' / сутки</button>':
   firstFree?'<button class="rate" data-a="freeRoom">'+glyph('bed',18)+'Свободный номер'+glyph('next',16)+'</button>':''
  options='<div class="roomSteps">'+offer+'<button data-a="prevRoom" aria-label="Предыдущий номер">'+glyph('prev')+'</button><button class="roomStatus '+status+'" data-a="rooms"><b>'+currentRoom.id+'</b><span>'+currentRoom.label+'</span></button><button data-a="nextRoom" aria-label="Следующий номер">'+glyph('next')+'</button></div>'
 }else if(zone==='reception'||zone==='lobby'){
  options='<div class="quick">'+cmd('book','calendar','Бронирование')+cmd(stay()?.hotel===id?'day':'guests',stay()?.hotel===id?'suitcase':'guests',stay()?.hotel===id?'Выезд':'Гости')+cmd('stats','info','Об отеле')+'</div>'
 }else if(zone==='hall'){
  options=cmd('rooms','key','Выбрать номер','quickSingle')
 }else options=venueUI(q)
 const clear=device.classList.contains('clear')
 device.className='hotelView '+zone+(clear?' clear':'')
 stage.innerHTML='<div class="backdrop" data-scene="'+id+'">'+art(hotelArt(id,zone,q,currentRoom?.id),'large')+(['spa','pool'].includes(zone)?'<div class="surf"></div>':'')+'</div>'+
 '<div class="rail">'+rail.map(([a,k,t])=>cmd(a,k,t)).join('')+'</div>'+
 '<button data-a="'+(front?'stats':'zones')+'" class="caption"><div><b>'+ttl+'</b>'+(front&&n?medallion(n):'')+'</div><small>'+sub+'</small></button>'+
 '<button class="focus" data-a="focus" aria-pressed="'+clear+'" aria-label="Скрыть панели">'+glyph('focus',21)+'</button>'+
 (front?detailBlock(q):'')+
 '<div class="actions">'+options+(front?'':'<div class="switch"><button data-a="prev" aria-label="Предыдущая сцена">'+glyph('prev',18)+'</button><button data-a="zones" aria-label="Все сцены">'+Object.keys(pics).map(z=>'<i class="'+(z===zone?'lit':'')+'"></i>').join('')+'</button><button data-a="next" aria-label="Следующая сцена">'+glyph('next',18)+'</button></div>')+'</div>'
 bottom.innerHTML=menuBar(sceneActions(q))
}
function show(k,z='front',room=null){
 if(!Object.hasOwn(sites,k)||!Object.hasOwn(sites[k][5],z))return
 if(k==='arli'&&z==='wings'&&(id!==k||zone!==z))wing=0
 if(k==='ostrovsky'&&(id!==k||zone!==z))ost.reset(z)
 id=k;zone=z
 if(zone==='room'){
  const rooms=roomFlags(id)
  currentRoom=rooms.find(d=>d.id===room)||rooms.find(d=>d.mine)||rooms.find(d=>d.status==='free')||rooms[0]
 }
 propertyUI()
}
function render(){
 if(shell.hidden||!RW42.isHome())return
 header()
 if(id)show(id,zone,zone==='room'?currentRoom?.id:null)
 else map()
 previousDay=S().day
}
function enter(k,z='front',room){
 close()
 show(k,z,room)
}
const primary='rw43gold'
function pickHotel(){
 sheet('Отели на побережье')
 const all=atlasState().hotels
 for(const k of ['global','lazur','cruise','paraiso','arli','ritsa','nairi','ostrovsky']){
  const q=k==='ostrovsky'?null:all[k],b=add('',()=>enter(k),'rw57row')
  b.innerHTML=art(sites[k][5].front)+'<span><b>'+fullName(k)+'</b><small>'+(q?q.total+' ном. · '+(q.open?'Загрузка '+q.load+'%':'Закрыто'):projectText())+'</small></span>'+glyph('next',16)
 }
 add('Вся сеть · 19 объектов',allDestinations)
}
// Search names, identifiers and regions. Filtering never writes game state.
function hotelDirectory(items,choose,{contracts=false}={}){
 const search=el('input');search.type='search';search.placeholder='Название или район';search.autocomplete='off'
 search.setAttribute('aria-label','Поиск гостиницы')
 const filters=el('div','rw57tabs'),count=el('p'),list=el('div')
 list.style.display='grid';list.style.gap='6px'
 count.setAttribute('aria-live','polite')
 let mode='all'
 function paint(){
  filters.replaceChildren();list.replaceChildren()
  const term=search.value.trim().toLocaleLowerCase('ru').replace(/ё/g,'е')
  const modes=contracts?[['all','Все гостиницы'],['mine','Мои договоры'],['local','Мой район']]:[['all','Все курорты'],['local','Мой район']]
  for(const [key,title] of modes){
   const b=add(title,()=>{mode=key;paint()},key===mode?primary:'',false,filters)
   b.setAttribute('aria-pressed',String(key===mode))
  }
  const found=items.filter(x=>(mode!=='mine'||x.active)&&(mode!=='local'||x.local)&&[x.k,x.name,x.region].join(' ').toLocaleLowerCase('ru').replace(/ё/g,'е').includes(term))
  count.textContent='Найдено: '+found.length+' из '+items.length
  for(const x of found){
   const b=add(x.name+' · '+x.region+(x.status?' · '+x.status:''),()=>choose(x.k),'',false,list)
   b.dataset.hotelResult=x.k
  }
  if(!found.length){const p=el('p');p.textContent=mode==='mine'?'Нет действующих договоров, соответствующих фильтру.':'Нет совпадений.';list.append(p)}
  if(term||mode!=='all')add('Сбросить фильтры',()=>{search.value='';mode='all';paint()},'',false,list)
 }
 search.oninput=paint
 rows.append(search,filters,count,list);paint()
}
function allDestinations(){
 sheet('Все курорты')
 const local=today().region
 const items=Object.keys(catalog50).map(k=>({k,name:sites[k]?fullName(k):M.econ229Data[k].name,region:M.life349Regions[region(k)].name,local:region(k)===local}))
 hotelDirectory(items,k=>{
  const r=region(k)
  if(sites[k])return enter(k)
  if(r!==today().region)return trip(r,k)
  leave();visit50(k)
 })
}
// A forecast is a read of the seasonal model only. A contract with a live guest
// register has different inventory, so the register always takes precedence.
const monthNames='янв фев мар апр мая июн июл авг сен окт ноя дек'.split(' ')
const shortDate=cal=>cal.date+' '+monthNames[cal.month-1]
function availability(k,q,free){
 const s=S(),card=el('div','rw57stock'),caption=q.open?(
  q.local?'Свободно '+free:'В другом районе'):'Закрыто до сезона'
 const detail=q.open?'Занято '+q.occupied+' из '+q.capacity:'Всего номеров '+q.total
 const image=hotelArt(k,'front',q)
 card.innerHTML='<div class="rw57cover">'+art(image)+'</div><div><small>'+shortDate(today().cal)+' · '+fullName(k)+'</small><b>'+caption+'</b><span>'+detail+'</span></div>'+
  '<div class="rw57ring" style="--load:'+Math.min(100,q.load||0)+'%"><b>'+(q.open?q.load+'%':'—')+'</b></div>'
 rows.prepend(card)
 if(!free&&q.open&&q.capacity&&q.local&&!q.owned&&!q.tracked&&q.occupied===q.capacity){
  for(let n=1;n<=14;n++){
   const next=M.season53Profile(s,k,s.day+n)
   if(!next?.free)continue
   const hint=el('div','rw57forecast')
   hint.innerHTML=glyph('calendar',19)+'<span>По прогнозу, номера освободятся <b>'+shortDate(next.cal)+'</b></span>'
   card.after(hint)
   break
  }
 }
}
// Keep the native quote, charge, transaction and exit buttons. The mobile
// adapter adds a summary and groups the operational detail behind one tap.
function decorateDesk(k,free){
 if(shell.hidden||k!==id||!viewRooms(k))return
 const q=atlasState().hotels[k],selector=rows.querySelector('select')
 const details=el('details','rw57report'),label=el('summary')
 label.textContent='Загрузка стойки и тарифы'
 details.append(label)
 const original=[...rows.children]
 const lines=original.filter(a=>a.tagName==='P')
 const info=selector?.nextElementSibling
 // Preserve key ownership, sold-out messages, floor and category in the main view.
 for(const p of lines.slice(0,3)){
  if(p===lines[0]||/стоек на смене|модель спроса|Данные игрового ресепшена|Закрыто до сезона/.test(p.textContent))details.append(p)
 }
 if(info?.tagName==='P'&&k!=='ritsa')details.append(info)
 availability(k,q,free)
 rows.append(details)
 if(selector){
  selector.setAttribute('aria-label','Свободные номера')
  const picture=el('div','rw57quote')
  selector.before(picture)
  const renderQuote=()=>{
   const room=selector.value,rate=M.journey339Quote(S(),k,room)
   picture.innerHTML='<div class="rw57cover">'+art(hotelArt(k,'room',q,room))+'</div>'+
    '<div><small>За одни сутки</small><b>'+(rate==null?'Нет тарифа':fmt(rate))+'</b></div>'+glyph('key',25)
  }
  selector.addEventListener('change',renderQuote)
  renderQuote()
 }
}
function keyCard(k,room,price,paid){
 if(shell.hidden||k!==id||!viewRooms(k)||price==null)return
 const card=el('div','rw57key'),q=atlasState().hotels[k]
 card.innerHTML=art(hotelArt(k,'room',q,room))+'<div><small>'+fullName(k)+'</small><b>'+plain(room)+'</b></div>'+
  '<strong>'+glyph('key',28)+(paid?'Оплачено':'За сутки')+' · '+fmt(price)+'</strong>'
 rows.prepend(card)
 if(!paid){const note=para('После оплаты останется '+fmt(S().cash-price)+'.');rows.querySelector('button').before(note)}
}
function roomList(){
 const flags=roomFlags(id),q=atlasState().hotels[id]
 sheet('Номера · '+fullName(id))
 availability(id,q,flags.filter(f=>f.status==='free').length)
 if(!q.local)add('Маршрут до отеля',()=>trip(region(id),id),primary)
 else if(stay()?.hotel===id&&viewRooms(id))add('К своему номеру · '+stay().room,()=>enter(id,'room',stay().room),primary)
 else if(flags.some(f=>f.status==='free')&&viewRooms(id))add('Посмотреть свободный номер',()=>{close();freeRoom()},primary)
 else add('К стойке регистрации',()=>locate(()=>desk()),primary)
 let mode='all'
 const wrap=el('div','rw57tabs'),cards=el('div','rw57rooms')
 const filter=el('input')
 filter.type='search';filter.inputMode='numeric';filter.autocomplete='off'
 filter.placeholder='Поиск по цифрам номера';filter.setAttribute('aria-label','Поиск номера')
 filter.oninput=paint
 rows.append(filter,wrap,cards)
 function paint(){
  wrap.replaceChildren();cards.replaceChildren()
  const search=filter.value.replace(/\D/g,'')
  const matches=flags.filter(f=>f.id.replace(/\D/g,'').includes(search))
  for(const [k,text] of [['all','Все'],['free','Свободные'],['occupied','Занятые']]){
   const test=d=>k==='all'||(k==='occupied'?['mine','occupied','booked'].includes(d.status):d.status===k)
   const list=matches.filter(test)
   const tab=add(text+' '+list.length,()=>{mode=k;paint()},k===mode?primary:'',k!=='all'&&!list.length,wrap)
   tab.setAttribute('aria-pressed',String(mode===k))
   if(k!==mode)continue
   if(!list.length){
    const reset=add('Нет совпадений · Сбросить',()=>{filter.value='';mode='all';paint()},'',false,cards)
    reset.style.gridColumn='1 / -1'
   }
   for(const f of list){
    const selectRoom=()=>{
     if(viewRooms(id))return enter(id,'room',f.id)
     if(!q.local)return trip(region(id),id)
     return locate(()=>door(f.id))
    }
    const b=add('',selectRoom,'r-'+f.status,false,cards)
    const type=id==='ritsa'?M.ritsa250[M.ritsaRoom251(f.id).category].name:''
    b.innerHTML='<b>'+plain(f.id)+'</b><small>'+f.label+'</small>'+(type?'<small>'+type+'</small>':'')
    b.dataset.room=f.id
   }
  }
 }
 paint()
}
function locationDesk(){
 const q=atlasState().hotels[id],s=S()
 sheet('Гости · '+fullName(id),q.open?(q.tracked?'По журналу заселений':'По сезонной модели')+' · '+q.occupied+' из '+q.capacity+' номеров занято.':'Отель закрыт.')
 if(stay()?.hotel===id)para('Твой номер · '+stay().room)
 const list=(s.guest309?.bookings||[]).filter(b=>b.hotel===id&&['booked','inhouse'].includes(b.status)&&b.to>s.day)
 if(list.length)para('Открытых записей в журнале · '+list.length)
 add('Бронирование и заезд',book,primary)
 if(stay()?.hotel===id)add('Выезд при завершении суток',endDay)
 add('Журнал гостей и брони',()=>portal('guest',id))
 add('Работа ресепшена',()=>portal('live',id))
}
function summary(){
 if(isProject())return ost.actions.ostPlan()
 const q=atlasState().hotels[id],s=S(),r=M.life349Regions[region(id)].name
 sheet(fullName(id),r+' · '+(q.owned?'Договор действует':'Без договора'))
 para('Номерной фонд · '+q.total+'\nДоступно по сезону · '+q.capacity+'\n'+(q.open?'Занято · '+q.occupied+' ('+q.load+'%)':'Закрыто до сезона'))
 if(q.owned){
  const rep=M.manager546Report(s,id)
  if(rep)para('Выручка за проживание · '+fmt(rep.roomRevenue)+'\nЗарплаты · '+fmt(rep.payroll))
 }
 if(id==='arli')para('Четыре основных корпуса вдоль дороги. За бассейном расположен небольшой двухэтажный пятый корпус.')
 if(id==='global')para('Ресепшен и два лифта справа. Слева лестница и окна во двор с бассейном. Справа проход к ресторану, SPA и веранде.')
 if(!q.local)add('Как добраться',()=>trip(region(id),id),primary)
 add('Управление гостиницей',()=>hotelControl(id),q.local?primary:'')
 add('Финансы и договор',()=>portal('hotel',id))
 add('Номера и загрузка',roomList)
}
// Mobile hotel dashboard: read native contracts and forecasts without creating an alternative ledger.
// DEV69 PORTFOLIO START
function dev69Portfolio(s,M){
 const own=[],contracts=[]
 for(const [id,c] of Object.entries(M.econ229State(s).contracts)){
  if(!M.econ229Data[id]||c.term&&s.day>=c.start+c.term)continue
  const d=M.econ229Data[id],q=M.econ229Daily(s,id,c)
  contracts.push({id,key:id,name:d.name,region:M.life349Regions[M.network269Region(id)]?.name||'',mode:c.mode,net:q.amount||0,earned:c.earned||0})
 }
 for(const [id,p] of Object.entries(s.build289?.projects||{})){
  if(!Object.hasOwn(M.dev61Sites,id))continue
  const v=M.dev61View(s,id),d=v.plot,open=p.opened!==null,q=open?M.build289Daily(s,p):null
  own.push({id,key:'dev:'+id,name:d.name,region:M.dev62Regions[v.d.marketRegion]||M.life349Regions[v.d.region]?.name||'',local:v.d.region,open,rooms:open?q.rooms:0,available:open?q.available:0,occupied:open?q.occupied:0,net:open?q.net:0,gross:open?q.gross+q.serviceGross:0,partner:open?q.partnerProfit:0,earned:p.earned||0,last:p.last?.net??null,stars:p.custom61?.stars??null,mode:p.type,spent:p.spent,stage:p.completed.length})
 }
 const sum=(rows,k)=>rows.reduce((n,r)=>n+(r[k]||0),0)
 const open=own.filter(x=>x.open)
 return {own,contracts,working:open.length,pipeline:own.length-open.length,rooms:sum(open,'rooms'),available:sum(open,'available'),occupied:sum(open,'occupied'),ownNet:sum(open,'net'),contractNet:sum(contracts,'net'),net:sum(open,'net')+sum(contracts,'net'),earned:sum(open,'earned')+sum(contracts,'earned')}
}
// DEV69 PORTFOLIO END
function dev69Network(){
 const s=S(),q=dev69Portfolio(s,M)
 sheet('Гостиничный портфель RELEXIA','День '+s.day+' · единая финансовая сводка')
 para('Действующие договоры '+q.contracts.length+' · собственные работающие проекты '+q.working+' · строящиеся площадки '+q.pipeline)
 para('Прогноз результата по договорам '+fmt(q.contractNet)+' · собственные проекты '+fmt(q.ownNet)+' · всего '+fmt(q.net))
 para('Накопленный результат по действующим объектам '+fmt(q.earned))
 para('Номерной фонд новых объектов '+q.rooms+' · доступно '+q.available+' · прогноз занято '+q.occupied)
 para('Это сводка действующих моделей, не отдельное начисление. Живой ресепшен и операционный учёт существующих гостиниц не дублируются.')
 for(const x of q.own){
  add(x.name+' · '+x.region+' · '+(x.open?'работает':'строительство'),()=>x.open?dev69Control(x.id):dev61Detail(x.id),x.open?primary:'')
  para(x.open?x.occupied+'/'+x.rooms+' · прогноз прибыли '+fmt(x.net)+(x.last===null?'':' · последнее закрытие '+fmt(x.last)):'Вложено '+fmt(x.spent)+' · этапы '+x.stage+'/6')
 }
 for(const x of q.contracts){
  add(x.name+' · '+x.region+' · '+({owner:'Собственность',lease:'Аренда',manager:'Управление',units:'Апартаменты'}[x.mode]||x.mode),()=>hotelControl(x.id))
  para('Прогноз результата договора '+fmt(x.net)+' · накоплено '+fmt(x.earned))
 }
 if(!q.own.length&&!q.contracts.length)para('Пока нет действующих гостиниц и строительных проектов.')
 add('Рынок земли',()=>dev61Hub(),primary)
 add('Все гостиницы',hotelPortfolio)
 add('Назад к бизнесу',businessHub)
}
function dev69Control(id){
 const s=S(),v=M.dev61View(s,id),p=v.p
 if(!p||p.opened===null)return dev61Detail(id)
 const q=M.build289Daily(s,p)
 sheet('Управление · '+v.plot.name,'Собственный объект · день '+s.day)
 dev63Preview(v)
 para('Номера '+q.rooms+' · доступно '+q.available+' · прогноз занято '+q.occupied+' · средний тариф '+fmt(q.adr))
 para('Прогноз за сутки: выручка '+fmt(q.gross+q.serviceGross)+' · расходы '+fmt(q.variable+q.fixed+q.owners+q.serviceCost)+' · партнёру '+fmt(q.partnerProfit)+' · игроку '+fmt(q.net))
 if(p.last)para('Последнее закрытие: '+fmt(p.last.net)+' · накоплено '+fmt(p.earned))
 para('Тарифная политика')
 for(const rate of [80,100,120])add(rate+'% базовой цены',()=>{if(event('build289','rate',{id,value:rate}))dev69Control(id)},rate===p.rate?primary:'',rate===p.rate)
 let gross=0,net=0
 for(let i=0;i<30;i++){const r=M.build289Daily({...s,day:s.day+i},p);gross+=r.gross+r.serviceGross;net+=r.net}
 para('Прогноз 30 суток при текущих настройках: выручка '+fmt(gross)+' · результат игрока '+fmt(net)+'. Без будущих инвестиций и платежей по кредитам.')
 if(p.custom61){add('Номерной фонд и ремонт',()=>dev62Rooms(id),primary);if(p.type==='hotel')add('Развитие и инфраструктура',()=>dev64Growth(id))}
 add('Детали объекта и финансирование',()=>dev61Detail(id))
 add('Следующие сутки',endDay)
 story72Return(id)
 add('Гостиничный портфель',dev69Network,primary)
}

function hotelPortfolio(){
 const s=S(),contracts=M.econ229State(s).contracts,local=today().region
 sheet('Управление гостиницами','День '+s.day+' · собственность, аренда и рыночный обзор')
 const items=Object.entries(M.econ229Data).map(([k,d])=>{
  const c=contracts[k],active=!!(c&&(!c.term||s.day<c.start+c.term))
  return {k,name:d.name,region:M.life349Regions[M.network269Region(k)]?.name||'',local:M.network269Region(k)===local,active,status:active?({owner:'Собственность',lease:'Аренда',manager:'Управление',units:'Апартаменты'}[c.mode]||c.mode):'Без договора'}
 })
 for(const x of dev69Portfolio(s,M).own)items.push({k:x.key,name:x.name,region:x.region,local:x.local===local,active:x.open,status:x.open?'Свой проект':'Строительство'})
 items.sort((a,b)=>Number(b.active)-Number(a.active))
 add('Гостиничный портфель RELEXIA',dev69Network,primary)
 hotelDirectory(items,k=>k.startsWith('dev:')?dev69Control(k.slice(4)):hotelControl(k),{contracts:true})
 add('Назад к бизнесу',businessHub)
}
function hotelControl(k){
 const s=S(),d=M.econ229Data[k],raw=M.econ229State(s).contracts[k],c=raw&&(!raw.term||s.day<raw.start+raw.term)?raw:null
 const market=M.season53Profile(s,k),mode=c?.mode||'market',whole=c&&['owner','lease'].includes(c.mode)
 sheet('Управление · '+d.name,'День '+s.day+' · '+({market:'Рыночный обзор',owner:'Собственность',lease:'Аренда',manager:'Договор управления',units:'Апартаменты'}[mode]||mode))
 const p=para('Сезонный спрос: '+market.period+' · '+market.occupied+' из '+market.capacity+' · свободно '+market.free+(market.rate?' · средний рыночный тариф '+fmt(market.rate):''))
 p.dataset.hotelOverview=k;p.dataset.capacity=market.capacity;p.dataset.occupied=market.occupied;p.dataset.mode=mode
 if(!c){
  const m=M.econ229Forecast(k,'base',market.cal.month)
  para('Прибыль объекта/мес. '+fmt(m.net)+' · Не является доходом игрока')
  const can=M.econ229Open(s,k),legacy=M.econ229State(s).contracts[k]
  for(const [mode,label] of [['owner','Купить отель'],['lease','Арендовать'],['manager','Взять в управление']]){
   const q=M.econ229Quote(k,mode,s);if(!q)continue
   const tender=s.network269&&['lease','manager'].includes(mode)&&M.network269Ids().includes(k)
   const price=q.price+q.reserve
   const text=label+' · '+fmt(mode==='lease'?q.reserve:q.price)+(mode==='lease'?' резерв':'')
   add(text,()=>{if(tender)return portal('hotel',k);if(!can)return hotelControl(k);personalConfirm(label,q.price,()=>{if(event('econ229','sign',{id:k,mode}))hotelControl(k)},()=>hotelControl(k))},mode==='lease'?primary:'',!!legacy||!can||s.cash<price||!!M.econ229State(s).debt)
  }
  if(!can)para('Для сделки: посети отель и выполни задание.')
  add('Договоры и подробности',()=>portal('hotel',k))
 }else{
  const q=M.econ229Daily(s,k,c)
  para('Результат по твоему договору за сутки '+fmt(q.amount)+' · накоплено '+fmt(c.earned||0))
  if(whole){
   para('Модель объекта: выручка '+fmt(q.gross)+' · операционные расходы '+fmt(q.opex)+' · резерв '+fmt(q.reserve||0)+' · вознаграждение '+fmt(q.fee||0)+' · операционный результат '+fmt(q.net))
   if(Number.isFinite(q.rooms)&&Number.isFinite(q.sold))para('Номерная модель: '+q.sold.toFixed(1)+' из '+q.rooms.toFixed(1)+' · загрузка '+(q.rooms?Math.round(q.sold/q.rooms*100):0)+'%')
   if(Number.isFinite(q.staff))para('В составе расходов: ФОТ '+fmt(q.staff)+' · питание '+fmt(q.food||0)+' · прачечная '+fmt(q.laundry||0)+' · коммунальные '+fmt(q.utilities||0)+' · ремонт '+fmt(q.repair||0))
  }else para('Выручка всего объекта не считается личной выручкой.')
  const last=(M.econ229State(s).last||[]).find(x=>x.id===k)
  if(last)para('Последнее закрытие договора '+fmt(last.amount))
  const rep=M.manager546Report(s,k)
  if(rep){para('Живой ресепшен: заселены '+rep.inhouse+' · заезды '+rep.arrivals+' · грязные номера '+rep.dirty+' · подготовлено '+rep.cleaned+' · коммунальный долг '+fmt(rep.debt));para('Отдельный денежный поток служб '+fmt(rep.serviceCash)+' уже учитывается штатной системой и не прибавляется повторно.')}
  if(q.hrMetrics)para('Покрытие потребности в персонале '+Math.round(q.hrMetrics.coverage*100)+'%')
  if(M.ops239Eligible(c)){
   if(c.ops239)add('Изменить тарифы',()=>hotelPricing(k),primary)
   else add('Включить динамическое управление',()=>{if(event('ops239','activate',{id:k}))hotelControl(k)},primary,!M.econ229Open(s,k))
   if(!M.econ229Open(s,k))para('Чтобы изменить настройки, сначала прибудь в гостиницу и выполни её задание.')
  }
  add('Договор и кадровый раздел',()=>portal('hotel',k))
  add('Штаб и управляющий',()=>manager546Board(k))
  add('Журнал бронирований',()=>portal('guest',k))
  add('Ресепшен и операционные задачи',()=>portal('live',k))
 }
 add('Прогноз загрузки на 14 дней',()=>hotelDemand(k))
 if(sites[k])add('Осмотреть гостиницу',()=>enter(k))
 if(M.story77View(s).entry?.id===k&&!M.story77View(s).entry.done)add('К сюжету',story77Home)
 if(M.story78View(s).hotels.some(h=>h.id===k)&&!M.story78View(s).entry.done)add('К сети',story78Home)
 if(M.story79View(s).entry?.id===k&&!M.story79View(s).entry.done)add('К групповому заезду',story79Home)
 if(M.story80View(s).entry?.id===k&&!M.story80View(s).entry.done)add('К тендеру',story80Home)
 add('К управлению гостиницами',hotelPortfolio)
}
function hotelDemand(k){
 const s=S()
 sheet('Прогноз загрузки · '+M.econ229Data[k].name,'14 игровых дней · прогноз рынка, не журнал бронирований')
 for(let n=0;n<14;n++){
  const q=M.season53Profile(s,k,s.day+n)
  const p=para(shortDate(q.cal)+' · '+(q.open?q.occupied+'/'+q.capacity+' · '+Math.round(q.occupancy*100)+'% · '+(q.rate?fmt(q.rate):'—'):'Закрыто'))
  p.dataset.hotelDay=s.day+n;p.dataset.occupied=q.occupied
 }
 add('Назад к гостинице',()=>hotelControl(k),primary)
}
function hotelPricing(k){
 const s=S(),c=M.econ229State(s).contracts[k]
 if(!c?.ops239||c.term&&s.day>=c.start+c.term)return hotelControl(k)
 sheet('Тарифы · '+M.econ229Data[k].name,'Базовая цена '+c.ops239.price+'% · прогноз на текущий день')
 const can=M.econ229Open(s,k)
 if(!can)para('Настройка доступна после прибытия и выполнения задания гостиницы.')
 if(s.guest309?.hotels?.[k])para('Действующие брони сохраняют согласованные цены. Изменение влияет на будущие предложения.')
 for(const value of [70,80,90,100,110,120,130,140]){
  const copy=structuredClone(s),contract=M.econ229State(copy).contracts[k]
  contract.ops239.price=value
  const q=M.econ229Daily(copy,k,contract)
  add(value+'% · '+(Number.isFinite(q.adr)?'тариф '+fmt(q.adr)+' · ':'')+'результат договора '+fmt(q.amount),()=>{
   sheet('Подтвердить изменение тарифа',M.econ229Data[k].name+' · '+value+'%')
   add('Подтвердить тариф',()=>{if(event('ops239','policy',{id:k,what:'price',value}))hotelPricing(k);else hotelControl(k)},primary)
   add('Отмена',()=>hotelPricing(k))
  },'',!can||value===c.ops239.price)
 }
 add('Назад к гостинице',()=>hotelControl(k))
}
function people(){
 const k=id&&!isProject()?id:hotel
 const m=M.manager546State(S(),k)
 sheet('Персонал · '+(sites[k]?fullName(k):M.econ229Data[k].name),m?('Автоуправление '+(m.auto?'включено':'выключено')):'Смена, должности и управление командой.')
 add('Выйти на смену',()=>locate(work),primary)
 add('Кадры и зарплаты',()=>portal('hotel',k))
 add('Подразделения и управляющий',()=>manager546Board(k))
 add('Офис сети',network547Board)
}
function money(){
 const key=id&&!isProject()?id:hotel
 sheet('Финансы','В кошельке · '+fmt(S().cash))
 add('Банк и счета',()=>portal('bank229',key),primary)
 if(id&&!isProject())add('Доходы и расходы · '+fullName(id),()=>hotelControl(key))
 add('Бухгалтерия сети',accounting549Board)
 add('Недвижимость',property)
 add('Игровой кошелёк',()=>api.interact('wallet'))
}
const careerTotal=s=>Object.values(s.career.counts||{}).reduce((n,v)=>n+v,0)
function profile(){
 const s=S(),life=M.life349State(s)
 sheet('Герой',player+' · '+M.level(s).name+' · Смен за карьеру '+careerTotal(s))
 para(M.life349Regions[life.region].name+' · '+fmt(s.cash))
 add('Личный распорядок',personalHub,primary)
 add('Обучение и навыки',educationHub)
 add('Гараж и транспорт',garageHub)
 add('Жильё',housingHub)
 add('Гардероб',wardrobeHub)
 add('Карьера и смены',careerHub)
 add('Перенос сохранения',saveHub)
 compactMore([
  ['Внешность',look],['Имя игрока',()=>{
   sheet('Имя игрока')
   const inp=el('input');inp.value=player;inp.maxLength=14;inp.setAttribute('aria-label','Имя игрока');rows.append(inp)
   add('Сохранить имя',()=>{player=inp.value.trim()||player;try{localStorage.setItem('rw57-display',player)}catch{}header();profile()},primary)
   add('Назад',profile)
  }],['Путешествия',travel],['Смартфон',()=>api.interact('phone')],[team()?'Перейти в гости':'Стать сотрудником',switchPath]
 ],'Ещё','profile')
}
function careerHub(){
 const s=S()
 sheet('Карьера и смены','Смен за карьеру '+careerTotal(s)+' · '+s.xp+' XP')
 para(done()?'Сегодня зарплата уже получена.':'Сегодня можно выйти на смену.')
 for(const id of ['maid','admin','houseman','tech','waiter','cook','sales','manager']){
  const role=M.careerRole(id),count=s.career.counts[id]||0
  para(role.name+' · '+M.careerRank(count)+' · смен '+count+' · '+fmt(M.careerPay(s,role))+' за смену')
 }
 add(done()?'Следующий день':'Начать смену',tasks,primary)
 add('Задания наставников',mission)
 add('Сюжетная кампания',campaignHub)
 add('Обучение и навыки',educationHub)
 add('Назад к герою',profile)
}
// Native state and event handlers own all purchases, prices and progression.
function personalConfirm(title,cost,commit,back){
 sheet(title,cost?'Стоимость '+fmt(cost)+' · после оплаты '+fmt(S().cash-cost):'Бесплатное действие')
 add(cost?'Подтвердить за '+fmt(cost):'Подтвердить бесплатно',commit,primary,S().cash<cost)
 add('Отмена',back)
}
function personalHub(){
 const s=S(),x=M.personal399State(s)
 sheet('Личный распорядок','День '+s.day+' · '+fmt(s.cash))
 if(!s.personal399){
  para('Необязательный режим: отдых, питание и навыки повышают оплату смен. Включение бесплатно; работа не блокируется.')
  add('Включить личный распорядок',()=>{if(event('personal399','start'))personalHub()},primary)
 }else{
  for(const [name,value] of [['Энергия',x.energy],['Сытость',x.food],['Настроение',x.mood]]){
   const p=para(name+' · '+value+'/100'),bar=el('progress');bar.max=100;bar.value=value;bar.setAttribute('aria-label',name);bar.style.width='100%';p.append(bar)
  }
  para('Бонус к оплате смены '+M.personal399Rate(s,s.career.role)+'% · получено премий '+fmt(x.bonus))
  for(const [id,a] of Object.entries(M.personal399Activities)){
   const used=M.personal399Used(s,a.slot)
   add(a.name+' · '+(a.cost?fmt(a.cost):'бесплатно')+(used?' · сегодня выполнено':''),()=>personalConfirm(a.name,a.cost,()=>{event('personal399','activity',{id});personalHub()},personalHub),'',used||s.cash<a.cost)
  }
  para('Закрытие суток: энергия +'+(M.life349Night(s)?50:25)+' · сытость −18. Оплаченное жильё даёт дополнительный отдых.')
  para('Расходы на распорядок и обучение '+fmt(x.spent))
  for(const a of M.personal399Achievements(s))para((a.done?'✓ ':'○ ')+a.name)
 }
 add('Обучение и навыки',educationHub)
 add('Назад к герою',profile)
}
function educationHub(){
 const s=S()
 sheet('Обучение и навыки','Один курс в игровые сутки · каждый навык до 3 уровня')
 if(!s.personal399){
  para('Сначала включи личный распорядок.')
  add('Включить личный распорядок',()=>{if(event('personal399','start'))educationHub()},primary)
 }else for(const id of Object.keys(M.personal399Courses)){
  const q=M.personal399Course(s,id)
  add(q.name+' · '+q.level+'/3'+(q.level===3?' · завершено':' · '+fmt(q.cost)),()=>personalConfirm(q.name,q.cost,()=>{event('personal399','study',{id});educationHub()},educationHub),'',!q.ready)
  para('Профессии: '+M.personal399Courses[id].roles.map(k=>M.careerRole(k).name).join(', '))
 }
 para('Каждый уровень даёт +2% к оплате подходящей профессии. Хорошее самочувствие даёт ещё +4%.')
 add('К рабочим сменам',work)
 add('Назад к герою',profile)
}
function garageHub(){
 const s=S(),x=M.life349State(s)
 sheet('Гараж и транспорт',fmt(s.cash))
 if(x.car){
  const c=M.life349Cars[x.car.id],value=Math.floor(c.price*.7*x.car.condition/100)
  para(c.name+' · состояние '+x.car.condition+'% · пробег '+x.car.km+' км')
  add('Обслуживание · '+fmt(c.service),()=>personalConfirm('Обслуживание автомобиля',c.service,()=>{event('life349','serviceCar');garageHub()},garageHub),primary,x.car.condition>=90||s.cash<c.service)
  add('Продать автомобиль · '+fmt(value),()=>{sheet('Продажа автомобиля','Ты получишь '+fmt(value));add('Подтвердить продажу',()=>{event('life349','sellCar');garageHub()},primary);add('Отмена',garageHub)})
 }else for(const [id,c] of Object.entries(M.life349Cars)){
  add('Купить · '+c.name+' · '+fmt(c.price),()=>personalConfirm(c.name,c.price,()=>{event('life349','buyCar',{id});garageHub()},garageHub),'',s.cash<c.price)
  para('Расход на 1 км '+fmt(c.km)+' · обслуживание '+fmt(c.service))
 }
 add('Выбрать маршрут',travel,primary)
 add('Назад к герою',profile)
}
function housingHub(){
 const s=S(),x=M.life349State(s),q=M.life349Housing(s),owned=x.homes.includes(x.region),cost=owned?q.use:q.rent
 sheet('Жильё',M.life349Regions[x.region].name+' · '+fmt(s.cash))
 para('В собственности: '+(x.homes.map(k=>M.life349Regions[k].name).join(', ')||'нет'))
 add('Купить жильё · '+fmt(q.buy),()=>personalConfirm('Личное жильё',q.buy,()=>{event('life349','buyHome');housingHub()},housingHub),'',owned||s.cash<q.buy)
 add((owned?'Ночевать дома':'Снять жильё на сутки')+' · '+fmt(cost),()=>personalConfirm('Размещение на сутки',cost,()=>{event('life349','sleep');housingHub()},housingHub),primary,M.life349Night(s)||s.cash<cost)
 if(M.life349Night(s))para('Размещение сегодня уже оплачено.')
 add('Выбрать гостиницу',pickHotel)
 add('Назад к герою',profile)
}
function wardrobeHub(){
 const s=S(),x=M.life349State(s)
 sheet('Гардероб','Текущий образ · '+M.life349Clothes[x.outfit].name)
 for(const [id,c] of Object.entries(M.life349Clothes)){
  const owned=x.clothes.includes(id),cost=owned?0:c.price
  add(c.name+' · '+(x.outfit===id?'надето':owned?'в гардеробе':fmt(cost)),()=>personalConfirm(c.name,cost,()=>{event('life349','clothes',{id});wardrobeHub()},wardrobeHub),'',x.outfit===id||s.cash<cost)
 }
 add('Внешность',look)
 add('Назад к герою',profile)
}
// TIME ADVANCE MODEL START
function calendarAdvanceBlock(s,M){
 const b=M.bank279Summary(s)
 if(b.operatingDebt||b.arrears||b.workout||M.ops448Liability(s))return 'Есть задолженность или незакрытые обязательства.'
 if(s.cash<=0)return 'Нет свободных денег.'
 return ''
}
function seasonLeaseOptions(s,M,offset){
 const view={...s,day:s.day+offset}
 return Object.keys(M.econ229Data).map(k=>M.progress450Lease(view,k)).filter(q=>q&&!q.blocked&&q.annual>0).sort((a,b)=>a.recommended-b.recommended||b.annual-a.annual)
}
// TIME ADVANCE MODEL END
function calendarAdvance(){
 const s=S(),reason=calendarAdvanceBlock(s,M)||(stay()?'Сначала заверши текущее проживание обычным переходом суток.':'')
 sheet('Ускорить календарь','Семь игровых суток · день '+s.day+' → '+(s.day+7))
 para('Каждые сутки закрываются штатно: сезонность, бизнес, аренда, банк, стройка и расходы. Зарплата за невыполненные смены не начисляется. При финансовых ограничениях переход остановится. Возможны убытки и завершение договоров.')
 if(reason)para(reason)
 add('Подтвердить 7 суток',()=>{
  const before=S(),cash=before.cash,day=before.day
  let stop=''
  if(stay())stop='Активное проживание.'
  for(let n=0;n<7&&!stop;n++){
   stop=calendarAdvanceBlock(S(),M)
   if(stop)break
   if(!act({t:'day'})){stop='Игровая модель отклонила закрытие суток.';break}
   stop=calendarAdvanceBlock(S(),M)
  }
  sheet('Итог перехода','Закрыто суток '+(S().day-day)+' из 7 · день '+S().day)
  para('Изменение кошелька '+fmt(S().cash-cash)+' · остаток '+fmt(S().cash))
  if(stop)para('Остановка: '+stop)
  add('К карте',()=>{close();map()},primary)
  add('Финансы и обязательства',capitalBoard)
  add('Следующие 7 суток',calendarAdvance)
 },primary,!!reason)
 add('Отмена',dashboard)
}
function seasonalLeaseBoard(offset=0){
 const s=S(),list=seasonLeaseOptions(s,M,offset)
 sheet('Выбор сезона аренды','Базовая модель на год · предполагаемый старт через '+offset+' суток')
 for(const n of [0,30,90,120,180])add(n?'Через '+n+' суток':'Сегодня',()=>seasonalLeaseBoard(n),n===offset?primary:'')
 para('Сравнение не перемещает календарь и не заключает договор. Остатки средств и условия тендера на будущую дату не гарантированы. Резерв учитывает минимальное накопленное сальдо базового прогноза.')
 for(const q of list){
  const p=para(q.name+' · резерв '+fmt(q.recommended)+' · 30 суток '+fmt(q.net30)+' · 90 суток '+fmt(q.net90)+' · год '+fmt(q.annual))
  p.dataset.seasonLease=q.id;p.dataset.reserve=q.recommended;p.dataset.annual=q.annual
  add('Карточка · '+q.name,()=>hotelControl(q.id))
 }
 if(!list.length)para('Нет доступных вариантов с положительным базовым годовым прогнозом.')
 add('Назад к бизнесу',businessHub)
}
function saveHub(){
 const s=S(),h=RW72.health()
 sheet('Сохранение и перенос','День '+s.day+' · кошелёк '+fmt(s.cash))
 para(h.blocked?'Автозапись остановлена: скачай резервную копию.':h.health==='ok'?'Локальная копия №'+h.seq+' сохранена.':'Состояние локальной копии: '+h.health)
 add('Сохранить сейчас',()=>{RW72.flush(true);saveHub()},primary,h.blocked)
 add('Скачать сохранение JSON',()=>document.getElementById('rw54export').click())
 para('Скачай резервную копию перед удалением данных браузера.')
 add('Восстановить из файла',()=>document.getElementById('rw54import').click())

 add('Предыдущие копии и диагностика',()=>portal('save'))
 add('К главному меню',dashboard)
}
function dashboard(){
 sheet('Меню','День '+S().day+' · '+M.life349Regions[today().region].name)
 add('Завершить день',endDay,primary)
 add('Купить землю',()=>dev61Hub())
 add('Сюжетная кампания',campaignHub)
 add('Путь к финалу',campaignRoad)
 add('Перенос сохранения',saveHub)
 add('Смартфон',()=>api.interact('phone'))
 add('Ускорить календарь',calendarAdvance)
 compactMore([
  ['Штаб и сеть отелей',network547Board],['Недвижимость и ремонт',property],['Истории предпринимателя',saga60],['Вся сеть · 19 объектов',allDestinations],['Поездки между районами',travel],['Ранние сюжетные задания',()=>portal('story')],['Звук · '+(prefs.audio?'включён':'выключен'),()=>{prefs.audio=!prefs.audio;remember();sound(true);dashboard()}],['Мир и рабочие смены',leave],['Все разделы игры',()=>portal('all')]
 ],'Ещё','menu')
}
function chooseZone(){
 sheet(fullName(id))
 for(const [z,pic] of Object.entries(sites[id][5])){
  const b=add('',()=>enter(id,z),'rw57row')
  b.innerHTML=art(pic)+'<b>'+zoneName(z)+'</b>'+glyph('next',17)
 }
}

function locate(fn){
 if(id&&!isProject()){
  if(region(id)!==today().region)return trip(region(id),id)
  hotel=id
  go('lobby')
 }
 fn()
}
function book(){
 if(zone==='room'&&currentRoom&&!['free','mine'].includes(currentRoom.status)&&region(id)===today().region)return roomDetail()
 locate(()=>desk(zone==='room'&&currentRoom?.status==='free'?currentRoom.id:null))
}
function venue(){
 locate(()=>{
  const a=areaKey()
  if(!a)return manager546Board(id)
  serviceArea=extra=a
  service540Board()
 })
}
function more(){
 if(stay()?.hotel===id)return locate(service)
 sheet('Сервис · '+fullName(id),'Заказ услуг номера доступен после заселения.')
 add('Заселение и бронирование',book,primary)
 for(const z of ['restaurant','pool','spa'])if(sites[id][5][z])add(zoneName(z),()=>enter(id,z))
 add('Службы отеля',()=>manager546Board(id))
}
function roomDetail(){
 const f=currentRoom,r=id==='ritsa'&&M.ritsaRoom251(f.id)
 sheet('Номер '+f.id,f.label+' · '+fullName(id))
 if(r)para(M.ritsa250[r.category].name+' · этаж '+r.floor+' · '+r.area.toLocaleString('ru')+' м²')
 if(f.status==='free')add('Забронировать '+f.id,book,primary)
 if(region(id)!==today().region)add('Как добраться',()=>trip(region(id),id),primary)
 if(f.mine)add('Услуги в номере',more,primary)
 add('Выбрать другой номер',roomList)
 add('Уборка и обслуживание',()=>portal('live',id))
}
function tasks(){
 const first=M.story73View(S());if(first.entry&&!first.entry.done)return story73Home()
 const second=M.story74View(S());if(second.entry&&!second.entry.done)return story74Home()
 const third=M.story75View(S());if(third.entry&&!third.entry.done)return story75Home()
 const fourth=M.story76View(S());if(fourth.entry&&!fourth.entry.done)return story76Home()
 const fifth=M.story77View(S());if(fifth.entry&&!fifth.entry.done)return story77Home()
 const sixth=M.story78View(S());if(sixth.entry&&!sixth.entry.done)return story78Home()
 const seventh=M.story79View(S());if(seventh.entry&&!seventh.entry.done)return story79Home()
 const eighth=M.story80View(S());if(eighth.entry&&!eighth.entry.done)return story80Home()
 const s=S(),active=stay()
 sheet('Задание на сегодня','День '+s.day)
 if(team()){
  if(done()){
   para('Смена выполнена. Зарплата получена.')
   add('Следующий день',endDay,primary)
  }else{
   const r=M.careers.find(x=>x.id===s.career.role)
   para(r?r.name+' · '+fmt(M.careerPay(s,r))+' за смену':'Выбери работу и получи зарплату.')
   add(r?'Начать смену':'Выбрать работу',r?()=>shift(r):todayWork,primary)
   if(r)add('Сменить профессию',todayWork)
  }
 }else if(active?.hotel){
  para('Ты заселён. Твой номер: '+active.room)
  const k=active.hotel
  if(sites[k]&&viewRooms(k))add('Открыть свой номер',()=>enter(k,'room',active.room),primary)
  else add('Вернуться в отель',()=>{close();if(!sites[k])leave();visit50(k)},primary)
 }else{
  para('Выбери гостиницу для отдыха.')
  add('Выбрать отель для отдыха',pickHotel,primary)
 }
}
function compactMore(entries,title='Ещё',marker=''){
 const more=el('details');if(marker)more.dataset.compact=marker
 const head=el('summary');head.textContent=title;more.append(head)
 const group=el('div');group.style.cssText='display:grid;gap:8px;margin-top:8px';more.append(group);rows.append(more)
 for(const [label,fn] of entries)add(label,fn,'',false,group)
 return more
}
function todayWork(){
 if(!team()||done())return tasks()
 const s=S(),v=M.hotel519View(s)
 sheet('Работа','Одна оплачиваемая смена в день')
 for(const r of M.careers){
  const current=r.id===s.career.role
  add(r.name+' · '+fmt(M.careerPay(s,r)),()=>{if(S().career.role===r.id||act({t:'hire43',role:r.id}))shift(r)},current?primary:'',!!v&&!v.paid&&v.role!==r.id)
 }
 if(v&&!v.paid)para('Заверши начатую смену.')
 compactMore([['Сезонные поручения',seasonWorkBoard53],['Задание наставника',mission],['Практика прачечной',()=>{const r=M.careerRole('houseman');if(S().career.role===r.id||act({t:'hire43',role:r.id}))laundry443Shift(r)}],['Работа с отзывами',()=>{const r=M.careerRole('admin');if(S().career.role===r.id||act({t:'hire43',role:r.id}))service446Shift(r)}]],'Дополнительная работа')
 add('Назад',tasks)
}
// CAMPAIGN ROAD MODEL START
function campaignRoadState(s,M){
 const travel=M.story449View(s,'travel'),career=M.story449View(s,'career'),business=M.story449View(s,'business')
 const skills=Object.values(s.personal399?.skills||{}).reduce((a,v)=>a+v,0)
 const firms=(M.biz379State(s)?.firms||[]).filter(f=>f.active&&f.days>0&&f.earned>0)
 const hotels=Object.entries(M.econ229State(s).contracts).filter(([id,c])=>M.story449Contract(s,id)&&c.earned>0)
 const lots=M.project258Owned(s).filter(p=>p.managed289!==false),ost=M.build289Ost(s),bank=M.bank279Summary(s)
 const clean=!bank.operatingDebt&&!bank.arrears&&!bank.workout&&!M.ops448Liability(s)
 const chapters=[
  {id:'travel',name:'1. Знакомство с курортом',done:travel.done,progress:travel.stage+'/'+travel.steps.length,task:'Заверши курортный дневник Лекси.'},
  {id:'career',name:'2. Школа гостиничного бизнеса',done:career.done,progress:career.stage+'/'+career.steps.length,task:'Заверши четыре практические смены в истории Релекса.'},
  {id:'skills',name:'3. Развитие героя',done:skills>=1,progress:Math.min(skills,1)+'/1',task:'Пройди хотя бы один курс обучения.'},
  {id:'enterprise',name:'4. Первый прибыльный бизнес',done:firms.length>=1,progress:Math.min(firms.length,1)+'/1',task:'Открой предприятие и добейся положительного накопленного результата после закрытия суток.'},
  {id:'hotel',name:'5. Ответственный отельер',done:business.done,progress:business.stage+'/'+business.steps.length,task:'Заверши историю отельера: свой объект, эксплуатация и три прибыльных дня.'},
  {id:'network',name:'6. Собственная сеть',done:hotels.length>=2,progress:Math.min(hotels.length,2)+'/2',task:'Управляй двумя действующими гостиницами в собственности или аренде с положительным накопленным результатом.'},
  {id:'lot',name:'7. Инвестиция в Островский',done:lots.length>=1,progress:Math.min(lots.length,1)+'/1',task:'Приобрети хотя бы один проектный апартамент и оставь его в управлении.'},
  {id:'opening',name:'8. Открытие и первый доход',done:!!(ost?.opened&&ost.earned>0&&lots.length&&clean),progress:ost?Math.min(180,ost.elapsed)+'/180 суток':'0/180 суток',task:'Дождись открытия комплекса, получи фактическое начисление и погаси просроченные и операционные обязательства.'}
 ]
 const completed=chapters.filter(c=>c.done).length
 return {chapters,completed,next:chapters.find(c=>!c.done)?.id||null,done:completed===chapters.length,clean,hotels:hotels.length,firms:firms.length,lots:lots.length,ostIncome:ost?.earned||0}
}
// CAMPAIGN ROAD MODEL END
function campaignRoute(key){
 const routes={travel:()=>campaignTrack('travel'),career:()=>campaignTrack('career'),skills:educationHub,enterprise:businessHub,hotel:()=>campaignTrack('business'),network:hotelPortfolio,lot:()=>enter('ostrovsky'),opening:()=>enter('ostrovsky')}
 const go=routes[key];if(go)go();else campaignRoad()
}
// Additional narrative episodes; no fabricated balance or progress in the UI.
function saga60(){
 const s=S(),ids=Object.keys(M.story60Episodes),done=ids.filter(k=>M.story60View(s,k).entry?.done).length
 sheet('RELEXIA · Истории предпринимателя',done+' / '+ids.length+' новых историй · основная кампания продолжается')
 para('Лекси: «Твой курорт полон людей». Релекс: «Теперь решения важнее суммы на счёте». Выбирай стратегию, принимай последствия и доводи договорённости до результата.')
 for(const id of ids){
  const v=M.story60View(s,id),status=v.entry?.done?'завершено':v.expired?'срок истёк':v.entry?'в работе':Object.values(v.targets).some(a=>a.length)?'доступно':'нужны активы'
  const b=add(v.title+' · '+status,()=>saga60Detail(id),v.ready?primary:'')
  b.dataset.saga60Episode=id
  para('Сезон '+v.season+' · '+v.host+' · '+fmt(v.reward)+' за результат')
 }
 add('Первый рубеж · 8 глав',campaignRoad)
 add('К заданиям',tasks)
}
function saga60Detail(id){
 const s=S(),v=M.story60View(s,id),x=v.entry
 sheet(v.title,v.host+' · '+(x?.done?'завершено':x&&!v.expired?'до дня '+x.deadline:'выбор стратегии'))
 para(v.intro)
 if(x?.done){para('Выбранный путь: '+v.choices[x.choice]+' · награда '+fmt(x.paid)+' получена в день '+x.finished)}
 else if(!x||v.expired){
  if(v.expired)para('Срок предыдущего соглашения истёк. Доходы и расходы остались в истории, награда не начислена. Можно принять другое решение.')
  for(const [choice,label] of Object.entries(v.choices)){
   para(label)
   for(const t of v.targets[choice])add(t.name,()=>{
    sheet('Принять соглашение',label+' · '+t.name)
    para('Срок '+v.days+' игровых суток. Открытие задания бесплатно; реальные расходы, цены и вложения остаются в штатной экономике. Вознаграждение только за выполненные условия.')
    add('Принять стратегию',()=>{if(event('story449','start60',{id,choice,target:t.id}))saga60Detail(id)},primary)
    add('Отмена',()=>saga60Detail(id))
   })
   if(!v.targets[choice].length)para('Сначала получи подходящий актив.')
  }
 }else{
  para(v.choices[x.choice]+' · осталось '+Math.max(0,x.deadline-S().day)+' суток')
  for(const g of v.goals){const p=para((g.done?'✓ ':'○ ')+g.label);p.dataset.saga60Goal=g.done?'done':'pending'}
  for(const p of x.proof)para('День '+p.day+' · подтверждённый результат '+fmt(p.net))
  if(v.ready)add('Завершить историю · '+fmt(v.reward),()=>{if(event('story449','claim60',{id}))saga60Detail(id)},primary)
  else if(id==='contact')add('К знакомому',()=>saga60Contact(x.target),primary)
  else if(id==='firm')add('Управлять предприятием',()=>firmManage(Number(x.target)),primary)
  else if(id==='hotel')add('Управлять гостиницей',()=>hotelControl(x.target),primary)
  else if(id==='developer')add('Участки и строительство',()=>portal('build'),primary)
  else {add('Управление сетью',hotelPortfolio,primary);add('Предприятия и поставки',firmPortfolio)}
  if(id!=='contact')add('Закрыть сутки',endDay)
  add('Отказаться от соглашения',()=>{sheet('Прекратить историю','Вознаграждение не будет начислено. Уже понесённые расходы не возвращаются.');add('Подтвердить отказ',()=>{if(event('story449','abandon60',{id}))saga60Detail(id)},primary);add('Отмена',()=>saga60Detail(id))})
 }
 if(id==='firm')add('Мои предприятия',firmPortfolio)
 if(id==='hotel'||id==='council')add('Управление гостиницами',hotelPortfolio)
 if(id==='developer')add('Открыть девелопмент',()=>portal('build'))
 add('Все истории',saga60)
}
function saga60Contact(region){
 const s=S(),v=M.social369View(s,region)
 if(!v)return saga60Detail('contact')
 sheet(v.name,v.role+' · доверие '+v.trust+'%')
 para(v.trait)
 if(!v.local)add('Поехать в регион',travel,primary)
 else if(!s.social369)add('Открыть знакомства',()=>{if(event('social369','start'))saga60Contact(region)},primary)
 else if(!v.met)add('Познакомиться',()=>{if(event('social369','meet',{region}))saga60Contact(region)},primary)
 else{
  const op=(kind,params={})=>{if(event('social369',kind,{region,...params}))saga60Contact(region)}
  if(v.canTalk){para(v.question);for(const [answer,label] of v.options.entries())add(label,()=>op('talk',{answer}))}
  if(v.canAccept)add('Принять просьбу · '+v.mission,()=>op('accept'),primary)
  if(v.accepted&&!v.done&&!v.canFinish&&s.life349?.exploreDay!==s.day&&s.day>v.accepted)add('Пройти местный маршрут',()=>{if(event('life349','explore',{kindOf:'walk'}))saga60Contact(region)},primary)
  if(v.canFinish)add('Завершить просьбу',()=>op('finish'),primary)
  if(v.canInvite)add('Встреча · '+v.venue+' · '+fmt(v.fee),()=>personalConfirm(v.venue,v.fee,()=>op('invite'),()=>saga60Contact(region)))
  if(v.canPartner)add('Деловое партнёрство',()=>op('partner'),primary)
  add('Следующий день',endDay)
 }
 add('Вернуться к истории',()=>saga60Detail('contact'))
}

function campaignRoad(){
 const q=campaignRoadState(S(),M)
 sheet('Первый рубеж · RELEXIA WORLD',q.completed+' / '+q.chapters.length+' глав · от гостя до владельца сети')
 for(const c of q.chapters){
  const p=para((c.done?'✓ ':c.id===q.next?'→ ':'○ ')+c.name+' · '+c.progress+'\n'+c.task)
  p.dataset.campaignChapter=c.id;p.dataset.campaignState=c.done?'done':'pending'
  if(c.id===q.next)add('Продолжить · '+c.name,()=>campaignRoute(c.id),primary)
 }
 if(!q.clean)add('Проверить задолженность',capitalBoard)
 if(q.next==='opening'||q.next==='network')add('Ускорить календарь',calendarAdvance)
 if(q.done)add('Открыть финал',campaignFinal,primary)
 add('Свой отель',story72Home)
 add('Продолжение · Истории предпринимателя',saga60)
 add('К историям наставников',campaignHub)
 add('К заданиям',tasks)
}
function campaignFinal(){
 const s=S(),q=campaignRoadState(s,M)
 if(!q.done)return campaignRoad()
 sheet('Первый рубеж · Свой курорт','Лекси и Релекс · все восемь глав выполнены')
 para('Лекси: «Когда-то ты только знакомился с курортом. Теперь здесь твои гости».')
 para('Релекс: «Ты научился работать в гостинице, управлять деньгами и развивать сеть. Островский уже приносит доход. Теперь решай, куда двигаться дальше».')
 para('Прибыльных гостиниц '+q.hotels+' · предприятий '+q.firms+' · апартаментов Островского в УК '+q.lots+' · получено от проекта '+fmt(q.ostIncome))
 para('Кошелёк '+fmt(s.cash)+' · день '+s.day+'. Сохранение и действующие активы остаются в свободном мире.')
 add('Продолжить историю предпринимателя',saga60,primary)
 add('Продолжить свободную игру',()=>{close();map()},primary)
 add('К управлению сетью',hotelPortfolio)
 add('К главам',campaignRoad)
}
// The campaign reads and advances the same event-sourced mentor stories as the classic UI.
function story73Home(){
 const s=S(),v=M.story73View(s),x=v.entry
 if(!x){
  sheet('Новая жизнь','Сезон 1 · 5 глав')
  para('Релекс: «Какую карьеру выберешь?»')
  add('Гостеприимство',()=>{if(event('story449','start73',{choice:'service'}))story73Home()},primary)
  add('Продажи и управление',()=>{if(event('story449','start73',{choice:'business'}))story73Home()})
  add('Назад',campaignHub);return
 }
 sheet('Новая жизнь · '+v.chapter,Math.min(v.stage+1,v.total)+' / '+v.total)
 const bar=el('progress');bar.max=v.total;bar.value=v.stage;bar.style.cssText='width:100%;accent-color:#fed177';rows.append(bar)
 if(x.done){para('Сезон завершён · '+fmt(x.paid)+' получено');add('Первое предприятие',story74Home,primary);add('К сюжету',campaignHub);return}
 para(v.host+': «'+v.intro+'»')
 const task=para(v.task);task.dataset.story73Stage=v.stage
 const op=(t,kind,params={})=>{if(event(t,kind,params))story73Home()}
 const next=()=>{if(act({t:'day'}))story73Home()}
 const dayButton=()=>add('Следующий день',next,primary)
 const life=M.life349State(s),contact=M.social369View(s,v.region)
 const goLocal=()=>{
  if(life.region===v.region)return false
  const q=M.life349Travel(s,v.region,'bus')
  if(q?.ready)add('Вернуться · '+fmt(q.cost),()=>personalConfirm('Поездка',q.cost,()=>op('life349','travel',{to:v.region,mode:'bus'}),story73Home),primary)
  else{para('Поездка сегодня недоступна.');dayButton()}
  return true
 }
 const workAction=()=>{
  if(!team())add('Вступить в команду',()=>op('journey330','choose',{path:'team'}),primary)
  else if(done())dayButton()
  else if(s.career.role){const r=M.careerRole(s.career.role);add('Начать смену · '+fmt(M.careerPay(s,r)),()=>shift(r),primary)}
  else add('Выбрать профессию',todayWork,primary)
 }
 if(v.ready)add('Получить '+fmt(v.reward),()=>op('story449','claim73'),primary)
 else if(v.stage===0){if(!goLocal()){if(life.exploreDay===s.day)dayButton();else add('Прогуляться',()=>op('life349','explore',{kindOf:'walk'}),primary)}}
 else if(v.stage===1){if(!goLocal())add('Познакомиться · '+contact.name,()=>{if(!S().social369&&!event('social369','start'))return;op('social369','meet',{region:v.region})},primary)}
 else if(v.stage===2){if(!goLocal()){para(contact.name+': '+contact.question);if(contact.canTalk)for(const [answer,label] of contact.options.entries())add(label,()=>op('social369','talk',{region:v.region,answer}));else dayButton()}}
 else if(v.stage===3){if(!goLocal()){if(contact.canAccept)add('Принять просьбу',()=>op('social369','accept',{region:v.region}),primary);else dayButton()}}
 else if(v.stage===4){if(!team())add('Вступить в команду',()=>op('journey330','choose',{path:'team'}),primary);else{
  const roles=x.choice==='service'?['admin','maid','waiter']:['sales','manager']
  for(const id of roles){const r=M.careerRole(id);add(r.name+' · '+fmt(M.careerPay(s,r)),()=>{if(act({t:'hire43',role:id}))story73Home()})}
  add('Другие профессии',todayWork)
 }}
 else if(v.stage===5||v.stage===11){if(v.stage===11)para(Math.min(v.shifts,3)+' / 3 смен');workAction()}
 else if(v.stage===6){const q=M.life349Housing(s),cost=life.homes.includes(life.region)?q.use:q.rent;add('Оплатить жильё · '+fmt(cost),()=>personalConfirm('Жильё на сутки',cost,()=>op('life349','sleep'),story73Home),primary,s.cash<cost);add('Забронировать номер',pickHotel)}
 else if(v.stage===7){if(!goLocal()){if(contact.canFinish)add('Завершить просьбу',()=>op('social369','finish',{region:v.region}),primary);else if(s.day>contact.accepted&&life.exploreDay!==s.day)add('Пройти маршрут',()=>op('life349','explore',{kindOf:'walk'}),primary);else dayButton()}}
 else if(v.stage===8||v.stage===9){const id=v.stage===8?'snack':'rest',a=M.personal399Activities[id];if(s.personal399&&M.personal399Used(s,a.slot))dayButton();else add(a.name+' · бесплатно',()=>{if(!S().personal399&&!event('personal399','start'))return;op('personal399','activity',{id})},primary)}
 else if(v.stage===10){const q=M.personal399Course(s,x.choice);if(s.personal399&&M.personal399Used(s,'study'))dayButton();else add(q.name+' · '+fmt(q.cost),()=>personalConfirm(q.name,q.cost,()=>{if(!S().personal399&&!event('personal399','start'))return;op('personal399','study',{id:x.choice})},story73Home),primary,s.cash<q.cost)}
 else{para('Капитал '+fmt(s.cash)+' / 30 000 RC');if(M.bank279Summary(s).arrears||M.bank279Summary(s).operatingDebt||M.bank279Summary(s).workout||M.ops448Liability(s))add('Погасить задолженность',capitalBoard,primary);else workAction()}
 add('К сюжету',campaignHub)
}

function story74Home(){
 const s=S(),v=M.story74View(s),x=v.entry,b=v.firm,q=v.quote;
 if(!x){
  sheet('Первое предприятие','Сезон 2 · '+fmt(s.cash));
  para('Релекс: «Выбирай, на чём будешь зарабатывать».');
  const choose=(type,n)=>{if(event('story449','start74',{type,n}))story74Home()};
  const choices=v.choices.filter(c=>c.available).sort((a,b)=>a.required-b.required);
  for(const a of choices.slice(0,3))add(a.name+' · '+fmt(a.required),()=>choose(a.type,0));
  if(choices.length>3)compactMore(choices.slice(3).map(a=>[a.name+' · '+fmt(a.required),()=>choose(a.type,0)]),'Другие предприятия');
  if(v.existing.length)compactMore(v.existing.map(a=>[a.name+' · '+M.life349Regions[a.region].name,()=>choose(a.type,a.n)]),'Мои предприятия');
  para('Стоимость входа с резервом. Начало истории бесплатно.');
  add('Назад',campaignHub);return;
 }
 sheet(v.chapter,'Первое предприятие · '+Math.min(v.stage+1,v.total)+' / '+v.total);
 const bar=el('progress');bar.max=v.total;bar.value=v.stage;bar.style.cssText='width:100%;accent-color:#fed177';rows.append(bar);
 para(q.name+' · '+M.life349Regions[v.region].name);
 const op=(t,kind,params={})=>{if(event(t,kind,params))story74Home()},next=()=>{if(act({t:'day'}))story74Home()};
 const workAction=(cls=primary)=>{
  if(!team())add('Вступить в команду',()=>op('journey330','choose',{path:'team'}),cls);
  else if(done()){if(cls===primary)add('Следующий день',next,primary)}
  else if(s.career.role){const r=M.careerRole(s.career.role);add('Начать смену · '+fmt(M.careerPay(s,r)),()=>shift(r),cls)}
  else add('Выбрать профессию',todayWork,cls);
 };
 if(x.done){para('История завершена · '+fmt(x.paid)+' получено');add('Борьба за клиентов',story75Home,primary);if(b)add('Управлять предприятием',()=>firmManage(b.n));add('К сюжету',campaignHub);return}
 para(v.host+': «'+v.intro+'»');const task=para(v.task);task.dataset.story74Stage=v.stage;
 if(v.conflict)para('Предприятие продано. Можно выбрать другое.');
 else if(v.ready)add('Получить '+fmt(v.reward),()=>op('story449','claim74'),primary);
 else if(!v.clean){add('Погасить задолженность',capitalBoard,primary);workAction('');}
 else if(v.stage===0||v.stage===1){
  para('Капитал '+fmt(s.cash)+' / '+fmt(q.required));
  if(v.stage===0||s.cash<q.required)workAction();
  else if(M.life349State(s).region!==v.region){const trip=M.life349Travel(s,v.region,'bus');if(trip?.ready)add('Поехать в регион · '+fmt(trip.cost),()=>personalConfirm('Поездка',trip.cost,()=>op('life349','travel',{to:v.region,mode:'bus'}),story74Home),primary);else add('Следующий день',next,primary)}
  else {const reason=firmQuote(x.type).reason;if(reason)para(reason);add('Открыть · '+fmt(q.entry),()=>personalConfirm('Открытие предприятия',q.entry,()=>{if(S().cash<q.required||firmQuote(x.type).reason)return story74Home();if(!M.biz379State(S())&&!event('biz379','start'))return;op('biz379','open',{type:x.type})},story74Home),primary,!!reason)}
 }
 else if(!b.active)add('Возобновить работу',()=>op('biz379','pause',{n:b.n}),primary);
 else if(v.stage===2){para('Продажи '+x.clients);add('Следующий день',next,primary);workAction('')}
 else if(v.stage===3){
  para('Продажи '+x.clients);
  add('Выбрать тариф',story74Prices,primary);
  add('Реклама · 12 000 RC',()=>personalConfirm('Рекламная кампания',12000,()=>op('biz379','campaign',{n:b.n}),story74Home),'',b.adsEnd>s.day||s.cash<12000);
  if(x.type==='clean'||M.biz379Types[x.type].field)add('Договор на 90 суток · 5 000 RC',()=>personalConfirm('Долгосрочный договор',5000,()=>op('biz379','contract',{n:b.n}),story74Home),'',b.contractEnd>s.day||s.cash<5000);
  if(s.cash<12000)workAction('');
 }
 else if(v.stage===4){
  para('Прибыльные сутки '+Math.min(7,x.profitDays)+'/7 · продажи '+x.clients);
  para('Результат стратегии '+fmt(x.net-x.cost)+' · прогноз сегодня '+fmt(M.biz379Daily(s,b).net));
  add('Следующий день',next,primary);workAction('');add('Изменить тариф',story74Prices);
 }
 if(b&&!v.conflict)add('Управлять предприятием',()=>firmManage(b.n));
 compactMore([['Сменить предприятие',()=>{sheet('Сменить предприятие?');para('Предприятие и расходы сохранятся.');add('Подтвердить',()=>op('story449','abandon74'),primary);add('Отмена',story74Home)}]],'Ещё');
 add('К сюжету',campaignHub);
}
function story74Prices(){
 const s=S(),v=M.story74View(s),b=v.firm;if(!b?.active||![3,4].includes(v.stage))return story74Home();
 sheet('Тариф',v.quote.name);
 for(const rate of [80,90,100,110,120]){const r=M.biz379Daily(s,{...b,rate});add(fmt(r.price)+' · прогноз '+fmt(r.net)+(b.rate===rate?' · текущий':''),()=>{if(b.rate===rate){if(v.stage===3&&event('story449','keep74'))story74Home();else story74Home()}else if(event('biz379','price',{n:b.n,rate}))story74Home()},b.rate===rate?primary:'')}
 add('Назад',story74Home);
}

function story75Home(){
 const s=S(),v=M.story75View(s),x=v.entry,b=v.firm;
 if(!x){
  sheet('Борьба за клиентов','Сезон 2 · Конкуренция');
  para('Релекс: «На рынке появился соперник. Как удержим клиентов?»');
  for(const a of v.choices)add(a.name+' · '+M.life349Regions[a.region].name,()=>{if(event('story449','start75',{n:a.n}))story75Home()},primary);
  if(!v.choices.length)add('Открыть предприятие',story74Home,primary);
  add('К сюжету',campaignHub);return;
 }
 sheet('Борьба за клиентов',Math.min(v.stage+1,3)+' / 3 · '+(v.name||'Предприятие'));
 const bar=el('progress');bar.max=3;bar.value=v.stage;bar.style.cssText='width:100%;accent-color:#fed177';rows.append(bar);
 const op=(t,kind,params={})=>{if(event(t,kind,params))story75Home()},next=()=>{if(act({t:'day'}))story75Home()};
 if(x.done){para('Конкурентное испытание завершено · '+fmt(x.paid)+' получено');add('Первый кризис',story76Home,primary);if(b)add('Управлять предприятием',()=>firmManage(b.n));add('К сюжету',campaignHub);return}
 const task=para(v.task);task.dataset.story75Stage=v.stage;
 if(v.conflict)para('Предприятие продано. Можно выбрать другое.');
 else if(v.ready)add('Получить '+fmt(v.reward),()=>op('story449','claim75'),primary);
 else if(!v.clean)add('Погасить задолженность',capitalBoard,primary);
 else if(!b.active)add('Возобновить работу',()=>op('biz379','pause',{n:b.n}),primary);
 else if(v.stage===0){para('Релекс: «Спрос на обычные продажи снизился на 28%. Посмотрим итог дня».');add('Следующий день',next,primary)}
 else if(v.stage===1){
  para('Продажи '+x.first.clients+' · результат '+fmt(x.first.net));
  add('Доступные цены',()=>story75Respond('price'),primary);
  add('Реклама · '+fmt(b.adsEnd>s.day?0:12000),()=>story75Respond('ads'));
  add(b.staff75?'Работать с сотрудником':'Нанять администратора · '+fmt(3000),()=>story75Respond('staff'));
 }else{
  const q=M.biz379Daily(s,b);
  para('Прибыльные сутки '+Math.min(7,x.days)+'/7 · результат '+fmt(x.net-x.cost));
  para('Прогноз сегодня '+fmt(q.net)+(q.staff?' · зарплата '+fmt(q.staff):''));
  add('Следующий день',next,primary);
  compactMore([['Доступные цены',()=>story75Respond('price')],['Реклама',()=>story75Respond('ads')],['Работа с сотрудником',()=>story75Respond('staff')]],'Сменить стратегию');
 }
 if(team()&&!done()&&s.career.role){const r=M.careerRole(s.career.role);add('Начать смену · '+fmt(M.careerPay(s,r)),()=>shift(r))}
 if(b)add('Управлять предприятием',()=>firmManage(b.n));
 compactMore([['Прекратить историю',()=>{sheet('Прекратить историю?');para('Расходы и нанятый сотрудник сохранятся.');add('Подтвердить',()=>op('story449','abandon75'),primary);add('Отмена',story75Home)}]],'Ещё');
 add('К сюжету',campaignHub);
}
function story75Respond(choice){
 const s=S(),v=M.story75View(s),b=v.firm;if(!b?.active||![1,2].includes(v.stage))return story75Home();
 const respond=()=>{if(event('story449','respond75',{choice}))story75Home()};
 if(choice==='price'){
  sheet('Доступные цены',v.name);
  for(const rate of [80,90,100]){const q=M.biz379Daily(s,{...b,rate});add(fmt(q.price)+' · '+rate+'%',()=>{if(b.rate===rate||event('biz379','price',{n:b.n,rate}))respond()},rate===100?primary:'')}
  add('Назад',story75Home);return;
 }
 if(choice==='ads'){
  if(b.adsEnd>s.day)return respond();
  return personalConfirm('Реклама на 30 суток',12000,()=>{if(event('biz379','campaign',{n:b.n}))respond()},story75Home);
 }
 if(b.staff75)return respond();
 sheet('Администратор клиентов','Найм '+fmt(3000)+' · зарплата '+fmt(450)+'/сутки');
 para('Резерв на 15 суток: '+fmt(6750));
 add('Нанять · '+fmt(3000),()=>{if(event('story449','hire75',{n:b.n}))respond()},primary,s.cash<9750||!v.clean);
 add('Отмена',story75Home);
}
function story75Personnel(n){
 const s=S(),b=M.biz379State(s)?.firms.find(f=>f.n===n);if(!b)return firmPortfolio();
 sheet('Сотрудники',M.biz379Types[b.type].name);
 if(b.staff75){para('Администратор клиентов · '+fmt(450)+'/сутки');para('Спрос +8%. Зарплата начисляется и при остановке предприятия.');add('Уволить сотрудника',()=>{sheet('Уволить сотрудника?');add('Подтвердить',()=>{if(event('story449','dismiss75',{n}))story75Personnel(n)},primary);add('Отмена',()=>story75Personnel(n))})}
 else {para('Администратор клиентов · спрос +8%');para('Найм '+fmt(3000)+' · зарплата '+fmt(450)+'/сутки');para('Резерв '+fmt(6750));add('Нанять · '+fmt(3000),()=>personalConfirm('Нанять администратора',3000,()=>{if(event('story449','hire75',{n}))story75Personnel(n)},()=>story75Personnel(n)),primary,!b.active||s.cash<9750||!M.story75View(s).clean)}
 add('Назад',()=>firmManage(n));
}

function story76Home(){
 const s=S(),v=M.story76View(s),x=v.entry,b=v.firm;
 if(!x){
  sheet('Первый кризис','Сезон 2 · Испытание бизнеса');
  para('Релекс: «Спрос падает. Хватит ли твоего резерва?»');
  if(s.campaign75&&!s.campaign75.done)add('Завершить конкурентное испытание',story75Home,primary);
  else for(const a of v.choices)add(a.name+' · '+M.life349Regions[a.region].name,()=>{if(event('story449','start76',{n:a.n}))story76Home()},primary);
  if(!v.choices.length)add('Открыть предприятие',story74Home,primary);
  add('К сюжету',campaignHub);return;
 }
 sheet('Первый кризис',Math.min(v.stage+1,4)+' / 4 · '+(v.name||'Предприятие'));
 const bar=el('progress');bar.max=4;bar.value=v.stage;bar.style.cssText='width:100%;accent-color:#fed177';rows.append(bar);
 const op=(t,kind,params={})=>{if(event(t,kind,params))story76Home()},next=()=>{if(act({t:'day'}))story76Home()};
 if(x.done){para('Кризис преодолён · '+fmt(x.paid)+' получено');add('Первая гостиница',story77Home,primary);if(b)add('Управлять предприятием',()=>firmManage(b.n));add('К сюжету',campaignHub);return}
 const task=para(v.task);task.dataset.story76Stage=v.stage;
 if(v.conflict){para('Предприятие продано.');add('Выбрать другое предприятие',()=>op('story449','abandon76'),primary)}
 else if(v.ready)add('Получить '+fmt(v.reward),()=>op('story449','claim76'),primary);
 else if(!v.clean)add('Погасить задолженность',capitalBoard,primary);
 else if(v.stage===0){para('Лекси: «Обычных клиентов станет на 35% меньше в ближайшие 14 суток».');add('Следующий день',next,primary)}
 else if(v.stage===1){
  para('Оборудование сломалось. Что делать?');
  add('Срочный ремонт · '+fmt(12000),()=>personalConfirm('Ремонт сегодня',12000,()=>op('story449','repair76',{choice:'fast'}),story76Home),primary,s.cash<12000);
  add('Обычный ремонт · '+fmt(5000),()=>personalConfirm('Ремонт за 4 суток',5000,()=>op('story449','repair76',{choice:'slow'}),story76Home),'',s.cash<5000);
  para('До ремонта обычные продажи ограничены ещё на 35%.');
  if(s.cash<5000&&!team())add('Следующий день',next);
 }else{
  const q=M.biz379Daily(s,b);para('Результат кризиса '+fmt(x.net-x.cost)+' · прогноз сегодня '+fmt(q.net));
  if(v.stage===2)para('До восстановления спроса '+Math.max(0,x.start+14-s.day)+' суток · ремонт '+Math.max(0,x.repairEnd-s.day)+' суток');
  else para('Прибыльные сутки '+Math.min(7,x.days)+'/7 · покрыть расходы '+fmt(Math.max(0,x.cost-x.net)));
  if(!b.active)add('Возобновить работу',()=>op('biz379','pause',{n:b.n}),primary);
  else add('Следующий день',next,primary);
 }
 if(team()&&s.career.role){if(!done()){const r=M.careerRole(s.career.role);add('Начать смену · '+fmt(M.careerPay(s,r)),()=>shift(r))}else if(v.stage===1||!v.clean)add('Следующий день',next)}
 else if(team()&&!done())add('Выбрать профессию',todayWork);
 else if(!team())add('Вступить в команду',()=>op('journey330','choose',{path:'team'}));
 if(b)add('Управлять предприятием',()=>firmManage(b.n));
 add('К сюжету',campaignHub);
}

function story77Home(){
 const s=S(),v=M.story77View(s,true),x=v.entry,c=v.contract,q=v.quote;
 if(!x){
  sheet('Первая гостиница','Сезон 3 · Аренда');
  para('Релекс: «Выбирай гостиницу с запасом денег на несезон».');
  const choose=a=>{if(event('story449','start77',{id:a.id}))story77Home()};
  if(s.campaign76&&!s.campaign76.done)add('Завершить кризис',story76Home,primary);
  else{
   const label=a=>a.name+' · '+(a.existing?'твоя аренда':fmt(a.required)+' резерв');
   for(const a of v.choices.slice(0,3))add(label(a),()=>choose(a));
   if(v.choices.length>3)compactMore(v.choices.slice(3).map(a=>[label(a),()=>choose(a)]),'Другие гостиницы');
   if(!v.choices.length)para('Нет доступных договоров аренды.');
   para('Расчётный резерв включает запас 50 000 RC. Деньги остаются в кошельке.');
  }
  add('К сюжету',campaignHub);return;
 }
 const name=M.econ229Data[x.id].name,id=x.id;
 sheet('Первая гостиница',Math.min(v.stage+1,v.total)+' / '+v.total+' · '+name);
 const bar=el('progress');bar.max=v.total;bar.value=v.stage;bar.style.cssText='width:100%;accent-color:#fed177';rows.append(bar);
 const op=(t,kind,params={})=>{if(event(t,kind,params))story77Home()},next=()=>{if(act({t:'day'}))story77Home()};
 const workAction=()=>{if(!team())add('Вступить в команду',()=>op('journey330','choose',{path:'team'}));else if(!done()&&s.career.role){const r=M.careerRole(s.career.role);add('Начать смену · '+fmt(M.careerPay(s,r)),()=>shift(r))}else if(!done())add('Выбрать профессию',todayWork);};
 const office=()=>{if(M.econ229Open(s,id))return true;story77Visit(id);return false};
 if(x.done){para('История завершена · '+fmt(x.paid)+' получено');add('Гостиничная сеть',story78Home,primary);if(c)add('Управлять гостиницей',()=>hotelControl(id));add('К сюжету',campaignHub);return}
 const task=para(v.task);task.dataset.story77Stage=v.stage;
 if(v.conflict)para('Договор больше не действует. Выбери другой объект.');
 else if(v.ready)add('Получить '+fmt(v.reward),()=>op('story449','claim77'),primary);
 else if(!v.clean){add('Погасить задолженность',capitalBoard,primary);add('Следующий день',next);workAction()}
 else if(v.stage===0){story77Visit(id);workAction()}
 else if(v.stage===1&&office()){
  para('Собственник: «Аренда на 365 суток. Какую ценовую политику выберешь?»');
  add('Доступные цены · 70–100%',()=>op('story449','agree77',{choice:'value'}),primary);
  add('Повышенный тариф · 110–140%',()=>op('story449','agree77',{choice:'premium'}));
 }
 else if(v.stage===2){
  para('Капитал '+fmt(s.cash)+' / '+fmt(q.required));para('Прогноз за год '+fmt(q.annual)+' · не гарантия дохода');
  if(s.cash<q.required){add('Следующий день',next,primary);workAction()}
  else if(office()){
   if(q.viaTender)add('Участвовать в тендере',()=>portal('hotel',id),primary);
   else add('Подписать договор',()=>{sheet('Аренда · '+name,'365 суток');para('Аренда в год '+fmt(M.econ229Data[id].rent)+' · резерв '+fmt(q.required)+' остаётся в кошельке.');add('Подтвердить аренду',()=>{const live=M.story77View(S());if(live.quote&&S().cash>=live.quote.required)op('econ229','sign',{id,mode:'lease'});else story77Home()},primary);add('Отмена',story77Home)},primary);
  }
 }
 else if(v.stage===3&&office()){
  if(!c.ops239)add('Включить динамическое управление',()=>op('ops239','activate',{id}),primary);
  else add('Включить учёт эксплуатации',()=>op('ops448','enable',{id}),primary);
 }
 else if(v.stage===4&&office())add('Выбрать тариф',story77Prices,primary);
 else if(v.stage>=5){
  para('Прибыльные сутки '+Math.min(7,x.profitDays)+'/7 · результат '+fmt(x.net));
  if(c?.ops448?.deferDay===s.day)add('Отменить отсрочку',()=>op('ops448','cancelDefer',{id}),primary);
  else add('Следующий день',next,primary);
  add('Изменить тариф',story77Prices);workAction();
 }
 if(c)add('Управлять гостиницей',()=>hotelControl(id));
 compactMore([['Сменить объект',()=>{sheet('Сменить объект?');para('Договор и расходы сохранятся.');add('Подтвердить',()=>op('story449','abandon77'),primary);add('Отмена',story77Home)}]],'Ещё');
 add('К сюжету',campaignHub);
}
function story77Visit(id,back=story77Home){
 const s=S(),op=(t,kind,p={})=>{if(event(t,kind,p))back()},next=()=>{if(act({t:'day'}))back()};
 if(!s.city179?.enabled){add('Открыть город',()=>op('city179','start'),primary);return}
 if(s.city179.place!==id){
  const route=story77Route(s,id),hop=route?.[0];
  if(!hop){para('Прямой маршрут недоступен. Выбери другой объект.');return}
  const q=M.cityQuote179(s,hop.to,hop.mode);
  if(q&&s.city179.minutes+q.minutes<=1440&&s.cash>=q.cost)add('Поехать · '+M.cityPlaces179[hop.to].name+' · '+fmt(q.cost),()=>personalConfirm('Поездка',q.cost,()=>op('city179','travel',hop),back),primary);
  else add('Следующий день',next,primary);return;
 }
 const zones=M.grace199Zones(id)||{},state=M.grace199State(s).hotels[id],zone=Object.keys(zones).find(k=>!state?.done.includes(k));
 if(!zone){para('Нет доступных заданий гостиницы.');return}
 if(s.city179.minutes+15>1440){add('Следующий день',next,primary);return}
 if(state?.zone!==zone)add('Осмотреть гостиницу',()=>op('grace199','visit',{hotel:id,zone}),primary);
 else {const z=zones[zone];para(z.task);for(const [answer,label] of z.options.entries())add(label,()=>op('grace199','answer',{hotel:id,zone,answer}));}
}
function story77Route(s,id){
 const from=s.city179.place,queue=[{place:from,path:[]}],seen=new Set([from]);
 for(let j=0;j<queue.length;j++){
  const a=queue[j];if(a.place===id)return a.path;
  for(const to of Object.keys(M.cityPlaces179)){if(seen.has(to))continue;const copy={...s,city179:{...s.city179,place:a.place}};const mode=M.cityQuote179(copy,to,'bus')?'bus':M.cityQuote179(copy,to,'flight')?'flight':null;if(!mode)continue;seen.add(to);queue.push({place:to,path:[...a.path,{to,mode}]});}
 }
 return null;
}
function story77Prices(){
 const s=S(),v=M.story77View(s),c=v.contract,x=v.entry;if(!c?.ops239||!x)return story77Home();
 if(!M.econ229Open(s,x.id)){sheet('Прибудь в гостиницу');story77Visit(x.id);add('Назад',story77Home);return}
 sheet('Тариф',M.econ229Data[x.id].name);
 for(const value of (x.choice==='value'?[70,80,90,100]:[110,120,130,140])){
  const copy=structuredClone(s),contract=M.econ229State(copy).contracts[x.id];contract.ops239.price=value;const r=M.econ229Daily(copy,x.id,contract);
  add(value+'% · прогноз '+fmt(r.amount)+(c.ops239.price===value?' · текущий':''),()=>{if(c.ops239.price===value){if(v.stage===4&&event('story449','keep77'))story77Home();else story77Home()}else if(event('ops239','policy',{id:x.id,what:'price',value}))story77Home()});
 }
 add('Назад',story77Home);
}

function story78Home(){
 const s=S(),v=M.story78View(s,true),x=v.entry;
 if(!x){
  sheet('Гостиничная сеть','Сезон 3 · Два региона');
  para('Релекс: «Теперь развиваем сеть, а не один отель».');
  if(s.campaign77&&!s.campaign77.done)add('Завершить первую гостиницу',story77Home,primary);
  else if(!v.firsts.length)add('Арендовать первую гостиницу',story77Home,primary);
  else for(const a of v.firsts)add(a.name+' · '+M.life349Regions[a.region].name,()=>story78Choose(a.id));
  add('К сюжету',campaignHub);return;
 }
 sheet('Гостиничная сеть',Math.min(v.stage+1,v.total)+' / '+v.total);
 const bar=el('progress');bar.max=v.total;bar.value=v.stage;bar.style.cssText='width:100%;accent-color:#fed177';rows.append(bar);
 const op=(t,kind,params={})=>{if(event(t,kind,params))story78Home()},next=()=>{if(act({t:'day'}))story78Home()};
 for(const a of v.hotels)para(a.name+' · '+(!a.active?'нет договора':a.leader?'управляющий назначен':a.ops?'учёт включён':'договор действует'));
 if(x.done){para('Сеть создана · '+fmt(x.paid)+' получено');add('Репутация сети',story79Home,primary);add('Свой отель',story72Home);add('Управлять сетью',hotelPortfolio);add('К сюжету',campaignHub);return}
 const task=para(v.task);task.dataset.story78Stage=v.stage;
 if(v.conflict)para('Один из договоров больше не действует. Продли его или выбери другие отели.');
 else if(v.ready)add('Получить '+fmt(v.reward),()=>op('story449','claim78'),primary);
 else if(!v.clean){add('Погасить задолженность',capitalBoard,primary);add('Следующий день',next)}
 else if(v.stage===0){
  const q=v.offer,id=x.second;
  if(!q)para('Договор временно недоступен.');
  else{para('Капитал '+fmt(s.cash)+' / '+fmt(q.required));
   if(s.cash<q.required)add('Следующий день',next,primary);
   else if(!M.econ229Open(s,id))story77Visit(id,story78Home);
   else if(q.viaTender)add('Участвовать в тендере',()=>portal('hotel',id),primary);
   else add('Подписать второй договор',()=>{sheet('Аренда · '+q.name,'365 суток');para('Резерв '+fmt(q.required)+' остаётся в кошельке.');add('Подтвердить аренду',()=>{const live=M.story78View(S());if(live.offer&&S().cash>=live.required)op('econ229','sign',{id,mode:'lease'});else story78Home()},primary);add('Отмена',story78Home)},primary);
  }
 }
 else if(v.hotels.some(a=>!a.ops||!a.leader)){
  const a=v.hotels.find(a=>!a.ops)||v.hotels.find(a=>!a.leader);add((a.ops?'Назначить управляющего · ':'Настроить учёт · ')+a.name,()=>story78Staff(a.id),primary);
 }
 else if(v.stage===3){
  para('Резерв сети '+fmt(s.cash)+' / '+fmt(v.reserve));
  add('Сохранить резерв',()=>op('story449','plan78',{choice:'reserve'}),primary,s.cash<v.reserve);
  add(v.supplier?'Работать со своей поставкой':'Подключить свою поставку',()=>v.supplier?op('story449','plan78',{choice:'supplier'}):story78Supply());
  if(s.cash<v.reserve)add('Следующий день',next,primary);
 }
 else{para('Прибыльные сутки '+Math.min(7,x.days)+'/7 · результат '+fmt(x.net));para('Резерв '+fmt(s.cash)+' / '+fmt(v.reserve));if(x.choice==='supplier'&&!v.supplier)add('Восстановить поставку',story78Supply,primary);else add('Следующий день',next,primary);compactMore([['Стратегия: резерв',()=>op('story449','plan78',{choice:'reserve'})],['Своя поставка',()=>v.supplier?op('story449','plan78',{choice:'supplier'}):story78Supply()]],'Сменить стратегию');}
 if(team()&&!done()&&s.career.role){const r=M.careerRole(s.career.role);add('Начать смену · '+fmt(M.careerPay(s,r)),()=>shift(r))}else if(team()&&!done())add('Выбрать профессию',todayWork);else if(!team())add('Вступить в команду',()=>op('journey330','choose',{path:'team'}));
 compactMore(v.hotels.map(a=>[a.name,()=>hotelControl(a.id)]).concat([['Сменить отели',()=>{sheet('Сменить отели?');para('Договоры и расходы сохранятся.');add('Подтвердить',()=>op('story449','abandon78'),primary);add('Отмена',story78Home)}]]),'Ещё');
 add('К сюжету',campaignHub);
}
function story78Choose(first){
 const s=S(),v=M.story78View(s,true,first);if(v.entry)return story78Home();
 sheet('Второй отель',M.econ229Data[first].name+' · другой регион');
 const choose=a=>{if(event('story449','start78',{first,second:a.id}))story78Home()};
 const label=a=>a.name+' · '+(a.existing?'действующий договор':fmt(a.required)+' резерв');
 for(const a of v.seconds.slice(0,4))add(label(a),()=>choose(a));
 if(v.seconds.length>4)compactMore(v.seconds.slice(4).map(a=>[label(a),()=>choose(a)]),'Другие гостиницы');
 if(!v.seconds.length)para('Нет доступных объектов в другом регионе.');
 add('Назад',story78Home);
}
function story78Staff(id){
 const s=S(),v=M.story78View(s),a=v.hotels.find(h=>h.id===id),c=a?.contract;if(!c)return story78Home();
 sheet('Штат · '+a.name);
 const op=(t,kind,p={})=>{if(event(t,kind,{id,...p}))story78Staff(id)};
 if(!M.econ229Open(s,id)){story77Visit(id,()=>story78Staff(id));add('Назад',story78Home);return}
 if(!c.ops239)add('Включить динамическое управление',()=>op('ops239','activate'),primary);
 else if(!c.ops448)add('Включить учёт эксплуатации',()=>op('ops448','enable'),primary);
 else if(!c.hr249)add('Открыть кадровый учёт',()=>op('hr249','activate'),primary);
 else if(!a.leader){
  const p=c.hr249.people.find(p=>p.role===0&&p.leader)||c.hr249.people.find(p=>p.role===0);
  if(!p)add('Нанять управляющего · '+fmt(3000),()=>personalConfirm('Нанять управляющего',3000,()=>op('hr249','hire',{role:0,fte:0.5}),()=>story78Staff(id)),primary,s.cash<3000);
  else if(p.skill<2)add('Обучить управляющего · '+fmt(5000),()=>personalConfirm('Обучение управляющего',5000,()=>op('hr249','train',{n:p.n}),()=>story78Staff(id)),primary,s.cash<5000);
  else if(!p.leader)add('Назначить руководителя',()=>op('hr249','promote',{n:p.n}),primary);
  else add('Делегировать графики',()=>op('hr249','delegate',{value:true}),primary);
 }else{para('Управляющий назначен. ФОТ учитывается в расходах отеля.');add('Продолжить сюжет',story78Home,primary)}
 add('Назад',story78Home);
}
function story78Supply(id=null){
 const s=S(),v=M.story78View(s);if(!v.entry)return story78Home();
 sheet('Свои поставки','Выбери отель');
 if(!id){for(const a of v.hotels.filter(h=>h.ops))add(a.name,()=>story78Supply(a.id));add('Назад',story78Home);return}
 const a=v.hotels.find(h=>h.id===id);if(!a?.ops)return story78Home();
 const region=a.region,op=(t,kind,p={})=>{if(event(t,kind,p))story78Supply(id)};
 for(const b of (M.biz379State(s)?.firms||[]).filter(f=>M.biz379Eligible(s,f,id))){
  if(b.hotel===id&&b.active)add('Выбрать · '+M.biz379Types[b.type].name,()=>{if(event('story449','plan78',{choice:'supplier'}))story78Home()},primary,s.cash<v.reserve);
  else if(!b.hotel&&b.active)add('Подключить · '+M.biz379Types[b.type].name,()=>op('biz379','link',{n:b.n,hotel:id}));
 }
 if(M.life349State(s).region!==region){const q=M.life349Travel(s,region,'bus');if(q?.ready)add('Поехать в регион · '+fmt(q.cost),()=>personalConfirm('Поездка',q.cost,()=>op('life349','travel',{to:region,mode:'bus'}),()=>story78Supply(id)));else add('Следующий день',()=>{if(act({t:'day'}))story78Supply(id)});}
 else for(const type of ['laundry','supply']){const q=firmQuote(type);add('Открыть · '+q.d.name+' · '+fmt(q.d.entry),()=>personalConfirm(q.d.name,q.d.entry,()=>{if(S().cash<q.required+v.reserve)return story78Supply(id);if(!M.biz379State(S())&&!event('biz379','start'))return;op('biz379','open',{type})},()=>story78Supply(id)),'',!!q.reason||s.cash<q.required+v.reserve)}
 para('Поставка должна реально снижать расходы отеля. Резерв сети — '+fmt(v.reserve)+'.');add('Назад',story78Home);
}

function story79Home(){
 const s=S(),v=M.story79View(s,true),x=v.entry;
 if(!x){
  sheet('Репутация сети','Сезон 3 · Групповой заезд');
  para('Лекси: «Организатор ищет отель для небольшой группы. Покажем, как мы работаем?»');
  for(const a of v.choices)add(a.name,()=>{if(event('story449','start79',{id:a.id}))story79Home()});
  if(!v.choices.length)add('Создать гостиничную сеть',story78Home,primary);
  add('К сюжету',campaignHub);return;
 }
 sheet('Репутация сети',Math.min(v.stage+1,v.total)+' / '+v.total+' · '+v.name);
 const bar=el('progress');bar.max=v.total;bar.value=v.stage;bar.style.cssText='width:100%;accent-color:#fed177';rows.append(bar);
 const op=(t,kind,p={})=>{if(event(t,kind,p))story79Home()},next=()=>{if(act({t:'day'}))story79Home()};
 if(x.done){para('Проверка пройдена · '+fmt(x.paid)+' получено');add('Большие переговоры',story80Home,primary);add('Управлять гостиницей',()=>hotelControl(x.id));add('К сюжету',campaignHub);return}
 const task=para(v.task);task.dataset.story79Stage=v.stage;
 if(v.conflict)para('Договор гостиницы больше не действует.');
 else if(v.ready){para('Оценка '+x.result.average.toFixed(1)+' / 5 · оплачено '+fmt(x.result.paid));add('Получить '+fmt(v.reward),()=>op('story449','claim79'),primary)}
 else if(!v.clean){add('Погасить задолженность',capitalBoard,primary);add('Следующий день',next)}
 else if(v.stage===0){
  const c=M.econ229State(s).contracts[x.id];
  if(!c?.ops239){if(!M.econ229Open(s,x.id))story77Visit(x.id,story79Home);else add('Включить динамическое управление',()=>op('ops239','activate',{id:x.id}),primary)}
  else if(!s.guest309)add('Открыть журнал бронирований',()=>op('guest309','start'),primary);
  else add('Включить ресепшен',()=>op('guest309','enable',{id:x.id}),primary);
 }
 else if(v.stage===1){
  para('Три ночи · оценки не ниже 4/5.');
  for(const q of v.offers)add(q.count+' номера · '+fmt(q.gross),()=>{sheet('Групповой заезд','День '+q.from+' – '+(q.from+q.stay));para(q.count+' номера × 3 ночи · ожидаемая выручка '+fmt(q.gross));add('Подтвердить бронь',()=>op('guest309','group',{id:x.id,from:q.from,stay:3,count:q.count}),primary);add('Отмена',story79Home)},q.count===3?primary:'');
  if(!v.offers.length){para('Нет свободных номеров на три ночи.');add('Следующий день',next,primary)}
 }
 else if(v.retry){para('Проверка не пройдена. '+x.result.resolved+' из '+x.ids.length+' просьб выполнено.');add('Принять новую группу',()=>op('story449','retry79'),primary)}
 else{
  const active=v.guests.filter(b=>['booked','inhouse'].includes(b.status)),served=v.guests.filter(b=>b.resolved).length;
  para('Заезд: день '+x.from+' · выезд: '+x.to+' · просьбы '+served+'/'+x.ids.length);
  for(const b of v.guests)para(b.room+' · '+(b.resolved?'просьба выполнена':b.status==='cancelled'?'отменено':b.status==='departed'?'выезд · '+b.review+'/5':b.request));
  const b=active.find(b=>!b.resolved&&b.from<=s.day&&s.day<b.to&&b.hotel===x.id);
  if(b)add('Помочь гостю · '+b.room+' · '+fmt(100),()=>personalConfirm('Просьба гостя',100,()=>op('guest309','resolve',{n:b.n}),story79Home),primary,s.cash<100);
  add('Следующий день',next,b?'':primary);
 }
 if(team()&&!done()&&s.career.role){const r=M.careerRole(s.career.role);add('Начать смену · '+fmt(M.careerPay(s,r)),()=>shift(r))}
 if(v.stage>0)add('Журнал бронирований',()=>portal('guest',x.id));
 compactMore([['Управление гостиницей',()=>hotelControl(x.id)],['Прекратить историю',()=>{sheet('Прекратить историю?');para('Брони и расходы сохранятся.');add('Подтвердить',()=>op('story449','abandon79'),primary);add('Отмена',story79Home)}]],'Ещё');
 add('К сюжету',campaignHub);
}

function story80Home(){
 const s=S(),v=M.story80View(s,true),x=v.entry;
 if(!x){
  sheet('Большие переговоры','Сезон 3 · Тендеры');
  para('Релекс: «Выиграй договор у конкурентов, а затем докажи его прибыльность».');
  if(s.campaign79&&!s.campaign79.done)add('Завершить проверку репутации',story79Home,primary);
  else if(!v.choices.length)add('Создать гостиничную сеть',story78Home,primary);
  else{
   const options=v.choices.map(a=>[a.name+' · '+(M.life349Regions[a.region]?.name||a.region),()=>story80Choose(a)]);
   for(const [label,fn] of options.slice(0,4))add(label,fn);
   if(options.length>4)compactMore(options.slice(4),'Другие гостиницы');
  }
  add('К сюжету',campaignHub);return;
 }
 sheet('Большие переговоры',Math.min(v.stage+1,v.total)+' / '+v.total+' · '+v.name);
 const bar=el('progress');bar.max=v.total;bar.value=v.stage;bar.style.cssText='width:100%;accent-color:#fed177';rows.append(bar);
 const op=(t,kind,p={})=>{if(event(t,kind,p))story80Home()},next=()=>{if(act({t:'day'}))story80Home()};
 if(x.done){para('Тендерная история завершена · '+fmt(x.paid)+' получено');add('Свой отель',story72Home,primary);if(v.contract)add('Управлять гостиницей',()=>hotelControl(x.id));add('К сюжету',campaignHub);return}
 const task=para(v.task);task.dataset.story80Stage=v.stage;
 if(v.conflict)para('Договор изменился или больше не действует. Выбери другой объект.');
 else if(v.ready)add('Получить '+fmt(v.reward),()=>op('story449','claim80'),primary);
 else if(!v.clean){add('Погасить задолженность',capitalBoard,primary);add('Следующий день',next)}
 else if(v.stage===0)add('Открыть конкуренцию',()=>op('network269','start'),primary);
 else if(v.stage===1){add('Исследовать регион · '+fmt(v.scoutCost),()=>personalConfirm('Исследование региона',v.scoutCost,()=>op('network269','scout',{region:v.region}),story80Home),primary,s.cash<v.scoutCost);if(s.cash<v.scoutCost)add('Следующий день',next)}
 else if(v.stage===2)story77Visit(x.id,story80Home);
 else if(v.stage===3){
  const q=v.quotes[0],labels={sales:'Продажи',service:'Сервис',cost:'Экономика'};
  if(q){para('Соперник: '+(q.best?.name||'нет')+' · '+(q.best?.score||0)+' баллов');para('Взнос '+fmt(q.cost)+' · вход '+fmt(q.price)+' · резерв '+fmt(q.reserve));}
  if(x.losses)para('Проиграно: '+x.losses+' · расходы на заявки '+fmt(x.bidCost));
  if(!M.econ229Open(s,x.id))story77Visit(x.id,story80Home);
  else{
   for(const q of v.quotes)add(labels[q.plan]+' · '+q.score+' баллов',()=>{sheet('Подать предложение',v.name+' · '+labels[q.plan]);para('Взнос '+fmt(q.cost)+' не возвращается. При победе дополнительно списывается '+fmt(q.price)+'.');para('Резерв '+fmt(q.reserve)+' остаётся в кошельке.');add('Подтвердить заявку',()=>op('network269','bid',{id:x.id,mode:x.mode,plan:q.plan}),primary);add('Отмена',story80Home)},'',!q.ready);
   if(q?.reason){para(q.reason);add('Следующий день',next,primary)}
   else if(v.quotes.every(a=>!a.win)){para('Нужны более сильные позиции бренда.');add('Следующий день',next,primary)}
   if(s.network269?.brand<100&&(!s.network269.lastCampaign||s.day-s.network269.lastCampaign>=30))compactMore([['Кампания бренда · 150 000 RC',()=>personalConfirm('Кампания бренда',150000,()=>op('network269','campaign'),story80Home)]],'Усилить бренд');
  }
 }
 else if(v.stage===4){
  if(!M.econ229Open(s,x.id))story77Visit(x.id,story80Home);
  else if(!v.contract.ops239)add('Включить динамическое управление',()=>op('ops239','activate',{id:x.id}),primary);
  else add('Включить учёт эксплуатации',()=>op('ops448','enable',{id:x.id}),primary);
 }
 else{para('Прибыльные сутки '+Math.min(7,x.days)+'/7 · результат '+fmt(x.net));para('Затраты на вход и тендеры '+fmt(x.prepCost+x.bidCost+x.entryCost)+' · осталось окупить '+fmt(Math.max(0,x.prepCost+x.bidCost+x.entryCost-x.net)));add('Следующий день',next,primary);add('Настроить тарифы',()=>hotelPricing(x.id));}
 if(team()&&!done()&&s.career.role){const r=M.careerRole(s.career.role);add('Начать смену · '+fmt(M.careerPay(s,r)),()=>shift(r))}else if(team()&&!done())add('Выбрать профессию',todayWork);else if(!team())add('Вступить в команду',()=>op('journey330','choose',{path:'team'}));
 if(v.contract)add('Управлять гостиницей',()=>hotelControl(x.id));
 compactMore([['Сменить объект',()=>{sheet('Сменить объект?');para('Затраты и договор сохранятся.');add('Подтвердить',()=>op('story449','abandon80'),primary);add('Отмена',story80Home)}]],'Ещё');add('К сюжету',campaignHub);
}
function story80Choose(a){
 sheet('Формат договора',a.name);
 for(const mode of a.modes){const q=M.econ229Quote(a.id,mode,S());if(q)add((mode==='lease'?'Аренда':'Управление')+' · '+fmt(q.price+q.reserve),()=>{if(event('story449','start80',{id:a.id,mode}))story80Home()})}
 para('Тендерный взнос оплачивается отдельно.');add('Назад',story80Home);
}

function story72Continue(){
 const v=M.story72View(S()),first=M.story73View(S()),second=M.story74View(S()),third=M.story75View(S()),fourth=M.story76View(S()),fifth=M.story77View(S()),sixth=M.story78View(S()),seventh=M.story79View(S()),eighth=M.story80View(S())
 if(first.entry&&!first.entry.done)return story73Home()
 if(second.entry&&!second.entry.done)return story74Home()
 if(third.entry&&!third.entry.done)return story75Home()
 if(fourth.entry&&!fourth.entry.done)return story76Home()
 if(fifth.entry&&!fifth.entry.done)return story77Home()
 if(sixth.entry&&!sixth.entry.done)return story78Home()
 if(seventh.entry&&!seventh.entry.done)return story79Home()
 if(eighth.entry&&!eighth.entry.done)return story80Home()
 if(v.entry&&!v.entry.done)return story72Home()
 if(seventh.entry?.done&&!eighth.entry)return story80Home()
 if(sixth.entry?.done&&!seventh.entry)return story79Home()
 if(fifth.entry?.done&&!sixth.entry)return story78Home()
 if(fourth.entry?.done&&!fifth.entry)return story77Home()
 if(third.entry?.done&&!fourth.entry&&fourth.choices.length)return story76Home()
 if(second.entry?.done&&!third.entry&&third.choices.length)return story75Home()
 if(first.entry?.done&&!second.entry)return story74Home()
 if(!first.entry&&S().day<=7)return story73Home()
 const q=campaignRoadState(S(),M)
 if(!q.done&&q.next)return campaignRoute(q.next)
 if(!v.entry)return story72Home()
 return saga60()
}
function story72Home(){
 const s=S(),v=M.story72View(s),x=v.entry
 if(!x){
  sheet('Свой отель','Новая история · 7 глав')
  para('Лекси: «Пора открыть свою гостиницу. Как начнём?»')
  add('Реконструкция',()=>story72Choose('convert'),primary,!v.targets.convert.length)
  add('Строительство с нуля',()=>story72Choose('new'),'',!v.targets.new.length)
  add('Назад',campaignHub)
  return
 }
 sheet(v.title,'Свой отель · '+Math.min(v.stage+1,v.total)+' / '+v.total)
 const progress=el('progress');progress.max=v.total;progress.value=v.stage;progress.style.cssText='width:100%;accent-color:#fed177';rows.append(progress)
 const plot=M.dev61View(s,x.target)
 dev63Preview(plot)
 para(plot.plot.name)
 if(x.done){para('История завершена · '+fmt(x.paid)+' получено');add('Управлять отелем',()=>dev69Control(x.target),primary);add('Другие истории',saga60);return}
 if(v.conflict){para('Проект не соответствует выбранному пути. Можно выбрать другой участок.')}
 else{
  para(v.host+': «'+v.intro+'»')
  const task=para(v.task);task.dataset.story72Stage=v.stage
  if(v.ready)add('Получить '+fmt(v.reward),()=>{if(event('story449','claim72'))story72Home()},primary)
  else if(v.stage===7)add('Погасить задолженность',capitalBoard,primary)
  else if(v.stage===5)add('Улучшить номера',()=>dev62Rooms(x.target),primary)
  else if(v.stage===4||v.stage===6){add('Следующий день',endDay,primary);add('Управлять отелем',()=>dev69Control(x.target))}
  else add(v.stage===0?'Купить участок':v.stage===1?'Выбрать проект':v.stage===2?'Продолжить работы':'Открыть отель',()=>dev61Detail(x.target),primary)
 }
 compactMore([['Сменить проект',()=>{sheet('Сменить проект?');para('Купленная земля и расходы сохранятся. Награда за эту попытку не начисляется.');add('Подтвердить',()=>{if(event('story449','abandon72'))story72Home()},primary);add('Отмена',story72Home)}]],'Ещё')
 add('Назад к сюжету',campaignHub)
}
function story72Choose(choice,region=null){
 const s=S(),v=M.story72View(s);if(v.entry)return story72Home()
 const ids=v.targets[choice]||[],regions=[...new Set(ids.map(id=>M.dev61Sites[id].marketRegion))]
 if(!regions.length)return story72Home()
 if(!regions.includes(region))region=regions.includes(today().region)?today().region:regions[0]
 sheet(choice==='convert'?'Реконструкция':'Новый отель',fmt(s.cash))
 const select=el('select');select.setAttribute('aria-label','Регион проекта')
 for(const r of regions){const o=el('option');o.value=r;o.textContent=M.dev62Regions[r];select.append(o)}
 select.value=region;select.onchange=()=>story72Choose(choice,select.value);rows.append(select)
 for(const id of ids.filter(id=>M.dev61Sites[id].marketRegion===region).sort((a,b)=>M.dev61Sites[a].land-M.dev61Sites[b].land)){
  const v=M.dev61View(s,id),d=v.d
  rows.append(dev71LandPicture(v,s.day))
  add(d.name+' · '+fmt(d.land),()=>{sheet('Твой проект',d.name);para('Начать историю бесплатно. Землю и работы оплачиваешь отдельно.');add('Начать историю',()=>{if(event('story449','start72',{target:id,choice}))story72Home()},primary);add('Назад',()=>story72Choose(choice,region))})
 }
 add('Назад',story72Home)
}
function story72Return(id){
 const x=M.story72View(S()).entry
 if(x?.target===id&&!x.done)add('К сюжету',story72Home)
}

function campaignHub(){
 const tracks=Object.keys(M.story449Tracks).map(k=>M.story449View(S(),k))
 const completed=tracks.reduce((n,v)=>n+v.stage,0),total=tracks.reduce((n,v)=>n+v.steps.length,0)
 sheet('Сюжетная кампания',completed+' / '+total+' этапов')
 add('Продолжить сюжет',story72Continue,primary)
 add('Новая жизнь',story73Home)
 add('Первое предприятие',story74Home)
 add('Борьба за клиентов',story75Home)
 add('Первый кризис',story76Home)
 add('Первая гостиница',story77Home)
 add('Гостиничная сеть',story78Home)
 add('Репутация сети',story79Home)
 add('Большие переговоры',story80Home)
 add('Свой отель',story72Home)
 if(tracks.every(v=>v.done))para('Все три истории наставников завершены. Проверь остальные главы пути к финалу.')
 add('Путь к финалу',campaignRoad)
 add('Истории предпринимателя',saga60)
 for(const v of tracks){
  add(v.name+' · '+v.stage+' / '+v.steps.length+(v.done?' · завершено':''),()=>campaignTrack(v.id),'')
  if(!v.done)para(v.steps[v.stage][0])
 }
 add('Путь к первому отелю',progress450Board)
 add('К заданиям',tasks)
}
function campaignTrack(key){
 const v=M.story449View(S(),key)
 if(!v)return campaignHub()
 sheet(v.host+' · '+v.name,v.stage+' / '+v.steps.length)
 if(!v.done)para(v.steps[v.stage][0])
 if(v.done)para('История завершена. Награда '+fmt(v.paid)+' уже получена.')
 else if(!v.active){
  para('Награда за завершение: '+fmt(v.reward)+'.')
  add('Принять историю',()=>{if(event('story449','start',{id:key}))campaignTrack(key)},primary)
 }else{
  para(v.steps[v.stage][1])
  para('Подтверждения '+v.proof.length+' / '+v.need)
  for(const p of v.proof)para('✓ '+p.label+' · день '+p.day)
  if(v.ready&&!v.retarget){
   add(v.stage===v.steps.length-1?'Завершить историю и получить награду':'Подтвердить этап',()=>{if(event('story449','confirm',{id:key}))campaignTrack(key)},primary)
  }else if(key==='career'){
   if(!team())add('Вступить в команду',switchPath,primary)
   else if(done())add('Следующий игровой день',endDay,primary)
   else{
    const role=['maid','admin','tech','manager'][v.stage]
    para('Нужная профессия: '+M.careerRole(role).name+' · '+fmt(M.careerPay(S(),M.careerRole(role)))+' за смену')
    add('Начать нужную смену',()=>{const r=M.careerRole(role);if(S().career.role===r.id||act({t:'hire43',role:r.id}))shift(r)},primary)
    add('К рабочим сменам',work)
   }
  }else if(key==='travel'){
   const s=S(),local=today().region
   if((v.stage===0||v.stage===2&&local===v.target)&&s.life349?.exploreDay!==s.day){
    add('Пройти бесплатную прогулку',()=>{if(event('life349','explore',{kindOf:'walk'}))campaignTrack(key)},primary)
   }else if(v.stage===0||v.stage===2&&local===v.target)add('Следующий игровой день',endDay,primary)
   else add('Выбрать маршрут',travel,primary)
  }else if(key==='business'){
   const s=S()
   if(v.stage===0||v.retarget){
    const hotels=Object.keys(M.econ229State(s).contracts).filter(k=>M.story449Contract(s,k))
    for(const k of hotels)add('Выбрать · '+M.econ229Data[k].name,()=>{if(event('story449','select',{id:key,hotel:k}))campaignTrack(key)},primary)
    if(!hotels.length)para('Сначала приобрети или арендуй гостиницу.')
    add('Управление гостиницами',hotelPortfolio)
    add('Инвестиционный план',investmentBoard)
   }else if(v.stage===1){
    const k=v.target
    if(M.ops448Eligible(s,k)&&!M.ops448State(s,k))add('Включить учёт эксплуатации',()=>{if(event('ops448','enable',{id:k}))campaignTrack(key)},primary)
    if(M.ops448Eligible(s,k)&&M.ops448State(s,k)&&!v.proof.length)add('Подтвердить действующий учёт',()=>{if(event('story449','verifyOps',{id:key}))campaignTrack(key)},primary)
    add('Настроить гостиницу',()=>hotelControl(k),primary)
    add('К рабочим сменам',work)
   }else{
    add('Проверить результат гостиницы',()=>hotelControl(v.target),primary)
    add('Завершить день',endDay)
   }
  }
 }
 add('Все истории',campaignHub)
}
// DEV63 RENDER START
function dev63SceneState(v,day,preview=null){
 const {d,p,cleared}=v,c=p?.custom61||{},style=p?.style63||{}
 const setting=d.region==='mountain'?'mountain':d.region==='armenia'?'highland':d.marketRegion==='central'||d.marketRegion==='sirius'?'urban':'coast'
 const total=Math.max(1,Math.min(6,Number(preview?.floors||c.floors||2))),per=Math.max(2,Math.min(12,Number(preview?.perFloor||c.perFloor||6)))
 let state='land',floors=0
 if(preview){state='concept';floors=total}
 else if(p?.conversion65&&!p.conversion65.done)state='conversion'
 else if(!cleared)state=p?.demolitionEnd?'demolition':'old'
 else if(p?.type){
  const n=p.completed.length,active=p.active?.stage
  if(p.opened!==null){state='open';floors=total}
  else if(n===6){state='ready';floors=total}
  else if(n>=4||active===4||active===5){state='facade';floors=total}
  else if(n>=3||active===2||active===3){state='shell';floors=n>=3?total:Math.max(1,Math.min(total-1,Math.ceil(total/2)))}
  else if(n>=1||active===1){state='foundation'}
  else state='design'
 }
 const stars=Number(preview?.stars??c.stars??2),arch=preview?.style||style.style||(setting==='mountain'?'chalet':stars>=4?'modern':'classic')
 return {state,setting,floors,total,per,stars,arch,color:preview?.color||style.color||'sand',balconies:preview?.balconies??style.balconies??stars>=2,tier:d.tier||2,pool:!!p?.services?.pool&&day>=p.services.pool.end,growing:!!p?.growth64}
}
function dev63SVG(q){
 const {state,setting,floors,total,per,stars,tier}=q,old=['old','demolition','conversion'].includes(state),finished=['concept','facade','ready','open'].includes(state)
 const palette={sand:['#f4dfbc','#c4a27c','#b86842'],white:['#f3f5ef','#bac7c7','#41677d'],stone:['#cabaaa','#8f8073','#735745']}[q.color]||['#f4dfbc','#c4a27c','#b86842']
 const sky=setting==='highland'?'#f7d8ac':'#a2dbf4',grass=setting==='highland'?'#a6ad76':'#8cb967'
 const poly=(points,fill,stroke='none',sw=1)=>'<polygon points="'+points+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'
 const rect=(x,y,w,h,fill,rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'"/>'
 const line=(x,y,a,b,color,width=1)=>'<path d="M'+x+' '+y+' L'+a+' '+b+'" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round"/>'
 const ellipse=(x,y,rx,ry,fill)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>'
 let out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 428" role="img" aria-label="Игровая сцена строительства" data-scene="'+state+'" data-setting="'+setting+'" data-floors="'+floors+'" style="display:block;width:100%;height:auto;border-radius:12px;overflow:hidden"><defs><linearGradient id="devSky" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset="1" stop-color="#f6f7dc"/></linearGradient><linearGradient id="devSea" x2="0" y2="1"><stop stop-color="#5ab5d4"/><stop offset="1" stop-color="#277c9e"/></linearGradient><linearGradient id="devGround" x2="0" y2="1"><stop stop-color="#a8d078"/><stop offset="1" stop-color="'+grass+'"/></linearGradient></defs>'
 out+=rect(0,0,760,428,'url(#devSky)')
 if(setting==='mountain'||setting==='highland'){
  out+=poly('0,179 125,39 220,139 345,20 462,135 548,48 760,173 760,245 0,245',setting==='mountain'?'#799b9c':'#bc9576')
  out+=poly('74,96 125,39 177,98 131,82 109,99 100,83','#e5f1ee')+poly('284,88 345,20 403,90 350,64 331,83 319,66','#f2f6f1')
  out+=poly('0,177 80,129 220,184 390,123 530,179 690,111 760,159 760,245 0,245','#628b68')
 }else{
  out+=rect(0,130,760,125,'url(#devSea)')+poly('0,129 130,95 250,126 380,91 510,122 640,85 760,118 760,151 0,151','#6e9a80')
  for(let i=0;i<6;i++)out+=line(40+i*125,155+i%2*14,94+i*125,155+i%2*14,'#cce8e7',2)
 }
 // Background context remains clearly fictional and region-specific.
 for(let i=0;i<9;i++){
  const x=18+i*86,y=174+(i%3)*10,h=setting==='urban'?38+(i%4)*16:22+(i%3)*8
  out+=rect(x,y-h,42,h,'#dfd9c6',1)+poly(x+','+(y-h)+' '+(x+21)+','+(y-h-12)+' '+(x+42)+','+(y-h),'#9b795a')
  for(let j=0;j<3;j++)out+=rect(x+5+j*13,y-h+7,7,10,'#7faaa9')
 }
 out+=poly('0,235 500,156 760,235 760,428 0,428','#718374')
 out+=poly('0,279 502,189 760,285 760,345 490,245 0,342','#606d73')
 out+=line(0,311,499,217,'#e0dbba',3)+line(499,217,760,315,'#e0dbba',3)
 out+=poly('74,279 412,217 683,311 347,390','url(#devGround)','#f8e7aa',3)
 out+=poly('74,279 347,390 347,402 74,291','#69884c')+poly('347,390 683,311 683,323 347,402','#536f41')
 const plot=poly('108,283 411,231 644,313 343,373','none','#f8e8ad',2);out+=plot
 const tree=(x,y,n=1)=>{
  let t=ellipse(x+8,y,17*n,5*n,'#456c4b50')+rect(x-2*n,y-30*n,4*n,30*n,'#795842',1)
  if(setting==='mountain'||setting==='highland'){for(let i=0;i<3;i++)t+=poly((x-13*n+i*3*n)+','+(y-11*n-i*11*n)+' '+x+','+(y-41*n-i*8*n)+' '+(x+13*n-i*3*n)+','+(y-11*n-i*11*n),['#3d7951','#4e9360','#70a36b'][i])}
  else for(let i=0;i<5;i++){const dx=[-20,-13,0,14,20][i]*n,dy=[-12,-24,-26,-21,-8][i]*n;t+=poly(x+','+(y-30*n)+' '+(x+dx)+','+(y-30*n+dy)+' '+(x+dx*.7)+','+(y-25*n),'#4d9552')}
  return t
 }
 for(const [x,y,n] of [[100,282,.9],[145,269,.8],[590,297,1],[635,314,.9],[310,360,.7],[265,340,.8]])out+=tree(x,y,n)
 const bx=226,by=318,w=260,depth=65,skew=31
 const slab=(y,front,side,top)=>poly(bx+','+y+' '+(bx+w)+','+y+' '+(bx+w+depth)+','+(y-skew)+' '+(bx+depth)+','+(y-skew),top)+poly(bx+','+y+' '+(bx+w)+','+y+' '+(bx+w)+','+(y+7)+' '+bx+','+(y+7),front)+poly((bx+w)+','+y+' '+(bx+w+depth)+','+(y-skew)+' '+(bx+w+depth)+','+(y-skew+7)+' '+(bx+w)+','+(y+7),side)
 if(old){
  out+=ellipse(389,327,165,18,'#37563b55')
  out+=rect(246,246,218,72,'#b5a48c')+poly('464,246 526,218 526,290 464,318','#8e8272')
  out+=poly('225,249 356,201 490,249 545,221 417,174 296,217','#9d7861')
  for(let i=0;i<5;i++)out+=rect(258+i*40,261,23,29,i%2?'#62767b':'#879197',2)
  out+=rect(345,290,25,28,'#665c4f')
  if(state==='demolition')for(let i=0;i<9;i++)out+=poly((225+i*30)+',330 '+(240+i*30)+',317 '+(253+i*30)+',330','#a28b71')
 }else if(state==='foundation'||state==='design'){
  out+=slab(318,'#a5a49b','#8b8b83',state==='design'?'#ded0a9':'#b8b7ae')
  for(let i=0;i<5;i++)out+=line(248+i*48,318,313+i*48,287,'#777e7a',1)
  for(let i=0;i<3;i++)out+=line(226+i*21,318-i*10,486+i*21,318-i*10,'#777e7a',1)
 }else if(floors){
  const fh=total>=5?26:34,top=by-floors*fh
  out+=ellipse(386,328,168,18,'#37563b55')
  out+=rect(bx,top,w,floors*fh,finished?palette[0]:'#b7b9b5')
  out+=poly((bx+w)+','+top+' '+(bx+w+depth)+','+(top-skew)+' '+(bx+w+depth)+','+(by-skew)+' '+(bx+w)+','+by,finished?palette[1]:'#909893')
  for(let f=0;f<floors;f++){
   const y=by-(f+1)*fh
   out+=line(bx,y,bx+w,y,finished?'#fff5dc':'#6d7773',3)+line(bx+w,y,bx+w+depth,y-skew,finished?'#e7d0ac':'#76817b',3)
   const gap=(w-20)/per
   for(let j=0;j<per;j++){
    const x=bx+10+j*gap+gap*.12,ww=gap*.72
    if(finished){
     out+=rect(x,y+7,ww,fh-15,'#467a90',1)+line(x+ww*.5,y+7,x+ww*.5,y+fh-8,'#b3d2d3',1)
     if(q.balconies&&f>0){out+=rect(x-3,y+fh-8,ww+6,3,'#f3e8cc');out+=line(x-2,y+fh-13,x+ww+2,y+fh-13,'#6d9295',1)}
    }else{out+=rect(x,y+6,ww,fh-10,'#727f7c');out+=line(x,y+6,x+ww,y+fh-4,'#aeb4ab',1)}
   }
   for(let j=0;j<3;j++){const x=bx+w+7+j*19,yy=y-4-j*9;out+=poly(x+','+(yy+8)+' '+(x+13)+','+(yy+2)+' '+(x+13)+','+(yy+fh-9)+' '+x+','+(yy+fh-3),finished?'#426f82':'#697c78')}
  }
  out+=slab(top,finished?palette[0]:'#999d99',finished?palette[1]:'#7a8580',finished?'#d8d1bd':'#b8bfba')
  if(finished&&q.arch!=='modern'){
   const peak=top-29
   out+=poly(bx-8+','+top+' '+(bx+w/2)+','+peak+' '+(bx+w+8)+','+top, palette[2])
   out+=poly((bx+w/2)+','+peak+' '+(bx+w/2+depth)+','+(peak-skew)+' '+(bx+w+depth+8)+','+(top-skew)+' '+(bx+w+8)+','+top,q.arch==='chalet'?'#6c4a38':'#a55d43')
  }
  if(finished){out+=rect(bx+w/2-19,by-25,38,25,'#355d70',2)+rect(bx+w/2-30,by-28,60,5,'#efe5c8',2)}
 }
 if(q.growing||['demolition','conversion','foundation','shell','facade'].includes(state)){
  out+=rect(575,172,7,135,'#d7a53c')+line(579,175,579,305,'#7b632d',1)+rect(518,169,126,6,'#edc657')+line(579,169,629,193,'#a08039',2)+line(629,175,629,231,'#6a6d61',1)+rect(624,231,10,5,'#cfa744')
 }
 if(state==='open'||state==='concept'){
  if(q.pool||state==='concept'&&stars>=4&&tier>=2){out+=poly('505,331 567,315 610,331 549,348','#f3e7c7')+poly('514,331 568,319 601,331 549,344','#55bcdb')+line(522,331,568,321,'#b6edf3',2)}
  out+=poly('353,340 381,334 399,340 370,346','#e3dfd1')+rect(352,333,27,6,'#e8e9dc',2)
 }
 out+='</svg>';return out
}
// DEV63 RENDER END
// DEV71 ART START
const dev71Atlases=Object.freeze({land:{file:'dev-land.webp',rows:6},hotels:{file:'dev-hotels.webp',rows:4},growth:{file:'dev-growth.webp',rows:2}})
const dev71Families=Object.freeze({adler:0,central:1,resort:0,mountain:2,nebug:3,gagra:3,gudauta:3,sukhum:3,machara:3,armenia:4,sirius:5})
function dev71LandCell(v,state){
 const family=dev71Families[v.d.marketRegion]??0
 const old=['old','demolition','conversion'].includes(state)
 return family*3+(old?1:v.d.tier===3?2:0)
}
function dev71HotelCell(v,stars){return (v.d.region==='mountain'?6:0)+Math.max(0,Math.min(5,Number(stars)||0))}
function dev71SceneArt(v,q){
 if(q.state==='concept'||q.state==='ready'||q.state==='open')return {atlas:'hotels',cell:dev71HotelCell(v,q.stars)}
 if(q.state==='shell'||q.state==='facade')return {atlas:'growth',cell:2}
 if(q.state==='conversion')return {atlas:'growth',cell:0}
 return {atlas:'land',cell:dev71LandCell(v,q.state)}
}
// DEV71 ART END
function dev71Picture(atlas,cell,label){
 const a=dev71Atlases[atlas],frame=el('div','rw71picture'),img=el('img')
 frame.dataset.art=atlas;frame.dataset.cell=cell;frame.style.setProperty('--rw71rows',a.rows)
 frame.style.setProperty('--rw71col',cell%3);frame.style.setProperty('--rw71row',Math.floor(cell/3))
 img.alt=label;img.draggable=false;img.decoding='async';img.src='art/'+a.file;frame.append(img)
 return frame
}
function dev71LandPicture(v,day){
 const q=dev63SceneState(v,day),a=dev71SceneArt(v,q),frame=dev71Picture(a.atlas,a.cell,v.d.name+' · иллюстрация')
 frame.dataset.dev63='scene';frame.dataset.scene=q.state;frame.dataset.setting=q.setting;frame.dataset.floors=q.floors
 return frame
}
function dev71Title(label,target=rows){const p=el('strong','rw71title');p.textContent=label;target.append(p);return p}
function dev71Text(label,target=rows){const p=el('span','rw71text');p.textContent=label;target.append(p);return p}
function dev71ClassName(stars){return stars===0?'Гостевой дом':stars+'★'}
function dev71ClassPicker(v,initial,onChange,target=rows,onlyGuest=false){
 let selected=initial
 const options=v.id==='ritsaAnnex'?[4]:onlyGuest?[0]:[0,1,2,3,4,5]
 if(!options.includes(selected))selected=options[0]
 const grid=el('div','rw71classes');grid.dataset.dev71='classes';target.append(grid)
 const buttons=[]
 for(const n of options){
  const button=add('',()=>{selected=n;paint();onChange(n)},'rw71class',false,grid)
  button.dataset.hotelClass=n;button.setAttribute('aria-label',dev71ClassName(n))
  button.append(dev71Picture('hotels',dev71HotelCell(v,n),dev71ClassName(n)))
  dev71Text(dev71ClassName(n),button);buttons.push([n,button])
 }
 function paint(){for(const [n,b] of buttons){b.classList.toggle('rw71selected',n===selected);b.setAttribute('aria-pressed',String(n===selected))}}
 paint()
 return {get value(){return selected}}
}
function dev71GrowthStrip(v,stars,target=rows){
 dev71Title('Этапы роста',target)
 const strip=el('div','rw71growth');target.append(strip)
 const items=[['land',dev71LandCell(v,v.cleared?'land':'old'),'Участок'],['growth',2,'Стройка'],['growth',3,'Номера'],['growth',4,'Бассейн*'],['hotels',dev71HotelCell(v,stars),'Открытие']]
 for(const [a,i,label] of items){const tile=el('div','rw71step');tile.append(dev71Picture(a,i,label));dev71Text(label,tile);strip.append(tile)}
 dev71Text('* Дополнительная услуга',target)
}
const dev71Drafts=new Map()
function dev71Draft(v){
 const old=!v.cleared&&v.d.tier===2&&v.id!=='ritsaAnnex'&&!v.p?.demolitionEnd
 const d=dev71Drafts.get(v.id)||{mode:old?'convert':'new',stars:v.id==='ritsaAnnex'?4:0}
 if(!old)d.mode='new'
 if(d.mode==='convert')d.stars=0
 dev71Drafts.set(v.id,d);return d
}
function dev71Plan(v){
 const draft=dev71Draft(v),wrap=el('div','rw71plan');rows.append(wrap)
 const paint=()=>{
  wrap.replaceChildren()
  dev71Title('Формат',wrap)
  const formats=el('div','rw71formats');wrap.append(formats)
  const old=!v.cleared&&v.d.tier===2&&v.id!=='ritsaAnnex'&&!v.p?.demolitionEnd
  for(const [mode,label] of [['convert','Реконструкция'],['new','С нуля']]){
   if(mode==='convert'&&!old)continue
   const button=add('',()=>{draft.mode=mode;if(mode==='convert')draft.stars=0;paint()},'rw71format'+(draft.mode===mode?' rw71selected':''),false,formats)
   button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(draft.mode===mode))
   dev71Title(label,button)
   const pics=el('div','rw71before');button.append(pics)
   const approvedBeforeAfter=mode==='convert'&&v.d.marketRegion==='adler'
   pics.append(approvedBeforeAfter?dev71Picture('growth',0,'До реконструкции'):dev71Picture('land',dev71LandCell(v,mode==='convert'?'old':'land'),mode==='convert'?'До реконструкции':'Участок'))
   dev71Text('→',pics)
   pics.append(approvedBeforeAfter?dev71Picture('growth',1,'Пример фасада после реконструкции'):dev71Picture('hotels',dev71HotelCell(v,mode==='convert'?0:draft.stars),'Будущий отель'))
  }
  dev71Title('Класс отеля',wrap)
  dev71ClassPicker(v,draft.stars,n=>{draft.stars=n;paint()},wrap,draft.mode==='convert')
  if(draft.mode==='convert')dev71Text('4–6 номеров · 28 суток',wrap)
  dev71GrowthStrip(v,draft.stars,wrap)
  dev71Text('Иллюстрации проектов',wrap)
 }
 paint()
}

let dev63PreviewSerial=0
function dev63Preview(v,preview=null){
 const frame=el('div','rw71hero');frame.dataset.dev63='scene'
 const update=(draft=preview)=>{
  const q=dev63SceneState(v,S().day,draft),a=dev71SceneArt(v,q)
  frame.replaceChildren(dev71Picture(a.atlas,a.cell,v.d.name+' · визуальный пример'))
  frame.dataset.scene=q.state;frame.dataset.setting=q.setting;frame.dataset.floors=q.floors
 }
 update();rows.append(frame);return update
}
function dev63StylePanel(k,v){
 const p=v.p;if(!p?.custom61||p.conversion65||p.active||p.completed.length||p.opened!==null)return
 const style=p.style63||{style:v.d.region==='mountain'?'chalet':'modern',color:'sand',balconies:true}
 const select=(label,items,current)=>{para(label);const x=el('select');x.setAttribute('aria-label',label);for(const [id,title] of Object.entries(items)){const o=el('option');o.value=id;o.textContent=title;x.append(o)}x.value=current;rows.append(x);return x}
 const arch=select('Стиль фасада',M.dev63Styles,style.style),color=select('Цвет фасада',M.dev63Colors,style.color),bal=select('Балконы',{yes:'С балконами',no:'Без балконов'},style.balconies?'yes':'no')
 const draft=()=>({...p.custom61,style:arch.value,color:color.value,balconies:bal.value==='yes'})
 const sketch=el('details');const heading=el('summary');heading.textContent='Схема фасада';sketch.append(heading);const drawing=el('div');sketch.append(drawing);rows.append(sketch)
 const uid='dev63-'+(++dev63PreviewSerial)
 const update=()=>{drawing.innerHTML=dev63SVG(dev63SceneState(v,S().day,draft())).replace(/devSky|devSea|devGround/g,k=>uid+'-'+k)}
 update()
 for(const x of [arch,color,bal])x.addEventListener('change',update)
 para('Вариант фасада сохраняется бесплатно до первого строительного этапа. Это визуальная настройка, не надбавка к цене.')
 add('Сохранить фасад',()=>{if(event('build289','style63',{id:k,style:arch.value,color:color.value,balconies:bal.value==='yes'}))dev61Detail(k)},primary)
}

function dev61Hub(region=null){
 const s=S(),local=today().region
 if(!Object.hasOwn(M.dev62Regions,region))region=Object.hasOwn(M.dev62Regions,local)?local:'adler'
 sheet('Купить землю',fmt(s.cash)+' · 33 площадки · 11 регионов')
 const tabs=el('div','rw71regions');tabs.dataset.dev71='regions';rows.append(tabs)
 for(const [key,name] of Object.entries(M.dev62Regions)){
  const b=add(name,()=>dev61Hub(key),'rw71region'+(key===region?' rw71selected':''),false,tabs)
  b.setAttribute('aria-pressed',String(key===region));if(key===region)requestAnimationFrame(()=>{tabs.scrollLeft=Math.max(0,b.offsetLeft-tabs.offsetLeft-tabs.clientWidth/3)})
 }
 const list=el('div','rw71landlist');rows.append(list)
 for(const [k,d] of Object.entries(M.dev61Sites).filter(([id,d])=>d.marketRegion===region).sort((a,b)=>a[1].tier-b[1].tier)){
  const v=M.dev61View(s,k),card=el('article','rw71landcard');card.dataset.landId=k;list.append(card)
  card.append(dev71LandPicture(v,s.day))
  const info=el('div','rw71landinfo');card.append(info)
  dev71Title(['Эконом','Стандарт','Премиум'][d.tier-1]||d.name,info)
  dev71Text(v.p?'Приобретён':fmt(d.land),info)
  dev71Text('до '+d.maxRooms+' ном.',info)
  dev71Text(v.cleared?'Свободная земля':'Старое здание',info)
  const b=add(v.p?'Открыть':'Выбрать',()=>dev61Detail(k),primary,false,info)
  b.setAttribute('aria-label',d.name+' · '+(v.p?'приобретён':fmt(d.land)))
 }
 dev71Title('Что можно построить')
 const strip=el('div','rw71growth rw71hotelstrip');rows.append(strip)
 const view=M.dev61View(s,Object.keys(M.dev61Sites).find(k=>M.dev61Sites[k].marketRegion===region))
 for(let n=0;n<6;n++){const tile=el('div','rw71step');tile.append(dev71Picture('hotels',dev71HotelCell(view,n),dev71ClassName(n)));dev71Text(dev71ClassName(n),tile);strip.append(tile)}
 add('Мои собственные объекты',dev62Portfolio)
 add('Все регионы',()=>dev71RegionList())
 compactMore([['Второй корпус Рицы',()=>dev61Detail('ritsaAnnex')],['Другие строительные проекты',()=>portal('build')]],'Ещё')
 add('Назад к бизнесу',businessHub)
}
function dev71RegionList(){
 sheet('Регионы','11 регионов')
 for(const [k,name] of Object.entries(M.dev62Regions))add(name,()=>dev61Hub(k))
 add('Назад',()=>dev61Hub())
}
function dev62Portfolio(){
 sheet('Мои собственные объекты','Строительство и работающие гостиницы')
 const list=Object.keys(S().build289?.projects||{}).filter(k=>Object.hasOwn(M.dev61Sites,k))
 if(!list.length)para('Пока нет собственных площадок.')
 for(const id of list){const v=M.dev61View(S(),id);add(v.plot.name+' · '+(v.p.opened===null?'строительство':'работает'),()=>dev61Detail(id))}
 add('К рынку земли',()=>dev61Hub(),primary)
}
function dev62Rooms(id){
 const s=S(),v=M.dev61View(s,id),p=v.p,d=v.plot
 if(!p?.custom61||p.opened===null)return dev61Detail(id)
 sheet('Номера · '+d.name,'Ремонт повышает тариф отдельного номера после завершения')
 const daily=M.build289Daily(s,p)
 para('Доступно '+daily.available+'/'+daily.rooms+' · средний тариф '+fmt(daily.adr))
 for(let i=1;i<=d.rooms;i++){
  const q=M.dev62RoomQuote(s,id,i)
  if(q.pending){para('Номер '+i+' · ремонт до дня '+q.end);continue}
  if(Object.hasOwn(p.sold,i)){para('Номер '+i+' · продан');continue}
  if(q.level===3){para('Номер '+i+' · максимальный уровень · тариф 135%');continue}
  add('Номер '+i+' · уровень '+q.level+' → '+q.next+' · '+fmt(q.cost),()=>personalConfirm('Ремонт номера '+i+' · '+q.days+' суток · тариф '+q.nextRate+'%',q.cost,()=>{event('build289','upgradeRoom62',{id,room:i});dev62Rooms(id)},()=>dev62Rooms(id)),'',!q.ready)
 }
 add('Следующие сутки',endDay)
 story72Return(id)
 add('К гостинице',()=>dev61Detail(id),primary)
}
function dev64Growth(k){
 const s=S(),v=M.dev61View(s,k),p=v.p,d=v.plot
 if(!p?.custom61||p.opened===null)return dev61Detail(k)
 sheet('Развитие · '+d.name,'Работающая гостиница · '+fmt(s.cash))
 dev63Preview(v)
 para(M.dev62Classes[p.custom61.stars].name+' · '+d.rooms+' номеров · '+p.custom61.floors+' этажей')
 if(p.growth64)para('Работы до дня '+p.growth64.end+' · временно закрыто 25% доступных номеров')
 for(const kind of ['class','expand']){
  const q=M.dev64Quote(s,k,kind),title=kind==='expand'?'Добавить этаж':'Повысить категорию'
  para(title+(kind==='class'&&q.target<=5?' → '+M.dev62Classes[q.target].name:kind==='expand'&&q.rooms?' → '+q.rooms+' номеров':''))
  if(q.cost)para(fmt(q.cost)+' · '+q.days+' суток · 25% фонда временно закрыто')
  if(q.reason)para(q.reason)
  add(title,()=>personalConfirm(title,q.cost,()=>{event('build289',kind==='expand'?'expand64':'class64',{id:k});dev64Growth(k)},()=>dev64Growth(k)),primary,!q.ready)
 }
 para('Инфраструктура · стоимость оснащения и срок ввода')
 for(const [key,d] of Object.entries(M.build289Services)){
  const r=p.services[key]
  if(r)para(d.name+' · '+(s.day>=r.end?'работает':'открытие в день '+r.end))
  else add(d.name+' · '+fmt(d.cost)+' · '+d.days+' суток',()=>personalConfirm('Открыть '+d.name,d.cost,()=>{event('build289','service',{id:k,service:key});dev64Growth(k)},()=>dev64Growth(k)),'',s.cash<d.cost)
 }
 add('Улучшить номера',()=>dev62Rooms(k),primary)
 add('Следующие сутки',endDay)
 add('К гостинице',()=>dev61Detail(k))
}
// DEV66 ESTIMATE START
function dev66Estimate(s,M,id,options){
 const v=M.dev61View(s,id)
 if(!v||v.p?.type||!options)return null
 const {d}=v,{floors,perFloor,stars,mode}=options
 const rooms=floors*perFloor
 if(!['new','convert'].includes(mode)||!Number.isInteger(floors)||floors<1||floors>d.maxFloors||!Number.isInteger(perFloor)||perFloor<2||perFloor>12||rooms>d.maxRooms||!Number.isInteger(stars)||stars<0||stars>5||id==='ritsaAnnex'&&stars!==4)return null
 if(mode==='convert'&&(floors!==1||stars!==0||![4,6].includes(rooms)||v.p?.demolitionEnd))return null
 const project={id,type:null,spent:d.land,completed:[],active:null,opened:null,sold:{},services:{},rate:100,earned:0,last:null,lastSale:0,fixes:0}
 const sim={...s,build289:{...s.build289,projects:{...s.build289?.projects,[id]:project}}}
 let build=0,demolition=0,days=0
 if(mode==='convert'){
  const q=M.dev65Quote(sim,id,rooms)
  if(!Number.isSafeInteger(q.cost)||!q.days)return null
  build=q.cost;days=q.days
  project.completed=Array.from({length:6},(_,stage)=>({stage,quality:88}))
 }else{
  demolition=d.demolition||0
  days=v.p?.demolitionEnd?Math.max(0,v.p.demolitionEnd-s.day):d.demolitionDays||0
  project.type='hotel';project.custom61={name:d.name,floors,perFloor,stars}
  for(let stage=0;stage<6;stage++){
   const q=M.build289Quote(sim,id,'normal','normal')
   if(!q||!Number.isSafeInteger(q.price))return null
   build+=q.price;days+=q.days;project.completed.push(q)
  }
 }
 const renovation=d.renovation||0
 if(renovation)days=Math.max(days,d.renovationDays||0)
 project.type='hotel';project.custom61={name:d.name,floors,perFloor,stars}
 project.opened=s.day+days
 let servicesCost=0
 if(options.package&&stars>=4)for(const key of stars===5?['restaurant','pool','spa']:['restaurant','pool']){
  const service=M.build289Services[key]
  servicesCost+=service.cost;project.services[key]={cost:service.cost,end:project.opened+service.days}
 }
 const total=d.land+demolition+build+renovation+servicesCost,remaining=Math.max(0,total-(v.p?.spent||0))
 const scenarios=[80,100,120].map(rate=>{
  project.rate=rate
  let revenue=0,expenses=0,net=0,low=0,sold=0,fixed=0
  for(let i=0;i<365;i++){
   const q=M.build289Daily({...sim,day:project.opened+i},project)
   revenue+=q.gross+q.serviceGross;expenses+=q.variable+q.fixed+q.owners+q.serviceCost;net+=q.net
   low=Math.min(low,net);sold+=q.occupied;fixed=Math.max(fixed,q.fixed+Object.entries(project.services).reduce((a,[key,r])=>a+(project.opened+i>=r.end?M.build289Services[key].fixed:0),0))
  }
  const peakDeficit=-low,reserve=Math.max(peakDeficit,30*fixed)
  return {rate,total,revenue,expenses,net,occupancy:sold/(rooms*365)*100,peakDeficit,reserve,recommended:total+reserve,remainingWithReserve:remaining+reserve,payback:net>0?total/net:null}
 })
 return {id,mode,rooms,stars,land:d.land,demolition,build,renovation,servicesCost,total,remaining,days,openDay:project.opened,scenarios}
}
// DEV66 ESTIMATE END
function dev66Board(id){
 const s=S(),v=M.dev61View(s,id),d=v.d
 sheet('Инвестиционный расчёт · '+d.name,'Прогноз, не покупка · '+fmt(s.cash))
 para('Прогноз за год · без кредита и налогов.')
 if(id==='ritsaAnnex')para('Включена реновация первого корпуса, но не стоимость покупки самой Рицы и не её доходы.')
 const selector=(label,items,current)=>{para(label);const x=el('select');x.setAttribute('aria-label',label);for(const [value,title] of items){const o=el('option');o.value=value;o.textContent=title;x.append(o)}x.value=current;rows.append(x);return x}
 const floors=selector('Этажей',Array.from({length:d.maxFloors},(_,i)=>[i+1,i+1]),1)
 const per=selector('Номеров на этаже',Array.from({length:11},(_,i)=>[i+2,i+2]),6)
 const stars=selector('Категория гостиницы',id==='ritsaAnnex'?[[4,'4 звезды']]:M.dev62Classes.map((c,i)=>[i,c.name]),id==='ritsaAnnex'?4:0)
 const pack=selector('Инфраструктура для 4–5 звёзд',[['yes','Ресторан, бассейн, для 5★ также SPA'],['no','Без дополнительных услуг']],'yes')
 const output=el('div');output.dataset.dev66='estimate';output.style.cssText='display:flex;flex-direction:column;gap:8px;width:100%';rows.append(output)
 const say=(target,t,bold=false)=>{const a=el(bold?'strong':'p');a.textContent=t;a.style.cssText='margin:0;line-height:1.35';target.append(a)}
 const draw=()=>{
  output.replaceChildren()
  const params={floors:Number(floors.value),perFloor:Number(per.value),stars:Number(stars.value),package:pack.value==='yes',mode:'new'}
  const q=dev66Estimate(s,M,id,params)
  if(!q){say(output,'Проверь допустимую этажность и вместимость участка.');return}
  const show=(a,title)=>{
   const card=el('div');card.style.cssText='padding:12px;border:1px solid #d5b87588;border-radius:12px;background:#10293e';output.append(card)
   say(card,title,true);say(card,a.rooms+' номеров · открытие через '+a.days+' суток')
   say(card,'Земля '+fmt(a.land)+' · снос '+fmt(a.demolition)+' · работы '+fmt(a.build))
   if(a.renovation||a.servicesCost)say(card,'Реновация '+fmt(a.renovation)+' · инфраструктура '+fmt(a.servicesCost))
   say(card,'Общие вложения '+fmt(a.total),true)
   const base=a.scenarios.find(r=>r.rate===100)
   say(card,'Прибыль/год '+fmt(base.net)+' · окупаемость '+(base.payback===null?'нет':base.payback.toFixed(1)+' г.'),true)
   say(card,'Резерв '+fmt(base.reserve))
   const detail=el('details'),head=el('summary');head.textContent='Подробный расчёт';detail.append(head);card.append(detail)
   for(const r of a.scenarios){
    say(detail,'Тариф '+r.rate+'% · загрузка '+r.occupancy.toFixed(1)+'%',true)
    say(detail,'Выручка '+fmt(r.revenue)+' · расходы '+fmt(r.expenses))
    say(detail,'Прибыль '+fmt(r.net)+' · окупаемость '+(r.payback===null?'не достигается':r.payback.toFixed(1)+' г. после открытия'))
    say(detail,'Резерв '+fmt(r.reserve)+' · капитал к вложению '+fmt(r.remainingWithReserve))
   }
  }
  show(q,'Новое строительство')
  const c=dev66Estimate(s,M,id,{...params,mode:'convert'})
  if(c){show(c,'Реконструкция того же номерного фонда');say(output,'Экономия вложений '+fmt(q.total-c.total),true)}
  else if(d.tier===2&&!v.p?.demolitionEnd)say(output,'Для сравнения с реконструкцией выбери гостевой дом, один этаж и 4 или 6 номеров.')
  const help=el('details'),head=el('summary');head.textContent='Методика';help.append(head);say(help,'Резерв: максимум дефицита за год или 30 суток постоянных расходов. Услуги оплачиваются при открытии. Окупаемость простая.');output.append(help)
 }
 for(const x of [floors,per,stars,pack])x.addEventListener('change',draw)
 draw();add('К участку',()=>dev61Detail(id),primary)
}

function dev67Board(k){
 const s=S(),v=M.dev61View(s,k),p=v.p
 sheet('Партнёрство · '+v.plot.name,'Финансирование только строительных этапов')
 para('Землю, перерасход, инфраструктуру, дальнейший ремонт и эксплуатационные убытки оплачиваешь ты. Инвестор получает бессрочную долю положительной прибыли и стоимости объекта. После открытия возможен выкуп доли по учётной стоимости с премией 10%.')
 if(p?.partner67){
  const a=p.partner67
  para('Доля игрока '+(100-a.share)+'% · доля партнёра '+a.share+'%')
  para('Оплачено инвестором '+fmt(a.paid)+' · осталось в резерве '+fmt(a.remaining)+' · выплачено прибыли '+fmt(a.distributed))
  const q=M.dev68BuyoutQuote(s,k)
  if(q.price)para('Выкуп '+fmt(q.price)+' · после сделки 100% прибыли и собственности твои')
  if(q.reason)para(q.reason)
  add('Выкупить долю',()=>personalConfirm('Выкуп доли '+a.share+'%',q.price,()=>{event('build289','buyout68',{id:k});dev61Detail(k)},()=>dev67Board(k)),primary,!q.ready)
 }else if(p?.buyout68){para('Доля выкуплена · '+fmt(p.buyout68.price)+' · собственность игрока 100%')}else for(const share of [30,49]){
  const q=M.dev67Quote(s,k,share)
  if(q.commitment)para('Партнёр '+share+'% · резерв '+fmt(q.commitment)+' · твоя часть стандартной стройки '+fmt(q.own))
  if(q.reason)para(q.reason)
  add('Подписать договор · '+share+'%',()=>{
   sheet('Подтверждение долевого партнёрства',v.plot.name)
   para('Передать '+share+'% доли проекта и положительной прибыли в обмен на резерв '+fmt(q.commitment)+'? В личный кошелёк деньги не поступят.')
   add('Подписать договор',()=>{if(event('build289','partner67',{id:k,share}))dev61Detail(k)},primary)
   add('Отмена',()=>dev67Board(k))
  },primary,!q.ready)
 }
 add('К объекту',()=>dev61Detail(k),primary)
}
function dev68Bank(k){
 const s=S(),v=M.dev61View(s,k),p=v.p
 sheet('Залог · '+v.plot.name,'Банковский кредит · действующая гостиница')
 if(!s.bank279){add('Открыть банк',()=>{if(event('bank279','start'))dev68Bank(k)},primary);add('К объекту',()=>dev61Detail(k));return}
 const debt=s.bank279.loans.find(l=>l.collateral?.id==='dev68:'+k&&M.bank279Debt(l)>0)
 if(debt){para('Действующий залог · долг '+fmt(M.bank279Debt(debt)));add('Платежи и рефинансирование',money,primary);add('К объекту',()=>dev61Detail(k));return}
 const value=M.bank279Collateral(s,'dev68:'+k,null)
 if(!value){para('Залог доступен только при 100% собственности на введённый отель.');add('К объекту',()=>dev61Detail(k));return}
 para('Учётная стоимость '+fmt(value)+' · предельная сумма '+fmt(Math.floor(value*.5)))
 para('Банк проверяет историю дохода, обязательства, резерв первого платежа и покрытие платежа прибылью отеля. Ставки игровые.')
 const selector=(label,items,current)=>{para(label);const x=el('select');x.setAttribute('aria-label',label);for(const [v,t] of items){const o=el('option');o.value=v;o.textContent=t;x.append(o)}x.value=current;rows.append(x);return x}
 const bank=selector('Банк',Object.entries(M.bank279Banks).map(([id,b])=>[id,b.name]),'capital'),term=selector('Срок',[360,720,1080].map(n=>[n,n+' суток']),1080)
 const amount=el('input');amount.type='number';amount.min=100000;amount.max=Math.floor(value*.5);amount.step=100000;amount.value=100000;amount.setAttribute('aria-label','Сумма кредита');rows.append(amount)
 const result=para('')
 const quote=()=>M.dev68LoanQuote(S(),k,bank.value,Number(term.value),Number(amount.value))
 const draw=()=>{const q=quote();result.textContent=q.amount?fmt(q.amount)+' · '+q.rate+'% годовых · комиссия '+fmt(q.fee)+' · первый платёж '+fmt(q.firstPayment)+' · '+(q.reason||'доступно'):q.reason;submit.disabled=!q.ready}
 const submit=add('Оформить кредит под залог',()=>{
  const q=quote();if(!q.ready)return
  sheet('Подтвердить залог гостиницы',v.plot.name)
  para('Кредит '+fmt(q.amount)+' · в кошелёк '+fmt(q.amount-q.fee)+' · ставка '+q.rate+'% · первый платёж '+fmt(q.firstPayment)+'. Возникает реальный игровой долг.')
  add('Подтвердить кредит',()=>{if(event('bank279','pledge68',{id:k,bank:q.bank,term:q.term,amount:q.amount}))dev68Bank(k)},primary)
  add('Отмена',()=>dev68Bank(k))
 },primary)
 for(const x of [bank,term,amount])x.addEventListener('input',draw);draw()
 add('К объекту',()=>dev61Detail(k))
}
function dev61Detail(k){
 const s=S(),v=M.dev61View(s,k),d=v.d,p=v.p
 sheet(v.plot.name,'День '+s.day+' · '+fmt(s.cash))
 dev63Preview(v)
 const stageNames={old:'Старое здание',demolition:'Демонтаж',conversion:'Реконструкция существующего дома',land:'Свободная площадка',design:'Проектирование',foundation:'Фундамент',shell:'Возведение этажей',facade:'Фасад и отделка',ready:'Готов к открытию',open:'Гостиница работает'}
 para(stageNames[dev63SceneState(v,s.day).state])
 const confirm=(label,cost,kind,extra={})=>personalConfirm(label,cost,()=>{event('build289',kind,{id:k,...extra});dev61Detail(k)},()=>dev61Detail(k))
 if(!v.owner){para('Нужна собственность на гостиницу Рица. Аренда не даёт права реконструировать здание.');add('Условия приобретения Рицы',()=>hotelControl('ritsa'),primary)}
 else if(!p){
  para('Цена '+fmt(d.land)+' · до '+d.maxRooms+' ном.')
  if(s.cash<d.land)para('Не хватает '+fmt(d.land-s.cash))
  add('Купить · '+fmt(d.land),()=>personalConfirm('Купить участок',d.land,()=>{if(!S().build289&&!event('build289','start'))return;if(event('build289','land',{id:k}))dev61Detail(k)},()=>dev61Detail(k)),primary,s.cash<d.land)
  dev71Plan(v)
  add('Финансовый расчёт участка',()=>dev66Board(k))
 }
 else if(!v.cleared){
  if(p.demolitionEnd){para('Демонтаж завершится в день '+p.demolitionEnd);add('Закрыть сутки',endDay)}
  else {
   if(d.tier===2&&k!=='ritsaAnnex'){
    const compare=el('div','rw71before rw71reconstruct');compare.append(dev71Picture('land',dev71LandCell(v,'old'),'До реконструкции'));dev71Text('→',compare);compare.append(dev71Picture('hotels',dev71HotelCell(v,0),'После реконструкции'));rows.append(compare)
    para('Реконструкция · 28 суток')
    const name=el('input');name.value='RELEXIA Guest';name.maxLength=42;name.setAttribute('aria-label','Название гостевого дома');rows.append(name)
    for(const n of [4,6]){
     const q=M.dev65Quote(s,k,n)
     add('Гостевой дом · '+n+' ном. · '+fmt(q.cost),()=>confirm('Переоборудование · '+n+' номеров',q.cost,'convert65',{rooms:n,name:name.value.trim()}),primary,!q.ready)
    }
   }
   add('Заказать игровой снос · '+fmt(d.demolition),()=>confirm('Снос существующего здания',d.demolition,'demolish61'),'',s.cash<d.demolition)
  }
 }else if(!p.type){
  para('Собственный проект · до '+d.maxFloors+' этажей и '+d.maxRooms+' номеров.')
  const name=el('input');name.value=k==='ritsaAnnex'?'RELEXIA Ritsa':'RELEXIA '+(M.dev62Regions[d.marketRegion]||d.name);name.maxLength=42;name.setAttribute('aria-label','Название отеля');rows.append(name)
  const selector=(label,opts)=>{para(label);const x=el('select');x.setAttribute('aria-label',label);for(const [value,title] of opts){const o=el('option');o.value=value;o.textContent=title;x.append(o)}rows.append(x);return x}
  const type=selector('Назначение',k==='ritsaAnnex'?[['hotel','Гостиница']]:[['hotel','Гостиница'],['apart','Апартаменты']])
  const floors=selector('Этажей',Array.from({length:d.maxFloors},(_,i)=>[i+1,i+1]))
  const per=selector('Номеров на этаже',Array.from({length:11},(_,i)=>[i+2,i+2]))
  dev71Title('Класс отеля')
  const stars=dev71ClassPicker(v,dev71Draft(v).stars,()=>redraw())
  const artUpdate=dev63Preview(v,{floors:1,perFloor:2,stars:stars.value})
  const preview=para('');const redraw=()=>{const n=Number(floors.value)*Number(per.value),cost=n*Math.round(d.unitCost*M.dev62Classes[Number(stars.value)].cost/100);preview.textContent=n+' номеров · ориентир шести этапов '+fmt(cost)+(n>d.maxRooms?' · превышен лимит участка':'');submit.disabled=n>d.maxRooms||name.value.trim().length<2;artUpdate({floors:Number(floors.value),perFloor:Number(per.value),stars:Number(stars.value)})}
  const submit=add('Утвердить проект',()=>{if(event('build289','design61',{id:k,type:type.value,name:name.value.trim(),floors:Number(floors.value),perFloor:Number(per.value),stars:Number(stars.value)}))dev61Detail(k)},primary)
  for(const x of [name,floors,per])x.addEventListener('input',redraw);redraw()
 }else{
  const c=p.custom61
  dev63StylePanel(k,v)
  para(c?c.name+' · '+c.floors+' этажей × '+c.perFloor+' номеров · '+M.dev62Classes[c.stars].name:v.plot.rooms+' номеров')
  if(c&&p.opened===null)dev71GrowthStrip(v,c.stars)
  if(k==='ritsaAnnex'){
   para('Первый корпус: 27 номеров · новый: '+v.plot.rooms+' · общий план '+v.campusRooms+' номеров. Учёт корпусов пока отдельный.')
   if(!p.renovationEnd)add('Реновация первого корпуса · '+fmt(d.renovation),()=>confirm('Реновация Рицы',d.renovation,'renovate61'),primary,s.cash<d.renovation)
   else para(v.renovated?'Реновация завершена':'Реновация до дня '+p.renovationEnd)
  }
  para('Вложено '+fmt(p.spent)+' · этапы '+p.completed.length+'/6 · среднее качество '+M.build289Quality(p)+'%')
  if(p.partner67||p.buyout68||c&&p.type==='hotel'&&!p.conversion65&&k!=='ritsaAnnex'&&p.opened===null&&!p.active&&!p.completed.length)add(p.partner67?'Долевое партнёрство':'Привлечь инвестора',()=>dev67Board(k),primary)
  if(p.partner67&&p.opened!==null){const r=M.build289Daily(s,p);para('Прибыль объекта '+fmt(r.operatingNet)+' · партнёру '+fmt(r.partnerProfit)+' · игроку '+fmt(r.net))}
  if(p.opened!==null){add('Управление гостиницей',()=>dev69Control(k),primary);const q=M.build289Daily(s,p);para('Работает · загрузка '+q.occupied+'/'+q.rooms+' · прогноз за сутки '+fmt(q.net)+' · накоплено '+fmt(p.earned));if(c){add('Ремонт и улучшение номеров',()=>dev62Rooms(k),primary);if(p.type==='hotel'){add('Расширение и звёздность',()=>dev64Growth(k),primary);add('Кредит под залог гостиницы',()=>dev68Bank(k))}}add('Тарифы, услуги и продажи',()=>portal('build'),primary)}
  else if(p.conversion65&&!p.conversion65.done)para('Реконструкция до дня '+p.conversion65.end+' · принятые проверки '+p.completed.length+'/6')
  else if(p.active)para('Работы до дня '+p.active.end)
  else if(p.completed.length<6){
   for(const contractor of ['economy','normal','premium'])for(const material of ['normal','premium']){
    const q=M.build289Quote(s,k,contractor,material)
    if(q)add(q.name+' · '+M.build289Contractors[contractor].name+' / '+M.build289Materials[material].name+' · '+fmt(q.price)+(q.partnerPay?' · твой платёж '+fmt(q.ownPay):'')+' · '+q.days+' дн. · '+q.quality+'%',()=>confirm(q.name+(q.partnerPay?' · инвестор '+fmt(q.partnerPay):''),q.ownPay,'stage',{contractor,material}),'',!q.ready)
   }
  }else if(M.build289Quality(p)<85){const cost=Math.ceil(v.plot.rooms*v.plot.unitCost*.035);add('Устранить дефекты · '+fmt(cost),()=>confirm('Устранение дефектов',cost,'fix'),primary,s.cash<cost||p.fixes>=2)}
  else add('Открыть новый объект',()=>{if(event('build289','open',{id:k}))dev61Detail(k)},primary,!v.renovated)
  add('Следующие сутки',endDay)
 }
 story72Return(k)
 add('Все участки',()=>dev61Hub(d.marketRegion))
}

function businessHub(){
 sheet('Бизнес','Кошелёк · '+fmt(S().cash))
 add('Купить землю',()=>dev61Hub(),primary)
 add('Управление гостиницами',hotelPortfolio)
 add('Мои предприятия',firmPortfolio)
 add('Сравнить предприятия',firmCompare)
 add('Недвижимость и инвестиции',property)
 add('Банк и финансы',money)
 add('Капитал и обязательства',capitalBoard)
 const more=el('details');more.dataset.businessMore='true'
 const summary=el('summary');summary.textContent='Ещё';more.append(summary)
 const group=el('div');group.style.cssText='display:grid;gap:8px;margin-top:8px';more.append(group);rows.append(more)
 for(const [label,fn] of [
  ['Купить или арендовать гостиницу',hotelPortfolio],['Гостиничный портфель RELEXIA',dev69Network],['Выбрать сезон аренды',()=>seasonalLeaseBoard()],['Инвестиционный план',investmentBoard],['Штаб и сеть отелей',network547Board],['Строительство Островского',()=>enter('ostrovsky')],['Бухгалтерия сети',accounting549Board],['Все гостиницы и курорты',allDestinations],['Персонал и карьера',people],['Путь к первому отелю',progress450Board],['Сюжетная кампания',campaignHub]
 ])add(label,fn,'',false,group)
}
// All amounts come from existing domain models. Never add predicted cash to the wallet.
function capitalBoard(){
 const s=S(),b=M.bank279Summary(s),c=M.balance419Summary(s),net=network547Summary(s,M)
 sheet('Капитал и обязательства','Игровые RC · день '+s.day)
 const line=(key,label,value)=>{const p=para(label+' · '+fmt(value));p.dataset.capital=key;return p}
 line('cash','Кошелёк',b.cash)
 line('assets','Расчётная стоимость имущества и предприятий',b.property)
 line('deposits','Вклады',b.deposits)
 line('fund','Инвестиционный фонд',b.fund)
 line('bankDebt','Банковский долг',b.debt)
 line('arrears','Из него просрочено',b.arrears)
 line('operatingDebt','Операционный долг',b.operatingDebt)
 line('utilities','Коммунальный долг отдельно',net.debt)
 line('net','Чистый капитал по модели банка',b.net)
 para('Чистый капитал банка не является наличными и не вычитает отдельно показанный коммунальный долг. Не складывай его с оценкой активов.')
 para('Кредитная история: '+b.score+' · доход за '+c.days+' закрытых дней '+fmt(c.income)+' · лимит платежей '+fmt(c.limit)+' · текущая нагрузка '+fmt(c.monthly))
 if(b.workout||b.defaulted)para('Финансовые ограничения: проверь условия банка до новых вложений.')
 add('Банк и финансы',money,primary)
 add('Инвестиционный план',investmentBoard)
 add('Назад к бизнесу',businessHub)
}
function investmentBoard(share=50){
 // DOM onclick handlers may pass a PointerEvent; only explicit percentage choices are valid.
 if(![25,50,75,100].includes(share))share=50
 const p=M.progress450Plan(S())
 const wage=Math.max(0,Math.floor(Number(p.wage)||0))
 const savings=Math.floor(wage*share/100)
 sheet('Инвестиционный план','Капитал '+fmt(p.cash)+' · '+(p.role?p.role+' · '+fmt(wage)+' за смену':'Профессия не выбрана'))
 const scenario=para('Сценарий: откладывать '+share+'% зарплаты · '+fmt(savings)+' за смену · на расходы '+fmt(wage-savings))
 scenario.dataset.wage=wage
 scenario.dataset.savings=savings
 for(const ratio of [25,50,75,100])add('Откладывать '+ratio+'%',()=>investmentBoard(ratio),ratio===share?primary:'')
 if(!wage)para('Для расчёта срока выбери профессию с оплатой смены.')
 const need=(label,target,shortfall,days)=>{
  const gap=Math.max(0,Math.ceil(Number(shortfall)||0))
  const shifts=gap===0?0:savings>0?Math.ceil(gap/savings):null
  const line=para(label+' · цель '+fmt(target)+' · Не хватает '+fmt(gap)+' · '+(shifts===null?'нет накоплений для прогноза':shifts===0?'цель достигнута':shifts+' смен при выбранном сценарии'))
  line.dataset.savingsTarget=gap
  line.dataset.shifts=shifts===null?'unavailable':shifts
 }
 if(p.firm){need(p.firm.name,p.firm.required,p.firm.shortfall,p.firm.workDays);add('Сравнить предприятия',firmCompare)}
 if(p.lease){need('Аренда: '+p.lease.name,p.lease.recommended,p.lease.shortfall,p.lease.workDays);para('Базовый прогноз: 30 дней '+fmt(p.lease.net30)+' · 90 дней '+fmt(p.lease.net90)+' · год '+fmt(p.lease.annual))}
 add('Сравнить аренду гостиниц',progress450Leases,primary)
 add('Выбрать сезон аренды',()=>seasonalLeaseBoard())
 if(!M.project258Owned(S()).length)need('Апартамент Островского',M.project258Price,Math.max(0,M.project258Price-p.cash),null)
 if(p.first){
  need(p.first.name+' '+p.first.room,p.first.price,p.first.shortfall,p.first.workDays)
  if(p.first.mortgage)para('Ипотека · взнос и первый платёж '+fmt(p.first.mortgage.required)+' · '+(p.first.mortgage.ready?'доступна по текущим условиям':'пока не доступна'))
 }
 add('Недвижимость и инвестиции',property)
 add('К рабочим сменам',work)
 para('Это сценарий накоплений, а не списание денег. Расчёт учитывает только выбранную долю зарплаты, без прочих доходов, изменения ставки, обязательных платежей и выходных. Прогноз не гарантирует прибыль.')
 add('Назад к бизнесу',businessHub)
}
function firmQuote(type,s=S()){
 const d=M.biz379Types[type],reserve=M.balance419Reserve(s,d),firms=M.biz379State(s)?.firms||[],bank=M.bank279Summary(s)
 const region=M.life349State(s).region
 const reason=!s.ownership258?'Раздел ещё не открыт':bank.operatingDebt||bank.workout?'Финансовые ограничения':firms.length>=12?'Лимит предприятий':firms.some(b=>b.type===type&&b.region===region)?'Такое предприятие уже есть в регионе':s.cash<d.entry+reserve?'Недостаточно капитала':''
 return {type,d,reserve,required:d.entry+reserve,shortfall:Math.max(0,d.entry+reserve-s.cash),reason}
}
// Forecast a new firm's operating cash curve, without mutating state or buying it.
function firmHorizon(s,type,firm=null){
 const region=M.life349State(s).region
 const f=firm||{type,region,level:1,rate:100,active:true,adsEnd:0,contractEnd:0,hotel:null}
 let total=0,min=0,net30=0
 for(let i=0;i<90;i++){
  total+=M.biz379Daily({...s,day:s.day+i},f).net
  min=Math.min(min,total)
  if(i===29)net30=total
 }
 return {net30,net90:total,peakDeficit:-min}
}
function firmCompare(){
 sheet('Сравнение предприятий','Вход и обязательный резерв · '+fmt(S().cash))
 for(const q of Object.keys(M.biz379Types).map(k=>firmQuote(k)).sort((a,b)=>a.required-b.required)){
  const b=add(q.d.name+' · '+fmt(q.required),()=>firmDetail(q.type))
  b.dataset.firmQuote=q.type
  const p=el('small');p.textContent='Вложение '+fmt(q.d.entry)+' · Резерв '+fmt(q.reserve)+' · '+(q.reason||'Доступно по капиталу');b.append(p)
 }
 add('Назад к бизнесу',businessHub)
}
function firmDetail(type){
 const q=firmQuote(type)
 sheet(q.d.name,'Открытие предприятия · '+M.life349Regions[today().region].name)
 para('Вложение '+fmt(q.d.entry)+' · обязательный резерв '+fmt(q.reserve)+' · всего для входа '+fmt(q.required))
 para('Не хватает '+fmt(q.shortfall)+' · остаток после покупки '+fmt(S().cash-q.d.entry))
 para('Базовая цена '+fmt(q.d.price)+' · переменные расходы на единицу '+fmt(q.d.cost)+' · мощность '+q.d.cap+' в день · базовые постоянные расходы '+fmt(q.d.fixed))
 const forecast=M.biz379Daily(S(),{type,region:M.life349State(S()).region,level:1,rate:100,active:true,adsEnd:0,contractEnd:0,hotel:null})
 para('Прогноз нового предприятия на текущие сутки при базовой цене:')
 const preview=para('Продажи '+forecast.retail+' из '+forecast.cap+' · выручка '+fmt(forecast.gross)+' · переменные расходы '+fmt(forecast.cost)+' · постоянные '+fmt(forecast.fixed)+' · реклама '+fmt(forecast.marketing)+' · прибыль '+fmt(forecast.net))
 preview.dataset.firmForecast=type
 for(const key of ['gross','cost','fixed','marketing','net'])preview.dataset[key]=forecast[key]
 const horizon=firmHorizon(S(),type)
 const line=para('Прогноз 30 суток '+fmt(horizon.net30)+' · 90 суток '+fmt(horizon.net90)+' · максимальный кассовый провал '+fmt(horizon.peakDeficit))
 line.dataset.firmHorizon=type
 line.dataset.net30=horizon.net30;line.dataset.net90=horizon.net90;line.dataset.peakdeficit=horizon.peakDeficit
 const prudent=q.d.entry+Math.max(q.reserve,horizon.peakDeficit)
 para('Расчётный капитал для входа с покрытием провала первых 90 суток: '+fmt(prudent)+' · не хватает '+fmt(Math.max(0,prudent-S().cash)))
 if(horizon.net30<=0)para('Внимание: по базовому прогнозу первый месяц не прибыльный. Рассмотри другой бизнес или дождись сезона.')
 para('Прогноз фиксирует текущую цену и модель сезона; не гарантирует прибыль и не учитывает прочие активы, личные расходы или новые договоры.')
 const margin=q.d.price-q.d.cost
 const fixed=q.d.fixed
 const breakeven=margin>0?Math.max(0,Math.ceil(fixed/margin)):null
 const capacity=q.d.cap
 const info=para('Базовый вклад на единицу '+fmt(margin)+' · '+(breakeven===null?'положительной маржи нет': 'Точка безубыточности '+breakeven+' ед./день · '+(capacity>0?Math.ceil(breakeven*100/capacity)+'% мощности':'мощность не задана')))
 info.dataset.margin=margin
 info.dataset.fixed=fixed
 info.dataset.breakEven=breakeven===null?'unavailable':breakeven
 if(breakeven!==null&&breakeven>capacity)para('Внимание: базовая точка безубыточности выше мощности.')
 para('Расчёт точки безубыточности только по базовой цене и расходам, не учитывает сезонные изменения и дополнительные обязательства. Реальный игровой результат зависит от загрузки, сезона, цены и расходов. Резерв остаётся в кошельке.')
 if(q.reason)para(q.reason)
 add('Открыть предприятие',()=>firmConfirm(type),primary,!!q.reason)
 add('Назад к предприятиям',firmCompare)
}
function firmConfirm(type){
 const q=firmQuote(type)
 if(q.reason)return firmDetail(type)
 sheet('Подтверждение сделки',q.d.name+' · '+M.life349Regions[M.life349State(S()).region].name)
 para('Будет списано '+fmt(q.d.entry)+' · остаток '+fmt(S().cash-q.d.entry)+' · необходимый резерв '+fmt(q.reserve))
 para('Резерв остаётся в кошельке. Прибыль не гарантирована, в убыточный день возможны расходы.')
 add('Подтвердить за '+fmt(q.d.entry),()=>{
  if(firmQuote(type).reason)return firmDetail(type)
  if(!M.biz379State(S())&&!event('biz379','start'))return firmDetail(type)
  if(event('biz379','open',{type}))firmPortfolio()
  else firmDetail(type)
 },primary)
 add('Отмена',()=>firmDetail(type))
}
function firmPortfolio(){
 const s=S(),firms=M.biz379State(s)?.firms||[]
 sheet('Мои предприятия','Действующие и приостановленные · '+firms.length)
 if(!firms.length)para('Предприятий пока нет. Сравни условия открытия и накопи резерв.')
 for(const b of firms){
  const q=M.biz379Daily(s,b)
  add(M.biz379Types[b.type].name+' · '+(b.active?'работает':'приостановлено')+' · прогноз '+fmt(q.net),()=>firmManage(b.n))
  para(M.life349Regions[b.region].name+' · вложено '+fmt(b.invested)+' · накоплено '+fmt(b.earned))
 }
 add('Управлять предприятиями',()=>portal('business'),primary)
 add('Сравнить предприятия',firmCompare)
 add('Назад к бизнесу',businessHub)
}
function firmManage(n){
 const s=S(),z=M.biz379State(s),b=z?.firms.find(f=>f.n===n)
 if(!b)return firmPortfolio()
 const d=M.biz379Types[b.type],q=M.biz379Daily(s,b),last=z.last.find(f=>f.n===n)
 sheet(d.name,M.life349Regions[b.region].name+' · '+(b.active?'работает':'приостановлено')+' · уровень '+b.level)
 para('Прогноз сегодня: выручка '+fmt(q.gross)+' · переменные расходы '+fmt(q.cost)+' · постоянные '+fmt(q.fixed)+' · реклама '+fmt(q.marketing)+' · результат '+fmt(q.net))
 if(last)para('Последние закрытые сутки · день '+last.day+' · результат '+fmt(last.net))
 para('Накопленный операционный результат '+fmt(b.earned)+' за '+b.days+' суток · вложено '+fmt(b.invested))
 const scenarios=[80,90,100,110,120].map(rate=>({rate,daily:M.biz379Daily(s,{...b,rate}),horizon:firmHorizon(s,b.type,{...b,rate})}))
 const best=scenarios.slice().sort((a,b)=>b.horizon.net90-a.horizon.net90)[0]
 para('Лучший из пяти тарифов по прогнозу на 90 суток: '+best.rate+'% · '+fmt(best.horizon.net90))
 for(const x of scenarios){
  add(x.rate+'% базовой цены · '+fmt(x.daily.price)+' · сутки '+fmt(x.daily.net)+' · 90 суток '+fmt(x.horizon.net90),()=>{event('biz379','price',{n,rate:x.rate});firmManage(n)},'',b.rate===x.rate)
 }
 if(b.level===1){
  const cost=Math.ceil(d.entry*.65),reserve=Math.ceil(M.balance419Reserve(s,d)*1.65)
  const before=firmHorizon(s,b.type,b),after=firmHorizon(s,b.type,{...b,level:2})
  const need=cost+Math.max(reserve,after.peakDeficit),bank=M.bank279Summary(s)
  para('Расширение: вложение '+fmt(cost)+' · резерв '+fmt(Math.max(reserve,after.peakDeficit))+' · прибыль 90 суток '+fmt(before.net90)+' → '+fmt(after.net90)+' · прирост '+fmt(after.net90-before.net90))
  add('Расширить предприятие · '+fmt(cost),()=>{
   sheet('Расширение предприятия','Стоимость '+fmt(cost)+' · прогноз не гарантирует прибыль')
   para('Мощность '+d.cap+' → '+(d.cap*2)+' · постоянные расходы увеличатся')
   add('Подтвердить расширение',()=>{const now=S(),live=M.biz379State(now)?.firms.find(f=>f.n===n);if(live?.level===1&&now.cash>=need)event('biz379','upgrade',{n});firmManage(n)},primary)
   add('Отмена',()=>firmManage(n))
  },'',s.cash<need||!!bank.operatingDebt||!!bank.workout)
 }
 if(b.active&&(d.field||b.type==='clean')&&b.contractEnd<=s.day)add('Внешний договор на 90 суток · 5 000 RC',()=>personalConfirm('Внешний договор',5000,()=>{event('biz379','contract',{n});firmManage(n)},()=>firmManage(n)),'',s.cash<5000)
 if(b.contractEnd>s.day)para('Внешний договор действует до дня '+b.contractEnd)
 add('Сотрудники · '+(b.staff75?'1':'0'),()=>story75Personnel(n))
 if(M.story75View(s).entry?.n===n&&!M.story75View(s).entry.done)add('К сюжету',story75Home)
 if(M.story76View(s).entry?.n===n&&!M.story76View(s).entry.done)add('К кризису',story76Home)
 add('Истории предпринимателя',saga60)
 const locked=!!b.hotel||b.contractEnd>s.day
 add(b.active?'Приостановить работу':'Возобновить работу',()=>{event('biz379','pause',{n});firmManage(n)},primary,b.active&&locked)
 const sale=Math.floor(b.invested*.55)
 add('Продать предприятие · '+fmt(sale),()=>{
  sheet('Продажа предприятия',d.name+' · поступит '+fmt(sale))
  add('Подтвердить продажу',()=>{if(event('biz379','sell',{n}))firmPortfolio();else firmManage(n)},primary)
  add('Отмена',()=>firmManage(n))
 },'',locked)
 if(locked)para('Для продажи или остановки сначала завершите договор и отключите внутреннюю поставку.')
 add('Расширенные операции',()=>portal('business'))
 add('Назад к предприятиям',firmPortfolio)
}
function weather(){
 const t=today()
 sheet(M.life349Regions[t.region].name,t.weatherName+' · '+t.temp+' °C'+(t.event?' · '+t.event.name:''))
 add('Поездки',travel,primary);add('Закрыть игровые сутки',endDay)
}
function companion(who){
 const lexi=who==='lexi'
 sheet(lexi?'Лекси':'Релекс',lexi?'Покажу отели на побережье. Можно сначала осмотреть номер и проверить, свободен ли он.':'Выберем смену? В отделе кадров можно посмотреть обязанности и оплату.')
 add(lexi?'Посмотреть отели':'Пойти на смену',lexi?pickHotel:()=>locate(work),primary)
 add('Мои задания',tasks);add('Диалог с наставниками',greet)
}
function cycle(offset){
 const keys=Object.keys(sites[id][5])
 show(id,keys[(keys.indexOf(zone)+offset+keys.length)%keys.length])
}
function clearView(){
 const clear=device.classList.toggle('clear')
 $r('.focus').setAttribute('aria-pressed',String(clear))
}
function freeRoom(){
 const next=roomFlags(id).find(f=>f.status==='free')
 if(next)show(id,'room',next.id)
 else roomList()
}
function roomStep(offset){
 const flags=roomFlags(id)
 show(id,'room',flags[(flags.findIndex(f=>f.id===currentRoom.id)+offset+flags.length)%flags.length].id)
}
const actions={
 ...ost.actions,
 wingPrev:()=>selectWing(wing<2?5:wing-1),wingNext:()=>selectWing(wing%5+1),wingAll:()=>selectWing(wing?0:1),
 map,hotels:pickHotel,project:()=>show('ostrovsky'),staff:people,finance:money,tasks,
 profile,menu:dashboard,day:endDay,weather,regions:allDestinations,wallet:money,business:businessHub,phone:()=>api.interact('phone'),
 relex:()=>companion('relex'),lexi:()=>companion('lexi'),
 manage:()=>hotelControl(id),guests:locationDesk,stats:summary,book,service:more,venue,
 rooms:roomList,roomInfo:roomDetail,zones:chooseZone,assets:property,
 prevRoom:()=>roomStep(-1),nextRoom:()=>roomStep(1),next:()=>cycle(1),prev:()=>cycle(-1),
 plus:()=>adjust(zoomMap+.5),minus:()=>adjust(zoomMap-.5),focus:clearView,freeRoom
}
let zoomMap=1,tx=0,ty=0
function transform(){
 const layer=$r('.land')
 if(!layer)return
 const x=stage.clientWidth*(zoomMap-1)/2,y=stage.clientHeight*(zoomMap-1)/2
 tx=Math.min(x,Math.max(-x,tx));ty=Math.min(y,Math.max(-y,ty))
 layer.style.transform='translate3d('+tx+'px,'+ty+'px,0) scale('+zoomMap+')'
 layer.style.setProperty('--pin',String(1/Math.sqrt(zoomMap)))
}
function adjust(to,x=0,y=0){
 const k=Math.max(1,Math.min(2.5,to))
 tx=x+(tx-x)*k/zoomMap;ty=y+(ty-y)*k/zoomMap
 zoomMap=k;transform()
}
const points=new Map()
let start,blockedUntil=0
const distance=()=>{const [a,b]=points.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
stage.addEventListener('pointerdown',e=>{
 if(id&&!e.target.closest('.backdrop,.dataCard,.caption')||!id&&!e.target.closest('.land'))return
 points.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(points.size===1)start={x:e.clientX,y:e.clientY,changed:false,multiple:false}
 else if(start){start.changed=true;start.multiple=true}
})
stage.addEventListener('pointermove',e=>{
 const a=points.get(e.pointerId)
 if(!a||!start)return
 const d=distance(),dx=e.clientX-a.x,dy=e.clientY-a.y
 a.x=e.clientX;a.y=e.clientY
 if(Math.hypot(a.x-start.x,a.y-start.y)>10)start.changed=true
 if(id||!start.changed)return
 if(d){
  const rect=stage.getBoundingClientRect(),[p,q]=points.values()
  adjust(zoomMap*distance()/d,(p.x+q.x-rect.width)/2-rect.left,(p.y+q.y-rect.height)/2-rect.top)
 }else{tx+=dx;ty+=dy;transform()}
})
function finish(e){
 if(!points.delete(e.pointerId)||!start||points.size)return
 const dx=e.clientX-start.x,dy=e.clientY-start.y
 if(start.changed)blockedUntil=performance.now()+240
 if(e.type==='pointerup'&&id&&!start.multiple&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)cycle(dx<0?1:-1)
 else if(e.type==='pointerup'&&id&&!start.changed&&device.classList.contains('clear'))clearView()
 start=null
}
stage.addEventListener('pointerup',finish)
stage.addEventListener('pointercancel',finish)
window.addEventListener('resize',transform)
shadow.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-a]')
 if(!btn||(performance.now()<blockedUntil&&btn.closest('.land,.dataCard,.caption,.ostPin')))return
 const a=btn.dataset.a
 if(a.startsWith('wing-'))return selectWing(Number(a.slice(5)))
 if(isProject()&&a.startsWith('ost-'))return ost.select(a.slice(4))
 if(a.startsWith('site-'))return show(a.slice(5))
 if(a.startsWith('z-'))return show(id,a.slice(2))
 actions[a]?.()
})
function leave(){
 shell.hidden=true
 window.RitsaActive=false
 close()
}
function launch(){
 if(!S().journey330?.path||intro.open||!RW42.isHome())return
 if(extra&&extra!=='preview'){toast('Сначала заверши текущую сцену');return}
 close()
 window.RitsaActive=true
 shell.hidden=false;id=''
 render()
}
function refresh(){
 if(RW42.isHome()&&document.body.classList.contains('rw57ledger'))document.body.classList.remove('rw57ledger')
 if(shell.hidden||!RW42.isHome())return
 if(serviceArea&&panel.hidden){
  if(extra===serviceArea)extra=''
  serviceArea=''
 }
 if(extra&&extra!==serviceArea&&extra!=='preview'){
  shell.hidden=true;window.RitsaActive=false;return
 }
 const changed=previousDay!==S().day
 if(panel.hidden){
  if(changed)currentRoom=null
  if(id===hotel&&paid()&&viewRooms(id)&&(scene==='room'||zone==='room'&&currentRoom?.mine))show(id,'room',paid())
  render()
 }else header()
}
new MutationObserver(refresh).observe(panel,{attributes:true,attributeFilter:['hidden']})
new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['class']})
const office=$('rw229main')
new MutationObserver(records=>{
 if(!document.body.classList.contains('rw57ledger'))return
 if(office.hidden){RW42.show();return}
 if(records.some(r=>r.type==='childList')){
   const active=office.querySelector('[data-e229].active')
   if(active){
    const tabs=active.parentElement
    tabs.scrollLeft=active.offsetLeft-tabs.offsetLeft-30
   }
 }
}).observe(office,{attributes:true,attributeFilter:['hidden'],childList:true})
const room={canOpen:k=>!shell.hidden&&!!sites[k]&&viewRooms(k),open:(k,r)=>enter(k,'room',r),decorateDesk,keyCard}
return {launch,leave,room,visit(k){if(shell.hidden)return false;if(!sites[k]){leave();return false}enter(k);return true}}
})()
const defaultTour=()=>{
 const flags=new URLSearchParams(location.search)
 if(['photo','classic','legacy'].some(flag=>flags.get(flag)==='1'))return classicTour()
 resort57.launch()
}
