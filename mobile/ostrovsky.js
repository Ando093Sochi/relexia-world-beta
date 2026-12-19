// Composed into resort57. The only writes are through the original replay bridge.
// Images describe the project. They never decide which assets are earning RC.
const ost=(()=>{
 const pics={
  front:['ost-overview'],one:['ost-wings',0],pent:['ost-terrace'],
  two:['ost-wings',1],three:['ost-wings',2],four:['ost-wings',3],golf:['ost-golf'],
  bath:['ost-amen',0],thermal:['ost-amen',1],pool:['ost-amen',2],restaurant:['ost-amen',3]
 }
 const names={front:'Островский',one:'Корпус 1',two:'Корпус 2',three:'Корпус 3',four:'Корпус 4',
  pent:'Пентхаусы',golf:'Мини-гольф',bath:'Банный комплекс',thermal:'Термальная зона',pool:'Бассейн',restaurant:'Ресторан'}
 const notes={front:'Сочи · Туапсинская, 21',one:'2 этажа и мансарда',two:'2 этажа · наружная лестница',
  three:'2 этажа · плоская кровля',four:'2 этажа · отдых на крыше',pent:'Корпус 1 · третий этаж',
  golf:'Корпус 4 · шесть дорожек',bath:'Отдельный павильон',thermal:'Хаммам · сауна · джакузи',
  pool:'Открытая чаша · зона отдыха',restaurant:'Терраса над бассейном'}
 const jumps={one:['pent','key','Три пентхауса'],two:['three','hotel','К корпусу 3'],three:['four','hotel','К корпусу 4'],
  four:['golf','flag','На мини-гольф'],bath:['thermal','spa','Войти в баню'],thermal:['bath','back','К павильону'],
  pool:['restaurant','food','На террасу'],restaurant:['pool','pool','К бассейну']}
 const grounds=[
  ['one',18,46,'1'],['two',59,61,'2'],['three',78,39,'3'],['four',84,21,'4'],
  ['restaurant',40,20,'food'],['pool',26,38,'pool'],['bath',55,40,'spa']
 ]
 const greens=[[29,30],[71,30],[27,45],[75,44],[23,62],[72,63]]
 const decks=[[18,46],[50,46],[82,46]]
 const currentPlan=(key,p)=>key!=='wellness'||['bath1','spa1'].includes(p.concept)
 const titles={restaurant:'Ресторан',wellness:'Банный комплекс',roof:'Оснащение крыши'}
 symbols.flag='M5 21V3l14 4-14 5M2 21h8'
 let selected=0
 function pin(a,x,y,icon,t,active=false){
  return '<button class="ostPin" data-a="'+a+'" style="left:'+x+'%;top:'+y+'%" aria-label="'+t+'"'+
   (a.startsWith('ost-')?' aria-pressed="'+active+'"':'')+'><span>'+(symbols[icon]?glyph(icon,19):icon)+'</span></button>'
 }
 function render(){
  const front=zone==='front',clear=device.classList.contains('clear')
  const locations=zone==='pent'?decks:zone==='golf'?greens:null
  const p=M.build289Ost(S()),z=Object.keys(pics)
  const badge=p?.opened?'Комплекс открыт':p?'Стройка · '+(p.stage+1)+'/6':'Проект'
  const title=names[zone],detail=notes[zone]
  const pins=front?grounds.map(([key,x,y,icon])=>pin('z-'+key,x,y,icon,names[key])).join(''):
   locations?locations.map(([x,y],j)=>pin('ost-'+(j+1),x,y,j+1,(zone==='pent'?'Пентхаус ':'Дорожка ')+(j+1),selected===j+1)).join(''):''
  const [next,icon,goTo]=jumps[zone]||[]
  const sub=zone==='pent'?'Терраса '+selected+' · '+['Левая','Центральная','Правая'][selected-1]:'Дорожка '+selected+' из 6'
  const switcher='<div class="switch"><button data-a="prev" aria-label="Предыдущая сцена">'+glyph('prev',18)+'</button><button data-a="zones" aria-label="Все сцены">'+z.map(k=>'<i class="'+(k===zone?'lit':'')+'"></i>').join('')+'</button><button data-a="next" aria-label="Следующая сцена">'+glyph('next',18)+'</button></div>'
  const actions=front?'<div class="ostLinks">'+cmd('z-pent','key','Пентхаусы')+cmd('z-golf','flag','Мини-гольф')+'</div>':
    (locations?cmd('ostZoom','focus',sub,'ostGo'):cmd('z-'+next,icon,goTo,'ostGo'))+switcher
  device.className='hotelView ost '+zone+(clear?' clear':'')
  stage.innerHTML='<div class="backdrop" data-scene="ostrovsky">'+art(pics[zone],'large')+
   (['pool','thermal'].includes(zone)?'<div class="surf"></div>':'')+'<div class="ostPins">'+pins+'</div></div>'+
   '<button class="ostTitle" data-a="zones"><b>'+title+glyph('next',17)+'</b><small>'+detail+'</small></button>'+
   '<button class="focus" data-a="focus" aria-pressed="'+clear+'" aria-label="Скрыть панели">'+glyph('focus',21)+'</button>'+
   '<button data-a="ostPlan" class="ostStage">'+badge+'</button><div class="actions">'+actions+'</div>'
  bottom.innerHTML=menuBar([front?['zones','hotel','Объекты']:['z-front','hotel','Комплекс'],['ostPlan','build','Стройка'],['ostBuy','suitcase','Закупки'],['ostLots','home','Лоты'],['map','map','Карта']])
 }
 function select(n){
  const max=zone==='pent'?3:zone==='golf'?6:0
  if(!Number.isInteger(+n)||+n<1||+n>max)return
  selected=+n
  $r('.ostPins').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j+1===selected))
  $r('.ostGo span').textContent=zone==='pent'?'Терраса '+n+' · '+['Левая','Центральная','Правая'][n-1]:'Дорожка '+n+' из 6'
  zoom()
 }
 function zoom(){
  const pent=zone==='pent'
  if(!pent&&zone!=='golf')return
  const [x,y]=(pent?decks:greens)[selected-1]
  const b=$r('.backdrop'),pic=b.querySelector('i')
  const on=b.classList.toggle('ostDetail')
  // Keep the tapped lane or terrace in view, without moving beyond the image.
  const scale=pent?2.45:2.15
  const origin=n=>Math.max(0,Math.min(100,(scale*n-50)/(scale-1)))
  pic.style.transformOrigin=origin(x)+'% '+origin(y)+'%'
  $r('.ostGo span').textContent=on?(pent?'Все три террасы':'Все шесть дорожек'):(pent?'Терраса ':'Дорожка ')+selected
 }
 function run(t,kind,params,done){
  if(act({t,kind,day:S().day,...params})){
   RW72.flush()
   header()
   done()
  }else para('Недоступно. Проверьте условия и остаток средств.')
 }
 const existing=()=>portal('build','ostrovsky')
 const stages=()=>M.build289Stages
 function plan(){
  const s=S(),p=M.build289Ost(s)
  sheet('Островский · стройка',p?.opened?'Комплекс введён в эксплуатацию':p?'До ввода '+(p.opening-s.day)+' сут. · Доход 0 RC':'Проектный вид · ввод через 180 игровых суток после запуска стройки.')
  const card=el('div','ostWork')
  card.innerHTML='<b>'+projectText()+'</b><progress value="'+(p?.elapsed||0)+'" max="180"></progress>'+
   stages().map(({name},i)=>'<span class="'+(i<(p?.stage||0)?'done':p?.stage===i?'current':'')+'">'+(i<(p?.stage||0)?'✓':i+1)+'　'+name+'</span>').join('')
  rows.append(card)
  para('Этапы показаны по шкале застройщика, по 30 суток. Оснащение зон согласуется отдельно.')
  if(!p){
   if(s.ownership258)add('Запустить стройку · 0 RC',()=>run('build289','start',{},plan),primary)
   else add('Открыть девелопмент',existing,primary)
  }else{
   add('Мои апартаменты · '+M.project258Owned(s).length,()=>lots(0,true),primary)
   if(p.opened)para('Начислено '+fmt(p.earned)+' · Прогноз на сутки '+fmt(p.income))
  }
  add('Комплектация и закупки',supplies)
  add('Штаб строительства',existing)
  if(today().region!=='central')add('Поехать на площадку',()=>trip('central','ostrovsky'))
  else add('Осмотреть комплекс',()=>enter('ostrovsky'))
  para('Архитектурная концепция. Привязка корпуса 3 к короткой секции предварительная. Номера лотов игровые.')
 }
 function lots(page=0,mine=false){
  const s=S(),own=M.project258Owned(s),p=M.build289Ost(s)
  const all=M.registry252Catalog('ostrovsky'),list=mine?own:all
  page=Math.min(page,Math.max(0,Math.ceil(list.length/12)-1))
  sheet('Апартаменты · '+own.length+' из '+all.length,'Цена '+fmt(M.project258Price)+' · Баланс '+fmt(s.cash)+'\n'+(p?.opened?'В УК '+p.held+' · Начислено '+fmt(p.earned):'До ввода выплаты не начисляются.'))
  const tabs=el('div','ostTabs')
  rows.append(tabs)
  add('Все лоты',()=>lots(),mine?'':primary,false,tabs)
  add('Мои · '+own.length,()=>lots(0,true),mine?primary:'',false,tabs)
  const grid=el('div','rw57rooms')
  rows.append(grid)
  for(const u of list.slice(page*12,page*12+12)){
   const asset=own.find(v=>v.id===u.id)
   add(u.id,()=>lot(u.id,page,mine),asset?primary:'',false,grid)
  }
  if(!list.length)para('У вас пока нет лотов в этом проекте.')
  if(list.length>12){
   const arrows=el('div','ostTabs')
   rows.append(arrows)
   add('‹ Назад',()=>lots(page-1,mine),'',!page,arrows)
   add('Далее ›',()=>lots(page+1,mine),'',page*12+12>=list.length,arrows)
  }
  add('Реестр недвижимости',()=>portal('registry','ostrovsky'))
 }
 function lot(room,page,mine){
  const s=S(),asset=M.project258Owned(s).find(v=>v.id===room),p=M.build289Ost(s)
  const back=()=>lots(page,mine),cost=M.project258Price
  const locked=!s.ownership258||M.project258Legacy(s)||!!M.econ229State(s).debt||s.cash<cost
  sheet(room,asset?'Вложено '+fmt(asset.cost):'Цена '+fmt(cost)+' · Баланс '+fmt(s.cash))
  if(asset&&p?.opened)add(asset.managed289===false?'Передать в УК':'Вывести из УК',()=>run('build289','ostManage',{room,managed:asset.managed289===false},back))
  if(!p?.opened)para('До ввода комплекса доход по лоту равен нулю.')
  if(!asset&&locked)para(s.cash<cost?'Не хватает '+fmt(cost-s.cash):'Проверьте задолженность и права в реестре.')
  const title=asset?'Выйти за '+fmt(Math.floor(asset.cost*.9)):'Купить за '+fmt(cost)
  add(title,()=>{
   sheet(room+' · подтверждение',asset?'Вернётся 90% цены покупки.':'Будет списано '+fmt(cost)+'. Это игровой лот без привязки к конкретному пентхаусу.')
   add(title,()=>run('project258',asset?'cancel':'buy',{room},back),primary)
   add('Отмена',back)
  },primary,!asset&&locked)
  add('К списку',back)
 }
 // Native office contracts use their own investor budget. Buying equipment
 // never makes the property operational or commits the player to a lot.
 function office(kind,params,done){run('rw139',kind,params,done)}
 function supplies(){
  const x=M.rw13State(S()),f=M.rw13Finance(x)
  sheet('Закупки · Островский','Бюджет инвестора · свободно '+fmt(f.free)+'\nИз личного кошелька 0 RC')
  const near=zone==='restaurant'?'restaurant':['golf','four'].includes(zone)?'roof':'wellness'
  for(const key of [near,...Object.keys(titles).filter(v=>v!==near)]){
   const p=x.projects[key],q=M.rw13Quote(key,p),img={roof:'golf',restaurant:'restaurant',wellness:'thermal'}[key]
   const b=add('',()=>supply(key),'rw57row')
   const detail=currentPlan(key,p)?p.bought.length+' из '+q.entries.length+' · '+fmt(q.equipment):
    p.approved?'Архивная смета · в работе':'Выбрать смету павильона'
   b.innerHTML=art(pics[img])+'<span><b>'+titles[key]+'</b><small>'+detail+'</small></span>'+glyph('next',16)
  }
  if(!x.enabled)add('Вступить в команду проекта',()=>office('start',{},supplies),primary)
  else add('Подготовка и осмотр',survey)
  para('Сметы офиса действуют отдельно от ввода апартаментов. В смете крыши учитываются мебель, навес и инвентарь.')
 }
 function survey(){
  const x=M.rw13State(S())
  const visits={A:'Литера А',B:'Литера Б',V:'Литера В',4:'Корпус 4',site:'Участок',roof:'Крыша',restaurant:'Ресторан'}
  sheet('Подготовка','Осмотрено '+x.visited.length+' из 7 · поручения отдела')
  for(const role of ['finance','build']){
   const [label,guide,...options]=M.rw13Roles[role],v=x.roles[role]
   add(label+(v?.done?' · выполнено':v?.day===S().day?' · повтор завтра':' · поручение'),()=>{
    sheet(guide+' · '+label,'Выберите действие')
    for(const answer of [1,0])add(options[answer],()=>office('role',{id:role,answer},survey))
   },'',!!v?.done||v?.day===S().day)
  }
  for(const [key,name] of Object.entries(visits)){
   const seen=x.visited.includes(key)
   add((seen?'✓ ':'Осмотреть · ')+name,()=>{
    const scene=({4:'four',site:'front',roof:'golf',restaurant:'restaurant'})[key]
    sheet(name,scene?notes[scene]:'Архивная маркировка объекта. Нумерация игровых корпусов уточняется.')
    if(scene){
     const preview=el('div','ostCrop')
     preview.innerHTML=art(pics[scene]);rows.append(preview)
    }
    else para(({A:'На плане продольный коридор и лестница в средней части.',B:'Компактная секция с выступами фасада и наружным лестничным узлом.',V:'Два этажа, по десять позиций на этаже.'})[key])
    add('Отметить осмотр',()=>office('visit',{id:key},survey),primary)
    add('Назад',survey)
   },'',seen)
  }
  add('Вернуться к закупкам',supplies,primary)
 }
 function supply(key){
  const x=M.rw13State(S()),p=x.projects[key],q=M.rw13Quote(key,p),again=()=>supply(key)
  const options=M.rw13Concepts[key],cat=M.rw13Catalog(key,p.concept)
  const suitable=currentPlan(key,p)
  sheet(titles[key],suitable?options[p.concept].name+'\nОснащение '+fmt(q.equipment)+' · Потрачено '+fmt(p.spent):
   p.approved?'Архивная смета · Потрачено '+fmt(p.spent):'Банный комплекс расположен в отдельном павильоне.')
  add('Все закупки',supplies)
  if(!x.enabled)add('Открыть офис проекта',()=>office('start',{},again),primary)
  else if(!p.approved){
   if(!suitable)para('В офисе сохранён другой вариант. Для отдельного павильона выберите «Баня» или «SPA» в один этаж.')
   const ready=x.visited.length===7&&x.roles.finance?.done&&x.roles.build?.done
   if(!ready)add('Подготовка и осмотр · '+x.visited.length+'/7',survey)
   for(const concept of Object.keys(options)){
    if(key==='wellness'&&!['bath1','spa1'].includes(concept))continue
    const cur=concept===p.concept,compared=p.compared.includes(concept)
    add((cur?'✓ ':'')+options[concept].name+(compared?' · изучено':''),()=>{
     const preview=M.rw13Quote(key,cur?p:M.rw13Project(key,concept))
     sheet(options[concept].name,'Смета '+fmt(preview.total)+' · Резерв '+fmt(preview.reserve))
     if(!compared)add('Сравнить вариант',()=>office('compare',{id:key,concept},again),primary)
     if(!cur)add(Object.keys(p.options).length?'Выбрать и сбросить подбор оснащения':'Выбрать этот вариант',()=>office('concept',{id:key,concept},again))
     add('К смете',again)
    })
   }
   if(suitable){
    const checked=p.compared.includes(p.concept)&&p.compared.length>=2
    if(!checked)para('Сравните оба варианта и подберите оснащение.')
    para('Смета '+fmt(q.total)+' · Резерв '+fmt(q.reserve))
    add('Согласовать смету',()=>office('approve',{id:key},again),primary,!ready||!checked||!q.complete||!q.valid||M.rw13Finance(x).free<q.total+q.reserve)
    if(!q.valid)para('Комплектация не помещается. Смените выбранные позиции.')
   }
  }else{
   if(!suitable)para('Сохранена действующая смета старого проекта. Привязка бани на карте обновлена.')
   if(!p.spent&&!p.stage&&!p.bought.length)add('Вернуть на доработку',()=>office('revoke',{id:key},again))
   if(p.opened!==null)para('Работы завершены · день '+p.opened)
   else if(p.bought.length===q.entries.length){
    const task=M.rw13Stages[p.stage][0],wait=(p.readyDay||0)-S().day,defects=S().rw149?.site?.[key]?.defects||0
    const base=Math.floor(q.base/6)+(p.stage===5?q.base%6:0)
    const cost=base+Math.ceil(base*.1)
    add(wait>0?'До работ '+wait+' сут.':defects?'Требуется устранить дефекты':'Бригада · '+task,()=>{
     sheet(task,'Шаг '+(p.stage+1)+' из 6 · С учётом 10% за бригаду')
     add('Заказать за '+fmt(cost),()=>office('work',{id:key,mode:'crew',order:[0,1,2],proof:[]},again),primary)
     add('Отмена',again)
    },primary,wait>0||defects>0)
   }
  }
  if(!suitable&&!p.approved)return
  for(const {key:item,row} of q.entries){
   const bought=p.bought.includes(item),chosen=Object.hasOwn(p.options,item)
   if(!p.approved&&x.enabled&&suitable){
    add((chosen?'✓ ':'Выбрать · ')+row[0]+' · '+fmt(row[1]),()=>{
     sheet('Комплектация',titles[key])
     cat[item].forEach(([name,price],choice)=>add(name+' · '+fmt(price),()=>office('select',{id:key,key:item,choice},again),'',choice===p.options[item]))
     add('К смете',again)
    })
   }else add((bought?'✓ ':p.approved?'Заказать · ':'')+row[0]+' · '+fmt(row[1]),()=>{
    sheet(row[0],'Из бюджета инвестора · '+fmt(row[1]))
    add('Подтвердить закупку',()=>office('buy',{id:key,key:item},again),primary)
    add('Отмена',again)
   },'',!p.approved||bought||p.stage>0)
  }
 }
 return {pics,names,reset(){selected=1},select,render,actions:{ostBuy:supplies,ostLots:()=>lots(),ostPlan:plan,ostZoom:zoom}}
})()
