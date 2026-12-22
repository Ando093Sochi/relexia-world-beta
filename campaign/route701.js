// Embedded inside RW39. A new journal opts in once. Historical events have no route marker.
function route701(s){
 const r=s.route701,d=s.foundation?.done||{},c=s.career
 if(!r)return ''
 if(!r.welcome)return 'welcome'
 if(!d['life.arrival'])return 'life.arrival'
 if(!r.keys)return 'keys'
 if(!s.life349?.homeDay&&!s.journey330?.lastStay)return 'rent'
 if(!d['life.keys'])return 'life.keys'
 if(!s.life349?.exploreDay)return 'walk'
 if(!d['life.city'])return 'life.city'
 if(!d['life.lens'])return 'life.lens'
 if(!d['life.day'])return 'life.day'
 if(!s.personal632?.arrival)return 'marina'
 if(!s.personal399?.skills.service)return 'study'
 if(!r.practice)return 'practice'
 if(!r.invited)return 'interview'
 if(!s.journey330.joined)return 'join'
 if(!d['life.plan'])return s.day<=d['life.day'].day?'tomorrow':'life.plan'
 if(!c.shifts)return s.day<r.due?'tomorrow':s.day>r.due?'missed':'shift'
 if(!r.sofia)return 'sofia'
 if(!d['friends.sea'])return 'friends.sea'
 if(!r.denis)return 'denis'
 if(!d['friends.road'])return 'friends.road'
 if(!d['friends.circle'])return s.day<d['friends.sea'].day+2?'experience':'friends.circle'
 if(!d['money.start'])return 'money.start'
 if(!d['money.audit'])return s.day<=d['money.start'].day?'experience':'money.audit'
 if(!d['money.path'])return 'money.path'
 if((c.counts.admin||0)<8)return 'experience'
 if(!s.personal399.skills.business)return 'lead'
 if(!r.promotion)return 'promotion'
 if(!c.counts.manager)return 'manager'
 return 'open'
}
function qualified701(s,role){
 const course=Object.keys(personal399Courses).find(k=>personal399Courses[k].roles.includes(role))
 return !!s.personal399?.skills[course]&&(role!=='manager'||s.career.counts.admin>=8&&s.route701.promotion)
}
function guard701(s,e){
 const r=s.route701,g=route701(s),t=e.t,k=e.kind
 const check=ok=>{if(!ok)throw Error('Сначала выполни задание наставника')}
 if(t==='mentor701'){
  exact109(e,'t,day,kind,choice')
  check(e.day===s.day)
  if(k==='begin'){
   check(!r&&!s.journey330?.path&&s.day===1&&e.choice==='guest')
   step(s,{t:'journey330',kind:'choose',day:s.day,path:'guest'})
   s.route701={contacts:{},messages:[]};return true
  }
  if(k==='read'){
   const note=r?.messages.find(m=>m.id===e.choice)
   check(note&&!note.read);note.read=true;return true
  }
  check(r&&g===k)
  const options={welcome:['hello'],keys:['verify','give'],practice:['clean','dirty'],interview:['accept'],missed:['again'],sofia:['help','decline'],denis:['share','decline'],promotion:['accept']}
  check(Object.hasOwn(options,k)&&options[k].includes(e.choice))
  const send=(from,text)=>r.messages.unshift({from,text,day:s.day,id:'mentor-'+r.messages.length})
  if(k==='keys'&&e.choice==='give'){send('Лекси','Подожди! Уборка ещё идёт. Попроси гостя оставить багаж и проверь готовность номера.');r.retry=true;return true}
  if(k==='practice'&&e.choice==='dirty'){send('Релекс','Номер на троих подходит по размеру, но ещё не готов. Сверь заявку со статусом уборки.');r.retry=true;return true}
  r.retry=false;r[k]=e.choice
  if(k==='welcome')send('Лекси','Добро пожаловать в «Грейс Рицу»! Я помогу с жильём, а Релекс покажет стойку.')
  if(k==='keys')send('Релекс','Первое поручение выполнено. После заселения сними фасад для гостей. У входа работает фотограф.')
  if(k==='practice')send('Лекси','Стажировка пройдена. Познакомлю тебя с Сергеем, старшим смены.')
  if(k==='interview'||k==='missed'){
   r.invited=s.day;r.due=s.day+1;r.contacts.sergey=true
   send('Сергей','Жду на стойке «Грейс Рицы» завтра, в день '+r.due+'. Сегодня смены нет.')
  }
  if(k==='sofia'&&e.choice==='help'){r.contacts.sofia=true;send('София','Спасибо за помощь с багажом! Сохрани мой номер для следующего заезда.')}
  if(k==='denis'&&e.choice==='share'){r.contacts.denis=true;send('Денис','Получил снимки. Будешь в горах — напиши, подскажу маршрут.')}
  if(k==='promotion')send('Релекс','Ты готов руководить сменой. Проведи её сам, прежде чем открывать своё дело.')
  return true
 }
 if(!r)return false
 if(t==='day')return false
 if(t==='journey330'&&k==='choose')check(e.path==='team'?!!r.invited:!!s.career.shifts)
 else if(t==='hire43'||/^shift\d+$/.test(t)||t==='hotel519'){
  const role=e.role||s.career.role
  check(r.practice&&s.journey330.path==='team'&&qualified701(s,role)&&
   (s.career.shifts>0||g==='shift'&&role==='admin'&&s.day===r.due))
 }else if(t==='story449'){
  if(k==='choose636'){
   const id=e.id
   if(g!=='open'){
    check(id===g||s.career.shifts>0&&(/^(friends|money)\./.test(id)&&!['friends.sea','friends.circle','friends.road','money.start','money.audit','money.path'].includes(id)))
   }
   if(['friends.meet','friends.deadline','friends.invite'].includes(id))check(r.contacts.marina)
   if(id.startsWith('pier.'))check(r.contacts.marina&&r.contacts.artem&&r.contacts.denis)
  }else if(k==='personal632')check(e.id==='arrival'?g==='marina':!!r.contacts.marina)
  else if(k==='adventure633'||k==='message635')check(k==='adventure633'||e.id==='artem_invite'?r.contacts.artem:r.contacts.marina)
  else if(k==='read636')check(r.welcome)
  else if(k==='daily634')check(s.career.shifts>0)
  else if(k==='social65'){
   check(g==='open')
   for(const who of ['marina','artem','denis','sergey','sofia'])if(e.id.split('.').includes(who))check(r.contacts[who])
  }
  else check(g==='open')
 }else if(t==='life349'){
  check(s.career.shifts>0||k==='sleep'&&g==='rent'||k==='explore'&&g==='walk'&&e.kindOf==='walk')
 }else if(t==='personal399')check(s.career.shifts>0||g==='study'&&(k==='start'||k==='study'&&e.id==='service'))
 else if(t==='phone389')check(r.welcome)
 else if(t==='journey339')check(s.career.shifts>0)
 else if(['world359','social369'].includes(t))check(s.career.shifts>0)
 else check(g==='open')
 return false
}
function after701(s,e){
 const r=s.route701
 if(!r)return
 if(e.t==='story449'){
  const note=(from,text)=>r.messages.unshift({from,text,day:s.day,id:'mentor-'+r.messages.length})
  if(e.kind==='personal632'&&e.id==='arrival'){
   r.contacts.marina=e.choice==='help'
   if(r.contacts.marina)note('Марина','Это Марина с набережной. Спасибо за телефон! Теперь у тебя есть мой номер.')
  }
  if(e.kind==='choose636'){
   if(e.id==='life.lens'){
    r.contacts.artem=e.choice!=='pass'
    if(r.contacts.artem)note('Артём','Это Артём, фотограф. Отправь мне снимки вывески, когда вернёшься в отель.')
   }
   if(e.id==='friends.sea'&&e.choice!=='no')r.contacts.artem=true
   if(e.id==='friends.road'&&e.choice!=='no')r.contacts.denis=true
  }
 }
 if(e.t==='shift44'&&e.role==='manager'&&s.career.counts.manager===1)r.messages.unshift({from:'Релекс',text:'Смена закрыта. Теперь в разделе «Бизнес» можно сравнить проекты. Сначала посчитай затраты, потом выбирай площадку.',day:s.day,id:'mentor-'+r.messages.length})
 if(e.t==='shift44'&&[3,8].includes(s.career.counts.admin)&&e.role==='admin')r.messages.unshift({from:'Релекс',text:'Поздравляю! Теперь ты '+careerRank(s.career.counts.admin)+'. Проверь новую ставку перед сменой.',day:s.day,id:'mentor-'+r.messages.length})
 if(e.t==='day'&&!s.career.shifts&&s.day===r.due+1)r.messages.unshift({from:'Лекси',text:'Смена пропущена. Позвони Сергею через задание, чтобы выбрать новый день.',day:s.day,id:'mentor-'+r.messages.length})
 if(e.t.startsWith('shift')&&s.career.counts.admin===1&&s.career.shifts===1)r.messages.unshift({from:'Релекс',text:'Отличная первая смена! Загляни в холл, гостье нужна помощь с багажом.',day:s.day,id:'mentor-'+r.messages.length})
}
