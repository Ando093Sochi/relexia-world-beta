// Uses the same scene renderer, receipts and career games as the resort.
const goals701={welcome:'Войти в «Грейс Рицу»',keys:'Встретить гостя',rent:'Найти ночлег',walk:'Снять фасад',marina:'Проверить скамейку',study:'Пройти обучение',practice:'Стажировка',interview:'Звонок Сергея',join:'Принять приглашение',tomorrow:'Дождаться смены',missed:'Перенести смену',shift:'Первая смена',sofia:'Помочь в холле',denis:'Передать снимки',experience:'Набрать опыт',lead:'Курс управления',promotion:'Получить повышение',manager:'Смена руководителя'}
function guided701(){const g=M.route701(S());return g&&g!=='open'}
function guide701(){
 const s=S(),r=s.route701,g=M.route701(s),v=M.foundationView(s)
 if(!guided701())return lifeStory()
 const scene=v.available.find(x=>x.id===g)
 const title=goals701[g]||scene?.title||'План дня'
 const day=()=>{if(act({t:'day'}))guide701()}
 const run=(t,k,p={})=>()=>{if(event(t,k,p))guide701()}
 const mentor=choice=>run('mentor701',g,{choice})
 const pick=(e,o)=>run('story449','choose636',{id:e.id,variant:e.variant,choice:o.id})
 let sheetTitle=title
 function dialog(who,text,opts,place=2){
  sheet(sheetTitle)
  const tag=({lexi:'Лекси',relex:'Релекс',sergey:'Сергей',sofia:'София',marina:'Марина',denis:'Денис',artem:'Артём'})[who]||'«Грейс Рица»'
  const body=Inside68.cinema(rows,s,{who,place,tag,lines:Array.isArray(text)?text:[text]})
  for(const [i,[name,fn]] of opts.entries())Inside68.reply(add(name,fn,'',false,body),i)
 }
 function paidShift(role){
  if(s.journey330.path!=='team'&&!event('journey330','choose',{path:'team'}))return
  if(S().career.role!==role&&!act({t:'hire43',role}))return
  shift(M.careerRole(role),true)
 }
 const daily=()=>{
  const opts=[['Завершить день',day]]
  if(s.career.day!==s.day)opts.unshift(['На смену · '+fmt(M.careerPay(s,M.careerRole('admin'))),()=>paidShift('admin')])
  if(!M.personal399Used(s,'meal'))opts.push(['Перекусить бесплатно',run('personal399','activity',{id:'snack'})])
  if(!M.personal399Used(s,'rest'))opts.push(['Отдохнуть',run('personal399','activity',{id:'rest'})])
  return opts
 }
 if(scene){
  const who=scene.people.find(p=>p!=='lexi'&&p!=='relex')||scene.people[0]
  const line=g==='friends.sea'&&!r.contacts.artem?'У отеля фотограф убирает штатив. «Я Артём. Мы идём на набережную. Запишешь мой номер?»':g==='friends.road'&&!r.contacts.denis?'У машины Денис раскладывает карту. «Поедем в горы? Могу прислать маршрут, если обменяемся номерами».':scene.lines.join(' ')
  return dialog(who,line,scene.options.map(o=>[o.label,pick(scene,o)]),g==='life.lens'?3:1)
 }
 if(g==='welcome')return dialog('lexi',['Добро пожаловать в «Грейс Рицу»! Я Лекси, а это Релекс. С дороги? Оставь чемодан у стойки.','Релекс · Я покажу, как у нас всё устроено. Начнём с первого поручения, а потом поможем тебе с жильём.'],[['Познакомиться с наставниками',mentor('hello')]])
 if(g==='keys')return dialog('relex',r.retry?r.messages[0].text:'Гость приехал раньше времени. Горничная ещё в номере. Что предложишь ему у стойки?',[['Принять багаж и проверить номер',mentor('verify')],['Сразу выдать ключ',mentor('give')]])
 if(g==='rent')return dialog('lexi','Хорошо справился! За углом сдаётся квартира на сутки. Утром загляни к нам снова.',[['Снять на сутки · '+fmt(M.life349Housing(s).rent),run('life349','sleep')]],1)
 if(g==='walk')return dialog('relex','Гости путают вход со двором. Сделай снимок вывески со стороны моря. Там работает фотограф Артём.',[['Выйти к фасаду пешком',run('life349','explore',{kindOf:'walk'})]],3)
 if(g==='marina')return dialog('marina','Лекси просила проверить скамейку. «Я Марина. Здесь оставила телефон. Поможешь найти?»',[['Найти телефон и обменяться номерами',run('story449','personal632',{id:'arrival',choice:'help'})],['Пройти мимо',run('story449','personal632',{id:'arrival',choice:'leave'})]],0)
 if(g==='study'||g==='lead'){
  const id=g==='study'?'service':'business',q=M.personal399Course(s,id)
  const learn=()=>{if(!s.personal399&&!event('personal399','start'))return;run('personal399','study',{id})()}
  return dialog('lexi',g==='study'?'Начнём с гостеприимства. Для заселения проверь и число мест, и отметку об уборке. Затем потренируемся у стойки.':'Восемь смен позади. Перед повышением разбери расходы и организацию команды.',!s.personal399||q.ready?[[q.name+' · '+fmt(q.cost),learn]]:daily())
 }
 if(g==='practice')return dialog('relex',r.retry?r.messages[0].text:'Стажировка у стойки. Семья из трёх человек ждёт ключи. Где их можно разместить сейчас?',[['В203 · три места, готов',mentor('clean')],['В305 · три места, уборка',mentor('dirty')]])
 if(g==='interview')return dialog('sergey','Входящий звонок · отдел размещения. Лекси передала мне твой результат. Завтра нужна подмена на стойке. Обсудим?', [['Ответить Сергею',mentor('accept')],['Перезвонить позже',close]])
 if(g==='join')return dialog('sergey','Выход в день '+r.due+'. До него можно отдохнуть. Условия и дата остались в сообщениях.',[['Вступить в команду',run('journey330','choose',{path:'team'})]])
 if(g==='tomorrow')return dialog('lexi','Сергей ждёт тебя завтра. Приходи к стойке «Грейс Рицы» в день '+r.due+'.',[['Завершить день',day]])
 if(g==='missed')return dialog('sergey','Мы уже нашли подмену. Могу поставить тебя на завтра, день '+(s.day+1)+'.',[['Договориться на завтра',mentor('again')]])
 if(g==='shift')return dialog('sergey','Сегодня твоя первая оплачиваемая смена. Вспомни стажировку и проверь документы до выдачи ключей.',[['Начать смену · '+fmt(M.careerPay(s,M.careerRole('admin'))),()=>paidShift('admin')],['Пропустить смену и закончить день',day]])
 if(g==='sofia')return dialog('sofia','В холле гостья с двумя чемоданами. «Вы с ресепшена? Я София. Поможете вызвать машину и донести вещи?»',[['Помочь и обменяться номерами',mentor('help')],['Направить к стойке',mentor('decline')]])
 if(g==='denis')return dialog('denis','Релекс попросил отдать снимки для горного маршрута. «Я Денис, собираю группу у входа. Прислать тебе карту?»',[['Обменяться контактами',mentor('share')],['Передать снимки без номера',mentor('decline')]],6)
 if(g==='promotion')return dialog('sergey','Ты прошёл курс и отработал '+s.career.counts.admin+' смен. Возьмёшь ответственность за следующую?', [['Стать старшим смены',mentor('accept')]])
 if(g==='manager')return dialog('relex','Проведи первую смену управляющего. Потом разберём, как открыть своё дело.',s.career.day===s.day?[['Завершить день',day]]:[['Руководить сменой',()=>paidShift('manager')]])
 const extra=['friends.meet','money.after','money.receipt','friends.invite','friends.birthday','friends.table'].map(id=>v.available.find(x=>x.id===id)).find(x=>x&&x.people.every(id=>!['artem','marina','denis'].includes(id)||r.contacts[id]))
 if(extra){sheetTitle=extra.title;return dialog(extra.people[0],extra.lines.join(' '),extra.options.map(o=>[o.label,pick(extra,o)]),3)}
 return dialog('lexi',''+M.careerRank(s.career.counts.admin)+' · '+s.career.counts.admin+' из 8 смен до курса управления. '+(s.career.day===s.day?'Сегодня ты уже работал. Отдохни до завтра.':'Если есть силы, помоги на стойке. Можно и взять выходной.'),daily())
}
