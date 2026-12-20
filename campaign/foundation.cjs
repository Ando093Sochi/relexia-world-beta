// Canonical source. Run node campaign/embed-foundation.cjs after editing.
function createFoundation({calendar, region, profiles, events, legacy, facts={}, observeLife, socialMenu, socialDay, chapters=15}) {
 const metrics=['trust','sympathy','respect','closeness','romance','resentment'];
 const valid=id=>typeof id==='string' && /^[a-z][a-z0-9._-]*$/.test(id) && !(id in Object.prototype);
 const index=new Map(), required=new Map();
 function validateTerms(terms=[]){
  for(const [op,key,a,b] of terms){
   check(['fact','since','any','not','day','phase','date','region','available','relation','memory','promise','flag','done','chapter','legacyChapter'].includes(op),'Unknown condition '+op);
   if(op==='fact')check(Object.hasOwn(facts,key),'Unknown game fact '+key);
   if(op==='since')check(index.has(key)&&Number.isSafeInteger(a),'Invalid relative date');
   if(op==='any')key.forEach(validateTerms);
   if(op==='not')validateTerms(key);
   if(['relation','memory','available'].includes(op))check(Object.hasOwn(profiles,key),'Unknown NPC '+key);
   if(op==='relation')check(metrics.includes(a)&&Number.isFinite(b),'Invalid threshold');
   if(op==='done')check(index.has(key),'Missing event '+key);
  }
 }
 function validateEffects(list){
  for(const [op,id,value] of list){
   check(['bond','message','after','promise','keep','postpone','release','flag'].includes(op),'Unknown effect '+op);
   if(op==='bond'||op==='message')check(Object.hasOwn(profiles,id),'Unknown NPC '+id);
   if(op==='bond')check(Object.entries(value).every(([k,n])=>metrics.includes(k)&&Number.isSafeInteger(n)),'Invalid relationship');
   if(op==='after'){check(Number.isSafeInteger(id)&&id>0,'Invalid delay');validateEffects(value)}
   if(['promise','keep','postpone','release','flag'].includes(op))check(valid(id),'Invalid story key');
   if(op==='promise'){
    check(value.title&&Object.hasOwn(profiles,value.who)&&Number.isSafeInteger(value.days)&&value.days>=0,'Invalid promise');
    validateEffects(value.kept);validateEffects(value.broken);
   }
  }
 }
 function check(ok,reason){if(!ok)throw Error(reason)}
 for(const event of events){
  const {id,chapter,type,people,when,variants}=event;
  check(valid(id)&&!index.has(id)&&['main','side'].includes(type),'Invalid or duplicate event '+id);
  check(people.length&&people.every(p=>Object.hasOwn(profiles,p))&&Array.isArray(when)&&variants.length,'Invalid participants or conditions '+id);
  check(Number.isInteger(chapter)&&chapter>=0&&chapter<=chapters&&(chapter||type==='side'),'Invalid chapter '+id);
  if(type==='main'){
   if(!required.has(chapter))required.set(chapter,[]);
   required.get(chapter).push(id);
  }
  const names=new Set();
  for(const v of variants){
   check(valid(v.id)&&!names.has(v.id)&&v.lines.length&&v.options.length,'Invalid variant '+id);
   names.add(v.id);
   const options=new Set();
   for(const o of v.options){
    check(valid(o.id)&&!options.has(o.id)&&o.label&&Array.isArray(o.effects),'Invalid option '+id);
    check(Number.isSafeInteger(o.reward??0)&&(o.reward??0)>=0,'Invalid reward');
    check(Number.isSafeInteger(o.cost??0)&&(o.cost??0)>=0&&!((o.reward||0)&&o.cost),'Invalid cost');
    options.add(o.id);
   }
  }
  index.set(id,event);
 }
 for(const e of events){
  validateTerms(e.when);
  if(e.on)check(typeof e.on.t==='string','Missing action type');
  if(e.afterStart)check(index.has(e.afterStart),'Missing trigger dependency');
  for(const v of e.variants){
   validateTerms(v.when);
   for(const o of v.options){validateTerms(o.when);validateEffects(o.effects)}
  }
 }
 const triggers=events.filter(e=>e.on);
 const phase=s=>s.live109?.phase??0;
 function progress(x){
  let done=0;
  while(done<chapters&&required.get(done+1)?.every(id=>x.done[id]))done++;
  return {done,total:chapters,free:done===chapters};
 }
 function matches(s,x,terms=[]){
  return terms.every(([op,key,a,b])=>{
   switch(op){
    case 'fact':return facts[key](s,x,a,b);
    case 'since':return !!x.done[key]&&s.day>=x.done[key].day+a&&s.day<=x.done[key].day+(b??Infinity);
    case 'any':return key.some(group=>matches(s,x,group));
    case 'not':return !matches(s,x,key);
    case 'day':return s.day>=key&&s.day<=(a??Infinity);
    case 'phase':return phase(s)===key;
    case 'date':{const d=calendar(s.day);return d.month===key&&d.date===a&&(b==null||d.year===b)}
    case 'region':return region(s)===key;
    case 'available':return profiles[key].schedule.includes(phase(s));
    case 'relation':return x.npc[key][a]>=b;
    case 'memory':return x.npc[key].memory.some(m=>m.id===a);
    case 'promise':return x.promises[key]?.status===a;
    case 'flag':return x.flags[key]===true;
    case 'done':return !!x.done[key]&&(!a||x.done[key].choice===a)&&(!b||x.done[key].variant===b);
    case 'chapter':return progress(x).done>=key;
    case 'legacyChapter':return !!s['campaign'+key]?.done;
    default:throw Error('Unknown story condition '+op);
   }
  });
 }
 function effects(s,x,list,source,day=s.day){
  for(const [op,id,value,extra] of list){
   switch(op){
    case 'bond':{
     const npc=x.npc[id];
     for(const [key,n] of Object.entries(value)){
      check(metrics.includes(key)&&Number.isSafeInteger(n),'Invalid relationship');
      npc[key]=Math.max(key==='resentment'?0:-100,Math.min(100,npc[key]+n));
     }
     if(extra)npc.memory.push({id:source,day,text:extra});
     break;
    }
    case 'flag':x.flags[id]=true;break;
    case 'message':{
     let number=x.messages.filter(m=>m.source===source).length;
     if(x.live65&&/^(news65|call65|social65|rumor65|date65|offer65|family65)/.test(source)){
      const seq=x.live65.sequence??={}
      number=seq[source]??number;seq[source]=number+1
      const old=x.messages.filter(m=>m.source===source)
      if(old.length>=4)x.messages.splice(x.messages.indexOf(old[0]),1)
     }
     x.messages.push({id:'m.'+source+'.'+number,day,from:id,text:value,read:false,source});break;
    }
    case 'after':
     check(Number.isInteger(id)&&id>0,'Invalid delay');
     x.pending.push({day:day+id,source,list:value});break;
    case 'promise':
     check(valid(id)&&!x.promises[id]&&Number.isInteger(value.days)&&value.days>=0,'Обещание уже дано');
     x.promises[id]={who:value.who,title:value.title,day,due:day+value.days,status:'open',kept:value.kept,broken:value.broken};
     break;
    case 'postpone':case 'release':{
     const p=x.promises[id];
     check(p?.status==='open'&&s.day<=p.due,'Встреча уже закрыта');
     if(op==='postpone'){p.due++;p.moved=s.day}
     else{p.status='cancelled';p.closed=s.day}
     break;
    }
    case 'keep':settle(s,x,id,'kept',day);break;
    default:throw Error('Unknown story effect '+op);
   }
  }
 }
 // Daily observers can close a promise for the day that just ended.
 function settle(s,x,id,status,day=s.day){
  const p=x.promises[id];
  check(p?.status==='open'&&(status==='kept'?day<=p.due:day>p.due),'Срок обещания истёк или оно уже закрыто');
  p.status=status;p.closed=day;
  effects(s,x,p[status],id+'.'+status,day);
 }
 function recordLegacy(s,x){
  for(const rec of legacy(s)){
   if(x.imported[rec.id])continue;
   x.imported[rec.id]=true;
   x.history.push({id:rec.id,day:rec.day,choice:rec.choice,label:rec.label});
   effects(s,x,rec.effects,rec.id,rec.day);
  }
 }
 function state(s){
  if(s.foundation){
   check(s.foundation.version===1,'Неизвестная версия сюжета');
   return s.foundation;
  }
  const npc={};
  for(const id of Object.keys(profiles))npc[id]={...Object.fromEntries(metrics.map(k=>[k,0])),memory:[]};
  const x={version:1,npc,done:{},flags:{},promises:{},messages:[],history:[],pending:[],imported:{},triggered:{}};
  recordLegacy(s,x);
  return x;
 }
 function current(s,x,e,done){
  if(!s.journey330?.path||(!e.repeat&&x.done[e.id])||e.chapter>done+1||(e.on&&!x.triggered[e.id])||!matches(s,x,e.when))return;
  const v=e.variants.find(v=>matches(s,x,v.when));
  if(!v)return;
  const options=v.options.filter(o=>matches(s,x,o.when));
  if(options.length)return {id:e.id,title:e.title,type:e.type,chapter:e.chapter,people:x.family642?.partnerId&&['gen.proposal','extra14.wedding'].includes(e.id)?[x.family642.partnerId]:e.people,phone:e.phone||!!x.live65&&/^extra13\.(socialcircle|group)/.test(e.id),variant:v.id,lines:v.lines.map(l=>typeof l==="function"?l(s,x):l),options};
 }
 function view(s){
  const x=state(s),campaign=progress(x);
  const available=events.map(e=>current(s,x,e,campaign.done)).filter(Boolean)
   .map(e=>({...e,options:e.options.map(({id,label})=>({id,label}))}));
  return {campaign,available,profiles,npc:x.npc,history:x.history,promises:x.promises,messages:x.messages,phase:phase(s)};
 }
 function choose(s,e){
  check(s.journey330?.path&&e.day===s.day,'Событие устарело');
  const x=state(s);
  if(e.kind==='social65'){
   const a=socialMenu(s,x).find(a=>a.id===e.id&&a.run)
   check(a,'Планы изменились. Открой сообщения заново.')
   const delta=a.run((list,source)=>effects(s,x,list,source,s.day))??0
   s.foundation=x
   return {delta,desc:'Смартфон · '+a.label}
  }
  if(e.kind==='read636'){
   const m=x.messages.find(m=>m.id===e.id);
   check(m&&!m.read,'Нет нового сообщения');
   m.read=true;s.foundation=x;
   return {delta:0,desc:'Прочитано · '+profiles[m.from].name};
  }
  const def=index.get(e.id),v=def&&current(s,x,def,progress(x).done);
  const o=v&&v.variant===e.variant&&v.options.find(o=>o.id===e.choice);
  check(o,'Решение уже принято или условия изменились');
  check(!o.cost||s.cash>=o.cost,'Недостаточно RC');
  const row={id:e.id,day:s.day,variant:v.variant,choice:o.id,label:o.label,title:v.title,chapter:v.chapter,
   lines:v.lines,phone:v.phone,people:v.people,result:typeof o.result==="function"?o.result(s,x,e.id):o.result};
  x.done[e.id]={day:s.day,variant:e.variant,choice:o.id};
  if(v.chapter>=4)x.done[e.id].region=region(s)
  if(def.repeat&&x.live65){
   const past=x.history.filter(h=>h.id===e.id)
   if(past.length>=4)x.history.splice(x.history.indexOf(past[0]),1)
  }
  x.history.push(row);
  effects(s,x,o.effects,e.id);
  s.foundation=x;
  // Only the native RW39 transaction applies cash, never the observer or the view.
  return {delta:o.cost?-o.cost:o.reward??0,desc:v.title+' · '+o.label};
 }
 function observe(s,e,before){
  const importing=e.t==='story449'&&['personal632','adventure633','message635'].includes(e.kind);
  const fired=triggers.filter(d=>(!d.afterStart||s.foundation?.done[d.afterStart])&&Object.entries(d.on).every(([k,v])=>e[k]===v));
  const watching=observeLife&&s.foundation?.done['life.arrival'];
  if(!watching&&!importing&&!fired.length&&!(s.foundation&&e.t==='day'))return;
  const x=state(s);
  if(watching)observeLife(s,x,e,before,(list,id,day)=>effects(s,x,list,id,day));
  if(importing&&s.foundation)recordLegacy(s,x);
  if(e.t==='day'){
   for(const [id,p] of Object.entries(x.promises)){
    if(p.status==='open'&&s.day>p.due)settle(s,x,id,'broken');
   }
   const due=x.pending.filter(p=>p.day<=s.day);
   x.pending=x.pending.filter(p=>p.day>s.day);
   for(const p of due)effects(s,x,p.list,p.source);
   if(x.live65)socialDay(s,x,before,(list,id)=>effects(s,x,list,id,s.day))
  }
  for(const d of fired)x.triggered[d.id]??=s.day;
  s.foundation=x;
 }
 return {view,choose,observe,social:s=>socialMenu(s,state(s)).map(({id,label,note,section,run})=>({id,label,note,section,enabled:!!run}))};
}

function foundationData({personal,adventure,inbox,finance,audit,project,outcome,exert,world,change,place,lifeName}){
 const profiles={
  anna:{newcomer:true,name:'Анна',character:'Смеётся первой, бережёт выходные',interests:'Кино, SPA',job:'Киномеханик',schedule:[0,2]},
  max:{newcomer:true,name:'Максим',character:'Спокойный, встаёт на рассвете',interests:'Рыбалка, внедорожники',job:'Механик',schedule:[0,1]},
  kristina:{newcomer:true,name:'Кристина',character:'Всё успевает в последнюю минуту',interests:'Мода, концерты',job:'Продюсер',schedule:[0,2]},
  sergey:{newcomer:true,name:'Сергей',character:'Практичный, любит точные вопросы',interests:'Карьера, бизнес',job:'Управляющий',schedule:[0,1]},
  david:{newcomer:true,name:'Давид',character:'Немногословный, любит тишину',interests:'Походы, горы',job:'Проводник',schedule:[0,1]},
  lexi:{name:'Лекси',guide:true,schedule:[0,1,2]},
  relex:{name:'Релекс',guide:true,schedule:[0,1,2]},
  marina:{name:'Марина',character:'Внимательная, ценит точность',interests:'Искусство, путешествия, рестораны',job:'Редактор',schedule:[0,2]},
  artem:{name:'Артём',character:'Общительный, любит собирать друзей',interests:'Фотография, горы',job:'Фотограф',schedule:[0,1,2]},
  denis:{name:'Денис',character:'Независимый, остро реагирует на несправедливость',interests:'Автомобили, маршруты, бизнес',job:'Гид',schedule:[0,1]}
 };
 function legacy(s){
  const rows=[];
  for(const [key,episodes] of [['personal632',personal],['adventure633',adventure]]){
   for(const ep of episodes){
    const r=s[key]?.[ep.id],o=r&&ep.options.find(o=>o.id===r.choice);
    if(!o)continue;
    const effects=key==='personal632'?
     [['bond','marina',{trust:o.delta,sympathy:Math.sign(o.delta)},o.result]]:
     [['bond','artem',{trust:o.friend},o.result],['bond','denis',{respect:o.rival},o.result]];
    if(ep.id==='arrival'&&o.id==='help')effects.push(['flag','phoneFound']);
    if(ep.id==='trail'&&o.id==='share')effects.push(['flag','sharedMap']);
    if(ep.id==='promise'){
     effects.push(['flag',o.id==='cancel'?'missedSunset':'keptSunset']);
     if(o.id==='cancel')effects.push(['bond','marina',{resentment:2}]);
    }
    rows.push({id:key+'.'+ep.id,...r,label:o.label,effects});
   }
  }
  if(s.story635)for(const m of inbox(s)){
   if(!m.reply)continue;
   const who=m.id.split('_')[0],r=s.story635[m.id];
   rows.push({id:'message635.'+m.id,...r,label:m.replyLabel,effects:[
    ['bond',who,{sympathy:['warm','accept','meet'].includes(m.reply)?1:0},m.replyLabel]
   ]});
  }
  return rows.sort((a,b)=>a.day-b.day);
 }
 const all=['marina','artem','denis'];
 const events=[];
 // Chapters 1–9 are live. Slots 10–15 are reserved. Chapter zero is independent.
 const side=(id,title,people,when,variants,phone=false)=>events.push({id,title,people,when,variants,phone,chapter:0,type:'side'});
 const option=(id,label,result,...effects)=>({id,label,result,effects});
 const message=(who,text)=>['message',who,text];
 const bond=(who,delta,text)=>['bond',who,delta,text];
 const pin='pier.pin';
 side('pier.invite','Встреча у причала',['artem'],[],[{
  id:'request',lines:['Артём · Мы с Мариной и Денисом ищем место для общего снимка. Скинешь точку у старого причала до конца сегодняшнего дня?'],
  options:[
   option('promise','Обещаю прислать точку сегодня','Артём ждёт координаты до конца дня.',['promise',pin,{
    who:'artem',title:'Прислать Артёму точку у причала',days:0,
    kept:[bond('artem',{trust:2,respect:1},'Ты вовремя прислал координаты.'),message('artem','Нашёл причал по твоей точке! Мы уже у перил.')],
    broken:[bond('artem',{trust:-2,resentment:2},'Ты обещал прислать точку, но так и не написал.'),message('artem','Вчера мы ждали у другого входа. Сегодня нашли причал сами. Поговорим?')]
   }]),
   option('come','Приду, но точку не обещаю','Артём · Тогда найдём место сами. Увидимся у перил.')
  ]
 }],true);
 side('pier.send','Отправить координаты',['artem'],[['promise',pin,'open']],[{
  id:'reminder',lines:['Артём · У воды два спуска. Нужен тот, что за маяком?'],
  options:[option('send','Отправить точку за маяком','Координаты доставлены.', ['keep',pin])]
 }],true);
 const broken=['any',[[['promise',pin,'broken']],[['flag','missedSunset']]]];
 const helped=['any',[[['flag','phoneFound']],[['flag','sharedMap']],[['promise',pin,'kept']],[['flag','keptSunset']]]];
 const end=(route,text,reply,who,...changes)=>option(route,text,reply,...changes,
  ['after',1,[['flag','pier.'+route],message(who,{
   print:'Проявил снимок. На обороте оставил место для наших четырёх подписей.',
   repair:'Я вернулся к причалу. Спасибо, что выслушал. Давай попробуем ещё раз.',
   timer:'Снимок уже готов! Заберём отпечатки вместе?',
   pass:'Отправляю тебе вид на море. Наш разговор останется между нами.'
  }[route])]]);
 const pass=end('pass','Оставлю выбор вам','Марина убирает телефон. Вы молча смотрите на волны.','marina',bond('marina',{respect:1},'Ты оставил решение друзьям.'));
 side('pier.meet','Четверо у воды',all,[['done','pier.invite'],['not',[['promise',pin,'open']]]],[
  {id:'broken',when:[broken],lines:[
   'У перил щёлкает затвор. На экране только море. Артём поворачивает камеру объективом вниз.',
   'Марина · Самое тяжёлое — стоять и гадать, придёт человек или нет.',
   'Артём · Мы рассчитывали на тебя. Что помешало предупредить?',
   'Денис · Подожди, пусть сам скажет.'
  ],options:[option('apology','Я подвёл вас. Давайте я выслушаю каждого.','Денис отходит от камеры и освобождает тебе место.',
    bond('artem',{resentment:-1,respect:1},'Ты признал ошибку.'),bond('marina',{respect:1},'Ты не стал оправдываться.')),pass]},
  {id:'helped',when:[helped],lines:[
   'На мокрых досках лежат три отпечатка. Артём достаёт из конверта четвёртый.',
   'Марина · Когда кому-то из нас нужна была помощь, ты оказался рядом.',
   'Артём · Поэтому последний кадр выбираешь ты.',
   'Денис · Только давай без постановки. Вон, видишь отражение в луже?'
  ],options:[option('listen','Денис, покажи, откуда снимать.','Вы приседаете у самой воды. В отражении видны все четверо.',
    bond('denis',{respect:2,closeness:1},'Ты дал мне выбрать ракурс.'),bond('marina',{closeness:1},'Мы вместе искали отражение.')),
    {...option('portrait','Марина, давай снимем друг друга.','Марина смущённо улыбается. Вместо одного снимка у вас теперь два.',
     bond('marina',{romance:1,closeness:1},'Мы обменялись портретами.')),
     when:[['relation','marina','trust',2],['memory','marina','message635.marina_followup'],['relation','marina','sympathy',2]]},pass]},
  {id:'neutral',lines:[
   'Ветер уносит бумажный стаканчик. Ты подхватываешь его у края причала.',
   'Марина · Привет! Мы тут решаем, кому остаться за кадром.',
   'Артём · У меня штатив в рюкзаке, но пульт сел.',
   'Денис · Вон за нами парусник! Ещё минута, и он уйдёт за маяк.'
  ],options:[option('timer','А если поставить таймер и успеть всем?','Артём протягивает тебе штатив.',
    bond('artem',{sympathy:1},'Ты придумал, как попасть в кадр всем.')),pass]}
 ]);
 side('pier.shot','Последний кадр',all,[['done','pier.meet'],['not',[['done','pier.meet','pass']]]],[
  {id:'second',when:[['done','pier.meet','apology']],lines:['Артём · Если задержишься, просто напиши.','Марина · А сейчас побудь с нами. Хоть пять минут.','Денис · Камеру пока уберём?'],
   options:[end('repair','Убрать камеру и остаться','Вы садитесь на скамью у перил. Первым смеётся Артём.','artem',
    bond('artem',{trust:1,resentment:-1},'Ты остался поговорить.'),bond('marina',{trust:1},'Ты сдержал слово у причала.')),pass]},
  {id:'portraits',when:[['done','pier.meet','portrait']],lines:[
   'Марина · Я обычно прячусь от камеры. А этот кадр мне нравится.',
   'Артём · Есть ещё один, где вы смеётесь. Напечатать?',
   'Денис · Давайте сначала спросим Марину.'
  ],options:[end('timer','Марина, выберешь снимок сама?','Она выбирает самый первый. На нём чуть смазан горизонт.','marina',
   bond('marina',{respect:1,closeness:1},'Ты оставил мне выбор портрета.')),pass]},
  {id:'shared',when:[['done','pier.meet','listen'],['relation','denis','respect',1]],lines:[
   'Денис · В отражении не видно, кто держит камеру. Чьё имя ставим?',
   'Марина · А если подписать от руки?', 'Артём · У меня как раз есть маркер.'
  ],options:[end('print','Оставить место для четырёх подписей','Каждый пишет своё имя. Артём бережно прячет снимок в конверт.','artem',
   bond('denis',{trust:2},'Ты разделил авторство.'),bond('artem',{respect:2},'Ты отметил вклад каждого.')),pass]},
  {id:'race',lines:['Артём · Десять секунд!','Марина · Осторожно, здесь скользко!','Денис · Я подержу штатив. Кто нажмёт?'],
   options:[end('timer','Нажать и встать рядом с друзьями','Щелчок. В кадре все смеются, а между вами белеет парус.','denis',
    bond('denis',{sympathy:1},'Наш первый общий снимок.'),bond('marina',{sympathy:1},'Ты успел к нам в кадр.')),pass]}
 ]);
 for(const [route,who,title,line,yes] of [
  ['print','denis','Общий альбом','Денис · Возьмёшь наш снимок в общий альбом?','Добавить снимок в альбом'],
  ['repair','artem','Второй шанс','Артём · Договоримся ждать у маяка, если опять разминёмся?','Выбрать маяк местом встречи'],
  ['timer','marina','Первый отпечаток','Марина · Хочешь, я сохраню тебе первый отпечаток?','Попросить отложить снимок']
 ]){
  side('pier.reply.'+route,title,[who],[['flag','pier.'+route],['relation',who,route==='print'?'trust':route==='repair'?'respect':'sympathy',1]],[
   {id:'offer',lines:[line],options:[
    option('yes',yes,'Договорились!',bond(who,{closeness:1},yes),message(who,'Договорились!')),
    option('no','В другой раз','Хорошо, до встречи.',message(who,'Хорошо, до встречи.'))
   ]}
  ],true);
 }
 // Native facts are read at selection time as well as when rendering the sheet.
 const facts={
  local:(s,x)=>x.triggered.localWalk===place(s),
  service:(s,x,k)=>s.journey330?.lastStay?.day===s.day&&s.journey330.lastStay.services?.includes(k),
  wet:s=>['rain','storm','snow'].includes(world(s).weather),
  evening:s=>!s.live109||s.live109.phase===2,
  samePlace:(s,x,k)=>x.done[k]?.region===place(s),
  lived:(s,x)=>!!x.triggered.leisure,
  canMove:(s,x,id)=>!x.promises[id]?.moved,
  repair:(s,x,p)=>x.npc[p].resentment>0&&(p==='sergey'?x.triggered.repairShift:x.triggered.repairWalk)===s.day,
  ownsCar:s=>!!s.life349?.car,
  nightHere:s=>s.life349?.homeDay===s.day||s.journey330?.lastStay?.day===s.day,
  roomHere:s=>s.journey330?.lastStay?.day===s.day&&!!s.journey330.lastStay.room,
  visited:(s,x,r)=>x.trip?.regions.includes(r),
  tourHere:(s,x)=>x.trip?.tour===s.day&&x.trip.explored===place(s),
  group:(s,x)=>!!x.trip?.party.length&&x.done['trip.south']?.choice!=='solo',
  traveller:(s,x,p)=>x.trip?.party.includes(p)&&x.done['trip.south']?.choice!=='solo',
  hotel:s=>!!s.journey330?.lastStay,
  stayed:s=>!!(s.journey330?.lastStay||s.life349?.homeDay||s.life349?.homes?.length),
  walked:s=>!!s.life349?.exploreDay,
  active:(s,x)=>x.triggered.independent>=x.done['life.day']?.day,
  prior:s=>!!(s.personal632?.arrival||s.adventure633?.invitation||s.journey330?.stays||s.life349?.history?.length),
  known:(s,x,key)=>!!x.npc[key].memory.length,
  tired:s=>s.personal399?.energy<40||s.personal399?.food<30,
  spaNow:s=>s.journey330?.lastStay?.day===s.day&&s.journey330.lastStay.services?.includes('spa'),
  studied:(s,x)=>x.triggered.study>=x.done['money.start']?.day,
  walkNow:s=>s.life349?.exploreDay===s.day,
  motor:s=>!!(s.life349?.tripDay||s.life349?.car),
  due:(s,x,id)=>x.promises[id]?.due===s.day,
  cash:(s,x,n)=>s.cash>=n,
  funded:s=>finance(s).funded,
  team:s=>s.journey330?.path==='team',
  hired:s=>!!s.career?.role,
  qualified:s=>finance(s).qualified,
  freeShift:s=>s.career.day!==s.day||!s.career.shifts,
  pendingClash:(s,x)=>!!x.done['money.clash']&&!x.done['money.after'],
  wage:(s,x)=>!!x.triggered.wage,
  gig:(s,x)=>!!x.triggered.gig,
  earned:(s,x)=>!!(x.triggered.wage||x.triggered.gig),
 };
 function observeLife(s,x,e,before,effectsForDay){
  const t=x.triggered;
  if(x.done['life.day']&&!x.done['life.plan']&&(['personal399','life349','journey339','world359','story449'].includes(e.t)&&
   ['explore','travel','sleep','activity','study','roomStay','service','mission','visit','daily634','message635','personal632','adventure633'].includes(e.kind)
   ||e.t.startsWith('shift')&&s.career.shifts))t.independent=s.day;
  if(!before)return;
  if(!x.done['money.start']){
   if(x.live65){
    record648(s,x,e,before)
    const delta=s.cash-before.cash,shift=e.t.startsWith('shift')&&delta>0&&s.career.counts[e.role]>before.count;
    recordSocial(s,x,e,before,shift,delta,effectsForDay)
   }
   return;
  }
  if(x.live65&&!x.done['scale.end'])record648(s,x,e,before)
  if(e.t==='personal399'&&e.kind==='study')t.study=s.day;
  const delta=s.cash-before.cash,clash=x.done['money.clash'];
  const shift=e.t.startsWith('shift')&&delta>0&&s.career.counts[e.role]>before.count;
  if(x.done['big.end'])record640(s,x,e,before,shift,delta,effectsForDay)
  if(x.done['scale.end']){record641(s,x,e,before,shift,delta,effectsForDay);record645(s,x,e,before,shift,delta,effectsForDay);record647(s,x,e,before,shift,delta,effectsForDay);record649(s,x,e,before,effectsForDay);record650(s,x,e,before,shift,delta,effectsForDay);record651(s,x,e,before,shift,delta,effectsForDay);record648(s,x,e,before)}
  if(x.done['price.end'])record642(s,x,e,before,shift,delta)
  if(x.done['gen.end'])record643(s,x,e,before,shift,delta)
  if(x.live65)recordSocial(s,x,e,before,shift,delta,effectsForDay)
  if(x.done['money.path']&&e.t==='life349'&&e.kind==='explore')t.localWalk=place(s)
  if(x.done['love.album']){
   const a=x.activities639??={}
   if(shift)a.shift=s.day
   if(e.t==='life349'&&e.kind==='travel'&&e.mode==='car')a.car=s.day
   if(e.t==='life349'&&['sleep','serviceCar'].includes(e.kind)||e.t==='personal399'&&e.kind==='study'||e.t==='bank279'&&['deposit','pay'].includes(e.kind))a[e.kind]=s.day
   if(e.t==='life349'&&e.kind==='explore')a[place(s)==='mountain'?'mountain':place(s)==='adler'?'coast':'walk']=s.day
   if(e.t==='journey339'&&e.kind==='service')a[e.service]=s.day
   if(e.kind==='choose636'&&e.id==='love.house'&&e.choice==='home')x.address639=place(s)
   if(e.kind==='choose636'&&e.id==='love.shift')x.plan639={day:s.day,choice:e.choice}
   const plan=x.plan639
   if(plan&&plan.day===before.day&&!plan.closed){
    if(shift)plan.worked=true
    if(e.t==='life349'&&e.kind==='explore')plan.walk=true
    if(e.t==='day'){
     plan.closed=true
     const missed=plan.choice==='work'&&!plan.worked
     if(missed||plan.worked)effectsForDay([bond('sergey',{trust:missed?-1:1},missed?'Ты выбрал подмену, но не вышел.':'Смена закрыта.'),message('sergey',missed?'Пришлось срочно искать подмену.':'Выручил со сменой, спасибо.')],'love.schedule')
     if(together(x)&&plan.choice==='rest'&&(plan.walk||plan.worked))effectsForDay([bond(m,plan.worked?{resentment:1}:{closeness:1},plan.worked?'Вместо свободного вечера ты ушёл на смену.':'Вечер на прогулке вместе.')],'love.schedule')
    }
   }
   if(x.done['love.escape']&&!x.done['love.circle']&&contact(x)&&x.done['love.escape'].choice!=='skip'&&
     (e.t==='life349'&&['explore','travel'].includes(e.kind)||e.t==='journey339'&&['roomStay','service'].includes(e.kind))){
    const log=x.outing639??={spent:0,stops:[]}
    log.spent+=Math.max(0,-delta)
    log.stops.push({day:s.day,region:place(s),action:e.service||e.kind})
    if(log.stops.length===1)effectsForDay([bond(m,{closeness:1},'Совместный выходной · '+lifeName(place(s)))],'love.escape')
   }
   if(e.kind==='choose636'&&e.id==='love.future'&&e.choice!=='home')delete x.address639
   if(e.kind==='choose636'&&(e.id==='extra7.saving'&&e.choice==='yes'||e.id==='love.budget'&&e.choice==='goal'))x.goal639=7*finance(s).night
   if(x.address639&&place(s)===x.address639&&delta<0&&e.t==='life349'&&e.kind==='sleep')x.household639=(x.household639||0)-delta
  }
  if(x.done['sea.off']){
   if(shift||e.t==='personal399'&&e.kind==='activity'||e.t==='life349'&&['explore','travel','sleep'].includes(e.kind)||
     e.t==='journey339'&&['service','roomStay','mission'].includes(e.kind)||e.t==='story449'&&e.kind==='choose636'&&
     (['sea.pier','sea.date','sea.guests','sea.beach','sea.sport'].includes(e.id)||e.id==='sea.off'&&e.choice==='rest'))t.leisure=s.day
   if(e.t==='story449'&&e.kind==='choose636'){
    if(e.id==='sea.off'&&e.choice==='rest')change(s,18,0,6)
    if(e.id==='sea.sport'&&['go','swim'].includes(e.choice))change(s,-8,-4,8)
    if(e.id==='sea.night'&&e.choice==='show'){
     change(s,-15,-5,6)
     effectsForDay([delay(1,message('kristina','Слышишь пианино? До сих пор звенит в ушах.'))],e.id)
    }
   }
   if(e.t==='day'&&x.done['sea.night']?.choice==='show'&&x.done['sea.night'].day===before.day)change(s,-10,0,0)
  }
  if(e.t==='story449'&&e.kind==='choose636'){
   if(e.id==='test.loan'&&delta<0)x.loan={from:x.done['test.alarm'].variant,amount:-delta,day:s.day,due:s.day+2,history:[{day:s.day,delta}]}
   if(e.id==='test.return'){x.loan.repaid=s.day;x.loan.history.push({day:s.day,delta})}
   if(e.id==='test.risk'&&e.choice==='time')change(s,-8,-3,0)
  }
  const plan=x.done[slot]
  if(plan&&before.day===plan.day){
   if(shift)t.slotShift=true
   if(e.t==='life349'&&e.kind==='explore')t.slotWalk=place(s)
   if(e.t==='day'){
    const pick=plan.choice,notice=['plan','alone'].includes(pick)
    const attended=pick==='alone'?null:t.slotShift?'sergey':
     t.slotWalk?(pick==='marina'&&t.slotWalk==='adler'?'marina':['artem','plan'].includes(pick)?'artem':null):null
    if(attended)x.flags['slot.'+(attended==='sergey'?'work':attended)]=true
    for(const p of triad){
     if(p==='marina'&&x.flags['marina.space'])continue
     const promised=pick===p,npc=x.npc[p],close=npc.trust>=2||npc.closeness>=2
     const hurt=promised||(!notice&&!x.flags.backup&&(npc.resentment>=2||
      (p==='marina'&&npc.romance>0)||(p==='artem'&&x.promises[helpKey]?.status==='broken')))
     const [stats,text]=attended===p?[{trust:2,respect:2,closeness:1},
      {artem:'Видел, как заиграл свет? Спасибо за помощь.',marina:'Этот час на берегу был мне нужен.',sergey:'Смена принята. Могу снова предложить подмену.'}[p]]:
      hurt?[{trust:close?-1:-2,resentment:promised?2:1},promised?'Ты обещал. До закрытия я ждал зря.':'Можно было предупредить.']:
      notice?[{respect:1},pick==='plan'?'Спасибо за звонок. Договоримся на другой день.':'Спасибо, что ответил сразу.']:
      [{},close?'Знаю, что у тебя много дел. Встретимся ещё.':{sergey:'На подмену взял стажёра.',marina:'Я уже уехала.',artem:'Справился с одной лампой.'}[p]]
     effectsForDay([B(p,stats,text),message(p,text)],'test.calendar')
    }
   }
  }
  if(x.done['test.result']){
   if(shift)t.repairShift=s.day
   if(e.t==='life349'&&e.kind==='explore')t.repairWalk=s.day
  }
  if(e.t==='story449'&&e.kind==='choose636'&&e.id==='trip.start'){
   x.trip={day:s.day,regions:[place(s)],party:[],expenses:[],total:0,activities:[]}
  }
  const log=x.trip
  if(log&&!log.closed){
   const story=e.t==='story449'&&e.kind==='choose636'&&e.id.startsWith('trip.')
   const native=e.t==='life349'&&['travel','explore','sleep'].includes(e.kind)||e.t==='journey339'&&['roomStay','service'].includes(e.kind)
   if(story&&e.id==='trip.group')log.party=e.choice==='both'?[...duo]:e.choice==='solo'?[]:[e.choice]
   if(native||story){
    const row={day:s.day,region:place(s),action:story?e.id:e.kind,detail:e.mode||e.service||e.hotel||e.kindOf||e.choice||''}
    log.activities.push(row)
    if(delta<0){log.expenses.push({...row,amount:-delta});log.total-=delta}
    if(e.kind==='travel')log.regions.push(row.region)
    if(e.kind==='explore'){
     log.explored=row.region
     if(e.kindOf==='tour')log.tour=s.day
    }
    if(story){
     if(e.id==='trip.stars')change(s,10,0,5)
     if(e.id==='trip.hike'&&e.choice==='top'||e.id==='trip.help'&&e.choice==='help')change(s,-10,-4,5)
     if(e.id==='trip.split'||e.id==='trip.home'||e.id==='trip.photo'){
      const people=x.done['trip.south']?.choice==='solo'&&e.id==='trip.home'?[]:log.party
      const memory=e.id==='trip.split'?(e.choice==='share'?'Мы нашли время для всех.':'На маршруте мы разошлись.'):
       e.id==='trip.photo'?'Помню облако над вершиной.':'Наша дорога · '+log.regions.map(r=>lifeName(r)).join(' → ')
      effectsForDay(people.map(p=>B(p,e.choice==='apart'?{resentment:1}:{closeness:1},memory)),e.id)
     }
     if(e.id==='trip.home')log.closed=s.day
    }
   }
  }
  if(e.kind==='choose636'&&e.id==='big.end'){
   x.outlook639={day:s.day,project:x.done['big.market'].choice,role:e.choice,exposure:project(s,x).risk,standing:rep639(x),plan:x.done['big.invest'].choice}
  }
  if(e.kind==='choose636'&&e.id==='big.open'){
   x.period639={start:s.day,open:s.cash,wages:0,net:0,service:0,sales:0,opex:0}
  }
  const b=x.period639
  if(b&&!x.done['big.results']){
   const hotel=x.done['big.market'].choice
   if(shift||delta>0&&(e.t==='journey339'&&e.kind==='mission'||e.t==='world359'&&e.kind==='daily')){
    b.wages+=delta;b.client??=s.day
   }
   if(e.t==='day'){
    const book=s.econ229?.books549?.at(-1)
    const row=book?.day===before.day&&book.rows.find(r=>r.id===hotel)
    if(row){
     b.net+=row.amount;b.sales+=row.gross;b.opex+=row.opex
     b.service+=row.revenue-row.cogs-row.waste
     const daily=s.econ229.last.find(r=>r.id===hotel)
     if(daily?.gross>0||row.revenue>0)b.client??=before.day
     b.short=daily?.hrMetrics?.coverage<1
    }
    b.closed=before.day;b.cash=s.cash
   }
  }
  if(x.done['big.offer']){
   const ops=x.operations639??={}
   if(e.t==='personal399'&&e.kind==='study')ops.study=s.day
   if(e.t==='hr249'&&e.id===x.done['big.market']?.choice&&s.econ229?.contracts[e.id]?.hr249?.people.some(p=>p.role===0&&p.leader))ops.manager=s.day
   if(e.id===x.done['big.market']?.choice&&e.t==='hr249')ops.hr249=s.day
   if(e.id===x.done['big.market']?.choice&&e.t==='ops239'&&e.kind==='policy')ops[e.what]=s.day
  }
  if(shift){
   t.wage??={day:s.day,amount:delta,role:e.role};
   t.lastShift={day:s.day,amount:delta,role:e.role};
   if(clash?.day===s.day)x.flags.covered=true;
  }
  if(delta>0&&(e.t==='journey339'&&e.kind==='mission'||e.t==='world359'&&e.kind==='daily')){
   t.gig??={day:s.day,amount:delta};
   if(s.personal399&&e.t==='journey339'&&!x.done['money.path'])exert(s);
  }
  if(e.t==='day'&&x.loan?.due===s.day&&!x.loan.repaid)effectsForDay([message(x.loan.from,'Перевод готов. Подтверди возврат в сообщениях.')],'test.due')
  if(e.t==='day'&&clash?.day===before.day){
   const covered=x.flags.covered;
   const consequences=[];
   if(clash.choice==='work')consequences.push(bond('sergey',covered?{trust:2}:{trust:-2},covered?'Ты закрыл подмену.':'Ты согласился на подмену и не вышел.'));
   if(clash.choice==='meet')consequences.push(bond('artem',covered?{trust:-2,resentment:1}:{closeness:2},covered?'Вместо встречи ты вышел на смену.':'Мы собрали альбом вместе.'));
   effectsForDay(consequences,'money.clash.result',before.day);
  }
 }
 const D=(key,choice)=>['done',key,choice],N=(...terms)=>['not',terms],F=(key,arg)=>['fact',key,arg],
  OR=(...terms)=>['any',terms.map(t=>[t])],later=(key,n=1,max)=>['since',key,n,max],
  gate=(o,...when)=>({...o,when}),delay=(days,...list)=>['after',days,list],flag=id=>['flag',id],
  V=(id,lines,options,...when)=>({id,lines,options,when}),O=option,B=bond,
  scene=(chapter,id,title,people,when,variants,meta={})=>events.push({chapter,id,title,people,when,variants,type:'side',...meta}),
  main={type:'main'},sms={phone:true},lex=['lexi'],rel=['relex'],mar=['marina'],duo=['artem','denis'];
 const intentions=[
  O('rest','Хочу отдыхать','Лекси · Оставь сумку у стойки и сходи к морю. На прогулку билет не нужен.'),
  O('earn','Хочу заработать','Релекс · На смену можно выйти и без брони. Давай посмотрим, где сегодня нужны руки.'),
  O('build','Хочу построить бизнес','Релекс · Для начала загляни в отель как гость. Посмотри, за что сам готов заплатить.'),
  O('new','Хочу начать новую жизнь','Лекси · У меня в первый день был один план. Найти дорогу к морю, а обратно пойти другим путём.')
 ];
 scene(1,'life.arrival','Новая жизнь',lex,[],[
  V('return',['Лекси · Смотрю, у тебя уже есть своя история. Давай решим, на что выкроить время сейчас.'],intentions,F('prior')),
  V('train',['Адлер. С перрона пахнет морем. Ни ключей в кармане, ни смены по графику.',
   'Лекси · Видишь море между домами? Я так в первый день нашла дорогу.',
   'Релекс · Какие планы на сегодня?'],intentions)
 ],main);
 const roof=[
  O('quiet','Нужна тишина. Вечером останусь дома','Лекси · Тогда с утра открой окно. Тут поезда слышно раньше будильника.',flag('quiet')),
  O('walk','Оставлю вещи и выйду к морю','Релекс · У палатки с гранатовым соком сверни за угол. Дальше уже слышно волны.',flag('outside'))
 ];
 scene(1,'life.keys','Где жить?',lex,[D('life.arrival'),F('stayed')],[
  V('hotel',['Лекси · Давай проверим ключ и этаж, пока стойка рядом. У тебя уже был опыт заселения. Что сделаешь после распаковки?'],roof,F('hotel')),
  V('home',['Сумка наконец на полу. На столе остался круг от чужой чашки.','Лекси · Теперь у тебя есть адрес. Уже придумал, как проведёшь вечер?'],roof)
 ],main);
 scene(1,'life.city','В переулке пахнет кофе',rel,[D('life.arrival'),F('walked')],[
  V('owner',['Релекс · Посмотри на две веранды через дорогу. У одной очередь, вторая пустая. Куда заглянешь?'],[
   O('service','Посмотрю, как принимают гостей','У входа в полную кофейню хозяйка уже знает, кто пьёт без сахара.',flag('service.eye')),
   O('view','Мне бы столик с видом','С пустой веранды видно, как садятся самолёты. Здесь хорошо встречаться без суеты.',flag('terrace'))
  ],D('life.arrival','build')),
  V('coast',['За поворотом гул машин стихает. На парапете сохнут акварели, у гостиницы разгружают ящики с персиками.',
   'Релекс · Я обычно срезаю через двор. Только сегодня там музыканты. Куда пойдём?'],[
   O('sea','К художникам у воды','Художник даёт посмотреть набросок старого причала. Узнаёшь поворот, где вышел к морю.',flag('watercolor')),
   O('street','Через двор, послушаем','Вместо концерта здесь репетиция. Барабанщик оставляет тебе адрес летней сцены.',flag('music')),
   O('hotel','Посмотрим, как живёт отель','У стойки одна семья сдаёт ключи, вторая уже приехала. Администратор переставляет таблички на чемоданах.',flag('service.eye'))
  ])
 ],main);
 scene(1,'life.sketch','Рисунок на чеке',mar,[D('life.arrival'),['memory','marina','personal632.arrival']],[
  V('helped',['Марина · Спасибо за телефон. Я уже мысленно прощалась со всеми фотографиями из поездок. А вот этот маяк я вчера рисовала на обороте чека.','Она переворачивает листок. На другой стороне заказ на две порции хинкали.'],[
   O('talk','Покажешь, откуда рисовала?','Марина · С дальней скамейки. Там даже в ливень сухо.',B('marina',{closeness:2},'Мы искали точку для рисунка.')),
   O('later','Сейчас спешу. Напишешь вечером?','Марина · Договорились. Только сначала заряжу телефон.',delay(1,message('marina','Нашла ещё один вид на маяк. Увидимся у воды?'))),
   O('pass','Спасибо за рисунок. Хорошей прогулки!','Марина машет рукой и возвращается к альбому.',flag('marina.space'))
  ],['flag','phoneFound']),
  V('left',['Позже у киоска снова видишь девушку. Телефон нашёлся в складке сумки.','Марина · Это я тут всех на уши поставила. Прости, что задержала.'],[
   O('talk','Я тоже вечно теряю ключи. Как тебя зовут?','Марина · Марина. Давай вместе посмеёмся над этим за кофе.',B('marina',{sympathy:1},'Мы разговорились у киоска.')),
   O('pass','Рад, что всё нашлось. Удачи!','Вы расходитесь без обид.',flag('marina.space'))
  ])
 ]);
 scene(1,'life.lens','Свет на капоте',duo,[D('life.city'),N(['memory','artem','adventure633.invitation']),N(D('pier.meet'))],[
  V('lens',['У парковки один парень ловит в объектив отражение гор, второй протирает капот.','Артём · Ещё секунду, Денис! Облако пройдёт.','Денис · Пока ты ловишь облако, я уже два заказа мог взять. Ты с камерой дружишь?'],[
   O('light','Подержу отражатель. Куда направить?','Артём · Прямо сюда! Я в горах обычно один с этим мучаюсь. Дам тебе маршрут.',B('artem',{trust:1},'Мой добровольный ассистент.')),
   O('drive','А сколько уходит на дорогу в горы?','Денис · Смотря сколько нас. Давай прикинем вместе, когда выберем маршрут.',B('denis',{respect:2},'Ты сразу спросил про расходы.')),
   O('pass','Я пешком, ребята. Удачной съёмки!','Артём успевает поймать свет. Ты продолжаешь прогулку один.')
  ])
 ]);
 scene(1,'life.day','Первый самостоятельный день',lex,[D('life.keys'),D('life.city')],[
  V('busy',['Лекси · Ты уже на ногах с утра. Как насчёт перекуса? К вечеру даже любимая работа утомляет.'],[
   O('pause','Сначала передохну','В распорядке есть бесплатный отдых и перекус.'),
   O('go','Сначала закончу дела','Проверь силы перед следующей сменой. От них зависит надбавка.')
  ],F('tired')),
  V('free',['На экране телефона свободный день. На соседней улице открывается кафе, из гостиницы выходят люди после ночной смены.',
   'Лекси · Если захочешь, включи личный распорядок. Я обычно сначала завтракаю. А ты?'],[
    O('job','Посмотрю, где сегодня нужна помощь','Релекс оставил адреса в разделе работы.'),
    O('city','Выйду без маршрута','Можно навестить знакомых, съездить в другой район или просто пройтись.'),
    O('home','Хочу хоть раз никуда не спешить','Лекси · Отдыхать тоже надо уметь. Оставлю тебе время до завтра.')
   ])
 ],main);
 scene(1,'life.plan','Мой новый путь',rel,[later('life.day'),F('active')],[
  V('next',['Утром на подоконнике лежат мелочь, ключи и вчерашний чек. Город уже кажется знакомым.',
   'Релекс · Я могу оставить тебе пару адресов. О чём хочется узнать первым?'],[
   O('career','Где набирают людей в команду?','В телефоне останутся предложения смен.'),
   O('business','Как здесь открывают своё дело?','Релекс советует познакомиться с Сергеем.'),
   O('travel','Куда съездить на выходных?','Артём собирает компанию в горы.'),
   O('people','Где собираются местные?','На набережной сегодня встречаются у перил.'),
   O('wait','Дай мне ещё немного осмотреться','Лекси · Не торопись. Тут и одному есть чем заняться.')
  ])
 ],main);
 const coast=['region','adler'],city=['region','central'],hill=['region','mountain']
 const tripKnown=['memory','artem','adventure633.invitation'],trail=['memory','denis','adventure633.trail']
 const evening=[
  O('yes','Приду. Где встречаемся?','Артём · На набережной Адлера. Ищи жёлтый штатив.',B('artem',{sympathy:1},'Ты откликнулся на приглашение.')),
  O('later','Сегодня не успеваю. Завтра?','Артём · После съёмки смогу. Давай у маяка.',delay(1,message('artem','Я освободился. Маяк всё ещё на месте, а ты где?'))),
  O('cafe','Давайте в Сочи, там есть тихое кафе','Артём · Договорились. Возьму отпечатки, покажу за чаем.',B('artem',{respect:1},'Ты предложил встретиться в Сочи.')),
  O('no','Спасибо, мне хочется побыть одному','Артём · Понимаю. У меня для таких вечеров наушники и длинная дорога.',B('artem',{respect:1},'Ты сразу предупредил, что не придёшь.'))
 ]
 scene(2,'friends.sea','Вечер у моря',['artem'],[],[
  V('return',['Артём · Листаю наши снимки с причала. Давай на этот раз без камеры? Посидим у воды.'],evening,D('pier.meet')),
  V('light',['Артём · Помнишь свет на капоте? Такой же сейчас на волнах. Мы идём на набережную. С нами?'],evening,D('life.lens','light')),
  V('quiet',['В местном чате фотограф выложил кадр пустой набережной.','Артём · Сегодня гуляем без экскурсовода. Можно просто прийти и помолчать.'],evening,D('life.plan','wait')),
  V('music',['Артём · У тебя во дворе играли мои знакомые. Ребята несут гитару на набережную. Присоединишься?'],evening,['flag','music']),
  V('open',['Артём · У нас традиция. После съёмки каждый приносит одну фотографию и рассказывает, что осталось за кадром. Приходи к морю, можно с пустыми руками.'],evening)
 ],{...main,...sms})
 const tea=[O('story','Расскажу, зачем приехал','Артём выключает диктофон. «Это между нами».',B('artem',{closeness:2},'Мы говорили о переезде.')),
  O('listen','А что осталось за твоим кадром?','Артём · Машина Дениса. Он два часа просидел за рулём ради этих пяти минут.',B('artem',{trust:1},'Ты выслушал мою историю.'))]
 scene(2,'friends.table','За кадром',['artem'],[['available','artem']],[
  V('cafe',['За запотевшим окном кафе в Сочи плывут огни. Артём кладёт на стол снимок горной дороги.','Артём · У каждого есть место, из которого не хочется уезжать. У тебя какое?'],tea,D('friends.sea','cafe'),city),
  V('sea',['Волна накрывает нижнюю ступень. Артём прячет отпечатки под ветровку.','Артём · Я снимал здесь в день, когда уволился. Мама до сих пор думает, что я был в отпуске. А ты?'],tea,coast,OR(D('friends.sea','yes'),['any',[[D('friends.sea','later'),later('friends.sea')]]]))
 ])
 const road=[
  O('route','Пришли место старта. Обсудим, как ехать','В телефоне открыт маршрут Артёма. Выбери компанию и транспорт.'),
  O('no','В этот раз я пас. Хорошей дороги!','Артём · Спасибо, что ответил. Тогда не ждём.',B('artem',{respect:1},'Ты отказался от поездки заранее.'))
 ]
 scene(2,'friends.road','Спонтанная поездка',duo,[D('friends.sea')],[
  V('past',['Денис · До сих пор помню тот поворот на тропе. Теперь у меня запасной аккумулятор.','Артём · Давайте уже в Сочи, проявим плёнку?'],[O('album','Встретимся на выставке','Следующая остановка — Центральный Сочи.'),road[1]],trail),
  V('planned',['Артём · Наш маршрут в Красной Поляне всё ещё в силе. Снимать будем у развилки.'],road,tripKnown),
  V('travel',['Артём · Ты спрашивал про выходные. В Поляне просвет между тучами, а Денис едет туда утром. Хочешь с нами?'],road,D('life.plan','travel')),
  V('first',['Денис · Я беру машину. До темноты надо успеть на обратный заказ.','Артём · А я хочу поймать рассвет в Поляне. Поехали? Встретимся у начала тропы.'],road)
 ],{...main,...sms})
 scene(2,'friends.david','Линия облаков',['david','artem'],[hill,trail,['available','david']],[
  V('map',['У указателя мужчина с термосом отмечает на карте места привалов.','Давид · Я утром прошёл нижней тропой. Сверху облако закрыло весь хребет. Ты ради снимка или просто пройтись?'],[
   O('hike','Покажешь свой любимый маршрут?','Давид рисует петлю вдоль леса. На следующую прогулку договорились взять чай.',B('david',{trust:2},'У нас общий маршрут.'),delay(2,message('david','Облака ушли. Завтра веду группу, но после обеда могу встретиться у тропы.'))),
   O('photo','Мне бы поймать туман между соснами','Давид · Тогда останься здесь. Смотри, уже плывёт.',B('david',{sympathy:1},'Мы вместе ждали туман.'))
  ])
 ])
 const annaIntro=[
  O('cinema','Я за последний ряд. Что показывают?','Анна · Комедию. Я уже видела, но мне нравится смотреть, как смеются другие.',B('anna',{closeness:2},'Мы сидели на последнем ряду.'),delay(1,message('anna','Помнишь девушку с афишами? Кристина ищет кого-то на показ в Сочи. Могу познакомить.'),flag('poster'))),
  O('spa','Может, лучше тихий вечер и SPA?','Анна · Я сегодня с сестрой. Давай в другой день, без спешки.',B('anna',{sympathy:1},'Мы отложили SPA из-за семейных планов.'),delay(2,message('anna','Сестра уехала. Если остановишься в отеле со SPA, напиши мне.'))),
  O('bye','Оставлю вам место. Хорошего вечера!','Анна · Спасибо! До встречи.',B('anna',{respect:1},'Ты уступил нам место.'))
 ]
 scene(2,'friends.anna','Два свободных места',['anna'],[['available','anna']],[
  V('film',['На встрече Артём уступает стул девушке с двумя билетами.','Анна · Слушай, сеанс через пять минут, а подруга застряла на работе. Не пропадать же билету?'],annaIntro,D('friends.table')),
  V('event',['Возле афиши после прогулки девушка пытается удержать два стакана лимонада.','Анна · Подержишь? Спасибо! Я Анна. Слушай, у меня лишний билет на кино под открытым небом.'],annaIntro,D('friends.road'),F('walkNow'),OR(city,coast))
 ])
 scene(2,'friends.show','Примерка у сцены',['kristina','anna'],[['flag','poster'],city,['available','kristina']],[
  V('poster',['Кристина · Анна сказала, ты умеешь смеяться даже на грустном кино. Подержишь афишу? Тут ветер сильнее нашего скотча.','За кулисами модели закалывают подолы и меняются кедами.'],[
   O('back','Помогу у входа и останусь на показ','Кристина вписывает тебя в список помощников.',B('kristina',{trust:2},'Ты выручил меня перед показом.'),flag('backstage')),
   O('guest','Мне интереснее посмотреть из зала','Кристина · Тогда смотри на обувь. Мы весь показ построили вокруг одной пары.',B('kristina',{sympathy:1},'Ты пришёл на мой показ.'))
  ])
 ])
 scene(2,'friends.max','Следы на колёсах',['max'],[D('friends.road'),F('motor'),['available','max']],[
  V('tyres',['На парковке мужчина вынимает из внедорожника пустое ведро и удочки.','Максим · Улов видишь? Вот именно. Зато место нашёл такое, что рыбу и не вспомнишь. Сам за рулём?'],[
   O('fish','Зацепило. В следующий раз возьмёшь?','Максим · Удочку найду. Только выезд рано.',B('max',{closeness:1},'Договорились о рыбалке.'),delay(1,flag('fishing'),message('max','Завтра у меня смена. Едем в другой день? Встретимся в Поляне.'))),
   O('car','Расскажи, как выбирал машину','Максим · Сначала считал бензин. Потом понял, сколько уходит на обслуживание. Покажу свой маршрут.',B('max',{respect:1},'Сравнивали стоимость поездок.'),flag('fishing')),
   O('walk','Я лучше пешком. Удачи с уловом!','Максим · Договорились. Половину следующего улова обещать не буду.')
  ])
 ])
 scene(2,'friends.fish','Удочки в багажнике',['max'],[['flag','fishing'],hill,['available','max'],F('walkNow')],[
  V('lake',['Максим · Тихо… Опять поплавок ушёл. Если ещё раз сорвётся, пойдём завтракать.'],[
   O('stay','Давай ещё час. Я заварю чай','За разговорами вы пропускаете поклёвку и оба смеётесь.',B('max',{trust:2},'Утро у воды.')),
   O('back','Мне пора. Подвезёшь до остановки?','Максим · Конечно. Заодно заберу снасти.',B('max',{sympathy:1},'Мы вовремя свернулись.'))
  ])
 ])
 scene(2,'friends.debate','Чей это кадр?',duo,[D('friends.road'),OR(D('pier.meet'),trail,D('friends.table'))],[
  V('credit',['Артём · Денис предлагает продать снимок кафе. А у людей в кадре он спросил?','Денис · За дорогу платил я. Кафе нужно фото к открытию, завтра уйдут к другому.','Артём · Пять минут можно дать на звонок?'],[
   O('artem','Артём прав. Без согласия не отдаём','Денис убирает телефон. Артём даёт тебе номер редактора.',B('artem',{trust:2},'Ты защитил моё решение.'),B('denis',{respect:-1},'Ты не учёл срок заказа.')),
   O('denis','Денис, предложи им кадр без людей','Денис отправляет пейзаж. Артём хотел выбрать снимок сам.',B('denis',{trust:2},'Мы спасли заказ.'),B('artem',{closeness:-1},'Решили без меня.')),
   O('both','Сейчас звоним всем. Нет ответа — берём море','Денис заводит таймер, Артём набирает первый номер.',B('denis',{respect:1},'Мы уложились в срок.'),B('artem',{respect:1},'Ты дал время спросить.')),
   O('out','Ребята, я здесь не судья','Они отходят в сторону. Разговор продолжается уже без тебя.',B('denis',{closeness:-1},'Ты отошёл от спора.'),B('artem',{closeness:-1},'Мне не хватило поддержки.'))
  ])
 ])
 const date='friends.gallery',openDate=['promise',date,'open'],brokenDate=['promise',date,'broken']
 const gallery=[
  O('yes','Да, завтра точно буду','Марина · Записала. Жду у маяка в Адлере до конца завтрашнего дня.', ['promise',date,{
   title:'Встретить Марину у маяка в Адлере',who:'marina',days:1,
   kept:[B('marina',{trust:3,closeness:1},'Ты помог мне с рамами у маяка.'),message('marina','Спасибо, что пришёл. На последнем рисунке теперь есть и твоя тень.')],
   broken:[B('marina',{trust:-3,resentment:3},'Я ждала у маяка, ты не ответил.'),message('marina','Я всё развесила одна. Что случилось? Я правда переживала.')]
  }]),
  O('no','Боюсь подвести. Не рассчитывай на меня','Марина · Спасибо, что сразу сказал. Попрошу ребят из кафе.',B('marina',{respect:1},'Ты честно отказался.')),
  O('later','Могу через пару дней, если ещё нужно','Марина · Тогда приходи на разбор выставки. Я напишу.',delay(2,flag('frames'),message('marina','Снимаю рамы у маяка. Заглянешь?')))
 ]
 scene(2,'friends.invite','Выставка у маяка',mar,[D('friends.road'),F('known','marina'),N(['flag','marina.space']),later('friends.sea')],[
  V('art',['Марина · Помнишь акварели на парапете? Завтра у нас выставка в Адлере. Подержишь рамы, пока я их закреплю?'],gallery,['flag','watercolor']),
  V('default',['Марина · У меня дебют. Завтра развешиваю рисунки у маяка в Адлере. Одной с этими рамами тяжело. Поможешь?'],gallery)
 ],sms)
 const warn=O('warn','Сегодня не успеваю. Предупреждаю сразу','Марина · Поняла. Я ещё успею позвать соседа.', ['release',date],B('marina',{respect:1},'Ты предупредил о перемене планов.'))
 scene(2,'friends.deadline','Марина ждёт у маяка',mar,[openDate],[
  V('plans',['Марина · Крепления нашла, а вот ветер усиливается. Ты помнишь про завтра?'],[
   O('move','Давай на день позже. Помогу всё снять','Марина · Договорились. Завтра позову соседа.', ['postpone',date],B('marina',{respect:1},'Мы заранее перенесли встречу.')),
   {...warn,label:'Завтра не смогу. Давай отменим'}
  ],later('friends.invite',0,0))
 ],sms)
 scene(2,'friends.notice','Подтверждение переноса',mar,[openDate,D('friends.deadline','move')],[
  V('rescheduled',['Марина · Мы всё ещё встречаемся завтра, когда я буду снимать картины?'],[{...warn,label:'Завтра не смогу. Давай отменим'}],later('friends.invite',1,1),N(F('due',date)))
 ],sms)
 scene(2,'friends.meet','Рамы на ветру',mar,[openDate,F('due',date)],[
  V('moved',['Марина · Всё, выставка закрыта. Поможешь донести рамы? Машина за кафе, а здесь ветер срывает упаковку.'],[
   O('keep','Взять рамы и проводить Марину','Вы укладываете картины в машину и идёте пить чай.', ['keep',date]),warn
  ],coast,['available','marina'],later('friends.invite',2)),
  V('here',['На парапете звенят крючки. Марина держит раму коленом и пытается достать рулетку.','Марина · Лови левый угол!'],[
   O('keep','Подхватить раму и помочь','Вы работаете вдвоём. Ветер наконец стихает.', ['keep',date]),warn
  ],coast,['available','marina']),
  V('away',['Марина · Я у маяка в Адлере. До вечера занята развеской, утром и вечером буду на связи.','Можно добраться до Адлера или предупредить сейчас. Если промолчать до завтра, она будет ждать зря.'],[warn])
 ])
 scene(2,'friends.frames','После выставки',mar,[['flag','frames'],coast,['available','marina']],[
  V('close',['Марина · Смотри, половину работ разобрали. Остались тяжёлые рамы.'],[
   O('help','Давай тяжёлые сюда','Вы укладываете картины в багажник.',B('marina',{trust:2},'Ты пришёл на разбор выставки.')),
   O('short','Я на минуту. Поздравляю с выставкой!','Марина · Спасибо, что заглянул.',B('marina',{sympathy:1},'Ты видел мою выставку.'))
  ])
 ])
 scene(2,'friends.sorry','Непрочитанное сообщение',mar,[brokenDate],[
  V('missed',['Марина · Я бы поняла, если бы ты просто отказался. А так я до темноты смотрела на каждый автобус.'],[
   O('sorry','Я подвёл тебя. Надо было позвонить. Могу вернуть рамы?','Марина · Завтра поговорим. Сейчас мне надо остыть.',B('marina',{respect:1,resentment:-1},'Ты признал ошибку.'),delay(1,flag('frames'),message('marina','Загляни к маяку. Мне всё ещё нужна помощь.'))),
   O('space','Понимаю. Оставлю тебя в покое','Марина · Спасибо. Мне и правда нужно время.',flag('marina.space'))
  ])
 ],sms)
 scene(2,'friends.repair','Второй заход',mar,[brokenDate,D('friends.frames','help')],[
  V('proof',['Марина · Я думала, ты опять пропадёшь. Спасибо за рамы. Что будем делать, если планы снова поменяются?'],[
   O('call','Договоримся созваниваться перед выходом','Марина · Так мне спокойнее. Пойдём за кофе?',B('marina',{trust:1,resentment:-2},'После разговора мы нашли способ договариваться.')),
   O('free','Лучше встречаться без обещаний','Марина · Тогда буду писать, только если уже рядом.',B('marina',{resentment:-1},'Мы не строим долгих планов.'))
  ])
 ])
 const cake=[
  gate(O('party','Загляну на праздник','Артём разрезает пирог. Первый кусок достаётся тебе.',B('artem',{closeness:2},'Ты был на моём дне рождения.')),coast),
  O('text','Записать поздравление с шумом моря','Артём · Вот это звук! Поставлю на заставку к альбому.',B('artem',{sympathy:2},'Ты прислал шум прибоя.')),
  gate({...O('gift','Подарить отпечаток в рамке · 350 RC','Артём · Это тот самый кадр? Завтра повешу над столом.',B('artem',{sympathy:2},'Ты выбрал снимок в подарок.')),cost:350},F('cash',350)),
  O('no','Спасибо, не смогу. Хорошего праздника!','Артём · Увидимся в другой день!',B('artem',{respect:1},'Ты предупредил, что не придёшь.'))
 ]
 scene(2,'friends.birthday','День рождения Артёма',['artem'],[later('friends.sea',2,2),D('friends.road')],[
  V('cold',['Артём · После того спора мы почти не общались. Сегодня у меня день рождения. Заходи к маяку в Адлере, попробуем ещё раз?'],cake,OR(D('friends.debate','denis'),D('friends.debate','out'))),
  V('normal',['Артём · Сегодня у меня день рождения. Собираемся в Адлере у маяка, пирог уже едет. Честно, никаких подарков не нужно!'],cake)
 ],sms)
 scene(2,'friends.sergey','Последний кусок пирога',['sergey'],[D('friends.birthday','party')],[
  V('work',['Сергей снимает пиджак и собирает со стола чашки.','Сергей · Управляю отелем. Видишь, даже здесь не могу спокойно пройти мимо посуды. Чем занимаешься?'],[
   O('ask','Думаю о своём деле. С чего вы начинали?','Сергей · С ночной смены. Именно тогда видно, куда уходят деньги.',B('sergey',{respect:2},'Наш первый деловой разговор.'),flag('partner')),
   O('party','Сегодня отдыхаю. Вам тоже советую','Сергей смеётся и оставляет чашки в покое.',B('sergey',{sympathy:2},'Ты напомнил мне про выходной.'))
  ])
 ])
 scene(2,'friends.us','Ещё одна остановка',mar,[F('known','marina'),N(['flag','marina.space']),N(openDate),OR(N(brokenDate),D('friends.repair')),OR(D('friends.repair'),['promise',date,'kept'],D('friends.table'),D('friends.frames'))],[
  V('talk',['Марина · Вот уже третий автобус пропускаем. То говорим о поездках, то замолкаем. Я иногда не понимаю, как тебя приглашать в следующий раз.'],[
   O('friend','Давай дружить. С тобой можно быть собой','Марина · Тогда в субботу покажу тебе любимый двор.',B('marina',{closeness:2},'Мы решили дружить.')),
   O('partner','Давай соберём путеводитель из твоих рисунков','Марина · Сначала обсудим авторство. Потом выберем кафе для первой встречи.',B('marina',{respect:2},'Мы задумали путеводитель.'),flag('partner')),
   gate(O('date','Можно я приглашу тебя на свидание?','Марина · Можно. Только без компании и рабочих звонков.',B('marina',{romance:3},'Ты пригласил меня на свидание.')),['relation','marina','trust',2],['relation','marina','sympathy',1],['not',[['relation','marina','resentment',2]]]),
   O('casual','Пиши, когда окажешься рядом','Марина · Будем ловить момент.',B('marina',{sympathy:1},'Мы оставили встречи спонтанными.')),
   O('space','Мне пока нужно больше времени одному','Марина · Я услышала. Напишешь сам, когда захочешь.',flag('marina.space'),B('marina',{respect:1},'Ты обозначил границу.'))
  ])
 ])
 scene(2,'friends.circle','Кому оставить вечер?',lex,[D('friends.road'),later('friends.sea',2),N(openDate)],[
  V('circle',['Лекси · В телефоне уже столько планов. А что тебе самому хочется оставить в расписании?','Старые встречи и переписка останутся доступны.'],[
   O('open','Оставлю вечер для встреч','Знакомые смогут предложить общие планы.',flag('social')),
   O('work','Хочу встречаться по делу','В приоритете деловые предложения.',flag('partner')),
   O('solo','Пойду один. Мне так хорошо','Для тебя останутся доступны самостоятельные занятия.',flag('solo'))
  ])
 ],main)
 const funded=F('funded'),earned=F('earned'),paid=F('wage'),gig=F('gig')
 const paths=[
  O('job','Посмотреть предложения на смену','Релекс · Начни с отдела, где тебе проще освоиться. Для практики рекомендаций не нужно.'),
  O('gig','Сначала возьму разовое поручение','Лекси · В команде можно брать поручения, даже если ты ещё не выбрал профессию.'),
  gate(O('own','Поживу на свои. Хочу разобраться с расходами','Денег хватает на неделю аренды с учётом ближайшего платежа. Решение можно изменить.'),funded)
 ]
 scene(3,'money.start','Пора зарабатывать',rel,[],[
  V('tight',['Релекс · Вижу, на неделю жилья с запасом уже не хватает. В команду можно вступить без взноса. Давай выбирать, чем заняться сегодня.'],paths,N(funded)),
  V('business',['Релекс · Ты говорил о своём деле. Сначала посчитаем, сколько ты можешь прожить без выручки. На личные расходы деньги тоже нужны.'],paths,OR(D('life.plan','business'),D('friends.circle','work'))),
  V('budget',['Из кармана куртки выпадают билеты и чек за жильё. Вчерашние мелочи складываются в заметную сумму.','Лекси · На что будешь жить через неделю? Посмотри кошелёк, пока можно спокойно выбирать.'],paths)
 ],main)
 scene(3,'money.change','Планы поменялись',rel,[D('money.start'),N(D('money.audit')),N(D('money.receipt')),N(earned)],[
  V('own',['Релекс · Деньги на счёте пока есть. Тебе всё ещё нужен график или возьмёшь время на свои дела?'],[
   gate(O('own','Работу отложу. Сверю остаток завтра','Отказ от графика не закрывает доступ к сменам.'),funded),
   O('gig','Возьму короткое поручение','В телефоне останутся разовые задания.')
  ],D('money.start','job')),
  V('job',['Сергей · Если хочешь посмотреть кухню отеля изнутри, приходи на собеседование.'],[
   O('job','Хочу попробовать смену','Сергей ждёт в отделе кадров.'),
   O('gig','Мне удобны разовые заказы','Остальные вакансии остаются доступны.')
  ])
 ])
 const interview=[
  O('learn','Начну с практики. Кто проверит мою работу?','Сергей · Старший смены. Выбери участок и доведи задачу до конца.',B('sergey',{trust:2},'Ты попросил проверить результат.'),flag('trainee')),
  gate(O('lead','Могу отвечать за смену. Вот мой опыт','Сергей · Вижу подтверждённые результаты. Посмотри вакансию управляющего.',B('sergey',{respect:2},'Твой опыт подтверждён.'),flag('lead')),F('qualified')),
  gate(O('refused','Хочу сразу руководить всей сменой','Сергей · Руководство пока не доверю. Сначала покажи три смены в одной службе или пройди курс управления. На практику возьму сегодня.',B('sergey',{trust:-1},'Ты просил должность без опыта.'),flag('refused')),N(F('qualified'))),
  O('flex','Мне нужен гибкий график. Могу брать подмены','Сергей · Тогда звони утром. Подмены зависят от загрузки.',B('sergey',{respect:1},'Ты заранее обозначил свой график.'),flag('flex'))
 ]
 scene(3,'money.interview','Собеседование',['sergey'],[D('money.start'),F('team'),N(paid),N(D('money.audit'))],[
  V('friend',['Сергей · На дне рождения мы говорили про ночные смены. Давай по делу. Гость уже у стойки, а комнату ещё проверяют. За что готов отвечать?'],interview,D('friends.sergey')),
  V('eyes',['Сергей · Я помню, как ты наблюдал за работой стойки. Теперь попробуешь с другой стороны? Семья уже здесь, а комнату ещё проверяют.'],interview,['flag','service.eye']),
  V('new',['Сергей · Я отвечаю за смену. На стойке очередь, у горничной три выезда, повар ждёт поставку. За две минуты всё не исправишь. С чего хочешь начать?'],interview)
 ])
 scene(3,'money.shift','Перед первой сменой',rel,[F('team'),F('hired'),N(paid),D('money.interview')],[
  V('practice',['Релекс · После отказа бывает неловко возвращаться. Пойдём вместе. Один хорошо принятый номер скажет о тебе больше, чем резюме.'],[
   O('practice','Покажи обязанности по моей профессии','В отделе работы выбери свою службу и начни практику.'),
   O('study','Сначала изучу требования','Курсы доступны через личный распорядок.')
  ],['flag','refused']),
  V('normal',['Утренний звонок из отеля. Коллега заболел. На столе лежат две папки, в одной задания твоей службы, в другой журнал всей команды.'],[
   O('own','Возьму свой участок','Отвечаешь за свои рабочие действия. Оплата после проверки.'),
   O('team','Хочу увидеть, как работает весь отель','Командная смена включает выезд, подготовку номеров и обслуживание гостей.')
  ])
 ])
 const spend=[
  O('save','Отложить часть в резерв','Резерв можно разместить на вкладе. Пока деньги остаются в кошельке.'),
  O('stay','Посмотреть жильё на ночь','Сначала проверь свободные номера и сумму после оплаты.'),
  O('rest','Хочу поесть и отдохнуть','В распорядке можно выбрать отдых и питание по средствам.'),
  O('study','Узнать цену обучения','Курс повышает профильный навык. Посмотри его стоимость перед оплатой.'),
  O('hold','Оставлю до завтра','Свободные деньги останутся в кошельке.')
 ]
 scene(3,'money.receipt','Деньги на счёте',lex,[D('money.start'),earned],[
  V('pay',['Лекси · Первая зарплата по нашему плану уже в кошельке. Не забудь, что завтра жильё придётся оплачивать снова. Как распорядимся?'],spend,paid),
  V('gig',['Лекси · Поручение оплатили. Сколько таких заказов понадобится на ночь в городе? Давай сверимся с ценами.'],spend)
 ])
 const conflict=[
  O('work','Беру смену. Напишу, что опоздаю','Сергей ждёт результат до конца суток. Зарплата поступит только за выполненную работу.',B('artem',{respect:1},'Ты предупредил о работе.')),
  O('meet','Сегодня встреча. На смену не выйду','Артём забирает снимки из печати. Если всё же уйти на работу, он это заметит.'),
  O('move','Давайте перенесём встречу, пока не поздно','Артём · Ладно. Тогда сегодня отдам снимки в печать, завтра встретимся.',delay(1,message('artem','Альбом у меня. Заедешь посмотреть?')))
 ]
 scene(3,'money.clash','Смена или встреча?',['sergey','artem'],[D('money.receipt'),F('freeShift'),N(D('money.audit'))],[
  V('alone',['Сергей · Нужна подмена сегодня. Помню, ты хотел свободный день. Успеешь?'],[
   O('work','Да, беру подмену','Успей закрыть смену до конца дня.'),
   O('rest','Сегодня оставлю время для себя','Вместо смены можно восстановить силы.')
  ],['flag','solo']),
  V('album',['Сергей · На вечер не хватает человека. Выйдешь?','Почти одновременно звонит Артём. «Альбом готов. Помнишь, мы спорили, кому подписать снимок? Давай решим сегодня».'],conflict,D('friends.debate')),
  V('call',['Сергей · Можешь подменить коллегу сегодня вечером?','На экране ещё один звонок. Артём уже идёт за отпечатками и просит помочь собрать альбом. Обе встречи в одно время.'],conflict)
 ],sms)
 scene(3,'money.after','Наутро после звонка',['sergey'],[later('money.clash')],[
  V('missed',['Сергей · Я держал для тебя смену. Пришлось срочно звонить другому человеку. В следующий раз предупреди.'],[
   O('own','Прости, я переоценил силы','Сергей · Давай пока брать по одной задаче.',B('sergey',{respect:1},'Ты признал срыв.')),
   O('quit','Такой график мне не подходит','Можешь сменить направление без штрафа.')
  ],D('money.clash','work'),N(['flag','covered'])),
  V('late',['Артём · Я прождал у мастерской. Ты же сказал, что свободен.'],[
   O('sorry','Прости. Надо было позвонить','Артём · Договоримся в следующий раз заранее.',B('artem',{resentment:-1},'Ты объяснился после смены.')),
   O('space','Понимаю. Пока без планов','Артём оставляет альбом у себя.')
  ],D('money.clash','meet'),['flag','covered']),
  V('worked',['Сергей · Подмену приняли. Сумму проверь по кошельку, а сам посмотри, сколько осталось сил.'],[
   O('rest','Устрою передышку','Сегодня можно заняться собой.'),
   O('extra','Покажите короткие поручения','Сначала проверь условия задания и запас сил.')
  ],['flag','covered']),
  V('free',['Лекси · За вчерашнюю смену ничего не пришло. Зато вечер остался твоим. Как теперь с деньгами?'],[
   O('budget','Сверю расходы','Открой выписку за последние игровые дни.'),
   O('extra','Найду короткий заказ','Список поручений обновляется с игровым днём.')
  ])
 ])
 scene(3,'money.extra','Дополнительный заработок',lex,[D('money.start'),N(gig)],[
  V('tip',['Лекси · Есть короткие поручения. На ответ даётся одна попытка в день. За ошибку деньги не спишут.','Релекс · Только сперва проверь силы и требования к опыту.'],[
   O('take','Посмотрю задачу до ответа','Открой поручение наставника. Сумму увидишь заранее.'),
   O('later','Оставлю до свободного дня','Доступ к поручениям сохранён.')
  ])
 ])
 scene(3,'money.growth','Предложение Сергея',['sergey'],[paid],[
  V('lead',['Сергей · Результаты вижу. Могу дать тебе весь журнал смены. Придётся следить и за гостями, и за расходами. Готов?'],[
   O('yes','Покажите вакансию управляющего','Выбери управляющего в разделе работы. Действующую смену сначала надо закрыть.',flag('lead'),B('sergey',{respect:2},'Готов отвечать за смену.')),
   O('no','Хочу остаться в своей службе','Стаж продолжит расти за выполненные смены.'),
   O('own','Попробую своё дело','Сергей предлагает сравнить расходы разных предприятий.')
  ],F('qualified')),
  V('junior',['Сергей · Для повышения нужно показать результат в одной службе. После третьей смены растёт ставка. Можно ещё выучиться на управленца.'],[
   O('study','Сколько стоит учёба?','Посмотри курсы и доступные деньги перед оплатой.'),
   O('shift','Продолжу практику','Разряд растёт с числом оплаченных смен в этой профессии.'),
   O('change','Я хочу сменить службу','Стаж сохранится отдельно для каждой профессии.')
  ])
 ])
 scene(3,'money.promotion','Доверить ключи',['sergey'],[F('qualified'),D('money.growth'),N(['flag','lead'])],[
  V('second',['Сергей · Вот теперь у тебя есть опыт или подготовка. Нужен человек, который закроет смену без перерасхода.'],[
   O('lead','Беру ответственность','Управление доступно в списке вакансий.',flag('lead')),
   O('stay','Пока нет, мне нравится моя служба','Решение останется за тобой.')
  ])
 ])
 scene(3,'money.audit','Финансовая самостоятельность',rel,[later('money.start'),OR(D('money.receipt'),funded),N(F('pendingClash'))],[
  V('earned',['Релекс · Отдели заработок от денег, которые уже были у тебя в день приезда. Если завтра смену отменят, на что хватит остатка?'],[
   O('reserve','Сначала отложу на жильё','Проверь минимальный вклад. Для мелких расходов оставь деньги в кошельке.'),
   O('review','Сохраню деньги под рукой','Ты сможешь вернуться к банковским операциям из кошелька.')
  ],D('money.receipt')),
  V('capital',['Релекс · Пока можно не выходить на смену. Но даже с деньгами на счёте полезно знать цену ещё одной недели. Хочешь сохранить запас?'],[
   O('reserve','Сравню вклад и свободный остаток','Вклад уменьшит доступную сумму. Смотри условия в банке.'),
   O('review','Пока оставлю деньги в кошельке','Обязательства по кредитам останутся в выписке.')
  ],funded,OR(D('money.start','own'),D('money.change','own')))
 ],main)
 scene(3,'money.path','Мой способ заработка',lex,[D('money.audit'),OR(earned,funded)],[
  V('direction',['Лекси · Мы знаем, сколько стоит твой день. Теперь представь, что завтра утром будильник не зазвонит. Чем захочешь заняться?','Это ближайший план. Никаких договоров и покупок без твоего решения.'],[
   O('job','Найду постоянную работу','Продолжай карьеру в выбранной службе.'),
   O('gig','Буду брать подработки по настроению','Поручения остаются доступны в телефоне.'),
   O('self','Хочу работать на себя','Намерение сохранено. Пока доступны разовые заказы.'),
   O('business','Попробую открыть предприятие','Сравни цены открытия и расходы в разделе бизнеса.'),
   O('invest','Изучу варианты инвестиций','Доступные инструменты и риски смотри в банке.'),
   gate(O('free','Пока поживу на накопления','Запас есть. Срок зависит от реальных трат.'),funded)
  ])
 ],main)
 // Optional conversations start only after a successful operation in RW39.
 scene(1,'life.table','Окно на кухню',rel,[D('life.city')],[
  V('restaurant',['За соседним столиком гость отодвигает тарелку. Официант присаживается рядом и выслушивает его. Через минуту оба улыбаются.',
   'Релекс · Я бы раньше побежал за управляющим. А ты заметил, о чём он спросил первым?'],[
   O('ask','Что именно гость хотел заказать?','Релекс · Оказалось, у человека сегодня годовщина. Он просил свечку к десерту.',flag('heard')),
   O('watch','На минуту стало тихо. Он просто слушал','Релекс · Вот за это люди и возвращаются.',flag('heard.silence')),
   O('eat','Я бы сейчас просто поел','У окна приносят горячий хлеб. На время обеда ты выключаешь звук телефона.',flag('quiet.lunch'))
  ])
 ],{afterStart:'life.arrival',on:{t:'journey339',kind:'service',service:'restaurant'}})
 scene(1,'life.night','Чужие окна',lex,[D('life.keys'),N(D('life.plan')),later('life.keys')],[
  V('quiet',['Утром вместо будильника слышишь, как в соседнем дворе открывают ставни. На экране пропущенный от Лекси.',
   'Лекси · Ты вчера так хотел тишины, что я не стала стучать. Внизу уже собираются на прогулку.'],[
   O('go','Оставь мне маршрут. Я догоню','Лекси оставляет на карте точку у маяка.',flag('morning.walk')),
   O('rest','Позвоню, когда высплюсь','Лекси · Тогда до обеда тебя не трогаем.',flag('morning.rest'))
  ],['flag','quiet']),
  V('street',['Кроссовки за ночь не высохли. Между страницами путеводителя песок.','Релекс · Вчера дошёл до конца набережной? За поворотом есть ещё один пляж.'],[
   O('again','В следующий раз пойду дальше','Релекс · Только захвати сменную обувь!',flag('morning.walk')),
   O('stay','Лучше посижу во дворе','Над головой звенит посуда. Из окна тянет кофе.',flag('morning.rest'))
  ])
 ],{afterStart:'life.arrival',on:{t:'day'}})
 scene(2,'friends.mist','Нижняя тропа',['david'],[hill,D('friends.david','hike'),later('friends.david'),F('walkNow')],[
  V('cloud',['Давид · Опять пришёл! Сегодня веду группу. Дальше со мной нельзя, у меня уже все места заняты.','Он замечает, что ты принёс обещанный чай, и снимает с плеч рюкзак.'],[
   O('wait','Налью по чашке, а потом пойду обратно','Давид · Хорошо, что ты не стал спорить при гостях. У меня свободный день через неделю.',B('david',{respect:2},'Мы встретились перед выходом группы.'),delay(7,message('david','Я сегодня свободен. Помню про чай. Встретимся у указателя в Поляне?'))),
   O('route','Оставлю термос. Заберу в городе','Давид · Подпишу твоим именем, чтобы ребята не разобрали.',B('david',{trust:1},'Ты оставил чай для всей группы.'))
  ])
 ])
 scene(2,'friends.spa','День без телефона',['anna'],[D('friends.anna','spa'),later('friends.anna',2),F('spaNow')],[
  V('quiet',['Анна выходит из зоны отдыха с мокрыми волосами.','Анна · Ну наконец-то мы в одном месте. Я думала, мы так и будем только переносить. У меня ровно час до сеанса.'],[
   O('film','На какой фильм ты ходила бы каждую неделю?','Анна смеётся. «На тот, где в конце все остаются в маленьком городе».',B('anna',{closeness:2},'Мы спорили о любимых финалах.'),flag('poster')),
   O('quiet','Давай час без разговоров и телефонов','Анна · Ты только что придумал мой идеальный выходной.',B('anna',{trust:2},'Мы умеем отдыхать в тишине.'))
  ])
 ],{afterStart:'life.arrival',on:{t:'journey339',kind:'service',service:'spa'}})
 scene(2,'friends.return','На обороте отпечатка',['artem','denis'],[D('friends.debate'),later('friends.debate'),D('pier.meet')],[
  V('credit',['Денис · Я тогда психанул из-за заказа. Знаешь, сколько я потратил на бензин? А потом хозяин кафе сам попросил снимок без людей.','Артём молча подаёт маркер.'],[
   O('budget','В следующий раз договоримся о расходах до выезда','Денис вписывает дорогу первой строкой в блокнот.',B('denis',{respect:2},'Ты помог договориться об оплате дороги.')),
   O('listen','Артём, а что скажешь ты?','Артём · Мне важно, чтобы нас спрашивали. Денис кивает.',B('artem',{trust:1},'Ты дал мне договорить.'))
  ],OR(D('friends.debate','artem'),D('friends.debate','both'))),
  V('late',['Артём · Я тогда промолчал, а зря. На обороте нашего снимка даже места под моё имя не осталось.','Денис · Я думал, раз ты молчишь, значит согласен.'],[
   O('credit','Давайте подпишем новый отпечаток вместе','На этот раз Артём подписывает первым.',B('artem',{closeness:2},'Мы восстановили авторство.'),B('denis',{respect:1},'Договорились вместе.')),
   O('decline','Я не буду решать за вас','Они забирают снимок, разговор останется между ними.',B('denis',{respect:1},'Ты дал нам разобраться.'))
  ])
 ])
 scene(3,'money.lessons','После занятий',['sergey'],[D('money.start'),F('studied')],[
  V('service',['Сергей · При заезде гость говорит, что его не слышат. С чего начнёшь?'],[
   O('ask','Уточню, чего он ждал от нас','Сергей · Ты это уже видел в ресторане. Теперь сможешь показать новичкам.',B('sergey',{respect:2},'Ты вспомнил разговор в ресторане.')),
   O('listen','Дам ему договорить','Сергей · На смене порой это самое трудное.',B('sergey',{trust:1},'Ты не перебиваешь гостей.'))
  ],D('life.table')),
  V('shift',['Сергей · Курс окончен. В отделе кадров уже видна новая квалификация. Будешь пробовать её на практике или продолжишь учиться?'],[
   O('try','На следующей смене проверю новую ставку','Сергей · Сравни оплату по профилю курса с другой службой.',B('sergey',{respect:1},'Ты решил проверить знания в деле.')),
   O('study','Сначала освою смежную профессию','Сергей · Хорошая мысль. Второй курс откроется в другие сутки.',flag('multi.skill'))
  ])
 ],{afterStart:'life.arrival',on:{t:'personal399',kind:'study'}})
 // 63.8 · dates, free time and the journey share the original journal.
 const A=p=>['available',p],R=(p,k,n)=>['relation',p,k,n],K=p=>F('known',p)
 const friendly=p=>[A(p),N(R(p,'resentment',3)),R(p,'trust',0)]
 const mutual=[R('marina','trust',2),R('marina','sympathy',1),N(R('marina','resentment',2)),N(['flag','marina.space']),N(D('friends.us','friend'))]
 const paidChoice=(n,o,...terms)=>gate({...o,cost:n},F('cash',n),...terms)
 const reply=(id,label,p,result,delta={trust:1})=>O(id,label,result,B(p,delta,label))
 const single=(line,options)=>[V('base',[line],options)]
 const task=(ch,key,title,people,terms,variants,mode='')=>scene(ch,key,title,people,terms,variants,
  {type:mode.includes('!')?'main':'side',phone:mode.includes('@')})
 const resort=(...args)=>task(4,...args)
 const freeDay=D('sea.off'),walkedNow=['any',[[F('walkNow'),F('local')]]],dry=N(F('wet')),freshBody=N(F('tired'))
 const used=k=>F('service',k),outing=OR(walkedNow,used('pool'),used('spa'),used('restaurant'))
 const offOptions=[
  O('rest','Выспаться без будильника','Лекси · Отключаю уведомления на час.'),
  O('walk','Пройтись без маршрута','Открой прогулку в своём районе.'),
  O('friends','Собрать друзей у воды','Артём · Буду на набережной Адлера. Заходи после прогулки.',message('artem','Захвати вчерашнюю газету. Покажу кое-что.')),
  O('work','Посмотреть свободные смены','Оплата поступит после работы. Встречи можно оставить на потом.')
 ]
 resort('sea.off','Заслуженный выходной',lex,[],[
  V('sleep',['Лекси · Ты уже третий раз перечитываешь одно сообщение. Может, сначала поспишь?'],offOptions,F('tired')),
  V('buffer',['Лекси · Если снять ещё одну ночь, останется ли на дорогу? На пляж можно и с термосом.'],offOptions,N(funded)),
  V('desk',['Сергей оставил ключи сменщику. Лекси · Помнишь, как ты искал первую работу? Теперь можешь выбрать и выходной.'],offOptions,OR(D('money.path','job'),D('life.arrival','earn'))),
  V('reserve',['Лекси · Ты хотел оставить запас на жильё. Возьмём термос и дойдём до пирса пешком?'],offOptions,D('money.audit','reserve'),D('money.path','free')),
  V('alone',['Лекси · Ты оставил вечер себе. Если передумаешь, мы внизу, у воды.'],offOptions,D('friends.circle','solo')),
  V('sea',['Лекси · Прилив смыл все следы. Хочешь первым пройти по мокрому песку?'],offOptions)
 ],'!')
 const pierTalk=[reply('show','Артём, что за газета?','artem','На обложке его снимок. Внизу мелким шрифтом ищут фотографа в отель.',{closeness:2}),reply('idea','А если снять город глазами ночной смены?','artem','Артём · Начнём с тех, кто печёт хлеб к завтраку.',{respect:2})]
 resort('sea.pier','Вечер на набережной',duo,[freeDay,coast,walkedNow,A('artem')],[
  V('both',['Денис · Пока вы спали, я уже два рейса до вокзала сделал. Артём, покажи, куда ушли твои выходные.'],pierTalk,K('denis'),...friendly('denis'),N(D('friends.debate','artem'))),
  V('old',['Артём · В этот раз оставил штатив дома. Садись, посмотри, что вышло в печать.'],pierTalk,K('artem')),
  V('new',['Парень с камерой придерживает край газеты. «Я Артём. Скажи честно, на этом фото город узнаётся?»'],pierTalk)
 ])
 resort('sea.invite','Неожиданное приглашение',mar,[freeDay,K('marina'),N(['flag','marina.space'])],single(
  'Марина · Редакция отпустила пораньше. Пройдёмся по Адлеру? Если захочешь поужинать, зайди в ресторан при отеле.',[
   O('yes','Да, встретимся у воды','Марина · Ищи меня у лодок. После прогулки загляни в историю.'),
   O('move','Давай со следующего дня','Марина · Завтра тоже подойдёт.',delay(1,message('marina','Я снова в Адлере. Свистни, когда будешь рядом.'))),
   O('city','Лучше центр Сочи','Марина · Договорились. Прогуляйся до фонтана.'),
   reply('no','В этот раз пропущу','marina','Марина · Хорошего выходного!',{respect:1})
  ]),'@')
 const meeting=[reply('friend','Покажешь свой первый рисунок?','marina','Марина разворачивает салфетку. На обороте нарисован этот самый столик.',{closeness:2,trust:1}),
  gate(reply('date','Можно взять тебя за руку?','marina','Марина · Да. Я весь вечер хотела спросить то же самое.',{romance:2,closeness:2}),...mutual),
  reply('leave','Спасибо за встречу. Мне пора','marina','Марина · До связи!',{respect:1})]
 resort('sea.date','Первое свидание',mar,[...friendly('marina'),N(['flag','marina.space']),OR(walkedNow,used('restaurant')),
  ['any',[[D('sea.invite','yes'),coast],[D('sea.invite','move'),later('sea.invite'),coast],[D('sea.invite','city'),city]]]],[
  V('table',['Марина отодвигает меню. «Я сюда зашла ради окна. Здесь даже в дождь видно маяк».'],meeting,used('restaurant')),
  V('walk',['Вы находите свободный столик у киоска. Марина · Редкий вечер, когда мне никуда не надо бежать.'],meeting)
 ])
 resort('sea.sport','Спортивный интерес',['artem'],[freeDay,A('artem'),OR(walkedNow,used('pool'))],[
  V('slow',['Артём · Что-то ты побледнел. Посидим в тени?'],[reply('stop','Сесть рядом','artem','Вы слушаете, как спорят чайки.')],F('tired')),
  V('pool',['Артём · Кто тише войдёт в воду?'],[reply('swim','Проплыть дорожку вместе','artem','Вы финишируете одновременно.')],used('pool')),
  V('path',['Артём · Видишь поворот? Дойдём и снимем вид сверху.'],[gate(reply('go','Пройти ещё один подъём','artem','Внизу блестят крыши.'),dry),reply('slow','Пойдём короткой дорогой','artem','Артём · И успеем на ужин.')])
 ])
 resort('sea.bday','День рождения Анны',['anna'],[freeDay,K('anna'),later('sea.off',1,1)],single(
  'Анна · Сегодня мой день рождения. Кинотеатр отдал мне зал до первого сеанса. Покажу домашнюю хронику!',[
   gate(reply('party','Прийти в Адлере','anna','Анна узнаёт себя на экране и смеётся первой.',{closeness:2}),coast,A('anna')),
   paidChoice(450,reply('gift','Подарить коробку плёнки · 450 RC','anna','Анна · Проектор ещё работает!',{sympathy:2})),
   reply('text','Записать голосовое поздравление','anna','Анна · Сохраню для титров.',{sympathy:2})]),'@')
 resort('sea.night','Ночной город',['kristina'],[freeDay,K('kristina')],single(
  'Кристина · На крыше в центре Сочи показываем немое кино с живым пианино. Билет 600 RC. Обратно после ночёвки или смены суток. Утром сил будет меньше.',[
   paidChoice(600,reply('show','Остаться до титров · 600 RC','kristina','Пианист играет на бис. До утра осталось совсем немного.'),city,A('kristina'),freshBody,F('evening')),
   reply('skip','Сегодня пораньше домой','kristina','Кристина · Тогда вышлю афишу следующего показа.',{respect:1})]),'@')
 resort('sea.beach','День у моря',['anna'],[freeDay,A('anna'),OR(coast,city,['region','resort']),outing],[
  V('water',['Анна · Видела, как ты ныряешь. Я так и не научилась.'],[reply('float','Показать, как держаться на воде','anna','Анна впервые отпускает бортик.')],used('pool')),
  V('sand',['Анна · У меня с собой два полотенца. В гостинице можно проверить бассейн и SPA, а здесь можно просто слушать прибой.'],[reply('sea','Остаться на берегу бесплатно','anna','Через час море добирается до полотенец.'),gate(reply('spa','Поделиться впечатлениями от SPA','anna','Анна записывает название отеля.'),F('spaNow'))],walkedNow)
 ])
 resort('sea.company','Новая компания',['anna','kristina','sergey'],[OR(D('sea.pier'),D('sea.beach'),D('life.plan','people')),freeDay],single(
  'В чате набережной собирают команду для показа. Анна отвечает за плёнку, Кристина ищет площадку, Сергей знает владельцев отелей.',[
   ...[['anna','Предложить Анне помощь с плёнкой','Анна · Дам тебе перчатки.'],['kristina','Спросить Кристину про крышу','Кристина · Пришлю приглашение!'],['sergey','Обсудить с Сергеем зал отеля','Сергей · Принеси план рассадки.']].map(([p,l,t])=>reply(p,l,p,t,{respect:1}))]),'@')
 const revise=[O('move','Перенести на завтра','Артём · Внесу в календарь.',delay(1,message('artem','Проверишь прогноз перед выходом?'))),reply('inside','Встретимся под крышей','artem','Артём · Беру настольные игры.'),reply('no','Сегодня без меня','artem','Артём · Хорошо, я отменю бронь.',{respect:1})]
 resort('sea.cancel','Испорченные планы',['artem'],[freeDay],[
  V('rain',['Артём · Прогноз испортился. Аппаратуру на улицу не вынесу.'],revise,F('wet')),
  V('shift',['Артём · Твоя смена закончилась позже, чем мы думали. Солнце уже за домами.'],revise,N(F('freeShift'))),
  V('busy',['Артём · Заказчик задержал съёмку. К закату я точно не успею.'],revise)
 ],'@')
 resort('sea.lux','Дорогие удовольствия',rel,[freeDay],single('Релекс · За частный павильон просят 2 400 RC. Чай можно взять и на общую террасу.',[
  paidChoice(2400,O('box','Арендовать павильон · 2 400 RC','До заката у тебя свой уголок у воды.'),OR(coast,city)),
  paidChoice(120,O('tea','Взять чай · 120 RC','Стакан греет ладони.')),
  O('save','Оставить деньги на дорогу','Сумма в кошельке не изменилась.')]))
 resort('sea.host','Особенный вечер',lex,[freeDay],single('Лекси · Где собираемся? Сегодня можно устроить пикник у моря или позвать друзей в отель. Завтра можно снова проверить расписание.',[
  gate(O('park','Сегодня у моря · бесплатно','Позови тех, кто свободен сегодня.'),OR(coast,city),dry),
  gate(O('hotel','Сегодня за столиком отеля','Ужин уже оплачен. Осталось позвать гостей.'),used('restaurant')),
  O('later','Завтра на прогулке · бесплатно','После прогулки выбери компанию.')]))
 resort('sea.guests','Кого позвать?',lex,[['any',[[D('sea.host','later'),later('sea.host'),walkedNow],[D('sea.host'),N(D('sea.host','later')),later('sea.host',0,0),F('samePlace','sea.host')]]]],single('Лекси · Кто сегодня сможет прийти?',[
  ...['anna','artem','denis','marina'].map(p=>gate(reply(p,profiles[p].name,p,'Вечер заканчивается разговором до темноты.',{closeness:2}),K(p),...friendly(p),...(p==='marina'?[N(['flag','marina.space'])]:[]))),
  gate(O('pair','Артём и Денис','Они договариваются о новой съёмке.',flag('pair')),K('artem'),K('denis'),...friendly('artem'),...friendly('denis'),OR(N(D('friends.debate')),D('friends.debate','both'),D('friends.return'))),
  O('solo','Побуду один','Телефон остаётся в кармане.')]))
 const confide=p=>[reply('listen','Я слушаю. Расскажи с начала',p,'На другом конце наконец выдыхают.',{trust:2,closeness:1}),reply('support','Я рядом, даже если заказ сорвётся',p,'«Спасибо. Страшно было даже набрать номер».',{sympathy:2}),reply('help','Давай вместе проверим смету',p,'На почту приходит смета.',{trust:2}),reply('no','Мне сейчас трудно включиться',p,'«Понимаю. Спасибо за честность».',{respect:1})]
 resort('sea.talk','Важный разговор',duo,[freeDay],[
  V('denis',['Денис · Я внёс аванс за автобус. Группа отменила выезд, а водителю надо платить. Дома пока не сказал.'],confide('denis'),K('denis'),R('denis','respect',2)),
  V('artem',['Артём · Клиент просит переснять целый день. Карта памяти подвела, а запасной камеры нет. Мне стыдно просить.'],confide('artem'),K('artem'))
 ],'@')
 resort('sea.balance','Выбор приоритетов',lex,[freeDay,F('lived')],single('Лекси · Если завтра снова позвонят все сразу, кому оставишь время?',[
  ...[['job','Работе'],['rest','Себе'],['friend','Друзьям'],['love','Личной встрече'],['cash','Подработке']].map(([id,label])=>O(id,label,'Лекси · Запомню, когда будем составлять планы.'))]),'!')
 resort('sea.future','Планы на будущее',rel,[D('sea.balance')],[
  V('call',['Релекс · Видел смету? Похоже, за одной поездкой у каждого своя история.'],[O('call','Узнать, чем всё кончилось','Телефон вибрирует в кармане.'),O('later','Сначала закончу свои дела','Сообщение останется в телефоне.')],D('sea.talk')),
  V('road',['Релекс · На выходных можно выбраться в горы. Только сперва проверь сообщения, там ищут помощника.'],[O('go','Посмотреть, кто написал','В телефоне новый разговор.'),O('solo','Пока планирую сам','Никому ничего не обещано.')])
 ],'!')
 // 5 · Keep the caller fixed once the first reply has entered the log.
 const trial=(...args)=>task(5,...args),alarm=D('test.alarm'),details=D('test.story')
 const caller=(key,p)=>['done',key,null,p]
 const withCaller=build=>duo.map(p=>V(p,[profiles[p].name+' · '+build(p)[0]],build(p)[1],caller('test.alarm',p)))
 const answerCall=p=>[reply('hear','Что произошло?',p,'В динамике слышен шум вокзала.'),reply('later','Могу только переписываться',p,'«Тогда напишу, когда освободишься».',{respect:1}),O('no','Сейчас не могу','Обязательств нет.')]
 trial('test.alarm','Тревожное сообщение',duo,[],[
  V('denis',['Денис · Водитель уже на вокзале. Я останусь должен за пустой автобус. Можешь говорить?'],answerCall('denis'),
   OR(caller('sea.talk','denis'),['any',[[N(D('sea.talk')),R('denis','respect',2),N(R('denis','resentment',2))]]])),
  V('artem',['Артём · Поможешь? У меня сорвалась съёмка. Сижу с пустой картой памяти, а через час отдавать фотографии.'],answerCall('artem'))
 ],'!@')
 trial('test.story','Чужие проблемы',duo,[alarm,N(D('test.alarm','no'))],withCaller(p=>[
  p==='denis'?'Организатор обещал оплатить бронь. Теперь говорит, что мы договорились только на словах.':'В прокате есть камера. Если сниму утренний заезд заново, гостиница примет заказ.',
  [reply('ask','Что можно сделать без денег?',p,p==='denis'?'Денис · Найти переписку с заказчиком.':'Артём · Позвонить гостям, пока не уехали.'),reply('sum','Сколько не хватает?',p,'«Тысяча двести до послезавтра. Я уже договорился о выплате».')]]),'@')
 const loanTerms=[['all',1200],['part',400]]
 trial('test.loan','Деньги или дружба',duo,[details],withCaller(p=>['Одолжишь 1 200 до послезавтра? Можно часть. Если неудобно, пойму.',[
  ...loanTerms.map(([id,n])=>paidChoice(n,reply(id,'Одолжить '+n+' RC на двое суток',p,'Срок записан. Забери перевод в сообщениях, когда он поступит.'),...(id==='all'?[funded]:[]))),
  reply('time','Помогу звонками',p,'«Тогда я займусь бумагами».',{closeness:1}),
  reply('no','Деньги сейчас нужны мне самому',p,'«Понял. Между нами всё в порядке».',{respect:1})]]),'@')
 trial('test.return','Возврат займа',duo,[later('test.loan',2)],duo.flatMap(p=>loanTerms.map(([id,n])=>
  V(p+'.'+id,[profiles[p].name+' · Расчёт пришёл. Возвращаю ровно '+n+' RC. Спасибо, что выручил.'],[
   {...O('receive','Получить '+n+' RC','Задолженность закрыта.',message(p,'Перевод прошёл. Теперь всё честно.')),reward:n}
  ],caller('test.alarm',p),D('test.loan',id)))),'@')
 const helpKey='test.list',pledged=status=>['promise',helpKey,status]
 trial('test.promise','Обещание помочь',duo,[details],withCaller(p=>['Сверишь со мной список гостей до конца завтрашнего дня? У стойки в Адлере.',[
  O('yes','Да, беру список','После прогулки в Адлере вернись к разговору.', ['promise',helpKey,{who:p,title:'Сверить список гостей в Адлере',days:1,
   kept:[B(p,{trust:3,closeness:1},'Проверили список в срок.'),message(p,'Всех нашли. Спасибо!')],
   broken:[B(p,{trust:-3,resentment:3},'Я ждал у пустой стойки.'),message(p,'Я закрыл стойку. Список пришлось сверять одному.')]}]),
  reply('no','Не обещаю, пока не знаю свою смену',p,'«Тогда позову администратора».',{respect:1})]]),'@')
 const checkList=p=>[gate(O('help','Сверить список вместе','Вы находите двойную запись.',['keep',helpKey]),coast,walkedNow,A(p),F('freeShift')),
  gate(O('move','Согласовать ещё сутки','Срок перенесён на один день.',['postpone',helpKey]),F('canMove',helpKey)),
  O('warn','Предупредить и снять обещание','Друг ищет замену.',['release',helpKey],B(p,{respect:1},'Ты предупредил.'))]
 for(const retry of [false,true])trial(retry?'test.extra':'test.timing',retry?'После переноса':'Неудобный момент',duo,
  [pledged('open'),...(retry?[D('test.timing','move')]:[])],withCaller(p=>['Список у меня. После смены я уже уйду. Успеешь прогуляться до стойки в Адлере до работы?',checkList(p)]),'@')
 trial('test.word','Невыполненное обещание',duo,[D('test.promise'),N(pledged('open'))],[
  V('kept',['«Видел, как обрадовалась семья? Они думали, их вычеркнули. Спасибо, что пришёл».'],[O('ok','Рад, что успели','Теперь запись одна.')],pledged('kept')),
  V('hurt',['«Я знаю, ты раньше выручал. Потому и ждал до закрытия».'],[O('call','Перезвонить','Разговор будет непростым.')],pledged('broken'),OR(D('sea.talk','help'),D('test.loan','all'))),
  V('broken',['«Ладно бы один раз. Но теперь я буду искать запасного человека».'],[O('call','Выслушать до конца','Друг не кладёт трубку.')],pledged('broken')),
  V('clear',['«Мы заранее договорились. Я нашёл замену».'],[O('ok','Спасибо за понимание','Никто никому не должен.')])
 ])
 trial('test.explain','Сложный разговор',duo,[D('test.word'),pledged('broken')],withCaller(p=>['Скажи только, почему не предупредил?',[
  reply('sorry','Прости, я подвёл тебя',p,'«Слышу. Доверять снова будет трудно».',{resentment:-1}),
  reply('why','Я не рассчитал силы',p,'«Тогда в следующий раз скажи сразу».',{respect:1}),
  reply('fix','Давай я сверю итоговый отчёт',p,'«Сначала проверь данные у стойки».',{respect:1}),
  O('end','Закончить разговор','Вы прощаетесь сухо.')]]),'@')
 const dispute=[reply('artem','Артём прав, без согласия не печатаем','artem','Артём убирает макет.',{respect:1}),reply('denis','Денис, сколько стоит простой?','denis','Денис открывает счёт типографии.'),O('listen','Спрошу каждого отдельно','В телефоне два разговора.')]
 trial('test.dispute','Спор друзей',duo,[alarm],[
  V('past',['Артём · В прошлый раз мы хотя бы спорили об имени на снимке. Теперь Денис продаёт целый маршрут с портретами гостей!','Денис · Тираж уже заказан.'],dispute,D('friends.debate')),
  V('first',['Денис · Путеводитель завтра в печать. Артём хочет всё снять с заказа.','Артём · На фотографиях дети. Родители соглашались только на семейный альбом.'],dispute)
 ])
 for(const p of duo)trial('test.side.'+p,'Две стороны · '+profiles[p].name,[p],[D('test.dispute','listen'),N(D('test.deal'))],
  single(p==='artem'?'Артём · У меня есть пустые пейзажи. Переверстаем за час.':'Денис · До обеда можно заменить файлы бесплатно. Потом потеряем аванс.',[
   reply('ask','Записать детали',p,'Теперь можно сверить обе версии.'),O('end','Не вмешиваться','Звонок окончен.')]),'@')
 trial('test.deal','Деловое предложение',['denis','sergey'],[D('test.dispute')],single(
  'Денис · За пробный тираж просят 900 RC. Если отель закажет серию, будет о чём говорить. Пока нет ни договора, ни оплаты. Сверстаем до завтра?',[
   gate(O('both','Заменить портреты пейзажами до обеда','Денис отправляет новый файл. Артём снимает возражение.',flag('pair'),...duo.map(p=>B(p,{trust:2},'Согласовали тираж вместе.'))),...duo.map(p=>D('test.side.'+p,'ask'))),
   O('check','Сначала посчитаем расходы','Нужны деньги на печать или время на макет.'),O('no','Не готов участвовать','Сделка не заключена.')]))
 trial('test.risk','Рискованное решение',['denis'],[D('test.deal'),N(D('test.deal','no'))],single(
  'Денис · Пробники можно напечатать на свои. Риск целиком наш. Или сами соберём электронный макет.',[
   paidChoice(900,reply('print','Оплатить пробный тираж · 900 RC','denis','Пробники готовы. Продаж пока нет.',{respect:2}),funded,D('test.deal','both')),
   reply('time','Сверстать макет без портретов','denis','Вы вычитываете подписи до последней запятой.',{respect:2}),O('no','Сохранить резерв','Платежей нет.')]))
 trial('test.opinion','Чужое мнение',['sergey','artem'],[D('test.risk')],[
  V('draft',['Сергей · Слышал, вы переделали всё за утро. Кто догадался убрать людей из кадра?'],[reply('credit','Артём предложил пейзажи','artem','Сергей записывает имя фотографа.',{respect:2}),reply('cost','Денис договорился о сроках','denis','Сергей просит его номер.',{respect:2})],['flag','pair']),
  V('other',['Сергей · Мне принесли неподписанный макет. Ставить его в холле пока рано.'],[reply('wait','Согласуем показ с автором','sergey','Сергей откладывает папку.',{respect:1}),O('leave','Пусть решают сами','Макет остаётся в кабинете.')])
 ])
 trial('test.bounds','Марина и личные границы',mar,[alarm,K('marina'),N(['flag','marina.space']),N(D('test.slot'))],single(
  'Марина · Не хочу гадать, что ты имеешь в виду, когда зовёшь меня вдвоём. Как ты сам это видишь?',[
   reply('friend','Хочу сохранить дружбу','marina','Марина · Тогда можно без намёков. Спасибо.',{closeness:2}),
   gate(reply('love','Я хочу встречаться с тобой','marina','Марина · Я тоже. Давай не будем торопиться.',{romance:3}),...mutual),
   O('space','Мне нужно пространство','Марина · Первой писать не буду.',flag('marina.space'))]),'@')
 trial('test.past','Старые обиды',duo,[alarm],[
  V('promise',['«Вспомни, как я стоял со списком. В этот раз скажи сразу, если не можешь».'],[O('heed','Согласовать запасной вариант','Вы договариваетесь созвониться до выхода.',flag('backup'))],pledged('broken')),
  V('photo',['Денис · На споре у воды ты сразу встал на сторону Артёма. А мой счёт ты видел?'],[reply('ask','Давай посмотрим вместе','denis','На листке три неоплаченных рейса.',{resentment:-1,trust:1})],D('friends.debate','artem')),
  V('kind',['Артём · Нравится, что с тобой можно говорить прямо. Без голосования в чате.'],[reply('yes','Давай и дальше так','artem','Артём кивает.')])
 ])
 const slot='test.slot',triad=['sergey','marina','artem'],selected=D(slot)
 const book=[
  gate(O('sergey','Сергей · выйти на смену сегодня','Заверши оплачиваемую смену до конца дня. Остальные узнают о выборе завтра.'),F('team'),F('freeShift'),A('sergey')),
  gate(O('marina','Марина · прогулка вдвоём','Пройдись в Адлере сегодня. Смена займёт то же время.'),A('marina'),coast,F('freeShift'),N(walkedNow),N(['flag','marina.space'])),
  gate(O('artem','Артём · помочь на съёмке','Сегодня пройдись с Артёмом в своём районе до конца суток. Работа займёт это же время.'),A('artem'),F('freeShift'),N(walkedNow)),
  O('plan','Предупредить всех и разделить планы','Сергей получит ответ по телефону, встречу можно провести завтра. Выбери прогулку сегодня либо смену.'),
  O('alone','Отказаться заранее и оставить день себе','Все получили твой ответ.')
 ]
 trial(slot,'Выбор, который всё меняет',triad,[alarm],[
  V('quiet',['Марина оставила вечер свободным. Сергей ищет подмену, а Артёму нужен помощник на съёмке. Успеть можно только к одному.'],book,['flag','marina.space']),
  V('career',['Сергей · Помню наше собеседование. Сегодня нужна подмена на заезде.','Марина · Прогуляемся в Адлере? Артём · Поможешь со светом?','На всё один день. Если выйдешь на смену, на съёмку или прогулку уже не успеешь.'],book,OR(D('money.interview'),F('qualified'),D('sea.balance','job'))),
  V('friends',['Артём · Без помощника я останусь с одной лампой.','Марина · У меня только один свободный час в Адлере. Сергей · Нужен человек на смену.','Все трое зовут сегодня в одно время. Работа займёт весь слот.'],book)
 ],'!@')
 trial('test.result','Последствия',triad,[later(slot)],[
  V('work',['Сергей · Видел твоё имя в журнале. Подмену засчитал.'],[O('read','Прочитать остальные ответы','Ответы сохранены в смартфоне.')],['flag','slot.work']),
  V('walk',['Артём прислал контактный лист. В углу снимка видна твоя рука с отражателем.'],[O('look','Сохранить кадр','В телефоне остались ответы остальных.')],['flag','slot.artem']),
  V('date',['Марина · Я успела на последний автобус. Спасибо, что выкроил час.'],[O('read','Посмотреть переписку','У каждого остались свои планы.')],['flag','slot.marina']),
  V('warn',['Все успели изменить расписание. В чате остались предложения на другой день.'],[O('read','Проверить договорённости','Контакты сохранены.')],OR(D(slot,'alone'),D(slot,'plan'))),
  V('miss',['В телефоне пропущенные вызовы. Тот, кто рассчитывал на тебя, ждал до конца дня.'],[O('read','Узнать, как всё прошло','Исправить положение можно делом.')])
 ],'!')
 const result5=D('test.result')
 trial('test.raincheck','Перенесённая встреча',triad,[D(slot,'plan'),later(slot),result5],single(
  'Вчера получилось разделить планы. Сегодня есть время для одной новой встречи. После прогулки или смены выбери, с кем связаться.',[
   gate(reply('marina','Пройтись с Мариной','marina','Марина · Спасибо, что всё-таки нашёл время.',{trust:2,closeness:1}),coast,walkedNow,A('marina'),N(['flag','marina.space']),F('freeShift')),
   gate(reply('artem','Помочь Артёму на улице','artem','Артём · Вот теперь успеем до заката!',{trust:2}),walkedNow,N(['flag','slot.artem']),F('freeShift')),
   gate(reply('sergey','Закрыть подмену у Сергея','sergey','Сергей · Принял отчёт.',{respect:2}),N(['flag','slot.work']),N(F('freeShift'))),
   O('no','Больше ничего не планировать','Договорённость закрыта.')]))

 trial('test.repair','Второй шанс',triad,[result5],single('«Давай без обещаний. Покажи, что в этот раз можно на тебя положиться». Сначала отработай новую смену или сходи на новую прогулку после разговора.',[
  ...[...triad,'denis'].map(p=>gate(reply(p,p==='sergey'?'Показать Сергею закрытую смену':'Встретиться · '+profiles[p].name,p,'«Теперь вижу. Давай попробуем ещё раз».',{trust:2,resentment:-2}),F('repair',p),A(p),...(p==='marina'?[N(['flag','marina.space'])]:[]))),
  O('wait','Оставить всё как есть','Доверие не меняется.')]))
 trial('test.circle','Настоящие друзья',lex,[result5],single('Лекси · Кто бы приехал за тобой в дождь? Спроси напрямую.',[
  ...[...triad,'denis','anna','max'].map(p=>gate(reply(p,'Позвонить · '+profiles[p].name,p,'«Запиши второй номер. Если что, звони даже ночью».',{closeness:2}),R(p,'trust',2),N(R(p,'resentment',2)),...(p==='marina'?[N(['flag','marina.space'])]:[]))),
  O('solo','Буду рассчитывать на себя','Можно путешествовать самостоятельно.')]))
 trial('test.terms','Новые договорённости',['sergey','denis'],[result5],single('Сергей · Как нам дальше работать? Смены бывают срочные, а Денис предлагает вести общий календарь.',[
  gate(reply('job','Звоните насчёт смен','sergey','Сергей · Договорились. Оплата по факту выхода.',{respect:1}),R('sergey','trust',0)),
  gate(reply('team','Планировать выезды с Денисом','denis','Денис открывает блокнот.'),R('denis','respect',1)),
  O('no','Только по моей инициативе','График остаётся свободным.')]))
 const onward=[O('go','Посмотреть маршрут','Открой карту и сравни цены.'),O('solo','Сам выберу дорогу','Группу собирать не обязательно.')]
 trial('test.road','Дорога впереди',['max','artem'],[result5],[
  V('max',['Максим · В горах сейчас тихо. Если устал от звонков, есть место у окна.'],onward,K('max'),...friendly('max')),
  V('artem',['Артём · На этот раз камеру оставлю дома. Поехали в Поляну?'],onward,R('artem','trust',1),A('artem')),
  V('solo',['Лекси · В расписании окно. Можно выбраться в горы или остаться дома.'],onward)
 ],'!@')
 // 6 · all travel, stays and activities remain ordinary RW39 operations.
 const trip=(...args)=>task(6,...args),startTrip=D('trip.start'),away=D('trip.depart'),south=D('trip.south')
 const ab=OR(...['gagra','gudauta','sukhum','machara'].map(r=>['region',r]))
 const routeOpen=[startTrip,N(D('trip.home')),N(D('trip.start','stay'))]
 const mountains=[...routeOpen,hill,N(D('trip.return')),N(D('trip.depart','skip'))]
 const company=['max','artem','marina','denis']
 const invited=p=>F('traveller',p)
 const companyOptions=company.map(p=>gate(reply(p,profiles[p].name,p,'«Встречаемся у остановки. Билеты каждый берёт себе».',{closeness:1}),K(p),...friendly(p),
  ...(p==='marina'?[N(['flag','marina.space'])]:[])))
 const invitation=[O('map','Сравнить маршруты','Выбери компанию или сразу открой транспорт. Чтобы приехать, нужно оплатить поездку на карте.'),
  O('stay','Отложить горы и дальние поездки','Ты остаёшься в своём районе. Вернуться на карту можно и после главы.')]
 trip('trip.start','Предложение Максима',['max','artem'],[],[
  V('max',['Максим · У меня удочки уже в багажнике. Встретимся в Поляне? С утра видно весь хребет.'],invitation,K('max'),...friendly('max'),N(D('test.road','solo'))),
  V('friend',['Артём · Помнишь кадр с отражателем? Давай теперь снимем горы.'],invitation,['flag','slot.artem'],...friendly('artem')),
  V('map',['Лекси · Из Адлера можно в горы напрямую или через Сочи. Поездку можно отложить, даже если ты уже присмотрел отель.'],invitation)
 ],'!@')
 trip('trip.group','Собираем компанию',lex,[...routeOpen,N(away)],single('Лекси · Вот кто сейчас на связи. Максим хочет к реке, Артём за видами, Денис знает дорогу, а Марина ищет тихий двор.',[
  ...companyOptions,gate(O('both','Артём и Денис','Они договорились чередовать остановки.'),['flag','pair'],...friendly('artem'),...friendly('denis')),
  O('solo','Еду самостоятельно','Можно менять планы без звонков.')]))
 trip('trip.car','Первый автомобиль',rel,[...routeOpen,N(away)],single(
  'Релекс · Сначала проверь цены под маршрутом. На своей машине учитывай износ. Окончательный выбор и оплата в транспорте.',[
   O('bus','Сравнить автобусные билеты','Проезд оплачивается при отправлении.'),O('taxi','Прицениться к такси','Для такси машина не нужна.'),
   gate(O('car','Проверить свою машину','Проверь запас прочности перед дорогой.'),F('ownsCar'))]))
 trip('trip.budget','Подготовка к дороге',lex,[...routeOpen,N(away)],single(
  'Лекси · Одна смена региона в сутки. Если оплатишь ночлег, дальше только завтра. Цена отеля и свободные номера могут измениться.',[
   O('direct','Напрямую · без брони','Выбери Поляну в транспорте.'),
   O('city','Через Сочи · ночь в городе','Сначала выбери Сочи. Следующий переезд завтра.'),
   O('hotel','В горы · посмотреть «Империал»','После прибытия проверь номера и услуги отеля.')]))
 trip('trip.depart','За пределами города',rel,[startTrip],[
  V('local',['Сегодня остаёшься рядом с домом. Релекс · А какое место здесь ты всё время проходишь мимо?'],[O('skip','Оставить маршрут на будущее','День свободен.')],D('trip.start','stay')),
  V('arrive',['Дорога уходит под виадук. На табличке «Красная Поляна». Выходишь на площади, за спиной шумит река.'],[O('here','Выйти на площади','Открой прогулку или выбери гостиницу.')],hill),
  V('city',['До Поляны остался ещё один переезд. Посмотри центр Сочи или поезжай дальше в следующие сутки.'],[O('stop','Сделать остановку в Сочи','После переезда откроются горные встречи.'),O('skip','Изменить маршрут','Можно сразу выбрать южное направление.')],city),
  V('wait',['Выбери «Поехать · Красная Поляна» ниже или открой карту. Для поездки через Сочи выбери центр. Если планы изменились, можно пропустить этот участок.'],[O('skip','Пропустить горы','Горная поездка не записана.')])
 ],'!')
 trip('trip.fork','Неизвестная дорога',['max'],[...routeOpen,away,N(D('trip.depart','skip')),OR(city,hill)],single(
  'Старая дорога идёт вдоль домов. Новый указатель ведёт к обзорной площадке. Продолжить можно через прогулку.',[
   O('street','Остаться на знакомой улице','В витрине отражается весь хребет.'),
   gate(O('view','Искать вид сверху','Указатель ведёт за мост. Для похода нужна прогулка.',flag('viewpoint')),dry,freshBody)]))
 const pauseTrip=[O('pause','Переждать в укрытии','Выбираешь короткий путь. Дальше можно отдохнуть или взять номер.'),O('turn','Изменить маршрут','Проверь транспорт и цену обратной дороги.')]
 trip('trip.pause','Неожиданная остановка',rel,[...routeOpen,away,N(D('trip.depart','skip'))],[
  V('rain',['Капли стучат по крыше остановки. Релекс · Верхнюю тропу сегодня пропустим.'],pauseTrip,F('wet')),
  V('tired',['Лямки рюкзака впились в плечи. Релекс · Сначала еда и отдых, потом подъём.'],pauseTrip,F('tired')),
  V('delay',['На мосту меняют доски. Проход откроют, когда уберут инструмент.'],pauseTrip)
 ])
 trip('trip.stars','Ночь под звёздами',lex,mountains,[
  V('room',['За стеклом горит последняя кабина подъёмника. В номере можно оставить тяжёлый рюкзак.'],[O('bed','Отдохнуть в номере','До утра вещи останутся здесь.')],F('nightHere')),
  V('stars',['С площади гаснет свет вывески. На секунду становится видно Млечный Путь.'],[O('sit','Перевести дух на скамейке','Ты отдыхаешь на свежем воздухе. Номер не оплачен.')],dry),
  V('cloud',['Из-под навеса видны только огни в тумане.'],[O('sit','Согреться под крышей','Дождь понемногу стихает.')])
 ])
 trip('trip.resort','Горный курорт',rel,mountains,[
  V('spa',['После SPA даже лестница к выходу кажется короче.'],[O('slow','Побыть в тишине','Час без звонков.')],used('spa')),
  V('meal',['В ресторане «Империала» открыли окна в сторону реки.'],[O('taste','Запомнить любимый стол','Вид отсюда лучше, чем с террасы.')],used('restaurant')),
  V('walk',['От площади идёт дорожка к «Империалу». Из холла пахнет кофе.'],[O('see','Осмотреть курорт снаружи','Можно проверить свободные номера.')],walkedNow)
 ])
 const guide=[reply('tea','Поделиться чаем','david','Давид · Оставь глоток на обратный путь.',{trust:2}),reply('ask','Спросить о безопасном пути','david','Давид · Иди по нижней дорожке, за ограду не выходи.',{respect:1})]
 trip('trip.david','Новый знакомый',['david'],[...mountains,A('david')],[
  V('known',['Давид · Опять ты! В этот раз с термосом?'],guide,K('david')),
  V('new',['У указателя проводник поправляет стрелку. «Давид. Если первый раз здесь, держись дорожки вдоль реки».'],guide)
 ])
 trip('trip.hike','Приключение в горах',['david'],[...mountains,walkedNow],[
  V('low',['Верхнюю тропу оставляешь на другой раз. На нижней слышно, как вода перекатывает камни.'],[O('low','Остаться у реки','Возвращаешься коротким путём.')],OR(F('wet'),F('tired'),D('trip.pause','turn'))),
  V('view',['За мостом открывается вид на долину. Свет идёт полосами от вершины к вершине.'],[O('top','Дойти до площадки','Подъём забрал силы. Внизу виден весь посёлок.'),O('low','Вернуться к реке','Оставляешь силы на вечер.')],['flag','viewpoint']),
  V('trail',['На тропе свежие следы. Впереди звенит колокольчик, из кустов выходит коза.'],[O('low','Пропустить её и спуститься','Внизу тебя уже ждёт целое стадо.')])
 ])
 trip('trip.split','Разногласия в дороге',lex,[...mountains,F('group')],[
  V('duo',['Денис хочет успеть на рейс. Артём раскладывает штатив как раз посреди дорожки.'],[O('share','Дать на кадр пять минут','Артём укладывается в четыре.',flag('peace')),O('apart','Разойтись до вокзала','Теперь каждый идёт в своём темпе.',flag('apart'))],D('trip.group','both')),
  V('group',['«Ты опять свернул к реке. А мы же собирались поесть!»'],[O('share','Вернуться и выбрать стол вместе','Вы сверяете планы.',flag('peace')),O('apart','Встретиться у автобуса','До остановки идёте отдельно.',flag('apart'))])
 ])
 trip('trip.cost','Неожиданные расходы',rel,mountains,single('На камере порвался ремешок. Киоск предлагает замену. В рюкзаке ещё есть шнур.',[
  paidChoice(300,O('strap','Купить ремешок · 300 RC','Ремешок держит крепко.')),O('cord','Завязать шнур · бесплатно','Двойной узел выдержал.')]))
 const companionScene=(line,options)=>company.map(p=>V(p,[profiles[p].name+' · '+line],options(p),invited(p)))
 trip('trip.help','Помощь в путешествии',lex,[...mountains,N(['flag','apart'])],companionScene('Нога натёрта. Подождёшь меня?',p=>[
  reply('help','Забрать рюкзак и идти рядом',p,'«Спасибо, одному было бы трудно».',{trust:2,closeness:1}),reply('go','Показать короткую дорогу',p,'«Дальше сам».',{respect:1})]))
 trip('trip.photo','Памятный момент',lex,[...mountains,walkedNow],[
  ...companionScene('Не двигайся! Ещё секунда, и облако уйдёт.',p=>[reply('share','Оставить кадр в общем альбоме',p,'На снимке осталась тень от облака.',{closeness:2}),reply('keep','Оставить снимок между нами',p,'Фото не уйдёт в общий чат.',{trust:2})]),
  V('solo',['На мокрой ступеньке отражается вершина. Снимок останется в истории поездки.'],[O('keep','Запомнить этот вид','В следующий раз ты узнаешь поворот.')])
 ])
 trip('trip.return','Обратная дорога',rel,[...routeOpen,F('visited','mountain'),N(hill)],[
  V('help',['«Я теперь всегда буду брать запасные носки». Приходит фото того самого рюкзака.'],[O('reply','Написать в ответ','Уже есть повод встретиться.')],D('trip.help','help')),
  V('home',['Серпантин остался позади. Релекс · Сколько вышла дорога? Проверь записи расходов.'],[O('check','Сверить расходы','Проезд уже учтён.')])
 ])
 trip('trip.south','Большие планы',lex,[away],[
  V('local',['Лекси · Дальний маршрут можно сохранить на другой раз.'],[O('later','Остаться здесь','Никаких обязательств.')],D('trip.start','stay')),
  V('invite',['Лекси · Дальше можно через Гагру к Сухуму. Если хочешь ещё побыть в горах, сначала закончи прогулку.'],[
   gate(O('group','Ехать вместе','Встречаемся на побережье.'),F('group'),N(['flag','apart'])),
   O('solo','Поехать самостоятельно','Выбирай любой открытый регион Абхазии.'),O('later','Отложить поездку','Бронь не оформлена.')])
 ],'!')
 const crossing=[south,N(D('trip.south','later')),N(D('trip.ab','skip')),N(D('trip.home'))]
 trip('trip.prepare','Подготовка к Абхазии',rel,[...crossing,N(ab)],single('Релекс · В Гагре посмотри «Тихий Дон», в Сухуме несколько гостиниц. На карте можно выбрать и другой район. Сначала сравни проезд и жильё.',[
  O('gagra','Гагра · короткая дорога','Выбери транспорт до Гагры.'),O('sukhum','Сухум · сравнить гостиницы','Выбери транспорт до Сухума.'),O('rent','Квартира вместо отеля','Смотри местную аренду после прибытия.')]))
 trip('trip.ab','Абхазские приключения',rel,[south],[
  V('skip',['Южный маршрут отложен.'],[O('skip','Перейти к итогам','Переезда не было.')],D('trip.south','later')),
  V('gagra',['Гагра. У ворот «Тихого Дона» сушат пляжные зонты. Слышно прибой.'],[O('arrive','Осмотреться','Номер выбирается отдельно.')],['region','gagra']),
  V('sukhum',['Сухум. Вывески «Аква Виллы» и «Блэк Си» видно с дороги.'],[O('arrive','Сравнить варианты','Открой жильё, чтобы посмотреть номера.')],['region','sukhum']),
  V('coast',['За поворотом снова море. На остановке висит план посёлка.'],[O('arrive','Выбрать занятие','Можно прогуляться или найти жильё.')],ab),
  V('wait',['Чтобы пересечь границу, выбери транспорт в Гагру, Сухум или другой район Абхазии. Если денег мало, можно изменить планы.'],[O('skip','Отказаться от переезда','Путешествие продолжится здесь.')])
 ],'!')
 const abroad=[...crossing,ab,D('trip.ab','arrive')]
 trip('trip.hotel','Отель у моря',lex,abroad,[
  V('hotel',['Ключ у тебя. Внизу доступны только услуги, которые предлагает эта гостиница.'],[O('stay','Оставить вещи в номере','Ночь уже оплачена.')],F('roomHere')),
  V('rent',['Квартира оплачена. В окне качаются пальмы.'],[O('stay','Распаковать вещи','Второй ночлег сегодня не нужен.')],F('nightHere')),
  V('day',['В разделе жилья проверь свободные номера и тариф сегодня. Можно просто провести день у моря.'],[O('day','Обойтись без номера','За жильё не списано ничего.')])
 ])
 trip('trip.see','Новые впечатления',rel,abroad,[
  V('meal',['Хозяин ресторана показывает, как правильно разломить горячую лепёшку.'],[O('taste','Запомнить рецепт','На салфетке записаны три ингредиента.')],used('restaurant')),
  V('tour',['Экскурсия сворачивает с главной улицы. За оградой старого сада гудят пчёлы.'],[O('garden','Задержаться в саду','Гид показывает короткий путь к морю.')],F('tourHere')),
  V('walk',['У кромки воды под ногами перекатывается галька. На скамье кто-то оставил недочитанную книгу.'],[O('walk','Пройти весь берег','Нашёл тихий выход к воде.')],walkedNow)
 ])
 trip('trip.business','Возможность для бизнеса',['sergey'],[...abroad,outing],single(
  'Сергей · Прежде чем говорить о доходе, сравни цену объекта, аренду и смету строительства. Доступные предложения смотри в разделе бизнеса.',[
   reply('compare','Запомнить объект для расчёта','sergey','Сергей · Пришли расчёт, когда будет готов.',{respect:1}),
   O('no','В этот раз я гость','Договоров нет.')]))
 trip('trip.last','Последний вечер',lex,[...routeOpen,D('trip.ab')],[
  V('conflict',['После спора все сидят за разными столиками.'],[O('invite','Позвать всех за один стол','Разговор начинается с дороги.',flag('peace')),O('alone','Оставить каждому время','Вечер проходит тихо.')],['flag','apart']),
  V('close',['«Помнишь тот рюкзак? В следующий раз я понесу оба».'],[O('plan','Договориться о следующей поездке','Вы обменялись планами.',flag('next.trip'))],D('trip.help','help'),D('trip.south','group')),
  V('quiet',['Лекси · Что из этой поездки ты хотел бы оставить себе?'],[O('place','Место, куда хочется вернуться','Решение осталось в дневнике.'),O('time','Время без расписания','Оставляешь следующий выходной свободным.')])
 ])
 trip('trip.home','Возвращение домой',rel,[D('trip.ab')],[
  V('home',['Адлер. На знакомой остановке поменяли расписание. Расходы поездки собраны в дневнике.'],[O('home','Подвести итоги в Адлере','Итоги сохранены.')],coast),
  V('road',['Можно вернуться в Адлер через транспорт или продолжить путь из текущего региона.'],[O('stay','Остаться здесь и закрыть дневник','Местоположение сохранено. Возврат не оплачен.')])
 ],'!')
 trip('trip.end','Новое начало',lex,[D('trip.home')],[
  V('love',['Марина · Я оставила для тебя страницу в альбоме. Хочу услышать всю историю лично.'],[reply('call','Договориться о звонке','marina','Марина · До связи.',{closeness:1}),O('later','Оставить время себе','Вы не назначаете дату.')],N(['flag','marina.space']),OR(D('test.bounds','love'),D('sea.date','date')),N(D('test.bounds','friend'))),
  V('work',['Сергей · Если соберёшь цифры по отелю, давай обсудим их после смены.'],[O('later','Сохранить контакт','Предложение осталось в переписке.',message('sergey','Напиши мне по поводу гостиницы.'))],D('trip.business','compare')),
  V('new',['Лекси · Можно вернуться домой, сменить работу или позвать кого-нибудь на прогулку. Что возьмёшь с собой в следующую историю?'],[O('friends','Время для друзей','Твои встречи остаются в телефоне.'),O('solo','Свободу решать самому','Карта открыта.')])
 ],'!')
 // 63.9. Only resolved text goes into history. Choices remain journal IDs.
 const pick639=(x,id)=>x.done[id]?.choice
 const arc=(chapter,prefix,previous)=>{
  return (key,title,who,lines,options,extra=[])=>{
   const id=prefix+'.'+key
   task(chapter,id,title,[who],[D(previous),...extra],options?[V('base',[lines].flat(),options)]:lines,'!')
   previous=id
  }
 }
 const list639=pairs=>Object.entries(pairs).map(([id,label])=>O(id,label,(s,x,event)=>outcome?.(s,x,event,id)||'Выбрано · '+label))
 const love=arc(7,'love','trip.end'),m='marina',L=(x,k)=>pick639(x,'love.'+k)
 const boundary=x=>x.flags['marina.space']?'space':x.history.findLast(h=>['test.bounds','sea.date','friends.us'].includes(h.id)&&['space','friend','love','date'].includes(h.choice))?.choice||pick639(x,'test.bounds')||pick639(x,'sea.date')||pick639(x,'friends.us')
 const together=x=>!x.live65?.separated&&['couple','home'].includes(L(x,'future')||L(x,'status'))
 const contact=x=>!!x.npc.marina.memory.length&&boundary(x)!=='space'&&!['space','solo','split'].includes(L(x,'future')||L(x,'status')||L(x,'signal'))
 const conflict639=x=>x.npc.marina.resentment>0||Object.values(x.promises).some(p=>p.who===m&&p.status==='broken')||x.flags.apart&&!x.flags.peace
 Object.assign(facts,{
  dateReady65:(s,x)=>!x.live65||x.live65.dates>0&&!x.live65.tension,
  contact:(s,x)=>contact(x),couple:(s,x)=>together(x),tension:(s,x)=>conflict639(x),
  interest:(s,x)=>contact(x)&&boundary(x)!=='friend'&&x.npc.marina.trust>=2&&x.npc.marina.sympathy>=1&&x.npc.marina.resentment<2,
  sharedNight:(s,x)=>!!s.life349?.homes.includes(place(s))||s.life349?.homeDay===s.day,
  activity639:(s,x,k)=>!!x.activities639?.[k]
 })
 const talk=F('contact'),pair=F('couple'),active639=k=>F('activity639',k)
 const memory639=(s,x)=>{
  const t=x.trip,party=t?.party?.map(p=>profiles[p]?.name).filter(Boolean).join(', ')
  return (t?.regions?.length>1?'В дневнике — '+t.regions.map(lifeName).join(' → ')+(party?'. Компания · '+party:'. Соло')+'.':'Лекси · Ты остался в городе. Что запомнилось на знакомых улицах?')+
   (pick639(x,'trip.help')==='help'?' Помнишь, как выручил с рюкзаком?':'')+(x.flags.apart?(x.flags.peace?' После спора снова собрались за столом.':' Спор так и остался без ответа.'):'')
 }
 love('album','После путешествия','lexi',memory639,[
  gate(reply('share','Показать Марине дневник',m,'Марина · Я узнала твой почерк даже на полях.',{closeness:1}),talk,K(m)),
  O('keep','Оставить записи себе','В альбоме остаётся место для новой главы.')])
 const distance=O('space','Мне нужна дистанция','Личные приглашения прекращаются.',flag('marina.space'))
 const friends639=reply('friend','Давай дружить',m,'Марина · Тогда никаких намёков. По рукам.',{respect:1})
 love('signal','Не просто друзья',m,[
  V('invite',['Марина · Я три раза стирала это сообщение. Мне хочется увидеть тебя вдвоём. Как ты на это смотришь?'],[
   reply('yes','Я тоже этого хочу',m,'Марина · Тогда выбери место.',{romance:1}),friends639,O('time','Дай мне время','Марина · Я подожду твоего ответа.'),distance],F('interest')),
  V('quiet',['Лекси · Вечер свободен. С кем хочешь его провести?'],[gate(friends639,talk,K(m)),O('solo','Сегодня один','Оставляешь вечер себе.')])
 ])
 love('meet','Особенная встреча','lexi',[
  V('date',['Марина · Я свободна до работы и после восьми. Давай там, где можно говорить без музыки.'],[
   reply('pier','Утром у воды · 0 RC',m,'Пока город спит, вы рисуете лодки.',{trust:1}),
   paidChoice(320,reply('tea','После восьми · чай в кафе за 320 RC',m,'Два стакана чая остывают за разговором.',{trust:1})),
   O('call','Вечером по телефону · 0 RC','Говорите до последнего автобуса.')],talk),
  V('solo',['В городе выключают витрины. В кармане карандаш и сложенный лист.'],list639({pier:'Зарисовать причал утром',call:'Вечером позвонить Артёму'}))
 ])
 const values={career:'Карьера',freedom:'Свобода',family:'Семья',road:'Путешествия',business:'Своё дело'}
 love('values','Откровенный разговор','lexi','Когда-то ты приехал сюда с одной сумкой. Ради чего сейчас согласишься снова всё поменять?',Object.entries(values).map(([id,label])=>O(id,label,
  ['family','road'].includes(id)?'В календаре остаётся место для близких и поездок.':'В расписании придётся защищать время для себя и близких.',...(['family','road'].includes(id)?[flag('values.compatible')]:[]))))
 love('status','Первые серьёзные отношения',m,[
  V('mutual',[(s,x)=>'Марина · Ты выбрал «'+values[L(x,'values')]+'». '+(x.flags['values.compatible']?'Я тоже хочу этого.':'Мне важно, чтобы и у меня осталось время на рисунки.')+(facts.dateReady65(s,x)?' Попробуем быть парой?':' Давай сначала встретимся. Назначь свидание в сообщениях и выдели свободный день.')],[
   gate(reply('couple','Да, и будем уважать планы друг друга',m,'Марина · Договорились. Мы вместе.',{romance:2,trust:1}),F('dateReady65')),friends639,distance],F('interest'),OR(D('love.signal','yes'),D('love.signal','time'))),
  V('open',['Лекси · Решать за другого не будем. Как обозначить ваши отношения?'],[gate(friends639,talk,K(m)),O('solo','Жить самостоятельно','Сохраняешь независимость.')])
 ])
 love('trust','Ревность и доверие',m,[
  V('repair',[(s,x)=>'Марина · '+(Object.values(x.promises).find(p=>p.who===m&&p.status==='broken')?.title||x.npc.marina.memory.at(-1)?.text||'Помнишь тот спор?')+' Я не хочу снова гадать, что произошло.'],[
   reply('explain','Объяснить и выслушать',m,'Марина · Теперь понимаю, почему так вышло.',{resentment:-1,trust:1}),O('pause','Взять паузу','Вопрос остался открытым.')],talk,F('tension')),
  V('calm',['Артём · На фото кроме нас случайные прохожие. Выкладывать?'],[reply('ask','Сначала спросим всех','artem','Артём убирает телефон.',{respect:1}),O('private','Оставим в личном архиве','Снимок остаётся у тебя.')])
 ])
 love('shift','Работа или личная жизнь','sergey','Сергей · Подменишь на стойке? Это как раз тот вечер, который ты оставил свободным.',[
  reply('work','Выбрать работу · выйти через меню смен','sergey','Подмена оплачивается только за пройденную смену.',{respect:1}),
  O('rest','Сохранить вечер','Сергей ищет другого сотрудника.',B('sergey',{respect:-1},'Ты отказался от подмены.')),
  gate(reply('move','Согласовать перенос',m,'Марина · Завтра. Только напиши заранее.'),talk),
  reply('split','Разделить дежурство с коллегой','sergey','Сергей · Я открою стойку сам. Проверь доступные смены.')])
 love('escape','Совместное путешествие','lexi',[
  V('two',['Марина · У меня выходной. Хоть на час уйдём из города? Дорогу и услуги выбирай в телефоне.'],list639({walk:'Пешком по берегу',mountain:'На автобусе в горы',spa:'Отель, ресторан и SPA',skip:'В другой раз'}),talk),
  V('one',['Лекси · Поедешь за город?'],list639({walk:'Пройтись',skip:'Остаться дома'}))
 ])
 love('circle','Знакомство с близкими','anna',[
  V('guest',[(s,x)=>x.outing639?'Совместный выходной · '+x.outing639.stops.map(r=>lifeName(r.region)).filter((v,i,a)=>a.indexOf(v)===i).join(' → ')+'. Расходы '+x.outing639.spent+' RC.':'Планы можно изменить до встречи.','Марина · Анна показывает старые плёнки нашей семьи. Составишь компанию?'],[reply('join','Помочь Анне собрать показ','anna','Анна · Когда понадобится зал, обращайся.',{trust:2}),O('no','В другой раз','Встречу отложили.')],talk,R(m,'trust',3)),
  V('own',[(s,x)=>x.outing639?'Прогулка и дорога · '+x.outing639.spent+' RC.':'Артём · С кем из своих давно не виделся?'],[reply('call','Позвонить Артёму','artem','Обсуждаете летний фотоархив.'),O('rest','Взять выходной','Телефон в беззвучном режиме.')])
 ])
 const night639=s=>'В этом районе жильё обходится в '+finance(s).night+' RC за ночь. Второго списания нет.'
 love('house','Совместная жизнь',m,[
  V('ask',['Марина · Попробуем жить вместе? Сначала выбери квартиру или оплати аренду.',night639],[
   gate(O('home','Жить вместе в текущем районе','Сохраняете общий адрес.'),F('sharedNight')),...list639({apart:'Жить раздельно',later:'Вернуться к вопросу позже',no:'Отказаться от переезда'})],pair),
  V('own',[night639],list639({apart:'Сохранить личное пространство',later:'Пока без постоянного адреса'}))
 ])
 const wallets={separate:'Раздельные финансы',bills:'Общие бытовые расходы',goal:'Копить на поездку',own:'Полная самостоятельность'}
 love('budget','Общие деньги','relex','Релекс · Чьи счета будем отслеживать? Учитываю только твои реальные платежи.',[
  ...list639({own:wallets.own,separate:wallets.separate}),...list639({bills:wallets.bills,goal:wallets.goal}).map(o=>gate(o,pair))])
 love('future','Наше будущее','lexi',[(s,x)=>'Твой приоритет — '+values[L(x,'values')]+'. '+wallets[L(x,'budget')]+'. Что оставим в планах?'],[
  gate(O('home','Продолжить жить вместе','Общий адрес сохранён.'),pair,D('love.house','home')),
  gate(O('couple','Серьёзные отношения без переезда','Решение о семье впереди.'),pair),
  gate(O('split','Расстаться','Счета и планы снова личные.',flag('marina.space')),pair),
  gate(friends639,talk),distance,O('solo','Независимая жизнь','Личные цели в приоритете.')])
 for(const [key,title,who,line,label,result,metric,condition,cost] of [
  ['morning','Утреннее сообщение',m,'На фото две чашки и солнце на стене.','Отправить вид из окна','В ответ приходит рисунок окна.','sympathy'],
  ['breakfast','Совместный завтрак',m,'Последний тост. Делим?','Разломить пополам','За завтраком появляется традиция делить последний кусок.','closeness',active639('restaurant')],
  ['sea','Прогулка у моря',m,'На берег вынесло стекло.','Собрать осколки','Марина помогает очистить пляж.','respect',active639('coast')],
  ['film','Вечер кино','anna','Плёнка порвалась перед финалом.','Придумать свой финал','Анна записывает твою версию на коробке.','sympathy'],
  ['gift','Подарок без повода',m,'В киоске остался блокнот с маяком.','Купить блокнот · 180 RC','Первая страница отведена под твой портрет.','closeness',null,180],
  ['hill','Поездка в горы','denis','Облака закрыли вершину.','Снять отражение в луже','Денис добавляет точку в фотомаршрут.','respect',active639('mountain')],
  ['spa','Совместное посещение SPA',m,'Здесь просят убрать телефоны.','Оставить в шкафчике','Час тишины оказался лучшим подарком.','trust',active639('spa')],
  ['dinner','Ужин после работы',m,'После смены сил только на суп.','Приготовить вместе','Обмениваетесь домашними рецептами.','closeness',active639('shift')],
  ['help','Помощь в сложной ситуации',m,'До сдачи макета час, подписи перепутаны.','Сверить даты','Номер успевает в печать.','trust'],
  ['advice','Артём об отношениях','artem','Ты спрашивал, чего она сама хочет?','Сначала выслушаю','Артём делится своей историей.','trust'],
  ['plans','Денис о будущем','denis','Если завтра переезжать, что заберёшь?','Дорожный дневник','Денис просит сохранить и его карту.','sympathy'],
  ['photo','Совместная фотография','artem','Таймер на десять секунд!','Успеть в кадр','В архиве появляется групповой портрет.','closeness'],
  ['rain','Неудачное свидание',m,'Ливень. Укрытие только у остановки.','Отдать сухую куртку','До дома добираетесь порознь.','respect',pair],
  ['move','Перенос встречи',m,'Подтвердишь новое время?','Написать сейчас','Марина меняет запись в календаре.','trust',D('love.shift','move')],
  ['mend','Восстановление доверия',m,'Почему в прошлый раз ты замолчал?','Признать ошибку','Марина принимает извинение.','resentment',F('tension')],
  ['privacy','Личные границы',m,'Можно публиковать переписку?','Только с согласия обоих','Чат останется личным.','respect'],
  ['room','Обсуждение совместного жилья',m,'Я работаю допоздна. Тебе нужен покой?','Выделить тихую зону','Стол с лампой переезжает к окну.','closeness',[D('love.house','home'),pair]],
  ['saving','Совместная финансовая цель',m,'Сколько отложим до поездки?','Ориентир · семь ночей','Цель привязана к тарифу жилья.','respect',[D('love.budget','goal'),pair]],
  ['date','Особенная дата',m,'Помнишь день нашего разговора?','Подписать страницу альбома','Теперь у вашей истории есть дата.','romance',pair],
  ['surprise','Неожиданный вечер','artem','У меня проектор и белая стена.','Позвать друзей','Двор превращается в летний кинотеатр.','trust',D('love.circle')]
 ]){
  const o=reply('yes',label,who,result,{[metric]:metric==='resentment'?-1:1})
  task(7,'extra7.'+key,title,[who],[D('love.album'),...(who===m?[talk,K(m)]:[]),...(Array.isArray(condition?.[0])?condition:condition?[condition]:[])],single(profiles[who].name+' · '+line,[
   cost?paidChoice(cost,o):o,O('pass','Отказаться','Планы не меняются.')]),'@')
 }
 const self8=arc(8,'self','love.future')
 const data639=k=>(s,x)=>audit(s,x)[k]
 const family639=(s,x)=>({home:'Общий дом · '+lifeName(x.address639||place(s)),couple:'В паре',split:'После расставания',friend:'Дружба',space:'Дистанция',solo:'Самостоятельная жизнь'}[L(x,'future')]||'Личный бюджет')+
  (together(x)?'. '+wallets[L(x,'budget')]+(x.goal639?' · цель '+x.goal639+' RC':''):'')+'. На общий адрес потрачено '+(x.household639||0)+' RC.'
 const profile639=[...['cash','debt','inventory','career'].map(data639),family639,(s,x)=>{
  const f=finance(s),reserve=f.required+(pick639(x,'self.reserve')==='double'?7*f.night:0)
  return 'Резерв '+reserve+' RC · '+(s.cash>=reserve?'свободно сверх цели '+(s.cash-reserve):'не хватает '+(reserve-s.cash))+' RC.'+(together(x)&&x.goal639&&pick639(x,'self.bills')!=='private'?' На поездку после резерва доступно '+Math.min(x.goal639,Math.max(0,s.cash-reserve))+' RC.':'')
 }]
 const intent639={home:'Жильё',auto:'Автомобиль',business:'Своё дело',save:'Копить',divide:'Разделить между целями'}
 const goalText=(s,x)=>'План · '+(intent639[pick639(x,'extra8.review')]||intent639[pick639(x,'self.plan')]||'решу позже')+'. До подтверждения деньги в кошельке.'
 const review639=(id,title,who,lines,pairs,terms=[])=>self8(id,title,who,lines,list639(pairs),terms)
 const own639=F('owns639')
 Object.assign(facts,{
  owns639:s=>!!s.life349?.homes.includes(place(s)),
  auto639:s=>!!s.life349?.car,worn639:s=>s.life349?.car?.condition<90,
  repaired639:s=>s.life349?.repairs?.[place(s)]?.end<=s.day,
  furnished639:s=>!!s.life349?.repairs?.[place(s)]?.furnished,
  independent639:s=>finance(s).funded&&s.cash>=finance(s).required*10
 })
 review639('audit','Моя жизнь — мои решения','lexi',profile639,{check:'Начать с обязательств',income:'Проверить источники дохода'})
 review639('priority','Личный бюджет','relex',[data639('reserve'),'Что защищаем первым, если денег впритык?'],{urgent:'Срочные расходы',debt:'Выплаты по долгам',save:'Накопления',later:'Вернусь к цели позже'})
 review639('home','Собственное жильё','lexi',data639('housing'),{hotel:'Гостиница',rent:'Посуточная аренда',buy:'Квартира',units:'Апартаменты в реестре',later:'Отложить покупку'})
 review639('search','Поиск подходящего объекта','relex',[data639('housing'),data639('units')],{local:'Сравнить с местным жильём',register:'Проверить лоты в реестре'})
 self8('deal','Покупка или аренда','lexi',[
  V('owner',[data639('inventory')],list639({keep:'Оставить жильё за собой'}),own639),
  V('night',['Размещение на сегодня оплачено.',data639('cash')],list639({stay:'Остаться на ночь'}),F('night639')),
  V('wait',[data639('housing'),'Сделку можно провести через меню жилья или реестр.'],list639({later:'Обойтись без сделки',work:'Сначала заработать'}))
 ])
 review639('repair','Ремонт и обустройство','max',[data639('work'),'Максим · Прежде чем снимать старые обои, проверь, что квартира твоя.'],{quote:'Сохранить смету',later:'Не начинать новых работ'})
 review639('auto','Автомобиль','max',[data639('costs'),'Максим · Машина изнашивается в поездках. Достаточно ли часто ты ездишь?'],{bus:'Оставить автобус',compact:'Присмотреть городской',suv:'Оценить внедорожник'})
 review639('expense','Первый крупный расход','relex',[data639('inventory'),data639('work'),data639('housing'),'Подтверждай только нужные расходы в меню объекта.'],{night:'Заложить ночлег',service:'Запланировать обслуживание',no:'Отложить траты'})
 review639('bank','Банк и накопления','relex',[data639('cash'),data639('debt'),'Переводы подтверждаются в банке. Вклад на срок связывает свободные деньги.'],{cash:'Свободные деньги',deposit:'Рассмотреть вклад',save:'Копить в кошельке',pay:'В приоритете погашение'})
 review639('credit','Кредит','relex',[data639('credit'),'Это пример частичного финансирования. Предложение банка проверяется заново при выдаче.'],{no:'Отказаться от кредита',bank:'Проверить условия в банке'})
 self8('bills','Совместные расходы','lexi',[
  V('pair',[family639,'Марина · Я хочу знать, сколько у нас уходит на ночлег. Покажешь расходы?'],[
   reply('show','Показать расходы по адресу',m,'Марина · Теперь можно планировать следующую поездку.'),O('private','Оставить счета раздельными','Личный счёт остаётся закрытым.')],pair),
  V('alone',[family639,data639('reserve')],list639({personal:'Вести личный бюджет',help:'Предусмотреть помощь близким'}))
 ])
 self8('career','Карьера и стабильность','sergey',[
  V('capital',[data639('inventory'),'Сергей · Сравни доход от капитала с ценой своего рабочего дня.',data639('career')],list639({manage:'Управлять',free:'Свободный график'}),OR(F('independent639'),F('enterprise639'))),
  V('shift',[data639('career'),'Сергей · После третьей и восьмой смены ставка растёт.'],list639({study:'Пойти учиться',job:'Закрепиться в профессии'}))
 ])
 review639('reserve','Финансовая подушка','relex',data639('reserve'),{week:'Ориентир на неделю',double:'Две недели',recover:'Восстановить доход через смены'})
 review639('plan','Большой выбор','lexi','Какое направление оставить в дневнике? Средства пока свободны.',intent639)
 self8('end','Самостоятельная жизнь','lexi',[...profile639,goalText],[O('go','Обсудить возможности с друзьями','Личный отчёт сохранён в истории.')])
 facts.night639=s=>s.life349?.homeDay===s.day||s.journey330?.lastStay?.day===s.day
 facts.enterprise639=s=>Object.keys(s.econ229?.contracts||{}).length>0
 const extra639=(ch,rows)=>{
  for(const [key,title,who,detail,line,choices,terms=[]] of rows){
   const lines=[...(typeof detail==='string'?[data639(detail)]:[detail].flat().filter(Boolean)),profiles[who].name+' · '+line]
   task(ch,'extra'+ch+'.'+key,title,[who],[D(ch===8?'self.audit':'big.offer'),...terms,...(ch===9&&!['victor','denis','rivals'].includes(key)?[D('big.market')]:[])],[V('base',lines,Array.isArray(choices)?choices:list639(choices))])
  }
 }
 extra639(8,[
  ['view','Просмотр квартиры','lexi','housing','Посчитай стоимость недели до решения.',{view:'Сохранить район',next:'Сменить район на карте'}],
  ['units','Сравнение апартаментов','relex','units','Большая площадь ещё не означает меньшую цену за метр.',{price:'Сравнивать по цене',area:'Важнее площадь'}],
  ['rent','Переговоры об аренде','sergey','housing','Ставка фиксирована. На сколько ночей рассчитываешь?',{one:'Только на ночь',week:'План на неделю без предоплаты'}],
  ['cheap','Поиск доступного жилья','lexi','reserve','Сопоставь тариф с расходами на дорогу.',{stay:'Остаться',map:'Сравнить регионы'}],
  ['quote','Расчёт стоимости ремонта','max','work','В смете учти ещё 2000 RC за кровать.',{base:'Только отделка',all:'С мебелью'}],
  ['material','Выбор материалов','max','work','У панелей больше срок работ и лучше отдых.',{paint:'Предпочесть краску',panel:'Предпочесть панели'},[own639]],
  ['bed','Приобретение мебели','max','work','Проверь, как спится на новой кровати.',{ok:'Принять доставку'},[F('furnished639')]],
  ['finish','Обустройство жилья','lexi','work','Свет от окна падает прямо на подушку.',{east:'Оставить утреннее солнце',dark:'Задвинуть шторы'},[F('repaired639')]],
  ['move','Переезд','artem','housing','Что разгружаем первым?',{case:'Чемоданы',art:'Картины'},[own639,active639('sleep')]],
  ['party','Новоселье','artem','inventory','Кого позовём на чай?',[reply('art','Артёма','artem','Артём приносит фото дома.'),reply('den','Дениса','denis','Денис рисует схему проезда.')],[own639]],
  ['car','Просмотр автомобиля','max','costs','На что смотришь первым?',{price:'Цена машины',km:'Цена километра'}],
  ['route','Сравнение расходов на транспорт','max','route','На том же пути сравни такси и автобус.',{bus:'Автобус',taxi:'Такси'}],
  ['service','Обслуживание автомобиля','max','inventory','После ТО проверь пробег.',{ok:'Принять машину'},[active639('serviceCar')]],
  ['failure','Неожиданная неисправность','max','inventory','Износ уже позволяет пройти ТО. Дальше состояние снизится.',{stop:'Не ездить до сервиса',bus:'Пересесть на автобус'},[F('worn639')]],
  ['ride','Поездка с Максимом','max','route','Какую часть дороги запомнил?',[reply('fuel','Расход на подъёме','max','Максим сверяет данные одометра.')],[active639('car')]],
  ['deposit','Открытие вклада','relex','cash','Досрочное снятие лишает процентов.',{hold:'Дождаться срока',free:'Оставить второй резерв наличными'},[active639('deposit')]],
  ['load','Анализ кредитной нагрузки','relex','debt','Хватит ли денег на очередной платёж?',{first:'Сначала платёж',stop:'Без новых кредитов'}],
  ['pay','Досрочное погашение долга','relex','debt','Платёж зафиксирован банком.',{ok:'Сверить остаток'},[active639('pay')]],
  ['no','Отказ от ненужной покупки','lexi','cash','В витрине ещё одна куртка. Что со старой?',{keep:'Оставить старую',wait:'Отложить решение'}],
  ['income','Дополнительный заработок','sergey','cash','Куда направишь заработанное?',{food:'На питание',rent:'На ночлег'},[active639('shift')]],
  ['study','Повышение квалификации','sergey','career','Применишь новые знания на смене?',{try:'Попробовать новую роль',same:'Продолжить практику'},[active639('study')]],
  ['family','Планирование семейных расходов','lexi',family639,'С чего начать список обязательного?',{food:'Питание',rent:'Ночлег'}],
  ['help','Помощь близкому','denis','debt','Поможешь перевезти вещи?',[reply('time','Помочь погрузить','denis','Денис благодарит за помощь.'),O('no','В этот раз не могу','Денис вызвал грузчиков.')]],
  ['review','Пересмотр финансовых целей','lexi',goalText,'Какую цель поставить первой?',intent639,[D('self.plan')]],
  ['firm','Первый шаг к своему делу','sergey','inventory','Что хочешь увидеть в отчёте владельца?',{cost:'Постоянные расходы',sales:'Продажи'},[D('self.career')]]
 ])
 const big=arc(9,'big','self.end'),P=k=>(s,x)=>project(s,x)[k]
 const H=(s,x)=>x.done['big.market']?.choice||'ritsa'
 const rep639=x=>['denis','sergey','artem','anna'].reduce((n,k)=>n+x.npc[k].respect+x.npc[k].trust-x.npc[k].resentment,0)
 const route639={manager:'Управление по найму',hotel:'Гостиница',units:'Недвижимость',build:'Строительство',invest:'Инвестиции',self:'Самостоятельная работа',career:'Обычная карьера'}
 const deal639=F('deal639')
 Object.assign(facts,{
  deal639:(s,x)=>!!s.econ229?.contracts[H(s,x)],
  offer639:(s,x)=>finance(s).funded&&(finance(s).qualified||rep639(x)>=4),
  sold639:(s,x)=>!!x.period639?.client,
  closed639:(s,x)=>!!x.period639?.client&&x.period639.closed>=x.period639.client,
  service639:(s,x,key)=>!!x.operations639?.[key]
 })
 const business9=(id,title,who,lines,pairs,when)=>big(id,title,who,lines,list639(pairs),when)
 const offerOpts=[reply('meet','Выслушать Дениса','denis','Денис присылает сводку по трём регионам.',{respect:1}),O('study','Начать с учебного расчёта','Доступны те же цифры без обязательств.')]
 big('offer','Неожиданная возможность','denis',[
  V('invite',[goalText,'Денис · Ты уже умеешь считать свои деньги. Посмотришь со мной отчёт отеля? Виктор ищет человека, который заметит подвох.'],offerOpts,F('offer639')),
  V('practice',[goalText,'Денис · У Виктора зимой пустует часть номеров. Поможешь понять почему? Входить деньгами не нужно.'],offerOpts)
 ])
 business9('talk','Разговор с предпринимателем','denis',['Виктор · В январе мне показали полную стойку и попросили денег на второй корпус. Я попросил цифры за весь месяц.',P('operating')],{demand:'Проверить спрос',cost:'Проверить расходы'})
 business9('market','Изучение рынка','relex',P('compare'),{ritsa:'Рица · Адлер',imperial:'Горы · Империал',don:'Гагра · Тихий Дон'})
 business9('direction','Выбор направления','lexi',[P('stats'),goalText],route639)
 big('meeting','Первая деловая встреча','denis',[(s,x)=>'Виктор · '+(rep639(x)>=4?'За тебя поручились знакомые.':'Давай начнём с проверки цифр.')+' На каких условиях готов обсуждать объект?',P('options')],[
  reply('books','Запросить отчёт о затратах','denis','Денис отмечает твою осторожность.',{respect:1}),O('tour','Сначала осмотр','Виктор открывает карточку здания.')])
 business9('inspect','Осмотр объекта','artem',[P('stats'),P('land'),'Артём · На карте видно соседние отели. Проверь номерной фонд перед расчётом.'],{rooms:'Сверить номера',site:'Изучить участок'})
 business9('model','Расчёт проекта','relex',[P('options'),P('forecast')],{low:'Оставить запас на спад',base:'Принять базовый ориентир'})
 business9('negotiate','Переговоры','denis',[P('deal'),P('options'),'Виктор · В тендере сравнивают сервис, продажи и экономику. Договор подтверждается отдельно.'],{owner:'Обсудить покупку',lease:'Аренда',manager:'Управление',later:'Попросить время'})
 const reportPromise='venture.report'
 big('partner','Партнёрство','denis','Денис · Я соберу сезонную сводку, ты пришлёшь мне расчёт расходов сегодня. Взносы и доли — ноль. Доход и риск сделки твои. Если сорвёшь срок, в следующий раз работаем отдельно.',[
  O('yes','Согласиться и отправить расчёт сегодня','Отправь расчёт через «Партнёрская сверка».',message('denis','Сравни январь, июль и октябрь в сезонной сводке.'),['promise',reportPromise,{who:'denis',days:0,title:'Передать расчёт Денису',kept:[B('denis',{trust:2},'Получил расчёт вовремя.')],broken:[B('denis',{trust:-2},'Отчёт так и не пришёл.')]}]),
  O('other','Обменяться материалами без срока','Договорились о консультации без финансовых обязательств.'),O('no','Отказаться от партнёрства','У каждого свой проект.')])
 business9('fund','Финансирование','relex',[data639('cash'),data639('credit'),P('options')],{own:'Собственные средства',loan:'Проверить банк',save:'Копить',career:'Зарабатывать на сменах'})
 big('deal','Первая сделка','denis',[
  V('signed',[P('deal')],list639({run:'Перейти к действующему договору'}),deal639),
  V('open',[P('deal'),'Денис · Можно поработать на стойке и узнать, что спрашивают гости до оплаты.'],list639({career:'Выйти на практику',later:'Отложить договор и взять поручение'}))
 ])
 business9('team','Команда','anna',[P('team'),(s,x)=>pick639(x,'love.circle')==='join'?'Анна · Помнишь наш кинопоказ? Вот и сейчас надо распределить очередь у входа.':'Анна · Куда отправишь новичка в час пик?'],{desk:'В пару к администратору',rooms:'На подготовку номера'})
 business9('open','Начало работы','sergey',[P('deal'),'Сергей · Перед заездом номер ещё убирают. Что проверишь в первую очередь? После решения начинаем считать результаты.'],{clean:'Готовность номера',booking:'Данные брони'})
 big('client','Первый клиент','sergey',[
  V('receipt',[(s,x)=>'Операция подтверждена за день '+x.period639.client+'. Оплата за смены и поручения за период '+x.period639.wages+' RC. Продажи по объекту отражаются при закрытии.'],list639({check:'Сверить с журналом'}),F('sold639'))
 ])
 business9('results','Первые результаты','relex',[P('result'),data639('debt')],{check:'Разобрать результат'},[F('closed639')])
 business9('risk','Неожиданные трудности','anna',[P('risk'),P('stats'),P('operating')],{service:'Проверить качество',cost:'Сопоставить затраты'})
 big('fix','Управленческое решение','sergey',[P('risk'),P('policy'),'Сергей · Изменения тарифа и штата подтверждай в карточке. Для практики можно пройти обучение.'],[
  gate(O('price','Проверить выставленный тариф','Изменения учтены в управлении отелем.'),F('service639','price')),
  gate(O('team','Сверить изменения команды','Проверь новый фонд оплаты труда.'),F('service639','hr249')),
  gate(O('learn','Закрепить обучение','Ставка пересчитана по квалификации.'),F('service639','study')),
  reply('audit','Проверить расчёт и сохранить текущие условия','sergey','Сергей · Не будем менять цены вслепую.',{respect:1})])
 big('personal','Бизнес и личная жизнь','lexi',[family639,(s,x)=>'Открытых обещаний · '+Object.values(x.promises).filter(p=>p.status==='open').length+'. Непрочитанных сообщений · '+x.messages.filter(v=>!v.read).length+'. Отложенных ответов · '+x.pending.length+'.'],[
  gate(reply('move','Согласовать перенос с Мариной',m,'Марина · Спасибо, что заранее.'),pair),
  gate(O('delegate','Обсудить передачу дел','Назначение подтверждается в штабе.'),deal639),
  O('rest','Сохранить вечер свободным','Вечер остаётся за тобой.')])
 business9('invest','Новые инвестиции','denis',[P('land'),data639('reserve'),P('capital')],{buy:'Другой объект',improve:'Улучшения',land:'Земля',build:'Строительство',deposit:'Вклад',debt:'Погашение долга',hold:'Сохранить деньги'})
 business9('end','Большие амбиции','lexi',[...profile639,P('deal'),P('result'),P('risk'),P('capital'),(s,x)=>'Выбранное направление · '+route639[pick639(x,'big.direction')]+'. Доверие и уважение деловых знакомых с учётом обид · '+rep639(x)+'.'],{business:'Развивать дело',manager:'Управлять',invest:'Инвестировать',career:'Работать по найму',free:'Сохранить независимость'})
 const op639=k=>F('service639',k)
 extra639(9,[
  ['victor','Встреча с Виктором','denis',P('options'),'Виктор ждёт вопроса. О чём спросишь?',{entry:'Цена входа',term:'Срок договора'}],
  ['denis','Проект Дениса','denis',goalText,'Кто будет вести расчёт?',[reply('me','Я сверю счета','denis','Денис отдаёт ведомость.'),O('pass','Каждый сам','Сравнение откладывается.')]],
  ['visit','Осмотр гостиницы','artem',P('stats'),'С какой точки начать съёмку?',{entrance:'Главный вход',room:'Номер'}],
  ['rivals','Анализ конкурентов','lexi',P('compare'),'Что станет ориентиром?',{free:'Доступность',rate:'Цена ночи'}],
  ['season','Сезонный спрос','denis',P('season'), 'Это прогноз загрузки. Какой месяц проверить лично?',{winter:'Январь',summer:'Июль',fall:'Октябрь'}],
  ['ratio','Расчёт загрузки','relex',P('stats'),'На что делить занятые номера?',[
   O('capacity','На доступные','Да. Закрытые номера не продаются.'),O('all','На весь фонд','Так можно занизить загрузку. Проверь доступный фонд.')]],
  ['rate','Сравнение тарифов','sergey',P('compare'),'На праздники один свободный номер может изменить картину.',{day:'Сравнить день',season:'Сравнивать сезон'}],
  ['cost','Операционные расходы','relex',P('operating'),'Что проверишь по счетам?',{laundry:'Прачечная',food:'Кухня',agent:'Комиссия'}],
  ['estate','Оценка недвижимости','lexi','units','Что сравним с отелем?',{lot:'Один лот',two:'Два соседних'}],
  ['owner','Переговоры с собственником','denis',P('options'),'Виктор просит выбрать предмет торга.',{lease:'Срок аренды',service:'Условия сервиса'}],
  ['choice','Покупка или аренда','relex',P('forecast'),'Какую нагрузку готов нести?',{owner:'Вложить капитал',lease:'Платить аренду',no:'Остановиться'}],
  ['fund','Поиск финансирования','lexi','cash','Деньги на текущие расходы останутся?',{hold:'Отделить резерв',save:'Копить дальше'}],
  ['pay','Кредитный платёж','relex','credit','Что заложить сверх первого платежа?',{fee:'Комиссию',none:'Обойтись без займа'}],
  ['draft','Подготовка договора','denis',P('deal'),'Какой пункт перепроверить до подписи?',{term:'Срок',exit:'Выход из договора'}],
  ['liability','Финансовые обязательства','relex','debt','Кому нужен отдельный график?',{bank:'Банку',friend:'Близким'}],
  ['hire','Поиск сотрудников','sergey',P('team'),'Где проверить нехватку рук?',{desk:'Стойка',rooms:'Этажи'}],
  ['candidate','Собеседование','anna',P('team'),'Кандидат спрашивает, что делать при двойной брони.',[reply('check','Сверить даты и предложить замену','anna','Анна добавляет вопрос в памятку.',{respect:1}),O('skip','Передать старшему','Собеседование продолжает старший смены.')]],
  ['manager','Назначение управляющего','sergey',[P('deal'),P('team')],'Назначение проведено. Что запросить?',{daily:'Итоги дня',staff:'Данные о сменах'},[op639('manager')]],
  ['guest','Жалоба гостя','anna',P('stats'),'Гость говорит, что фотография не совпала с видом из окна. Как ответишь на тренировке?',[reply('listen','Проверю категорию и фото','anna','Анна · Сначала сверим, что обещали.',{respect:1}),O('ignore','Попрошу написать позже','Гость всё ещё ждёт ответа.',B('anna',{respect:-1},'Ты отложил жалобу.'))]],
  ['ads','Маркетинг','denis',[P('operating'),P('policy')],'Как оценивать продажи через партнёров?',{net:'За вычетом комиссий',gross:'Отдельно показать оборот'}],
  ['service','Качество сервиса','sergey','career','Что передать новичкам после практики?',{check:'Проверку брони',guest:'Работу с гостями'},[active639('shift')]],
  ['food','Проверка ресторана','anna',P('operating'),'Включённый завтрак уже учтён. С чем сверить списания?',{journal:'Журнал заказов',stock:'Остатки кухни'}],
  ['spa','Проверка SPA','anna',P('team'),'Если нет штатного специалиста, нельзя обещать сеанс. Что проверишь?',{staff:'Смены',book:'Бронь услуги'}],
  ['linen','Оптимизация прачечной','relex',P('operating'),'Как выявить лишний расход?',{night:'Считать на проданную ночь',weight:'Сверять объём партий'}],
  ['land','Изучение участка','denis',P('land'),'Зафиксируем главное условие.',{price:'Цена земли',capacity:'Вместимость'}],
  ['build','Расчёт строительства','relex',P('land'),'Какую смету запросить?',{small:'Гостевой дом',hotel:'Гостиница'}],
  ['partner','Партнёрская сверка','denis',[P('season'),P('operating')],'Сверишь ведомость с моей сводкой?',[O('send','Передать расчёт','Денис подтвердил получение.', ['keep',reportPromise],message('denis','Суммы сверил, спасибо.'))],[['promise',reportPromise,'open']]],
  ['report','Финансовый отчёт','relex',P('result'),'Что вынести на первую строку?',{net:'Результат договора',money:'Денежный поток'},[D('big.results')]],
  ['reserve','Резерв предприятия','relex',P('operating'),'Зафиксируй цель без перевода средств.',{month:'Месяц расходов',quarter:'Квартал'},[deal639]],
  ['strategy','Стратегия развития','lexi',P('risk'),'Что сохранить на следующий сезон?',{quality:'Качество',capital:'Капитал',scale:'Масштаб'},[D('big.risk')]]
 ])
 // 64.0 · read native contracts and accounts. Only the operation journal changes money.
 const book640=s=>econ229State(s).contracts
 const keys640=s=>Object.keys(book640(s))
 const mode640={owner:'собственность',lease:'аренда',manager:'управление',units:'номера'}
 const active640=s=>keys640(s).filter(k=>{
  const c=book640(s)[k]
  return c.mode!=='units'&&(!c.term||s.day<c.start+c.term)
 })
 const risk640=(s,x)=>{
  const b=bank279Summary(s)
  if(b.arrears||b.operatingDebt||b.workout)return 'due'
  if(active640(s).length)return 'hotel'
  if(b.deposits||b.fund||keys640(s).length||Object.keys(s.build289?.projects||{}).length)return 'invest'
  if(s.cash<finance(s).required)return 'short'
  if(s.career.role&&s.career.shifts&&s.career.day>=s.day-7)return 'staff'
  return 'quiet'
 }
 function snap640(s,x){
  const b=bank279Summary(s),life=life349State(s),days=s.balance419?.days||[]
  const last=days.at(-1),rows=(s.econ229?.books549||[]).findLast(d=>d.day===last?.day)?.rows||[]
  const sum=k=>rows.reduce((n,r)=>n+r[k],0)
  return {day:s.day,cash:s.cash,bank:b.debt,arrears:b.arrears,owing:b.operatingDebt,deposit:b.deposits,fund:b.fund,
   personal:x.loan&&!x.loan.repaid?x.loan.amount:0,property:b.property,contracts:keys640(s).map(id=>[id,book640(s)[id].mode]),
   homes:[...life.homes],car:life.car?.id||null,sites:Object.keys(s.build289?.projects||{}),shifts:s.career.shifts,
   trust:x.npc.marina.trust,standing:rep639(x),income:last?.wages||0,turnover:sum('gross'),cost:sum('opex'),result:sum('amount'),
   services:sum('revenue')-sum('cogs')-sum('waste'),closed:last?.day||0,interest:b.interestPaid}
 }
 // Contractual cash schedule under timely payment. Native rounding and payment order,
 // without pretending there will be shifts, new bookings or a sale of the fund.
 function forecast640(s){
  const b=bank279State(s),loans=(b?.loans||[]).map(l=>({...l})),night=finance(s).night
  let paid=0,mature=0,low=0
  const lines=[]
  for(let i=1;i<=90;i++){
   const day=s.day+i-1
   for(const l of loans){
    if(!bank279Debt(l))continue
    l.interest+=Math.ceil(l.principal*l.rate/36500)
    if(day>=l.nextDue){
     l.duePrincipal=Math.min(l.principal,l.duePrincipal+(day+1>=l.end?l.principal:l.principalPay))
     l.dueInterest=l.interest;l.nextDue+=30
    }
    paid+=bank279Arrears(l)
    l.principal-=l.duePrincipal;l.interest-=l.dueInterest;l.duePrincipal=l.dueInterest=0
   }
   for(const d of b?.deposits||[])if(day+1===d.end)mature+=d.amount+Math.floor(d.amount*d.rate*(d.end-d.start)/36500)
   const left=s.cash+mature-paid-econ229State(s).debt-i*night
   low=Math.min(low,left)
   if([7,30,90].includes(i))lines.push({days:i,paid,mature,stay:i*night,left,gap:-low})
  }
  return lines
 }
 const cash640=(s,x)=>{
  const p=snap640(s,x)
  return 'Кошелёк '+p.cash+' RC. Вклады '+p.deposit+', фонд по текущей цене '+p.fund+'. Банку '+p.bank+' (включая просрочку '+p.arrears+'), операционный долг '+p.owing+'. Друзья должны тебе '+p.personal+' RC.'
 }
 const result640=(s,x)=>{
  const p=snap640(s,x)
  if(!p.closed)return 'Первый отчёт появится после закрытия суток.'
  const staff=s.econ229?.last?.filter(r=>['owner','lease'].includes(r.mode))||[]
  const payroll=staff.reduce((n,r)=>{
   if(Number.isFinite(r.staff))return n+r.staff
   const plan=econ229Forecast(r.id,book640(s)[r.id]?.scenario||'base',r.month||econ229Calendar(p.closed).month)
   return n+Math.round(plan.staff/plan.days)
  },0)
  return 'Закрытый день '+p.closed+' · личный заработок '+p.income+' RC. Свои и арендованные отели · оборот '+p.turnover+', эксплуатация '+p.cost+'. ФОТ внутри расходов '+(staff.length?'≈ '+payroll:'0')+'. По всем договорам результат '+p.result+', отдельно маржа услуг '+p.services+' RC.'
 }
 const flow640=s=>forecast640(s).map(q=>q.days+' дн. · банку '+q.paid+', возврат вкладов '+q.mature+', жильё '+q.stay+', остаток '+q.left+', пик нехватки '+q.gap+' RC.').join(' ')
 const scope640='Стресс-сценарий без новых доходов. По одной ночи в текущем районе за сутки, платежи по графику, операционный долг сразу. Будущий оборот и расходы бизнеса, еда и поездки не включены.'
 const receipts=(x,ch)=>x['stage'+ch]?.proof||{}
 const mark=(ch,key)=>['fact','receipt640',ch,key]
 facts.receipt640=(s,x,ch,key)=>key.split('|').some(k=>receipts(x,ch)[k])
 facts.risk640=(s,x,k)=>risk640(s,x)===k
 facts.eligible640=(s,x,k)=>({
  hotel:active640(s).length>0,team:rep639(x)>=3&&x.npc.denis.trust>=0&&x.promises['venture.report']?.status!=='broken',
  friend:x.npc.artem.trust>=0&&!x.npc.artem.resentment&&!Object.values(x.promises).some(p=>p.who==='artem'&&p.status==='broken'),
  ready:finance(s).funded,leader:s.career.shifts>=3||!!active640(s).length,low:(s.personal399?.energy??100)<45
 })[k]
 const eligible=k=>F('eligible640',k)
 const rec640=(ch,k)=>(s,x)=>{
  const r=receipts(x,ch)[k]
  return r?'День '+r.day+' · '+r.text+' · '+(r.delta>0?'+':'')+r.delta+' RC.':''
 }
 function record640(s,x,e,before,shift,delta,emit){
  if(e.kind==='choose636'){
   const ch={'dark.news':10,'again.morning':11,'scale.route':12}[e.id]
   if(ch)x['stage'+ch]={open:snap640(s,x),proof:{},earned:0}
   const end={'dark.end':10,'again.end':11,'scale.end':12}[e.id]
   if(end)x['stage'+end].close=snap640(s,x)
   if(e.id==='dark.decision'){x.stage10.plan={cash:s.cash,day:s.day};for(const key of ['managed','policy','staff','repair','sign'])delete x.stage10.proof[key]}
   if(e.id==='dark.home'&&e.choice==='yes')x.stage10.evening=s.day
   if(e.id==='dark.end')x.stage10.ending=x.done[e.id].variant
   if(e.id==='again.terms')for(const key of ['managed','policy','staff','repair','sign'])delete x.stage11.proof[key]
   if(e.id==='again.end')x.stage11.method=x.done['again.improve'].choice
   if(e.id==='scale.end')x.outlook640={crisis:x.stage10.ending,recovery:x.stage11.method,goal:e.choice,
    strategy:x.done['scale.route'].choice,family:x.done['again.home'].choice,priority:x.done['scale.price'].choice,
    finances:x.stage12.close,open:Object.keys(x.promises).filter(k=>x.promises[k].status==='open'),loan:x.stage12.close.personal}
   return
  }
  const ch=x.stage12?12:x.stage11?11:10,t=x['stage'+ch]
  if(!t||t.close)return
  const type=e.t,k=e.kind,id=e.id,row=s.log.at(-1)
  const put=(...keys)=>{for(const key of keys)t.proof[key]={day:before.day,text:row?.desc||k||type,delta,...(id?{id}:{})}}
  const paid=shift||delta>0&&(type==='journey339'&&k==='mission'||type==='world359'&&k==='daily')
  if(paid){
   put(shift?'shift':'gig','paid')
   t.earned+=delta
   if(place(s)==='mountain')put('mountain')
   if(ch===11&&x.done['again.terms']){
    if(t.proof.delivery)put('repeat')
    else put('delivery')
   }
  }
  if(type==='life349'&&['explore','travel','sleep'].includes(k)){
   put(k)
   if(k==='explore'&&e.kindOf==='walk')put('walk')
  }
  if(type==='personal399'&&k==='study')put('study')
  if(type==='bank279'&&['pay','restructure','refinance','deposit','workout','recover','withdraw'].includes(k))put(k)
  if(type==='econ229'){
   if(k==='payDebt')put('pay')
   if(k==='sign')put('sign')
   if(['sellUnit252','sellRitsa251','accept255'].includes(k)&&delta>0)put('sale')
   if(k==='exit')put('exit')
  }
  if(type==='hr249'&&k!=='activate')put('staff',k)
  if(type==='ops239'&&k==='policy'&&before.policy!==e.value)put('policy',e.what)
  if(type==='ops239'&&k==='repair')put('repair')
  if(type==='day'){
   const rows=s.econ229?.books549?.at(-1)
   if(rows?.day===before.day&&rows.rows.length){
    const net=rows.rows.reduce((n,v)=>n+v.amount,0)
    t.proof.closed={day:before.day,text:'Расчёт договоров',delta:net}
    const impact=[t.proof.policy,t.proof.staff,t.proof.repair,t.proof.sign].find(v=>v&&(ch!==11||v.id===target640(s,x)))
    if(impact&&impact!==t.proof.sign&&rows.rows.some(r=>r.id===impact.id))t.proof.managed={day:before.day,text:'После изменений · '+econ229Data[impact.id].name,delta:rows.rows.find(r=>r.id===impact.id).amount,id:impact.id}
   }
  }
  if(ch===10&&t.evening===before.day){
   if(paid)t.worked=true
   if(type==='life349'&&['explore','sleep'].includes(k)||type==='personal399'&&k==='activity'&&id==='rest')t.met=true
   if(type==='day'&&(t.worked||t.met)){
    const kept=t.met&&!t.worked
    emit([B('marina',kept?{closeness:1}:{resentment:1},kept?'Нашли время на вечер.':'Планы изменились из-за работы.')],'dark.evening',before.day)
   }
  }
  if(ch===10&&t.plan){
   if(paid)put('work')
   if(k==='explore'&&type==='life349'&&delta===0&&finance(s).funded)put('thrift')
   if(type==='econ229'&&['payDebt','exit','sellUnit252','sellRitsa251','accept255'].includes(k)||type==='bank279'&&k==='pay'&&delta<0)put('cut')
   if(t.proof.managed?.day>=t.plan.day&&type==='day')t.proof.turn=t.proof.managed
  }
  if(ch===11){
   if(type==='grace199'&&k==='visit'&&e.hotel===target640(s,x)||type==='journey339'&&k==='roomStay'&&e.hotel===target640(s,x)||type==='city179'&&k==='travel'&&e.to===target640(s,x))put('visit')
   if(x.done['again.terms']){
    if(type==='life349'&&k==='explore')put('field')
    if(type==='personal399'&&k==='study')put('course')
   }
  }
  if(ch===12){
   const f=t.proof,land=site640(x)
   let asset=false,work=paid
   const visit=type==='grace199'&&k==='visit'||type==='city179'&&k==='travel'&&econ229Data[e.to]||type==='journey339'&&k==='roomStay'
   if(visit)put('inspect')
   if(type==='build289'&&id===land){
    if(['land','demolish61','design61','stage','convert65','open','presell','service'].includes(k))put(k)
    if(k==='stage'||k==='convert65'){t.stageEnd=at640(s,x).active?.end||at640(s,x).conversion65?.end;work=true}
    if(k==='service')put(e.service)
    if(['open','presell','service','demolish61','land'].includes(k))asset=true
   }
   if(type==='econ229'){
    if(k==='list255')put(k)
    if(k==='sales257'&&sales257Read(s,id).stage>before.office)put('office')
    if(k==='accept255')put('customer')
    if(['buyUnit252','buyRitsa251','sign','payDebt','exit','sellUnit252','sellRitsa251','accept255'].includes(k))asset=true
   }
   if(type==='project258'&&k==='buy')asset=true
   if(type==='bank279'&&delta!==0&&['deposit','pay','fundBuy','fundSell'].includes(k)){
    asset=true
    if(k!=='pay')put('investment')
    if(k==='deposit'){
     if(active640(s).length&&(!at640(s,x)||f.projectDeposit))put('firmDeposit')
     else if(x.done['scale.project'])put('projectDeposit')
    }
   }
   if(type==='ops239'&&(k==='policy'&&before.policy!==e.value||k==='repair'))work=true
   if(type==='hr249'){
    const c=book640(s)[id],person=c.hr249?.people.find(p=>p.n===e.n)
    if(k==='train'&&person?.role===0)put('candidate')
    if(k==='promote'&&person?.role===0)put('boss')
    if(k==='delegate'&&e.value)put('delegated')
    if(['train','hire','promote','delegate'].includes(k))work=true
   }
   if(type==='live319'){
    if(['restMenu','restMeals','restSupplier','restManage','restServe'].includes(k))put('restaurant')
    if(e.zone==='spa'&&['wellServe','wellBuy','wellPrice'].includes(k))put('spa')
    if(k==='mgrRun'){put('run');work=true}
   }
   if(type==='hotel519'&&e.action?.endsWith('laundry:return'))put('linen')
   const breakTime=type==='life349'&&['travel','explore'].includes(k)||type==='personal399'&&k==='activity'&&['rest','walk'].includes(id)
   if(breakTime&&facts.scale640(s,x,'family'))put('holiday')
   if(x.done['scale.finance']&&!x.done['scale.site']){
    if(type==='build289'&&id===land&&['stage','convert65'].includes(k))put('works')
    else if(asset||work)put('finance')
    else if(breakTime||visit)put('outside')
   }
   if(x.done['scale.price']&&(asset||work||breakTime)){
    if(!f.after||f.after.day===before.day)put('after')
    if(work)t.called=true
    if(breakTime)t.rested=true
   }
   if(type==='day'){
    if(x.promises.evening640?.status==='open'&&t.rested&&!t.called)emit([['keep','evening640']],'scale.price',before.day)
    if(t.stageEnd&&s.day>=t.stageEnd&&!at640(s,x)?.active&&!f.accepted){
     f.accepted={day:s.day,text:'Завершён оплаченный этап',delta:0}
    }
    for(const r of s.econ229?.last||[]){
     if(!r.ops||!(r.rooms>0))continue
     const prev=t.occupancy?.[r.id],occ=r.sold/r.rooms
     if(prev!=null&&occ>prev&&prev<.55&&f.policy?.id===r.id&&f.policy.day===before.day&&season53Profile(s,r.id,before.day).occupancy<.55){
      f.growth={day:before.day,text:econ229Data[r.id].name+' · '+Math.round(prev*100)+'% → '+Math.round(occ*100)+'%',delta:r.amount}
     }
     ;(t.occupancy??={})[r.id]=occ
    }
   }
  }

 }
 const dark=arc(10,'dark','big.end')
 const opt640=(ch,id,title,who,lines,options,...terms)=>task(ch,'extra'+ch+'.'+id,title,[who],
  [D(({10:'dark.news',11:'again.morning',12:'scale.route'})[ch]),...terms],[V('base',[lines].flat(),options)])
 const routes640=(o)=>Object.entries(o).map(([k,[label,reply]])=>O(k,label,reply))
 const direction640=(s,x)=>'В прошлом сезоне · '+(x.done['big.end']?.label||x.history.findLast(h=>h.id==='big.end')?.label||'свободный план')+'. '+x.outlook639.exposure
 dark('news','Плохие новости','relex',[
  ...Object.entries({
   due:'Банк прислал выписку. Сначала отдели просрочку от будущих платежей. Они уже входят в остаток долга.',
   hotel:'Виктор · Прежде чем бронировать следующий корпус, покажи, сколько у нас остаётся с проданной ночи. Загрузка сама по себе зарплату не платит.',
   invest:'Денис · Покупатель просит ответ сегодня. У тебя деньги в активах. Чем будешь платить за жизнь, пока сделка не закрыта?',
   short:'Лекси · На привычную неделю уже не хватает. Взнос за трудоустройство с тебя никто брать не должен.',
   staff:'Сергей · На следующую неделю смены пока не подтверждаю. У тебя есть запасной вариант, если график изменится?',
   quiet:'Лекси · Поездка и новый проект попали на одни даты. Сколько можно потратить, если до конца месяца ничего не придёт?'
  }).map(([id,line])=>V(id,[direction640,line,cash640],[O('review','Сначала проверю выписку','Ты достаёшь последние чеки.'),O('delay','Приторможу с новыми планами','До расчёта ты не обещаешь денег.',flag('pause640'))],F('risk640',id)))
 ])
 dark('audit','Куда уходят деньги','relex',[result640,cash640,scope640,flow640],
  [O('week','Проверять раз в неделю','Лекси напомнит о запасе завтра.',delay(1,message('lexi','Посмотри, что за сутки поменялось в кошельке.'))),O('season','Считать до конца сезона','Зафиксирован исходный баланс. В следующей главе сравним его с фактом.')])
 dark('talk','Серьёзный разговор','denis',[
  V('broken',['Денис · Ты обещал сводку. Я ждал до ночи. Как мне теперь звать тебя к владельцу?'],[reply('sorry','Подвёл. Следующий расчёт покажу с чеками','denis','Сначала закрой реальную смену.',{resentment:-1}),O('solo','Пойду своим путём','Новое обязательство не возникло.')],['promise','venture.report','broken']),
  V('open',[(s,x)=>'Денис · '+(x.loan&&!x.loan.repaid?'Долг друга не считай живыми деньгами. ':'')+'Можно сверить цифры. За тебя подписываться не буду.'],[
   gate(reply('help','Сверим вдвоём после смены','denis','Денис · Жду твой фактический заработок.',{respect:1}),eligible('team')),
   reply('tell','Сергей, покажу тебе, где не сходится график','sergey','Сергей предложит практику.',{trust:1}),O('solo','Сначала разберусь сам','Ты сохранил подробности при себе.')])
 ])
 dark('plan','План спасения','lexi','На салфетке две колонки. Слева расходы, от которых можно отказаться. Справа то, что принесёт деньги уже сегодня.',[
  gate(O('hotel','Проверить цену и загрузку','Установи другой тариф или рекламу и закрой сутки.'),eligible('hotel')),
  O('job','Искать смену или поручение','Подойдут только оплаченные задания.'),O('debt','Проверить долг и продажу имущества','В банке проверь платёж. Перед продажей изучи комиссию.'),O('save','Оставить только необходимое','Если недельный резерв цел, выбери бесплатную прогулку.')])
 dark('offer','Старый знакомый','sergey',[
  V('lead',['Сергей · Помнишь утренний заезд? Теперь нужна пара глаз на расходах. Готов посмотреть смену целиком?'],[reply('lead','Возьмусь за сверку','sergey','Сергей ждёт ведомость после закрытия.',{respect:1}),O('no','Только подменю на стойке','Полномочия остаются прежними.')],eligible('leader')),
  V('first',['Сергей · Вакансию директора без опыта не обещаю. Есть подмена и задача от наставника.'],[O('try','Покажи задачи','В разделе поручений проверь требования.'),O('no','Не хочу брать смену заранее','Можно выбрать день позже.')])])
 dark('home','Не только деньги','lexi',[
  V('pair',[(s,x)=>'Марина · Я видела, как ты засыпаешь над чеками. '+(x.address639?'Давай дома, без ресторана?':'Пройдёмся до моста?')],[reply('yes','Оставлю нам вечер','marina','Марина · Тогда жду без телефона.',{closeness:1}),reply('later','Сегодня не успеваю. Предупреждаю сейчас','marina','Марина переносит встречу.',{trust:1})],pair),
  V('alone',[(s,x)=>'Лекси · Энергия '+(s.personal399?.energy??100)+'/100. На усталости легко перепутать выручку с тем, что можно потратить.'],[O('off','Освободить вечер','Для отдыха открой распорядок.'),O('work','Оставить время под работу','Силы изменит сама смена.')])])
 dark('friend','Друг рядом','artem',[
  V('near',['Артём · Есть термос и две кружки. Могу дойти с тобой до воды.'],[reply('walk','С меня маршрут','artem','Артём · Жду на прогулке.',{sympathy:1}),O('no','Спасибо, хочу тишины','Артём убирает вторую кружку.')],eligible('friend')),
  V('apart',['Артём · В прошлый раз я прождал зря. Пока давай без обещаний.'],[reply('sorry','Я понимаю. Можно потом написать?','artem','Артём · Давай, как будешь на месте.',{resentment:-1}),O('no','Хорошо, не давлю','Вы оставляете друг другу время.')])])
 dark('decision','Трудное решение','relex',[(s,x)=>'В плане · '+x.history.findLast(h=>h.id==='dark.plan').label+'. Дальше нужен поступок и закрытие дня. Если планы поменяются, учтём фактический результат.'],[
  gate(O('manage','Удержать объект','Измени тариф, рекламу или штат. Закрой день.'),eligible('hotel')),
  gate(O('joint','Взяться за сверку с Денисом','Заработай на смене или поручении и передай итог.', ['promise','control640',{who:'denis',days:2,title:'Передать расчёт Денису',kept:[B('denis',{trust:2},'Сверили результат.')],broken:[B('denis',{trust:-1},'Не дождался отчёта.')]}]),eligible('team')),
  O('cut','Сократить обязательства','Погаси долг, выйди из договора или продай доступный номер.'),
  O('job','Взять оплачиваемую работу','После смены или поручения закрой день.'),
  O('quiet','Проверить жизнь на резерве','Бесплатная прогулка при достаточном запасе или заработок.')])

 dark('check','Проверка временем','denis',[(s,x)=>'С начала плана кошелёк изменился на '+(s.cash-x.stage10.plan.cash)+' RC. Из них оплата труда за главу '+x.stage10.earned+' RC.',result640],[
  gate(O('share','Передать ведомость Денису','Денис сверил суммы. Доли и переводы не предусмотрены.',['keep','control640']),mark(10,'work'),['promise','control640','open']),
  O('check','Зафиксировать результат лично','Проверка закончена. Открытые обещания остаются в календаре.')],[OR(mark(10,'work|turn|cut'),['any',[[mark(10,'thrift'),eligible('ready')]]]),later('dark.decision')])
 const endings640={manager:'Антикризисный управляющий',partner:'Новое партнёрство',retreat:'Разумное отступление',restart:'Начать заново',stable:'Стабильная жизнь'}
 dark('end','Новый горизонт','relex',Object.entries(endings640).map(([id,title],i)=>V(id,[title,
  ['У тебя на руках отчёт объекта после изменений. Даже минус в нём важнее обещаний.','Денис получил сверку. Теперь есть с кем проверить следующую сделку.','Часть обязательств или активов осталась позади. Дальше решаешь ты.','Первая оплата после решения уже в журнале. Из неё можно собрать новый запас.','Прогулка обошлась без новых расходов. На ближайшую неделю есть запас.'][i],cash640],
  [O('next','Встретить новое утро',title)],...([[mark(10,'turn')],[['promise','control640','kept']],[mark(10,'cut')],[mark(10,'work')],[]][i]))))
 const side10=(...v)=>opt640(10,...v)
 side10('bank','График обязательств','relex',[scope640,flow640],[O('watch','Сохранить срез платежей','Сценарий записан в истории.')])
 side10('study','Дополнительная квалификация','sergey',data639('career'),[reply('show','Показать пройденный курс','sergey','Сергей отметил обучение.',{respect:1})],mark(10,'study'))
 side10('fund','Проверка инвестора','denis',[P('forecast'),'Денис · Мне важно понимать, из чего ты вернёшь вложения.'],[O('no','Снять заявку при убытке','Заявка осталась черновиком.'),O('own','Проверить собственный запас','Финансирования нет.')])
 side10('sale','Продажа имущества','relex',rec640(10,'sale'),[O('net','Сверить поступление','Цена продажи уже отражена в кошельке.')],mark(10,'sale'))
 side10('debt','Переговоры с банком','relex',cash640,[O('paid','Проверить новый остаток','Условия берутся из банка.')],mark(10,'restructure|pay|workout'))
 side10('snow','Подмена в Поляне','sergey',[rec640(10,'mountain'),'Сергей · Утренний автобус успел к заезду?'],[reply('yes','Да, вот отчёт','sergey','Сергей запомнил выезд.',{trust:1})],mark(10,'mountain'))
 side10('trip','Поездка по средствам','lexi',[rec640(10,'travel'),data639('reserve')],[O('back','Оценить дорогу назад','Цена обратного билета доступна в транспорте.')],mark(10,'travel'))
 side10('peace','Снова на связи','artem','Артём · На фото узнаю причал. Всё-таки дошёл?',[reply('ok','Да. В следующий раз напишу раньше','artem','Артём · Ладно. Договорились.',{trust:1,resentment:-1})],mark(10,'walk'))
 side10('income','Второй источник','sergey',[rec640(10,'shift'),rec640(10,'gig')],[O('mix','Сопоставить заработок','Два источника уже дали деньги.')],mark(10,'shift'),mark(10,'gig'))
 side10('task','Задача наставника','lexi',rec640(10,'gig'),[O('receipt','Сохранить чек','Выплата учтена один раз.')],mark(10,'gig'))
 // 11 · A proposal is not evidence of delivery.
 const again=arc(11,'again','dark.end')
 const act11=k=>mark(11,k)
 const courses640={restore:'Оздоровить свой объект',career:'Вернуться к профессии',new:'Открыть новое дело',manage:'Взять гостиницу в управление',units:'Изучать недвижимость',invest:'Инвестировать',solo:'Оставить время себе'}
 const projects640=['ritsa','nairi','imperial','don']
 const market640=(s,k)=>{
  const q=season53Profile(s,k),h=dev61Plot(s,network269Region(k)+'_1'),r=lifeName(network269Region(k))
  return r+' · '+econ229Data[k].name+' · '+q.period+', '+q.occupied+'/'+q.capacity+' номеров, тариф '+(q.rate||'—')+' RC'+(h?' · земля от '+h.land+' RC':'')
 }
 const survey640=s=>projects640.map(k=>market640(s,k)).join('. ')
 const target640=(s,x)=>x.done['again.offer']?.choice||active640(s)[0]||x.outlook639.project
 const hotel640=(s,x)=>{
  const id=target640(s,x),p=econ229Forecast(id,'base',econ229Calendar(s.day).month)
  return market640(s,id)+'. Модель месяца · выручка '+Math.round(p.gross)+', эксплуатация '+Math.round(p.opex)+', в ней штат '+Math.round(p.staff)+', после остальных удержаний '+Math.round(p.net)+' RC.'
 }
 const quote640=(s,x)=>{
  const id=target640(s,x),c=book640(s)[id]
  if(c)return 'Уже оформлено · '+mode640[c.mode]+'. Накоплено по договору '+c.earned+' RC.'
  return ['manager','lease','owner'].map(mode=>{
   const q=econ229Quote(id,mode,s)
   return mode640[mode]+' · '+(q?('вход '+q.price+' RC, резерв '+q.reserve+(q.term?', срок '+q.term+' дн.':'')+(q.price+q.reserve>s.cash?' — денег мало':'')):'недоступно')
  }).join('. ')+(econ229Open(s,id)?'. Проверь договор в карточке.':'. Для договора нужно пройти задание на объекте.')
 }
 const compare640=(s,x)=>[x.stage10.open,x.stage10.close,snap640(s,x)].map((p,i)=>
  ['До кризиса','После','Сейчас'][i]+' · д. '+p.day+' · кошелёк '+p.cash+', банк и операционный долг '+(p.bank+p.owing)+', активы по оценке банка '+(p.property+p.deposit+p.fund)+', смен '+p.shifts+', доверие Марины '+p.trust+', репутация '+p.standing+'. За закрытый день · заработок '+p.income+', оборот '+p.turnover+', эксплуатация '+p.cost+', итог договоров '+p.result+' RC.').join(' ')
 facts.neg640=(s,x,k)=>{
  const id=target640(s,x),q=econ229Quote(id,k,s)
  return !!q&&!book640(s)[id]&&!econ229Legacy(s,id)&&!(s.network269&&network269Ids().includes(id)&&k!=='owner')&&econ229Open(s,id)&&!econ229State(s).debt&&s.cash>=q.price+q.reserve
 }
 facts.site640=(s,x)=>!!book640(s)[target640(s,x)]
 facts.link640=(s,x)=>x.promises.control640?.status==='broken'||x.promises['venture.report']?.status==='broken'||x.npc.denis.resentment>0
 const plan11=(s,x)=>'Цель · '+courses640[x.done['again.want'].choice]+'. '+({
  restore:'Начни со своих ведомостей.',career:'Сергей оставил контакт смены.',new:'Сравни цены входа и аренды.',manage:'Виктор ждёт расчёт по номеру.',units:'Посмотри, что осталось в продаже.',invest:'Сравни депозит с сезонным риском.',solo:'Можешь ограничиться выездом без договора.'
 })[x.done['again.want'].choice]
 again('morning','Новое утро','lexi',[(s,x)=>endings640[x.stage10.ending]+'. Вчера вечером ты оставил себе записку: «Не забыть, с чего начинал».',cash640,data639('inventory'),data639('career')],[
  O('past','Открыть прежние расчёты',result640),O('now','Сначала проверить резерв',data639('reserve'))])
 again('want','Чего я хочу','lexi','Лекси · Восемь утра. Кто первым получит твой звонок, если сегодня можно всё поменять?',Object.entries(courses640).map(([k,label])=>O(k,label,'Первый ориентир · '+label)))
 again('ties','Старые связи','denis',[
  V('repair',['Денис · За прошлый отчёт я потом один объяснялся. Готов к разговору, когда будет свежая ведомость.'],[O('proof','Покажу выполненный заказ','После оплаты можно вернуть доверие.'),O('space','Дай мне время','Можно работать самостоятельно.')],F('link640')),
  V('ally',['Денис · Мы тогда до копейки сошлись. Помнишь? Виктор как раз спросил, кто умеет проверять цифры.'],[reply('yes','Представь меня','denis','Виктор получил контакт. Договор ещё впереди.',{respect:1}),O('solo','Сам перезвоню','У тебя остался номер приёмной.')],['promise','control640','kept']),
  V('work',[plan11,'Сергей · Скажу честно, на что могу рекомендовать. Стаж проверят в любом случае.'],[reply('job','Давай начнём с одной задачи','sergey','Сергей присылает условия.',{trust:1}),O('solo','Осмотрюсь самостоятельно','Маршруты остаются открыты.')])])
 again('offer','Возможность','sergey',[plan11,survey640,'Виктор · Выбери объект. По каждому есть своя история. Там, где сегодня аншлаг, весной может быть пусто.'],
  projects640.map(id=>O(id,({ritsa:'Адлер · Рица',nairi:'Сочи · Наири',imperial:'Поляна · Империал',don:'Абхазия · Тихий Дон'})[id],s=>market640(s,id))))
 again('terms','Первый договор','sergey',[hotel640,quote640,'Виктор · Что берёшь на себя? Договор подписывается в отеле. Для пробы подойдёт оплаченное поручение или смена. Можно просто изучить район пешком.'],[
  ...['owner','manager','lease'].map(k=>gate(O(k,'Обсудить · '+mode640[k],'Открой карточку, подтверди условия и измени работу отеля.'),F('neg640',k))),
  gate(O('current','Работать по текущему договору','Измени цену, рекламу или кадры и закрой сутки.'),F('site640')),
  O('practice','Выполнить пробный заказ','Оплата только после штатной проверки. Для отчёта нужна вторая задача, курс или прогулка по району.'),
  O('pass','Отложить договор и осмотреть район','Пройдись бесплатно и сравни район с другим регионом. При желании можно взять заказ.')])
 again('improve','Время перемен','sergey',[
  V('hotel',[rec640(11,'managed'),result640,'Виктор · Где будем искать причину, если завтра результат просядет?'],[reply('hotel','Сравню тариф и фонд смен','sergey','Виктор берёт ведомость на встречу.',{respect:2}),O('cost','Пройдусь по списаниям','Расходы видны в бухгалтерии.')],act11('managed')),
  V('career',[rec640(11,'delivery'),'Сергей · Первую задачу закрыл. Расскажи, что заметил на второй проверке.'],[reply('practice','Покажу, как сократить очередь','sergey','Сергей просит передать опыт новичкам.',{respect:2}),O('solo','Проверю сам','Выплата за работу осталась у тебя.')],act11('delivery'),act11('repeat|field|course')),
  V('field',[rec640(11,'field'),'Лекси · Ты увидел всё своими глазами. Что важно для тех, кто приедет без машины?'],[O('local','Сколько идти от остановки','Ты отметил пеший путь.'),O('view','Где можно отдохнуть бесплатно','В списке остались открытые места отдыха.')],act11('field'),OR(D('again.terms','pass'),later('again.terms',1)))])
 again('home','Совместное будущее','marina',[
  V('pair',[family639,(s,x)=>'Марина · После того вечера '+(x.done['dark.home'].choice==='later'?'я рада, что ты позвонил заранее.':'мне хочется чаще оставаться дома.')+' Что мы сейчас можем планировать?'],[
   reply('family','Сначала договоримся о быте','marina','Вы оставили воскресенье для разговора о семье.',{closeness:2}),
   reply('goal','Отложим на общую поездку','marina','Деньги пока на твоём счету.',{trust:1}),O('space','Нужны отдельные планы','Адрес и платежи не изменились.')],pair),
  V('friend',['Марина · У меня новая выставка. Заглянешь без всяких обязательств?'],[reply('friend','Как друг — с радостью','marina','Марина прислала афишу.',{sympathy:1}),O('solo','Пока хочу побыть один','Марина не настаивает.')],talk),
  V('independent',['Артём · Я на неделю один в горах. Иногда полезно услышать собственные мысли.'],[O('solo','Оставлю себе несколько свободных дней','В планах свободные выходные.'),reply('friend','Пришли снимок, когда вернёшься','artem','Артём · Договорились.',{trust:1})])])
 again('regions','За пределами города','artem',[survey640,'Артём · Смотри, как отличаются расстояния и цена ночи. Можно выехать или сравнить предложения из дома.'],[
  gate(O('trip','Показать билет',rec640(11,'travel')),act11('travel')),O('compare','Сравнить удалённо',data639('route')),O('land','Сравнить участки',P('land'))])
 again('meeting','Большая встреча','denis',[
  V('signed',[quote640,'Виктор · Один объект в руках. Второй не возьмёшь, пока не поймёшь, кто заменит тебя завтра.'],[O('run','Сначала отлажу процессы','Штаб доступен у действующих объектов.'),O('later','Отложу расширение','Новых платежей нет.')],F('site640')),
  V('counter',[quote640,'Виктор · На предложенных условиях я не подпишу. Принеси смету или приходи на смену.'],[O('revise','Пересмотреть условия',hotel640),reply('work','Начнём с подмены','sergey','Сергей присылает список вакансий.',{trust:1}),O('no','Выйти из переговоров','Тебе возвращают бумаги.')],N(F('neg640','manager'))),
  V('offer',[quote640,'Виктор · Я видел твой резерв. Готов обсудить управление, но сначала прочти условия выхода.'],[O('open','Получить проект договора','Проверь цену и подтверди договор в карточке.'),O('no','Отказаться','Подписи нет.')])])
 again('report','Результаты','relex',compare640,[O('flow','Разобрать движение денег',(s,x)=>'Изменение кошелька с начала кризиса '+(s.cash-x.stage10.open.cash)+' RC. Включает покупки, переводы и финансирование.'),O('people','Сверить карьеру',data639('career'))])
 again('next','Новое предложение','denis',[(s,x)=>active640(s).length?'Денис · Можем сравнить два договора и посмотреть, где нужен управляющий.':'Денис · Есть расчёты по участкам и найму. Один комплект могу оставить тебе.',cash640],
 routes640({network:['Посмотреть сеть','Решение о каждом договоре отдельно.'],build:['Запросить проект','В смете будут земля и этапы.'],invest:['Подобрать вложение','Откроем портфель.'],later:['Не сейчас','Обязательств не возникло.']}))
 again('end','Большие амбиции','lexi',[plan11,data639('reserve'),family639,'Лекси · Чему ты теперь доверяешь больше?'],routes640({grow:['Результату своей работы','Сначала проверим возможность расширения.'],hold:['Своему запасу','Будем сравнивать покупки с платежами.'],life:['Свободному времени','Сохраним возможность отказаться от масштаба.']}))
 const optional11=(k,title,who,lines,choices,...terms)=>opt640(11,k,title,who,lines,choices,...terms)
 optional11('why','Откуда взялся кризис','relex',(s,x)=>x.history.find(h=>h.id==='dark.news').lines[1],[O('then','Сравнить с текущим положением',compare640)])
 optional11('budget','Личный бюджет','lexi',[data639('housing'),scope640],[O('calc','Пересчитать запас',flow640)])
 optional11('pay','Переговоры о задолженности','relex',cash640,[O('debt','Сверить изменённый график',flow640)],act11('pay|restructure|workout|refinance'))
 optional11('shift','Дополнительная смена','sergey',rec640(11,'shift'),[reply('close','Передать смену','sergey','Сергей отметил подмену.',{respect:1})],act11('shift'))
 optional11('course','Повышение квалификации','lexi',data639('career'),[O('cert','Забрать отметку о курсе',rec640(11,'study'))],act11('study'))
 optional11('name','Восстановить репутацию','sergey','Сергей · Две выполненные задачи говорят громче обещаний.',[reply('yes','Попросить рекомендацию','sergey','Сергей согласился подтвердить опыт.',{respect:2})],act11('repeat'))
 optional11('boss','У прежнего наставника','sergey',[data639('career'),'Сергей · Помнишь свой первый заезд? Что подсказал бы сменщику?'],[reply('time','Предупредить о задержке','sergey','Сергей · Запишу для стажёра.',{trust:1}),O('help','Помочь с багажом','Сергей кивает.')])
 optional11('visit','Осмотр объекта','sergey',hotel640,[O('record','Сохранить итоги осмотра',rec640(11,'visit'))],act11('visit'))
 optional11('load','Загрузка объекта','relex',hotel640,[O('compare','Сверить с соседями',survey640)],D('again.offer'))
 optional11('rate','Изменённый тариф','denis',rec640(11,'price'),[O('net','Сравнить с закрытием',result640)],act11('price'),act11('managed'))
 optional11('cost','Проверка издержек','relex',result640,[O('before','Сравнить с исходным днём',compare640)],act11('closed'))
 optional11('staff','Кадровое решение','sergey',rec640(11,'staff'),[O('keep','Сверить кадровую запись','Решение действует в штатном расписании.')],act11('staff'))
 optional11('service','Улучшение сервиса','anna','Анна · После обучения гостю уже не приходится объяснять всё дважды.',[O('listen','Записать отзыв',rec640(11,'train'))],act11('train'))
 optional11('owner','Предложение собственника','denis',quote640,[O('cost','Попросить разбивку',hotel640),O('pass','Не связывать средства','Сделка не оформлена.')],D('again.offer'))
 optional11('trust','Восстановить доверие','denis',[rec640(11,'delivery'),'Денис · На этот раз принёс цифры. Давай посмотрим.'],[reply('share','Передать подтверждение','denis','Денис снова готов обсуждать дела.',{trust:2,resentment:-2})],act11('delivery'),F('link640'))
 optional11('task','Заказ от знакомого','lexi',rec640(11,'gig'),[O('check','Сверить награду','Чек остался в истории.')],act11('gig'))
 optional11('region','Выезд в другой регион','artem',rec640(11,'travel'),[reply('photo','Отправить вид из окна','artem','Артём · Узнал место!',{sympathy:1})],act11('travel'))
 optional11('market','Сравнение объектов','denis',survey640,[O('entry','Посчитать вход на выбранный объект',quote640)],D('again.offer'))
 optional11('repair','План реконструкции','sergey',hotel640,[O('rooms','Узнать цену восстановления',(s,x)=>'Мест для восстановления · '+ops239Gap(target640(s,x))+'. Цена шага '+ops239RepairPrice(target640(s,x))+' RC.'),O('wait','Отложить работы','Нет нового заказа.')],D('again.offer'))
 optional11('reserve','Финансовый резерв','relex',rec640(11,'deposit'),[O('check','Проверить вклад',cash640)],act11('deposit'))
 // 12 · Current instruments only. A draft can be abandoned without a sale.
 const scale=arc(12,'scale','again.end'),act12=k=>mark(12,k)
 const paths640={dev:'Девелопер',chain:'Гостиничный магнат',invest:'Инвестор',chief:'Генеральный директор',family:'Семейный человек',travel:'Свободный путешественник',reset:'Новый старт'}
 const roadmap640={dev:'Сравни участки и запроси смету до покупки.',chain:'Проверь, сколько договоров выдержит касса.',invest:'Оставь запас до погашения вклада.',chief:'Сначала найди старшего на смену.',family:'Оставь вечер без звонков.',travel:'Сравни стоимость поездок.',reset:'Малый заказ позволит проверить новую работу.'}
 const path640=(s,x)=>roadmap640[x.done['scale.route'].choice]
 const statement640=s=>{
  const q=accounting549Period(s)
  if(!q.days)return 'Месячный отчёт сети появится после первого закрытия с договором.'
  return 'За '+q.chosen+' · оборот '+q.total.gross+', расходы '+q.total.opex+', итог договоров '+q.total.amount+', перечислено при закрытии '+q.settled+' RC. Внутри перечисления работа управляющих '+q.managerCash+', изменение задолженности '+q.debtChange+' RC. Начисления и перечисление не складываются.'
 }
 const network640=(s,x)=>{
  const items=keys640(s),rows=s.econ229?.books549?.at(-1)?.rows||[]
  return items.map(id=>{
   const c=book640(s)[id],r=rows.find(v=>v.id===id&&v.mode===c.mode)
   const head=c.hr249?.people.find(p=>p.role===0&&p.leader)
   return econ229Data[id].name+' · '+mode640[c.mode]+(c.mode==='units'?' × '+c.units:'')+
    (c.term?' до дня '+(c.start+c.term):'')+' · '+(head?'руководитель №'+head.n+(c.hr249.delegate?' ведёт графики':''):'без назначенного руководителя')+
    (r&&s.econ229.books549.at(-1).day>=c.start?(['owner','lease'].includes(c.mode)?' · оборот '+r.gross+', эксплуатация '+r.opex:'')+' · итог договора '+r.amount:' · нет закрытого дня')+' · накоплено '+c.earned+' RC.'
  }).join(' ')||'Активных гостиничных договоров нет. Доступны сравнение объектов, работа по найму и осмотр площадок.'
 }
 const sites640=['adler_1','adler_2','central_1','mountain_1','gagra_1']
 const site640=x=>x.done['scale.land']?.choice||'adler_1'
 const concepts640={guest:['Гостевой дом',1,4,0],small:['Малая гостиница',2,4,2],resort:['Курортный отель',2,6,4],apart:['Апарт-комплекс',2,6,3],large:['Отель 5★',2,8,5]}
 const land640=s=>sites640.map(id=>{
  const d=dev61Plot(s,id)
  return d.name+' · '+d.land+' RC'+(d.demolition?' + снос '+d.demolition+' или реконструкция':'')+' · до '+d.maxRooms+' ном.'
 }).join(' ')
 function estimate640(s,x,choice=x.done['scale.project']?.choice||'guest'){
  const id=site640(x),d=dev61Sites[id],p=s.build289?.projects[id],v=dev61View(s,id)
  const [name,floors,perFloor,stars]=concepts640[choice]
  if(p?.conversion65)return (p.conversion65.done?'Реконструкция завершена.':'Реконструкция до дня '+p.conversion65.end+'.')+' Вложено '+p.spent+' RC. Приёмка в карточке участка.'
  const custom=p?.custom61||{name,floors,perFloor,stars}
  const a={id,custom61:custom,completed:[...(p?.completed||[])],type:p?.type||(choice==='apart'?'apart':'hotel'),active:null,opened:null,partner67:p?.partner67&&{...p.partner67},services:{},rate:100,sold:p?.sold||{}}
  const sim={...s,build289:{...s.build289,projects:{[id]:a}}}
  const land=p?0:d.land,demo=v.cleared||p?.demolitionEnd?0:d.demolition||0
  let build=0,own=0,days=p?.demolitionEnd?Math.max(0,p.demolitionEnd-s.day):demo?d.demolitionDays:0
  if(p?.active){days+=Math.max(0,p.active.end-s.day);if(p.active.stage<6)a.completed.push(p.active)}
  while(a.completed.length<6){
   const q=build289Quote(sim,id,'normal','normal')
   if(!q)break
   build+=q.price;own+=q.ownPay;days+=q.days;dev67Spend(a,q);a.completed.push(q)
  }
  const b=bank279Summary(s),reserve=forecast640(s)[1],buffer=reserve.paid+reserve.stay+b.operatingDebt
  const gap=Math.max(0,land+demo+own+buffer-s.cash)
  return d.name+' · '+custom.name+', '+custom.floors*custom.perFloor+' ном. Земля '+d.land+' RC. Вложено всего '+(p?.spent||0)+'. До завершения по стандартным ставкам · снос '+demo+', этапы '+build+' (своих '+own+'), '+days+' дн. Буфер на жильё и обязательства за 30 дн. '+buffer+', дефицит '+gap+' RC без будущих продаж. Допуслуги и исправление дефектов отдельно.'
 }
 const progress640=(s,x)=>{
  const k=site640(x),p=s.build289?.projects[k]
  if(!p)return 'На выбранной площадке своей стройки нет. Посмотреть площадку можно без покупки.'
  const q=build289Quote(s,k,'normal','normal')
  return dev61Plot(s,k).name+' · вложено '+p.spent+' RC, принято '+p.completed.length+'/6. '+(p.opened!==null?'Открыто в день '+p.opened+'. Результат эксплуатации '+p.earned+' RC.':p.active?'Оплачен этап '+(p.active.stage+1)+' · '+p.active.price+' RC. До дня '+p.active.end+', задержка '+p.active.delay+' дн.':q?'Следующий этап · '+q.name+', из кошелька '+q.ownPay+' RC, '+q.days+' дн.':'Открой карточку для проверки проекта и приёмки.')
 }
 const ost640=s=>{
  const o=build289Ost(s)
  return 'Проектный лот '+project258Price+' RC. В собственности '+project258Owned(s).length+'. '+(o?'Этап '+o.stage+'/6 · открытие в день '+o.opening+'. Комиссия УК за модельные сутки '+o.commission+' RC, твоя расчётная выплата '+o.income+' RC.':'График запускает раздел строительства. Расходы независимого застройщика не списываются с игрока.')
 }
 const sale640=s=>{
  const p=Object.values(s.build289?.projects||{}),market=Object.keys(s.market255||{}).filter(id=>econ229Data[id]).map(id=>market255Read(s,id))
  const sum=k=>market.reduce((n,r)=>n+(r[k]||0),0)
  const recent=market.flatMap(r=>r.history).filter(r=>r.kind==='sell').sort((a,b)=>b.day-a.day)[0]
  const last=recent?' Последняя сделка · '+recent.room+', поступило '+recent.price+', затраты '+recent.cost+', итог '+recent.profit+' RC.':''

  return 'Продано по своим проектам '+p.reduce((n,r)=>n+Object.keys(r.sold).length,0)+' лотов. На эскроу до ввода '+p.reduce((n,r)=>n+(r.opened===null?build289Escrow(r):0),0)+' RC. Вторичный рынок · продаж '+sum('sold')+', результат сделок '+sum('realized')+' RC. Новую комиссию за вторичную сделку игра не списывает.'+last
 }
 const assets640=(s,x)=>{
  const b=bank279Summary(s),open=x.stage12.open
  return 'В оценке банка имущество бизнеса '+b.property+' RC, фонд '+b.fund+', вклады '+b.deposits+'. Отдельно жилья '+life349State(s).homes.length+', своих площадок '+Object.keys(s.build289?.projects||{}).length+'. Изменение кошелька с начала главы '+(s.cash-open.cash)+' RC, включая переводы. Выплачено процентов за главу '+(b.interestPaid-open.interest)+' RC.'
 }
 const deadline640=(s,x)=>{
  const p=Object.values(x.promises).filter(v=>v.status==='open')
  return 'Энергия '+(s.personal399?.energy??100)+'/100. Открыто обещаний '+p.length+(p.length?' · '+p.map(v=>v.title+' до дня '+v.due).join(', '):'')+'. Смен с начала главы '+(s.career.shifts-x.stage12.open.shifts)+'.'
 }
 const at640=(s,x)=>s.build289?.projects[site640(x)]
 facts.scale640=(s,x,k)=>{
  const p=at640(s,x)
  switch(k){
   case 'network':return active640(s).length>=2
   case 'land':return !!p
   case 'build':return !!(p?.active||p?.completed.length||p?.conversion65)
   case 'sold':return Object.keys(p?.sold||{}).length>0
   case 'staff':return active640(s).some(id=>book640(s)[id].hr249?.people.some(h=>h.leader&&h.role===0))
   case 'family':return together(x)&&!['space','solo'].includes(x.done['again.home'].choice)
   case 'done':return !!x.stage12?.proof.after&&s.day>x.stage12.proof.after.day
  }
 }
 const has12=k=>F('scale640',k)
 const options640=()=>Object.entries(paths640).map(([id,label])=>O(id,label,roadmap640[id]))
 scale('route','Новый масштаб','lexi',[(s,x)=>'После кризиса · '+endings640[x.stage10.ending]+'. Твой способ вернуться · '+x.history.find(h=>h.id==='again.improve').label+'.',cash640,'Лекси · Если появится свободное утро, на что ты его потратишь?'],options640())
 scale('company','Собственная компания','denis',[path640,assets640,'Денис · Кто отвечает за расход, если ночью прорвёт трубу? Схему выберем здесь, полномочия выдаются в штабе.'],routes640({self:['Оставить решения за собой','Проверь штат и поставщиков.'],delegate:['Подготовить руководителя','Нужны квалификация, назначение и передача графика.'],small:['Обойтись без компании','Никаких расходов на открытие.']}))
 scale('network','Гостиничная сеть','sergey',[network640,result640,'Сергей · Управляемый отель может давать комиссию. Его стоимость в твой капитал не записываем.'],[
  gate(O('compare','Сверить два договора',network640),has12('network')),O('market','Сравнить регионы',survey640),O('hold','Не добавлять объектов','Действующие условия сохраняются.')])
 scale('land','Земельный участок','denis',[land640,'Денис · Где запросить смету? Существующий дом можно обследовать до решения о сносе.'],sites640.map((k,i)=>O(k,['Адлер · пустой участок','Адлер · дом под реконструкцию','Сочи · центральный район','Красная Поляна · горы','Гагра · побережье'][i],s=>'Цена земли '+dev61Sites[k].land+' RC. '+(s.build289?.projects[k]?'Участок уже твой.':'Бронь и покупка не совершались.'))))
 scale('project','Девелоперский проект','relex',[progress640,'Участок и масштаб пока в расчёте. Фактический проект на своей земле утверждается отдельно. Для сравнения доходности открой расчёт участка.'],Object.entries(concepts640).map(([k,[name,f,n]])=>O(k,name+' · '+f*n+' ном.',(s,x)=>estimate640(s,x,k))))
 scale('ost','Комплекс «Островский»','sergey',['Четыре основных двухэтажных корпуса. Над первым три пентхауса с личными террасами. Второй и третий по проекту. На крыше четвёртого шесть дорожек мини-гольфа.','Отдельный банный комплекс, бассейны, ресторан с террасой, парковки и благоустройство.',ost640,'Сергей · Ты сюда за лотом или посмотреть, как будет работать комплекс?'],[
  O('invest','Изучить покупку лота','Право появится после подтверждённой оплаты в реестре.'),O('run','Проверить управление и комиссию',ost640),O('visit','Разобрать план как специалист','Осмотр не меняет собственника.')])
 scale('finance','Финансирование строительства','denis',[(s,x)=>estimate640(s,x),cash640,'Денис · Кредит уже в кошельке, если банк его выдал. Второй раз в источники не ставим. Дальше нужен оплаченный этап, операция по активам, работа или выезд на осмотр.'],[
  O('build','Перейти к реальной стройке','Выбери участок, подтверди покупку и проект, оплати этап. До этого площадка останется планом.'),
  O('capital','Проверить вложение на деле','Подойдут вклад, погашение долга, сделка или изменение действующего отеля.'),
  O('job','Сначала заработать','Выполни смену или поручение.'),
  O('field','Отложить вложения и выйти в город','Пройдись бесплатно или смени регион. Это не покупка.')])
 scale('site','Строительная площадка','relex',[
  V('works',[progress640,rec640(12,'works'),'Прораб · Сейчас могу показать оплаченный этап. Готовность появится по календарю.'],[O('watch','Сверить график',progress640),O('audit','Проверить смету',(s,x)=>estimate640(s,x))],act12('works')),
  V('funded',[rec640(12,'finance'),progress640,'Операция в журнале. Что делать с остатком?'],[O('hold','Сохранить ликвидность',cash640),O('next','Сверить новый дефицит',(s,x)=>estimate640(s,x))],act12('finance')),
  V('outside',[rec640(12,'outside'),progress640,'Артём · Приглядись к подъезду. Что будет с этой дорогой, когда сюда пойдут автобусы?'],[O('road','Отметить подъезд и парковку','Выезд сохранён отдельно от проекта.'),O('wait','Отложить стройку','Капитал не списан.')],act12('outside'))])
 scale('sales','Продажа апартаментов','denis',[sale640,data639('units'),'Денис · Если владеешь номером, проверь срок владения и залог. Выставь цену в реестре и дождись заявки. При продаже на стройке уточни, раскрыт ли эскроу.'],[
  gate(O('receipt','Сверить состоявшуюся продажу',sale640),act12('sale|presell')),O('price','Запросить диапазон цен',data639('units')),O('hold','Сохранить активы','Новых заявок от твоего имени нет.')])
 scale('manage','Система управления','sergey',[network640,'Сергей · Звание старшего и право менять графики — разные вещи. А закупки я бы сначала ограничил суммой на день.'],[
  gate(O('report','Проверить, кто принял график',network640),act12('delegated')),O('staff','Проверить кандидатов',P('team')),O('self','Не выдавать новых полномочий','Прежние назначения не изменились.')])
 scale('rivals','Конкуренция','denis',[survey640,'Денис · У соседа номер дешевле. Может, это в цену не входит завтрак? Сначала сверим сезон, остаток и сервис.'],routes640({
  price:['Сравнить тарифы','В карточке отеля меняй цену только после проверки маржи.'],service:['Проверить качество и инфраструктуру','Сверь расходы на смену и доступность услуг.'],ads:['Проверить отдачу рекламы','Для сравнения измени рекламу в отеле и закрой сутки.'],wait:['Не менять политику','Новых обязательств нет.']}))
 scale('portfolio','Инвестиционный портфель','relex',[assets640,cash640,progress640,'Цены фонда меняются. Деньги на эскроу недоступны для оплаты подрядчика.'],[O('risk','Проверить ближайшие платежи',flow640),O('stay','Оставить активы как есть','Переводы не проводились.')])
 scale('group','Холдинг','sergey',[
  V('group',[network640,statement640,assets640,'Сергей · Видишь, какой из объектов вытягивает месяц? Попроси отдельную ведомость у руководителя.'],[O('control','Сверить сеть целиком',network640),O('local','Оставить отдельные бюджеты','Договоры продолжают действовать.')],has12('network')),
  V('small',[network640,assets640,'Сергей · Пока нет двух отелей, не будем собирать дирекцию. Что проверим вместо этого?'],[O('ledger','Сверить кошелёк',cash640),O('next','Сравнить предложения',survey640)])])
 scale('price','Цена амбиций','lexi',[
  V('family',[deadline640,'Марина · Ты обещал, что вечером мы куда-нибудь выйдем. Я могу перенести, только скажи сейчас.'],[
   O('evening','Оставлю нам вечер','Выбери прогулку, поездку или отдых. Если всё-таки выйдешь на работу, Марина это запомнит.', ['promise','evening640',{who:'marina',title:'Свободный вечер',days:0,kept:[B('marina',{trust:2},'Вечер провели вместе.')],broken:[B('marina',{trust:-1},'Не дождалась тебя вечером.')]}]),
   reply('later','Перенесём, у меня смена','marina','Марина · Спасибо, что заранее.',{respect:1}),O('delegate','Попробую передать часть дел','Проверь назначение в штабе.')],has12('family')),
  V('free',[deadline640,'Лекси · В календаре одно свободное окно. Если его займёт встреча, кто проверит отчёт?'],routes640({work:['Отдать время работе','Выполни заказ или действие в отеле.'],off:['Оставить время себе','Прогулка, отдых или выезд попадут в итог дня.'],debt:['Сначала запас','Проверь платёж или вклад.']}))])
 scale('end','Следующая вершина','relex',[rec640(12,'after'),deadline640,assets640,network640,'Что хочешь продолжить? Текущие договоры, отношения и обязательства остаются в силе.'],options640(),[has12('done')])
 // 30 optional branches. Action branches are filtered by successful operation receipts.
 const job12=(k,title,who,lines,options,...terms)=>opt640(12,k,title,who,lines,options,...terms)
 const receipt12=(k,title,who,key,text,follow)=>job12(k,title,who,[rec640(12,key),text],[O('review','Сверить с журналом',follow||rec640(12,key))],act12(key))
 job12('network','Анализ сети','sergey',network640,[O('audit','Сверить прибыль',result640)],eligible('hotel'))
 job12('regions','Сравнение регионов','artem',survey640,[O('trip','Проверить путь',data639('route')),O('land','Сопоставить землю',land640)])
 job12('search','Поиск участка','denis',land640,[O('quote','Уточнить смету',(s,x)=>estimate640(s,x))],D('scale.land'))
 receipt12('visit','Осмотр недвижимости','sergey','inspect','Отметка о посещении объекта сохранена.',survey640)
 job12('owner','Переговоры о земле','denis',[(s,x)=>'Собственник · Ниже '+dev61Sites[site640(x)].land+' RC не отдам. Демонтаж за ваш счёт.'],[O('counter','Попросить уступку','Собственник · Цену не меняю. Можете рассмотреть другую площадку.'),O('pass','Отказаться','Участок остался в каталоге.')],D('scale.land'),N(has12('land')))
 job12('estimate','Расчёт проекта','relex',(s,x)=>estimate640(s,x),[O('review','Сверить обязательства',flow640)],D('scale.project'))
 receipt12('concept','Масштаб утверждён','sergey','design61','В смете теперь фактическая конфигурация.',progress640)
 job12('sources','Доступное финансирование','denis',[cash640,scope640],[O('show','Проверить платежи',flow640)])
 receipt12('buffer','Резерв проекта','relex','projectDeposit','Деньги переведены на срочный вклад. Учитывай срок возврата.',cash640)
 receipt12('cost','Контроль строительных расходов','denis','stage','Цену этапа сверяй с личным вложением с учётом договора инвестора.',progress640)
 receipt12('accept','Приёмка этапа','sergey','accepted','Работа принята по календарю. Сверь процент готовности.',progress640)
 job12('ost','Расчёт по «Островскому»','relex',ost640,[O('read','Сверить лоты и выплаты',ost640)],D('scale.ost'))
 receipt12('ask','Цена предложения','denis','list255','Заявка покупателя появится не раньше следующего дня.',sale640)
 receipt12('office','В отделе продаж','anna','office','Обсуждение условий прошло в офисе. Подписей о продаже нет.',data639('units'))
 receipt12('bid','Ответ покупателю','denis','customer','Предложение рассмотрено. Проверь результат в выписке.',sale640)
 receipt12('sale','Продажа объекта','denis','sale','Учитывай стоимость покупки и обслуживания отдельно от поступления.',sale640)
 receipt12('select','Подбор руководителя','sergey','candidate','Квалификация руководителя изменилась. Назначение отдельно.',network640)
 receipt12('promote','Назначение руководителя','sergey','boss','Новый оклад входит в ФОТ гостиницы.',network640)
 receipt12('delegate','Делегирование операций','sergey','delegated','Расписание передано. Ручная смена графика заблокирована до отмены.',network640)
 receipt12('books','Проверка бухгалтерии','relex','closed','Сверь начисление и движение кошелька.',result640)
 job12('compare','Сравнение эффективности','sergey',[network640,result640],[O('check','Сохранить срез по объектам',assets640)],has12('network'),act12('closed'))
 receipt12('restaurant','Улучшение ресторана','anna','restaurant','Изменения вступают в силу по графику службы.',assets640)
 receipt12('spa','Развитие SPA','anna','spa','Проверь условия работы зоны и доступность персонала.',assets640)
 receipt12('linen','Проверка прачечной','sergey','linen','Партия возвращена. В отчёте сопоставь расходы и объём.',P('operating'))
 receipt12('demand','Рост загрузки в низкий сезон','denis','growth','В отчёте зафиксирован рост доли занятых номеров после изменения политики. Это не доказывает причинную связь.',result640)
 job12('loan','Кредитная нагрузка','relex',[scope640,flow640],[O('risk','Проверить просрочку',cash640)])
 receipt12('fund','Пересмотр вложений','denis','investment','Операция проведена. Оценка фонда может снизиться.',assets640)
 receipt12('reserve','Резерв компании','relex','firmDeposit','Вклад общий для игрока. Отдельного кошелька компании нет.',cash640)
 receipt12('holiday','Семейный отдых','marina','holiday','Марина · В следующий раз оставим ещё и утро.',deadline640)
 job12('long','Долгосрочный курс','lexi',[path640,assets640],[O('keep','Оставить первоначальный план',path640),O('change','Пересмотреть к финалу','Последнее направление выберешь в финале.')],D('scale.group'))

 // 64.1 candidate · Chapter 13. Reuse real actions; decisions do not invent assets.
 const price13=arc(13,'price','scale.end')
 const delegated641=s=>active640(s).filter(id=>book640(s)[id].hr249?.delegate)
 const available641=s=>active640(s).length>0&&delegated641(s).length===active640(s).length
 const personal641=(s,x)=>x.live65?committed65(x):['home','couple'].includes(x.done['love.future']?.choice)&&!['split','solo'].includes(x.done['again.home']?.choice)
 const totalShifts641=s=>Object.values(s.career.counts||{}).reduce((a,b)=>a+b,0)
 const rhythmStart644=()=>({stress:20,workDays:0,recoveryDays:0,mixedDays:0,days:[],pending:null})
 const rhythmReport644=(s,x)=>{const r=x.stage13?.rhythm;return r?'Нагрузка (игровой индекс) '+r.stress+'/100 · рабочих дней '+r.workDays+' · дней с восстановлением '+r.recoveryDays+' · дней с работой и отдыхом '+r.mixedDays+' · закрыто суток '+r.days.length+'.':'Учёт нагрузки начнётся после первого решения.'}
 const load641=(s,x)=>'Энергия '+(s.personal399?.energy??100)+'/100 · смен с начала истории '+totalShifts641(s)+' · действующих договоров '+active640(s).length+' · передано графиков '+delegated641(s).length+' · открытых обещаний '+Object.values(x.promises).filter(p=>p.status==='open').length+'. '+rhythmReport644(s,x)
 const proof641=(x,k)=>!!x.stage13?.proof[k]
 const audit641=(s,x)=>{
  const a=x.stage13?.audit
  if(!a)return 'Проверка 30 дней не начата. Это необязательный эксперимент для действующих отелей с переданными графиками.'
  return 'Контрольные сутки '+a.days.length+'/30 · ручных вмешательств в '+a.days.filter(d=>d.manual).length+' сутках · дней без полного делегирования '+a.days.filter(d=>!d.delegated).length+' · итог договоров '+a.days.reduce((n,d)=>n+d.net,0)+' RC'+(a.cancelled?' · прервано.':a.days.length===30?' · закончено.':' · продолжается.')
 }
 const audited641=(s,x)=>{const a=x.stage13?.audit;return !!a&&!a.cancelled&&a.days.length===30&&a.days.every(d=>!d.manual&&d.delegated)}
 facts.price641=(s,x,k)=>{
  const a=x.stage13?.audit
  if(k.startsWith('encounter645:'))return encounterOpen645(s,x,k.slice(13))
  if(k.startsWith('encounterReady645:'))return encounterOpen645(s,x,k.slice(18))&&encounterEligible645(s,x,k.slice(18))
  switch(k){
   case 'partner':return personal641(s,x)
   case 'delegate':return available641(s)
   case 'auditing':return !!a&&!a.cancelled&&a.days.length<30
   case 'auditReady':return !a||a.cancelled||a.days.length===30
   case 'auditPass':return audited641(s,x)
   case 'family':return personal641(s,x)&&x.promises['price.evening']?.status==='kept'
   case 'balance':return proof641(x,'restWindow')
   case 'loadHigh644':return (x.stage13?.rhythm?.stress??0)>=40&&(x.stage13?.rhythm?.workDays??0)>=2
   case 'recovered644':return (x.stage13?.rhythm?.recoveryDays??0)>0
   case 'weekly644':return (x.stage13?.rhythm?.days.length??0)>=7
   case 'mixed644':return (x.stage13?.rhythm?.mixedDays??0)>0
   case 'burnout644':return (x.stage13?.rhythm?.stress??0)>=70
   default:return proof641(x,k)
  }
 }
 const f13=k=>F('price641',k)
 function record641(s,x,e,before,shift,delta,emit){
  if(e.kind==='choose636'){
   if(e.id==='price.overload'){
    x.stage13={open:snap640(s,x),energy:s.personal399?.energy??100,proof:{},restDays:[],workDays:[],rhythm:rhythmStart644()}
    if(x.live65?.npc648){x.stage13.npc648=x.live65.npc648;delete x.live65.npc648}
   }
   const t=x.stage13
   if(!t)return
   if(e.id==='price.audit'&&e.choice==='start')t.audit={start:s.day,ids:[...active640(s)],days:[],manual:false,cancelled:false}
   if(e.id==='extra13.auditstop'&&t.audit)t.audit.cancelled=true
   if(e.id==='price.end')x.outlook641={ending:x.done[e.id].variant,priority:x.done['price.priority'].choice,open:t.open,close:snap640(s,x),
    energy:s.personal399?.energy??100,restDays:t.restDays.length,workDays:t.workDays.length,delegated:delegated641(s),audit:t.audit??null,
    promise:x.promises['price.evening']?.status??null,community:x.done['price.community'].choice,rhythm:structuredClone(t.rhythm??rhythmStart644())}
   return
  }
  const t=x.stage13
  if(!t||x.done['price.end'])return
  const p=t.proof,type=e.t,k=e.kind,id=e.id,row=s.log.at(-1)
  const put=key=>{p[key]={day:before.day,text:row?.desc||k||type,delta}}
  const rest=type==='life349'&&(k==='sleep'||k==='explore'&&e.kindOf==='walk')||type==='personal399'&&k==='activity'&&['rest','walk'].includes(id)
  const paid=shift||delta>0&&(type==='journey339'&&k==='mission'||type==='world359'&&k==='daily')
  const manage=['hr249','ops239','hotel519','live319','econ229','network269'].includes(type)
  const travel=type==='life349'&&k==='travel'
  if(rest){put('rest');if(t.restDays.at(-1)!==before.day)t.restDays.push(before.day)}
  if(paid){put('paid');if(t.workDays.at(-1)!==before.day)t.workDays.push(before.day)}
  // A day's score is computed once from successful native operations, not dialogs.
  const r=t.rhythm??=rhythmStart644()
  if(!r.pending||r.pending.day!==before.day)r.pending={day:before.day,work:false,rest:false}
  if(paid||manage)r.pending.work=true
  if(rest)r.pending.rest=true
  if(type==='day'){
   const {day,work,rest:recovery}=r.pending
   if(r.days.at(-1)?.day!==day){
    const change=work?(recovery?2:10):(recovery?-10:0)
    r.stress=Math.max(0,Math.min(100,r.stress+change))
    if(work)r.workDays++
    if(recovery)r.recoveryDays++
    if(work&&recovery)r.mixedDays++
    r.days.push({day,work,recovery,stress:r.stress})
   }
   r.pending=null
  }
  if(travel)put('travel')
  if(type==='hr249'&&k==='delegate'&&e.value)put('delegation')
  if(type==='bank279'&&['pay','deposit','withdraw','recover','restructure'].includes(k))put('bank')
  if(type==='personal399'&&k==='study')put('study')
  if(type==='life349'&&['buyHome','renovate639','furnish639'].includes(k))put('home')
  if(type==='grace199'&&k==='visit')put('visit')
  if(x.done['price.health']&&(rest||paid||travel||manage))put('healthAction')
  if(x.done['price.rest']&&(rest||paid||travel)){
   put('window')
   if(rest||travel)put('restWindow')
  }
  if(x.done['price.community']&&(rest||paid||travel||type==='grace199'&&k==='visit'))put('community')
  if(x.promises['price.evening']?.status==='open'){
   if(rest)t.promiseRest=before.day
   if(paid||manage)t.promiseWork=before.day
   if(type==='day'&&t.promiseRest===before.day&&t.promiseWork!==before.day)emit([['keep','price.evening']],'price.promise',before.day)
  }
  const a=t.audit
  if(!a||a.cancelled||a.days.length>=30)return
  if(manage)a.manual=true
  if(type==='day'&&before.day>=a.start){
   const active=active640(s)
   a.days.push({day:before.day,manual:a.manual,delegated:a.ids.every(id=>active.includes(id)&&book640(s)[id].hr249?.delegate)&&active.every(id=>a.ids.includes(id)),
    net:(s.econ229?.last||[]).filter(r=>a.ids.includes(r.id)).reduce((n,r)=>n+(r.amount||0),0)})
   a.manual=false
  }
 }
 price13('overload','Слишком много дел','lexi',[
  V('busy',[load641,network640,'Лекси · У тебя в телефоне пять непрочитанных разговоров. Что из этого действительно должен решить ты?'],[O('review','Разобрать нагрузку','Сначала посмотрим, что можно передать.'),O('life','Проверить личные планы','Лекси · Давай начнём не с таблицы.')],eligible('hotel')),
  V('independent',[load641,'Лекси · Необязательно руководить компанией, чтобы уставать. Какая часть дня у тебя остаётся своей?'],[O('review','Разобрать нагрузку','Посмотрим на свой распорядок.'),O('life','Оставить время себе','Новых расходов нет.')])])
 price13('promise','Обещание близкому','lexi',[
  V('couple',['Марина · Давно мы не проводили вечер без рабочих звонков. Только не обещай, если не получится.'],[
   O('evening','До завтра оставлю нам вечер','Погуляй или отдохни в один из двух дней и закончи день без рабочей смены или ручных операций с отелем.',
    ['promise','price.evening',{who:'marina',title:'Вечер без работы',days:1,kept:[B('marina',{trust:2,closeness:2},'Сдержал обещание о свободном вечере.')],broken:[B('marina',{trust:-2,resentment:1},'Обещал свободный вечер, но так и не пришёл.')]}]),
   O('later','Сейчас не могу обещать','Марина · Лучше честно, чем в очередной раз ждать.',B('marina',{respect:1},'Заранее предупредил о планах.'))],f13('partner')),
  V('independent',['Артём · Если появится окно, дай знать. Не хочется опять собираться в последнюю минуту.'],[O('later','Пока без обязательств','Оставим планы гибкими.'),O('own','Сначала разберусь со своим временем','Лекси · Это тоже нормальное решение.')])])
 price13('health','Проверка организма','relex',[load641,'Релекс · Это не медицинский диагноз. В игре можно посмотреть энергию и выбрать нагрузку. Что сделаешь сегодня?'],[
  O('rest','Восстановить силы','Открой прогулку или отдых, затем вернись к истории.'),
  O('work','Сначала выполнить конкретное дело','Подойдёт оплаченная смена, поручение или действие с гостиницей.'),
  O('travel','Сменить обстановку','Подойдёт поездка или бесплатная прогулка.')])
 price13('delegate','Кому передать работу','sergey',[
  V('business',[network640,load641,'Сергей · Переданный график — не то же самое, что полностью автоматический отель. Назначение, полномочия и закупки проверяются отдельно.'],[
   O('team','Проверить руководителей в штабе','Делегирование происходит только в штатном разделе.'),
   O('self','Пока отвечать самому','Это решение не меняет штат.')],eligible('hotel')),
  V('life',[load641,'Сергей · Не у всех есть команда. Что из повседневных дел можно убрать из расписания?'],[O('self','Оставить одну важную задачу','Новых обязанностей нет.'),O('pause','Сделать перерыв','Смена не назначена.')])],null,[f13('healthAction')])
 price13('friends','Старые друзья','artem',[
  V('strain',['Артём · Мы давно не виделись. Иногда кажется, что ты вспоминаешь обо мне только когда нужен маршрут.'],[O('listen','Выслушать','Артём оценил, что разговор не превратился в спор.',B('artem',{respect:1},'Выслушал старого друга.')),O('distance','Не обещать больше, чем могу','Артём · Договорились.')],['relation','artem','resentment',2]),
  V('warm',['Артём · Помнишь поездку? Мне хочется повторить не маршрут, а то ощущение, когда никто никуда не спешил.'],[O('listen','Вспомнить хорошие моменты','Разговор записан в память.',B('artem',{sympathy:1},'Вспомнил совместные впечатления.')),O('later','Вернуться к планам позже','Артём · Как будет время.')])])
 price13('offer','Крупное предложение','denis',[cash640,network640,'Денис · Есть идея расширения. Сначала спроси себя, сколько времени и денег она реально потребует.'],[
  O('study','Изучить цифры без подписания','Предложение не является сделкой.'),
  O('pass','Не расширяться сейчас','Новые обязательства не возникли.')])
 price13('conflict','Конфликт интересов','sergey',[flow640,scope640,'Сергей · Если работа потребует ещё одного вечера, что будем переносить?'],[
  O('work','Договориться о рабочем окне','Проверь календарь и обещания.'),
  O('boundary','Ограничить рабочее время','Границы сохранены в истории.'),
  gate(O('release','Заранее отменить обещание','Марина знает об изменении планов.',['release','price.evening'],B('marina',{respect:1},'Заранее предупредил.')),['promise','price.evening','open'])])
 price13('home','Дом мечты','lexi',[cash640,assets640,'Лекси · Дом — это не только цена. Нужно ли тебе больше пространства или сначала свободное время?'],[
  O('keep','Оставить жильё как есть','Ничего не продано и не куплено.'),
  O('improve','Рассмотреть обустройство','Покупки и ремонт выполняются в разделе жилья.'),
  O('save','Сначала накопить','Цель не переводит деньги автоматически.')])
 price13('betrayal','Сомнения в партнёре','denis',[
  V('broken',['Денис · Мы не закрыли прошлый вопрос. Мне важно понять, будем ли дальше работать по договорённостям.'],[O('talk','Сверить факты, а не обвинять','Разговор сохранён.',B('denis',{respect:1},'Предложил сверить договорённости.')),O('pause','Приостановить обсуждение','Действующие договоры не расторгнуты.')],['promise','venture.report','broken']),
  V('clear',['Денис · Кто-то сказал, что мы уже стали совладельцами. Нет: мы пока обменивались расчётами. Давай не строить планы на чужих деньгах.'],[O('clarify','Отделить договорённости от собственности','Новых долей и денег нет.',B('denis',{respect:1},'Уточнил реальные обязательства.')),O('pause','Не обсуждать новый проект','Ничего не изменилось в собственности.')])])
 price13('rest','Время для себя','lexi',[load641,'Лекси · Выбери не обещание, а действие. Прогулка, поездка или работа — решать тебе.'],[
  O('off','Выйти на прогулку','Выполни прогулку или отдых.'),
  O('trip','Съездить в другой район','Поездка оплачивается по обычным правилам.'),
  O('work','Закончить важную работу','Выполни оплаченный заказ или смену.')])
 price13('truth','Разговор начистоту','lexi',[
  V('family',['Марина · Мне важно не сколько ты зарабатываешь, а могу ли я рассчитывать на твои слова.',load641],[O('honest','Обсудить реальный график','Марина оценила прямой разговор.',B('marina',{respect:1},'Обсудил реальный график.')),O('space','Попросить личное пространство','Не меняет статус отношений автоматически.')],f13('partner')),
  V('solo',['Лекси · Бывает, что человек сам себе ставит слишком много задач. Что оставишь в расписании?'],[O('honest','Оставлю время на важное','Решение сохранено.'),O('space','Пока не менять распорядок','Новых обязательств нет.')])],null,[f13('window')])
 price13('audit','Тридцать дней без ручного управления','sergey',[network640,audit641,'Сергей · Проверим не обещание, а тридцать реально закрытых суток. Ручная операция или утрата делегирования будет видна в отчёте. Можно отказаться.'],[
  gate(O('start','Начать контрольный период','В течение 30 игровых суток занимайся своими делами. Управленческие вмешательства будут отмечены.'),f13('delegate')),
  O('skip','Не проводить 30-дневный эксперимент','Никакой фиктивной автоматизации и прибыли.')])
 price13('community','Общественный проект','artem',[audit641,'Артём · У набережной обсуждают, как сделать прогулку удобнее. Можно пройти маршрут и записать наблюдения, а можно не брать новую задачу.'],[
  O('inspect','Осмотреть район или объект','Пройди маршрут, посети объект или выполни доступное поручение. Это осмотр, не пожертвование.'),
  O('pass','Не брать новый проект','Деньги не списаны, обязательства не возникли.')],[f13('auditReady')])
 price13('priority','Новые приоритеты','lexi',[load641,'Лекси · Что ты хочешь сохранить на следующем этапе жизни?'],[
  O('balance','Баланс и свободное время','Запишем намерение.'),
  O('family','Близкие люди','Без обязательного создания семьи.'),
  O('delegate','Команда и делегирование','Полномочия учитываются только по факту.'),
  O('career','Профессиональное развитие','Доход определяется реальной работой.'),
  O('travel','Путешествия','Маршруты остаются добровольными.'),
  O('reset','Спокойный новый этап','Все имеющиеся активы и долги сохранены.')],[OR(D('price.community','pass'),f13('community'))])
 const lifeReport641=(s,x)=>{const p=x.stage13;return 'С начала главы: кошелёк '+p.open.cash+' → '+s.cash+' RC · энергия '+p.energy+' → '+(s.personal399?.energy??100)+' · дней с отдыхом '+p.restDays.length+' · дней с оплаченной работой '+p.workDays.length+'. Изменение кошелька не равно прибыли. '+encounterReport645(s,x)+(calendarOn647(x)?' '+calendarSummary647(s,x):'')+(longOn649(x)?' '+longReport649(s,x):'')}
 const finish641=(id,title,line,...terms)=>V(id,[title,line,lifeReport641,cash640,audit641],[O('next','Продолжить жизнь','Итог сохранён. Глава 14 откроется после следующего обновления.')],...terms)
 price13('end','Итоговый жизненный отчёт','relex',[
  finish641('delegated','Команда вместо ручного контроля','Тридцать суток завершились без зарегистрированных ручных операций и потери делегирования.',D('price.priority','delegate'),f13('auditPass')),
  finish641('family','Время для близких','Обещанный свободный вечер действительно состоялся.',D('price.priority','family'),f13('family')),
  finish641('career','Уверенная карьера','После начала главы выполнена оплаченная работа.',D('price.priority','career'),f13('paid')),
  finish641('travel','Свободный путешественник','После начала главы состоялась поездка.',D('price.priority','travel'),f13('travel')),
  finish641('balance','Баланс','В запланированное окно действительно состоялись отдых или поездка.',D('price.priority','balance'),f13('balance')),
  finish641('reset','Новый этап','Не все планы подтверждены поступками. Опыт, деньги, имущество и отношения остаются с тобой.')])
 // Optional episodes: distinguish verified receipts from a conversation.
 const side13=(key,title,who,lines,options,...terms)=>task(13,'extra13.'+key,title,[who],[D('price.overload'),...terms],[V('base',[lines].flat(),options)])
 const receipt13=(key,title,who,k,line)=>side13(key,title,who,[line,(s,x)=>{const p=x.stage13.proof[k];return 'День '+p.day+' · '+p.text+' · '+p.delta+' RC.'}],[O('review','Сверить с журналом','Факт сохранён, повторной выплаты нет.')],f13(k))
 receipt13('walk','Прогулка без звонков','lexi','rest','Отдых или прогулка зарегистрированы.')
 receipt13('work','Рабочая нагрузка','sergey','paid','Выполнена оплаченная работа.')
 receipt13('trip','Смена обстановки','artem','travel','Переезд зарегистрирован штатным транспортом.')
 receipt13('team','Передача графика','sergey','delegation','Действие кадровой системы зафиксировано.')
 receipt13('bank','Финансовая передышка','denis','bank','Банковская операция уже проведена.')
 receipt13('course','Время на обучение','sergey','study','Курс отмечен в игровом журнале.')
 receipt13('house','Обустройство дома','lexi','home','Операция жилья зарегистрирована.')
 receipt13('object','Осмотр объекта','denis','visit','Посещение объекта зарегистрировано.')
 side13('cash','Проверка резерва','relex',[cash640,flow640,scope640],[O('review','Сверить обязательства','Просмотр не меняет деньги.')])
 side13('agenda','Что в календаре','lexi',load641,[O('review','Сверить планы','Обещания продолжают действовать.')])
 side13('friend','Время на друзей','artem','Артём · Можно увидеться без дорогой программы.',[O('answer','Оставить приглашение открытым','Новая встреча пока не назначена.')],D('price.friends'))
 side13('bounds','Личные границы','marina','Марина · Не хочу, чтобы ты соглашался только из чувства вины.',[O('answer','Обсудить границы','Договорённость о статусе не изменена.')],D('price.truth'),f13('partner'))
 side13('proposal','Второй взгляд на сделку','denis',[network640,cash640],[O('review','Не подписывать без расчёта','Нет финансовой операции.')],D('price.offer'))
 side13('homeplan','Планы по дому','lexi',assets640,[O('review','Сравнить с текущим жильём','Ничего не приобретено.')],D('price.home'))
 side13('trust','Разбор обещаний','denis','Денис · Давай сначала проверим, какие договорённости действительно действуют.',[O('review','Открыть список обязательств','Новых обещаний нет.')],D('price.betrayal'))
 side13('evening','Свободный вечер состоялся','marina','Марина · Спасибо, что оставил вечер нам.',[O('answer','Вспомнить этот вечер','Обещание уже закрыто.')],['promise','price.evening','kept'])
 side13('repair','Разговор после несдержанного слова','marina','Марина · Мне важно, чтобы следующий план был реальным.',[O('answer','Признать ошибку','Марина услышала объяснение.',B('marina',{resentment:-1},'Признал несдержанное обещание.'))],['promise','price.evening','broken'])
 side13('auditstop','Прервать контрольный период','sergey',audit641,[O('stop','Прервать эксперимент','Накопленные результаты останутся, успешный аудит не засчитан.')],D('price.audit','start'),f13('auditing'))
 side13('auditreport','Отчёт контрольного периода','sergey',audit641,[O('review','Сверить результат','Награда не начисляется повторно.')],D('price.audit','start'),f13('auditReady'))
 receipt13('community','Наблюдения в районе','artem','community','Действие после выбора общественного проекта зафиксировано.')

 // 64.4 · Five additional chapter-13 scenes. Eligibility is replayable and no extra cash is granted.
 side13('latecall','Рабочий звонок после тяжёлых дней','sergey',[rhythmReport644,'Сергей · После нескольких рабочих дней подряд нужно договориться, какие вопросы действительно не могут ждать.'],[
  O('protect','Обозначить границы','Сергей услышал твою позицию. Передача полномочий выполняется отдельно.',B('sergey',{respect:1},'Обсудил границы рабочих звонков.')),
  O('available','Оставаться на связи','Это договорённость, а не новый рабочий контракт.')],f13('loadHigh644'))
 side13('hobby','Вернуться к увлечениям','max',[rhythmReport644,'Максим · Ты уже выделил время на восстановление. Может, пора вспомнить, чем тебе нравится заниматься вне работы?'],[
  O('own','Оставить увлечение личным','Факт отдыха сохранён, повторного восстановления нет.'),
  O('share','Поделиться планами с Максимом','Максим оценил, что разговор не только о делах.',B('max',{sympathy:1},'Поделился планами отдыха.'))],f13('recovered644'))
 side13('weekcheck','Неделя в цифрах','lexi',[rhythmReport644,'Лекси · Простое ожидание не считается восстановлением. Сверь рабочие дни с реальными прогулками и отдыхом.'],[
  O('review','Сверить неделю','Просмотр не меняет деньги или нагрузку.'),
  O('plan','Выделить время на отдых','Намерение сохранено; индекс изменится после действий и закрытия суток.')],f13('weekly644'))
 side13('mixed','Рабочий день с перерывом','artem',[rhythmReport644,'Артём · Хорошо, когда даже в рабочем дне остаётся время для себя.'],[
  O('repeat','Попробовать сохранить такой ритм','Никаких автоматических выплат или восстановления.'),
  O('flexible','Оставить график гибким','Новых обязательств нет.')],f13('mixed644'))
 side13('burnout','Сигнал высокой нагрузки','relex',[rhythmReport644,'Релекс · Это условный игровой показатель, не диагноз. Несколько дней работы без отдыха повысили индекс.'],[
  O('pause','Запланировать восстановление','Воспользуйся штатным отдыхом и закрой сутки; сам разговор индекс не уменьшает.'),
  O('review','Проверить рабочие обязательства','Договоры и деньги не изменены.')],f13('burnout644'))



 // 64.5 · Optional contextual encounters. The native promise engine remains authoritative.
 const encounters645=[
  {key:'recovery',who:'max',title:'Выходной, который ты откладывал',line:'Максим · Давно откладываешь время для себя. Договоримся, что сегодня или в ближайшие два дня ты действительно отдохнёшь?',action:'Выполни штатный отдых или прогулку. Это забота о себе, не встреча с NPC.',kind:'rest',eligible:()=>true},
  {key:'paidwork',who:'sergey',title:'Нужен человек на подмену',line:'Сергей · Есть возможность заработать. Возьмёшь конкретное поручение или смену?',action:'Получи фактическую оплату за смену или поручение. Сумма определяется обычной экономикой.',kind:'paid',eligible:s=>!!s.career?.role||!!s.journey330?.path},
  {key:'friendwalk',who:'artem',title:'Старый маршрут у моря',line:'Артём · Помнишь, как мы обсуждали город? Пройдись по знакомому району и расскажи, что изменилось.',action:'Выполни прогулку в текущем районе через обычное действие карты.',kind:'walk',eligible:()=>true},
  {key:'course',who:'sergey',title:'Шанс освоить новое',line:'Сергей · Раз уж ты распределяешь своё время, можно вложить часть в квалификацию, а не только в работу.',action:'Пройди доступный штатный курс. Стоимость списывается только при оплате курса.',kind:'study',eligible:s=>!!s.personal399&&s.cash>=1400&&Object.values(s.personal399.skills||{}).some(v=>v<3)},
  {key:'trip',who:'david',title:'Смена обстановки',line:'Давид · Не обязательно уезжать далеко. Если есть свободный бюджет, выбери новый маршрут.',action:'Совершить фактический переезд через транспорт. Стоимость зависит от маршрута.',kind:'travel',eligible:s=>s.cash>=2000},
  {key:'marina',who:'marina',title:'Вечер без работы',line:'Марина · Я не прошу подарков. Просто хочу, чтобы у тебя остался хотя бы один свободный день.',action:'После принятия обещания отдохни или погуляй и закончи день без оплаченной работы или ручных операций с отелем.',kind:'evening',eligible:(s,x)=>personal641(s,x)},
  {key:'repay',who:'denis',title:'Обязательства не исчезают',line:'Денис · Прежде чем брать новые проекты, проверь старые обязательства. Готов сделать реальный платёж?',action:'Проведи оплату существующего банковского или операционного долга. Просмотр графика не считается.',kind:'debt',eligible:s=>{const b=bank279Summary(s);return s.cash>0&&(b.debt>0||b.operatingDebt>0)}},
  {key:'delegate',who:'sergey',title:'Передай хотя бы один график',line:'Сергей · Ты не обязан лично составлять каждую смену. Проверь, готов ли кто-то из руководителей принять полномочия.',action:'Передай график через кадровую систему действующего отеля. Сначала назначь подходящего руководителя, если нужно.',kind:'delegate',eligible:s=>active640(s).some(id=>!book640(s)[id].hr249?.delegate)},
  {key:'tariff',who:'denis',title:'Тарифы требуют пересмотра',line:'Денис · Посмотри на спрос и сезон. Если старый тариф уже не подходит, измени его осознанно.',action:'Измени цену в действующем отеле штатным управленческим действием. Это не гарантия роста прибыли.',kind:'tariff',eligible:s=>active640(s).length>0},
  {key:'visit',who:'david',title:'Посмотри на объект своими глазами',line:'Давид · Не все решения стоит принимать по таблице. Если появится возможность, осмотри объект.',action:'Посети доступную гостиничную зону через штатный осмотр. Приглашение не выдаёт право управления.',kind:'visit',eligible:()=>true},
  {key:'home',who:'anna',title:'Дом, в который хочется возвращаться',line:'Анна · Если есть своё жильё и свободные деньги, можно сделать его удобнее. Не обязательно покупать новое.',action:'Оплати доступный ремонт или обустройство собственного жилья. Используется обычная стоимость операции.',kind:'home',eligible:s=>s.cash>=6000&&life349State(s).homes.includes(place(s))},
  {key:'spa',who:'anna',title:'Отдохнуть в SPA',line:'Анна · Если бюджет позволяет, выбери настоящее посещение SPA, а не очередной разговор об отдыхе.',action:'Оплати и используй доступную SPA-услугу через штатную гостиничную карточку.',kind:'spa',eligible:s=>s.cash>=3000&&!!s.journey330?.lastStay}
 ]
 // 64.6 · Explicit opt-in preserves the original 64.5 encounter sequence during replay.
 const load646=x=>x.stage13?.rhythm?.stress??0
 const extended646=[
  {key:"fullrest",who:"max",title:"Восстановление после перегрузки",line:"Не бери ещё одну смену. Проведи свободный день.",action:"Заверши сутки с отдыхом и без ручной работы.",kind:"evening",eligible:(s,x)=>load646(x)>=70,pressure:true},
  {key:"marinabound",who:"marina",title:"Границы рабочего времени",line:"Мне важно, чтобы наши планы не исчезали из-за работы.",action:"Закрой день с отдыхом и без работы.",kind:"evening",eligible:(s,x)=>personal641(s,x)&&load646(x)>=60,pressure:true},
  {key:"quietmorning",who:"artem",title:"Утро без совещаний",line:"Вместо рабочих звонков выйди на прогулку.",action:"Проведи бесплатную прогулку и закрой день без работы.",kind:"evening",eligible:(s,x)=>load646(x)>=40,pressure:true},
  {key:"staffrelief",who:"sergey",title:"Снять часть нагрузки с владельца",line:"Пусть руководитель отвечает за график, а ты проверишь результат.",action:"Включи делегирование действующего отеля.",kind:"delegate",eligible:(s,x)=>load646(x)>=40&&active640(s).some(id=>!book640(s)[id].hr249?.delegate),pressure:true},
  {key:"recovermeal",who:"anna",title:"Обед без спешки",line:"Нормальный обед — не роскошь. Выдели на него время.",action:"Используй полноценный обед в разделе личных действий.",kind:"native",eligible:s=>!!s.personal399&&s.cash>=300,match:(s,e)=>e.t==='personal399'&&e.kind==='activity'&&e.id==='meal'},
  {key:"gym",who:"max",title:"Возвращение к тренировкам",line:"Если есть силы, вспомни свою обычную тренировку.",action:"Выполни штатную тренировку, 250 RC.",kind:"native",eligible:s=>!!s.personal399&&s.cash>=250,match:(s,e)=>e.t==='personal399'&&e.kind==='activity'&&e.id==='gym'},
  {key:"stretch",who:"max",title:"Движение без расходов",line:"Не обязательно покупать абонемент: сделай лёгкую разминку.",action:"Выполни лёгкую разминку в личном разделе.",kind:"native",eligible:s=>!!s.personal399,match:(s,e)=>e.t==='personal399'&&e.kind==='activity'&&e.id==='walk'},
  {key:"sleep",who:"anna",title:"Ночь без рабочих задач",line:"Выбери нормальное место для ночлега вместо очередной суеты.",action:"Выполни штатное действие ночлега.",kind:"native",eligible:s=>!!s.journey330?.path&&s.cash>=1500,match:(s,e)=>e.t==='life349'&&e.kind==='sleep'},
  {key:"coast",who:"artem",title:"Прогулка по Адлеру",line:"Загляни к морю, если будешь в Адлере.",action:"Совершить прогулку в Адлере.",kind:"native",eligible:s=>place(s)==='adler',match:(s,e)=>e.t==='life349'&&e.kind==='explore'&&e.kindOf==='walk'&&place(s)==='adler'},
  {key:"mountainwalk",who:"david",title:"Горный воздух",line:"Если уже в горах, не проводи весь день в делах.",action:"Совершить прогулку в горном регионе.",kind:"native",eligible:s=>place(s)==='mountain',match:(s,e)=>e.t==='life349'&&e.kind==='explore'&&e.kindOf==='walk'&&place(s)==='mountain'},
  {key:"sochiwalk",who:"artem",title:"Прогулка по центру",line:"Пока ты в Сочи, осмотрись без деловой спешки.",action:"Совершить прогулку в центре Сочи.",kind:"native",eligible:s=>place(s)==='central',match:(s,e)=>e.t==='life349'&&e.kind==='explore'&&e.kindOf==='walk'&&place(s)==='central'},
  {key:"bus",who:"denis",title:"Поездка без лишних затрат",line:"Выбирай автобус, если нет необходимости ехать на такси.",action:"Совершить штатную поездку на автобусе.",kind:"native",eligible:s=>!!s.journey330?.path&&s.cash>=2000,match:(s,e)=>e.t==='life349'&&e.kind==='travel'&&e.mode==='bus'},
  {key:"carcare",who:"david",title:"Проверить автомобиль",line:"Сначала обслужи машину, если она требует ремонта.",action:"Оплатить штатное обслуживание собственного автомобиля.",kind:"native",eligible:s=>!!life349State(s).car&&life349State(s).car.condition<90&&s.cash>=10000,match:(s,e)=>e.t==='life349'&&e.kind==='serviceCar'},
  {key:"restaurant",who:"marina",title:"Ужин вне работы",line:"Если есть доступный ресторан, удели время себе. Не обещай мне встречу, если её нет.",action:"Оплатить ресторанную услугу в отеле.",kind:"native",eligible:(s,x)=>personal641(s,x)&&!!s.journey330?.lastStay&&s.cash>=1200,match:(s,e)=>e.t==='journey339'&&e.kind==='service'&&e.service==='restaurant'},
  {key:"pool",who:"anna",title:"Час у бассейна",line:"Если в отеле открыт бассейн, воспользуйся им.",action:"Оплатить посещение доступного бассейна.",kind:"native",eligible:s=>!!s.journey330?.lastStay&&s.cash>=350,match:(s,e)=>e.t==='journey339'&&e.kind==='service'&&e.service==='pool'},
  {key:"servicecourse",who:"sergey",title:"Навыки сервиса",line:"Сильный сервис начинается с подготовки.",action:"Пройти курс гостеприимства.",kind:"native",eligible:s=>!!s.personal399&&s.personal399.skills.service<3&&s.cash>=1400,match:(s,e)=>e.t==='personal399'&&e.kind==='study'&&e.id==='service'},
  {key:"techcourse",who:"sergey",title:"Техническая квалификация",line:"Знания помогут разговаривать с технической службой предметно.",action:"Пройти курс технической подготовки.",kind:"native",eligible:s=>!!s.personal399&&s.personal399.skills.technical<3&&s.cash>=1400,match:(s,e)=>e.t==='personal399'&&e.kind==='study'&&e.id==='technical'},
  {key:"businesscourse",who:"denis",title:"Учиться управлению",line:"Управление — навык, а не только должность.",action:"Пройти курс продаж и управления.",kind:"native",eligible:s=>!!s.personal399&&s.personal399.skills.business<3&&s.cash>=1400,match:(s,e)=>e.t==='personal399'&&e.kind==='study'&&e.id==='business'},
  {key:"paidshift",who:"sergey",title:"Ответственная смена",line:"Возьми смену только если готов выполнить её сам.",action:"Успешно завершить оплачиваемую штатную смену.",kind:"native",eligible:s=>!!s.career?.role,match:(s,e,b,shift)=>!!shift},
  {key:"gig",who:"denis",title:"Подработка вместо кредита",line:"Если нужно заработать, начни с доступного поручения.",action:"Получить реальную оплату за поручение.",kind:"native",eligible:s=>!!s.journey330?.path,match:(s,e,b,shift,delta)=>delta>0&&(e.t==='journey339'&&e.kind==='mission'||e.t==='world359'&&e.kind==='daily')},
  {key:"training",who:"sergey",title:"Обучение сотрудника",line:"Вложись в квалификацию человека, а не в очередную ручную смену.",action:"Обучить сотрудника штатной кадровой операцией.",kind:"native",eligible:s=>active640(s).some(id=>book640(s)[id].hr249?.people.some(p=>p.skill<3))&&s.cash>=10000,match:(s,e)=>e.t==='hr249'&&e.kind==='train'},
  {key:"promotion",who:"sergey",title:"Новый руководитель",line:"Назначай руководителя только после подготовки.",action:"Повысить подходящего сотрудника через штат.",kind:"native",eligible:s=>active640(s).some(id=>book640(s)[id].hr249?.people.some(p=>p.role===0&&p.skill>=2&&!p.leader)),match:(s,e)=>e.t==='hr249'&&e.kind==='promote'},
  {key:"ads",who:"denis",title:"Скорректировать рекламу",line:"Проверь, соответствует ли рекламная политика спросу.",action:"Изменить рекламную политику действующего отеля.",kind:"native",eligible:s=>active640(s).some(id=>!!book640(s)[id].ops239),match:(s,e,b)=>e.t==='ops239'&&e.kind==='policy'&&e.what==='ads'&&b.policy!==e.value},
  {key:"repairroom",who:"sergey",title:"Восстановить номер",line:"Сначала проверь доступность ремонта и финансовый резерв.",action:"Запустить штатный ремонт номера.",kind:"native",eligible:s=>active640(s).some(id=>!!book640(s)[id].ops239)&&s.cash>=100000&&!econ229State(s).debt,match:(s,e,b,shift,delta)=>e.t==='ops239'&&e.kind==='repair'&&delta<0},
  {key:"reserve",who:"denis",title:"Пополнить финансовый резерв",line:"Если есть свободные средства, отложи часть вместо спонтанных трат.",action:"Сделать реальный банковский вклад.",kind:"native",eligible:s=>!!bank279State(s)&&s.cash>=10000,match:(s,e,b,shift,delta)=>e.t==='bank279'&&e.kind==='deposit'&&delta<0},
  {key:"loanreview",who:"denis",title:"Пересмотреть кредит",line:"Если условия подходят, измени действующий кредит штатной операцией.",action:"Реструктурировать или рефинансировать действующий кредит.",kind:"native",eligible:s=>bank279Summary(s).debt>0,match:(s,e)=>e.t==='bank279'&&['restructure','refinance'].includes(e.kind)},
  {key:"fundreduce",who:"denis",title:"Снизить рыночную нагрузку",line:"Если вложения мешают резерву, сам реши, стоит ли уменьшить позицию.",action:"Продать часть действующего фонда штатной операцией.",kind:"native",eligible:s=>bank279Summary(s).fund>0,match:(s,e,b,shift,delta)=>e.t==='bank279'&&e.kind==='fundSell'&&delta>0},
  {key:"delegatedday",who:"sergey",title:"Проверка самостоятельности команды",line:"Не подменяй руководителя своими действиями. Посмотри, как пройдут сутки.",action:"Закрой день без ручного управления и с сохранённым делегированием.",kind:"delegatedday",eligible:(s,x)=>available641(s)&&load646(x)>=40,pressure:true}
 ]
 const encounterMap645=Object.fromEntries([...encounters645,...extended646].map(q=>[q.key,q]))
 const expansion646=x=>x.done['extra13.extended']?.choice==='enable'
 side13('extended','Новые события и цена перегрузки','lexi',
  ['Лекси · Включить расширенный режим главы? Появятся 28 новых контекстных событий, предупреждения о накопленной нагрузке и более значимые обязательства.','Это необязательно. Старые игровые журналы сохраняют прежнюю последовательность событий.'],
  [O('enable','Включить расширенный режим','Новые события доступны. Существующее приглашение не меняется.'),O('keep','Оставить прежний режим','Сохраняется исходный набор событий.')],N(D('price.end')))
 function pressure646(s,x,e,before,emit){
  if(!expansion646(x)||x.done['price.end']||e.t!=='day')return
  const t=x.stage13,r=t.rhythm,day=r?.days.at(-1)
  if(!day||day.day!==before.day)return
  const p=t.pressure646??={high:false,episodes:0,highDays:0,workUnderPressure:0,recoveryDays:0,history:[]}
  if(day.stress>=70){
   p.highDays++;if(day.work&&!day.recovery)p.workUnderPressure++
   if(!p.high){
    p.high=true;p.episodes++;p.history.push({day:day.day,kind:'high',stress:day.stress})
    emit([message('sergey','Нагрузка высока. Не бери лишних обязательств; проверь график и делегирование.'),message('artem','Не забывай оставить свободный день. Отказ от нового приглашения не штрафуется.')],'price.pressure646',day.day)
   }
  }
  if(p.high&&day.recovery&&!day.work)p.recoveryDays++
  if(p.high&&day.stress<=40){
   p.high=false;p.history.push({day:day.day,kind:'recovered',stress:day.stress})
   emit([message('sergey','Индекс нагрузки снизился благодаря реальным действиям. Можно снова оценить рабочие планы.')],'price.pressure646',day.day)
  }
 }
 const encounterState645=x=>x.stage13?.encounters
 const encounterEntry645=x=>{const q=encounterState645(x);return q?.active?q.history.at(-1):null}
 const encounterPromise645=key=>'price.encounter.'+key
 const encounterEligible645=(s,x,key)=>!!encounterMap645[key]?.eligible(s,x)
 const encounterOpen645=(s,x,key)=>{const a=encounterEntry645(x);return !x.done['price.end']&&a?.key===key&&a.status==='offered'&&s.day<=a.expires}
 const encounterReport645=(s,x)=>{
  const q=encounterState645(x)
  if(!q)return 'Контекстные события пока не открыты.'
  const a=encounterEntry645(x)
  return 'Приглашений '+q.history.length+' · выполнено '+q.history.filter(v=>v.status==='kept').length+' · нарушено '+q.history.filter(v=>v.status==='broken').length+' · отказов '+q.history.filter(v=>v.status==='declined').length+(a?' · текущее: '+encounterMap645[a.key].title+'.':'.')+(x.stage13?.pressure646?' · периодов высокой нагрузки '+x.stage13.pressure646.episodes+' · рабочих суток без восстановления при высокой нагрузке '+x.stage13.pressure646.workUnderPressure+'.':'')
 }
 function record645(s,x,e,before,shift,delta,emit){
  const t=x.stage13;if(!t)return
  const q=t.encounters??={active:null,history:[]}
  const a=encounterEntry645(x)
  const finish=(row,status,day)=>{row.status=status;row.closed=day;q.active=null}
  if(e.kind==='choose636'){
   if(e.id==='price.end'){
    if(a?.status==='offered')finish(a,'chapterClosed',s.day)
    if(x.outlook641){x.outlook641.encounters=structuredClone(q);if(t.pressure646)x.outlook641.pressure646=structuredClone(t.pressure646)}
    return
   }
   if(!a||e.id!=='event13.'+a.key||a.status!=='offered')return
   if(e.choice==='decline'){finish(a,'declined',s.day);return}
   if(e.choice==='accept'){
    a.status='accepted';a.accepted=s.day
    if(['evening','delegatedday'].includes(encounterMap645[a.key].kind)&&t.rhythm?.pending?.work)a.workDay=s.day
   }
   return
  }
  pressure646(s,x,e,before,emit)
  const type=e.t,k=e.kind,id=e.id
  const rest=type==='life349'&&(k==='sleep'||k==='explore'&&e.kindOf==='walk')||type==='personal399'&&k==='activity'&&['rest','walk'].includes(id)
  const paid=shift||delta>0&&(type==='journey339'&&k==='mission'||type==='world359'&&k==='daily')
  const manage=['hr249','ops239','hotel519','live319','econ229','network269'].includes(type)
  if(a?.status==='accepted'){
   const def=encounterMap645[a.key],p=x.promises[encounterPromise645(a.key)]
   if(p?.status!=='open'){finish(a,p?.status||'cancelled',s.day)}
   else{
    let done=false
    if(def.match)done=def.match(s,e,before,shift,delta)
    else switch(def.kind){
     case 'delegatedday':
      if(paid||manage)a.workDay=before.day
      done=type==='day'&&a.workDay!==before.day&&available641(s);break
     case 'rest':done=rest;break
     case 'paid':done=paid;break
     case 'walk':done=type==='life349'&&k==='explore'&&e.kindOf==='walk';break
     case 'study':done=type==='personal399'&&k==='study';break
     case 'travel':done=type==='life349'&&k==='travel';break
     case 'evening':
      if(rest)a.restDay=before.day
      if(paid||manage)a.workDay=before.day
      done=type==='day'&&a.restDay===before.day&&a.workDay!==before.day;break
     case 'debt':done=delta<0&&(type==='bank279'&&k==='pay'||type==='econ229'&&k==='payDebt');break
     case 'delegate':done=type==='hr249'&&k==='delegate'&&e.value===true&&book640(s)[id]?.hr249?.delegate===true;break
     case 'tariff':done=type==='ops239'&&k==='policy'&&e.what==='price'&&before.policy!==e.value;break
     case 'visit':done=type==='grace199'&&k==='visit';break
     case 'home':done=type==='life349'&&['renovate639','furnish639'].includes(k)&&delta<0;break
     case 'spa':done=type==='journey339'&&k==='service'&&e.service==='spa';break
    }
    if(done&&before.day>=a.accepted&&before.day<=p.due){
     emit([['keep',encounterPromise645(a.key)]],'event13.'+a.key,before.day)
     a.receipt={day:before.day,type,kind:k??null,delta};finish(a,'kept',before.day)
    }else if(type==='day'&&s.day>p.due)finish(a,'broken',s.day)
   }
  }else if(a?.status==='offered'&&type==='day'&&s.day>a.expires)finish(a,'expired',s.day)
  if(type!=='day'||x.done['price.end']||q.active||(t.rhythm?.days.length??0)<2)return
  const last=q.history.at(-1)
  if(last&&s.day<(last.closed??last.offered)+2)return
  const used=new Set(q.history.map(v=>v.key))
  const pool=expansion646(x)?[...encounters645,...extended646]:encounters645
  const candidates=pool.filter(v=>!used.has(v.key)&&encounterEligible645(s,x,v.key))
  if(!candidates.length)return
  const urgent=expansion646(x)&&load646(x)>=70?candidates.filter(v=>v.pressure):[]
  const def=urgent[0]||(!q.history.length?candidates[0]:candidates[(s.day*17+q.history.length*7)%candidates.length])
  q.active=def.key;q.history.push({key:def.key,offered:s.day,expires:s.day+2,status:'offered'})
 }
 for(const def of [...encounters645,...extended646]){
  const key=def.key,who=def.who
  task(13,'event13.'+key,def.title,[who],[D('price.overload'),f13('encounter645:'+key)],[
   V('base',[def.line,def.action,(s,x)=>'Ответить до игрового дня '+encounterEntry645(x).expires+'. После принятия — два следующих дня. Отказ и пропуск приглашения без штрафа.',encounterReport645],[
    gate(O('accept','Принять обязательство','Задача открыта. Условия и срок сохранены в журнале; деньги и награда не начислены.',
     ['promise',encounterPromise645(key),{who,title:def.title,days:2,
      kept:[B(who,def.pressure?{trust:2,respect:1}:{trust:2},'Выполнил обещание: '+def.title+'.')],
      broken:[B(who,def.pressure?{trust:-2,resentment:1}:{trust:-1,resentment:1},'Не выполнил принятое обещание: '+def.title+'.')]}]),f13('encounterReady645:'+key)),
    O('decline','Вежливо отказаться','Обязательство не создано. Штрафа нет.')])
  ],'@')
 }

 // 64.7 · Optional, independent daily calendar. Existing journals never enter it implicitly.
 const calendarDefs647=[
  {key:'artemwalk',who:'artem',title:'Прогулка с Артёмом',occupation:'фотосъёмка',days:[1,3,5],kind:'private',region:null},
  {key:'sergeywork',who:'sergey',title:'Рабочий день с Сергеем',occupation:'работа в отеле',days:[0,2,4],kind:'work',region:null},
  {key:'marinawalk',who:'marina',title:'Свободный день для Марины',occupation:'редакционные задачи',days:[1,4,6],kind:'private',region:null,partner:true},
  {key:'denisroute',who:'denis',title:'Маршрут с Денисом',occupation:'экскурсии',days:[0,3,6],kind:'private',region:null},
  {key:'maxbreak',who:'max',title:'Выходной с Максимом',occupation:'работа в мастерской',days:[2,5,6],kind:'private',region:null},
  {key:'annawalk',who:'anna',title:'Прогулка с Анной',occupation:'работа в кинотеатре',days:[0,2,5],kind:'private',region:null},
  {key:'davidwalk',who:'david',title:'День вне рабочих звонков',occupation:'горные маршруты',days:[1,3,6],kind:'private',region:null},
  {key:'kristinawalk',who:'kristina',title:'Свободный день с Кристиной',occupation:'организация мероприятий',days:[2,4,6],kind:'private',region:null}
 ]
 const calendarMap647=Object.fromEntries(calendarDefs647.map(v=>[v.key,v]))
 const calendarOn647=x=>x.done['extra13.calendar']?.choice==='enable'
 const calendarState647=x=>x.stage13?.calendar647
 const appointment647=x=>{const c=calendarState647(x);return c?.active?c.history.at(-1):null}
 const weekday647=day=>((day%7)+7)%7
 const nextDate647=(def,day,x)=>{for(let i=1;i<=21;i++)if(def.days.includes(weekday647(day+i))&&(!x.live65||!reserved65(x,day+i)&&free651(x,def.who,day+i)))return day+i;throw Error('Нет даты в графике')}
 const calendarOpen647=(s,x,key,status)=>{const a=appointment647(x);return calendarOn647(x)&&!x.done['price.end']&&a?.key===key&&a.status===status&&s.day<a.target}
 const calendarSummary647=(s,x)=>{
  const c=calendarState647(x)
  if(!c)return 'Календарь пока не включён.'
  return 'Назначено '+c.history.filter(a=>a.accepted!=null).length+' · выполнено '+c.history.filter(a=>a.status==='kept').length+' · конфликтов '+c.history.filter(a=>a.status==='conflict').length+' · пропусков '+c.history.filter(a=>a.status==='missed').length+' · отмен '+c.history.filter(a=>a.status==='cancelled').length+'.'
 }
 const calendarDetails647=(s,x)=>{
  const a=appointment647(x),def=calendarMap647[a.key]
  return profiles[def.who].name+' · игровой день '+a.target+' · район: '+lifeName(a.region)+'. '+(def.kind==='private'?'В назначенный день нужна прогулка в этом районе и отсутствие оплаченной работы или ручного управления.':'В назначенный день нужна оплаченная смена, поручение или реальная операция управления. Не требуется платить за встречу.')+' Итог при закрытии суток.'
 }
 facts.calendar647=(s,x,k)=>{
  const [mode,key]=k.split(':')
  if(mode==='offer')return calendarOpen647(s,x,key,'offered')&&(!x.live65||!reserved65(x,appointment647(x).target))
  if(mode==='booked')return calendarOpen647(s,x,key,'booked')
  if(mode==='report')return !!calendarState647(x)?.history.some(a=>a.closed!=null)
  return false
 }
 const cal647=k=>F('calendar647',k)
 side13('calendar','Календарь друзей и работы','lexi',
  ['Лекси · У каждого персонажа собственные рабочие и свободные дни. Теперь можно согласовывать будущие даты, переносить встречу или заранее отказаться.','График моделируется по семидневному циклу игровых суток, не по часам. Согласованный свободный день конфликтует с реальной работой.'],
  [O('enable','Включить календарь','Новые приглашения придут через смартфон после закрытия суток.'),O('keep','Оставить прежний режим','Старые правила остаются без изменений.')],N(D('price.end')))
 for(const def of calendarDefs647){
  const key=def.key,who=def.who
  task(13,'appointment13.'+key,def.title,[who],[D('price.overload'),cal647('offer:'+key)],[
   V('base',[profiles[who].name+' · У меня уже есть дела: '+def.occupation+'. Предлагаю день, свободный в моём графике.',calendarDetails647,calendarSummary647],[
    O('accept','Записать в календарь','Дата согласована, но встреча ещё не состоялась.'),
    O('decline','Отказаться заранее','Персонаж займётся своими делами. Штрафа нет.')])
  ],'@')
  task(13,'appointment13.move.'+key,'Перенести: '+def.title,[who],[cal647('booked:'+key)],[
   V('base',[calendarDetails647,'Перенос возможен один раз, до наступления назначенного дня. Персонаж предлагает следующий свободный день.'],[
    O('move','Согласовать следующую дату','Старая дата освобождена, новая записана в календарь.')])
  ],'@')
  task(13,'appointment13.cancel.'+key,'Отменить: '+def.title,[who],[cal647('booked:'+key)],[
   V('base',[calendarDetails647,'Предупреди заранее. На назначенную дату персонаж запланирует свои дела.'],[
    O('cancel','Отменить без штрафа','Встреча отменена заранее, отношения не ухудшились.')])
  ],'@')
 }
 function record647(s,x,e,before,shift,delta,emit){
  if(!calendarOn647(x)||!x.stage13)return
  const t=x.stage13,c=t.calendar647??={active:null,history:[]},a=appointment647(x)
  const finish=(row,status,day)=>{row.status=status;row.closed=day;c.active=null}
  if(e.kind==='choose636'){
   if(e.id==='price.end'){
    if(a)finish(a,'chapterClosed',s.day)
    if(x.outlook641)x.outlook641.calendar647=structuredClone(c)
    return
   }
   if(!a)return
   const def=calendarMap647[a.key]
   if(e.id==='appointment13.'+a.key&&a.status==='offered'){
    if(e.choice==='accept'){a.status='booked';a.accepted=s.day;emit([message(def.who,'Дата согласована. '+calendarDetails647(s,x))],'price.calendar647',s.day)}
    else if(e.choice==='decline'){finish(a,'declined',s.day);a.npcPlan=def.occupation}
   }else if(e.id==='appointment13.move.'+a.key&&a.status==='booked'){
    a.previousTarget=a.target;a.target=nextDate647(def,a.target,x);a.moved=s.day
    emit([message(def.who,'Встреча перенесена. '+calendarDetails647(s,x))],'price.calendar647',s.day)
   }else if(e.id==='appointment13.cancel.'+a.key&&a.status==='booked'){
    finish(a,'cancelled',s.day);a.npcPlan=def.occupation
   }
   return
  }
  if(x.done['price.end'])return
  const type=e.t,k=e.kind
  const paid=shift||delta>0&&(type==='journey339'&&k==='mission'||type==='world359'&&k==='daily')
  const manage=['hr249','ops239','hotel519','live319','econ229','network269'].includes(type)
  if(a?.status==='booked'&&before.day===a.target){
   if(paid||manage){a.worked=true;a.workReceipt={day:before.day,type,kind:k??null,delta}}
   if(type==='life349'&&k==='explore'&&e.kindOf==='walk'&&place(s)===a.region){
    a.walked=true;a.walkReceipt={day:before.day,region:place(s),type,kind:k}
   }
   if(type==='day'){
    const def=calendarMap647[a.key],status=def.kind==='private'?(a.worked?'conflict':a.walked?'kept':'missed'):(a.worked?'kept':'missed')
    if(status==='kept'){
     a.receipt=def.kind==='private'?a.walkReceipt:a.workReceipt
     emit([B(def.who,{trust:2,respect:1},'Выполнена договорённость: '+def.title),message(def.who,'Спасибо, что выполнил план в согласованный день.')],'price.calendar647',before.day)
    }else{
     a.npcPlan=def.occupation
     emit([B(def.who,{trust:status==='conflict'?-2:-1,resentment:1},'Договорённость не состоялась: '+def.title),message(def.who,status==='conflict'?'Ты выбрал работу вместо согласованного свободного дня. Я занялся своими делами.':'Не получилось выполнить план. Я продолжил свои дела.')],'price.calendar647',before.day)
    }
    finish(a,status,before.day)
   }
  }else if(a?.status==='offered'&&type==='day'&&s.day>=a.target){
   a.npcPlan=calendarMap647[a.key].occupation;finish(a,'expired',s.day)
  }
  if(type==='day'&&a?.status==='booked'&&s.day===a.target&&!a.reminded){
   a.reminded=s.day
   emit([message(calendarMap647[a.key].who,'Сегодня согласованный день. '+calendarDetails647(s,x))],'price.calendar647',s.day)
  }
  if(type!=='day'||c.active)return
  const last=c.history.at(-1)
  if(last&&s.day<(last.closed??last.offered)+2)return
  const used=new Set(c.history.map(v=>v.key))
  const def=calendarDefs647.find(v=>!used.has(v.key)&&(!v.partner||personal641(s,x)))
  if(!def)return
  if(x.live65&&!relationAllowed650(x,def.who))return
  const target=nextDate647(def,s.day+1,x),region=def.region??place(s)
  c.active=def.key;c.history.push({key:def.key,offered:s.day,target,region,status:'offered'})
  emit([message(def.who,'Предлагаю согласовать игровой день '+target+'. Открой приглашение в смартфоне.')],'price.calendar647',s.day)
 }


 // 64.8 · Observable independent daily plans. Explicit opt-in; no invented movements or cash.
 const npcOn648=x=>!!x.live65||x.done['extra13.npclife']?.choice==='enable'||(!x.done['extra13.npclife']&&x.done['extra13.socialcircle']?.choice==='enable')
 side13('npclife','Личная жизнь друзей','lexi',
  ['В смартфоне можно посмотреть планы восьми знакомых на ближайшие семь игровых дней. Рабочие и свободные дни существуют независимо от тебя.','Согласованные встречи временно заменяют план персонажа; отменённые встречи освобождают день. Это расписание, а не физическое перемещение NPC.'],
  [O('enable','Открыть расписание друзей','Доступно в сообщениях смартфона.'),O('keep','Оставить прежний календарь','Ничего не меняется.')],D('extra13.calendar','enable'),N(D('price.end')))
 function npcDay648(x,day,closed=false){
  const rows=x.stage13?.calendar647?.history||[]
  const people=calendarDefs647.map((def,index)=>{
   const a=rows.find(r=>r.key===def.key&&r.target===day&&r.accepted!=null&&
    (r.status==='booked'||closed&&r.closed===day&&['kept','conflict','missed'].includes(r.status)))
   const free=def.days.includes(weekday647(day))
   const status=a?a.status:free?'free':'busy'
   const plan=a&&['booked','kept'].includes(status)?def.title:free?'личные дела и отдых':def.occupation
   if(!x.live65||a)return {who:def.who,status,plan}
   const profile=profiles[def.who],p=x.live65.people[def.who]
   const busy=free&&(day+index*3)%17===0
   const goal=free&&!busy&&(day+index)%3===0
   return {who:def.who,status:busy?'busy':status,goal,plan:!free?plan:busy?'смена по просьбе коллеги':goal?profile.activity:
    p.mood<=-4?'тихий день дома':(day+index)%2?'личные дела':'отдых в кафе'}
  })
  return {day,people}
 }
 function forecast65(x,start){
  return Array.from({length:7},(_,i)=>{
   const row=npcDay648(x,start+i),group=circle651(x)?.invite
   const alt=x.live65?.alt660
   if(alt?.date?.target===row.day)Object.assign(row.people.find(p=>p.who===alt.who),{status:'booked',plan:alt.date.text})
   if(x.live65?.date?.target===row.day)Object.assign(row.people.find(p=>p.who==='marina'),{status:'booked',plan:x.live65.date.text})
   if(x.live65&&group?.status==='accepted'&&row.day===group.target)
    for(const r of row.people)if(group.people.includes(r.who)){r.status='booked';r.plan=group.text}
   return row
  })
 }
 function record648(s,x,e,before){
  if(!npcOn648(x)||!(x.stage13||x.live65))return
  const t=x.stage13||x.live65,n=t.npc648??={started:s.day,days:0,history:[],forecast:[]}
  if(e.kind==='choose636'&&e.id==='price.end'&&x.outlook641)x.outlook641.npc648=structuredClone(n)
  if(e.t==='day'){
   if(n.history.at(-1)?.day!==before.day){
    n.history.push(npcDay648(x,before.day,true));n.days++
    if(n.history.length>14)n.history.shift()
   }
  }
  if(e.t==='day'||e.kind==='choose636'||e.kind==='social65'||!n.forecast.length){
   n.forecast=forecast65(x,s.day)
  }
 }


 // 64.9 · Optional longitudinal consequences. No invented wages, titles or family status.
 const longOn649=x=>x.done['extra13.longview']?.choice==='enable'
 const long649=x=>x.stage13?.long649
 const longPeople649=['artem','marina','denis','sergey']
 const longTrust649=x=>Object.fromEntries(longPeople649.map(id=>[id,x.npc[id].trust]))
 const longStreak649=(x,test)=>{const a=long649(x)?.weeks||[];return a.length>=2&&a.slice(-2).every(test)}
 const longHeavy649=w=>w.work>=5&&w.restOnly<=1
 const longBalanced649=w=>w.work>=2&&w.restOnly>=2
 const longReport649=(s,x)=>{
  const q=long649(x),w=q?.weeks.at(-1)
  if(!w)return 'Недельный отчёт появится после семи закрытых суток.'
  const p=q.plan
  return 'Неделя '+w.number+' · рабочих суток '+w.work+'/7 · свободных суток с отдыхом '+w.restOnly+'/7 · смен '+w.shifts+' · курсов '+w.studies+' · суток с полным делегированием '+w.delegated+' · изменение кошелька '+w.cashDelta+' RC (не прибыль) · нагрузка '+w.stress+'/100. '+longPeople649.map(id=>profiles[id].name+': доверие '+w.trustStart[id]+' → '+w.trustEnd[id]).join(' · ')+(p?' · план восстановления: '+p.restOnly+'/3 свободных суток, '+({active:'в процессе',kept:'выполнен',missed:'не выполнен',closed:'завершён с главой'}[p.status])+'.':'')
 }
 facts.long649=(s,x,k)=>{
  if(!longOn649(x)||x.done['price.end'])return false
  if(k==='heavy')return longStreak649(x,longHeavy649)
  if(k==='balance')return longStreak649(x,longBalanced649)
  if(k==='result')return ['kept','missed'].includes(long649(x)?.plan?.status)
  return false
 }
 side13('longview','Две недели из твоей жизни','lexi',
  ['Лекси · Один день ещё не определяет твой характер. Давай наблюдать за поступками несколько недель.','Отчёт учитывает только закрытые сутки, реальные смены, отдых, обучение, договоры и доверие. Не начисляет деньги и не меняет профессию.'],
  [O('enable','Включить недельный дневник','Первый отчёт через семь закрытых суток.'),O('keep','Без недельного дневника','Сюжет не блокируется.')],N(D('price.end')))
 side13('longload','Две недели без передышки','sergey',
  ['Сергей · Две недели подряд ты работал минимум пять дней и почти не оставлял свободного времени. Это уже привычка, а не случайность.',longReport649,'Предлагаю семь суток для проверки нового ритма: минимум три дня с реальным отдыхом и без оплаченной работы или ручного управления.'],
  [O('plan','Попробовать неделю восстановления','План проверит поступки; деньги и должность не меняются.'),O('observe','Пока ничего не обещать','Штрафа за отказ нет.')],F('long649','heavy'))
 side13('longresult','Что изменилось за неделю','sergey',
  [(s,x)=>{const p=long649(x).plan;return (p.status==='kept'?'Ты действительно изменил расписание. ':'Новый ритм пока не получился. ')+'Свободных суток с отдыхом: '+p.restOnly+'/3 за 7 дней.'},longReport649],
  [O('review','Посмотреть результат','Повторного начисления денег или изменения отношений нет.')],F('long649','result'))
 side13('longbalance','Ритм, которому можно доверять','artem',
  ['Артём · Уже две недели ты успеваешь и работать, и выделять отдельные дни на жизнь. Хорошо, когда это подтверждено поступками.',longReport649],
  [O('review','Сохранить этот ритм','Никакой награды за один разговор.')],F('long649','balance'))
 function record649(s,x,e,before,emit){
  if(!longOn649(x)||!x.stage13)return
  const t=x.stage13,q=t.long649??={started:s.day,days:0,weeks:[],current:[],baseCash:s.cash,baseShifts:totalShifts641(s),baseTrust:longTrust649(x),studies:0,plan:null}
  if(x.done['price.end']){
   if(e.kind==='choose636'&&e.id==='price.end'){
    if(q.plan?.status==='active'){q.plan.status='closed';q.plan.closed=s.day}
    if(x.outlook641)x.outlook641.long649=structuredClone(q)
   }
   return
  }
  if(e.kind==='choose636'&&e.id==='extra13.longload'&&e.choice==='plan'){
   q.plan={start:s.day,days:0,restOnly:0,status:'active'}
  }
  if(e.t==='personal399'&&e.kind==='study')q.studies++
  if(e.t!=='day')return
  const r=t.rhythm?.days.at(-1)
  if(!r||r.day!==before.day||q.lastDay===r.day)return
  q.lastDay=r.day;q.days++
  const row={day:r.day,work:r.work,restOnly:r.recovery&&!r.work,delegated:available641(s)}
  q.current.push(row)
  const p=q.plan
  if(p?.status==='active'&&r.day>=p.start){
   p.days++;if(row.restOnly)p.restOnly++
   if(p.days===7){
    p.status=p.restOnly>=3?'kept':'missed';p.closed=r.day
    if(p.status==='kept')emit([B('sergey',{respect:2},'Семь суток: план восстановления подтверждён.'),message('sergey','План восстановления выполнен. Ты выделил '+p.restOnly+' свободных суток.')],'price.long649',r.day)
    else emit([message('sergey','План восстановления не выполнен: '+p.restOnly+' из трёх свободных суток. Без денежного штрафа.')],'price.long649',r.day)
   }
  }
  if(q.current.length===7){
   const w={number:Math.floor(q.days/7),from:q.current[0].day,to:r.day,work:q.current.filter(d=>d.work).length,restOnly:q.current.filter(d=>d.restOnly).length,
    delegated:q.current.filter(d=>d.delegated).length,stress:r.stress,shifts:totalShifts641(s)-q.baseShifts,studies:q.studies,
    cashDelta:s.cash-q.baseCash,trustStart:q.baseTrust,trustEnd:longTrust649(x)}
   q.weeks.push(w);if(q.weeks.length>8)q.weeks.shift()
   q.current=[];q.baseCash=s.cash;q.baseShifts=totalShifts641(s);q.baseTrust=w.trustEnd;q.studies=0
   if(q.weeks.length>=2&&q.weeks.slice(-2).every(longHeavy649)&&!q.heavyNotified){
    q.heavyNotified=true;emit([message('sergey','Две недели высокой нагрузки. В дополнительных событиях есть план восстановления.')],'price.long649',r.day)
   }
   if(q.weeks.length>=2&&q.weeks.slice(-2).every(longBalanced649)&&!q.balanceNotified){
    q.balanceNotified=true;emit([message('artem','Две недели с работой и отдельными днями отдыха. Посмотри недельный итог.')],'price.long649',r.day)
   }
  }
 }


 // 65.0 · Conflict records and action-backed reconciliation. Existing breach effects apply only once.
 const relationPeople650=['artem','marina','denis','sergey']
 const relation650=(x,who)=>x.stage13?.relations650?.cases[who]
 const relationAllowed650=(x,who)=>who!=='marina'||!x.flags['marina.space']&&!x.live65?.noContact
 const relationText650=(s,x,who)=>{
  const c=relation650(x,who)
  return c?'Причины: '+c.reasons.map(r=>'день '+r.day+' · '+r.title).join('; ')+'. Состояние: '+({hurt:'разногласие',admitted:'ошибка признана',active:'договорённость принята',repaired:'восстановление началось',missed:'новое обещание сорвано',space:'пауза',closed:'глава завершена'}[c.status]||c.status)+'.':'Нет открытого разговора.'
 }
 facts.relation650=(s,x,k)=>{
  const [who,status]=k.split(':')
  return !x.done['price.end']&&relationAllowed650(x,who)&&(status==='result'?['repaired','missed'].includes(relation650(x,who)?.status):relation650(x,who)?.status===status)
 }
 for(const who of relationPeople650){
  const name=profiles[who].name,prefix='relationship13.'
  const line=who==='marina'?'Мне важно, чтобы твоё слово совпадало с поступками.':who==='artem'?'Я не хочу снова ждать без ответа.':who==='denis'?'Я хочу понимать, на что можно рассчитывать.':'Мне нужны подтверждённые действия, а не красивые слова.'
  const f=status=>F('relation650',who+':'+status)
  const proof=who==='sergey'?'Закрыть оплаченную смену.':'В ближайшие три игровых дня пройтись в районе, где согласован разговор, и не работать в этот день.'
  task(13,prefix+'talk.'+who,'Разговор после конфликта · '+name,[who],[f('hurt')],[
   V('base',[name+' · '+line,(s,x)=>relationText650(s,x,who)],[
    O('admit','Признать свою ответственность','Собеседник выслушал. Доверие пока не восстановлено.'),
    O('space','Уважить дистанцию','Без нового обещания, давления или штрафа.')])
  ],'@')
  task(13,prefix+'plan.'+who,'План примирения · '+name,[who],[f('admitted')],[
   V('base',[name+' · Не обещай, если не уверен. Давай договоримся о конкретном поступке.',proof,'Срок — текущие и два следующих игровых дня. Результат фиксируется при закрытии суток.'],[
    O('accept','Принять договорённость','Нужен реальный поступок.'),
    O('decline','Пока не готов обещать','Пауза без штрафа.')])
  ],'@')
  task(13,prefix+'result.'+who,'Итог примирения · '+name,[who],[f('result')],[
   V('base',[(s,x)=>relationText650(s,x,who),(s,x)=>relation650(x,who).status==='repaired'?name+' · Теперь я вижу, что ты стараешься. Прошлое не исчезло, но мы можем двигаться дальше.':name+' · Ты снова не выполнил договорённость. Мне нужно время.'],[
    O('review','Принять результат','История сохранена, повторной награды нет.')])
  ],'@')
 }
 function record650(s,x,e,before,shift,delta,emit){
  if(!x.stage13)return
  const t=x.stage13,type=e.t,k=e.kind
  if(x.done['price.end']){
   if(k==='choose636'&&e.id==='price.end'&&t.relations650){
    for(const c of Object.values(t.relations650.cases))if(['hurt','admitted','active'].includes(c.status)){c.status='closed';c.closed=s.day}
    if(x.outlook641)x.outlook641.relations650=structuredClone(t.relations650)
   }
   return
  }
  const register=(who,id,title,day)=>{
   if(!relationPeople650.includes(who)||!relationAllowed650(x,who))return
   const q=t.relations650??={seen:{},cases:{}}
   if(q.seen[id])return
   q.seen[id]=true
   let c=q.cases[who]
   if(!c){
    c=q.cases[who]={who,status:'hurt',opened:day,reasons:[],total:0}
    emit([message(who,'Нам стоит обсудить несостоявшуюся договорённость. Разговор доступен в смартфоне.')],'relationship650.'+who,day)
   }
   c.total++;c.reasons.push({id,title,day});if(c.reasons.length>12)c.reasons.shift()
  }
  if(type==='day'){
   for(const [id,p] of Object.entries(x.promises))if(p.status==='open'&&s.day>p.due||p.status==='broken'&&p.closed===s.day)register(p.who,'promise.'+id,p.title,s.day)
   for(const a of t.calendar647?.history||[])if(a.closed===before.day&&['missed','conflict'].includes(a.status)){
    const def=calendarMap647[a.key];if(def)register(def.who,'calendar.'+a.key,def.title,a.closed)
   }
  }
  const cases=t.relations650?.cases
  if(!cases)return
  for(const [who,c] of Object.entries(cases)){
   if(!relationAllowed650(x,who)){if(['hurt','admitted','active'].includes(c.status)){c.status='space';c.closed=s.day}continue}
   if(k==='choose636'){
    if(e.id==='relationship13.talk.'+who&&c.status==='hurt'){
     c.status=e.choice==='admit'?'admitted':'space';if(c.status==='space')c.closed=s.day
    }
    if(e.id==='relationship13.plan.'+who&&c.status==='admitted'){
     if(e.choice==='accept'){c.status='active';c.start=s.day;c.due=s.day+2;c.region=place(s)}
     else{c.status='space';c.closed=s.day}
    }
   }
   if(c.status!=='active')continue
   const paid=shift||delta>0&&(type==='journey339'&&k==='mission'||type==='world359'&&k==='daily')
   const manage=['hr249','ops239','hotel519','live319','econ229','network269'].includes(type)
   if(type!=='day'&&s.day>=c.start&&s.day<=c.due){
    if(c.action?.day!==s.day)c.action={day:s.day,walk:false,work:false,shift:false}
    if(paid||manage)c.action.work=true
    if(shift)c.action.shift=true
    if(type==='life349'&&k==='explore'&&e.kindOf==='walk'&&place(s)===c.region)c.action.walk=true
   }
   if(type!=='day')continue
   const a=c.action,proved=a?.day===before.day&&(who==='sergey'?a.shift:a.walk&&!a.work)
   if(proved&&before.day>=c.start&&before.day<=c.due){
    c.status='repaired';c.closed=before.day;c.receipt={...a}
    emit([B(who,{trust:1,resentment:-1},'Поступок подтвердил обещание после конфликта.'),message(who,'Я вижу, что ты выполнил новое обещание.')],'relationship650.repair.'+who,before.day)
   }else if(before.day>=c.due){
    c.status='missed';c.closed=before.day
    emit([B(who,{trust:-1,resentment:1},'Не выполнил принятое обещание о примирении.'),message(who,'Новая договорённость тоже не состоялась. Мне нужно время.')],'relationship650.missed.'+who,before.day)
   }
  }
 }


 // 65.1 · Autonomous social circle, simulated shared plans, no invented physical travel.
 const people651=calendarDefs647.map(d=>d.who)
 const tags651={artem:['горы','фотография'],marina:['искусство','путешествия','рестораны'],denis:['путешествия','автомобили','бизнес'],sergey:['бизнес','карьера'],max:['автомобили','рыбалка'],anna:['искусство','кино'],david:['горы','путешествия'],kristina:['искусство','фотография']}
 const pairs651=people651.flatMap((a,i)=>people651.slice(i+1).map(b=>({a,b,key:[a,b].sort().join('.'),shared:tags651[a].filter(v=>tags651[b].includes(v))})))
 const circle651=x=>x.stage13?.social651
 const names651=ids=>ids.map(id=>profiles[id].name).join(' и ')
 const free651=(x,id,day)=>!(id===x.live65?.alt660?.who&&x.live65.alt660.date?.target===day)&&!(id==='marina'&&x.live65?.date?.target===day)&&npcDay648(x,day,true).people.some(p=>p.who===id&&p.status==='free')&&relationAllowed650(x,id)
 const clip651=(n,max=100)=>Math.max(0,Math.min(max,n))
 const report651=(s,x)=>{
  const q=circle651(x);if(!q)return 'Круг общения пока не открыт.'
  return 'Репутация в кругу: '+q.reputation.score+' · выполнено '+q.reputation.kept+' · нарушено '+q.reputation.broken+'. '+(q.invite?'Приглашение: '+names651(q.invite.people)+' · день '+q.invite.target+' · район '+lifeName(q.invite.region)+'.':'')
 }
 facts.social651=(s,x,k)=>{
  const q=circle651(x);if(!q)return false
  if(k==='offered')return (!x.live65||!reserved65(x,q.invite?.target))&&q.invite?.status==='offered'&&s.day<q.invite.target&&q.invite.people.every(id=>free651(x,id,q.invite.target))
  if(k==='accepted')return q.invite?.status==='accepted'&&s.day<=q.invite.target
  if(k==='result')return !q.invite?.reviewed&&['kept','missed','cancelled','unavailable'].includes(q.invite?.status)
  if(k==='conflict')return q.conflict?.status==='open'&&q.conflict.people.every(id=>relationAllowed650(x,id))
  return false
 }
 side13('socialcircle','Круг общения','lexi',[
  'У знакомых появляются собственные связи: общие интересы, встречи по свободным дням и разногласия. Это социальная симуляция, не перемещения 3D-персонажей.',
  'В смартфоне можно смотреть историю. Твоя репутация зависит от реальных договорённостей. Отказ от приглашений не штрафуется.'
 ],[O('enable','Открыть круг общения','Связи будут меняться при закрытии игровых суток, в том числе после финала.'),O('keep','Оставить всё как раньше','Сюжет не блокируется.')])
 side13('groupinvite','Общее приглашение','lexi',[report651,(s,x)=>circle651(x).invite.text,
  (s,x)=>circle651(x).invite.kind?'Участвовать необязательно. Отмена доступна до закрытия дня.':'В назначенный день нужна прогулка в указанном районе без оплаченной работы или ручного управления. Встречу можно отменить заранее.'],
  [O('accept','Согласиться','Результат определяется поступком в назначенный день.'),O('decline','Вежливо отказаться','Без штрафа.')],F('social651','offered'))
 side13('groupcancel','Изменились планы компании','lexi',report651,
  [O('cancel','Отменить встречу','Без штрафа, если планы изменились до закрытия суток.')],F('social651','accepted'))
 side13('groupresult','Чем закончилась общая встреча','lexi',[report651,(s,x)=>({kept:'Встреча подтверждена журналом.',missed:'Договорённость не состоялась.',cancelled:'Встреча отменена заранее.',unavailable:'У друзей изменился график; штрафа нет.'}[circle651(x).invite.status])],
  [O('review','Принять итог','Никакой повторной награды.')],F('social651','result'))
 side13('groupconflict','Разногласия в компании','lexi',[(s,x)=>names651(circle651(x).conflict.people)+' · '+circle651(x).conflict.reason,
  'Не обязательно вставать на чью-то сторону. Можно предложить спокойно обсудить разногласия либо не вмешиваться.'],
  [O('mediate','Предложить разговор','Снижает напряжение между знакомыми, не меняет романтические отношения.'),O('space','Не вмешиваться','Штрафа для тебя нет.')],F('social651','conflict'))
 // Only these four side scenes are repeatable; the main campaign and other one-shot events remain locked.
 for(const id of ['groupinvite','groupcancel','groupresult','groupconflict'])events.find(e=>e.id==='extra13.'+id).repeat=true
 const outings65={
  walk:'Встречаемся на прогулке',
  restaurant:'Ужин · заселись в отель района и оплати ресторан (1 200 RC)',
  travel:'Выезд · приезжай в район в этот день',
  tour:'Экскурсия · оплати экскурсию в разделе прогулок (3 500 RC)'
 }
 function reserved65(x,day){
  const a=appointment647(x),i=circle651(x)?.invite
  return a?.status==='booked'&&a.target===day||i?.status==='accepted'&&i.target===day||x.live65?.date?.target===day||x.live65?.alt660?.date?.target===day
 }
 function suggest65(s,x,q,emit){
  const l=x.live65
  l.circles??={}
  const candidates=[]
  for(const d of pairs651){
   if(!d.shared.length||!relationAllowed650(x,d.a)||!relationAllowed650(x,d.b))continue
   const tag=d.shared[0],club=l.circles[tag],pair=q.pairs[d.key]
   if(pair.rivalry>=6&&pair.rivalry>pair.friendship)continue
   const lead=q.reputation.score<0||club?.warmth<0||x.live65.people[d.a].impression<0?3:1
   for(let target=s.day+lead;target<=s.day+8;target++){
    if(reserved65(x,target)||!free651(x,d.a,target)||!free651(x,d.b,target))continue
    const people=[d.a,d.b,...people651.filter(id=>id!==d.a&&id!==d.b&&tags651[id].includes(tag)&&free651(x,id,target))]
    candidates.push({key:d.key,tag,target,people,priority:(club?.last??0)*100+target-s.day-people.length*3-Math.min(4,pair.friendship)})
    break
   }
  }
  const plan=candidates.sort((a,b)=>a.priority-b.priority)[0]
  if(!plan)return
  const {tag,people,target,key}=plan
  const club=l.circles[tag]??={warmth:0,met:0}
  club.last=s.day;club.members=people
  const kind=l.pressure?'walk':Object.keys(outings65)[(l.offers??0)%4];l.offers=(l.offers??0)+1
  const region=kind==='travel'?(place(s)==='central'?'adler':'central'):kind==='restaurant'?'adler':place(s)
  const text=(club.warmth<0?'Дадим встрече ещё один шанс? ':club.warmth>0?'Повторим? ':'')+outings65[kind]+' · '+lifeName(region)+'. В этот день оставь работу и ручное управление на потом.'
  q.invite={kind,key,tag,people,target,region,status:'offered',offered:s.day,text}
  emit([message(people[0],names651(people)+' · '+tag+'. День '+target+'. '+text)],'social651.invite',s.day)
 }
 function resolveClub65(x,i,day,emit){
  const club=x.live65.circles[i.tag],kept=i.status==='kept'
  if(!kept&&i.status!=='missed')return
  club.warmth=clampMood(club.warmth+(kept?2:-2))
  for(const id of i.people){
   const text=kept?'Встреча компании · '+i.tag:'Пропущенная встреча · '+i.tag
   feel(x,id,kept?profiles[id].values.rest:-profiles[id].initiative,day,text)
   if(kept&&!x.npc[id].memory.length)emit([B(id,{trust:1},'Нас познакомили друзья · '+i.tag)],'met65.'+id,day)
  }
  if(!kept)return
  club.met++
  for(const [key,p] of Object.entries(circle651(x).pairs)){
   if(key===i.key||!p.people.every(id=>i.people.includes(id)))continue
   p.meetings++;p.friendship=clip651(p.friendship+1)
  }
  // Existing named acquaintances can introduce a newcomer who shares an interest.
  const next=people651.find(id=>profiles[id].newcomer&&!x.npc[id].memory.length&&
   i.people.some(who=>tags651[who].some(t=>tags651[id].includes(t))))
  if(next)emit([B(next,{sympathy:1},'Знакомство через '+names651(i.people)),message(next,'Мне дали твой контакт. Общее увлечение — '+profiles[next].interests+'.')],'intro65.'+next,day)
 }
 function record651(s,x,e,before,shift,delta,emit){
  if(!x.stage13||x.done['extra13.socialcircle']?.choice!=='enable'&&!x.live65?.reopen)return
  const t=x.stage13,q=t.social651??={started:s.day,days:0,lastDay:null,pairs:Object.fromEntries(pairs651.map(p=>[p.key,{people:[p.a,p.b],shared:p.shared,friendship:0,rivalry:0,jealousy:0,meetings:0}])),history:[],reputation:{score:0,kept:0,broken:0},invite:null,conflict:null}
  const push=r=>{q.history.push(r);if(q.history.length>24)q.history.shift()}
  q.groupTotals??={kept:q.invite?.status==='kept'?1:0,broken:q.invite?.status==='missed'?1:0}
  if(e.kind==='choose636'&&e.id==='price.end'&&x.outlook641)x.outlook641.social651=structuredClone(q)
  const i=q.invite,k=e.kind,type=e.t
  if(k==='choose636'){
   if(e.id==='extra13.groupinvite'&&i?.status==='offered'){i.status=e.choice==='accept'?'accepted':'declined';i.answered=s.day;if(i.status==='declined')i.closed=s.day}
   if(e.id==='extra13.groupresult'&&i)i.reviewed=s.day
   if(e.id==='extra13.groupcancel'&&i?.status==='accepted'){i.status='cancelled';i.closed=s.day}
   if(e.id==='extra13.groupconflict'&&q.conflict?.status==='open'){
    const c=q.conflict,p=q.pairs[c.key]
    c.status=e.choice==='mediate'?'discussed':'left';c.closed=s.day
    if(e.choice==='mediate'){p.rivalry=clip651(p.rivalry-2);p.jealousy=clip651(p.jealousy-1)}
    push({day:s.day,kind:'discussion',people:c.people,text:e.choice==='mediate'?'Предложен спокойный разговор.':'Игрок не вмешался.'})
   }
  }
  if(i?.status==='accepted'&&type!=='day'&&s.day===i.target){
   if(type==='life349'&&place(s)===i.region){
    if(k==='explore'&&e.kindOf==='walk')i.walk=true
    if(i.kind==='tour'&&k==='explore'&&e.kindOf==='tour'&&delta<0||i.kind==='travel'&&k==='travel'&&delta<0)i.proof={day:s.day,region:i.region,cost:-delta}
   }
   if(i.kind==='restaurant'&&type==='journey339'&&k==='service'&&e.service==='restaurant'&&delta<0&&network269Region(s.journey330.lastStay.hotel)===i.region&&place(s)===i.region)
    i.proof={day:s.day,region:i.region,cost:-delta,hotel:s.journey330.lastStay.hotel}
   if(shift||delta>0&&(type==='journey339'&&k==='mission'||type==='world359'&&k==='daily')||['hr249','ops239','hotel519','live319','econ229','network269'].includes(type))i.work=true
  }
  if(type!=='day'||q.lastDay===before.day)return
  const day=before.day;q.lastDay=day;q.days++
  const obligations=[...Object.values(x.promises).filter(p=>people651.includes(p.who)).map(p=>p.status==='open'&&s.day>p.due?'broken':p.status),...(t.calendar647?.history||[]).map(r=>r.status==='conflict'||r.status==='missed'?'broken':r.status)]
  if(i?.status==='accepted'&&day>=i.target){
   const available=i.people.every(id=>free651(x,id,i.target))
   const proved=!i.kind||i.kind==='walk'?i.walk:i.proof
   i.status=!available?'unavailable':proved&&!i.work&&day===i.target?'kept':'missed';i.closed=day
   if(i.status==='kept'){q.groupTotals.kept++;const p=q.pairs[i.key];p.friendship=clip651(p.friendship+2);p.meetings++;i.receipt=i.proof||{day,region:i.region,walk:true,work:false}}
   else if(i.status==='missed')q.groupTotals.broken++
   if(i.tag)resolveClub65(x,i,day,emit)
   push({day,kind:'group',people:i.people,text:({kept:'Общая встреча подтверждена.',missed:'Общая договорённость сорвана.',unavailable:'График друзей изменился.'}[i.status])})
  }else if(i?.status==='offered'&&s.day>=i.target){i.status='expired';i.closed=day}
  const kept=obligations.filter(v=>v==='kept').length+q.groupTotals.kept,broken=obligations.filter(v=>v==='broken').length+q.groupTotals.broken
  q.reputation={kept,broken,score:Math.max(-20,Math.min(20,kept-broken*2+(x.live65?.standing||0)))}
  // One compatible free pair per day; no real-world clock, random calls or player-controlled farming.
  const usedToday=i?.status==='kept'&&i.closed===day?i.people:[]
  const available=pairs651.filter(p=>p.shared.length&&!usedToday.includes(p.a)&&!usedToday.includes(p.b)&&free651(x,p.a,day)&&free651(x,p.b,day))
  if(available.length){
   const def=available[day%available.length],p=q.pairs[def.key],ids=p.people
   const competitive=p.shared.includes('бизнес')||p.shared.includes('фотография')
   const rivalry=competitive&&(p.meetings%3===2)
   p.meetings++
   if(rivalry)p.rivalry=clip651(p.rivalry+2)
   else {p.friendship=clip651(p.friendship+2);p.rivalry=clip651(p.rivalry-1)}
   push({day,kind:rivalry?'rivalry':'friendship',people:ids,text:rivalry?'Разошлись во взглядах на общий проект.':'Общие интересы: '+p.shared.join(', ')+'.'})
  }
  // Jealousy is contextual social comparison after a real kept appointment, never automatic romance.
  for(const a of t.calendar647?.history||[]){
   if(a.status!=='kept'||a.closed!==day)continue
   const who=calendarMap647[a.key]?.who
   const candidates=pairs651.filter(p=>p.shared.length&&(p.a===who||p.b===who)).filter(p=>{
    const other=p.a===who?p.b:p.a
    return free651(x,other,day)&&x.npc[other].trust>=1&&x.npc[who].trust-x.npc[other].trust>=2
   })
   const def=candidates[0];if(!def)continue
   const p=q.pairs[def.key];p.jealousy=clip651(p.jealousy+2)
   push({day,kind:'jealousy',people:p.people,text:'Возникло чувство, что одному другу уделяют больше внимания.'})
  }
  if(q.conflict?.status==='open'&&day>=q.conflict.day+7){q.conflict.status='expired';q.conflict.closed=day}
  if(!q.conflict||q.conflict.status!=='open'&&day>=(q.conflict.closed??q.conflict.day)+7){
   const entry=Object.entries(q.pairs).find(([key,p])=>p.rivalry+p.jealousy>=2&&(key!==q.conflict?.key||day>=(q.conflict.closed??q.conflict.day)+14)&&p.people.every(id=>relationAllowed650(x,id)))
   if(entry){const [key,p]=entry;q.conflict={key,people:p.people,status:'open',reason:p.jealousy?'Неравное внимание в компании.':'Разные взгляды на общий интерес.',day};emit([message('lexi','В компании возникло разногласие. Можно предложить разговор в дополнительных событиях.')],'social651.conflict',day)}
  }
  if(q.days>=3&&(!q.invite||!['offered','accepted'].includes(q.invite.status)&&day>=(q.invite.closed??q.invite.answered??q.invite.target)+4)){
   if(x.live65)return suggest65(s,x,q,emit)
   const previous=q.invite
   // Reliable players get more spontaneous plans; low reputation favors established contacts and longer notice.
   const cautious=q.reputation.score<0
   const defs=pairs651.filter(p=>p.shared.length&&p.a!=='marina'&&p.b!=='marina').sort((a,b)=>cautious?(x.npc[b.a].trust+x.npc[b.b].trust)-(x.npc[a.a].trust+x.npc[a.b].trust):q.pairs[b.key].friendship-q.pairs[a.key].friendship)
   for(let target=s.day+(cautious?3:1);target<=s.day+7&&q.invite===previous;target++){
    const p=defs.find(p=>free651(x,p.a,target)&&free651(x,p.b,target))
    if(p){q.invite={key:p.key,people:[p.a,p.b],target,region:place(s),status:'offered',offered:s.day,text:cautious?'Друзья предлагают заранее согласовать свободный день.':'Друзья предлагают провести свободный день вместе: '+p.shared.join(', ')+'.'};emit([message(p.a,'Мы с '+profiles[p.b].name+' предлагаем общую прогулку. Посмотри приглашение.')],'social651.invite',s.day)}
   }
  }
 }

 // 64.2 candidate · Chapter 14. Family data is separate from the wallet, not a second wallet.
 const gen14=arc(14,'gen','price.end')
 const familyAgeDays642=3
 const person642=x=>x.family642?.person
 const age642=(s,x)=>{
  const p=person642(x)
  if(!p||p.kind==='mentor')return p?18:null
  const days=Math.max(0,s.day-p.since)
  const adultDays=days-(18-p.initialAge)*familyAgeDays642
  return p.calendar65&&adultDays>=0?18+Math.floor(adultDays/365):p.initialAge+Math.floor(days/familyAgeDays642)
 }
 const adult642=(s,x)=>age642(s,x)>=18&&!!person642(x)
 const school642=(s,x)=>!!person642(x)&&person642(x).kind!=='mentor'&&age642(s,x)>=6
 const fam642=(s,x)=>{
  const f=x.family642,p=f?.person
  if(!f)return 'Семейный профиль ещё не открыт.'
  return 'Отношения: '+({independent:'самостоятельная жизнь',partner:'партнёрство',married:'брак'}[f.status])+(f.partnerId&&f.status!=='independent'?' · '+familyName660(x):'')+' · адрес '+(f.address?lifeName(f.address):'не закреплён')+
   ' · фактические дополнительные семейные расходы '+f.expenses.reduce((n,e)=>n+e.cost,0)+' RC · цель '+f.goal+' RC (не отдельный счёт).'+
   (p?' '+p.name+' · '+({child:'ребёнок',adopted:'приёмный ребёнок',mentor:'взрослый подопечный'}[p.kind])+' · возраст '+age642(s,x)+(p.calendar65?' (до 18 лет год за три дня, затем за 365 дней)':' по условной шкале')+', доверие '+p.trust+'/100, благополучие '+p.wellbeing+'/100, обучение '+p.education+'/100.':' Дети и наставничество необязательны.')
 }
 const proof642=(x,k)=>!!x.family642?.proof[k]
 facts.family642=(s,x,k)=>{
  const f=x.family642,p=person642(x)
  switch(k){
   case 'address':return x.live65?currentHome65(s,x):life349State(s).homes.includes(place(s))||!!life349Night(s)
   case 'partner':return !!f&&['partner','married'].includes(f.status)
   case 'marriage':if(f?.partnerId&&f.partnerId!=='marina')return f.status==='partner'&&altPartner660(x)===f.partnerId&&!x.live65.alt660.tension&&x.live65.alt660.dates>=2&&friendly660(x,f.partnerId)&&x.npc[f.partnerId].trust>=3;return (!x.live65||x.live65.dates>=2&&!x.live65.tension&&committed65(x))&&!!f&&f.status==='partner'&&x.npc.marina.trust>=2&&x.npc.marina.resentment<3
   case 'child':return !!p&&p.kind!=='mentor'
   case 'mentor':return p?.kind==='mentor'
   case 'person':return !!p
   case 'adult':return adult642(s,x)
   case 'schoolAge':return school642(s,x)
   case 'enrolled':return !!p?.schoolDay
   case 'careReady':return !f?.carePlan||!!f.proof.care||f.carePlan.cancelled
   case 'tripReady':return !f?.tripPlan||!!f.proof.familyTrip||f.tripPlan.cancelled
   case 'carePending':return !!f?.carePlan&&!f.proof.care&&!f.carePlan.cancelled
   case 'tripPending':return !!f?.tripPlan&&!f.proof.familyTrip&&!f.tripPlan.cancelled
   case 'delegated':return delegated641(s).length>0
   case 'education':return !!p&&p.education>0
   case 'successor':return adult642(s,x)&&delegated641(s).length>0&&!!p?.projects
   case 'independent':return f?.status==='independent'&&!p
   default:return proof642(x,k)
  }
 }
 facts.familyCash642=(s,x,n)=>s.cash>=n
 const f14=k=>F('family642',k)
 const pay14=(id,label,result,cost)=>gate({...O(id,label,result),cost},F('familyCash642',cost))
 const adjust642=(p,k,n)=>{if(p)p[k]=Math.max(0,Math.min(100,p[k]+n))}
 function record642(s,x,e,before,shift,delta){
  if(e.kind==='choose636'){
   if(e.id==='gen.talk'){const alt=altPartner660(x);x.family642={status:personal641(s,x)||alt?'partner':'independent',address:(alt?x.live65.alt660.home:x.live65?.home)||null,goal:0,expenses:[],proof:{},person:null,open:snap640(s,x),tradition:null,...(alt?{partnerId:alt}:{})}}
   const f=x.family642;if(!f||!e.id||!(e.id.startsWith('gen.')||e.id.startsWith('extra14.')))return
   const c=e.choice,p=f.person
   const put=k=>f.proof[k]={day:s.day,text:e.id,delta}
   if(delta<0){f.expenses.push({id:e.id,day:s.day,cost:-delta});put('expense')}
   if(e.id==='gen.wedding'&&['civil','celebrate'].includes(c)){f.status='married';f.marriedDay=s.day;put('wedding')}
   if(e.id==='gen.wedding'&&c==='celebrate')put('celebration')
   if(e.id==='gen.house'&&c==='address'){
    const life=life349State(s)
    if(facts.family642(s,x,'address'))f.address=place(s)
   }
   if(e.id==='gen.addition'&&['child','adopt','mentor'].includes(c)){
    f.person={kind:c==='adopt'?'adopted':c,name:c==='mentor'?'Никита':'Алекс',since:s.day,initialAge:c==='adopt'?4:0,...(x.live65?{calendar65:true}:{}),
     wellbeing:60,trust:50,education:0,interest:null,schoolDay:null,projects:0,memories:[]}
   }
   if(e.id==='gen.firstyears'&&c==='care')f.carePlan={day:s.day,cancelled:false}
   if(e.id==='extra14.cancelcare'&&f.carePlan)f.carePlan.cancelled=true
   if(e.id==='gen.budget')f.budget=c==='shared'||c==='supplies'?'shared':'separate'
   if((e.id==='gen.school'||e.id==='extra14.school')&&['enroll','materials'].includes(c)&&p&&school642(s,x)&&!p.schoolDay){
    p.schoolDay=s.day;adjust642(p,'education',c==='materials'?15:10);put('school')
   }
   if(e.id==='gen.travel'&&['trip','local'].includes(c))f.tripPlan={day:s.day,kind:c,cancelled:false,strict:!!(x.live65||e.strict65)}
   if(e.id==='extra14.canceltrip'&&f.tripPlan)f.tripPlan.cancelled=true
   if(e.id==='gen.character'&&p&&['creative','practical','social'].includes(c)){p.interest=c;adjust642(p,'trust',3)}
   if(e.id==='gen.conflict'&&p)adjust642(p,'trust',c==='listen'?5:c==='boundary'?2:-3)
   if(e.id==='gen.project'&&c==='observe'&&p&&adult642(s,x))f.projectPlan={day:s.day}
   if(e.id==='gen.capital')f.goal=c==='ten'?10000:c==='fifty'?50000:0
   if(e.id==='gen.tradition')f.tradition=c==='none'?null:c
   if(e.id==='gen.transfer')f.transfer=c
   if(p&&e.id==='extra14.books'&&c==='buy'){adjust642(p,'education',6);put('books')}
   if(p&&e.id==='extra14.lesson'&&c==='pay'){adjust642(p,'education',8);put('lesson')}
   if(p&&e.id==='extra14.gift'&&c==='buy'){adjust642(p,'wellbeing',4);put('gift')}
   if(p&&e.id==='extra14.materials'&&c==='buy'){adjust642(p,'education',4);put('materials')}
   if(p&&e.id==='extra14.schoolgoal'&&c==='support'){adjust642(p,'education',5);put('schoolgoal')}
   if(p&&e.id==='extra14.questions'&&c==='listen'){adjust642(p,'trust',2);put('questions')}
   if(p&&e.id==='extra14.reconcile'&&c==='talk'){adjust642(p,'trust',3);put('reconcile')}
   if(p&&e.id==='extra14.interests'&&c==='encourage'){adjust642(p,'trust',2);put('interests')}
   if(p&&e.id==='extra14.mentoring'&&c==='agree'){adjust642(p,'trust',2);put('mentoring')}
   if(e.id==='gen.end')x.outlook642={ending:x.done[e.id].variant,priority:x.done['gen.next'].choice,status:f.status,...(f.partnerId?{partnerId:f.partnerId}:{}),address:f.address,goal:f.goal,budget:f.budget||'separate',
    person:p?{kind:p.kind,name:p.name,age:age642(s,x),trust:p.trust,wellbeing:p.wellbeing,education:p.education,projects:p.projects}:null,
    expenses:f.expenses.reduce((n,q)=>n+q.cost,0),transfer:f.transfer,open:f.open,close:snap640(s,x)}
   return
  }
  const f=x.family642;if(!f)return
  const p=f.person,type=e.t,k=e.kind,id=e.id,row=s.log.at(-1),put=key=>{f.proof[key]={day:before.day,text:row?.desc||k||type,delta}}
  const rest=type==='life349'&&(k==='sleep'||k==='explore'&&e.kindOf==='walk')||type==='personal399'&&k==='activity'&&['rest','walk'].includes(id)
  const travel=type==='life349'&&k==='travel'
  const paid=shift||delta>0&&(type==='journey339'&&k==='mission'||type==='world359'&&k==='daily')
  const visit=type==='grace199'&&k==='visit'
  if(rest)put('rest')
  if(travel)put('travel')
  if(paid)put('paid')
  if(visit)put('visit')
  if(type==='life349'&&k==='buyHome')put('home')
  if(type==='life349'&&['renovate639','furnish639'].includes(k))put('repair')
  if(type==='bank279'&&k==='deposit')put('deposit')
  if(type==='bank279'&&['pay','restructure'].includes(k))put('debt')
  if(type==='personal399'&&k==='study')put('course')
  if(type==='hr249'&&k==='delegate'&&e.value)put('delegation')
  if(p&&f.carePlan&&!f.carePlan.cancelled&&!f.proof.care&&rest&&before.day>=f.carePlan.day){
   put('care');adjust642(p,'wellbeing',8);adjust642(p,'trust',4);p.memories.push({day:before.day,type:'care'})
  }
  if(f.tripPlan&&!f.tripPlan.cancelled&&!f.proof.familyTrip&&before.day>=f.tripPlan.day&&(!f.tripPlan.strict?travel||rest:f.tripPlan.kind==='trip'?travel:rest)){
   put('familyTrip');f.proof.familyTrip.kind=travel?'travel':'local'
   if(p){adjust642(p,'wellbeing',5);p.memories.push({day:before.day,type:travel?'trip':'local'})}
  }
  if(p&&f.projectPlan&&!f.proof.project&&adult642(s,x)&&before.day>=f.projectPlan.day&&(paid||visit||type==='build289'&&k==='stage')){
   put('project');p.projects++;adjust642(p,'education',5);p.memories.push({day:before.day,type:'project'})
  }
  if(f.tradition&&x.done['gen.tradition']&&(x.live65?(f.tradition==='trip'?travel:rest):rest||travel)&&!f.proof.tradition){put('tradition');if(p){adjust642(p,'wellbeing',3);p.memories.push({day:before.day,type:'tradition'})}}
 }
 gen14('talk','Серьёзный разговор','lexi',[
  V('pair',[(s,x)=>familyName660(x)+' · Нам не нужно спешить. Я хочу понять, что ты считаешь семьёй и где видишь себя через несколько лет.'],[O('talk','Обсудить будущее вместе','Разговор не заключает брак.'),O('space','Сохранить своё пространство','Текущие отношения остаются.')],OR(f13('partner'),F('altPartner660'))),
  V('solo',['Лекси · Следующее поколение — это не обязательно дети. Можно передавать опыт ученику, поддерживать близких или жить самостоятельно.'],[O('talk','Подумать о будущем','Откроется семейный профиль с возможностью независимого пути.'),O('space','Сохранить самостоятельность','Никаких обязательств.')])])
 gen14('proposal','Предложение','marina',[fam642,(s,x)=>x.live65?'Для взаимного предложения нужны отношения, доверие и две состоявшиеся встречи без нерешённого спора. Их можно назначить в сообщениях.':'Если оба готовы, можно договориться о браке. Это условная игровая механика.'],[
  gate(O('offer','Предложить заключить брак','Решение о свадьбе будет отдельно.'),f14('marriage')),
  O('later','Не торопиться','Существующие отношения не изменены.')])
 gen14('wedding','Свадьба или собственный путь','lexi',[
  V('offer',[(s,x)=>familyName660(x)+' · Давай решим, будет ли это небольшой день для нас или праздник с друзьями.',fam642],[O('civil','Скромная регистрация без расходов','В игре фиксируется брак.'),pay14('celebrate','Праздник · 1 500 RC','В игре фиксируется брак и расход.',1500),O('later','Отложить свадьбу','Брак не заключён.')],D('gen.proposal','offer'),f14('marriage')),
  V('independent',['Лекси · Не нужно устраивать свадьбу, если ты этого не хочешь.'],[O('later','Продолжить свой путь','Текущее положение сохраняется.')])])
 gen14('house','Семейный дом','lexi',[fam642,assets640,'Купить жильё, оплатить ночь или ремонт можно в штатных разделах. Адрес — не право собственности.'],[
  O('keep','Оставить жильё без изменений','Ничего не приобретено.'),
  gate(O('address','Закрепить фактический адрес','Используется текущий регион.'),f14('address')),
  O('plan','Рассмотреть переезд','Это только намерение.')])
 gen14('addition','Пополнение семьи','lexi',[fam642,'Выбери добровольный игровой сценарий. Усыновление здесь условное, без юридической процедуры. Наставничество — работа со взрослым, не родительство.'],[
  gate(O('child','Создать игровую семейную историю с ребёнком','В семейном профиле появится ребёнок.'),f14('partner')),
  O('adopt','Усыновление в игровом сценарии','В профиле появится приёмный ребёнок без изменения кошелька.'),
  O('mentor','Стать наставником взрослого','Откроется профиль подопечного, без родительского статуса.'),
  O('none','Не создавать семью и не брать подопечного','Независимый путь открыт.')])
 gen14('firstyears','Первые годы','lexi',[
  V('person',[fam642,'Лекси · Хорошо бы не только говорить о заботе. Запланируй совместное время и сделай реальную прогулку или отдых в игровом мире.'],[O('care','Выделить совместное время','Следующая прогулка или отдых завершат действие.'),O('later','Не обещать конкретное время','Можно продолжить без нового обязательства.')],f14('person')),
  V('solo',['Лекси · В самостоятельной жизни тоже есть первые шаги. Как проведёшь свои выходные?'],[O('own','Оставить время себе','Новых обязательств нет.')])])
 gen14('budget','Семейный бюджет','relex',[fam642,cash640,(s,x)=>x.live65?(x.family642?.partnerId?familyName660(x)+' получает оплату за рабочие дни.':'Марина получает оплату за дни в редакции.')+' Совместные покупки делятся поровну через сообщения.':'Семейные расходы записываются только при реальной операции. Для раздельных кошельков включи личные планы друзей в сообщениях.'],[
  O('separate','Раздельные финансы','Нового списания нет.'),
  O('shared','Планировать бытовые расходы вместе','Выбран режим учёта, деньги остаются в общем игровом кошельке.'),
  gate(pay14('supplies','Бытовые покупки · 300 RC','Расход заносится в семейный журнал.',300),f14('person'),F('familyCash642',300))],[f14('careReady')])
 gen14('school','Первый школьный день','lexi',[
  V('age',[fam642,'Ребёнок достиг школьного возраста в условной семейной шкале. Можно выбрать бесплатное обучение либо купить материалы.'],[O('enroll','Начать обучение','В профиле фиксируется школьный этап.'),pay14('materials','Обучение и материалы · 300 RC','Расход и образовательный прогресс сохранены.',300),O('plan','Отложить','Школа не отмечена пройденной.')],f14('schoolAge')),
  V('young',[fam642,'До школьного возраста ещё есть время. Можно составить план, но не отмечать школу начатой.'],[O('plan','Обсудить будущую школу','Фактическое обучение начнётся отдельным действием.')],f14('child')),
  V('mentor',[fam642,'Никита · Мне бы выбрать направление обучения.'],[O('plan','Обсудить навыки','Реальный курс доступен в разделе обучения.')],f14('mentor')),
  V('solo',['Лекси · Если нет детей, можно продолжать собственное образование.'],[O('plan','Оставить обучение добровольным','Новых расходов нет.')])])
 gen14('travel','Семейное путешествие','artem',[fam642,data639('route'),'Можно запланировать поездку, прогуляться рядом или не ехать. Транспорт оплачивается штатно.'],[
  O('stay','Остаться дома','Никакая поездка не записана.'),
  O('local','Запланировать прогулку','Выполни прогулку или отдых.'),
  O('trip','Запланировать путешествие','Оформи реальный переезд. Если планы изменятся, доступна отмена.')])
 gen14('character','Характер ребёнка или ученика','lexi',[
  V('person',[fam642,'Лекси · Интересы не нужно навязывать. Что ты готов поддержать?'],[O('creative','Творчество','Интерес записан, доверие изменено.'),O('practical','Практические навыки','Интерес записан.'),O('social','Общение и помощь людям','Интерес записан.')],f14('person')),
  V('solo',['Лекси · Ты можешь посвятить время собственным интересам.'],[O('none','Оставить свободу выбора','Ничего не назначено.')])],null,[f14('tripReady')])
 gen14('conflict','Первый конфликт поколений','lexi',[
  V('person',[fam642,'У подопечного свой взгляд на занятие. Как реагируешь?'],[O('listen','Выслушать и обсудить','Доверие растёт.'),O('boundary','Обозначить правила спокойно','Границы записаны.'),O('order','Настоять без разговора','Доверие снижается.')],f14('person')),
  V('solo',['Лекси · Иногда взрослые тоже не соглашаются друг с другом. Что важнее — услышать или доказать?'],[O('listen','Выслушать','Отношения не изменяются без конкретного собеседника.')])])
 gen14('earn','Первые заработанные деньги','sergey',[
  V('adult',[fam642,'Сергей · Можно показать взрослому подопечному, как выглядит реальный заработок. Оплата твоей смены не становится его зарплатой.'],[O('own','Показать свой рабочий бюджет','Используй действующую работу и журнал.'),O('project','Обсудить учебный проект','Новых доходов нет.')],f14('adult')),
  V('young',[fam642,'Сергей · Пока ребёнок мал, вместо работы — учёба и карманный бюджет.'],[O('own','Объяснить, откуда берутся деньги','Никакого детского труда или фиктивной зарплаты.')],f14('child')),
  V('solo',[cash640,'Сергей · Продолжай распоряжаться собственным заработком.'],[O('own','Сверить свои доходы','Выплаты идут только за фактические операции.')])])
 gen14('business','Семейный бизнес','denis',[fam642,network640,'Бизнес остаётся в действующих договорах. Семейный статус не создаёт доли собственности.'],[
  O('career','Развивать карьеру или текущее дело','Собственность не изменена.'),
  gate(O('teach','Показать взрослому подопечному предприятие','Фактическое посещение отмечается отдельно.'),f14('adult')),
  O('pass','Не связывать семью с бизнесом','Новых обязательств нет.')])
 gen14('project','Первый самостоятельный проект','sergey',[fam642,'Учебный проект не должен рисовать прибыль. Можно наблюдать за реальной операцией взрослого либо оставить планы на будущее.'],[
  O('plan','Обсудить план без расходов','Проект пока не выполнен.'),
  gate(O('observe','Подготовить практический пример для взрослого','После оплаченной работы, посещения отеля или оплаты строительного этапа появится отметка.'),f14('adult'))])
 gen14('council','Семейный совет','lexi',[fam642,cash640,'Обсудим обязательства без принудительных покупок.'],[
  O('respect','Договориться о самостоятельных решениях','Новые финансовые обязательства не появились.'),
  O('review','Сверить расходы и планы','Деньги не перемещены.')])
 gen14('capital','Семейный капитал','relex',[fam642,assets640,'Цель накопления не является вкладом. Вклад и погашение долга работают через существующий банк.'],[
  O('hold','Не устанавливать сумму','Текущие активы сохранены.'),
  O('ten','Цель · 10 000 RC','Цель сохранена без списания.'),
  O('fifty','Цель · 50 000 RC','Цель сохранена без списания.')])
 gen14('tradition','Семейные традиции','artem',[fam642,'Семейная традиция может появиться и у человека без детей: прогулки, поездки, встречи.'],[
  O('none','Не вводить обязательную традицию','Новых правил нет.'),
  O('walk','Прогулка в свободный день','Следующий реальный отдых зафиксирует первый случай.'),
  O('trip','Совместная поездка','Отметка появится после реального действия.')])
 gen14('transfer','Передача управления','sergey',[fam642,network640,'Передача графика сотруднику не равна переходу права собственности. Полноценная смена игрового героя здесь не выполняется.'],[
  O('hold','Сохранить действующее управление','Полномочия не изменились.'),
  gate(O('team','Проверить реальное делегирование','Отметка подтверждает график штатного руководителя.'),f14('delegated')),
  gate(O('successor','Подготовить взрослого преемника','Сохраняется план обучения, не должность и не имущество.'),f14('adult'))])
 gen14('next','Следующее поколение','lexi',[fam642,'Какое направление для тебя главное? Итог учитывает реальные действия, а не только заявление.'],[
  O('family','Семья','Можно продолжать воспитание.'),
  O('education','Образование','Школьный этап и действия учитываются отдельно.'),
  O('successor','Подготовка преемника','Не передаёт собственность.'),
  O('mentor','Наставничество','Не является родительством.'),
  O('independent','Самостоятельная жизнь','Имущество и возможности сохраняются.'),
  O('career','Карьера','Реальный заработок остаётся в журнале.'),
  O('travel','Путешествия','Маршруты остаются добровольными.'),
  O('reset','Новый этап','Все открытые обязательства сохранены.')])
 const end642=(id,title,line,...terms)=>V(id,[title,line,fam642,cash640],[O('next','Продолжить','Итог сохранён. Глава 15 откроется после следующего обновления.')],...terms)
 gen14('end','То, что останется после нас','relex',[
  end642('family','Семья растёт','Семейный профиль действительно создан.',D('gen.next','family'),OR(f14('child'),f14('partner'))),
  end642('education','Вклад в образование','Учебный прогресс подопечного зафиксирован.',D('gen.next','education'),f14('education')),
  end642('successor','Подготовка преемника','Есть взрослый подопечный с практическим опытом и действующее делегирование. Право собственности не передано.',D('gen.next','successor'),f14('successor')),
  end642('mentor','Наставник','Создан профиль взрослого подопечного.',D('gen.next','mentor'),f14('mentor')),
  end642('independent','Самостоятельная жизнь','Ты выбрал жизнь без обязательного семейного сценария.',D('gen.next','independent'),f14('independent')),
  end642('career','Профессиональный путь','После открытия главы была оплаченная работа.',D('gen.next','career'),f14('paid')),
  end642('travel','Путешественник','После открытия главы состоялся реальный переезд.',D('gen.next','travel'),f14('travel')),
  end642('reset','Новый этап','Не все планы реализованы. Опыт, имущество и отношения сохраняются.')])
 // Optional encounters, spending and action receipts.
 const side14=(key,title,who,lines,options,...terms)=>task(14,'extra14.'+key,title,[who],[D('gen.talk'),...terms],[V('base',[lines].flat(),options)])
 const receipt14=(key,title,who,proof,line)=>side14(key,title,who,[line,(s,x)=>{const p=x.family642.proof[proof];return 'День '+p.day+' · '+p.text+' · '+p.delta+' RC.'}],[O('review','Сверить с журналом','Факт сохранён, повторной выплаты нет.')],f14(proof))
 receipt14('care','Совместное время','lexi','care','Совместное действие отмечено в профиле.')
 receipt14('expense','Бытовые покупки','relex','expense','Расход уже проведён через кошелёк.')
 receipt14('wedding','Праздник','marina','celebration','Оплата праздника зарегистрирована.')
 receipt14('house','Покупка жилья','lexi','home','Штатная покупка состоялась.')
 receipt14('repair','Обустройство дома','lexi','repair','Работа по жилью зарегистрирована.')
 side14('school','Начало школы','lexi',[fam642,'Достигнут условный школьный возраст.'],[O('enroll','Начать бесплатное обучение','Школьный этап фиксируется один раз.'),pay14('materials','Материалы · 300 RC','Стоимость списывается через общий кошелёк.',300),O('later','Отложить','Без отметки о школе.')],D('gen.school'),f14('schoolAge'),N(f14('enrolled')))
 side14('books','Книги и пособия','lexi',[fam642,'Приобретение материалов увеличит образовательный прогресс.'],[pay14('buy','Книги · 180 RC','Расход и обучение зарегистрированы.',180),O('later','Отложить покупку','Деньги сохранены.')],f14('person'),OR(f14('schoolAge'),f14('adult')))
 side14('lesson','Дополнительное занятие','sergey',[fam642,'Можно оплатить игровое занятие или отказаться.'],[pay14('pay','Занятие · 400 RC','Прогресс увеличится после оплаты.',400),O('later','Отложить','Никаких расходов.')],f14('person'),OR(f14('schoolAge'),f14('adult')))
 receipt14('rest','День восстановления','lexi','rest','Прогулка или отдых уже состоялись.')
 receipt14('trip','Семейный маршрут','artem','familyTrip','Выбранное совместное действие состоялось: поездка или местный отдых.')
 side14('photo','Память о совместном дне','artem',[fam642,'Воспоминание связано с фактическим совместным временем. Файл камеры не создаётся.'],[O('save','Запомнить момент','Встреча отмечена в истории.')],OR(f14('care'),f14('familyTrip')))
 side14('weekend','Выходной без обязательств','lexi','Лекси · Можно оставить этот день свободным.',[O('rest','Запланировать отдых','День ещё не закрыт.'),O('pass','Не назначать встречу','Никаких обязательств.')],D('gen.firstyears'))
 side14('questions','Разговор о будущем','lexi',fam642,[O('listen','Выслушать подопечного','Доверие повышается.'),O('later','Вернуться позже','Новых расходов нет.')],f14('person'))
 side14('reconcile','После разногласия','lexi',fam642,[O('talk','Спокойно поговорить','Доверие повышается.'),O('later','Дать время','Никаких новых обязательств.')],D('gen.conflict'),f14('person'))
 side14('friends','Старые друзья и новые планы','artem','Артём · Мы можем встречаться независимо от семейного положения.',[O('answer','Оставить связь','Переписка не требует покупки.')],D('gen.talk'))
 side14('gift','Подарок подопечному','lexi',fam642,[pay14('buy','Подарок · 250 RC','Реальный расход и благополучие.',250),O('later','Без покупки','Деньги сохранены.')],f14('person'))
 side14('birthday','Новый возраст','lexi',[fam642,'Возраст вырос по условной семейной шкале, а не по календарю игры.'],[O('remember','Отметить этап','Никаких автоматических выплат.')],f14('schoolAge'))
 side14('goal','Пересмотр цели накоплений','relex',[fam642,cash640],[O('review','Проверить цель','Деньги не переводятся.')],D('gen.capital'))
 receipt14('deposit','Семейный резерв','relex','deposit','Вклад открыт через действующий банк.')
 receipt14('debt','Снижение обязательств','relex','debt','Операция по кредиту состоялась.')
 receipt14('work','Собственный заработок','sergey','paid','Оплаченная работа зарегистрирована.')
 receipt14('course','Собственное образование','sergey','course','Реальный курс зарегистрирован.')
 receipt14('visit','Посещение предприятия','denis','visit','Посещение игрового объекта состоялось.')
 side14('mentoring','Договорённость о наставничестве','sergey',fam642,[O('agree','Обсудить учебный план','Доверие взрослого подопечного растёт.'),O('later','Отложить','Обязательства не возникли.')],f14('mentor'))
 receipt14('project','Практический пример','sergey','project','Реальная операция игрока стала учебным примером, не зарплатой подопечного.')
 side14('materials','Материалы для учебного проекта','denis',fam642,[pay14('buy','Материалы · 300 RC','Расход и образование зафиксированы.',300),O('later','Отложить','Без покупки.')],f14('adult'))
 side14('schoolgoal','Поддержка обучения','lexi',fam642,[pay14('support','Учебные материалы · 200 RC','Реальный расход и образовательный прогресс.',200),O('later','Отложить','Без списания.')],f14('enrolled'))
 side14('council','Разговор о семейных расходах','relex',[fam642,cash640],[O('review','Сверить учёт','Отдельного семейного кошелька нет.')],D('gen.council'))
 side14('interests','Интересы и самостоятельность','lexi',fam642,[O('encourage','Поддержать интерес','Доверие увеличивается.'),O('later','Не навязывать выбор','Новых расходов нет.')],D('gen.character'),f14('person'))
 receipt14('tradition','Первый день традиции','artem','tradition','После выбора традиции состоялось фактическое действие.')
 receipt14('delegation','Переданный график','sergey','delegation','Полномочия переданы штатному руководителю.')
 side14('successor','Подготовка преемника','sergey',[fam642,network640],[O('plan','Составить план обучения','Смена собственника и героя не происходила.')],f14('adult'),D('gen.transfer'))
 side14('independent','Самостоятельный путь','lexi',[fam642,'Семья и дети не являются условием развития.'],[O('continue','Продолжать своим путём','Новых обязательств нет.')],D('gen.addition','none'))
 side14('canceltrip','Изменить планы поездки','artem','Артём · Лучше отменить заранее, чем обещать то, чего не будет.',[O('cancel','Отменить запланированную поездку','Сюжет продолжится, расходы не списываются.')],D('gen.travel'),f14('tripPending'))
 side14('cancelcare','Перенести совместное время','lexi','Лекси · Если не получается, не оставляй план открытым.',[O('cancel','Отменить обязательство','Сюжет продолжится. Забота не засчитана.')],D('gen.firstyears'),f14('carePending'))


 // 64.3 candidate · Chapter 15. Endings reflect facts, never grant assets or reset the world.
 const her15=arc(15,'heritage','gen.end')
 const visited643=(s,x)=>[...new Set([place(s),...(life349State(s).stamps||[]).map(v=>v.split(':')[0]),...(x.trip?.regions||[]).filter(v=>typeof v==='string'),...(x.stage15?.regions||[])])]
 const property643=s=>life349State(s).homes.length+project258Owned(s).length+keys640(s).reduce((n,id)=>{const c=book640(s)[id];return n+(c.mode==='owner'?1:c.mode==='units'?(c.units||registry252Owned(s,id).length):0)},0)+Object.values(s.build289?.projects||{}).filter(p=>p.opened!=null).length
 const ownHotels643=s=>active640(s).filter(id=>['owner','lease'].includes(book640(s)[id].mode))
 const regions643=s=>[...new Set(active640(s).map(network269Region).filter(Boolean))]
 const endings643={
  hotel:['Гостиничный магнат','От трёх действующих гостиничных договоров в двух регионах, хотя бы один собственный или арендованный объект.'],
  realty:['Король недвижимости','От трёх фактически принадлежащих имущественных объектов или лотов.'],
  international:['Международный предприниматель','Действующие гостиничные договоры и в России, и в Абхазии.'],
  finance:['Финансовая независимость','Деньги и вклады не менее 1 млн RC, без банковского и операционного долга; доходы в будущем не гарантированы.'],
  dynasty:['Семейная династия','Брак, выросший ребёнок и подтверждённое обучение. Передачи собственности это не означает.'],
  mentor:['Великий наставник','Взрослый подопечный с реальным учебным примером и образовательным прогрессом.'],
  world:['Человек мира','Посещены не менее трёх игровых регионов.'],
  professional:['Профессионал','Не менее восьми оплаченных рабочих смен и действующая профессия.'],
  manager:['Руководитель команды','Есть действующий гостиничный договор с переданным руководителю графиком.'],
  creator:['Создатель','Собственный построенный объект фактически введён в эксплуатацию.'],
  happy:['Личное счастье','Подтверждённое партнёрство или забота о ребёнке.'],
  newlife:['Новая жизнь','Свободный путь без обязательных активов, семьи или должности.']
 }
 const qualifying643=(s,x,k)=>{
  const b=bank279Summary(s),f=x.family642,p=f?.person,reg=regions643(s)
  switch(k){
   case 'hotel':return active640(s).length>=3&&reg.length>=2&&ownHotels643(s).length>0
   case 'realty':return property643(s)>=3
   case 'international':return reg.some(v=>['gagra','gudauta','sukhum','machara'].includes(v))&&reg.some(v=>['adler','resort','central','mountain','nebug'].includes(v))
   case 'finance':return s.cash+b.deposits>=1000000&&b.debt===0&&b.operatingDebt===0&&!b.workout
   case 'dynasty':return f?.status==='married'&&!!p&&p.kind!=='mentor'&&adult642(s,x)&&p.education>=10
   case 'mentor':return p?.kind==='mentor'&&p.projects>0&&p.education>=5
   case 'world':return visited643(s,x).length>=3
   case 'professional':return totalShifts641(s)>=8&&!!s.career.role
   case 'manager':return delegated641(s).length>0
   case 'creator':return Object.values(s.build289?.projects||{}).some(p=>p.opened!=null)
   case 'happy':return f?.status==='married'||f?.status==='partner'&&x.npc.marina.trust>=2||!!p&&p.kind!=='mentor'&&p.wellbeing>=68
   case 'newlife':return true
   default:return false
  }
 }
 facts.heritage643=(s,x,k)=>{
  const t=x.stage15
  if(k.startsWith('ending:'))return qualifying643(s,x,k.slice(7))
  if(k==='rootReady')return !t?.rootPlan||t.rootPlan.cancelled||!!t.proof.root
  if(k==='tripReady')return !t?.tripPlan||t.tripPlan.cancelled||!!t.proof.tripPlan
  if(k==='eveningReady')return !t?.eveningPlan||t.eveningPlan.cancelled||!!t.proof.evening
  if(k==='rootPending')return !!t?.rootPlan&&!t.rootPlan.cancelled&&!t.proof.root
  if(k==='tripPending')return !!t?.tripPlan&&!t.tripPlan.cancelled&&!t.proof.tripPlan
  if(k==='eveningPending')return !!t?.eveningPlan&&!t.eveningPlan.cancelled&&!t.proof.evening
  return !!t?.proof[k]
 }
 const f15=k=>F('heritage643',k),qual15=k=>f15('ending:'+k)
 const eligible643=(s,x)=>'Подтверждённые варианты финала: '+Object.keys(endings643).filter(k=>qualifying643(s,x,k)).map(k=>endings643[k][0]).join(' · ')+'.'
 const route643=(s,x)=>'Посещено регионов: '+visited643(s,x).map(lifeName).join(' → ')+'.'
 const last643=(s,x)=>{const t=x.stage15;return 'С начала главы: кошелёк '+t.open.cash+' → '+s.cash+' RC · смены '+(t.open.totalShifts??t.open.shifts)+' → '+totalShifts641(s)+' · имущества '+property643(s)+' ед. · гостиничных договоров '+active640(s).length+'. Кошелёк включает переводы и не равен прибыли.'}
 const final643=(s,x)=>'История: '+x.history.filter(h=>h.chapter>=1&&h.chapter<=15).length+' принятых сюжетных решений. Глава 10: '+(x.stage10?.ending||'—')+' · глава 13: '+(x.outlook641?.ending||'—')+' · глава 14: '+(x.outlook642?.ending||'—')+'. Обещаний открыто '+Object.values(x.promises).filter(p=>p.status==='open').length+'.'
 const project643=(s,x)=>{const t=x.stage15;return t?.proof.project?'Подтверждённое действие: день '+t.proof.project.day+' · '+t.proof.project.text+' · '+t.proof.project.delta+' RC.':'Новый проект пока не подтверждён фактическим действием.'}
 function record643(s,x,e,before,shift,delta){
  if(e.kind==='choose636'){
   if(e.id==='heritage.path')x.stage15={open:{...snap640(s,x),totalShifts:totalShifts641(s)},proof:{},regions:[place(s)],legacyPlan:null}
   const t=x.stage15;if(!t)return
   if(e.id==='heritage.roots'&&['visit','local'].includes(e.choice))t.rootPlan={kind:e.choice,day:s.day,cancelled:false}
   if(e.id==='extra15.cancelroot'&&t.rootPlan)t.rootPlan.cancelled=true
   if(e.id==='heritage.project'&&e.choice!=='none')t.projectPlan={kind:e.choice,day:s.day}
   if(e.id==='heritage.travel'&&['trip','local'].includes(e.choice))t.tripPlan={kind:e.choice,day:s.day,cancelled:false,strict:!!(x.live65||e.strict65)}
   if(e.id==='extra15.canceltrip'&&t.tripPlan)t.tripPlan.cancelled=true
   if(e.id==='heritage.evening'&&e.choice==='meet')t.eveningPlan={day:s.day,cancelled:false}
   if(e.id==='extra15.cancelevening'&&t.eveningPlan)t.eveningPlan.cancelled=true
   if(e.id==='heritage.inheritance')t.legacyPlan={choice:e.choice,day:s.day}
   if(e.id==='heritage.end')x.outlook643={ending:x.done[e.id].variant,title:endings643[x.done[e.id].variant][0],day:s.day,chosen:x.done['heritage.choice'].choice,
    finances:{...snap640(s,x),totalShifts:totalShifts641(s)},owned:property643(s),regions:visited643(s,x),family:x.family642?{status:x.family642.status,...(x.family642.partnerId?{partnerId:x.family642.partnerId}:{}),person:person642(x)?{kind:person642(x).kind,name:person642(x).name,age:age642(s,x),education:person642(x).education}:null}:null,
    legacyPlan:t.legacyPlan,project:t.proof.project??null,openPromises:Object.values(x.promises).filter(p=>p.status==='open').map(p=>({who:p.who,title:p.title,due:p.due})),
    personalLoan:x.loan&&!x.loan.repaid?x.loan.amount:0}
   return
  }
  const t=x.stage15;if(!t)return
  const p=t.proof,type=e.t,k=e.kind,id=e.id,row=s.log.at(-1),put=key=>{p[key]={day:before.day,text:row?.desc||k||type,delta}}
  const rest=type==='life349'&&(k==='sleep'||k==='explore'&&e.kindOf==='walk')||type==='personal399'&&k==='activity'&&['rest','walk'].includes(id)
  const travel=type==='life349'&&k==='travel',visit=type==='grace199'&&k==='visit'
  const paid=shift||delta>0&&(type==='journey339'&&k==='mission'||type==='world359'&&k==='daily')
  const manage=type==='ops239'&&k==='policy'||type==='hr249'&&['train','hire','promote','delegate'].includes(k)||type==='hotel519'||type==='live319'
  const building=type==='build289'&&['land','stage','convert65','open'].includes(k)
  const invest=type==='bank279'&&['deposit','withdraw','fundBuy','fundSell','pay'].includes(k)
  if(rest)put('rest')
  if(travel){put('travel');if(!t.regions.includes(place(s)))t.regions.push(place(s))}
  if(visit)put('visit')
  if(paid)put('paid')
  if(type==='ops239'&&k==='policy'&&e.what==='price')put('tariff')
  if(type==='ops239'&&k==='policy'&&e.what==='ads')put('ads')
  if(type==='hr249'&&['train','hire','promote'].includes(k))put('staff')
  if(type==='hr249'&&k==='delegate'&&e.value)put('delegate')
  if(type==='day'&&(s.econ229?.last||[]).length)put('hotelClose')
  if(type==='bank279'&&['pay','restructure'].includes(k))put('debt')
  if(type==='bank279'&&k==='deposit')put('deposit')
  if(type==='bank279'&&['fundBuy','fundSell'].includes(k))put('fund')
  if(type==='build289'&&k==='land')put('land')
  if(type==='build289'&&['stage','convert65','open'].includes(k))put('build')
  if(type==='econ229'&&['sellUnit252','sellRitsa251','accept255'].includes(k)&&delta>0)put('sale')
  if(type==='econ229'&&['sign','buyUnit252','buyRitsa251'].includes(k)||type==='project258'&&k==='buy')put('buy')
  if(type==='personal399'&&k==='study')put('study')
  if(type==='life349'&&k==='buyHome')put('home')
  if(type==='life349'&&['renovate639','furnish639'].includes(k))put('repair')
  if(t.rootPlan&&!t.rootPlan.cancelled&&!p.root&&before.day>=t.rootPlan.day&&
   (t.rootPlan.kind==='visit'?place(s)==='adler'&&(travel||rest||visit):rest||visit))put('root')
  if(t.projectPlan&&!p.project&&before.day>=t.projectPlan.day){
   const kind=t.projectPlan.kind
   if(kind==='work'&&paid||kind==='hotel'&&(manage||type==='day'&&(s.econ229?.last||[]).length)||kind==='build'&&building||kind==='invest'&&invest||kind==='travel'&&travel)put('project')
  }
  if(t.tripPlan&&!t.tripPlan.cancelled&&!p.tripPlan&&before.day>=t.tripPlan.day&&(!t.tripPlan.strict?travel||rest:t.tripPlan.kind==='trip'?travel:rest)){
   put('tripPlan');p.tripPlan.kind=travel?'travel':'local'
  }
  if(t.eveningPlan&&!t.eveningPlan.cancelled&&!p.evening&&before.day>=t.eveningPlan.day&&(rest||visit))put('evening')
 }
 her15('path','Итоги пути','relex',[cash640,fam642,network640,final643,'Релекс · Не будем считать успех только деньгами. Посмотрим, что ты действительно сделал.'],[
  O('review','Подвести итоги своей истории','Снимок текущего состояния сохранён.'),O('life','Начать с личных итогов','Деньги и имущество сохраняются.')])
 her15('roots','Возвращение к истокам','artem',[route643,'Артём · Помнишь Адлер в самом начале? Можно вернуться туда, пройтись рядом с домом или оставить воспоминание как есть.'],[
  O('skip','Вспомнить без поездки','Маршрут не записан.'),O('visit','Вернуться в Адлер','Выполни штатный переезд или прогулку в Адлере.'),O('local','Прогуляться в своём районе','Выполни прогулку, отдых или осмотр.')])
 her15('friends','Старые друзья','lexi',[
  V('friends',['Артём · Мы не всегда соглашались друг с другом. Зато теперь есть что вспомнить.',(s,x)=>'Доверие Артёма '+x.npc.artem.trust+' · Дениса '+x.npc.denis.trust+' · Марины '+x.npc.marina.trust+'.'],[O('listen','Вспомнить пройденное','Артём запомнил разговор.',B('artem',{respect:1},'Вспомнили путь.')),O('space','Сохранить дистанцию','Дружба не является обязательной.')],OR(['relation','artem','trust',1],['relation','denis','trust',1])),
  V('solo',['Лекси · Кто-то остаётся рядом надолго, а кто-то становится частью прошлого. Это тоже история.'],[O('listen','Принять свой путь','Никто не становится другом автоматически.')])],null,[f15('rootReady')])
 her15('audit','Аудит бизнеса','relex',[network640,statement640,cash640,'Собственность, аренда и договор управления считаются отдельно.'],[
  O('review','Сверить фактические показатели','Никакой повторной выручки.'),O('pass','Не расширять бизнес','Прежние договоры продолжают действовать.')])
 her15('project','Последний проект','denis',[assets640,cash640,'Выбери проект по силам либо откажись. Результат появится только после реального действия.'],[
  O('none','Не начинать новый проект','Новых обязательств нет.'),
  O('work','Завершить профессиональную задачу','Выполни оплаченную смену или поручение.'),
  O('hotel','Улучшить действующий отель','Измени управление или закрой день с договором.'),
  O('build','Продвинуть собственную стройку','Подтверди участок, этап или ввод.'),
  O('invest','Проверить финансовый план на деле','Подойдёт банковская операция.'),
  O('travel','Выбрать новый маршрут','Выполни реальный переезд.')])
 her15('brand','Имя и бренд','sergey',[network640,'Сергей · Репутация не появляется от красивого названия. Тарифы, реклама и качество остаются в штатных разделах.'],[
  O('keep','Сохранить текущую стратегию','Переименования и расходов нет.'),O('review','Сравнить сервис и продажи','Реклама и тарифы применяются отдельно.')])
 her15('international','Международный рынок','denis',[route643,network640,survey640,'Денис · Можно изучить новый регион, но обзор рынка не создаёт предприятие.'],[
  O('local','Оставить текущий рынок','Договоры не изменены.'),O('study','Сравнить доступные регионы','Для реальной деятельности нужны действующие механики.')])
 her15('fund','Инвестиционный фонд','relex',[cash640,flow640,scope640,'Вклады и фонд действуют через существующий банк. Отдельная инвестиционная компания не создаётся.'],[
  O('hold','Сохранить ликвидность','Переводов нет.'),O('review','Проверить портфель','Покупки фонда и вклады выполняются в банке.')])
 her15('crisis','Последняя проверка устойчивости','relex',[
  V('risk',[cash640,flow640,'Релекс · Есть фактические обязательства. Не нужно скрывать их ради красивого финала.'],[O('plan','Пересмотреть план платежей','Долг сохраняется до реальной оплаты.'),O('work','Искать доход','Выплаты идут по штатным правилам.')],OR(eligible('low'),F('risk640','due'))),
  V('stable',[cash640,'Релекс · Не будем устраивать выдуманную катастрофу. Проверь запас и реши, стоит ли рисковать.'],[O('plan','Сохранить резерв','Новых долгов нет.'),O('review','Проверить обязательства','Просмотр не меняет баланс.')])])
 her15('deal','Последняя сделка','denis',[project643,'Денис · Намерение, операция и итог — разные вещи. Можно закончить этот этап без новой сделки.'],[
  gate(O('review','Сверить выполненное действие','Факт останется в отчёте.'),f15('project')),
  O('pass','Отложить сделку или проект','Новых расходов и подписей нет.')])
 her15('mentor','Наставник','sergey',[fam642,'Сергей · Передать опыт можно без передачи бизнеса. Если выбран подопечный, его реальное обучение сохраняется.'],[
  O('pass','Не назначать преемника','Никаких обязательств.'),O('teach','Продолжить делиться опытом','Это план, а не новая должность.')])
 her15('city','Как меняется город','artem',[route643,assets640,'Артём · Давай посмотрим, что действительно появилось благодаря твоим решениям.'],[
  O('review','Сверить реальные объекты','Планы строительства не считаются готовыми зданиями.'),O('pass','Оставить это будущему','Новых проектов нет.')])
 her15('collection','Коллекция воспоминаний','lexi',[route643,final643,'Лекси · Воспоминания хранятся в истории решений, а не в выдуманных предметах.'],[
  O('review','Вспомнить поездки и поступки','История сохранена.'),O('next','Продолжить','Никакой награды за просмотр.')])
 her15('travel','Последнее большое путешествие','artem',[route643,data639('route'),'Последнее — только в кампании. После финала можно ездить сколько угодно.'],[
  O('skip','Не планировать поездку','Свободные поездки останутся доступны.'),
  O('trip','Спланировать новый маршрут','Используй действующий транспорт; можно отменить план.'),
  O('local','Провести день рядом с домом','Выполни прогулку или отдых.')])
 her15('inheritance','Наследство','lexi',[fam642,assets640,'Это план распоряжения наследием, не юридическая передача имущества. Собственность и долги остаются у действующего игрока.'],[
  O('keep','Сохранить имущество и обязательства','В реестре ничего не изменено.'),
  gate(O('family','Подготовить семейный план','Наследник не становится собственником автоматически.'),OR(f14('child'),f14('partner'))),
  gate(O('mentor','Передавать знания подопечному','План не передаёт деньги и права.'),f14('mentor')),
  O('delegate','Подготовить передачу управления','Штатное делегирование выполняется отдельно.')],[f15('tripReady')])
 her15('manager','Новый руководитель','sergey',[network640,'Сергей · Проверь действующие полномочия. Назначение и передача графика работают через кадровый раздел.'],[
  gate(O('team','Подтвердить действующее делегирование','Руководитель уже назначен штатной системой.'),f14('delegated')),
  O('hold','Оставить управление без изменений','Ни одна должность не изменена.')])
 const choices643=Object.entries(endings643).map(([id,[label,rule]])=>gate(O(id,label,rule),qual15(id)))
 her15('choice','Важный выбор','lexi',[eligible643,cash640,fam642,'Выбери один из реально доступных итогов. После этого все обычные действия сохраняются.'],choices643)
 her15('evening','Вечер воспоминаний','artem',[final643,'Артём · Можно встретиться в городе, выйти на прогулку или спокойно закончить историю дома.'],[
  O('skip','Закончить без новой встречи','Дополнительных обязательств нет.'),
  O('meet','Выделить время на прогулку или осмотр','Выполни реальное действие; при изменении планов можно отказаться.')])
 her15('legacy','Наследие','relex',[eligible643,last643,final643,'Релекс · Мы сохраняем не только победы. Долги, договоры, отношения, обещания и имущество продолжают существовать.'],[
  O('keep','Сохранить свою историю','В финале не будет автоматической награды, очистки долгов или смены владельца.')],[f15('eveningReady')])
 // Twelve written closing scenes. Reports below are facts, not additional scenes.
 const scenes65={
  hotel:'В холле звонят сразу три телефона. Ты тянешься к ближайшему, но портье уже поднял трубку. Впервые за сезон можно просто сесть в кресло у окна и посмотреть, как работает сеть.',
  realty:'На столе три связки ключей. Артём снимает их крупным планом, а потом просит отвести его туда, где из окна видно море. О ценах за метр он сегодня не спрашивает.',
  international:'Денис разворачивает на капоте карту. На полях два списка дежурных, по одному с каждой стороны границы. «В следующий раз, — говорит он, — проедем этот путь без папки с договорами».',
  finance:'За завтраком ты снова открываешь выписку. На этот раз можно не считать, хватит ли до пятницы. Ты закрываешь телефон и впервые дочитываешь газету до последней полосы.',
  dynasty:'Алекс возвращает семейный альбом. В конце вклеен первый собственный план на год. «Можно я начну с другого города?» На полях ты оставляешь место для обратного адреса.',
  mentor:'Никита приносит свой расчёт. В середине страницы он зачеркнул твоё решение и подписал другое. Ты уже берёшь карандаш, но просишь его сначала объяснить ход мысли.',
  world:'В автобусе тебя принимают за местного и спрашивают дорогу. Ты показываешь короткий путь, а сам идёшь длинным, через знакомый двор, в котором когда-то заблудился.',
  professional:'Новичок на смене спрашивает, как ты успеваешь замечать мелочи. Ты передаёшь ему блокнот. На первой странице до сих пор записана твоя собственная первая ошибка.',
  manager:'Руководитель кладёт на стойку готовый график. В нём нет твоего почерка. Ты впервые спрашиваешь не о замене на завтра, а о том, кому давно пора в отпуск.',
  creator:'Ты останавливаешься там, где когда-то торчал колышек геодезиста. Теперь на этом месте входная дверь. Внутри кто-то долго и старательно вытирает ноги о новый коврик.',
  happy:'Телефон светится на краю стола. Ты переворачиваешь его экраном вниз и просишь рассказать всё с начала. Самая важная часть вечера только начинается.',
  newlife:'Утром на причале ты находишь знакомую скамью. В первый день здесь пришлось решать, куда идти. Сегодня можно остаться, пока не уйдёт последний катер.'
 }
 const end643=(key,extra=[])=>V(key,[endings643[key][0],scenes65[key],endings643[key][1],last643,cash640,fam642,route643,final643,'Лекси · Это только начало. Мир остаётся открытым.'],
  [O('free','Продолжить в свободном мире','Кампания завершена. Деньги, активы, сюжетные решения и текущие обязательства сохранены.')],...extra)
 her15('end','Это только начало','lexi',[
  ...Object.keys(endings643).filter(k=>k!=='newlife').map(k=>end643(k,[D('heritage.choice',k),qual15(k)])),end643('newlife')])
 // 40 optional episodes. All operation receipts require a successful native action.
 const side15=(key,title,who,lines,options,...terms)=>task(15,'extra15.'+key,title,[who],[D('heritage.path'),...terms],[V('base',[lines].flat(),options)])
 const receipt15=(key,title,who,k,line)=>side15(key,title,who,[line,(s,x)=>{const p=x.stage15.proof[k];return 'День '+p.day+' · '+p.text+' · '+p.delta+' RC.'}],[O('review','Сверить с журналом','Факт сохранён, повторного начисления нет.')],f15(k))
 receipt15('root','Возвращение','artem','root','Фактическое возвращение или местный осмотр состоялись.')
 receipt15('walk','Время для себя','lexi','rest','Прогулка или отдых зарегистрированы.')
 receipt15('work','Профессиональный результат','sergey','paid','Оплаченная работа зарегистрирована.')
 receipt15('journey','Новый регион','artem','travel','Штатный переезд зарегистрирован.')
 receipt15('visit','Осмотр гостиницы','denis','visit','Посещение объекта состоялось.')
 receipt15('tariff','Тарифная политика','sergey','tariff','Изменён действующий тариф.')
 receipt15('ads','Реклама','denis','ads','Изменена штатная реклама.')
 receipt15('staff','Развитие команды','sergey','staff','Кадровое действие зарегистрировано.')
 receipt15('delegate','Руководитель принял график','sergey','delegate','Делегирование зарегистрировано.')
 receipt15('close','Закрытый гостиничный день','relex','hotelClose','В штатном журнале есть результат договора.')
 receipt15('debt','Платёж по обязательствам','relex','debt','Банковская операция зарегистрирована.')
 receipt15('deposit','Финансовый резерв','relex','deposit','Вклад открыт через штатный банк.')
 receipt15('fund','Инвестиционная операция','denis','fund','Операция фонда зарегистрирована.')
 receipt15('land','Земельный участок','relex','land','Фактическая операция с участком состоялась.')
 receipt15('build','Строительный этап','sergey','build','Работы зарегистрированы штатным проектом.')
 receipt15('sale','Результат продажи','denis','sale','Продажа проведена через реестр.')
 receipt15('buy','Действующая сделка','denis','buy','Реальная операция зарегистрирована.')
 receipt15('study','Профессиональное обучение','sergey','study','Штатное обучение зарегистрировано.')
 receipt15('home','Собственный дом','lexi','home','Покупка жилья состоялась.')
 receipt15('repair','Обустройство','lexi','repair','Операция ремонта зарегистрирована.')
 receipt15('project','Последний проект на деле','denis','project','Выбранный проект подтверждён действием.')
 receipt15('evening','Свободный вечер','artem','evening','Действие после выбора вечера состоялось.')
 receipt15('trip','Последний маршрут кампании','artem','tripPlan','Реальная поездка либо местная прогулка состоялась.')
 side15('report','Итоговый отчёт','relex',[last643,cash640,statement640],[O('review','Сверить числа','Начисления не складываются с перечислениями.')],D('heritage.audit'))
 side15('oldfriend','Разговор со старым другом','artem','Артём · Не нужно повторять всё прошлое, чтобы остаться на связи.',[O('listen','Выслушать','Разговор сохранён.',B('artem',{respect:1},'Разговор перед финалом.'))],D('heritage.friends'))
 side15('risk','Проверка долгов','relex',[flow640,scope640],[O('review','Сверить обязательства','Долг не списан.')],D('heritage.crisis'))
 side15('brand','Репутация и сервис','sergey',[network640,'Сергей · Качество лучше проверять результатами, а не названием.'],[O('review','Сохранить стратегию','Новая реклама не оплачена.')],D('heritage.brand'))
 side15('international','Регионы бизнеса','denis',[route643,network640],[O('review','Сверить реальные договоры','Просмотр не создаёт новый объект.')],D('heritage.international'))
 side15('budget','Проверка бюджета','relex',[cash640,fam642],[O('review','Сохранить срез','Баланс не изменён.')],D('heritage.fund'))
 side15('collection','История решений','lexi',[final643,route643],[O('review','Вспомнить события','История сохраняется.')],D('heritage.collection'))
 side15('mentor','Учебный план','sergey',fam642,[O('plan','Обсудить следующий навык','Должность и доход не назначены.')],f14('person'),D('heritage.mentor'))
 side15('successor','Полномочия руководителя','sergey',network640,[O('review','Сверить полномочия','Собственность не передана.')],D('heritage.manager'))
 side15('inheritance','План наследия','lexi',[assets640,fam642],[O('review','Сверить намерение','Никакой передачи прав.')],D('heritage.inheritance'))
 side15('family','Близкие люди','marina',fam642,[O('review','Поговорить о будущем','Семейный профиль сохраняется.')],OR(f14('partner'),f14('child')),D('heritage.inheritance'))
 side15('independent','Свобода выбора','lexi','Лекси · Твоя история не обязана заканчиваться семьёй или бизнесом.',[O('review','Продолжать своим путём','Никаких обязательств.')],D('heritage.choice'))
 side15('market','Сравнение рынка','denis',survey640,[O('review','Сверить сезонность','Обзор не является сделкой.')],D('heritage.city'))
 side15('reserve','Устойчивость после финала','relex',[cash640,flow640],[O('review','Оставить резерв под контролем','Деньги не перемещены.')],D('heritage.legacy'))
 side15('cancelroot','Изменить план возвращения','artem','Можно оставить воспоминание без поездки.',[O('cancel','Отменить план','Возвращение не засчитано, история продолжится.')],D('heritage.roots'),f15('rootPending'))
 side15('canceltrip','Отменить поездку','artem','Планы меняются. Никакой обязательной покупки билета.',[O('cancel','Отменить план','Маршрут не засчитан.')],D('heritage.travel'),f15('tripPending'))
 side15('cancelevening','Отменить встречу','lexi','Можно закончить историю без дополнительной встречи.',[O('cancel','Отменить план','Вечер не засчитан, финал остаётся доступным.')],D('heritage.evening'),f15('eveningPending'))

 // 65.3. All new rules start with an explicit journal action. No wall clock or view writes.
 function character(id,temper,goal,activity,initiative,work,money,family,rest){
  Object.assign(profiles[id],{temper,goal,activity,initiative,values:{work,money,family,rest}})
 }
 character('marina','Чуткая','Издать путеводитель','вычитка очерка',4,0,-1,3,2)
 character('artem','Неусидчивый','Открыть фотовыставку','съёмка на причале',6,-1,0,2,3)
 character('sergey','Сдержанный','Обучить смену управляющих','занятие со стажёром',2,3,2,1,-1)
 character('denis','Прямой','Проложить авторский маршрут','проверка дороги',5,2,3,-1,1)
 character('anna','Жизнерадостная','Собрать киноклуб','показ в кинотеатре',4,-2,-1,2,3)
 character('max','Терпеливый','Восстановить старый внедорожник','поиск запчастей',2,1,2,0,2)
 character('david','Созерцательный','Разметить горную тропу','разведка перевала',1,0,-2,1,3)
 character('kristina','Импульсивная','Устроить концерт на берегу','репетиция в клубе',6,2,-1,1,1)
 const remember=(rows,value,n=12)=>{rows.push(value);if(rows.length>n)rows.shift()}
 const moodText=value=>value>=5?'в восторге':value>=2?'в хорошем настроении':value<=-5?'расстроен(а)':value<=-2?'не в духе':'спокойно'
 const clampMood=n=>Math.min(9,Math.max(-9,n))
 function feel(x,id,delta,day,text){
  const p=x.live65.people[id]
  if(!p)return
  p.mood=clampMood(p.mood+delta)
  if(text)remember(p.memories,{day,text,delta},6)
 }
 // 65.6. Consent depends on the chapter route, open commitments and actual shared days.
 const partner65=x=>['partner','married'].includes(x.family642?.status)
 const open65=x=>!x.flags['marina.space']&&!['solo','space','split'].includes(x.done['again.home']?.choice)
 const committed65=x=>open65(x)&&!x.live65?.separated&&['home','couple'].includes(x.done['love.future']?.choice)
 const currentHome65=s=>life349State(s).homes.includes(place(s))||s.life349?.homeDay===s.day||s.journey330?.lastStay?.day===s.day&&network269Region(s.journey330.lastStay.hotel)===place(s)
 function romance65(s,x,add){
  const l=x.live65,r=x.npc.marina,f=x.family642
  if(altActive660(x)||!open65(x)||!x.done['love.signal']||l.noContact)return
  const invited=['yes','time'].includes(L(x,'signal'))&&!x.done['love.status']
  if(!invited&&!committed65(x)&&!l.separated)return
  const section='Марина · наши планы'
  const option=(id,label,note,fn)=>add(id,label,note,fn,section)
  const friendly=r.trust>=2&&r.resentment<3&&r.sympathy>0&&l.people.marina.mood>=-3
  const broken=Object.values(x.promises).some(p=>p.who==='marina'&&p.status==='open')
  if(l.separated){
   if(s.day>=l.separated+5&&!l.noContact&&!l.reconnect&&!broken&&friendly)
    option('reconnect','Предложить начать с разговора','Марина готова поговорить. Новое решение вы примете после встречи.',()=>{l.reconnect=true})
   if(!l.reconnect)return
  }
  if(l.tension&&!l.listened)
   option('listen','Выслушать без оправданий',l.tension,()=>{l.listened=s.day})
  if(l.date){
   const d=l.date
   option('dateNow','День '+d.target+' · '+lifeName(d.region),d.text)
   if(s.day<d.target)option('cancelDate','Заранее отменить',null,()=>{delete l.date;l.pause=s.day+2})
  }else if((friendly||l.listened)&&(!l.tension||l.listened)&&s.day>=(l.pause||0)&&!broken){
   const target=Array.from({length:14},(_,n)=>s.day+n+1).find(day=>free651(x,'marina',day)&&!reserved65(x,day))
   if(target){
    const region=place(s)
    for(const [kind,text] of [['walk','Прогулка с альбомом'],['tour','Экскурсия · 3 500 RC']]){
     if(kind==='tour'&&s.cash<3500)continue
     option('date.'+kind,text+' · день '+target,kind==='walk'?'Марина · Хочу рисовать у воды, без рабочих звонков. '+lifeName(region)+'.':null,emit=>{
      l.date={kind,target,region,text:text+'. Нужен день без работы в районе '+lifeName(region)+'.'}
      emit([message('marina','Жду тебя. День '+target+'. '+l.date.text)],'date65.plan')
     })
    }
   }
  }else option('later','Пока без свиданий',broken?'Марина ждёт исполнения обещания.':'Марине нужно время. Дай ей отдохнуть и вернись к разговору позже.')
  if(l.lastMeeting)option('last','Наша последняя встреча',l.lastMeeting)
  if(committed65(x)&&!l.tension&&l.dates>=2&&friendly&&!l.home&&currentHome65(s,x))
   option('together','Принять предложение жить вместе','Марина · Мне здесь уютно. Оставить второй ключ? '+lifeName(place(s)),()=>{
    l.home=place(s);if(f)f.address=l.home
   })
  if(l.home)option('address','Вместе · '+lifeName(l.home),'Обычные платежи за жильё остаются в разделе недвижимости.')
  if(!invited&&!l.separated){
   if(!l.breakAsked)option('breakAsk','Обсудить расставание',null,()=>{l.breakAsked=true})
   else{
    option('stay','Остаться вместе',null,()=>{delete l.breakAsked})
    option('break','Завершить отношения','Совместные планы прекратятся. Деньги и ответственность за ребёнка сохранятся.',()=>{
     l.separated=s.day;delete l.home;delete l.date;delete l.breakAsked;delete l.tension;delete l.listened
     if(f){f.status='independent';f.budget='separate'}
     l.dates=0
    })
   }
  }
  if(l.separated&&!l.noContact)option('distance','Больше не предлагать отношения',null,()=>{l.noContact=true;delete l.reconnect;delete l.date})
 }
 function dateDay65(s,x,day,emit){
  const l=x.live65,d=l.date
  if(!d)return
  if(d.target===s.day)emit([message('marina','Сегодня у нас встреча. '+d.text)],'date65.reminder')
  if(d.target!==day)return
  delete l.date
  if(!open65(x))return
  const success=d.proof&&!l.today.work
  if(success){
   const shared=x.flags['values.compatible']||l.lastKind&&l.lastKind!==d.kind
   l.dates=(l.dates||0)+1;l.lastKind=d.kind
   l.met=day;l.lastMeeting='День '+day+' · '+lifeName(d.region)+' · '+(d.kind==='tour'?'экскурсия':'прогулка')
   emit([B('marina',{trust:1,closeness:shared?3:1,romance:1,resentment:-1},l.lastMeeting),
    message('marina',l.reconnect?'Хочу попробовать снова. Начнём без обещаний о свадьбе.':l.listened?'Спасибо, что услышал меня. Давай оставим спор позади.':'Я дорисовала лодки. Посмотри, здесь даже тень от твоей руки.')],'date65.met')
   if(l.reconnect){delete l.separated;delete l.reconnect;if(x.family642)x.family642.status='partner'}
   delete l.tension;delete l.listened;l.pause=s.day+1
  }else{
   l.tension=l.today.work?'Я ждала, а ты снова был на работе.':'Я ждала тебя одна. Мне важно, чтобы меня предупреждали.'
   l.missed=day;l.pause=s.day+2;delete l.listened
   emit([B('marina',{trust:-1,resentment:1},l.tension),message('marina',l.tension)],'date65.missed')
  }
 }

 // 66.0: optional alternative relationships after the original chapter 7 choice.
 // Existing Marina journals keep their own story, and native operations own cash.
 const altProfiles660={
  anna:{walk:'Тихая прогулка после кино',tour:'Экскурсия по старому городу',invite:'Хочу провести вечер спокойно, без спешки.',met:'С тобой даже паузы в разговоре приятные.',miss:'Мне важно, чтобы мы заранее предупреждали друг друга.',future:'Мне хочется своего уютного дома и времени для нас.',job:'работа в кинотеатре'},
  kristina:{walk:'Прогулка после репетиции',tour:'Поездка за новыми впечатлениями',invite:'Давай сменим обстановку. Мне нужны новые идеи!',met:'У меня уже есть идея для нашего следующего выхода!',miss:'Я освободила время. Обидно, что мы не встретились.',future:'Хочу строить свою карьеру и не терять наши общие приключения.',job:'организация мероприятий'}
 }
 const altActive660=x=>['dating','couple'].includes(x.live65?.alt660?.status)
 const altPartner660=x=>x.live65?.alt660?.status==='couple'?x.live65.alt660.who:null
 const familyName660=x=>profiles[x.family642?.partnerId||altPartner660(x)||'marina'].name
 const friendly660=(x,id)=>!!x.npc[id].memory.length&&x.npc[id].trust>=1&&x.npc[id].resentment<3&&x.live65.people[id].mood>=-3
 facts.altPartner660=(s,x)=>!!altPartner660(x)
 function attachFamily660(x,id){
  const f=x.family642
  if(!f)return
  const old=f.partnerId||'marina'
  if(old!==id){
   f.formerPartnerWallets??={}
   if(f.partnerWallet)f.formerPartnerWallets[old]=f.partnerWallet
   if(f.formerPartnerWallets[id]){
    f.partnerWallet=f.formerPartnerWallets[id];delete f.formerPartnerWallets[id]
   }else delete f.partnerWallet
   f.partnerId=id
  }
  f.status='partner';f.budget='separate'
 }
 function alternative660(s,x,add){
  const l=x.live65,a=l.alt660,f=x.family642
  if(!x.done['love.future']||committed65(x)||partner65(x)&&!altPartner660(x))return
  const section='Личная жизнь · Анна и Кристина'
  const option=(id,label,note,fn)=>add(id,label,note,fn,section)
  if(!altActive660(x)){
   if(s.day<(a?.pause||0))return
   for(const [id,p] of Object.entries(altProfiles660)){
    if(!friendly660(x,id))continue
    option('romance.'+id,'Предложить свидание · '+profiles[id].name,p.invite,emit=>{
     if(a){l.altHistory660??=[];remember(l.altHistory660,{who:a.who,dates:a.dates,status:a.status},6)}
     l.alt660={who:id,status:'dating',since:s.day,dates:0,meetings:[],pause:s.day}
     emit([message(id,p.invite+' Договоримся о свободном дне.')],'date65.altStart')
    })
   }
   return
  }
  const who=a.who,p=altProfiles660[who],name=profiles[who].name
  option('alt.status',name+' · '+(a.status==='couple'?'пара':'знакомимся ближе'),a.dates+' состоявшихся встреч. '+(a.tension||p.future))
  if(a.tension&&!a.listened)option('alt.listen','Обсудить разногласие',a.tension,()=>{a.listened=true})
  if(a.date){
   option('alt.booked','День '+a.date.target+' · '+lifeName(a.date.region),a.date.text)
   if(s.day<a.date.target)option('alt.cancel','Предупредить и отменить',null,()=>{delete a.date;a.pause=s.day+1})
  }else if((friendly660(x,who)||a.listened)&&(!a.tension||a.listened)&&s.day>=a.pause){
   const target=Array.from({length:14},(_,n)=>s.day+n+1).find(day=>free651(x,who,day)&&!reserved65(x,day))
   if(target)for(const kind of ['walk','tour']){
    if(kind==='tour'&&s.cash<3500)continue
    option('alt.'+kind,p[kind]+' · день '+target,kind==='tour'?'Штатная экскурсия · 3 500 RC.':'Бесплатная прогулка.',emit=>{
     a.date={target,kind,region:place(s),text:p[kind]+'. День без работы в районе '+lifeName(place(s))+'.'}
     emit([message(who,a.date.text)],'date65.altPlan')
    })
   }
  }
  if(a.status==='dating'&&a.dates>=2&&!a.tension&&!a.date&&friendly660(x,who)&&x.npc[who].trust>=3){
   option('alt.couple','Стать парой',p.future,emit=>{
    a.status='couple';a.since=s.day;attachFamily660(x,who)
    emit([B(who,{romance:2,trust:1},'Мы выбрали отношения.'),message(who,'Да. Давай уважать планы друг друга.')],'date65.altCouple')
   })
  }
  if(a.status==='couple'&&!a.tension&&!a.home&&currentHome65(s))
   option('alt.home','Общий адрес · '+lifeName(place(s)),'Жильё уже доступно. Собственность не меняется.',()=>{a.home=place(s);if(f)f.address=a.home})
  if(f?.partnerId===who&&f.status==='partner'&&x.done['gen.wedding']&&!a.tension&&friendly660(x,who)&&!a.date){
   if(!a.proposal)option('alt.propose','Обсудить брак',p.future,()=>{a.proposal=s.day})
   else if(s.day>a.proposal)option('alt.marry','Подтвердить брак без расходов','Добровольная игровая регистрация.',emit=>{
    f.status='married';f.marriedDay=s.day;delete a.proposal
    emit([message(who,'Мы приняли решение вместе.')],'date65.altMarriage')
   })
  }
  if(f?.partnerId===who&&partner65(x))option('alt.budget',f.budget==='shared'?'Раздельный бытовой бюджет':'Делить бытовые расходы','Меняется только режим следующих покупок.',()=>{f.budget=f.budget==='shared'?'separate':'shared'})
  if(!a.breakAsked)option('alt.breakAsk','Обсудить расставание',null,()=>{a.breakAsked=true})
  else {
   option('alt.stay','Продолжить отношения',null,()=>{delete a.breakAsked})
   option('alt.break','Подтвердить расставание','Имущество, личные деньги и дети сохраняются.',()=>{
    a.status='separated';a.pause=s.day+5;delete a.date;delete a.home;delete a.breakAsked;delete a.proposal
    if(f?.partnerId===who){f.status='independent';f.budget='separate'}
   })
  }
 }
 function alternateDay660(s,x,day,emit){
  const a=x.live65.alt660,d=a?.date
  if(!d)return
  const who=a.who,p=altProfiles660[who]
  if(d.target===s.day)emit([message(who,'Сегодня наша встреча. '+d.text)],'date65.altReminder')
  if(d.target!==day)return
  delete a.date
  const kept=!!d.proof&&!x.live65.today.work
  remember(a.meetings,{day,kind:d.kind,region:d.region,kept},12)
  if(kept){
   a.dates++;a.lastDay=day;a.lastMeeting=p[d.kind];a.pause=s.day+1
   const repaired=!!a.tension
   delete a.tension;delete a.listened
   emit([B(who,{trust:1,closeness:2,romance:1,resentment:-1},p[d.kind]),message(who,repaired?'Спасибо, что выслушал меня. '+p.met:p.met)],'date65.altMet')
  }else{
   a.tension=p.miss;a.pause=s.day+2;delete a.listened;delete a.proposal
   emit([B(who,{trust:-1,resentment:1},p.miss),message(who,p.miss)],'date65.altMissed')
  }
 }

 function household65(s,x,add){
  const l=x.live65,f=x.family642,p=f?.person
  if(!f)return
  const section='Дом и семья',w=f.partnerWallet
  if(partner65(x)){
   add('wallet',familyName660(x)+' · '+(w?.balance||0)+' RC',(f.partnerId?'Рабочих смен':'Смен в редакции')+' · '+(w?.shifts||0)+'. '+(f.budget==='shared'?'Бытовые расходы можно делить.':'Раздельные финансы.'),null,section)
   if(f.budget==='shared'&&w?.balance>=150&&s.cash>=150&&w.purchase!==s.day)
    add('groceries','Купить продукты · по 150 RC','Разовая покупка на двоих. С каждого кошелька спишется 150 RC.',()=>{
     w.balance-=150;w.spent+=150;w.purchase=s.day
     f.expenses.push({id:'groceries',day:s.day,cost:150,partner:150})
     if(p)adjust642(p,'wellbeing',2)
     return -150
    },section)
  }
  if(!p)return
  const job=p.employment
  add('child',p.name+' · '+age642(s,x)+' лет',job?job.role+' · '+job.status+' · на личном счёте '+job.balance+' RC':
   'Обучение · '+p.education+'. '+(p.schoolDay?'Учится в школе.':'Можно выбрать совместное занятие.'),null,section)
  if(!adult642(s,x)&&!f.study&&s.day>=(f.nextStudy||0))
   add('study','Договориться о занятии','За два дня выйдите на прогулку. Занятие пройдёт на свежем воздухе.',()=>{f.study={due:s.day+1}},section)
  if(f.study)add('lesson','Занятие до дня '+f.study.due,'Нужна прогулка в свободном мире.',null,section)
  if(p.dispute)add('reconcile','Обсудить сорванный план','Дайте ребёнку выбрать следующее занятие.',()=>{
   delete p.dispute;adjust642(p,'trust',2);f.nextStudy=s.day+1
  },section)
 }
 function householdDay65(s,x,day,emit){
  const l=x.live65,f=x.family642,p=f?.person
  if(!f)return
  const agenda=x.stage13?.npc648||l.npc648
  const who=f.partnerId||'marina',worker=agenda?.history.at(-1)?.people.find(a=>a.who===who)
  if(partner65(x)&&worker?.status==='busy'&&worker.plan===(altProfiles660[who]?.job||'редакционные задачи')){
   const w=f.partnerWallet??={shifts:0,earned:0,spent:0,balance:0}
   w.shifts++;w.earned+=900;w.balance+=900;w.lastShift=day
  }
  if(!p)return
  if(f.study&&day>=f.study.due){
   delete f.study;f.nextStudy=s.day+2;p.dispute=true;adjust642(p,'trust',-3)
  }
  if(!adult642(s,x)||p.kind==='mentor')return
  if(!p.employment){
   p.employment={role:p.education>=10?({creative:'Иллюстратор',practical:'Техник',social:'Администратор'}[p.interest]||'Помощник редактора'):'Стажёр',
    applied:s.day,status:'собеседование',shifts:0,balance:0}
   return
  }
  const j=p.employment
  if(j.status==='собеседование'&&s.day>=j.applied+(p.education>=10?2:5)){
   j.status='работает';j.start=s.day
   emit([message('lexi',p.name+' самостоятельно нашёл работу. Должность — '+j.role+'.')],'family65.job')
  }
  if(day>=j.start&&weekday647(day)<5){
   j.shifts++;j.balance+=j.role==='Стажёр'?450:850;j.lastShift=day
   if(j.shifts===10){p.independent=day;adjust642(p,'trust',3)}
  }
 }
 // 65.7. One witness and at most one recipient. No propagation from retellings.
 function opinion65(s,x,day,source,kind,text,weight,alreadyScored=false){
  const l=x.live65,q=circle651(x)
  if(!visibleSocial65(x,source)||!relationAllowed650(x,source))return
  const news=l.news??=[]
  if(news.some(r=>r.day===day&&r.kind===kind&&r.source===source))return
  const row={source,day,kind,text,weight}
  const link=Object.values(q?.pairs||{}).filter(p=>p.people.includes(source)&&p.meetings&&p.friendship>p.rivalry)
   .sort((a,b)=>b.friendship-a.friendship).find(p=>p.people.every(id=>relationAllowed650(x,id)))
  if(link){
   const recipient=link.people.find(id=>id!==source)
   const credibility=link.friendship-link.rivalry-link.jealousy
   if(credibility>=2&&x.npc[recipient].memory.length){
    row.recipient=recipient;row.credibility=credibility
    const effect=credibility>=6?weight:Math.sign(weight)
    const p=l.people[recipient]
    p.impression=clampMood((p.impression||0)+effect)
    feel(x,recipient,effect,day,profiles[source].name+' · '+text)
   }
  }
  remember(news,row,18)
  if(!alreadyScored)l.standing=clampMood((l.standing||0)+weight)
 }
 function reputation65(s,x,day){
  const l=x.live65,t=l.today,q=circle651(x)
  for(const [id,p] of Object.entries(x.promises)){
   if(!l.open.includes(id))continue
   if(!['kept','broken'].includes(p.status))continue
   const kept=p.status==='kept'
   opinion65(s,x,day,p.who,'promise.'+id,(kept?'Выполнено · ':'Сорвано · ')+p.title,kept?1:-2,true)
  }
  l.open=Object.keys(x.promises).filter(k=>x.promises[k].status==='open')
  if(q?.invite?.closed===day&&['kept','missed'].includes(q.invite.status)){
   const i=q.invite,kept=i.status==='kept'
   opinion65(s,x,day,i.people[0],'meeting',kept?'Пришёл на встречу':'Компания ждала зря',kept?1:-2,true)
  }
  for(const a of x.stage13?.calendar647?.history||[]){
   if(a.closed===day&&['kept','conflict','missed'].includes(a.status))
    opinion65(s,x,day,calendarMap647[a.key].who,'calendar',a.status==='kept'?'Встретились вовремя':'Не пришёл в назначенный день',a.status==='kept'?1:-2,true)
  }
  if(t.paid&&day>=(l.nextWork||0)){opinion65(s,x,day,'sergey','work','Оплаченная работа выполнена',1);l.nextWork=day+7}
  if(t.team)opinion65(s,x,day,'sergey','team',t.team,1)
  if(t.help)opinion65(s,x,day,'artem','mediation','Помог друзьям помириться',1)
  if(l.missed===day)opinion65(s,x,day,'marina','miss','Не пришёл на свидание',-2)
  if(l.met===day)opinion65(s,x,day,'marina','date','Нашёл время для встречи',1)
  if(t.deal)opinion65(s,x,day,'denis','deal',t.deal.text,t.deal.weight)
  if(q)q.reputation.score=Math.max(-20,Math.min(20,q.reputation.kept-2*q.reputation.broken+(l.standing||0)))
 }
 // 65.8. The referral and the joint assignment are optional. RW39 owns the job,
 // tender, hotel, training and pricing operations, including all charges.
 function business65(s,x,add){
  const l=x.live65,b=l.business,section='Работа и связи'
  const action=(id,label,note,fn)=>add(id,label,note,fn,section)
  const trusted=x.npc.sergey.trust>=1||l.standing>0||totalShifts641(s)>=3
  if(!trusted){
   action('intro','Сергей · встреча после работы','Выполни оплачиваемое поручение или смену. Вакансии открыты и без знакомства.')
   return
  }
  if(!b){
   action('referral','Попросить рекомендацию у Сергея','Кадровая служба предложит практику. Выбор профессии и оплата идут через обычные смены.',emit=>{
    l.business={trust:1,projects:0,met:s.day,role:s.career.role==='admin'?'maid':'admin'}
    emit([message('sergey','Я передал твой контакт в отдел кадров. Загляни в «Вакансии и смены», если есть время.')],'offer65.intro')
   })
   return
  }
  const role=careerRole(b.role)
  action('contact','Сергей · '+(b.trust<=0?'ждёт нового результата':b.projects?'доверяет тебе':'рекомендует тебя'),
   b.introduced?'Денис познакомил тебя с владельцами сети.':'Вакансия по рекомендации · '+role.name+'. Выполни смену по рекомендации или три обычные смены.')
  if(!b.introduced&&(b.reference||totalShifts641(s)>=3))
   action('network','Попросить представить владельцам','Денис готов познакомить с участниками тендеров.',emit=>{
    b.introduced=s.day
    emit([message('denis','Владельцам нужен пример совместной работы. Начните со смены или обучения команды.')],'offer65.owner')
   })
  if(b.project){
   const p=b.project
   action('current','Совместный проект до дня '+p.due,p.id?
    econ229Data[p.id].name+' · обучи сотрудника и измени тариф. '+(p.staff?'Обучение принято. ':'')+(p.price?'Тариф принят.':''):
    role.name+' · нужны две оплаченные смены в разные дни. Выполнено '+p.days.length+' из 2.')
  }else if(!b.pitch&&s.day>=(b.next||0)){
   action('project','Принять практику · 5 дней','Сергей предлагает вместе наладить работу службы. Нужны две смены по рекомендации. При срыве доверие уменьшится.',()=>{
    b.project={start:s.day,due:s.day+4,days:[]}
   })
   for(const id of active640(s).filter(id=>book640(s)[id].hr249).slice(0,3))
    action('project.'+id,'Обновить сервис · '+econ229Data[id].name,'За 7 дней оплати обучение и измени тариф в управлении отелем. Проверь бюджет перед согласием.',()=>{
     b.project={id,start:s.day,due:s.day+6,days:[]}
    })
  }
  if(!b.introduced)return
  if(b.project){
   action('conflict','Конфликт интересов','Пока идёт совместный проект, Денис не представляет тебя на переговорах. Обычная заявка остаётся доступной.')
   return
  }
  if(b.pitch){
   const p=b.pitch
   action('negotiating',econ229Data[p.id].name+' · до дня '+p.due,
    'Предпочтение собственника · '+network269Plans[p.plan]+', '+(p.mode==='manager'?'управление':'аренда')+'. Бонус к оценке только за совпадение обоих условий. Заявка платная.')
   action('withdraw','Отказаться от представительства','Подготовка завершится без заявки.',()=>{delete b.pitch;b.next=s.day+1})
  }else if(b.projects&&b.trust>0&&s.network269){
   for(const id of network269Ids().filter(id=>!book640(s)[id]&&network269Region(id)===place(s))){
    const q=network269Quote(s,id,'manager','service')
    if(!q||!s.network269.scouted.includes(q.region))continue
    action('pitch.'+id,'Переговоры · '+econ229Data[id].name,'Пять дней на подготовку. Тендер, визит, резерв и оплата остаются обязательными.',()=>{
     b.pitch={id,mode:q.preferredMode,plan:q.preferred,due:s.day+4,bonus:Math.min(3,b.trust)}
    })
   }
  }else action('prepare','Как открыть переговоры','Заверши проект, открой конкуренцию и исследуй текущий регион. Отрицательное доверие восстанавливается новой практикой.')
 }
 function recordBusiness65(s,x,e,shift,delta,before,emit){
  const l=x.live65,b=l.business
  if(!b)return
  if(shift&&e.role===b.role&&!b.reference){
   b.reference=s.day
   emit([message('sergey','Твою смену подтвердили. Могу представить тебя Денису.')],'offer65.reference')
  }
  if(e.t==='network269'&&e.kind==='bid'&&b.pitch?.id===e.id){
   b.lastBid={...b.pitch,day:s.day,won:!!book640(s)[e.id],paid:-delta}
   delete b.pitch
  }
  if(e.t==='day'&&b.pitch&&s.day>b.pitch.due)delete b.pitch
  const p=b.project
  if(!p)return
  if(p.id){
   if(e.id===p.id&&e.t==='hr249'&&e.kind==='train'&&delta<0)p.staff=s.day
   if(e.id===p.id&&e.t==='ops239'&&e.kind==='policy'&&e.what==='price'&&e.value!==before.policy)p.price=s.day
  }else if(shift&&e.role===b.role&&!p.days.includes(s.day))p.days.push(s.day)
  const success=p.id?!!(p.staff&&p.price&&active640(s).includes(p.id)):p.days.length===2
  if(!success&&s.day<=p.due)return
  b.last={...p,success,closed:s.day};delete b.project;b.next=s.day+2
  b.trust=Math.max(-2,Math.min(5,b.trust+(success?2:-2)))
  if(success)b.projects++
  const text=success?'Совместный проект принят':'Нарушен срок совместного проекта'
  l.today.deal={text,weight:success?2:-2}
  emit([B('sergey',{trust:success?1:-1},text),message('sergey',text+'. '+(success?'Спасибо за работу.':'Обсудим новую задачу через пару дней.'))],'offer65.result')
 }
 function succession65(s,x,add){
  const f=x.family642,p=f?.person,l=x.live65
  if(!x.outlook643||!p||!adult642(s,x))return
  const offer=(id,label,note,fn)=>add(id,label,note,fn,'Преемник · '+p.name)
  const job=p.employment
  if(p.kind!=='mentor'&&p.independent&&job){
   if(!p.inheritance&&s.cash>=1000)
    offer('estate','Передать 1 000 RC из кошелька','Безвозвратная передача взрослому ребёнку. Обязательства остаются у тебя.',()=>{
     job.balance+=1000;p.inheritance={day:s.day,cash:1000}
     return -1000
    })
   if(p.inheritance)offer('transferred','Передано · 1 000 RC','День '+p.inheritance.day+'. Учтено на личном счёте.')
   const region=place(s),life=life349State(s),repair=life.repairs?.[region]
   if(!p.home&&life.homes.includes(region)&&(!repair||repair.end<=s.day)){
    if(l.deed!==region)offer('deed','Подготовить передачу жилья',lifeName(region)+' · квартира перейдёт взрослому ребёнку.',()=>{l.deed=region})
    else{
     offer('signDeed','Подтвердить передачу жилья','Твой список собственности уменьшится. Вместе с квартирой перейдёт ремонт. Действие необратимо.',()=>{
      p.home={region,day:s.day,repair:repair??null}
      life.homes.splice(life.homes.indexOf(region),1)
      if(repair)delete life.repairs[region]
      if(l.home===region)delete l.home
      if(f.address===region)f.address=null
      delete l.deed
     })
     offer('cancelDeed','Отменить передачу',null,()=>{delete l.deed})
    }
   }
   if(p.home)offer('homeReceipt','Жильё наследника',lifeName(p.home.region)+' · передано в день '+p.home.day)
  }
  if(l.mandate){
   const a=l.mandate
   offer('revoke','Вернуть контроль над тарифом',econ229Data[a.id].name+' · решений преемника '+a.decisions+'. Кадровый график не изменится.',()=>{delete l.mandate})
  }else if(p.projects||p.independent){
   for(const id of delegated641(s).filter(id=>econ229Open(s,id)))
    offer('delegate.'+id,'Поручить тариф · '+econ229Data[id].name,
     'Когда ты на объекте, преемник раз в неделю меняет тариф в пределах 90–110% по загрузке. Отозвать можно здесь.',()=>{
      l.mandate={id,start:book640(s)[id].start,next:s.day,decisions:0}
     })
  }
 }
 function successionDay65(s,x,day,emit){
  const l=x.live65,a=l.mandate
  if(!a)return
  const c=book640(s)[a.id]
  if(!c||!c.ops239||a.start!==c.start||!delegated641(s).includes(a.id)){
   delete l.mandate;return
  }
  if(day<a.next||!econ229Open(s,a.id))return
  const row=s.econ229?.last?.find(v=>v.id===a.id)
  if(!row||!row.rooms||!Number.isFinite(row.sold))return
  a.next=day+7
  const rate=row.sold/row.rooms,value=rate<.55?90:rate>.85?110:100
  if(c.ops239.price===value)return
  ops239Event(s,{t:'ops239',kind:'policy',day:s.day,id:a.id,what:'price',value})
  a.decisions++;a.last={day:s.day,value,sold:row.sold,rooms:row.rooms}
  emit([message('sergey',x.family642.person.name+' меняет тариф · '+econ229Data[a.id].name+' · '+value+'%.')],'family65.rate')
 }
 // 65.9. Fixed scenes, not substitutions into a financial report. Indexes are save IDs.
 const letters65=[]
 function letters(theme,rows){
  for(const [who,text,reply,answer] of rows)letters65.push({theme,who,text,reply,answer})
 }
 letters('hotel',[
  ['sergey','В двух отелях кончился лёд. На телефоне сразу две кухни. С кого начать?','Спросить, где уже ждут гости','Повар поднимает трубку. Вторая кухня пока только готовится к вечеру.'],
  ['artem','Фотографирую пустой холл. В стекле всё время отражается ночной портье.','Оставить его в кадре с согласия','Портье поправляет воротник. Теперь это его портрет.'],
  ['anna','В кинотеатре при отеле дождь заглушает диалоги. Включить музыку?','Предложить немое кино','Тапёром вызвался мальчишка из первого ряда. Зал хлопал стоя.'],
  ['max','Нашёл под старым ковром мозаику. Завтра здесь снова будут чемоданы.','Попросить снять узор на память','На фотографии виден первый герб гостиницы.'],
  ['kristina','Открытие сезона совпало с тихим часом. Артисты уже у подъезда.','Перенести репетицию на пляж','Море оказалось лучшим метрономом.'],
  ['david','Группа пришла с перевала в грязных ботинках и замерла у белого ковра.','Подсказать вход через двор','У двери нашлась щётка, а за ней целая очередь благодарных туристов.'],
  ['denis','Водители спорят, чей автобус первым подать к крыльцу.','Сверить время вылета групп','Первым поехал тот, кто чуть не опоздал на рейс.'],
  ['sergey','Старые ключи больше не подходят к электронным замкам. Выкинуть связку?','Сохранить у стойки как историю','Постоялец узнал свой номер по медной бирке.']
 ])
 letters('realty',[
  ['artem','Хочу снять вид из одной квартиры в четыре сезона. С какого месяца начать?','С зимы, когда видна линия гор','В январском кадре город оказался совсем прозрачным.'],
  ['max','Во дворе спорят из-за пустующего сарая. Мне нужна мастерская, детям место для велосипедов.','Нарисовать план на двоих','У стены хватает места и для стойки, и для верстака.'],
  ['anna','На стене подъезда остались отметки роста прежних жильцов. Маляр уже открыл банку.','Спросить соседей об этой стене','На следующем этаже нашёлся взрослый Миша с третьей отметки.'],
  ['sergey','В объявлении «три минуты до моря». Человек с коляской идёт двадцать.','Указать оба маршрута','Собственник впервые прошёл длинной дорогой сам.'],
  ['denis','Два дома на улице с одинаковым номером. Курьер третий раз приезжает не туда.','Описать цвет ворот','Фраза «за зелёной калиткой» спасла сегодняшний вечер.'],
  ['kristina','Хозяйка сдаёт студию художнику. На стенах просит ничего не вешать.','Предложить переносные мольберты','Получилась выставка, которую можно увезти за один вечер.'],
  ['david','Балкон выходит на склон. После дождя к дому бежит ручей.','Попросить осмотреть водосток','На схеме забыли старую канаву. Хорошо, что заметили до ремонта.'],
  ['anna','Во дворе есть глухая стена. Думаю о летнем кино, соседи думают о сне.','Предложить наушники','Первый ряд смеётся в полной тишине.']
 ])
 letters('international',[
  ['denis','На двух сторонах границы у одного блюда разные названия. Как подписать меню?','Оставить оба варианта','Повар добавил третью строку — как говорила его бабушка.'],
  ['sergey','На созвоне все кивают, а планы заезда расходятся на сутки.','Попросить зачитать даты вслух','Вместо «в следующую пятницу» появились число и месяц.'],
  ['artem','Собрал альбом о побережье. Редактор просит провести на развороте линию границы.','Показать два берега с воды','Одна волна прошла через весь разворот.'],
  ['david','У туристов карта кончается посреди тропы. За перевалом другой издатель.','Посоветовать местного проводника','Нас встретили у развилки. Дальше пошли вместе.'],
  ['anna','Субтитры к фильму есть только на одном языке. В зале гости из двух городов.','Пригласить переводчика на обсуждение','Разговор после титров занял больше времени, чем фильм.'],
  ['max','Коллега прислал фото сломанной детали. Номера в каталогах не совпадают.','Сверить размеры по чертежу','Название разное, а отверстия под болты на одном месте.'],
  ['kristina','В двух гостиницах готовят один фестиваль. Кто будет ведущим?','Пусть сцены отвечают друг другу','Первую песню начали в Сочи, припев подхватили в Гагре.'],
  ['denis','Гости хотят привезти домой память о поездке. На полке только одинаковые магниты.','Собрать адреса местных мастерских','Группа задержалась у гончара до самого заката.']
 ])
 letters('finance',[
  ['sergey','Знакомый считает лимит по карте частью накоплений. Хочет уезжать на год.','Предложить отдельно выписать долги','Год превратился в лето. Зато теперь он знает цену поездки.'],
  ['anna','Сохранила первый билет из нашей кассы. Помню цену и совсем не помню фильм.','Спросить, с кем она ходила','С сестрой. И название сразу вспомнилось.'],
  ['max','На распродаже два одинаковых станка. У одного нет запасных частей.','Уточнить стоимость обслуживания','Сервисный мастер нашёл в смете ещё три строки.'],
  ['artem','Заказчик предложил оплату рекламой. А студию просят оплатить сегодня.','Помочь сформулировать встречное предложение','Я назвал цену за съёмку и отдельно обсудил упоминание.'],
  ['denis','После рейса у меня сходится касса, но на новый комплект шин не остаётся.','Напомнить об износе за километр','В блокноте появилась отдельная графа на резину.'],
  ['kristina','Все билеты проданы, а бухгалтер говорит, что рано праздновать.','Сверить авансы и расходы сцены','Теперь понимаю, почему полная касса ещё ничего не обещает.'],
  ['david','Хочу месяц провести в горах. Как прикинуть, на сколько хватит запасов?','Начать с пути обратно','Обратный билет первым лёг в карман рюкзака.'],
  ['sergey','В семье спорят, на что отложить первые свободные деньги.','Сначала выслушать каждого','Оказалось, у всех одна мечта, только называли её по-разному.']
 ])
 letters('dynasty',[
  ['anna','В семейном альбоме нет ни одной подписи. Кто первым всё это вспомнит?','Начать со старшего в семье','За вечер записали три истории про одно и то же лето.'],
  ['max','Племянник взял мой ящик с инструментами и всё разложил иначе.','Спросить о его системе','Теперь я тоже знаю, где лежит каждый ключ.'],
  ['artem','Три поколения на одном снимке. Все пытаются усадить бабушку в центр.','Дать ей выбрать место','Она встала за камерой. Получился её первый автопортрет с таймером.'],
  ['denis','Сын моего друга хочет возить гостей по новому маршруту. Отец обиделся.','Предложить отцу проехать пассажиром','На третьей остановке отец сам попросил карту.'],
  ['sergey','Семейный совет перешёл на крик. Младшим так и не дали слова.','Предложить круг без перебиваний','Тихий голос с края стола изменил весь разговор.'],
  ['david','На старой тропе дети нашли зарубки своих родителей. Добавить новые?','Нарисовать их в походной книге','Дерево осталось целым. В книге теперь две даты.'],
  ['kristina','Хочу повторить мамин концерт. Нашла ноты, но финал утерян.','Пригласить младших дописать музыку','Последние восемь тактов теперь наши.'],
  ['anna','Бабушка просит оцифровать кассету. На ней час пустого двора.','Дослушать до конца','На последних секундах слышно, как дед зовёт всех к столу.']
 ])
 letters('mentor',[
  ['sergey','Стажёр сделал расчёт медленнее меня, но нашёл ошибку в исходных данных.','Дать ему провести разбор','Сегодня я сел за последнюю парту.'],
  ['artem','Ученица снимает только тени. По программе у нас портрет.','Попросить портрет без лица','По тени на стене все узнали нашего соседа.'],
  ['max','Мой ученик молчит, когда не понимает инструкцию.','Показать собственный неудачный чертёж','Он улыбнулся и достал целую тетрадь вопросов.'],
  ['anna','Новичок боится первым открыть кинозал. Билеты уже проверены.','Пройти с ним путь зрителя','Он сам заметил, что забыл включить свет на лестнице.'],
  ['kristina','Помощница просит поставить её имя на афише.','Перечислить её задачи в титрах','Оказалось, без неё у нас не было бы второго отделения.'],
  ['denis','Стажёр запомнил все даты, но группа отстаёт на полквартала.','Посоветовать оглядываться на последнего','Теперь он рассказывает истории на остановках.'],
  ['david','Новенький хочет сразу вести группу на вершину.','Доверить ему первый отрезок','У первой развилки он сам попросил проверить компас.'],
  ['sergey','Выпускник зовёт меня на свою первую лекцию. Что ему подарить?','Прийти с вопросом по теме','Он ответил лучше, чем когда-то отвечал я.']
 ])
 letters('world',[
  ['david','На перевале туман. Отсюда обычно показываю группе весь хребет.','Предложить послушать долину','По звуку воды мы нашли водопад раньше, чем увидели.'],
  ['denis','У меня час между рейсами в незнакомом городе. Что успеть?','Сходить на местный рынок','Вернулся с историей о самом старом дереве на площади.'],
  ['artem','В дороге остался один кадр на плёнке. Передо мной закат и вокзал.','Поймать отражение в окне вагона','По небу теперь проходит расписание поездов.'],
  ['anna','В гостинице забыли книгу. На полях записаны названия городов.','Передать её в бюро находок','Хозяйка нашлась. Она ведёт дневник прямо в полях.'],
  ['max','Путешественники спрашивают, что взять с собой в старую машину.','Начать с осмотра до отъезда','Нашли потёртый ремень ещё в гараже.'],
  ['kristina','Меня зовут на гастроли, а я не знаю ни слова на местном языке.','Выучить приветствие вместе','Первую фразу зал закончил за меня.'],
  ['david','На тропе лежит стопка камней. Похожа на указатель, но направление странное.','Свериться с официальными метками','Это оказался чей-то замок. Поворот был дальше.'],
  ['denis','Все хотят поскорее приехать, а один пассажир просит остановку у старой школы.','Согласовать короткую паузу','На крыльце его ждала первая учительница.']
 ])
 letters('professional',[
  ['sergey','В конце смены гость просит повторить фамилию сотрудника. Тот уже ушёл.','Найти запись в сменном журнале','Завтра благодарность дойдёт до нужного человека.'],
  ['max','Мастер слышит неисправность по звуку. Как этому научить?','Записать две работающие машины','На замедленной записи щелчок услышали все.'],
  ['anna','В зале погас проектор. Зрители уже тянутся к выходу.','Честно назвать время проверки','Наш механик получил пять спокойных минут на диагностику.'],
  ['artem','В договоре на съёмку забыли указать, кто выбирает снимки.','Составить короткий лист согласования','Мы совпали в девяти кадрах из десяти.'],
  ['denis','Гид второй час говорит без остановки. Экскурсанты перестали задавать вопросы.','Предложить минуту тишины','Первый же вопрос оказался о том, что мы чуть не проехали.'],
  ['kristina','Микрофон зашумел во время выступления. Все смотрят на певицу.','Проверить запасной канал','Звукооператор кивнул. Следующий куплет прошёл чисто.'],
  ['david','Один из проводников возвращается за забытыми вещами каждый рейс.','Продумать парную проверку рюкзаков','Сегодня первым нашли мой забытый термос.'],
  ['sergey','Две смены пользуются разными названиями для одних и тех же задач.','Собрать общий словарь','Вечерняя передача дел заняла одну страницу.']
 ])
 letters('manager',[
  ['sergey','На планёрке говорят только старшие. В подсобке при этом совсем другие идеи.','Начать встречу с ночной смены','Они первыми заметили очередь перед завтраком.'],
  ['anna','Билетёр и кассир хотят поменяться выходными. Кто должен решать?','Спросить, кто подхватит их задачи','Они уже договорились с коллегами и принесли готовый график.'],
  ['max','Команда ждёт, что я лично осмотрю каждый автомобиль.','Разделить проверку по узлам','У каждого мастера появился свой участок ответственности.'],
  ['denis','Два водителя одновременно претендуют на красивый маршрут.','Предложить чередование рейсов','На обороте карты они сами составили очередь.'],
  ['kristina','На сцене все выполняют команды двух режиссёров одновременно.','Выбрать одного ведущего репетиции','Наконец-то занавес поднялся с первого раза.'],
  ['artem','Помощник хочет выбрать обложку альбома. Я уже настроился спорить.','Сравнить макеты без подписей','Я выбрал его версию и только потом заметил инициалы.'],
  ['david','Две группы идут с разной скоростью. У нас два проводника.','Назначить общую точку встречи','На поляне обе группы успели к чаю.'],
  ['sergey','Управляющий спрашивает разрешение даже на замену лампы.','Уточнить предел его полномочий','Список решений на согласование уместился на ладони.']
 ])
 letters('creator',[
  ['max','В макете нового дома дверь открывается прямо на лестницу.','Проверить путь с чемоданом','Архитектор принёс картонный чемодан на следующий просмотр.'],
  ['artem','Хочу показать, как менялась площадка. У меня сотни одинаковых кадров.','Собрать кадры по одной точке','Дом вырос на экране за сорок секунд.'],
  ['anna','Для летнего экрана выбрали красивую стену. Вечером прямо на неё светит фонарь.','Посмотреть площадку после заката','Экран переехал на соседнюю стену ещё на плане.'],
  ['kristina','Во дворе прекрасная акустика. Слышно даже разговор на пятом этаже.','Прогнать репетицию с открытыми окнами','Теперь в проекте есть тихая сторона сцены.'],
  ['sergey','Новый холл красив, но стойку не видно от двери.','Позвать человека, который здесь впервые','Гость сразу повернул к зеркалу. Стало понятно, куда нужна стрелка.'],
  ['david','На тропе хотят поставить беседку у самого края склона.','Попросить проверить грунт','Инженер отметил безопасную площадку чуть ниже.'],
  ['denis','На плане нет места для разворота автобуса. Строители обещают, что хватит.','Нанести на схему радиус поворота','Линия прошла прямо через клумбу. Проект ещё можно исправить.'],
  ['max','Бригада хочет заложить записку в стену. Что оставить тем, кто придёт после нас?','Схему скрытых коммуникаций','Будущие мастера ещё скажут нам спасибо.']
 ])
 letters('happy',[
  ['anna','Сегодня в зале всего два зрителя. Они купили билеты на места, где познакомились.','Спросить, нужна ли им музыка','Они попросили просто не спешить включать свет.'],
  ['artem','На общем снимке все отлично вышли. Кроме меня, я держал камеру.','Напомнить про таймер','Второй снимок смазанный, зато на нём мы все.'],
  ['max','Первый свободный день за месяц. Куда спрятать рабочий телефон?','Заранее оставить номер дежурного','Телефон весь день лежал в кармане и ни разу не зазвонил.'],
  ['david','Дочка спрашивает, зачем я каждый год хожу на одну гору.','Показать ей снимки разных лет','Она заметила, как выросла сосна у ручья.'],
  ['denis','Друг приезжает на один вечер. Пытаюсь вместить в маршрут весь город.','Оставить одну длинную остановку','Мы проговорили до последнего автобуса.'],
  ['kristina','Все зовут на праздник. А я хочу дома смотреть старые записи.','Поддержать её выбор','Нашла запись первого выступления. Мне там ещё страшно выйти на сцену.'],
  ['anna','Мама впервые пришла на мой сеанс. Сидит в последнем ряду.','Оставить для неё свет на выходе','Она дождалась титров и помахала мне в окошко.'],
  ['sergey','В семейном календаре все дни заняты делами. Мы даже ужин пытаемся согласовать.','Начать с одного свободного часа','Воскресенье теперь начинается с долгого завтрака.']
 ])
 letters('newlife',[
  ['artem','У причала сидит человек с таким же чемоданом, как у тебя в первый день.','Предложить показать дорогу','Он уже знает дорогу. Просто хотел с кем-нибудь поговорить.'],
  ['denis','Пустой рейс, тихая улица. Думаю, куда бы повернуть после смены.','Вспомнить первую остановку','Нашёл старую вывеску под новым слоем краски.'],
  ['anna','Завтра первый показ в новом зале. Я проверяю проектор в четвёртый раз.','Попросить рассказать о фильме','Пока рассказывала, перестала волноваться.'],
  ['max','Разобрал старый мотор до последнего винта. С чего начать сборку?','Посмотреть первый снимок разборки','На краю фотографии заметил пропущенную шайбу.'],
  ['kristina','Осталась пустая строка в афише. Кого позвать на открытие?','Оставить место дебютанту','На прослушивание первым пришёл наш осветитель.'],
  ['david','Я впервые за годы вышел из дома без рюкзака. Непривычно легко.','Посоветовать пройтись у воды','Похоже, я давно не был туристом в собственном городе.'],
  ['sergey','Новый сотрудник весь день носит бейдж вверх ногами. Смущается знакомиться.','Представиться первым','Через пять минут он уже знакомил меня с остальными.'],
  ['artem','Последняя страница альбома осталась пустой. Не люблю пустые страницы.','Оставить её для следующего лета','Тогда не буду ставить дату на обложке.']
 ])
 function lettersMenu65(s,x,add){
  if(!x.stage15)return
  const l=x.live65,h=l.letters
  if(!h){
   add('letters','Получать письма из города','Знакомые делятся историями. Отвечать можно в своём темпе.',()=>{
    l.letters={seen:[],seed:1+s.day*17+x.history.length*31,next:s.day+1}
   },'Письма из города')
   return
  }
  if(h.active!=null){
   const id=h.active,letter=letters65[id]
   add('letter.'+id,profiles[letter.who].name,letter.text)
   add('reply.'+id,letter.reply,null,emit=>{
    feel(x,letter.who,1,s.day,letter.reply)
    emit([message(letter.who,letter.answer)],'news65.letters')
    h.reply=letter.answer;h.author=letter.who;delete h.active;h.next=s.day+4
   })
   add('skip.'+id,'Оставить без ответа',null,()=>{delete h.active;h.next=s.day+4})
  }else if(h.reply)add('reply',profiles[h.author].name,h.reply,null,'Письма из города')
  add('lettersToggle',h.paused?'Возобновить письма':'Приостановить письма',null,()=>{h.paused=!h.paused},'Письма из города')
 }
 function drawLetter65(s,x,emit){
  const h=x.live65.letters
  if(!h||h.active!=null||h.paused||s.day<h.next||h.seen.length===letters65.length)return
  const ending=x.outlook643?.ending||x.done['heritage.choice']?.choice
  const pool=[]
  for(const [id,r] of letters65.entries()){
   if(h.seen.includes(id)||profiles[r.who].newcomer&&!x.npc[r.who].memory.length)continue
   pool.push(id)
   if(ending===r.theme)pool.push(id,id,id)
  }
  if(!pool.length)return
  h.seed=(Math.imul(h.seed,1664525)+1013904223+s.day)>>>0
  const id=pool[h.seed%pool.length]
  h.active=id;h.seen.push(id)
  emit([message(letters65[id].who,letters65[id].text)],'news65.city')
 }
 // Early acquaintance phase: only met contacts are shown until the money chapter.
 const earlySocial65=x=>!!x.live65?.early&&!x.done['money.start']
 const visibleSocial65=(x,id)=>!earlySocial65(x)||!!x.npc[id]?.memory.length
 function socialMenu(s,x){
  const rows=[],l=x.live65
  const add=(id,label,note,run,section='Сегодня')=>rows.push({id,label,note,run,section})
  if(!x.done['money.start']&&!x.done['life.plan'])return rows
  if(!l){
   add('start','Узнать, как живут друзья','Включить личные планы и реакции. Приглашения можно отклонять.',()=>{
    x.live65={since:s.day,...(x.done['money.start']?{}:{early:true}),open:Object.keys(x.promises).filter(k=>x.promises[k].status==='open'),people:Object.fromEntries(people651.map(id=>[id,{mood:0,memories:[],progress:0}])),today:{}}
   })
   return rows
  }
  for(const r of (l.news||[]).slice(-5).reverse()){
   const who=profiles[r.source].name+(r.recipient?' → '+profiles[r.recipient].name:'')
   add('news.'+r.day+'-'+r.kind,who,'День '+r.day+' · '+r.text,null,'Что говорят друзья')
  }
  if(x.done['extra13.socialcircle']?.choice==='keep'&&!l.reopen)
   add('reopen','Подключиться к компании','Предложения появятся в сообщениях.',()=>{l.reopen=true},'Компании')
  if(l.pressure)add('rest','Пора выдохнуть','Встречи пока рядом с домом. Дни отдыха без работы снижают нагрузку.')
  lettersMenu65(s,x,add)
  romance65(s,x,add)
  alternative660(s,x,add)
  household65(s,x,add)
  if(x.done['money.start'])business65(s,x,add)
  else if(!people651.some(id=>visibleSocial65(x,id)))add('meet','Сначала познакомься с кем-нибудь','Прогулка и сюжетные встречи откроют контакты. Общение необязательно.')
  succession65(s,x,add)
  for(const [tag,c] of Object.entries(l.circles||{}))
   add('club.'+tag,tag,names651(c.members)+' · '+(c.warmth>0?'рады видеть тебя':c.warmth<0?'ждут, что ты сдержишь слово':'знакомятся'),null,'Компании')
  for(const id of people651){
   const profile=profiles[id],p=l.people[id]
   if(!visibleSocial65(x,id)||profile.newcomer&&!x.npc[id].memory.length||!relationAllowed650(x,id))continue
   const detail=(p.impression<0?'Осторожничает. ':p.impression>0?'Слышит о тебе хорошее. ':'')+profile.temper+' · '+moodText(p.mood)+'. '+profile.goal+'.'
   add('friend.'+id,profile.name,detail,null,'Близкие и знакомые')
   if(l.callDay!==s.day)add('call.'+id,'Расспросить о планах',null,emit=>{
    l.callDay=s.day
    const good=p.mood>=-2
    feel(x,id,good?1:0,s.day,good?'Ты нашёл время выслушать.':'Попросил(а) немного тишины.')
    emit([message(id,good?'Хочу '+profile.goal.toLowerCase()+'. Сегодня — '+npcDay648(x,s.day).people.find(r=>r.who===id).plan+'.':'Давай в другой раз. Мне нужно побыть наедине с собой.')],'call65.'+id)
   },'Близкие и знакомые')
  }
  return rows
 }
 function recordSocial(s,x,e,before,shift,delta,emit){
  const l=x.live65,t=l.today
  if(e.t==='hr249'&&e.kind==='delegate'&&!e.value&&l.mandate?.id===e.id)delete l.mandate
  recordBusiness65(s,x,e,shift,delta,before,emit)
  const paid=shift||delta>0&&(e.t==='journey339'&&e.kind==='mission'||e.t==='world359'&&e.kind==='daily')
  const manage=['hr249','ops239','hotel519','live319','econ229','network269'].includes(e.t)
  if(e.t==='life349'&&e.kind==='explore'){
   if(l.date?.target===s.day&&l.date.kind===e.kindOf&&l.date.region===place(s))l.date.proof=s.day
   const ad=l.alt660?.date
   if(ad?.target===s.day&&ad.kind===e.kindOf&&ad.region===place(s))ad.proof=s.day
   const f=x.family642
   if(f?.study&&e.kindOf==='walk'&&!adult642(s,x)){
    adjust642(f.person,'education',f.person.schoolDay?5:2);adjust642(f.person,'trust',2)
    f.nextStudy=s.day+3;delete f.study
   }
  }
  if(e.kind==='choose636'&&['again.home','love.future','love.status'].includes(e.id)&&['space','solo','split','friend'].includes(e.choice)){
   delete l.date;delete l.home
  }
  if(paid||manage)t.work=true
  if(paid)t.paid=true
  if(e.kind==='choose636'&&e.id==='extra13.groupconflict'&&e.choice==='mediate')t.help=true
  if(e.t==='hr249'&&['train','promote'].includes(e.kind))t.team=e.kind==='train'?'Оплатил обучение сотрудника':'Повысил сотрудника'
  for(const [id,p] of Object.entries(x.promises))if(p.status==='open'&&!l.open.includes(id))l.open.push(id)
  if(e.t==='bank279'&&['deposit','pay'].includes(e.kind))t.money=true
  if(e.t==='life349'&&['explore','sleep'].includes(e.kind)||e.t==='personal399'&&e.kind==='activity'&&['rest','walk'].includes(e.id))t.rest=true
  if(e.kind==='choose636'&&['gen.wedding','gen.conflict','extra14.school','gen.school'].includes(e.id)&&!['later','plan'].includes(e.choice))t.family=true
 }
 // Continue the same workload meter outside chapter 13. The chapter's closing
 // snapshot stays frozen; long-run play only retains a rolling month.
 function workload65(x,day,emit){
  if(!x.done['price.end']||!x.stage13?.rhythm)return
  const l=x.live65,r=x.stage13.rhythm
  const work=!!l.today.work,recovery=!!l.today.rest
  if(work)r.workDays++
  if(recovery)r.recoveryDays++
  if(work&&recovery)r.mixedDays++
  r.stress=clip651(r.stress+(work?(recovery?2:10):recovery?-10:0))
  r.pending=null
  r.days.push({day,work,recovery,stress:r.stress})
  if(r.days.length>30)r.days.splice(0,r.days.length-30)
  if(r.stress>=70&&!l.pressure){
   l.pressure=day
   emit([message('artem','Давай пока без дальних выездов. Выбери несколько дней для прогулок без работы.')],'news65.pressure')
  }else if(l.pressure&&r.stress<=40){
   delete l.pressure
   emit([message('artem','Снова есть силы на выезды. Загляни в расписание.')],'news65.pressure')
  }
 }
 function socialDay(s,x,before,emit){
  const l=x.live65,day=before.day
  if(l.last===day)return
  l.last=day
  workload65(x,day,emit)
  drawLetter65(s,x,emit)
  dateDay65(s,x,day,emit)
  alternateDay660(s,x,day,emit)
  householdDay65(s,x,day,emit)
  successionDay65(s,x,day,emit)
  reputation65(s,x,day)
  const group=circle651(x)?.invite
  if(committed65(x)&&group?.status==='kept'&&group.closed===day&&!group.people.includes('marina')){
   l.outings=(l.outings||0)+1
   if(l.outings>=2&&!l.tension){
    l.tension='Ревную к вашим общим вечерам. Мне не хватает наших прогулок.'
    emit([message('marina',l.tension)],'date65.jealous')
   }
  }
  if(l.met===day)l.outings=0
  const labels={work:'Рабочий день',money:'Деньги на будущее',family:'Семейное решение',rest:'Время на отдых'}
  for(const id of people651){
   const p=l.people[id],profile=profiles[id]
   if(!visibleSocial65(x,id))continue
   p.mood-=Math.sign(p.mood)
   for(const [key,text] of Object.entries(labels)){
    if(l.today[key])feel(x,id,profile.values[key],day,text)
   }
   for(const event of Object.values(x.promises)){
    if(event.closed===s.day&&event.who===id&&event.status==='broken')feel(x,id,-profile.initiative,day,event.title)
    if(event.closed===day&&event.who===id&&event.status==='kept')feel(x,id,profile.initiative,day,event.title)
   }
  }
  const agenda=x.stage13?.npc648||l.npc648
  const closed=agenda?.history.at(-1)
  if(closed?.day===day){
   const meeting=circle651(x)?.history.slice().reverse().find(r=>r.day===day&&['friendship','rivalry'].includes(r.kind))
   for(const r of closed.people){
    const group=circle651(x)?.invite
    if(group?.closed===day&&group.status==='kept'&&group.people.includes(r.who)){r.plan=outings65[group.kind||'walk'].split(' · ')[0]+' · '+names651(group.people);r.status='kept';continue}
    const p=l.people[r.who],profile=profiles[r.who]
    if(r.who===l.alt660?.who&&l.alt660.lastDay===day){r.status='kept';r.plan=l.alt660.lastMeeting;continue}
    if(r.who==='marina'&&l.met===day){r.status='kept';r.plan=l.lastMeeting;continue}
    if(meeting?.people.includes(r.who)){
     r.plan='Встреча в кафе · '+names651(meeting.people)
     feel(x,r.who,meeting.kind==='friendship'?1:-2,day,r.plan)
    }else if(r.goal){
     p.progress++
     if(p.progress===4){
      p.achieved=day
      feel(x,r.who,3,day,'Удалось '+profile.goal.toLowerCase())
     }
    }
   }
   if(s.day-(l.lastLetter??l.since)>=4){
    const sender=closed.people.find(({who})=>{
     const p=l.people[who]
     return visibleSocial65(x,who)&&(x.npc[who].memory.length||!profiles[who].newcomer)&&relationAllowed650(x,who)&&p.mood>=-2&&
       (p.achieved===day||(day+people651.indexOf(who))%9<profiles[who].initiative)
    })
    if(sender){
     const id=sender.who,p=l.people[id]
     const text=p.achieved===day?'Сегодня мне удалось '+profiles[id].goal.toLowerCase()+'!':
      'Сегодня у меня в планах '+npcDay648(x,s.day).people.find(r=>r.who===id).plan+'. А как у тебя дела?'
     emit([message(id,text)],'news65.'+id)
     l.lastLetter=s.day
    }
   }
   agenda.forecast=forecast65(x,s.day)
  }
  l.today={}
 }
 return {profiles,events,legacy,facts,observeLife,socialMenu,socialDay};
}

if(typeof module!=='undefined')module.exports={createFoundation,foundationData};
