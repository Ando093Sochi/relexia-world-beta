
const restaurant7126Routes={global:['waiter_alacarte','waiter_buffet','cook'],lazur:['waiter_alacarte']};
const restaurant7126Labels={waiter_alacarte:'Официант · à la carte',waiter_buffet:'Официант · шведская линия',cook:'Повар',bartender:'Бармен',hostess:'Хостес',runner:'Раннер',dishwasher:'Мойщик'};
function restaurant7126Available(s){
 const r=s.route701,c=r?.career7014;
 return s.journey330?.path==='team'&&(!r||((!r.employment702||r.employment702.finished)&&((c&&['hub','finished'].includes(c.phase))||route701(s)==='open')&&!['office706','marketing708','purchase709','accounts7010','legal7011'].some(k=>r[k]&&r[k].phase!=='finished')));
}
function restaurant7126CanStart(s,x){
 if(!restaurant7126Available(s)||!x||x.stage!=='ready'||x.completed.length>=7||x.active)return false;
 if(s.career.day===s.day&&s.career.shifts>0||s.career.last[x.native]===s.day||x.completed.some(a=>a.day===s.day))return false;
 if(s.seasonWork53?.day===s.day&&!s.seasonWork53.paid)return false;
 const teamShift=hotel519View(s);if(teamShift&&!teamShift.paid)return false;
 return life7017DayAllowed(s,x.native)&&(x.completed.length<2||x.exam?.status==='passed');
}
function restaurant7126View(s){
 const x=s.restaurant7126||null;const task=x&&restaurant7126Cases.find(c=>c.id===x.route+'-D'+(x.completed.length+1));
 return {available:restaurant7126Available(s),state:x,routes:restaurant7126Routes,labels:restaurant7126Labels,task:task||null,canStart:restaurant7126CanStart(s,x),day:s.day,menuCount:x?restaurant7126Menu.count(x.menu):0,dishes:restaurant7126Dishes.map(d=>({...d,phase:x?restaurant7126Menu.phase(x.menu,d.id):'unseen'})),examQuestion:x?.exam?restaurant7126Exam.current(x.exam):null,examFeedback:x?.exam?.status==='failed'?restaurant7126Exam.pool(x.hotel).find(q=>q.id===x.exam.answers.at(-1)?.qid)?.feedback:null,quote:x?Math.floor(careerPay(s,careerRole(x.native))/2):0};
}
function restaurant7126Event(s,e){
 exact109(e,'t,kind,day,choice');const check=(v,m='Действие недоступно')=>{if(!v)throw Error(m)};
 check(e.day===s.day&&restaurant7126Available(s)&&typeof e.choice==='string','Сначала заверши текущее задание');
 const x=s.restaurant7126,k=e.kind,c=e.choice,receipt=(desc,delta=0)=>({desc,delta});
 if(k==='select'){
  check(!x);const [hotel,route,...extra]=c.split(':');check(!extra.length&&restaurant7126Routes[hotel]?.includes(route),'Должность или ресторан недоступны');
  s.restaurant7126={hotel,route,native:route==='cook'?'cook':'waiter',stage:'terms',completed:[],active:null,menu:restaurant7126Menu.initial(hotel),exam:null,qualified:false,decision:null};
  return receipt('Выбрана ресторанная стажировка');
 }
 check(x);
 if(k==='decline'){check(x.stage==='terms'&&c==='no'&&!x.completed.length);delete s.restaurant7126;return receipt('Отказ от стажировки')}
 if(k==='terms'){check(x.stage==='terms'&&c==='yes');x.stage='uniform';return receipt('Условия стажировки приняты')}
 if(k==='uniform'){check(x.stage==='uniform'&&c==='get');x.stage='ready';return receipt('Рабочая форма выдана')}
 check(x.stage==='ready');
 if(k==='start'){
  check(c==='shift'&&restaurant7126CanStart(s,x),'Смена недоступна: проверь день, экзамен и другие смены');
  const role=careerRole(x.native),task=restaurant7126Cases.find(q=>q.id===x.route+'-D'+(x.completed.length+1));check(role&&task);
  s.career.role=x.native;
  x.active={id:task.id,day:s.day,wage:Math.floor(careerPay(s,role)/2),answered:false,steps:0};return receipt('Начата стажировка · '+task.title);
 }
 if(k==='abandon'){check(x.active&&c==='stop');x.active=null;return receipt('Стажировка прервана без оплаты')}
 if(['answer','step','close'].includes(k)){
  const a=x.active,t=restaurant7126Cases.find(q=>q.id===a?.id);check(a&&t&&a.day===s.day&&s.career.role===x.native&&!(s.career.day===s.day&&s.career.shifts>0),'Смена недоступна');
  if(k==='answer'){const o=t.opts.find(o=>String(o.id)===c);check(!a.answered&&o?.correct,o?.feedback||'Неверный ответ');a.answered=true;return receipt('Ресторан · верное решение')}
  if(k==='step'){check(a.answered&&a.steps<3&&c===String(a.steps),'Выполни предыдущий шаг');a.steps++;return receipt('Ресторан · '+t.steps[a.steps-1].label)}
  check(c==='finish'&&a.answered&&a.steps===3&&a.wage>0&&Number.isSafeInteger(a.wage)&&!x.completed.some(v=>v.day===s.day||v.id===a.id)&&Number.isSafeInteger(s.cash+a.wage),'Смена ещё не выполнена');
  const pay=a.wage,career=s.career;career.day=s.day;career.shifts=1;career.last[x.native]=s.day;career.counts[x.native]=(career.counts[x.native]||0)+1;s.xp+=12;
  if(s.work61)delete s.work61[x.native];
  x.completed.push({id:a.id,day:s.day,pay});x.active=null;
  const cv=s.route701?.career7014;
  if(cv){const st=career7014Stat(s,x.native);st.shifts++;st.earned+=pay;st.lastDay=s.day;cv.stats[x.native]=st;cv.role=x.native;cv.history.push({id:x.native,mode:'intern',day:s.day,pay,result:{cost:0,benefit:0,risk:0,rep:0},choices:{restaurant7126:t.id}});if(cv.history.length>250)cv.history.shift()}
  return receipt('Оплата стажировки · '+restaurant7126Labels[x.route]+' · '+t.title,pay);
 }
 if(['study','menuAnswer','record','examStart','examAnswer','examRetry'].includes(k)){
  check(x.completed.length>=2&&!x.active&&x.completed.length<7,'Сначала заверши первые две смены');
  if(k==='study'){x.menu=restaurant7126Menu.study(x.menu,c);return receipt('Изучено блюдо')}
  if(k==='menuAnswer'){const [id,i,...extra]=c.split(':');check(!extra.length&&/^\d+$/.test(i));x.menu=restaurant7126Menu.answer(x.menu,id,Number(i));return receipt('Ответ по меню')}
  if(k==='record'){x.menu=restaurant7126Menu.record(x.menu,c);return receipt('Карточка меню зачтена')}
  if(k==='examStart'){check(c==='start'&&!x.exam);x.exam=restaurant7126Exam.start(x.menu);return receipt('Начат экзамен')}
  if(k==='examRetry'){check(c==='retry'&&x.exam?.status==='failed');x.exam=restaurant7126Exam.retry(x.menu,x.exam);return receipt('Повтор экзамена')}
  const sep=c.indexOf('|');check(sep>0&&x.exam?.status==='active');x.exam=restaurant7126Exam.answer(x.menu,x.exam,c.slice(0,sep),c.slice(sep+1));return receipt('Экзамен · '+x.exam.status);
 }
 if(k==='qualify'){check(c==='confirm'&&x.completed.length===7&&!x.active&&x.exam?.status==='passed'&&!x.qualified);x.qualified=true;const cv=s.route701?.career7014;if(cv){const st=career7014Stat(s,x.native);st.trained=true;cv.stats[x.native]=st}return receipt('Ресторанная квалификация подтверждена')}
 if(k==='offer'){check(x.qualified&&!x.decision&&['employed','later'].includes(c));x.decision=c;return receipt(c==='employed'?'Предложение о работе принято':'Квалификация сохранена')}
 throw Error('Неизвестное действие ресторана');
}
