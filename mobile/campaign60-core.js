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
function story60Observe(s,e){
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
