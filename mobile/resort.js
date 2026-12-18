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
// Anchors are in % of the unscaled illustration. Each hit area includes its building.
const sites={
 nairi:['Наири',4,29,13,13,{front:['bay',0]}],
 ostrovsky:['Островский',0,77,12,14,{front:['bay',1]}],
 arli:['Грейс Арли',3,33,27,15,{front:['suite',3],reception:['bay',3],pool:['bay',2]}],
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
function roomFlags(k){
 const state=S()
 const preview=state.season53?state:{...state,season53:{start:state.day}}
 return roomDoorSnapshot50(M,preview,k,M.guest309AllRooms(k),stay()?.hotel===k?stay().room:null)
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
 hud.innerHTML='<div class="top"><button class="user" data-a="profile"><i></i><span><b>'+plain(player)+'</b><small>Ур. '+(ix+1)+'</small><em style="--xp:'+progress+'%"></em></span></button>'+
 '<div class="center"><strong>'+glyph('crown',16)+'RELEXIA WORLD</strong><button class="wallet" data-a="wallet" aria-label="Кошелёк, '+money+'"><i>RC</i><b style="font-size:'+ (money.length>13?11:money.length>10?13:15)+'px">'+money+'</b>'+glyph('plus',15)+'</button></div>'+
 '<button data-a="relex" class="pet"><i></i>Релекс</button><button data-a="lexi" class="pet cat"><i></i>Лекси</button></div>'+
 '<div class="clock"><button data-a="day">'+glyph('calendar',16)+c.date+' '+month+' '+c.year+'<span>День '+s.day+'</span></button>'+
 '<button data-a="weather">'+glyph(t.weather==='sun'?'sun':'cloud',19)+(t.temp>0?'+':'')+t.temp+'°C</button><button data-a="menu" aria-label="Меню">'+glyph('menu',21)+'</button></div>'
}
function projectText(){
 const p=M.build289Ost(S())
 return p?(p.opened?'Введён в эксплуатацию':'Этап '+p.stage+' из 6'):'Проект'
}
const network=[['map','map','Карта'],['hotels','hotel','Отели'],['project','build','Стройка'],['staff','staff','Персонал'],['finance','cash','Финансы']]
const menuBar=arr=>arr.map(([a,k,t],i)=>cmd(a,k,t,i?'':'gold')).join('')
function map(){
 id='';zone='front';currentRoom=null
 device.className='regional'
 bottom.innerHTML=menuBar(network)
 stage.innerHTML='<div class="world"><div class="land">'+
 Object.entries(sites).map(([k,[name,n,x,y,h]])=>'<button aria-label="'+name+'" data-k="'+k+'" data-a="site-'+k+'" class="marker '+(k==='global'?'hero':'')+'" style="left:'+x+'%;top:'+y+'%;height:'+h+'%"><span>'+name+(n?medallion(n):'<small>'+(k==='ritsa'?'Гостевой дом':projectText())+'</small>')+'</span></button>').join('')+
 '<i class="sea">Чёрное море</i><div class="surf"></div></div></div>'+
 '<button class="region" data-a="regions">'+glyph('mountain',23)+'Большой Сочи'+glyph('next',15)+'</button>'+
 '<div class="lens">'+cmd('plus','plus','Приблизить')+cmd('minus','minus','Отдалить')+'</div>'+
 '<button class="diary" data-a="tasks">'+glyph('tasks',24)+'Задания</button>'
 transform()
}
function zoneName(z){
 if(id==='arli'&&z==='front')return 'Комплекс'
 return label[z]
}
function roomArt(){
 if(id==='ritsa'&&zone==='room')return [M.ritsaRoom251(currentRoom.id).category]
 return sites[id][5][zone]
}
function areaKey(){
 return [...catalog50[id].zones].find(a=>zone540Keys[a]===zone)
}
function detailBlock(q){
 if(isProject())return '<button class="dataCard construction" data-a="build">'+glyph('build')+'<span>Строительство<b>'+projectText()+'</b></span>'+glyph('next',15)+'</button>'
 const l=q.open?q.load+'%':'Закрыто'
 return '<button class="dataCard" data-a="stats"><span>'+glyph('bed',22)+'<small>Номера</small><b>'+q.total+'</b></span>'+
 '<span>'+glyph('chart',21)+'<small>Загрузка</small><b>'+l+'</b></span></button>'
}
function sceneActions(q){
 const base=[['manage','gear','Управление'],['rooms','bed','Номера'],['guests','guests','Гости'],['staff','staff','Персонал'],['finance','cash','Финансы']]
 const back=['z-front','back','Отель'],staff=['staff','staff','Персонал'],info=['stats','info','Сводка']
 if(isProject())return [['build','build','Стройка'],['assets','home','Активы'],['finance','cash','Финансы'],['map','back','Карта']]
 if(zone==='front')return base
 if(zone==='reception'||zone==='lobby')return [['book','key','Заселение'],['rooms','bed','Номера'],['guests','guests','Гости'],['service','bell','Сервис'],back]
 if(zone==='room')return [['rooms','bed','Номера'],[currentRoom.mine?'day':'book','key',currentRoom.mine?'Выезд':'Бронь'],['service','bell','Сервис'],['roomInfo','info','Детали'],back]
 if(zone==='hall')return [['z-room','bed','Номер'],['rooms','key','Выбрать'],[id==='ritsa'?'z-lobby':'z-reception','bell',id==='ritsa'?'Холл':'Ресепшен'],staff,back]
 return [['venue',ico[zone],zone==='restaurant'?'Заказы':'Сервис'],['guests','guests','Гости'],staff,info,back]
}
function venueUI(q){
 const area=areaKey(),v=area&&service540View(S(),id,area)
 if(!v)return cmd('manage','gear','Управление','quickSingle')
 const summary=v.open?(v.managed?'Гости':'Прогноз')+' · '+v.total:'Закрыто'
 return '<button class="miniStatus" data-a="venue">'+glyph(ico[zone],19)+summary+glyph('next',15)+'</button>'
}
function propertyUI(){
 const q=atlasState().hotels[id], [,n,,,,pics]=sites[id],front=zone==='front'
 const key=zone==='room'
 const address=({global:'Адлер · Демократическая, 6/9',arli:'Адлер · 5 корпусов',ritsa:'Адлер · Корпус 2',cruise:'Адлер · Курортный городок',lazur:'Адлер · Первая линия',nairi:'Центральный Сочи',paraiso:'Адлер',ostrovsky:'Центральный Сочи'})[id]
 const ttl=front?fullName(id):key?'Номер '+currentRoom.id:zoneName(zone)
 const sub=front?address:fullName(id)
 const rail=network.concat([['tasks','tasks','Задания']])
 let options=''
 if(front){
  const zones=Object.keys(pics).slice(1)
  if(zones.length)options='<div class="thumbs" style="--n:'+zones.length+'">'+zones.map(z=>'<button data-a="z-'+z+'">'+art(pics[z])+'<span>'+zoneName(z)+'</span></button>').join('')+'</div>'
  else options=cmd(isProject()?'assets':'book',isProject()?'home':'key',isProject()?'Апартаменты':'Бронирование','quickSingle')
 }else if(key){
  const status=currentRoom.status
  options='<div class="roomSteps"><button data-a="prevRoom" aria-label="Предыдущий номер">'+glyph('prev')+'</button><button class="'+status+'" data-a="rooms"><b>'+currentRoom.id+'</b><span>'+currentRoom.label+'</span></button><button data-a="nextRoom" aria-label="Следующий номер">'+glyph('next')+'</button></div>'
 }else if(zone==='reception'||zone==='lobby'){
  options='<div class="quick">'+cmd('book','calendar','Бронирование')+cmd(stay()?.hotel===id?'day':'guests',stay()?.hotel===id?'suitcase':'guests',stay()?.hotel===id?'Выезд':'Гости')+cmd('stats','info','Об отеле')+'</div>'
 }else if(zone==='hall'){
  options=cmd('rooms','key','Выбрать номер','quickSingle')
 }else options=venueUI(q)
 device.className='hotelView '+zone
 stage.innerHTML='<div class="backdrop">'+art(roomArt(),'large')+(['spa','pool'].includes(zone)?'<div class="surf"></div>':'')+'</div>'+
 '<div class="rail">'+rail.map(([a,k,t])=>cmd(a,k,t)).join('')+'</div>'+
 '<button data-a="'+(front?'stats':'zones')+'" class="caption"><div><b>'+ttl+'</b>'+(front&&n?medallion(n):'')+'</div><small>'+sub+'</small></button>'+
 '<button class="focus" data-a="focus" aria-label="Интерфейс">'+glyph('focus',21)+'</button>'+
 (front?detailBlock(q):'')+
 '<div class="actions">'+options+(front?'':'<div class="switch"><button data-a="prev" aria-label="Предыдущая сцена">'+glyph('prev',18)+'</button><button data-a="zones" aria-label="Все сцены">'+Object.keys(pics).map(z=>'<i class="'+(z===zone?'lit':'')+'"></i>').join('')+'</button><button data-a="next" aria-label="Следующая сцена">'+glyph('next',18)+'</button></div>')+'</div>'
 bottom.innerHTML=menuBar(sceneActions(q))
}
function show(k,z='front',room=null){
 if(!Object.hasOwn(sites,k)||!Object.hasOwn(sites[k][5],z))return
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
  const q=all[k],b=add('',()=>enter(k),'rw57row')
  b.innerHTML=art(sites[k][5].front)+'<span><b>'+fullName(k)+'</b><small>'+(q?q.total+' ном. · '+(q.open?'Загрузка '+q.load+'%':'Закрыто'):projectText())+'</small></span>'+glyph('next',16)
 }
 add('Вся сеть · 19 объектов',allDestinations)
}
function allDestinations(){
 sheet('Все курорты')
 for(const k of Object.keys(catalog50)){
  const r=region(k)
  add((sites[k]?fullName(k):M.econ229Data[k].name)+' · '+M.life349Regions[r].name,()=>{
   if(sites[k])return enter(k)
   if(r!==today().region)return trip(r,k)
   leave();visit50(k)
  })
 }
}
function roomList(){
 const flags=roomFlags(id),q=atlasState().hotels[id]
 sheet('Номера · '+fullName(id),q.open?q.occupied+' из '+q.capacity+' занято в сезонном фонде. Всего в игре '+q.total+'.':'Отель закрыт до сезона.')
 if(!q.local)add('Маршрут до отеля',()=>trip(region(id),id),primary)
 else add('Бронирование',book,primary)
 let mode='all'
 const wrap=el('div','rw57tabs'),cards=el('div','rw57rooms')
 rows.append(wrap,cards)
 function paint(){
  wrap.replaceChildren();cards.replaceChildren()
  for(const [k,text] of [['all','Все'],['free','Свободные'],['occupied','Занятые']]){
   const test=d=>k==='all'||(k==='occupied'?['mine','occupied','booked'].includes(d.status):d.status===k)
   const list=flags.filter(test)
   add(text+' '+list.length,()=>{mode=k;paint()},k===mode?primary:'',!list.length,wrap)
   if(k!==mode)continue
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
 if(isProject())return build()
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
 add('Управление гостиницей',()=>manager546Board(id),q.local?primary:'')
 add('Финансы и договор',()=>portal('hotel',id))
 add('Номера и загрузка',roomList)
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
 if(id&&!isProject())add('Доходы и расходы · '+fullName(id),()=>portal('hotel',key))
 add('Бухгалтерия сети',accounting549Board)
 add('Недвижимость',property)
 add('Игровой кошелёк',()=>api.interact('wallet'))
}
function profile(){
 const s=S()
 sheet('Профиль',M.level(s).name+' · '+s.xp+' XP · Смен за карьеру '+s.career.shifts)
 const inp=el('input');inp.value=player;inp.maxLength=14;inp.setAttribute('aria-label','Имя игрока');rows.append(inp)
 add('Сохранить имя',()=>{
  player=inp.value.trim()||player
  try{localStorage.setItem('rw57-display',player)}catch{}
  header();close()
 },primary)
 add(team()?'Перейти в гости':'Стать сотрудником',switchPath)
 add('Перенос сохранения',()=>portal('save'))
}
function dashboard(){
 sheet('RELEXIA WORLD','День '+S().day+' · '+M.life349Regions[today().region].name)
 add('Завершить день',endDay,primary)
 add('Штаб и сеть отелей',network547Board)
 add('Смартфон',()=>api.interact('phone'))
 add('Недвижимость и ремонт',property)
 add('Задания и достижения',()=>story449Board())
 add('Вся сеть · 19 объектов',allDestinations)
 add('Поездки между районами',travel)
 add('Перенос сохранения',()=>portal('save'))
 add('Звук · '+(prefs.audio?'включён':'выключен'),()=>{prefs.audio=!prefs.audio;remember();sound(true);dashboard()})
 add('Мир и рабочие смены',leave)
 add('Все разделы игры',()=>portal('all'))
 para('Иллюстрации и карта условные. Фактические суммы, номера и статусы берутся из игровой модели.')
}
function chooseZone(){
 sheet(fullName(id))
 for(const [z,pic] of Object.entries(sites[id][5])){
  const b=add('',()=>enter(id,z),'rw57row')
  b.innerHTML=art(pic)+'<b>'+zoneName(z)+'</b>'+glyph('next',17)
 }
}
function build(){
 sheet('Островский',projectText()+' · 86 игровых лотов')
 add('Управление стройкой',()=>portal('build'),primary)
 add('Купить апартаменты',property)
 add('Поехать на площадку',()=>{if(today().region==='central')leave();api.interact('project')})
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
 sheet('Задания и достижения')
 add('Дневник приключений',()=>story449Board(),primary)
 add('Путь к первому отелю',progress450Board)
 add('Смена и поручения',()=>locate(work))
 add('Кампания',()=>portal('story'))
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
function roomStep(offset){
 const flags=roomFlags(id)
 show(id,'room',flags[(flags.findIndex(f=>f.id===currentRoom.id)+offset+flags.length)%flags.length].id)
}
const actions={
 map,hotels:pickHotel,project:()=>show('ostrovsky'),staff:people,finance:money,tasks,
 profile,menu:dashboard,day:endDay,weather,regions:allDestinations,wallet:money,
 relex:()=>companion('relex'),lexi:()=>companion('lexi'),
 manage:()=>manager546Board(id),guests:locationDesk,stats:summary,book,service:more,venue,
 rooms:roomList,roomInfo:roomDetail,zones:chooseZone,build,assets:property,
 prevRoom:()=>roomStep(-1),nextRoom:()=>roomStep(1),next:()=>cycle(1),prev:()=>cycle(-1),
 plus:()=>adjust(zoomMap+.5),minus:()=>adjust(zoomMap-.5),focus:()=>device.classList.toggle('clear')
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
 if(id&&!e.target.closest('.backdrop')||!id&&!e.target.closest('.land'))return
 points.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(points.size===1)start={x:e.clientX,y:e.clientY,changed:false}
 else if(start)start.changed=true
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
 if(e.type==='pointerup'&&id&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)cycle(dx<0?1:-1)
 start=null
}
stage.addEventListener('pointerup',finish)
stage.addEventListener('pointercancel',finish)
window.addEventListener('resize',transform)
shadow.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-a]')
 if(!btn||(!id&&performance.now()<blockedUntil&&btn.closest('.land')))return
 const a=btn.dataset.a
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
const room={canOpen:k=>!shell.hidden&&!!sites[k]&&viewRooms(k),open:(k,r)=>enter(k,'room',r)}
return {launch,leave,room,visit(k){if(shell.hidden)return false;if(!sites[k]){leave();return false}enter(k);return true}}
})()
const defaultTour=()=>{
 const flags=new URLSearchParams(location.search)
 if(['photo','classic','legacy'].some(flag=>flags.get(flag)==='1'))return classicTour()
 resort57.launch()
}
