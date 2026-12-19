// 60.0 — additional mentor episodes. Only validated native actions can fulfill goals.
const story60Episodes=Object.freeze({
 contact:{title:'Свои люди на курорте',host:'Лекси',season:1,intro:'У тебя ещё нет связей. Местный организатор ищет человека, которому можно доверять. Что для тебя важнее — дружба или деловой контакт?',days:30,reward:1500,choices:{friend:'Дружба и совместный отдых',partner:'Деловое партнёрство'}},
 firm:{title:'Контракт или рост',host:'Релекс',season:2,intro:'Предприятие должно приносить деньги даже без твоих рабочих смен. Один путь — долгосрочный заказ, другой — расширение собственной мощности. Оба требуют настоящих вложений.',days:45,reward:4000,choices:{contract:'Закрепиться через договор на 90 суток',expand:'Удвоить мощность предприятия'}},
 hotel:{title:'Проверка собственника',host:'Релекс',season:3,intro:'Вымышленный собственник хочет увидеть отчёт о финансовой дисциплине. Выбери ценовую стратегию и докажи, что гостиница действительно зарабатывает без отсрочек.',days:45,reward:6000,choices:{value:'Доступный тариф: 70–100%',premium:'Повышенный тариф: 110–140%'}},
 developer:{title:'Первый собственный проект',host:'Релекс',season:4,intro:'Ты уже инвестор. Теперь выбери участок, концепцию собственного объекта и доведи первые два строительных этапа до приёмки. Не экономь на качестве в ущерб будущим гостям.',days:180,reward:12000,choices:{hotel:'Построить собственную гостиницу',apart:'Создать апартаментный комплекс'}},
 council:{title:'Совет директоров',host:'Лекси и Релекс',season:5,intro:'Два отеля — только начало. Совет предлагает два направления: собственная цепочка поставок или расширение сети. Решение определит следующую цель холдинга.',days:90,reward:15000,choices:{integrate:'Интеграция поставщика в гостиничную сеть',network:'Третья прибыльная гостиница в двух регионах'}}
});
function story60Clean(s){const b=bank279Summary(s);return !b.arrears&&!b.operatingDebt&&!b.workout&&!ops448Liability(s)}
function story60Hotels(s){return Object.entries(econ229State(s).contracts).filter(([id,c])=>story449Contract(s,id)&&c.earned>0)}
function story60Targets(s,id,choice){
 if(id==='contact')return Object.keys(social369People).map(k=>({id:k,name:social369People[k].name+' · '+life349Regions[k].name}))
 if(id==='firm')return (biz379State(s)?.firms||[]).filter(f=>f.active&&(choice!=='contract'||f.type==='clean'||!!biz379Types[f.type].field)).map(f=>({id:String(f.n),name:biz379Types[f.type].name+' · '+life349Regions[f.region].name}))
 if(id==='hotel')return Object.keys(econ229State(s).contracts).filter(k=>story449Contract(s,k)).map(k=>({id:k,name:econ229Data[k].name}))
 if(id==='developer'&&s.ownership258&&story60Hotels(s).length>=1)return Object.entries(build289Plots).filter(([k])=>{const p=build289State(s)?.projects[k];return !p||!p.type||p.type===choice}).map(([k,p])=>({id:k,name:p.name+' · участок '+p.land.toLocaleString('ru-RU')+' RC'}))
 if(id==='council'&&story60Hotels(s).length>=2&&build289Ost(s)?.earned>0)return [{id:'holding',name:'RELEXIA HOLDING'}]
 return []
}
function story60Goals(s,id,x){
 const goal=(label,done)=>({label,done:!!done});
 if(id==='contact'){
  const c=s.social369?.contacts?.[x.target]
  return [goal('Познакомиться и заслужить доверие 35%',c&&c.trust>=35),goal('Выполнить просьбу знакомого',c?.done),goal(x.choice==='friend'?'Организовать встречу при доверии от 55%':'Заключить деловое партнёрство при доверии от 75%',x.choice==='friend'?c?.invited:c?.partner)]
 }
 if(id==='firm'){
  const b=biz379State(s)?.firms.find(f=>String(f.n)===x.target)
  return [goal('Действующее предприятие',b?.active),goal(x.choice==='contract'?'Действующий внешний договор':'Расширение до уровня 2',b?.active&&(x.choice==='contract'?b.contractEnd>s.day:b.level>=2)),goal('Три подтверждённых прибыльных дня · '+x.proof.length+'/3',x.proof.length>=3&&x.proof.reduce((n,v)=>n+v.net,0)>0)]
 }
 if(id==='hotel'){
  const c=econ229State(s).contracts[x.target],rate=c?.ops239?.price
  return [goal('Действующий договор и учёт эксплуатации',story449Contract(s,x.target)&&!!c.ops448),goal(x.choice==='value'?'Тариф 70–100%':'Тариф 110–140%',Number.isFinite(rate)&&(x.choice==='value'?rate<=100:rate>=110)),goal('Три прибыльных дня без отсрочки · '+x.proof.length+'/3',x.proof.length>=3)]
 }
 if(id==='developer'){
  const p=build289State(s)?.projects[x.target]
  return [goal('Приобрести участок',p),goal('Утвердить выбранную концепцию',p?.type===x.choice),goal('Принять первые два этапа · '+Math.min(2,p?.completed.length||0)+'/2 · качество от 85%',p&&p.completed.length>=2&&p.completed.slice(0,2).every(a=>a.quality>=85))]
 }
 const hotels=story60Hotels(s),regions=new Set(hotels.map(([k])=>network269Region(k)))
 const linked=(biz379State(s)?.firms||[]).some(b=>b.active&&b.hotel&&biz379Eligible(s,b,b.hotel))
 return [goal('Две прибыльные гостиницы и доход от Островского',hotels.length>=2&&build289Ost(s)?.earned>0),goal(x.choice==='integrate'?'Действующая внутренняя поставка':'Три прибыльные гостиницы в двух регионах',x.choice==='integrate'?linked:hotels.length>=3&&regions.size>=2),goal('Пять прибыльных дней сети без задолженности · '+x.proof.length+'/5',x.proof.length>=5&&story60Clean(s))]
}
function story60View(s,id){
 const d=story60Episodes[id];if(!Object.hasOwn(story60Episodes,id))return null
 const x=s.campaign60?.[id]||null,targets=Object.fromEntries(Object.keys(d.choices).map(k=>[k,story60Targets(s,id,k)]))
 const goals=x?story60Goals(s,id,x):[],expired=!!x&&!x.done&&s.day>x.deadline
 return {...d,id,targets,entry:x?{...x,proof:x.proof.map(p=>({...p}))}:null,goals,expired,ready:!!x&&!x.done&&!expired&&goals.every(g=>g.done)&&story60Clean(s)}
}
function story60Event(s,e){
 const id=e.id,d=story60Episodes[id];if(!Object.hasOwn(story60Episodes,id)||!s.journey330?.path||e.day!==s.day)throw Error('История недоступна')
 exact109(e,'t,kind,day,id'+(e.kind==='start60'?',target,choice':''))
 const x=s.campaign60?.[id],v=story60View(s,id)
 if(e.kind==='start60'){
  if(x&&(x.done||!v.expired))throw Error('История уже принята или завершена')
  if(!Object.hasOwn(d.choices,e.choice)||!v.targets[e.choice].some(t=>t.id===e.target))throw Error('Недоступная стратегия или объект')
  s.campaign60??={};s.campaign60[id]={target:e.target,choice:e.choice,start:s.day,deadline:s.day+d.days,proof:[],done:false,paid:0,attempts:(x?.attempts||0)+1}
  return {delta:0,desc:d.title+' · '+d.choices[e.choice]}
 }
 if(e.kind==='abandon60'){
  if(!x||x.done||v.expired)throw Error('Нет действующей истории')
  x.deadline=s.day-1;return {delta:0,desc:d.title+' · соглашение прекращено'}
 }
 if(e.kind!=='claim60'||!v.ready)throw Error('Сначала выполни все условия истории')
 x.done=true;x.paid=d.reward;x.finished=s.day
 return {delta:d.reward,desc:d.title+' · вознаграждение за подтверждённый результат'}
}
function story60Observe(s,e){story80Observe(s,e);story79Observe(s,e);story78Advance(s,e);story77Advance(s,e);story76Observe(s,e);story75Observe(s,e);story74Observe(s,e);story72Observe(s,e);story73Advance(s,e);
 if(!s.campaign60||e.t!=='day')return
 const day=s.day-1
 for(const [id,x] of Object.entries(s.campaign60)){
  if(x.done||day<x.start||day>x.deadline||id==='contact'||id==='developer'||x.proof.some(p=>p.day===day)||!story60Clean(s))continue
  const goals=story60Goals(s,id,x)
  if(!goals[0].done||!goals[1].done)continue
  const need=id==='council'?5:3;if(x.proof.length>=need)continue
  let net=0
  if(id==='firm')net=biz379State(s)?.last.find(r=>String(r.n)===x.target&&r.day===day)?.net||0
  if(id==='hotel'){
   const r=ops448State(s,x.target)?.last
   if(r?.day===day&&!r.utilityDebt&&!r.deferred&&!r.outage&&r.amount>0)net=r.cashAmount
  }
  if(id==='council'){
   const ids=new Set(story60Hotels(s).map(([k])=>k)),rows=econ229State(s).last.filter(r=>ids.has(r.id))
   if(rows.length>=2)net=rows.reduce((n,r)=>n+r.amount,0)
  }
  if(net>0)x.proof.push({day,net})
 }
}

// 61.3: sequential development arc; progress only from native actions and actual daily settlements.
const story72Chapters=Object.freeze([
 ['Свой адрес','Лекси','У каждого отеля есть начало. Найди землю, которую потянешь по деньгам.'],
 ['План на будущее','Релекс','Теперь выбери проект. Не трать всё на красивый фасад — оставь резерв.'],
 ['Стройка без сюрпризов','Релекс','Принимай работы. Качество должно быть не ниже 85%.'],
 ['Первые гости','Лекси','Открой двери своего отеля. Сегодня начинается настоящая работа.'],
 ['Первая прибыль','Релекс','Семь прибыльных суток покажут, что дело работает.'],
 ['Гости возвращаются','Лекси','Вложи часть заработанного в два номера. Качество важнее обещаний.'],
 ['Отель с будущим','Релекс','После ремонта докажи устойчивость: ещё 14 прибыльных суток без просрочек.']
]);
function story72Targets(s){const fresh=Object.entries(dev61Sites).filter(([id,d])=>id!=='ritsaAnnex'&&!build289State(s)?.projects[id]);return {new:fresh.map(([id])=>id),convert:fresh.filter(([id,d])=>d.tier===2&&d.demolition>0).map(([id])=>id)}}
function story72Repaired(s,p){return Object.values(p?.room62||{}).filter(r=>r.level>=1&&s.day>=r.end).length}
function story72Conflict(s,x,p){return !!p&&(p.type&&p.type!=='hotel'||x.choice==='convert'&&!!p.demolitionEnd||x.choice==='convert'&&p.type&&!p.conversion65||x.choice==='new'&&!!p.conversion65)}
function story72View(s){
 const x=s.campaign72||null,p=x?build289State(s)?.projects[x.target]:null,stage=x?.stage||0,conflict=x?story72Conflict(s,x,p):false
 const info=story72Chapters[stage]||['Свой отель','Лекси и Релекс','Ты доказал, что можешь построить и развивать своё дело.']
 const task=['Купи выбранный участок',x?.choice==='convert'?'Закажи реконструкцию дома':'Утверди проект гостиницы','Заверши 6 этапов · качество от 85%','Открой гостиницу','Прибыльные сутки · '+(x?.first.length||0)+'/7','Улучши два номера · '+Math.min(2,story72Repaired(s,p))+'/2','Прибыльные сутки после ремонта · '+(x?.final.length||0)+'/14','Получить награду'][stage]
 return {stage,entry:x?{...x,first:x.first.map(r=>({...r})),final:x.final.map(r=>({...r}))}:null,targets:x?{new:[],convert:[]}:story72Targets(s),title:info[0],host:info[1],intro:info[2],task,conflict,ready:!!x&&!x.done&&stage===7&&!conflict&&!!p&&p.opened!==null&&story60Clean(s),reward:25000,total:story72Chapters.length}
}
function story72Event(s,e){
 if(!s.journey330?.path||e.day!==s.day)throw Error('История недоступна')
 exact109(e,'t,kind,day'+(e.kind==='start72'?',target,choice':''))
 if(e.kind==='start72'){
  const t=story72Targets(s);if(s.campaign72||!Object.hasOwn(t,e.choice)||!t[e.choice].includes(e.target))throw Error('Выбери свободный участок и допустимый формат')
  s.campaign72={target:e.target,choice:e.choice,start:s.day,stage:0,first:[],final:[],done:false,paid:0}
  return {delta:0,desc:'История · Свой отель'}
 }
 const x=s.campaign72;if(!x||x.done)throw Error('Нет действующей истории')
 if(e.kind==='abandon72'){delete s.campaign72;return {delta:0,desc:'История прекращена; активы и расходы сохранены'}}
 if(e.kind!=='claim72'||!story72View(s).ready)throw Error('Сначала выполни все главы')
 x.done=true;x.paid=25000;x.finished=s.day;return {delta:25000,desc:'Свой отель · награда за завершение истории'}
}
function story72Observe(s,e){
 const x=s.campaign72;if(!x||x.done||x.stage>=7)return
 const p=build289State(s)?.projects[x.target];if(!p||story72Conflict(s,x,p))return
 if(x.stage===0)x.stage=1
 if(x.stage===1&&p.type==='hotel'&&p.custom61&&(x.choice==='convert'?p.conversion65:!p.conversion65))x.stage=2
 if(x.stage===2&&p.completed.length===6&&build289Quality(p)>=85&&!p.active)x.stage=3
 if(x.stage===3&&p.opened!==null)x.stage=4
 if(x.stage===4||x.stage===6){
  if(e.t!=='day'||!story60Clean(s))return
  const r=p.last,day=s.day-1,rows=x.stage===4?x.first:x.final,need=x.stage===4?7:14
  if(r?.day!==day||r.net<=0||rows.some(a=>a.day===day)||x.stage===6&&story72Repaired(s,p)<2)return
  rows.push({day,net:r.net});if(rows.length>=need)x.stage++;return
 }
 if(x.stage===5&&story72Repaired(s,p)>=2)x.stage=6
}

// 61.4 — New Life. Optional narrative, real progress from native events.
const story73Goals=Object.freeze([
 ['Приезд на курорт','Лекси','Пойдём знакомиться с курортом.','Прогуляйся по району'],
 ['Приезд на курорт','Лекси','Здесь всё начинается со знакомства.','Познакомься с местным жителем'],
 ['Приезд на курорт','Лекси','Сначала заслужи доверие.','Доведи доверие до 35%'],
 ['Приезд на курорт','Лекси','У твоего нового знакомого есть просьба.','Прими просьбу'],
 ['Первая работа','Релекс','Выбирай профессию, которая тебе интересна.','Устройся на работу'],
 ['Первая работа','Релекс','Первая зарплата — твоё первое достижение.','Выполни оплачиваемую смену'],
 ['Самостоятельная жизнь','Лекси','Найди место для ночлега.','Оплати жильё или номер на сутки'],
 ['Самостоятельная жизнь','Лекси','Не забудь о договорённости с новым знакомым.','Выполни просьбу знакомого'],
 ['Самостоятельная жизнь','Лекси','Работа работой, но поесть тоже надо.','Поешь'],
 ['Самостоятельная жизнь','Лекси','Отдых помогает работать лучше.','Отдохни'],
 ['Карьерный рост','Релекс','Навыки помогут получать больше.','Пройди курс выбранного направления'],
 ['Карьерный рост','Релекс','Закрепи результат на практике.','Выполни 3 оплачиваемые смены'],
 ['Первый капитал','Релекс','Начинай своё дело с резерва, а не с долгов.','Накопи 30 000 RC без просрочек']
]);
function story73Shifts(s){return Object.values(s.career.counts).reduce((a,b)=>a+b,0)}
function story73Flags(s,x){
 const l=life349State(s),c=s.social369?.contacts?.[x.region],p=personal399State(s),n=Math.max(0,story73Shifts(s)-x.baseline),paidNight=x.night||life349Night(s);
 return [l.stamps.some(k=>k===x.region+':walk'||k===x.region+':tour'),!!c,(c?.trust||0)>=35,!!c?.accepted,!!s.career.role&&s.journey330?.path==='team',n>=1,!!paidNight,!!c?.done,p.meals>x.meals,p.rested>x.rested,p.skills[x.choice]>=1,n>=3,s.cash>=30000&&story60Clean(s)];
}
function story73Advance(s,e){
 const x=s.campaign73;if(!x||x.done)return;
 if(e?.t==='life349'&&e.kind==='sleep'||e?.t==='journey339'&&e.kind==='roomStay'||e?.t==='journey330'&&e.kind==='stay'||life349Night(s))x.night=true;
 const flags=story73Flags(s,x);while(x.stage<story73Goals.length&&flags[x.stage]){x.proof.push({step:x.stage,day:s.day});x.stage++}
}
function story73View(s){
 const x=s.campaign73||null,stage=x?.stage||0,g=story73Goals[stage]||['Первый капитал','Лекси и Релекс','Ты готов к первому бизнесу.','Получить награду'];
 return {stage,total:story73Goals.length,chapter:g[0],host:g[1],intro:g[2],task:g[3],region:x?.region||world359Region(s),shifts:x?Math.max(0,story73Shifts(s)-x.baseline):0,entry:x?{...x,proof:x.proof.map(p=>({...p}))}:null,ready:!!x&&!x.done&&stage===story73Goals.length&&s.cash>=30000&&story60Clean(s),reward:3000}
}
function story73Event(s,e){
 if(!s.journey330?.path||e.day!==s.day)throw Error('История недоступна');
 exact109(e,'t,kind,day'+(e.kind==='start73'?',choice':''));
 if(e.kind==='start73'){
  if(s.campaign73||!['service','business'].includes(e.choice))throw Error('Недоступная история');
  const p=personal399State(s);s.campaign73={choice:e.choice,region:world359Region(s),stage:0,baseline:story73Shifts(s),meals:p.meals,rested:p.rested,night:life349Night(s),proof:[],done:false,paid:0,start:s.day};story73Advance(s,e);return {delta:0,desc:'История · Новая жизнь'}
 }
 if(e.kind!=='claim73'||!story73View(s).ready)throw Error('Выполни условия истории');
 s.campaign73.done=true;s.campaign73.paid=3000;s.campaign73.finished=s.day;return {delta:3000,desc:'Новая жизнь · награда'}
}

// 61.5 — First Enterprise. Every sale and expense is taken from the existing business ledger.
const story74Goals=Object.freeze([
 ['Первое предприятие','Релекс','Не открывайся на последние деньги.','Накопи капитал и резерв'],
 ['Первое предприятие','Релекс','Теперь у тебя будет собственное дело.','Открой предприятие'],
 ['Первые клиенты','Лекси','Первые продажи важнее красивой вывески.','Обслужи первых клиентов'],
 ['Своя стратегия','Релекс','Как будем привлекать клиентов?','Выбери цену, рекламу или договор'],
 ['Устойчивый бизнес','Релекс','Оборот ещё не прибыль. Проверь результат.','Получить прибыль за 7 суток']
]);
function story74Firm(s,x){return x?.n?biz379State(s)?.firms.find(b=>b.n===x.n)||null:null}
function story74Quote(s,type){const d=biz379Types[type];if(!Object.hasOwn(biz379Types,type))return null;const reserve=balance419Reserve(s,d)+15000;return {type,name:d.name,entry:d.entry,reserve,required:d.entry+reserve}}
function story74View(s){
 const x=s.campaign74||null,stage=x?.stage||0,b=story74Firm(s,x),q=x?story74Quote(s,x.type):null,g=story74Goals[stage]||['Устойчивый бизнес','Лекси и Релекс','Ты построил работающее предприятие.','Получить награду'];
 const conflict=!!x&&x.n!==0&&!b,clean=story60Clean(s),region=x?.region||world359Region(s);
 return {stage,total:story74Goals.length,chapter:g[0],host:g[1],intro:g[2],task:g[3],region,quote:q,firm:b?{...b}:null,entry:x?{...x}:null,conflict,clean,ready:!!x&&!x.done&&stage===5&&!!b?.active&&clean&&x.net>=x.cost,reward:6000,choices:Object.keys(biz379Types).map(type=>({...story74Quote(s,type),available:!(biz379State(s)?.firms||[]).some(b=>b.region===region&&b.type===type)})),existing:(biz379State(s)?.firms||[]).map(b=>({n:b.n,type:b.type,region:b.region,name:biz379Types[b.type].name}))};
}
function story74Event(s,e){
 if(!s.journey330?.path||e.day!==s.day)throw Error('История недоступна');
 exact109(e,'t,kind,day'+(e.kind==='start74'?',type,n':''));
 if(e.kind==='start74'){
  if(s.campaign74||!Object.hasOwn(biz379Types,e.type)||!Number.isSafeInteger(e.n)||e.n<0)throw Error('Выбери предприятие');
  const b=e.n?biz379State(s)?.firms.find(b=>b.n===e.n&&b.type===e.type):null,region=b?.region||world359Region(s);
  if(e.n&&!b||!e.n&&(biz379State(s)?.firms||[]).some(b=>b.region===region&&b.type===e.type))throw Error('Выбери доступное предприятие');
  s.campaign74={type:e.type,n:e.n,region,start:s.day,stage:0,clients:0,profitDays:0,net:0,cost:0,strategy:null,lastDay:0,done:false,paid:0};story74Observe(s,e);return {delta:0,desc:'История · Первое предприятие'};
 }
 const x=s.campaign74;if(!x||x.done)throw Error('Нет действующей истории');
 if(e.kind==='abandon74'){delete s.campaign74;return {delta:0,desc:'История прекращена; бизнес и расходы сохранены'}}
 if(e.kind==='keep74'){
  if(x.stage!==3||!story74Firm(s,x)?.active)throw Error('Сначала получи первых клиентов');
  x.strategy='price';x.stage=4;return {delta:0,desc:'Стратегия · сохранить текущий тариф'};
 }
 if(e.kind!=='claim74'||!story74View(s).ready)throw Error('Выполни условия истории');
 x.done=true;x.paid=6000;x.finished=s.day;return {delta:6000,desc:'Первое предприятие · награда'};
}
function story74Observe(s,e){
 const x=s.campaign74;if(!x||x.done||x.stage>=5)return;
 // A purchased business is identified by its immutable native enterprise number.
 if(!x.n&&e.t==='biz379'&&e.kind==='open'&&e.type===x.type){const b=biz379State(s)?.firms.find(b=>b.type===x.type&&b.region===x.region);if(b)x.n=b.n}
 const b=story74Firm(s,x);if(x.n&&!b)return;
 if(x.stage===0&&(b||s.cash>=story74Quote(s,x.type).required&&story60Clean(s)))x.stage=1;
 if(x.stage===1&&b)x.stage=2;
 if(!b)return;
 if(x.stage===3&&e.t==='biz379'&&e.n===x.n&&b.active&&['price','campaign','contract'].includes(e.kind)){
  x.strategy={price:'price',campaign:'ads',contract:'contract'}[e.kind];x.cost={price:0,campaign:12000,contract:5000}[e.kind];x.stage=4;return;
 }
 if(x.stage===4&&e.t==='biz379'&&e.n===x.n&&['campaign','contract'].includes(e.kind))x.cost+=e.kind==='campaign'?12000:5000;
 if(e.t!=='day')return;
 const day=s.day-1,r=biz379State(s)?.last.find(r=>r.n===x.n&&r.day===day);if(!r||day<=x.lastDay)return;
 x.lastDay=day;x.clients+=r.retail+r.contract;
 if(x.stage===2&&r.retail+r.contract>0){x.stage=3;return}
 if(x.stage===4){x.net+=r.net;if(r.net>0&&b.active)x.profitDays++;if(x.profitDays>=7&&x.net>=x.cost&&b.active&&story60Clean(s))x.stage=5}
}

// 61.6 — competitive pressure and a paid customer-service coordinator.
function story75Firm(s,n){return biz379State(s)?.firms.find(b=>b.n===n)||null}
function story75Staff(b){return b.staff75?450:0}
function story75Qualifies(b,choice,day){return !!b?.active&&(choice==='price'?b.rate<=100:choice==='ads'?b.adsEnd>day:choice==='staff'?!!b.staff75:false)}
function story75Pressure(s,b){const x=s.campaign75;if(!x||x.done||x.n!==b.n)return 100;if(x.stage<2||!story75Qualifies(b,x.choice,s.day))return 72;return x.choice==='price'?96:x.choice==='ads'?95:100}
function story75View(s){
 const x=s.campaign75||null,b=x?story75Firm(s,x.n):null,stage=x?.stage||0,clean=story60Clean(s);
 const goals=['Посмотри результат первых суток','Выбери ответ конкуренту','Получи прибыль за 7 суток','Получи награду'];
 return {stage,total:3,task:goals[stage],entry:x?{...x}:null,firm:b?{...b}:null,name:b?biz379Types[b.type].name:null,conflict:!!x&&!b,clean,ready:!!x&&!x.done&&stage===3&&!!b?.active&&clean&&x.net>=x.cost,reward:9000,choices:(biz379State(s)?.firms||[]).filter(f=>f.active).map(f=>({n:f.n,name:biz379Types[f.type].name,region:f.region}))}
}
function story75Event(s,e){
 if(!s.journey330?.path||e.day!==s.day)throw Error('История недоступна');
 const k=e.kind;exact109(e,'t,kind,day'+(['start75','hire75','dismiss75'].includes(k)?',n':k==='respond75'?',choice':''));
 const x=s.campaign75;
 if(k==='hire75'||k==='dismiss75'){
  const b=story75Firm(s,e.n);if(!b||!Number.isSafeInteger(e.n))throw Error('Нет предприятия');
  if(k==='hire75'){
   if(!b.active||b.staff75||!story60Clean(s)||s.cash<3000+450*15)throw Error('Нужны деньги на найм и резерв зарплаты');
   b.staff75={day:s.day};if(x&&!x.done&&x.n===b.n)x.cost+=3000;const crisis=s.campaign76;if(crisis&&!crisis.done&&crisis.n===b.n)crisis.cost+=3000;
   return {delta:-3000,desc:'Нанят администратор клиентов · '+biz379Types[b.type].name};
  }
  if(!b.staff75)throw Error('Нет сотрудника');delete b.staff75;return {delta:0,desc:'Администратор клиентов уволен'};
 }
 if(k==='start75'){
  if(x||!Number.isSafeInteger(e.n)||!story75Firm(s,e.n)?.active)throw Error('Выбери действующее предприятие');
  s.campaign75={n:e.n,start:s.day,stage:0,choice:null,days:0,lastDay:0,net:0,cost:0,first:null,done:false,paid:0};return {delta:0,desc:'История · Борьба за клиентов'};
 }
 if(!x||x.done)throw Error('Нет действующей истории');
 if(k==='abandon75'){delete s.campaign75;return {delta:0,desc:'История прекращена; расходы и штат сохранены'}}
 if(k==='respond75'){
  if(x.stage!==1&&x.stage!==2||!['price','ads','staff'].includes(e.choice)||!story75Qualifies(story75Firm(s,x.n),e.choice,s.day))throw Error('Сначала выполни выбранное действие');
  x.choice=e.choice;x.stage=2;return {delta:0,desc:'Выбран ответ конкуренту'};
 }
 if(k!=='claim75'||!story75View(s).ready)throw Error('Выполни условия истории');
 x.done=true;x.paid=9000;x.finished=s.day;return {delta:9000,desc:'Борьба за клиентов · награда'};
}
function story75Observe(s,e){
 const x=s.campaign75;if(!x||x.done)return;const b=story75Firm(s,x.n);if(!b)return;
 if(e.t==='biz379'&&e.n===x.n&&['campaign','contract'].includes(e.kind))x.cost+=e.kind==='campaign'?12000:5000;
 if(e.t!=='day')return;
 const day=s.day-1,r=biz379State(s)?.last.find(r=>r.n===x.n&&r.day===day);if(!r||day<=x.lastDay)return;
 x.lastDay=day;x.net+=r.net;
 if(x.stage===0){x.first={day,clients:r.retail+r.contract,net:r.net};x.stage=1;return}
 if(x.stage===2&&r.net>0&&story75Qualifies(b,x.choice,day))x.days++;
 if(x.stage===2&&x.days>=7&&x.net>=x.cost&&b.active&&story60Clean(s))x.stage=3;
 if(x.stage===3&&x.net<x.cost)x.stage=2;
}

// 61.7 — First Crisis. Demand shock and repairs affect the existing enterprise ledger.
function story76Firm(s,n){return biz379State(s)?.firms.find(b=>b.n===n)||null}
function story76Pressure(s,b){const x=s.campaign76;if(!x||x.n!==b.n||x.done)return 100;const seasonal=s.day<x.start+14?65:100,broken=x.stage>=1&&(x.repairEnd===null||s.day<x.repairEnd);return broken?Math.floor(seasonal*.65):seasonal}
function story76View(s){
 const x=s.campaign76||null,b=x?story76Firm(s,x.n):null,stage=x?.stage||0,clean=story60Clean(s);
 return {stage,total:4,task:['Закрой первые сутки кризиса','Выбери ремонт','Переживи падение спроса','Получить прибыль за 7 суток и покрыть потери','Получить награду'][stage],entry:x?{...x}:null,firm:b?{...b}:null,name:b?biz379Types[b.type].name:null,conflict:!!x&&!b,clean,ready:!!x&&!x.done&&stage===4&&!!b?.active&&clean&&x.net>=x.cost,reward:12000,choices:(biz379State(s)?.firms||[]).filter(f=>f.active).map(f=>({n:f.n,name:biz379Types[f.type].name,region:f.region}))}
}
function story76Event(s,e){
 if(!s.journey330?.path||e.day!==s.day)throw Error('История недоступна');const k=e.kind;exact109(e,'t,kind,day'+(k==='start76'?',n':k==='repair76'?',choice':''));const x=s.campaign76;
 if(k==='start76'){
  if(x||!Number.isSafeInteger(e.n)||!story76Firm(s,e.n)?.active||s.campaign75&&!s.campaign75.done)throw Error('Выбери действующее предприятие после конкурентного испытания');
  s.campaign76={n:e.n,start:s.day,stage:0,repairEnd:null,choice:null,days:0,lastDay:0,net:0,cost:0,done:false,paid:0};return {delta:0,desc:'История · Первый кризис'};
 }
 if(!x||x.done)throw Error('Нет действующей истории');const b=story76Firm(s,x.n);
 if(k==='abandon76'){if(b)throw Error('Сначала спаси предприятие; можно отказаться после его продажи');delete s.campaign76;return {delta:0,desc:'История прекращена после продажи предприятия'}}
 if(k==='repair76'){
  if(x.stage!==1||!b||!['fast','slow'].includes(e.choice))throw Error('Ремонт недоступен');const cost=e.choice==='fast'?12000:5000;if(s.cash<cost||!story60Clean(s))throw Error('Недостаточно средств или есть просрочки');x.choice=e.choice;x.repairEnd=s.day+(e.choice==='fast'?0:4);x.cost+=cost;x.stage=2;return {delta:-cost,desc:'Аварийный ремонт · '+biz379Types[b.type].name};
 }
 if(k!=='claim76'||!story76View(s).ready)throw Error('Выполни условия истории');x.done=true;x.paid=12000;x.finished=s.day;return {delta:12000,desc:'Первый кризис · награда'};
}
function story76Observe(s,e){
 const x=s.campaign76;if(!x||x.done)return;const b=story76Firm(s,x.n);if(!b)return;
 if(e.t==='biz379'&&e.n===x.n&&['campaign','contract','upgrade'].includes(e.kind))x.cost+=e.kind==='campaign'?12000:e.kind==='contract'?5000:Math.ceil(biz379Types[b.type].entry*.65);
 if(e.t!=='day')return;const day=s.day-1,r=biz379State(s)?.last.find(r=>r.n===x.n&&r.day===day);if(!r||day<=x.lastDay)return;x.lastDay=day;x.net+=r.net;
 if(x.stage===0){x.stage=1;return}
 if(x.stage===2&&s.day>=x.start+14&&s.day>=x.repairEnd){x.stage=3;return}
 if(x.stage===3&&r.net>0&&b.active&&story60Clean(s))x.days++;
 if(x.stage===3&&x.days>=7&&x.net>=x.cost&&b.active&&story60Clean(s))x.stage=4;
 if(x.stage===4&&x.net<x.cost)x.stage=3;
}

// 61.8 — first lease. The owner dialogue chooses policy, never changes native rent or gives free assets.
function story77Lease(s,id){const c=econ229State(s).contracts[id];return c?.mode==='lease'&&c.term>0&&s.day<c.start+c.term?c:null}
function story77Offer(s,id){if(!Object.hasOwn(econ229Data,id))return null;const c=story77Lease(s,id),q=progress450Lease(s,id);if(!q||!c&&q.blocked)return null;return {...q,existing:!!c,required:c?0:q.recommended+50000}}
function story77Tariff(c,choice){return !!c?.ops239&&(choice==='value'?c.ops239.price<=100:choice==='premium'?c.ops239.price>=110:false)}
function story77View(s,list=false){
 const x=s.campaign77||null,stage=x?.stage||0,c=x?story77Lease(s,x.id):null,clean=story60Clean(s),conflict=!!x&&(x.contractStart!==null?(!c||c.start!==x.contractStart):!!econ229State(s).contracts[x.id]&&!c);
 const goals=['Осмотри гостиницу и выполни задание','Согласуй стратегию с собственником','Подпиши договор аренды с резервом','Включи управление и учёт расходов','Установи согласованный тариф','Получи прибыль за 7 суток без просрочек','Получи награду'];
 return {stage,total:6,task:goals[stage],entry:x?{...x}:null,quote:x&&stage<=2?story77Offer(s,x.id):null,contract:c?{...c}:null,conflict,clean,ready:!!x&&!x.done&&stage===6&&!!c&&!conflict&&clean&&story77Tariff(c,x.choice)&&!!c.ops448&&x.net>0,reward:18000,choices:!x&&list?Object.keys(econ229Data).map(id=>story77Offer(s,id)).filter(Boolean).sort((a,b)=>a.required-b.required):[]}
}
function story77Advance(s,e){
 const x=s.campaign77;if(!x||x.done)return;const id=x.id,c=story77Lease(s,id);
 if(x.contractStart!==null&&(!c||c.start!==x.contractStart))return;
 if(x.stage===0&&econ229Open(s,id))x.stage=1;
 if(x.stage===2&&c){x.contractStart=c.start;x.stage=3}
 if(x.stage===3&&c?.ops239&&c.ops448)x.stage=4;
 if(x.stage===4&&story77Tariff(c,x.choice)&&e.t==='ops239'&&e.id===id&&e.kind==='policy'&&e.what==='price')x.stage=5;
 if(x.stage>=5&&e.t==='day'){
  const day=s.day-1,r=c?.ops448?.last;if(!r||r.day!==day||day<=x.lastDay)return;x.lastDay=day;x.net+=r.cashAmount;
  if(r.amount>0&&r.cashAmount>0&&!r.utilityDebt&&!r.deferred&&!r.outage&&story77Tariff(c,x.choice)&&story60Clean(s))x.profitDays++;
  if(x.profitDays>=7&&x.net>0&&story77Tariff(c,x.choice)&&story60Clean(s))x.stage=6;
  else x.stage=5;
 }
}
function story77Event(s,e){
 if(!s.journey330?.path||e.day!==s.day)throw Error('История недоступна');const k=e.kind;exact109(e,'t,kind,day'+(k==='start77'?',id':k==='agree77'?',choice':''));const x=s.campaign77;
 if(k==='start77'){
  if(x||!story77Offer(s,e.id)||s.campaign76&&!s.campaign76.done)throw Error('Выбери доступную аренду после кризиса');
  s.campaign77={id:e.id,stage:0,choice:null,contractStart:null,start:s.day,profitDays:0,net:0,lastDay:0,paid:0,done:false};story77Advance(s,e);return {delta:0,desc:'История · Первая гостиница'};
 }
 if(!x||x.done)throw Error('Нет действующей истории');
 if(k==='abandon77'){delete s.campaign77;return {delta:0,desc:'История прекращена; договор и расходы сохранены'}}
 if(k==='agree77'){if(x.stage!==1||!econ229Open(s,x.id)||!['value','premium'].includes(e.choice))throw Error('Сначала осмотри гостиницу');x.choice=e.choice;x.stage=2;story77Advance(s,e);return {delta:0,desc:'Собственник · согласована ценовая стратегия'}}
 if(k==='keep77'){if(x.stage!==4||!story77Tariff(story77Lease(s,x.id),x.choice)||!econ229Open(s,x.id))throw Error('Тариф не согласован');x.stage=5;return {delta:0,desc:'Утверждён действующий тариф'}}
 if(k!=='claim77'||!story77View(s).ready)throw Error('Выполни условия истории');x.done=true;x.paid=18000;x.finished=s.day;return {delta:18000,desc:'Первая гостиница · награда'};
}

// 61.9 — Hotel network. Native contracts, payroll, supplier links and settlements.
function story78Contract(s,id){return story449Contract(s,id)?econ229State(s).contracts[id]:null}
function story78Leader(c){return !!(c?.hr249?.delegate&&c.hr249.people.some(p=>p.role===0&&p.leader))}
function story78Offer(s,id){const c=story78Contract(s,id),q=progress450Lease(s,id);return c?{id,name:econ229Data[id].name,region:network269Region(id),existing:true,required:0}:q&&!q.blocked&&q.annual>0?{id,name:q.name,region:network269Region(id),existing:false,required:q.recommended+50000,viaTender:q.viaTender}:null}
function story78Supplier(s,x){return (biz379State(s)?.firms||[]).find(b=>b.active&&[x.first,x.second].includes(b.hotel)&&biz379Eligible(s,b,b.hotel))||null}
function story78View(s,list=false,first=null){
 const x=s.campaign78||null,a=x?story78Contract(s,x.first):null,b=x?story78Contract(s,x.second):null,stage=x?.stage||0,clean=story60Clean(s),reserve=150000;
 const conflict=!!x&&(!a||x.secondSigned&&!b||!b&&!!econ229State(s).contracts[x.second]);
 const ids=x?[x.first,x.second]:[],hotels=ids.map(id=>{const c=story78Contract(s,id);return {id,name:econ229Data[id].name,region:network269Region(id),active:!!c,ops:!!(c?.ops239&&c.ops448),leader:story78Leader(c),contract:c?{...c}:null}});
 const goals=['Получи второй договор в другом регионе','Включи учёт в обоих отелях','Назначь управляющих в обоих отелях','Выбери финансовый резерв или свою поставку','Получить прибыль обоих отелей за 7 суток','Получить награду'];
 const supplier=x?story78Supplier(s,x):null,offer=x&&!b&&!conflict?story78Offer(s,x.second):null;
 const firsts=list&&!x?Object.keys(econ229Data).filter(id=>story78Contract(s,id)).map(id=>story78Offer(s,id)):[];
 const seconds=list&&!x&&first&&story78Contract(s,first)?Object.keys(econ229Data).filter(id=>id!==first&&network269Region(id)!==network269Region(first)).map(id=>story78Offer(s,id)).filter(Boolean).sort((a,b)=>a.required-b.required):[];
 return {stage,total:5,task:goals[stage],entry:x?{...x,proof:x.proof.map(r=>({...r}))}:null,hotels,firsts,seconds,offer,required:offer?.required||0,reserve,supplier:supplier?{n:supplier.n,name:biz379Types[supplier.type].name,hotel:supplier.hotel}:null,conflict,clean,reward:24000,ready:!!x&&!x.done&&stage===5&&!conflict&&clean&&hotels.every(h=>h.active&&h.ops&&h.leader)&&s.cash>=reserve&&x.net>0&&(x.choice==='reserve'||!!supplier)};
}
function story78Advance(s,e){
 const x=s.campaign78;if(!x||x.done)return;const a=story78Contract(s,x.first),b=story78Contract(s,x.second);if(!a||!b)return;x.secondSigned=true;
 if(x.stage===0)x.stage=1;
 if(x.stage===1&&a.ops239&&a.ops448&&b.ops239&&b.ops448)x.stage=2;
 if(x.stage===2&&story78Leader(a)&&story78Leader(b))x.stage=3;
 if(x.stage<4||e.t!=='day')return;
 const day=s.day-1,rows=[a.ops448?.last,b.ops448?.last];if(day<=x.lastDay||rows.some(r=>r?.day!==day))return;
 x.lastDay=day;
 const supply=story78Supplier(s,x),row=supply&&econ229State(s).last.find(r=>r.id===supply.hotel),saving=row?.biz379?.detail?.find(r=>r.firm===supply.n)?.saving||0;
 const firmResult=x.choice==='supplier'&&supply?biz379State(s)?.last.find(r=>r.n===supply.n&&r.day===day)?.net||0:0;
 x.net+=rows.reduce((n,r)=>n+r.cashAmount,0)+firmResult;
 const qualifies=story60Clean(s)&&story78Leader(a)&&story78Leader(b)&&rows.every(r=>r.cashAmount>0&&r.amount>0&&!r.utilityDebt&&!r.deferred&&!r.outage)&&(x.choice==='reserve'||saving>0&&rows.reduce((n,r)=>n+r.cashAmount,0)+firmResult>0);
 if(qualifies&&x.days<7){x.days++;x.proof.push({day,first:rows[0].cashAmount,second:rows[1].cashAmount,saving,firmResult})}
 x.stage=x.days>=7&&x.net>0&&s.cash>=150000&&story60Clean(s)?5:4;
}
function story78Event(s,e){
 if(!s.journey330?.path||e.day!==s.day)throw Error('История недоступна');const k=e.kind;exact109(e,'t,kind,day'+(k==='start78'?',first,second':k==='plan78'?',choice':''));const x=s.campaign78;
 if(k==='start78'){
  if(x||s.campaign77&&!s.campaign77.done||!Object.hasOwn(econ229Data,e.first)||!Object.hasOwn(econ229Data,e.second)||!story78Contract(s,e.first)||network269Region(e.first)===network269Region(e.second)||!story78Offer(s,e.second))throw Error('Нужны два отеля в разных регионах');
  s.campaign78={first:e.first,second:e.second,secondSigned:false,stage:0,choice:null,days:0,lastDay:0,net:0,proof:[],start:s.day,done:false,paid:0};story78Advance(s,e);return {delta:0,desc:'История · Гостиничная сеть'};
 }
 if(!x||x.done)throw Error('Нет действующей истории');
 if(k==='abandon78'){delete s.campaign78;return {delta:0,desc:'История прекращена; договоры и расходы сохранены'}}
 if(k==='plan78'){
  const v=story78View(s);if(v.conflict||!v.clean||![3,4,5].includes(x.stage)||!v.hotels.every(h=>h.ops&&h.leader)||s.cash<v.reserve||!['reserve','supplier'].includes(e.choice)||e.choice==='supplier'&&!v.supplier)throw Error('Нужны управляющие, резерв и выбранная стратегия');
  if(x.choice!==e.choice){x.choice=e.choice;x.net=0;x.days=0;x.proof=[];x.lastDay=s.day-1;x.stage=4;}return {delta:0,desc:'Стратегия сети согласована'};
 }
 if(k!=='claim78'||!story78View(s).ready)throw Error('Выполни условия истории');x.done=true;x.paid=24000;x.finished=s.day;return {delta:24000,desc:'Гостиничная сеть · награда'};
}

// 62.0 — reputation and real group bookings; only the native PMS can provide proof.
function story79Choices(s){
 if(s.campaign78&&!s.campaign78.done)return [];
 const ids=Object.keys(econ229Data).filter(id=>story78Contract(s,id));
 if(new Set(ids.map(network269Region)).size<2)return [];
 return ids.map(id=>({id,name:econ229Data[id].name,region:network269Region(id)}));
}
function story79Offers(s,id){
 if(!guest309State(s)?.hotels[id]||!guest309Eligible(s,id))return [];
 const result=[];
 for(let from=s.day+1;from<=s.day+21;from++){
  const free=guest309Rooms(s,id,from).filter(room=>guest309Free(s,id,room,from,from+3)).length;
  for(const count of [3,4])if(free>=count&&!result.some(r=>r.count===count))result.push({from,count,stay:3,rate:guest309Rate(s,id,from),gross:guest309Rate(s,id,from)*count*3});
  if(result.length===2)break;
 }
 return result;
}
function story79View(s,list=false){
 const x=s.campaign79||null,c=x?story78Contract(s,x.id):null,stage=x?.stage||0,clean=story60Clean(s),conflict=!!x&&!c;
 const guests=x?.ids?.map(n=>guest309State(s)?.bookings.find(b=>b.n===n)).filter(Boolean).map(b=>({...b}))||[];
 const goals=['Открой индивидуальный ресепшен','Прими групповое бронирование на 3 ночи','Выполни просьбы гостей и дождись выезда','Получи награду'];
 return {stage,total:3,task:goals[stage],entry:x?{...x,ids:[...x.ids],result:x.result?{...x.result}:null}:null,guests,conflict,clean,name:x?econ229Data[x.id].name:null,choices:list&&!x?story79Choices(s):[],offers:x&&stage===1&&list?story79Offers(s,x.id):[],retry:!!x&&stage===2&&!!x.result&&!x.result.passed,ready:!!x&&!x.done&&stage===3&&!conflict&&clean&&!!x.result?.passed,reward:32000};
}
function story79Observe(s,e){
 const x=s.campaign79;if(!x||x.done||!story78Contract(s,x.id))return;
 if(x.stage===0&&guest309State(s)?.hotels[x.id])x.stage=1;
 if(x.stage===1&&e.t==='guest309'&&e.kind==='group'&&e.id===x.id&&e.stay===3&&[3,4].includes(e.count)){
  const g=guest309State(s),party=g.next-e.count,bookings=g.bookings.filter(b=>b.party===party&&b.hotel===x.id&&b.type==='group');
  if(bookings.length!==e.count)return;
  x.ids=bookings.map(b=>b.n);x.from=e.from;x.to=e.from+3;x.stage=2;x.result=null;
 }
 if(x.stage!==2||x.result)return;
 const guests=x.ids.map(n=>guest309State(s)?.bookings.find(b=>b.n===n));
 if(guests.some(b=>b&&guest309Live(b)))return;
 const rows=guests.filter(Boolean),paid=rows.reduce((n,b)=>n+b.paid-b.refund,0),nights=rows.reduce((n,b)=>n+Math.floor(b.paid/b.rate),0),average=rows.reduce((n,b)=>n+(b.review||0),0)/x.ids.length,resolved=rows.filter(b=>b.resolved).length;
 const passed=rows.length===x.ids.length&&rows.every(b=>b.hotel===x.id&&b.status==='departed'&&b.to===x.to&&b.paid>=3*b.rate&&b.resolved&&b.review>=4)&&paid>0;
 x.result={day:s.day,paid,nights,average,resolved,passed};if(passed)x.stage=3;
}
function story79Event(s,e){
 if(!s.journey330?.path||e.day!==s.day)throw Error('История недоступна');
 const k=e.kind;exact109(e,'t,kind,day'+(k==='start79'?',id':''));const x=s.campaign79;
 if(k==='start79'){
  if(x||!story79Choices(s).some(a=>a.id===e.id))throw Error('Нужны действующие отели в двух регионах');
  s.campaign79={id:e.id,stage:0,ids:[],from:0,to:0,result:null,attempts:0,start:s.day,done:false,paid:0};story79Observe(s,e);return {delta:0,desc:'История · Репутация сети'};
 }
 if(!x||x.done)throw Error('Нет действующей истории');
 if(k==='abandon79'){delete s.campaign79;return {delta:0,desc:'История прекращена; бронирования сохранены'};}
 if(k==='retry79'){
  if(!story79View(s).retry)throw Error('Дождись завершения группы');
  x.attempts++;x.ids=[];x.from=0;x.to=0;x.result=null;x.stage=1;return {delta:0,desc:'Повторная проверка обслуживания'};
 }
 if(k!=='claim79'||!story79View(s).ready)throw Error('Выполни условия истории');
 x.done=true;x.paid=32000;x.finished=s.day;return {delta:32000,desc:'Репутация сети · награда'};
}

// 62.1 — Big negotiations. Actual tender scores, costs, contracts and settlements.
function story80Contract(s,x){const c=econ229State(s).contracts[x.id];return c?.mode===x.mode&&c.network269&&c.start===x.signed&&s.day<c.start+c.term?c:null}
function story80Choices(s){return network269Ids().filter(id=>!econ229State(s).contracts[id]&&!econ229Legacy(s,id)).map(id=>({id,name:econ229Data[id].name,region:network269Region(id),modes:['manager','lease'].filter(mode=>econ229Quote(id,mode,s))})).filter(a=>a.modes.length)}
function story80View(s,list=false){
 const x=s.campaign80||null,c=x?story80Contract(s,x):null,stage=x?.stage||0,n=network269State(s),clean=story60Clean(s),conflict=!!x&&(x.signed!==null?!c:!!econ229State(s).contracts[x.id]);
 const goals=['Открой конкуренцию управляющих компаний','Исследуй регион','Осмотри гостиницу и выполни задание','Подай предложение на тендер','Настрой управление договором','Получи прибыль за 7 суток','Получи награду'];
 const quotes=x&&stage===3?Object.keys(network269Plans).map(plan=>network269Quote(s,x.id,x.mode,plan)).filter(Boolean):[];
 return {stage,total:6,task:goals[stage],entry:x?{...x}:null,name:x?econ229Data[x.id].name:null,region:x?network269Region(x.id):null,contract:c?{...c}:null,network:n?{brand:n.brand,reputation:n.reputation,cooldown:x?n.cooldown[x.id]||0:0,lastCampaign:n.lastCampaign}:null,scoutCost:x?social369ScoutCost(s,network269Region(x.id)):0,conflict,clean,quotes,reward:40000,ready:!!x&&!x.done&&stage===6&&!!c&&clean&&x.net>=x.bidCost+x.prepCost+x.entryCost&&x.days>=7,choices:list&&!x&&(!s.campaign79||s.campaign79.done)?story80Choices(s):[]};
}
function story80Observe(s,e){
 const x=s.campaign80;if(!x||x.done)return;const n=network269State(s);if(!n)return;
 if(e.t==='network269'&&['scout','campaign'].includes(e.kind)&&x.stage<4){const h=n.history.at(-1);if(h?.kind===e.kind&&h.day===s.day)x.prepCost+=Math.max(0,-h.delta)}
 if(x.stage===0)x.stage=1;
 if(x.stage===1&&n.scouted.includes(network269Region(x.id)))x.stage=2;
 if(x.stage===2&&econ229Open(s,x.id))x.stage=3;
 if(x.stage===3&&e.t==='network269'&&e.kind==='bid'&&e.id===x.id&&e.mode===x.mode){
  const h=n.history.at(-1),c=econ229State(s).contracts[x.id],win=c?.network269&&c.start===s.day&&c.mode===x.mode;
  if(h?.kind!=='bid'||h.id!==x.id||h.day!==s.day)return;
  const entry=win?econ229Quote(x.id,x.mode,s).price:0;x.bidCost+=-h.delta-entry;
  if(win){x.signed=c.start;x.entryCost=entry;x.stage=4;}else x.losses++;
 }
 const c=story80Contract(s,x);if(!c)return;
 if(x.stage===4&&c.ops239&&(x.mode==='manager'||c.ops448))x.stage=5;
 if(x.stage<5||e.t!=='day')return;
 const day=s.day-1,row=econ229State(s).last.find(r=>r.id===x.id);if(!row||day<=x.lastDay)return;
 const r=x.mode==='lease'?c.ops448?.last:null;if(x.mode==='lease'&&r?.day!==day)return;
 const cash=r?r.cashAmount:row.amount;x.lastDay=day;x.net+=cash;
 if(cash>0&&row.amount>0&&story60Clean(s)&&(!r||!r.utilityDebt&&!r.deferred&&!r.outage))x.days++;
 x.stage=x.days>=7&&x.net>=x.bidCost+x.prepCost+x.entryCost&&story60Clean(s)?6:5;
}
function story80Event(s,e){
 if(!s.journey330?.path||e.day!==s.day)throw Error('История недоступна');const k=e.kind;exact109(e,'t,kind,day'+(k==='start80'?',id,mode':''));const x=s.campaign80;
 if(k==='start80'){
  if(x||s.campaign79&&!s.campaign79.done||!story80Choices(s).some(a=>a.id===e.id&&a.modes.includes(e.mode)))throw Error('Выбери доступный тендер');
  s.campaign80={id:e.id,mode:e.mode,start:s.day,stage:0,signed:null,bidCost:0,entryCost:0,prepCost:0,losses:0,days:0,lastDay:0,net:0,done:false,paid:0};story80Observe(s,e);return {delta:0,desc:'История · Большие переговоры'};
 }
 if(!x||x.done)throw Error('Нет действующей истории');
 if(k==='abandon80'){delete s.campaign80;return {delta:0,desc:'История прекращена; договор и расходы сохранены'}}
 if(k!=='claim80'||!story80View(s).ready)throw Error('Выполни условия истории');x.done=true;x.paid=40000;x.finished=s.day;return {delta:40000,desc:'Большие переговоры · награда'};
}
