/* Contextual cinematic backgrounds: match the event, not merely its speaker.
 * The native hotel offer/photo remains authoritative and is never replaced. */
(function(g){
'use strict';
const themes={
 meeting:['p70-lens7065.webp','Набережная · встреча'],
 mentors:['p70-mentors7040.webp','Наставники · знакомство'],
 phone:['mobile7120.webp','Переписка'], home:['room68.webp','Дом и быт'],
 sea:['week7018-park.webp','Свободное время'], road:['coast.webp','Путешествие'],
 mountain:['game-tours/imperial-front.webp','Красная Поляна · поездка'],
 work:['p70-service.webp','Рабочая смена'], office:['office7044-welcome.webp','Офис · разговор'],
 deal:['office706-directors.webp','Деловая встреча'], bank:['office706-accounts.webp','Финансы и решения'],
 hotel:['hotel7045-manager.webp','Управление отелем'], property:['room68.webp','Недвижимость'],
 construction:['ost-overview.webp','Комплекс «Островский» · проект'],
 land:['p70-garden.webp','Участок и развитие'], date:['diary7120.webp','Личная встреча'],
 dinner:['week7018-bar.webp','Общение'], family:['room68.webp','Дом · семья'],
 arrival:['p70-arrival.webp','Приезд в Сочи'], city:['week7018-park.webp','Город · прогулка'],
 room:['e702-020.webp','Жильё'], final:['week7018-nightsea.webp','Итоги пути'],
 interview:['p70-interview.webp','Собеседование']
};
const exact={};
function use(key,ids){for(const id of ids.split(' '))exact[id]=key}
use('arrival','life.arrival');use('room','life.keys');use('city','life.city trip.home heritage.city');
use('meeting','life.lens');use('phone','life.day test.alarm test.slot');use('sea','friends.sea pier.meet sea.off sea.balance sea.future price.rest price.friends heritage.friends heritage.evening');
use('road','friends.road trip.depart trip.south trip.ab trip.end test.road love.escape again.regions gen.travel heritage.travel');
use('date','love.album love.signal love.meet love.values love.status love.trust love.circle love.future gen.proposal gen.wedding');use('bank','money.start money.path');use('work','love.shift self.career');use('home','love.house self.home self.search self.repair self.end dark.home again.home price.home gen.house gen.addition gen.firstyears gen.school gen.character gen.conflict gen.tradition');
use('bank','money.audit self.audit self.priority self.expense self.bank self.credit self.bills self.reserve self.plan love.budget big.model big.fund big.results big.risk dark.news dark.audit dark.plan dark.decision dark.check again.report scale.finance scale.portfolio price.audit gen.budget gen.earn gen.capital heritage.audit heritage.fund heritage.crisis heritage.inheritance');
use('deal','big.offer big.talk big.market big.direction big.meeting big.negotiate big.partner big.deal big.invest again.offer again.terms again.meeting again.next price.offer price.betrayal heritage.deal');use('hotel','big.inspect big.team big.open big.client big.fix scale.network scale.manage price.delegate gen.business gen.transfer heritage.manager');use('office','big.end dark.offer again.improve again.end scale.route scale.company scale.group scale.rivals scale.end price.overload price.conflict price.community price.priority gen.project gen.next heritage.project heritage.brand heritage.international heritage.mentor');
use('land','scale.land');use('construction','scale.project scale.ost scale.site scale.sales');use('family','gen.talk gen.council gen.end heritage.legacy');use('final','price.end heritage.path heritage.collection heritage.choice heritage.end');
use('city','trip.depart trip.ab');use('home','trip.end love.album');use('phone','test.road love.shift');
// Pick a staged conversation using the actual first line. An event's people list
// describes relationships and can differ from the speaker of a given variant.
const cast81={Лекси:'lexi',Релекс:'relex',Марина:'marina',Сергей:'sergey',Артём:'artem',Денис:'denis',Давид:'david',Анна:'anna',Максим:'max',Кристина:'kristina',Виктор:'victor'};
// Only the two mascots issue career instructions and mentor quests. Sergey
// remains an ordinary legacy colleague/contact; do not rewrite the journal.
const mentorQuest7092=id=>id==='life.plan'||/^guided701\.(interview|join|missed|shift|promotion)$/.test(id)||/^money\./.test(id)||/^sea\.(off|balance|future)$/.test(id)||/^(self|extra8|big|extra9|dark|extra10|again|extra11|scale|extra12|price|heritage|extra15)\./.test(id)||/^test\.(slot|result|raincheck|repair|terms)$/.test(id)||/^(trip\.(business|end)|love\.shift|gen\.earn|extra14\.(lesson|work|course|mentoring|project|delegation|successor)|extra13\.(work|team|course|auditstop|auditreport|latecall))$/.test(id);
const mentorWho7092=id=>['gen.earn','gen.project','gen.transfer'].includes(id)?'relex':/^money\.(after|lessons)$|^extra8\.(rent|income)$|^(gen\.|extra14\.)/.test(id)?'lexi':'relex';
function mentorLine7092(id,text){if(typeof text!=='string'||!mentorQuest7092(id))return text;const m=mentorWho7092(id)==='lexi',names=m?{Сергей:'Лекси',Сергея:'Лекси',Сергею:'Лекси',Сергеем:'Лекси',Сергее:'Лекси'}:{Сергей:'Релекс',Сергея:'Релекса',Сергею:'Релексу',Сергеем:'Релексом',Сергее:'Релексе'};return text.replace(/Серге(?:й|я|ю|ем|е)/g,k=>names[k]||k)}
function mentorScene7092(e){if(!e||!mentorQuest7092(e.id))return e;const mentor=mentorWho7092(e.id),line=t=>mentorLine7092(e.id,t);return {...e,title:e.id==='extra11.boss'?'Совет Релекса':line(e.title),label:line(e.label),result:line(e.result),...(e.lines&&{lines:e.lines.map(line)}),...(e.people&&{people:[...new Set(e.people.map(p=>p==='sergey'?mentor:p))]}),...(e.options&&{options:e.options.map(o=>({...o,label:line(o.label)}))})}}

// 70.93 — a phone call is not a physical meeting. The chosen native variant
// is authoritative, also when a pre-update reply is reopened from the journal.
const call7093Ids=new Set(['test.alarm','test.story','test.loan','test.return','test.promise','test.timing','test.extra','test.explain','test.side.artem','test.side.denis','sea.talk']);
function caller7093(e={},fallback=''){
 if(!call7093Ids.has(e.id))return '';
 const variant=String(e.variant||'').split('.')[0],side=e.id.startsWith('test.side.')?e.id.split('.').at(-1):'';
 if(['artem','denis'].includes(side))return side;
 if(['artem','denis'].includes(variant))return variant;
 const lines=Array.isArray(e.lines)?e.lines.join('\n'):String(e.text||'');
 const speaker=lines.match(/(?:^|\n)(Артём|Денис) · /)?.[1];if(speaker)return speaker==='Артём'?'artem':'denis';
 return [e.who,...(e.people||[]),fallback].find(p=>['artem','denis'].includes(p))||'';
}
const alarmWords7093={
 artem:{hear:'Артём · Карта памяти не читается. Заказчик ждёт фотографии через час, а я ничего не могу открыть. Если не найду запасную камеру, придётся переснимать весь заезд.',later:'Артём · Хорошо, давай сообщениями. Карта не читается, а срок сдачи горит. Напишу, когда узнаю, можно ли взять камеру в прокате.',no:'Артём · Понял, не отвлекаю. Попробую сам найти камеру. Спасибо, что ответил.'},
 denis:{hear:'Денис · Группа отменила поездку, а водитель уже приехал на вокзал. За автобус надо рассчитаться. Организатор теперь отказывается платить, поэтому я влетел на деньги.',later:'Денис · Хорошо, напишу. Я на вокзале, группа отменила поездку. Надо решить, кто оплатит уже заказанный автобус.',no:'Денис · Понял, не переживай. Сам попробую договориться с водителем. Спасибо, что предупредил.'}
};
function alarmReply7093(h={}){if(h.id!=='test.alarm')return null;const p=caller7093(h);return alarmWords7093[p]?.[h.choice]||null;}
function callPresentation7093(e){if(!e||!call7093Ids.has(e.id))return e;const p=caller7093(e);if(!p)return e;const line=alarmReply7093(e);return {...e,people:[p],...(line&&{result:line})};}

// 70.94 — a group invitation must have a concrete response and a next step.
const slotWords7094={
 plan:['Релекс · Спасибо, что предупредил. Если выберешь смену, жду тебя в отеле.','Артём · Если сегодня не работаешь, помоги мне со светом на прогулке.','Марина · Хорошо, можем договориться на завтра.'],
 sergey:['Релекс · Отлично. Приходи на смену, а ребятам скажем, что ты занят.'],
 marina:['Марина · Договорились. Буду ждать на набережной в Адлере.'],
 artem:['Артём · Спасибо! Приходи на прогулку, покажу, как держать отражатель.'],
 alone:['Релекс · Спасибо, что сказал заранее. Сегодня распоряжайся временем сам.','Артём · Без проблем, встретимся в другой раз.']
};
function slotReply7094(h={}){if(h.id!=='test.slot')return null;const lines=slotWords7094[h.choice];return lines&&(h.variant==='quiet'&&h.choice==='plan'?lines.filter(x=>!x.startsWith('Марина ·')):lines);}
function slotActions7094(s,h=s.foundation?.done?.['test.slot']){
 if(!h||h.day!==s.day||s.foundation?.done?.['test.result'])return [];
 const t=s.foundation?.triggered||{},worked=!!t.slotShift,walked=!!t.slotWalk;
 if(worked||walked||h.choice==='alone')return ['finish'];
 const freeWork=s.career?.day!==s.day||!s.career?.shifts,freeWalk=s.life349?.exploreDay!==s.day;
 const actions=[];
 if(['plan','sergey'].includes(h.choice)&&freeWork)actions.push('work');
 if(['plan','artem','marina'].includes(h.choice)&&freeWalk)actions.push(h.choice==='marina'?'marina':'artem');
 return actions.length?actions:['finish'];
}
// Plan, payment and arrival are separate. A mention of a place never moves the player.
function context7120(s,e,lines,receipt=false){
 const id=e.id,v=e.variant,c=e.choice,d=s.foundation?.done||{},x=s.life349||{},r=x.region||'adler';
 const name=k=>({adler:'Адлер',central:'Центральный Сочи',mountain:'Красная Поляна',resort:'Курортный городок',gagra:'Гагра',gudauta:'Гудаута',sukhum:'Сухум',machara:'Мачара',nebug:'Небуг',armenia:'Армения'})[k]||'Ваш район';
 const loc=name(r),mountain=r==='mountain',meet=d['love.meet']?.choice,friend=d['love.signal']?.choice==='friend';
 const from=({friend:'Артём',artem:'Артём',max:'Максим'})[v]||'Лекси';
 const hero=from+' · ';
 if(receipt){
  if(id==='test.result'&&v==='walk')return ['Артём · Отличный кадр! Я сохранил оригинал. Кстати, ты сегодня свободен?'];
  if(id==='trip.home'&&c==='stay')return ['Релекс · Хорошо, закрываем маршрут здесь. Остаёшься в районе «'+loc+'». Обратный билет не куплен.'];
  if(id==='test.road')return [hero+(mountain?'Ты уже в Поляне. Давай решим, чем заняться на месте.':c==='solo'?'Договорились. Решай сам, куда поехать и стоит ли вообще выезжать.':'Сначала сравним варианты. Без твоего подтверждения билетов не покупаем.')];
  if(id==='trip.start')return [hero+(c==='stay'?'Остаёмся здесь. Денег за дорогу не тратим.':mountain?'Ты уже на месте. Встретимся на площади.':'Сейчас ты здесь — '+loc+'. Выбери направление, затем транспорт. До оплаты можно передумать.')];
  if(id==='trip.depart'&&c==='here')return ['Релекс · От площади можно выйти на горную тропу или заглянуть в «Империал». Что выбираешь?'];
  if(id==='love.album'&&c==='share')return ['Ты отправил Марине фото страницы.','Марина · Я узнала твой почерк даже на полях. Можно спросить кое-что личное?'];
  if(id==='love.meet'&&v==='date'&&c==='call')return ['Марина · Привет! Как хорошо слышать твой голос. Расскажи, как ты вообще решился переехать в Сочи?'];
  if(id==='love.values'&&meet==='call'&&d['love.meet']?.variant==='date')return ['Марина · '+({career:'Хочешь вырасти в отеле? Только не пропадай на работе совсем.',business:'Своё дело? А с чего ты бы начал?',family:'Для меня близкие тоже на первом месте.',freedom:'Понимаю. Мне тоже нужно время на себя.',road:'А я бы рисовала места, в которых мы побываем.'}[c]||'Мне важно было это услышать.')];
  if(id==='love.status'&&c==='couple')return ['Марина · Договорились. Мы вместе. Давай завтра созвонимся и решим, когда увидимся.'];
  return lines;
 }
 if(id==='test.result'&&v==='walk')return ['Артём · Смотри, как свет лёг на лицо! Видишь свою руку с отражателем в углу?'];
 if(id==='test.road')return [hero+(mountain?'Ты уже в Красной Поляне. Погуляешь здесь или отложим планы?':'У тебя появилось свободное время. Хочешь съездить в Красную Поляну? Пока просто обсуждаем.')];
 if(id==='trip.start')return [hero+(mountain?'Ты уже в Поляне. Начнём с площади или оставим прогулку на другой раз?':r==='adler'?'Из Адлера можно сразу в горы или сначала в центр Сочи. Посмотрим цены?':'Сейчас ты здесь — '+loc+'. Посмотрим, сколько стоит дорога в горы?')];
 if(id==='trip.depart'&&v==='wait')return ['Ты пока здесь — '+loc+'. Выбери направление. На следующем экране сравнишь транспорт и цену.'];
 if(id==='trip.depart'&&v==='arrive'){
  const ride=[...(x.history||[])].reverse().find(a=>a.desc==='Поездка · Красная Поляна');
  return [ride?'День '+ride.day+' · Красная Поляна. За дорогу уже уплачено '+Math.abs(ride.delta)+' RC.':'Ты уже в Красной Поляне. Повторный билет не нужен.','За остановкой начинается площадь. Отсюда видно горную тропу.'];
 }
 if(id==='trip.south'&&v==='invite')return ['Лекси · '+(mountain?'Ты ещё в Поляне. ':'')+'Есть идея для следующей поездки — побережье Абхазии. Обсудим маршрут или отложим?'];
 if(id==='trip.ab'&&v==='skip')return ['Поездку в Абхазию отложили. Твой район по-прежнему — '+loc+'.'];
 if(id==='love.album')return ['Ты открываешь дневник. За окном — '+loc+'.',...(s.foundation?.trip?.regions?.length>1?['Твой путь · '+s.foundation.trip.regions.map(name).join(' → ')]:['На странице остались заметки о сегодняшнем дне.'])];
 if(id==='love.meet'&&v==='date'&&!friend&&d['love.signal']?.choice==='yes')return ['Марина · Утром я свободна до работы, а вечером после восьми. Куда пойдём? Можем и просто созвониться.'];
 if(id==='love.values'&&meet==='call'&&d['love.meet']?.variant==='date')return ['Марина · Ты приехал с одной сумкой. Ради чего ты готов снова всё поменять?'];
 if(id==='love.trust'&&v==='calm')return ['Артём · Помнишь нашу съёмку? Хотел выложить снимок, но на заднем плане видны прохожие. Как поступим?'];
 if(id==='love.shift')return ['Сергей · Нужна подмена на стойке. Возьмёшь смену или у тебя уже планы на вечер?'];
 return lines;
}
function sceneFor(input={}){
 const {id,choice,variant,region,meet,meetVariant}=input;
 const art=(asset,caption,key='phone')=>({key,asset:asset+'.webp',caption,story7120:true});
 if(id==='test.result'&&variant==='walk')return art('story81-artem','Вчерашняя съёмка · Артём','meeting');
 if(['test.road','trip.start'].includes(id)){
  if(region==='mountain')return art('route7095-mountain','Красная Поляна · ты здесь','city');
  if(variant==='map'||variant==='solo')return art('day7071-lexi','Лекси · планы на день');
  if(variant==='max')return art('story81-max','Максим · планы на день','meeting');
  return id==='test.road'?art('call7093-artem-detail','Звонок · Артём'):art('story81-route','Обсуждение маршрута · без оплаты','road');
 }
 if(id==='trip.depart'&&variant==='wait')return art('story81-route','Выбор направления','road');
 if(id==='trip.end'||id==='trip.home'&&variant==='home'||id==='love.album')return art('diary7120',choice==='share'?'Фото страницы · отправлено Марине':'Дневник поездки','home');
 if(id==='love.signal'&&variant==='invite'||id==='love.meet'&&variant==='date'&&!choice)return art('sms7120','Переписка · Марина');
 if(id==='love.meet'&&choice==='call'&&variant==='date'||['love.values','love.status','love.trust'].includes(id)&&meet==='call'&&meetVariant==='date'&&(id==='love.values'||variant==='mutual'||variant==='repair'))return art('call7120','Разговор по телефону · Марина');
 if(id==='love.trust'&&variant==='calm7123')return art('call7093-artem-detail','Звонок Артёма · предложение о работе');
 if(id==='love.trust'&&variant==='calm')return art('story81-artem','Архивная съёмка · Артём','meeting');
 if(id==='love.shift'&&choice==='move')return art('sms7120','Перенос встречи · Марина');
 if(id==='love.shift')return art('mobile7120','Сергей · просьба о подмене');
 const out=baseScene7120(input);
 if(out.asset==='diary7120.webp'&&out.key==='date')return art('diary7120','Личные планы','home');
 return out;
}

function baseScene7120(input={}){
 const {id='',title='',phone=false,choice='',variant='',region=''}=input;
 // A trip happens in the actual current district, not at a generic mentor backdrop.
 const regionArt={mountain:'route7095-mountain.webp',central:'route7095-city.webp',adler:'route7095-coast.webp',gagra:'route7095-coast.webp',sukhum:'route7095-city.webp',machara:'route7095-nature.webp',gudauta:'route7095-coast.webp'};
 const regionName={mountain:'Красная Поляна',central:'Сочи',adler:'Адлер',gagra:'Гагра',sukhum:'Сухум',machara:'Мачара',gudauta:'Гудаута'};
 const routeScene=()=>({key:'city',asset:regionArt[region]||'route7095-nature.webp',caption:regionName[region]||'Текущий район'});
 if(['trip.depart','trip.fork','trip.pause','trip.hike','trip.home','trip.return','trip.ab'].includes(id))return routeScene();
 if(id==='trip.resort'&&region==='mountain'){
  const zone=variant==='spa'?'spa':variant==='meal'?'restaurant':'front';
  return {key:'hotel',asset:'game-tours/imperial-'+zone+'.webp',caption:'Грейс Империал · '+(zone==='spa'?'SPA':zone==='restaurant'?'ресторан':'вход')};
 }
 if(id==='trip.resort')return routeScene();
 if(id==='trip.stars'){
  if(variant==='room')return input.hotel==='imperial'?{key:'hotel',asset:'game-tours/imperial-room.webp',caption:'Грейс Империал · номер'}:{key:'room',asset:'room68.webp',caption:'Место ночлега'};
  if(variant==='stars'&&region==='mountain')return {key:'city',asset:'evening7118-mountain.webp',caption:'Красная Поляна · вечер'};
  return routeScene();
 }
 if(id==='trip.hotel'){
  if(variant==='rent')return {key:'room',asset:'room68.webp',caption:'Арендованное жильё'};
  if(variant==='hotel'&&['don','aqua','blacksea','breeze','faors','imperial'].includes(input.hotel))return {key:'hotel',asset:'game-tours/'+input.hotel+'-room.webp',caption:'Оплаченный номер · '+(regionName[region]||'текущий район')};
  return routeScene();
 }
 // Phone invitations are messages; completed in-person activities show the actual people.
 if(id.startsWith('extra7.')&&choice==='pass'){const person=personalReply7103[id.slice(7)]?.[0]||'Друг';return {key:'phone',asset:'mobile7120.webp',caption:'Переписка · '+person};}
 if(id.startsWith('extra7.')&&choice==='yes'){
  const scenes={
   sea:['marina7070-help','Алексей и Марина · набережная'],film:['social7103-cinema','Алексей и Анна · маленький кинозал'],
   gift:['sketch7072','Алексей и Марина · блокнот для рисунков'],dinner:['social7103-kitchen','Алексей и Марина · готовят ужин'],
   help:['story81-bills','Алексей и Марина · сверяют материалы'],advice:['story81-artem','Алексей и Артём · разговор'],
   plans:['story81-road','Алексей и Денис · дорожный дневник'],photo:['pier7102-group','Четверо друзей · общий кадр'],
   surprise:['friends7072','Алексей и друзья · планы на вечер'],hill:['story81-route','Алексей и друзья · маршрут в горы'],
   breakfast:['story81-marina','Алексей и Марина · за столом'],rain:['story81-marina','Алексей и Марина · разговор'],
   room:['story81-bills','Алексей и Марина · обсуждают жильё'],saving:['story81-bills','Алексей и Марина · бюджет'],
   date:['sketch7072','Алексей и Марина · альбом']
  };const shot=scenes[id.slice(7)];if(shot)return {key:'meeting',asset:shot[0]+'.webp',caption:shot[1]};
 }
 if(id==='friends.meet'&&choice==='keep')return {key:'meeting',asset:'story81-frames.webp',caption:'Алексей и Марина · выставка у маяка'};
 if(id==='sea.date')return {key:'date',asset:variant==='table'?'love7099-tea.webp':'sketch7072.webp',caption:'Алексей и Марина · встреча'};
 if(id==='pier.meet')return {key:'sea',asset:'pier7102-group.webp',caption:'Алексей, Марина, Артём и Денис · у старого причала'};
 if(id==='love.circle'&&variant==='guest'&&(region==='mountain'||/Красная Поляна/.test(input.text||''))&&(!choice||choice==='no'))return {key:'date',asset:'love7099-mountain.webp',caption:'Алексей и Марина · Красная Поляна'};
 if(id==='scale.finance'&&choice)return {key:'phone',asset:'call7093-denis-detail.webp',caption:'Денис · звонок о финансировании'};
 if(id==='again.regions'&&choice==='compare')return {key:'phone',asset:'call7093-artem-detail.webp',caption:'Артём · разговор по телефону'};
 if(id==='again.home'&&variant==='friend'&&choice==='solo')return {key:'phone',asset:'mobile7120.webp',caption:'Марина · сообщение'};
 if(id==='scale.site'&&variant==='funded')return {key:'bank',asset:'story81-budget-relex.webp',caption:'Релекс · финансовый отчёт'};
 if(id==='extra13.walk')return {key:'sea',asset:'week7018-park.webp',caption:'Прогулка на свежем воздухе'};
 if(id==='slot7099.walk.marina')return {key:'date',asset:'marina7070-help.webp',caption:'Алексей и Марина · набережная'};
 if(id==='slot7099.walk.artem')return region==='mountain'?{key:'meeting',asset:'story81-hike.webp',caption:'Алексей и Артём · съёмка в горах'}:{key:'meeting',asset:'story81-artem.webp',caption:'Алексей и Артём · съёмка'};
 if(id==='gen.school'&&variant==='mentor')return {key:'meeting',asset:'nikita7117.webp',caption:'Алексей и Никита · обсуждают обучение'};
 if(id==='test.dispute')return {key:'meeting',asset:'dispute7111.webp',caption:'Артём и Денис · обсуждают макет путеводителя'};
 if(id==='test.slot')return {key:'phone',asset:'slot7094-group.webp',caption:'Сообщения · планы на сегодня'};
 if(id==='test.result'&&['warn','miss'].includes(variant))return {key:'phone',asset:'slot7094-group.webp',caption:'Сообщения · итоги дня'};
 if(id==='test.result'&&variant==='walk'&&!choice)return {key:'meeting',asset:'story81-artem.webp',caption:'Алексей и Артём · вчерашняя съёмка'};
 if(id==='test.result'&&variant==='date'&&!choice)return {key:'phone',asset:'slot7094-group.webp',caption:'Сообщения · Марина после встречи'};
 if(id==='test.result'&&variant==='work'&&!choice)return {key:'work',asset:'story81-desk-relex.webp',caption:'Релекс · итог подмены'};

 if(id==='love.shift'&&choice==='move')return {key:'phone',asset:'mobile7120.webp',caption:'Сообщение Марине · перенос встречи'};
 if(id==='love.meet'&&variant==='solo'&&!choice)return {key:'sea',asset:'week7018-park.webp',caption:'Причал · свободный вечер'};
 if(id==='love.meet'&&choice){
  if(variant==='solo')return choice==='call'?{key:'phone',asset:'mobile7120.webp',caption:'Артём · звонок'}:{key:'sea',asset:'week7018-park.webp',caption:'Причал · прогулка наедине'};
  if(choice==='tea')return {key:'date',asset:'love7099-tea.webp',caption:'Алексей и Марина · чай после восьми'};
  if(choice==='pier')return {key:'date',asset:'sketch7072.webp',caption:'Алексей и Марина · рисуют у воды'};
  if(choice==='call')return {key:'phone',asset:'mobile7120.webp',caption:'Звонок Марине'};
 }

 const text=mentorLine7092(id,input.text||'');if(mentorQuest7092(id)&&input.who==='sergey')input={...input,who:mentorWho7092(id),text};
 const speaker=String(text).match(/(?:^|\n)(Лекси|Релекс|Марина|Сергей|Артём|Денис|Давид|Анна|Максим|Кристина|Виктор) · /);
 const who=cast81[speaker?.[1]]||input.who||'';
 const base=priorScene({...input,who});
 const caller=caller7093({...input,who,text,variant});
 if(caller&&call7093Ids.has(id)){const name=caller==='artem'?'Артём':'Денис',beat=id==='test.alarm'?'alarm':id==='test.story'||id==='sea.talk'?'detail':'later';return {key:'phone',asset:'call7093-'+caller+'-'+beat+'.webp',caption:(choice==='later'||id==='test.return'?'Сообщение':'Разговор по телефону')+' · '+name};}
 const shot=(asset,caption,key=base.key)=>({key,asset:'story81-'+asset+'.webp',caption});
 if(id==='gen.travel'||id==='gen.tradition'){
  if(who==='artem')return {key:'phone',asset:'call7093-artem-detail.webp',caption:'Артём · обсуждение планов'};
 }
 if(id==='gen.next'&&variant&&who==='lexi'&&choice!=='career'&&choice!=='successor')return {key:'phone',asset:'day7071-lexi.webp',caption:'Лекси · разговор о будущем'};

 const facts=(title+' '+text).toLowerCase();
 const tutor=who==='lexi'||who==='relex',name=who==='lexi'?'Лекси':'Релекс';
 if(!id||id==='life.plan'||id==='life.lens'||id==='life.sketch'||id==='personal632.arrival'||['guided701.welcome','guided701.sofia','guided701.tomorrow','scale.ost'].includes(id))return base;
 if(tutor&&(/^money\./.test(id)&&!['money.receipt','money.after'].includes(id)||base.key==='bank'||/финансов|расход|бюджет|выручк|подушк|капитал|прибыл|плат[её]ж|стоимость|кредит/.test(title.toLowerCase()))){
  return shot('budget-'+who,id==='money.start'?name+' · личный бюджет':name+' · разбор финансов',id==='money.start'||id==='money.path'?'bank':base.key)
 }
 if(id==='guided701.denis')return shot('road','Денис · маршрут поездки');
 if(id==='friends.meet'&&/рам[ауы]|рулетк|левый угол/.test(facts))return shot('frames','Марина · выставка у моря');
 if(id==='friends.table')return /кафе|за столом/.test(facts)?shot('cafe','Артём · за кадром'):shot('artem','Артём · у воды');
 if(id==='friends.road')return shot('route','Артём и Денис · маршрут в горы');
 if(id==='friends.sea'&&choice==='cafe')return shot('cafe','Артём · фотографии за чаем','meeting');
 if(id==='friends.sea'&&['later','no'].includes(choice))return shot('artem','Артём · разговор','meeting');
 if(id==='friends.sea'&&!/без камеры|вдвоём/.test(facts))return shot('sunset','Алексей и друзья · вечер у моря','sea');
 if(['friends.sea','friends.debate','pier.meet'].includes(id))return base;
 if(id==='gen.end'&&/семья растёт/.test(facts))return shot('family','Семья · дома');
 if(id==='gen.budget'&&/марина · /.test(facts))return shot('bills','Марина · семейный бюджет');
 if(who==='victor')return {key:base.key,asset:'office7075-directors.webp',caption:'Виктор · деловая встреча'};
 if(tutor){
  if(['life.arrival','life.day','life.city','life.keys'].includes(id)||base.asset.startsWith('day7071-'))return base;
  if(['guided701.keys','guided701.practice','guided701.study','guided701.lead','guided701.experience','guided701.manager'].includes(id)||['work','office','hotel','interview','mentors'].includes(base.key))return shot('desk-'+who,name+' · работа в отеле')
  if(['construction','land'].includes(base.key)&&/островск/.test(facts))return base;
  return {key:base.key,asset:'day7071-'+who+'.webp',caption:name+' · связь с наставником'}
 }
 if(who==='marina'){
  if(base.asset==='e702-020.webp'||base.asset==='sketch7072.webp'||base.key==='phone')return base;
  if(/бюджет|спор|ссор|обид|долг|расход|ревност|разрыв|конфликт|расста|не готов/.test(facts))return shot('bills','Марина · серьёзный разговор')
  if(/ребёнок|ребенка|ребёнка|с сыном|с дочерью/.test(facts)&&!/(без|нет) реб|ученик/.test(facts))return shot('family','Семья · дома')
  return shot('marina','Марина · встреча')
 }
 if(who==='sergey'&&!/^guided701\.(interview|missed|join)$/.test(id))return shot('sergey','Сергей · разговор о работе');
 if(who==='artem'){
  if(id==='price.promise'&&variant==='independent')return shot('artem','Артём · разговор о свободном времени','meeting');
  if(['price.promise','friends.table','friends.birthday'].includes(id))return base;
  if(/горн|в гор|поход|на троп|полян|перевал|ущель/.test(facts))return shot('hike','Артём · в горах')
  if(/ссор|тревог|неприят|не успе|подв[её]л|обид|отказ|не могу/.test(facts))return {key:base.key,asset:'friends7072.webp',caption:'Артём · разговор'}
  return shot('artem','Артём · встреча')
 }
 if(who==='denis')return /поездк|дорог|путешеств|маршрут|машин|троп|поход/.test(facts)||/^trip\./.test(id)?shot('road','Денис · в пути'):shot('denis','Денис · обсуждение планов');
 const guest={anna:'Анна',kristina:'Кристина',max:'Максим',david:'Давид'}[who];
 return guest?shot(who,guest+' · разговор'):base
}
function priorScene({id='',title='',who='',place=0,text='',phone=false,shifts=0,choice=''}={}){
 const label=String(title),words=(label+' '+String(text).slice(0,320)).toLowerCase();
 let key=exact[id];
 if(who==='marina'&&id!=='personal632.arrival'&&id!=='life.sketch'){
  if((phone&&!['love.values','love.trust','love.status'].includes(id))||['love.signal','love.meet','friends.invite','friends.deadline','friends.notice'].includes(id))return {key:'phone',asset:'mobile7120.webp',caption:'Переписка · Марина'};
  if(['love.album','love.values','love.status','love.trust','love.budget','love.circle','love.future','friends.sketch','friends.gallery','friends.sorry','friends.meet'].includes(id))return {key:'date',asset:'sketch7072.webp',caption:'Разговор с Мариной'};
 }
 if(id==='guided701.sofia')return {key:'hotel',asset:'sofia7072.webp',caption:'Грейс Рица · холл'};
 if(['friends.table','friends.birthday'].includes(id)&&!phone&&!/кафе/.test(words))return {key:'sea',asset:'friends7072.webp',caption:'Разговор с Артёмом'};
 if(['friends.invite','friends.deadline','friends.notice','friends.sorry','friends.meet'].includes(id)&&phone)return {key:'phone',asset:'mobile7120.webp',caption:'Переписка · Марина'};
 if(['money.receipt','money.after','friends.circle','sea.off','sea.balance','sea.future'].includes(id)&&['lexi','relex'].includes(who))return {key:key||'mentors',asset:who==='lexi'?'day7071-lexi.webp':'day7071-relex.webp',caption:'Видеозвонок · '+(who==='lexi'?'Лекси':'Релекс')};
 if(['guided701.denis','friends.sea','friends.road','friends.debate'].includes(id)||id==='life.lens'&&who){
  return {key:key||'meeting',asset:'friends7072.webp',caption:'Набережная · Артём и Денис'};
 }
 if(['guided701.experience','guided701.lead','guided701.study','guided701.promotion','guided701.manager','guided701.walk'].includes(id))key='mentors';
 if(['guided701.interview','guided701.join','guided701.missed','guided701.shift'].includes(id))key='phone';
 if(id==='guided701.tomorrow')return {key:'phone',asset:'day7071-lexi.webp',caption:'Видеозвонок Лекси · конец дня'};
 if(id==='life.plan')return {key:'phone',asset:'day7071-relex.webp',caption:'Видеозвонок Релекса · утро'};
 // If a guided mentor has no explicit location, don't show unrelated restaurant service just because a shift was completed.
 if(id==='life.lens'||label.startsWith('Свет на капоте'))key='meeting';
 // The first meeting happens from the public promenade, not inside a restaurant.
 if(id==='personal632.arrival'||id==='life.sketch'){
  const beat=id==='personal632.arrival'&&['help','leave'].includes(choice)?choice:'intro';
  return {key:'date',asset:'marina7070-'+beat+'.webp',caption:'Набережная · Марина'};
 }
 if(id==='life.day'||label==='Планы на остаток дня')key='phone';
 // Messages show the phone, even when the subject is travel or business.
 // Some "phone" flags also encode a subsequent personal scene, so require a message clue.
 if(phone&&/сообщен|переписк|звонок|телефон|пишет|прислал|смс/.test(words))key='phone';
 if(!key&&id){
  if(/сообщен|переписк|звонок|телефон|прислал/.test(words))key='phone';
  else if(/островск/.test(words))key='construction';
  else if(/договор|сделк|переговор|партн[её]р|предпринимат/.test(label.toLowerCase()))key='deal';
  else if(/бюджет|кредит|долг|банк|прибыл|расход|финанс|аудит|капитал|инвест/.test(label.toLowerCase()))key='bank';
  else if(/отел|гостиниц|персонал|команд|смен|управлен|сотрудник/.test(label.toLowerCase()))key='hotel';
  else if(/строй|земл|участок|проект|ремонт/.test(label.toLowerCase()))key='land';
  else if(/семь|реб[её]н|школ|дом|жил|поколен/.test(label.toLowerCase()))key='family';
  else if(/поезд|путешеств|маршрут|дорог|абхаз|полян|гор[ыа]/.test(label.toLowerCase()))key='road';
  else if(/свидан|отношен|любов|ревност|поцел|марин/.test(label.toLowerCase()))key='date';
  else if(/friend|pier|sea|event13|relationship13|appointment13|extra7/.test(id))key='sea';
  else if(/^(big|scale|extra9|extra12|again|extra11)/.test(id))key='office';
  else if(/^(self|dark|extra8|extra10)/.test(id))key='bank';
  else if(/^(gen|extra14)/.test(id))key='family';
  else if(/^(heritage|extra15)/.test(id))key='final';
  else if(/^(trip|test)/.test(id))key='road';
  else if(/^(love|extra13|price)/.test(id))key='dinner';
 }
 if(!key)key=who==='marina'?'date':place===1?'home':place===2?(['lexi','relex'].includes(who)?'mentors':shifts?'work':'interview'):place===11?'deal':place===4?'dinner':place===3?'sea':place===6?'land':place===5?'arrival':'city';
 if((id.startsWith('love.')||key==='dinner'||key==='date')&&['lexi','relex'].includes(who))return {key:key||'phone',asset:'day7071-'+who+'.webp',caption:'Видеозвонок · '+(who==='lexi'?'Лекси':'Релекс')};
 if((key==='date'||key==='dinner')&&['artem','denis'].includes(who))return {key,asset:'friends7072.webp',caption:'Набережная · Артём и Денис'};
 if((!who||id==='gen.proposal')&&key==='date'&&/самостоятельная жизнь|полная самостоятельность|ради чего сейчас/.test(words))return {key,asset:'e702-020.webp',caption:'Дома · личные планы'};
 if(key==='sea'&&/вечер|ночь|сумерк/.test(words))return {key,asset:'week7018-nightsea.webp',caption:'Набережная · вечер'};
 if(key==='road'&&/гор[ыа]|полян|горн|хребет/.test(words))return {key:'mountain',asset:themes.mountain[0],caption:themes.mountain[1]};
 const [asset,caption]=themes[key];return {key,asset,caption};
}
// Small, authored conversational endings for terse mechanical outcomes.
// These are presentation only: the native journal result follows verbatim.
const replyLines={
 'pier.reply.print:yes':'Денис · Отлично. Пусть и этот кадр останется на память.',
 'pier.reply.repair:yes':'Артём · Тогда у маяка. Там больше не потеряем друг друга.',
 'pier.reply.timer:yes':'Марина · Хорошо, не будем спешить. Снимем, когда будет настроение.',
 'test.side.artem:end':'Артём · Понял. Не буду тебя отвлекать, поговорим в другой раз.',
 'test.side.denis:end':'Денис · Ясно, попробую разобраться сам. Пока.',
 'test.risk:no':'Денис · Разумно. Лучше оставить деньги на непредвиденные расходы.',
 'test.past:yes':'Артём · Договорились. Главное, предупреждай, если планы поменяются.',
 'trip.depart:skip':'Релекс · Не горит. Горы никуда не денутся, разберёмся в другой раз.',
 'trip.resort:slow':'Релекс · Вот и правильно. Просто отдохни, без дел и телефона.',
 'trip.help:go':'Спасибо, теперь понятно, куда идти. Увидимся!',
 'trip.business:no':'Сергей · Тогда отдыхай. Деловые вопросы оставим на рабочее время.',
 'trip.home:home':'Релекс · С возвращением! Разложи билеты и чеки, потом решишь, куда двигаться дальше.',
 'trip.end:solo':'Лекси · Теперь выбираешь сам. Город и новые маршруты открыты.',
 'dark.end:next':'Релекс · Завтра начнём с того, что ещё можем изменить. Не с пустых обещаний.',
 'again.meeting:no':'Денис · Понимаю. Не стоит подписывать то, что тебе не подходит.',
 'extra11.boss:help':'Сергей · Спасибо, выручил. С остальным уже справлюсь.',
 'extra13.groupinvite:decline':'Лекси · Хорошо. Отказаться честно лучше, чем дать обещание и пропасть.',
 'gen.character:practical':'Лекси · Тогда попробуйте что-то сделать вместе, а не только читать учебники.',
 'gen.character:social':'Лекси · Начните с общения: пусть человек сам решает, чем хочет помогать.',
 'gen.conflict:listen':'Лекси · Вот так и учатся доверять друг другу. Сначала услышать, потом решать.',
 'extra14.materials:later':'Денис · Не торопимся. Сначала проверь, что действительно понадобится.',
 'extra14.schoolgoal:later':'Лекси · Хорошо, вернёмся к этому, когда будет время и желание.',
 'heritage.fund:hold':'Релекс · Резерв даёт свободу выбора. Не обязательно вкладывать всё сразу.',
 'extra15.risk:review':'Релекс · Сначала сверим цифры. Обязательства всё равно остаются.',
 'heritage.end:free':'Лекси · Помнишь, как ты только приехал в Сочи? Ты сам выбрал, каким будет твой путь. Теперь живи дальше так, как решил.',
 'price.overload:review':'Лекси · Работа никуда не денется. Давай разберём, что действительно требует твоего внимания, а что может подождать.',
 'price.overload:rest':'Лекси · Иногда самый полезный шаг — отложить телефон и спокойно отдохнуть.',
 'price.truth:honest':'Лекси · Договорились. Оставь время на то, о чём потом не захочешь жалеть.',
 'test.alarm:no':'Денис · Понял, не переживай. Буду искать другой вариант, спасибо, что предупредил.',
 'test.slot:alone':'Лекси · Хорошо, что сказал заранее. Не нужно разрывать себя между всеми сразу.',
 'trip.end:friends':'Лекси · Хорошие друзья — это тоже часть жизни. Главное, находить время друг для друга.',
 'love.shift:rest':'Сергей · Ладно, поищу подмену. Отдохни, если сегодня не можешь выйти.',
 'price.rest:off':'Релекс · Оставь на сегодня рабочие звонки. Пройдись, подыши, вернёшься к задачам свежим.',

};
const planReplies={
 'love.meet':'Лекси · Пусть встреча будет такой, как вам удобно. Не обязательно тратить деньги, чтобы поговорить.',
 'love.escape':'Лекси · Главное, чтобы вы оба отдыхали, а не выполняли очередное поручение.',
 'love.house':'Марина · Спасибо, что говоришь прямо. Жильё и границы лучше обсуждать до переезда.',
 'love.budget':'Релекс · Спокойнее, когда каждый понимает, кто за что платит. Не обещайте больше, чем можете.',
 'self.audit':'Лекси · Хорошо. Прежде чем ставить новую цель, разберись с тем, что уже есть.',
 'self.priority':'Релекс · Выбери то, что сейчас важнее. На всё остальное оставь запас.',
 'self.home':'Лекси · Посмотри условия и остаток денег. Выбор жилья ещё не означает оплату.',
 'self.search':'Релекс · Сравни реальные варианты, а не только красивую фотографию.',
 'self.deal':'Лекси · Решение должно быть твоим. Подпись и оплата идут только после проверки.',
 'self.repair':'Максим · Сначала смета, потом инструмент. Не берись за ремонт вслепую.',
 'self.auto':'Максим · Считай не только цену машины, но бензин, обслуживание и время.',
 'self.expense':'Релекс · Запланированные расходы лучше отделить от денег на каждый день.',
 'self.bank':'Релекс · Свободные деньги и резерв — не одно и то же. Посмотри условия, прежде чем переводить.',
 'self.credit':'Релекс · Никто не заставляет брать кредит. Сначала оцени, потянешь ли платежи.',
 'self.bills':'Лекси · Пусть бытовые расходы будут понятны, а помощь — добровольной.',
 'self.career':'Сергей · Хорошее решение — то, которое соответствует твоему опыту и силам. Дальше проверим на практике.',
 'self.reserve':'Релекс · Теперь ориентир есть. Отдельно проверь, хватит ли денег на обязательные расходы.',
 'self.plan':'Лекси · Выбрал направление. Не пытайся покупать всё одновременно.',
 'extra8.view':'Лекси · Удобство района проверяй не только на карте, но и по ежедневным поездкам.',
 'extra8.units':'Релекс · Сравни оба показателя, прежде чем выбирать апартаменты.',
 'extra8.rent':'Сергей · Тогда уточни срок и условия, а платить будем только после подтверждения.',
 'extra8.cheap':'Лекси · Хорошо. Главное — понимать стоимость ночлега и дороги.',
 'extra8.quote':'Максим · Сначала определим объём работ. Тогда смета не станет сюрпризом.',
 'extra8.material':'Максим · Запомнил твой вариант. Перед покупкой сравни стоимость и срок работ.',
 'extra8.bed':'Максим · Прежде чем принять доставку, проверь комплектность.',
 'extra8.finish':'Лекси · Главное, чтобы дома тебе было удобно отдыхать.',
 'extra8.move':'Артём · Начнём с самого важного, остальное никуда не денется.',
 'extra8.car':'Максим · Оба показателя важны: дешёвая машина может дорого обходиться в эксплуатации.',
 'extra8.route':'Максим · Сверь цену и время дороги перед отправлением.',
 'extra8.service':'Максим · Проверь результат обслуживания, прежде чем снова выезжать.',
 'extra8.failure':'Максим · Если машина неисправна, лучше не рисковать. Доберёмся безопасным способом.',
 'extra8.deposit':'Релекс · Оставь доступные средства на непредвиденные траты.',
 'extra8.load':'Релекс · Платёж не должен лишить тебя денег на жизнь.',
 'extra8.pay':'Релекс · Проверь остаток и выписку, прежде чем считать долг закрытым.',
 'extra8.no':'Лекси · Не нужно обновлять вещи только потому, что есть возможность.',
 'extra8.income':'Сергей · Сначала базовые расходы, потом всё остальное.',
 'extra8.study':'Сергей · Навык появляется на практике. Выбирай следующую задачу по своим силам.',
 'extra8.family':'Лекси · Бытовые расходы нужно учитывать, даже когда хочется помочь другому.',
 'extra8.review':'Лекси · Оставь деньги на эту цель и не забывай про обязательства.',
 'extra8.firm':'Сергей · Знать выручку недостаточно; сравни её с затратами.',
 'big.talk':'Денис · Хорошо. Проверим цифры до того, как рисковать своими деньгами.',
 'big.market':'Релекс · Теперь сравни спрос, сезон и расходы именно в этой локации.',
 'big.direction':'Лекси · Не всякий путь требует владеть гостиницей. Проверь, какие возможности доступны сейчас.',
 'big.inspect':'Артём · Осмотр — это ещё не сделка. Сначала собери факты об объекте.',
 'big.model':'Релекс · Расчёт — ориентир, а не гарантия прибыли. Оставь место для ошибок.',
 'big.negotiate':'Денис · Не спешим соглашаться. Проговорим цену, срок и условия выхода.',
 'big.fund':'Релекс · Выбирай источник денег после расчёта обязательств. Ничего автоматически не списывается.',
 'big.deal':'Денис · Двигаемся без лишнего риска. Договор оформляется отдельно, когда ты готов.',
 'big.team':'Анна · Покажу порядок работы. Самое важное — не обещать гостю то, чего не можешь выполнить.',
 'big.open':'Сергей · Правильно, начинаем с конкретной проверки. Тогда меньше проблем у гостей.',
 'big.client':'Сергей · Верно. Сначала журнал и факты, потом разговор с клиентом.',
 'big.results':'Релекс · Посмотрим, что принёс реальный результат, а не только красивый оборот.',
 'big.risk':'Анна · Разберём причину, а не будем сразу искать виноватого.',
 'big.invest':'Денис · Выбор записан. Любая покупка, погашение или вклад требуют отдельного подтверждения.',
 'big.end':'Лекси · Теперь у тебя есть опыт. Выбирай следующий шаг сам, а не потому, что так принято.',
 'extra9.victor':'Денис · Оба условия важны. Без ясной стоимости и срока не подписывай договор.',
 'extra9.visit':'Артём · Смотри внимательно: фотография не заменяет осмотр всего объекта.',
 'extra9.rivals':'Лекси · Сравним, что гость реально получает за свои деньги.',
 'extra9.season':'Денис · Учти именно этот сезон, а не среднюю цену за год.',
 'extra9.rate':'Сергей · Тариф зависит от спроса. Проверяй дату и загрузку.',
 'extra9.cost':'Релекс · Эту статью разберём отдельно. В мелких расходах часто теряется прибыль.',
 'extra9.estate':'Лекси · Сверь цены, площади и условия сделки. Лишнего брать не нужно.',
 'extra9.owner':'Денис · Такие условия лучше закреплять в договоре, а не на словах.',
 'extra9.choice':'Релекс · Любой из этих вариантов имеет риск. Сначала проверим деньги и условия.',
 'extra9.fund':'Лекси · Резерв нужен даже тогда, когда появился хороший проект.',
 'extra9.pay':'Релекс · Комиссии и проценты надо считать до получения денег.',
 'extra9.draft':'Денис · Чёткий договор заранее защищает обе стороны.',
 'extra9.liability':'Релекс · Внимательно проверь обязательства и сроки перед новым займом.',
 'extra9.hire':'Сергей · Человека выбирают под задачу, а не просто закрывают вакансию.',
 'extra9.manager':'Сергей · Хороший управляющий знает не только итоги дня, но и людей.',
 'extra9.ads':'Денис · Отделяй оборот от денег, которые остаются после комиссии.',
 'extra9.service':'Сергей · Тут важна реальная работа с гостем, а не галочка в отчёте.',
 'extra9.food':'Анна · Данные кухни сверяем с тем, что есть на самом деле.',
 'extra9.spa':'Анна · Услуга должна быть доступна гостю в обещанное время.',
 'extra9.linen':'Релекс · Прачечную лучше считать по факту, иначе расходы поползут.',
 'extra9.land':'Денис · Участок надо оценить до расчёта строительства.',
 'extra9.build':'Релекс · Сначала параметры проекта, потом ориентир по бюджету.',
 'extra9.report':'Релекс · Не смешивай результат договора и движение денег.',
 'extra9.reserve':'Релекс · Чем больше обязательств, тем внимательнее к резерву.',
 'extra9.strategy':'Лекси · Главное, чтобы рост не разрушил то, что уже работает.'
};
const morningReplies=Object.freeze({
 career:'Релекс · Посмотри в телефоне предложения смен.',
 business:'Релекс · Давай разберёмся в гостиничном бизнесе на практике. Сначала загляни в Рицу: познакомишься с работой и Софией, затем перейдём к расчётам.',
 travel:'Релекс · Артём собирает компанию в горы.',
 people:'Релекс · Сегодня местные встречаются у перил на набережной.',
 wait:'Релекс · Не торопись. Тут и одному есть чем заняться.'
});
// 70.82: Lexi reacts to the actual answer, then lets the player ask a follow-up.
// This is an optional dialogue, not a financial transaction or a new saved event.
const pathDialogue7082=Object.freeze({
 job:{line:'Лекси · Понимаю. Стабильная зарплата даёт опору, особенно когда только приехал. Тебе важнее сейчас больше зарабатывать или научиться управлять отелем?',questions:[
  {label:'Как быстрее поднять зарплату?',line:'Лекси · Сначала хорошо освой свою должность. За качественные смены растёт опыт, появляются премии и новые обязанности.',action:'career',actionLabel:'Посмотреть карьеру'},
  {label:'Хочу стать управляющим',line:'Лекси · Тогда не застревай только на стойке. Познакомься с бронированием, закупками и финансами. Управляющий отвечает за весь отель.',action:'career',actionLabel:'Посмотреть работу'}]},
 gig:{line:'Лекси · Ты любишь сам распоряжаться временем? Подработка даст свободу, но в один день заказов много, а в другой ни одного. Что будем делать?',questions:[
  {label:'Где искать заказы?',line:'Лекси · Начни с коротких поручений. Посмотри оплату, время и силы, которые придётся потратить.',action:'gig',actionLabel:'Посмотреть поручения'},
  {label:'А если заказов не будет?',line:'Лекси · Тогда нужен запас хотя бы на жильё и еду. Не рассчитывай на деньги, которых ещё не заработал.',action:'budget',actionLabel:'Сверить расходы'}]},
 self:{line:'Лекси · Хочешь сам себе быть начальником? И это возможно. Только сначала найди дело, за которое люди готовы платить. Чего хочешь попробовать?',questions:[
  {label:'Начать с небольшого заказа',line:'Лекси · Отлично. Первый заказ покажет, что ты умеешь, сколько времени это занимает и сколько останется после расходов.',action:'gig',actionLabel:'Посмотреть поручения'},
  {label:'Хочу сразу своё дело',line:'Лекси · Давай посмотрим, какие предприятия доступны и сколько стоит их запуск. Спешить с покупкой не обязательно.',action:'firms',actionLabel:'Посмотреть предприятия'}]},
 business:{line:'Лекси · Вот это уже серьёзный шаг. Но своё дело не равно зарплате: расходы идут даже в день, когда клиентов нет. Начнём с цифр или посмотрим варианты?',questions:[
  {label:'Какие предприятия мне по карману?',line:'Лекси · Сравни стартовую цену и обязательный резерв. Открывать дело стоит только после того, как поймёшь, чем покроешь расходы.',action:'firms',actionLabel:'Сравнить предприятия'},
  {label:'Сначала посчитаю деньги',line:'Лекси · Правильно. Отдели деньги на жизнь от капитала для бизнеса, чтобы не остаться без жилья между сделками.',action:'budget',actionLabel:'Открыть свой бюджет'}]},
 invest:{line:'Лекси · Хочешь, чтобы деньги работали на тебя? Хорошая цель. Но ты только начинаешь, поэтому не вкладывай последние деньги. Что тебе ближе: накопить на вкладе или разобраться с недвижимостью?',questions:[
  {label:'Как работает вклад?',line:'Лекси · Деньги лежат в банке определённый срок, а ты получаешь проценты по условиям вклада. Сначала оставь запас на еду и жильё. Досрочное снятие может изменить доход.',action:'budget',actionLabel:'Посмотреть вклад и свой запас'},
  {label:'А если купить апартамент?',line:'Лекси · У апартамента есть не только цена покупки: бывают ремонт, простой, обслуживание. Давай сравним игровые объекты, прежде чем выбирать. Покупать сейчас не обязательно.',action:'property',actionLabel:'Посмотреть апартаменты'}]},
 free:{line:'Лекси · Иногда нужна передышка. Главное, чтобы накопления не закончились в самый неподходящий момент. Посчитаем, на сколько хватит, или составим спокойный план дня?',questions:[
  {label:'На сколько хватит денег?',line:'Лекси · Сначала жильё, еда и обязательные платежи. Выписка поможет понять, сколько свободных денег действительно есть.',action:'budget',actionLabel:'Открыть выписку'},
  {label:'Хочу сегодня отдохнуть',line:'Лекси · Тогда выбери, где перекусить и отдохнуть. Не обязательно тратить деньги, чтобы восстановить силы.',action:'rest',actionLabel:'Посмотреть распорядок'}]}
});
function moneyPathDialogue(h){return h?.id==='money.path'?(pathDialogue7082[h.choice]||null):null}
function rawResponseLines(h){const path=moneyPathDialogue(h);if(path)return [path.line];if(h?.id==='life.plan'&&morningReplies[h.choice])return [morningReplies[h.choice]];const result=String(h?.result||'').split('\n').filter(Boolean);if(h?.id==='money.audit'&&['reserve','review'].includes(h.choice)){const line=h.choice==='reserve'?'Релекс · Вот это разумно. Сначала обеспечь себе крышу над головой и еду, потом решай, что делать с остатком.':'Релекс · По крайней мере, ты не запер последние деньги на счёте. Держи запас на обычную жизнь, а с инвестициями разберёмся, когда будешь готов.';return [line,...result]}const generic=result.some(r=>r.startsWith('Выбрано · ')),line=replyLines[h.id+':'+h.choice]||(generic?planReplies[h.id]:null);
 // Generic "selected" is already shown in the player's answer receipt.
 if(line)return [line,...(generic?result.filter(r=>!r.startsWith('Выбрано · ')):result)];
 const names={lexi:'Лекси',relex:'Релекс',sergey:'Сергей',marina:'Марина',artem:'Артём',denis:'Денис',max:'Максим',anna:'Анна',kristina:'Кристина',david:'Давид'};
 const who=names[h.people?.[0]];if(who&&result.length===1&&/^(Посмотрим|Оставим|Сравни|Проверь|Запишем|Выполни|Давай|Начн[её]м|Разбер[её]м)(?:[ ,.!?]|$)/i.test(result[0]))return [who+' · '+result[0]];
 return result}
// 70.95: receipts are facts, not a substitute for the character's reply.
// Keep journal/economy untouched; only add contextual dialogue before a receipt.
const conversation7095={
 'test.result:read':'Релекс · Загляни в переписку и проверь, что стало с договорённостями.',
 'test.road:solo':'Релекс · Тогда выбери темп и маршрут сам. Если передумаешь, мы на связи.',
 'trip.start:stay':'Релекс · Отлично, не обязательно ехать куда-то прямо сейчас. Можно отдохнуть там, где ты сейчас.',
 'trip.south:stay':'Релекс · Значит, остаёмся здесь. Не будем строить маршрут, который тебе не нужен.',
 'trip.ab:skip':'Релекс · Хорошо, отложим границу. Давай подведём итоги дня.',
 'love.meet:pier':'Марина · Обожаю, когда у воды ещё тихо. Садись ближе, я покажу свой рисунок.',
 'love.values:family':'Семья для тебя важнее статуса? Значит, стоит оставлять для близких время, даже когда много работы.',
 'love.trust':'Не будем решать за остальных. Сначала спросим, как они сами к этому относятся.',
 'self.priority':'Релекс · Хорошо. Прежде чем тратить, отметь, без чего можно пока обойтись.',
 'self.auto':'Максим · Сначала сравни цену и расходы на дорогу. Машина не должна лишать тебя денег на жильё.',
 'self.bank':'Релекс · Разберёмся в условиях: деньги могут понадобиться раньше срока.',
 'self.reserve':'Лекси · Теперь ясно, сколько стоит твоя обычная неделя. Этот запас лучше беречь.',
 'self.end':'Лекси · Ты уже понимаешь, чего хочешь. Это важнее, чем пытаться купить всё сразу.',
 'big.offer':'Денис · Вот варианты, о которых я говорил. Посмотри, где тебе интереснее работать.',
 'big.meeting':'Денис · Не торопимся. Сначала выясним, какие условия совпадают с твоими возможностями.',
 'big.model':'Релекс · Вот зачем считаем несколько сценариев. Выручка ещё не значит прибыль.',
 'big.negotiate':'Релекс · Сравни условия и сумму, прежде чем давать согласие.',
 'big.partner':'Релекс · Партнёрство — не обязанность. Договорённости должны быть понятны обеим сторонам.',
 'big.personal':'Лекси · Работа не должна занимать все твои вечера. Удели время себе.',
 'big.invest':'Релекс · Сначала посмотрим, сколько денег остаётся после расходов на жизнь.',
 'dark.news':'Релекс · Не паникуй. Начнём с фактов и того, что можно сделать уже сегодня.',
 'dark.audit':'Лекси · Посмотрим на расход за расходом. Так станет понятнее, где можно сэкономить.',
 'dark.plan':'Релекс · Выберем конкретный шаг, который поможет исправить ситуацию.',
 'dark.offer':'Релекс · Посмотри условия задания. Не обещай сделать больше, чем можешь.',
 'dark.home':'Лекси · Сегодня у тебя был трудный разговор. Оставь время на обычную жизнь.',
 'dark.decision':'Релекс · Теперь важен не план на словах, а то, что действительно получится сделать.',
 'dark.check':'Релекс · Вот теперь можно обсудить результат. Не забывай о прежних договорённостях.',
 'again.morning':'Лекси · Начнём спокойно. Вот расчёт запаса на ближайшие дни.',
 'again.want':'Релекс · Давай возьмём это за ориентир. Никто не мешает потом скорректировать план.',
 'again.ties':'Релекс · Начнём с одного дела. Так будет проще оценить результат.',
 'again.offer':'Релекс · Сравни эти данные с другими районами, не выбирай только по знакомому названию.',
 'again.terms':'Виктор · Давай сверим, что реально выполнимо. За разговор ещё никто не выставляет счёт.',
 'again.improve':'Релекс · Запомни свой опыт и объясни другим, почему это работает.',
 'again.home':'Переписка продолжается. Можно ответить, когда появится время.',
 'again.regions':'Релекс · Вот маршрут и расходы. Решай, стоит ли ехать сейчас.',
 'again.meeting':'Виктор · Давай не будем спешить с подписью. Сначала уточним расчёт.',
 'again.report':'Релекс · Движение денег и прибыль — разные вещи. Вот фактические изменения.',
 'again.next':'Релекс · Не торопимся расширяться. Сначала сравни возможности.',
 'again.end':'Лекси · Ты продвинулся. Дальше сам выбираешь, куда направить силы.',
 'scale.company':'Релекс · Это решение не обязывает тебя создавать компанию прямо сейчас.',
 'scale.network':'Релекс · Сравни районы по спросу и расходам, а не только по красивым фасадам.',
 'scale.land':'Релекс · Участок — ещё не готовый проект. Посмотри цену и условия до покупки.',
 'scale.project':'Релекс · Посмотри смету целиком. Даже если план нравится, его ещё нужно профинансировать.',
 'scale.ost':'Релекс · Посмотрим, как устроена территория. Осмотр не обязывает покупать.',
 'scale.finance':'Денис · Хорошо, теперь выбери следующий реальный шаг и не рискуй последними деньгами.',
 'scale.site':'Релекс · Технология и доступность площадки важны не меньше цены.',
 'scale.sales':'Лекси · Посмотри предложения и условия. В реестре можно проверить, что именно продаётся.',
 'scale.manage':'Релекс · Вот план штата. Проверим, нужен ли каждый сотрудник для работы объекта.',
 'scale.rivals':'Релекс · Сравни спрос и расходы. Не копируй чужой тариф вслепую.',
 'scale.portfolio':'Релекс · Смотри, хватит ли денег на обязательные платежи, а не только на покупку.',
 'scale.group':'Релекс · Вот что есть на самом деле, а не будущие обещания.',
 'price.health':'Релекс · Сначала позаботимся о тебе. Если нужна передышка, можно пройтись или отдохнуть без расходов.',
 'price.delegate':'Релекс · Не нужно тащить всё на себе. Выбирай только то, за что готов отвечать.',
 'price.friends:listen':'Артём · Вот-вот. Давай в следующий раз выделим целый вечер без спешки.',
 'price.offer':'Релекс · Умение отказаться от лишнего проекта — тоже часть управления.',
 'price.conflict':'Лекси · Лучше сразу обсудить границы, чем копить обиды.',
 'price.home':'Лекси · Не обязательно менять жильё всякий раз, когда меняются планы.',
 'price.betrayal':'Релекс · Договорённости нужно оценивать отдельно от имущества и денег.',
 'price.audit':'Релекс · Проверка имеет смысл только по фактическим результатам.',
 'price.community':'Лекси · Не бери обязательства, к которым пока не готов.',
 'gen.talk':'Лекси · Можно идти своим путём. Давай сначала поймём, чего ты сам хочешь.',
 'gen.proposal:later':'Лекси · Не спеши. Такие решения принимают, когда оба к ним готовы.',
 'gen.wedding:own':'Лекси · Твоё решение. Семья не должна быть обязательным этапом чьей-то жизни.',
 'gen.house':'Лекси · Сначала подумай о привычках и расходах. Не покупай жильё ради чужих ожиданий.',
 'gen.addition':'Лекси · Ты сам решаешь, брать ли ответственность за другого человека.',
 'gen.firstyears':'Лекси · Режим жизни лучше выбирать по обстоятельствам, а не под чужую схему.',
 'gen.budget':'Релекс · Договоритесь о деньгах заранее. Это избавит от лишних споров.',
 'gen.school':'Лекси · Учиться лучше из интереса, а не потому что заставили.',
 'gen.travel':'Лекси · Решите, какой отдых сейчас действительно подходит.',
 'gen.character':'Лекси · У каждого свой характер. Не нужно превращать человека в копию себя.',
 'gen.earn':'Релекс · Заработанное видно в кошельке. Не будем считать обещанные доходы реальными.',
 'gen.business':'Релекс · Сначала проверь, что у тебя уже работает, и только потом расширяйся.',
 'gen.project':'Релекс · Решения принимаются после оценки условий. Пока можно просто обсудить план.',
 'gen.council':'Лекси · Хорошо, когда каждый может решать сам и при этом слышит других.',
 'gen.capital':'Релекс · Не обещай сумму, которой ещё нет. Сначала оцени свои возможности.',
 'gen.tradition':'Лекси · Традиции должны нравиться людям, а не превращаться в обязательство.',
 'gen.transfer':'Релекс · Передача управления — ответственное решение. Не торопись без плана.',
 'gen.next':'Лекси · Дальше ты выбираешь сам. Главное, не забывать о том, что уже есть.',
 'heritage.path':'Релекс · Давай вспомним, как далеко ты прошёл с того первого дня.',
 'heritage.roots':'Лекси · Не обязательно возвращаться туда физически, чтобы вспомнить прошлое.',
 'heritage.friends':'Лекси · Кто-то остался рядом, с кем-то дороги разошлись. Это тоже часть жизни.',
 'heritage.audit':'Релекс · Сверим реальные деньги и имущество, чтобы не считать выручку дважды.',
 'heritage.project':'Релекс · Проект не должен становиться обязательством без твоего согласия.',
 'heritage.brand':'Релекс · Подумай, что работает сегодня и что действительно нужно изменить.',
 'heritage.international':'Релекс · Новый рынок — не только возможности, но и расходы. Не спеши.',
 'heritage.crisis':'Релекс · Сначала обеспечь устойчивость того, что уже есть.',
 'heritage.deal':'Релекс · Ни одна сделка не должна совершаться только потому, что разговор состоялся.',
 'heritage.mentor':'Лекси · Передача опыта — твой выбор. Можно не назначать преемника.',
 'heritage.city':'Релекс · Сверим, что есть на карте сейчас и что только планируется.',
 'heritage.collection':'Лекси · Вот твоя история. Не все воспоминания измеряются деньгами.',
 'heritage.travel':'Лекси · Дальше можно путешествовать в своём темпе.',
 'heritage.inheritance':'Релекс · Важно не только имущество, но и обязанности, которые с ним связаны.',
 'heritage.manager':'Релекс · Если захочешь передать дела, сначала обсудим условия и ответственность.',
 'heritage.choice':'Лекси · Это твой путь. Никто не требует, чтобы он был похож на чужой.',
 'heritage.evening':'Лекси · Последние встречи не обязаны быть прощальными. Город остаётся рядом.',
 'heritage.legacy':'Лекси · Все твои поступки и решения остаются частью истории.'
};
// The UI must answer the chosen action and the actual variant, even when the
// native journal stores only a short plan or receipt. No new state or reward.
function socialReply7099(h={}){
 const {id,choice,variant}=h;
 const named=(name,line)=>name+' · '+line;
 const roadName=({max:'Максим',artem:'Артём',solo:'Лекси'})[variant]||'Лекси';
 const values={career:'Хочешь вырасти в профессии? Тогда выбирай работу, где сможешь учиться и получать опыт, но оставляй время для себя.',freedom:'Хочешь самому решать, как провести день? Тогда не набирай обязательства, от которых не сможешь отказаться.',family:'Значит, для близких нужно оставлять время даже в напряжённые дни.',road:'Путешествия тебя вдохновляют. Сначала сверим бюджет и свободное время, а маршрут выберешь сам.',business:'Хочешь своё дело? Хорошо. Прежде чем вкладываться, набери опыт и отдельный резерв на жизнь.'};
 if(id==='test.story'){
  const name=variant==='artem'?'Артём':'Денис';
  return named(name,choice==='sum'?'Не хватает 1 200 RC. Обещаю вернуть до послезавтра. Но можно помочь и без денег.':variant==='artem'?'Давай сначала позвоним гостям, пока они ещё в городе. Это не требует денег.':'Сначала найду переписку с заказчиком: возможно, удастся решить вопрос без расходов.');
 }
 if(id==='test.loan'){
  const name=variant==='artem'?'Артём':'Денис',line=({all:'Спасибо, выручил. Верну через двое суток, срок зафиксируем.',part:'Спасибо за часть суммы. Остальное попробую найти сам. Эти деньги верну через двое суток.',time:'Спасибо, звонки тоже помогут. Я займусь документами.',no:'Понимаю. Не отдавай деньги, которые нужны тебе самому. Между нами всё в порядке.'})[choice];
  return line?named(name,line):null;
 }
 if(id==='test.return'&&choice==='receive')return named(String(variant).startsWith('artem')?'Артём':'Денис','Спасибо, что выручил. Перевод вернулся, больше по этому займу ничего не должен.');
 if(id==='test.promise'){
  const name=variant==='artem'?'Артём':'Денис';
  return named(name,choice==='yes'?'Спасибо. Список ждёт нас в Адлере до завтра. Сначала пройдись до стойки, потом сверим вместе.':'Хорошо, спасибо за честность. Найду другого помощника.');
 }
 if(['test.timing','test.extra'].includes(id)){
  const name=variant==='artem'?'Артём':'Денис',line=({help:'Вот теперь список сходится. Спасибо, что пришёл вовремя.',move:'Хорошо, перенесу срок на один день. Напиши, если всё-таки не успеешь.',warn:'Спасибо, что предупредил. Попрошу другого сотрудника.'})[choice];
  return line?named(name,line):null;
 }
 if(id==='test.road')return named(roadName,choice==='go'?'Открой карту: сравни дорогу до Поляны, цену автобуса и другие варианты. Ничего заранее не оплачиваем.':'Договорились, маршрут выберешь сам. Если передумаешь, мы на связи.');
 if(id==='test.result')return named(({work:'Релекс',walk:'Артём',date:'Марина',warn:'Релекс',miss:'Релекс'})[variant]||'Релекс',({work:'Спасибо за смену. Проверь сообщения, чтобы не потерять другие договорённости.',walk:'Отлично поработали со светом. Я отправил кадр, сохрани его, если хочешь.',date:'Спасибо за вечер. Я добралась и написала тебе.',warn:'Все предупредили друг друга. Загляни в общий чат, там остались предложения на другой день.',miss:'Не обещай повторно, пока не знаешь свой график. Посмотри пропущенные вызовы.'})[variant]||'Проверь, как завершились договорённости.');
 if(id==='love.signal'&&choice==='space')return named('Марина','Хорошо, я уважаю твоё решение. Больше не буду приглашать тебя на свидания.');
 if(id==='love.values'&&values[choice])return named('Лекси',values[choice]);
 if(id==='love.status'&&choice==='solo')return named(variant==='mutual'?'Марина':'Лекси',variant==='mutual'?'Поняла, не буду настаивать. Спасибо, что ответил честно.':'Это нормально. Не обязательно начинать отношения, чтобы жить полной жизнью.');
 if(id==='love.status'&&choice==='space')return named('Марина','Хорошо, не будем торопить события. Спасибо, что сказал прямо.');
 if(id==='love.trust'&&variant==='calm')return named('Артём',choice==='ask'?'Правильно, сначала спросим остальных. Я пока уберу телефон.':'Согласен. Оставим снимок только у себя, публиковать не будем.');
 if(id==='love.trust'&&variant==='repair'&&choice==='pause')return named('Марина','Хорошо, давай немного побудем каждый сам по себе. Вернёмся к разговору, когда оба будем готовы.');
 if(id==='love.shift'&&choice==='work')return named('Релекс','Хорошо. Открой список смен, выбери доступную и пройди её. Зарплата только за выполненную работу.');
 if(id==='love.escape'){
  const name=variant==='two'?'Марина':'Лекси';
  const lines=variant==='two'?{walk:'Давай просто пройдёмся вдоль моря. Я хочу спокойно поговорить с тобой.',mountain:'Отлично, давай посмотрим автобус до Поляны и узнаем цену. Поедем только если хватает денег и времени.',spa:'Давай сначала выберем отель и посмотрим цены ресторана и SPA. Ничего не заказывай без проверки.',skip:'Хорошо, оставим поездку на другой выходной. Спасибо, что предупредил.'}:{walk:'Прогуляйся без спешки. Отдохнуть можно бесплатно.',skip:'Тогда оставайся дома и выбери, чем займёшься.'};
  return lines[choice]?named(name,lines[choice]):null;
 }
 if(id==='love.circle'&&choice==='no')return named('Марина','Конечно, не будем торопиться. Передам Анне, что увидимся в другой день.');
 if(id==='love.circle'&&choice==='rest')return named('Артём','Без проблем. Отдохни, увидимся, когда будет время.');
 if(id==='love.house'){
  const name=variant==='own'?'Лекси':'Марина';
  const line=({home:'Хорошо, тогда сохраним согласованный адрес. Не нужно платить за уже оплаченную ночь второй раз.',apart:'Договорились: у каждого остаётся своё пространство. Не будем покупать жильё просто ради галочки.',later:'Не будем принимать решение наспех. Сначала разберись, где тебе удобно жить.',no:'Хорошо, переезжать не будем.'})[choice];
  return line?named(name,variant==='own'&&choice==='apart'?'Сохранишь личное пространство. Сравни жильё, когда будет нужно; покупать сейчас не обязательно.':line):null;
 }
 if(id==='love.budget'){
  const line=({own:'Будешь вести собственный бюджет. Другие люди не распоряжаются твоим кошельком.',separate:'Договорились, расходы и накопления учитываем раздельно.',bills:'План общего быта зафиксирован. Деньги списываются только при реальной покупке или платеже.',goal:'Выбираем цель накоплений на поездку. Денег пока не переводим.'})[choice];
  return line?named('Релекс',line):null;
 }
 if(id==='love.future'){
  const line=({home:'Хорошо, сохраним общий адрес и обсудим дальнейшие планы.',couple:'Можно быть вместе и не переезжать. Не будем спешить.',split:'Я услышала тебя. Теперь у каждого будут свои планы и расходы.',space:'Хорошо, уважаю твоё решение. Личные встречи больше не планируем.',solo:'Хорошо, строй свою жизнь самостоятельно. Работа, дружба и новые знакомства остаются открыты.'})[choice];
  return line?named(['home','couple','split'].includes(choice)?'Марина':'Лекси',line):null;
 }
 return null;
}
const personalReply7103={
 morning:['Марина','Смотри, у нас сегодня одинаковое солнце. Я нарисую твоё окно.'],
 sea:['Марина','Давай осторожно, я подержу пакет. Спасибо, что не прошёл мимо.'],
 film:['Анна','Ну вот! Твой финал даже интереснее. Запишу, пока не забыла.'],
 gift:['Марина','Серьёзно, мне? Спасибо. Первую страницу оставлю для твоего портрета.'],
 dinner:['Марина','Договорились, ты нарезаешь, я займусь супом. Потом поделимся рецептами.'],
 help:['Марина','Вот эта дата тоже не сходилась. Спасибо, теперь успею сдать макет.'],
 advice:['Артём','Спасибо, что слушаешь. Я сам когда-то перепутал заботу и контроль.'],
 plans:['Денис','Хорошая мысль. Мою карту тоже сохрани, вдруг пригодится в дороге.'],
 photo:['Артём','Успели! Посмотрите, никто даже не моргнул.'],
 privacy:['Марина','Согласна. Это наш разговор, выкладывать без спроса не будем.'],
 surprise:['Артём','Договорились! Позову остальных и достану проектор.'],
 breakfast:['Марина','Половина тебе, половина мне. Так честнее.'],
 hill:['Денис','Смотри, в луже горы видны лучше, чем в небе. Сохраню точку.'],
 spa:['Марина','Наконец-то тишина. Давай просто отдохнём.'],
 rain:['Марина','Спасибо за куртку! Напиши, когда доберёшься домой.'],
 move:['Марина','Хорошо, поменяла время. Спасибо, что предупредил.'],
 mend:['Марина','Спасибо, что сказал это прямо. Мне было важно услышать.'],
 room:['Марина','Хорошая идея, подвинем стол к окну. Так обоим будет удобно.'],
 saving:['Марина','Давай считать от реальной цены жилья, а не от красивой цифры.'],
 date:['Марина','Вот и подпишем. Потом будет приятно вспомнить этот день.']
};
const personalDecline7103={morning:'Ладно, увидим рассвет в другой раз.',sea:'Хорошо, я найду ребят, кто сможет помочь.',film:'Ничего страшного, досмотрю с ребятами.',gift:'Не трать деньги, мне и так приятно, что вспомнил.',dinner:'Хорошо, сегодня каждый сам поужинает.',help:'Поняла, попрошу редактора проверить даты.',advice:'Без проблем, поговорим, когда будет время.',plans:'Ладно, оставим разговор о переезде на потом.',photo:'Тогда не буду тебя задерживать. Снимемся в другой раз.',privacy:'Поняла, не буду ничего выкладывать.',surprise:'Ладно, устроим показ в другой компании.'};
// The player picks a priority, not a generic confirmation. Keep native receipts.
const earlyReplies7108={
 'friends.road:route':'Денис · Скидываю маршрут. Сначала сравни дорогу и цены, я не буду настаивать на поездке.',
 'friends.circle:open':'Лекси · Вот и договорились. Не заполняй весь вечер работой, оставь место и для друзей!',
 'friends.circle:work':'Лекси · Тогда будем знакомиться с людьми, у которых можно чему-то научиться. И не забывай отдыхать.',
 'friends.circle:solo':'Лекси · Понимаю. Иногда приятно прогуляться одному, никому ничего объяснять не нужно.',
 'money.start:own':'Релекс · Хорошо, никто не гонит тебя на смену. Посмотри, сколько осталось после жилья и еды.',
 'money.receipt:save':'Лекси · Поздравляю с первой оплатой! Оставь деньги на еду и ночь, а остаток можно сберечь.',
 'money.receipt:stay':'Лекси · Давай подберём место, где тебе удобно переночевать. Сразу увидишь цену.',
 'money.receipt:rest':'Лекси · Ты сегодня заработал, теперь пора позаботиться о себе. Выбери, чего хочется.',
 'money.receipt:study':'Лекси · Обязательная стажировка бесплатная. Дополнительные курсы покупай только если сам захочешь.',
 'money.receipt:hold':'Лекси · Хорошо, деньги останутся у тебя. Завтра решишь, на что их потратить.',
 'sea.off:walk':'Лекси · Прекрасно! Возьми телефон и пройдись по своему району. Можно никуда не торопиться.',
 'sea.off:work':'Лекси · Давай посмотрим вакансии. Если сегодня выходной, смену возьмёшь в ближайший рабочий день.',
 'sea.balance:job':'Лекси · Работа важна. Но если будешь брать все смены подряд, на остальное сил не останется.',
 'sea.balance:rest':'Лекси · Правильно, иногда нужно выдохнуть. Не обязательно кому-то объяснять свой выходной.',
 'sea.balance:friend':'Лекси · Отлично. Созвонись с друзьями и договоритесь о времени, чтобы никто не ждал зря.',
 'sea.balance:love':'Лекси · Тогда спроси, когда удобно встретиться. Вечер должен нравиться вам обоим.',
 'sea.balance:cash':'Лекси · Понятно. Сравни оплату и время заказа, прежде чем отказываться от отдыха.',
 'sea.future:go':'Релекс · Посмотри переписку. Никаких обещаний пока не давай: сначала узнай условия.',
 'sea.future:solo':'Релекс · Хорошо, маршрут выбираешь сам. Горы никуда не денутся.',
 'sea.future:call':'Релекс · Давай узнаем, что произошло. Может, твоему знакомому просто нужен совет.',
 'sea.future:later':'Релекс · Разберись со своими делами. Сообщение подождёт.'
};
const lateReplies7109={
  "again.morning:past": "Лекси · Давай посмотрим, что тогда пошло не так. Не обязательно повторять прежний путь.",
  "again.morning:now": "Лекси · Сначала выясним, на сколько дней хватит денег. Потом будет спокойнее принимать решения.",
  "again.want:restore": "Лекси · Начни с ведомостей: если есть свой объект, найди самый большой расход. Не обещай ремонт, пока нет сметы.",
  "again.want:career": "Лекси · Опыт у тебя уже есть. Посмотрим, какие рабочие места доступны и сколько там платят.",
  "again.want:new": "Лекси · Давай сравним стоимость входа, аренду и постоянные расходы. Пока это только идея.",
  "again.want:manage": "Лекси · Управлять чужим отелем не то же самое, что купить его. Сначала узнай комиссию и ответственность.",
  "again.want:units": "Лекси · Сравни цену апартамента, расходы на содержание и доход от аренды. Не спеши вносить деньги.",
  "again.want:invest": "Лекси · Оставь неприкосновенный запас. Потом сравним вклад и другие игровые вложения.",
  "again.want:solo": "Лекси · Согласна, не обязательно сразу искать новое дело. Погуляй, выдохни и реши позже.",
  "again.offer:ritsa": "Виктор · Рица тебе знакома. Но посмотри на загрузку и расходы, прежде чем решать.",
  "again.offer:nairi": "Виктор · В центре Сочи сравним тарифы и спрос в будни. Знакомое название не гарантирует прибыль.",
  "again.offer:imperial": "Виктор · В Поляне спрос зависит от сезона. Посчитай, сколько нужно на месяцы без ажиотажа.",
  "again.offer:don": "Виктор · В Абхазии учти побережье, сезон и дорогу. Сначала разберём условия, ничего не подписываем.",
  "again.terms:practice": "Виктор · Хорошо, начнём с малого. Выбирай поручение или смену, оплату получишь за результат.",
  "again.terms:pass": "Виктор · Договор отложим. Сначала пройдись по району, посмотри, как туда добираются гости.",
  "again.improve:practice": "Релекс · Отлично! Покажи стажёру, как подготовка к заезду уменьшает очередь. Пусть повторит сам.",
  "again.improve:solo": "Релекс · Хорошо, проверь процесс ещё раз самостоятельно. Если найдёшь задержку, покажи мне причину.",
  "again.regions:compare": "Артём · Вот цены на дорогу. Можно сравнить варианты прямо из дома, не тратя деньги на билет.",
  "again.regions:land": "Артём · Сравни не только цену земли, но и подъезд. Смету посмотри отдельно, прежде чем решать.",
  "again.meeting:revise": "Виктор · Тогда начнём с затрат и тарифа. Принеси новую смету, договор пока не подписываем.",
  "again.meeting:work": "Виктор · Согласен, начнём с подмены. Релекс поможет выбрать смену по твоему опыту.",
  "again.report:flow": "Релекс · Смотри, изменение кошелька не равно прибыли. Отделим покупки и переводы от заработка.",
  "again.report:people": "Релекс · Посмотрим, чему ты научился и сколько получаешь за смену. Вот твой фактический опыт.",
  "again.next:network": "Денис · Хорошо, посмотри действующие договоры и возможные объекты. Каждый договор решается отдельно.",
  "again.next:build": "Денис · Я оставлю расчёт участка и этапов. Пока ничего не покупаем.",
  "again.next:invest": "Денис · Посмотри ставки, сроки и резерв. Вложение выбираешь сам; я за тебя не подписываю.",
  "again.next:later": "Денис · Без проблем. Оставлю свой номер, вернёшься к идее, если захочешь.",
  "again.end:grow": "Лекси · Ты заработал этот результат. Теперь расширяйся только там, где справишься с обязательствами.",
  "again.end:hold": "Лекси · Запас даёт свободу. Проверяй, сколько останется после любого нового платежа.",
  "again.end:life": "Лекси · Здорово, что ты ценишь и свободное время. Не обязательно превращать каждый день в работу.",
  "scale.route:dev": "Лекси · Хочешь строить? Начни с земли и сметы, а не с красивой картинки.",
  "scale.end:dev": "Лекси · Хочешь строить? Начни с земли и сметы, а не с красивой картинки.",
  "scale.route:chain": "Лекси · Тогда сравни договоры: сеть должна приносить результат, а не только оборот.",
  "scale.end:chain": "Лекси · Тогда сравни договоры: сеть должна приносить результат, а не только оборот.",
  "scale.route:invest": "Лекси · Оставь резерв и проверь условия вкладов. Деньги пока остаются у тебя.",
  "scale.end:invest": "Лекси · Оставь резерв и проверь условия вкладов. Деньги пока остаются у тебя.",
  "scale.route:chief": "Лекси · Начни с профессий и опыта. Директор отвечает за людей и результат, а не только за свою зарплату.",
  "scale.end:chief": "Лекси · Начни с профессий и опыта. Директор отвечает за людей и результат, а не только за свою зарплату.",
  "scale.route:family": "Лекси · Оставь время близким. Договориться о встрече можно без расходов.",
  "scale.end:family": "Лекси · Оставь время близким. Договориться о встрече можно без расходов.",
  "scale.route:travel": "Лекси · Посмотри, сколько стоят дорога и время. Маршрут можно изменить.",
  "scale.end:travel": "Лекси · Посмотри, сколько стоят дорога и время. Маршрут можно изменить.",
  "scale.route:reset": "Лекси · Начни с небольшой оплачиваемой задачи. Не нужно сразу рисковать всем.",
  "scale.end:reset": "Лекси · Начни с небольшой оплачиваемой задачи. Не нужно сразу рисковать всем."
};
const scaleReplies7110={
  "scale.company:self": "Денис · Хорошо, но назначь время для проверок: ночью тоже могут возникнуть вопросы по отелю.",
  "scale.company:delegate": "Релекс · Сначала подготовь руководителя. Назначение, оклад и право менять график — отдельные решения.",
  "scale.company:small": "Релекс · Можно оставаться сотрудником или работать самому. На новую компанию ничего не тратим.",
  "scale.network:market": "Релекс · Давай сравним сезон, спрос и расходы четырёх районов. Не подписывай договор только из-за цены.",
  "scale.network:hold": "Релекс · Хорошо, не увеличиваем число объектов. Сначала убедись, что текущие дела приносят результат.",
  "scale.land:adler_1": "Денис · Здесь пустой участок: проверь подъезд, коммуникации и сколько номеров поместится.",
  "scale.land:adler_2": "Денис · Здесь старое здание. Сравни реконструкцию со сносом и строительством с нуля.",
  "scale.land:central_1": "Денис · В центре земля дороже. В смете важно учесть цену участка и постоянные расходы.",
  "scale.land:mountain_1": "Денис · В горах проверь подъезд и сезон. Посмотри, выдержит ли проект месяцы без высокого спроса.",
  "scale.land:gagra_1": "Денис · Для побережья сравни летний спрос с расходами зимой. Покупки пока нет.",
  "scale.project:guest": "Релекс · Четыре номера проще запустить, но доход тоже ограничен. Посмотри точный расчёт.",
  "scale.project:small": "Релекс · Восемь номеров — уже больше работы. Проверь резерв, чтобы хватило до открытия.",
  "scale.project:resort": "Релекс · На двенадцать номеров понадобятся стабильная загрузка и персонал. В смете можно сравнить тарифы.",
  "scale.project:apart": "Релекс · Двенадцать апартаментов — это не обещанные продажи. Сначала посмотрим смету и эксплуатацию.",
  "scale.project:large": "Релекс · 5★ требует серьёзных вложений. Проверь 16 номеров, этапы и резерв, прежде чем начинать.",
  "scale.ost:invest": "Релекс · Посмотри свободные проектные лоты. Пока только изучаем условия, право собственности не меняется.",
  "scale.ost:run": "Релекс · Здесь застройщик финансирует стройку отдельно. Сверь проектные условия и комиссию управления.",
  "scale.ost:visit": "Релекс · Отлично, начнём с плана территории и фактических корпусов проекта. Ничего покупать не требуется.",
  "scale.finance:build": "Денис · Открывай выбранный участок. Сначала цена и проект, затем подтверждение каждого расхода.",
  "scale.finance:capital": "Денис · Хорошо, проверь условия вложений и обязательные платежи. Выбирай только подходящую операцию.",
  "scale.finance:job": "Денис · Разумно. Возьми доступную смену или поручение и пополни резерв заработанными деньгами.",
  "scale.finance:field": "Денис · Давай отложим вложения. Можно бесплатно пройтись или сравнить маршрут до другого района.",
  "scale.site:road": "Артём · Пометь подъезд и парковку. Гости должны без проблем добраться даже без своей машины.",
  "scale.site:wait": "Артём · Не торопимся. Прогулка не превращается в договор или покупку участка.",
  "scale.sales:price": "Денис · Посмотри цены и статус лота в реестре. Не выставляй чужую недвижимость на продажу.",
  "scale.sales:hold": "Денис · Понял, сохраняем активы. Новую заявку от твоего имени не создаём.",
  "scale.manage:staff": "Релекс · Проверь расходы на штат и квалификацию руководителя. Полномочия без отдельного назначения не даём.",
  "scale.manage:self": "Релекс · Хорошо, остаются действующие полномочия. Проверь график, не меняя назначения.",
  "scale.rivals:price": "Денис · Сравни тарифы с себестоимостью и загрузкой: самая низкая цена не всегда выгодная.",
  "scale.rivals:service": "Денис · Посмотри, что включено в стоимость, какие услуги доступны и сколько стоит их содержание.",
  "scale.rivals:ads": "Денис · Проверь, сколько броней приносит реклама относительно расходов. Один охват ещё не прибыль.",
  "scale.rivals:wait": "Денис · Сохраняем текущую политику. Не будем менять цены или тратить деньги без причины.",
  "scale.portfolio:risk": "Релекс · Проверь ближайшие платежи и запас на проживание. Деньги на эскроу не считаем свободными.",
  "scale.portfolio:stay": "Релекс · Хорошо, пока оставим активы как есть. Никаких переводов и продаж не проводим.",
  "scale.group:ledger": "Релекс · Давай отделим свободный кошелёк от вкладов и долгов. Это разные суммы.",
  "scale.group:next": "Релекс · Сравним предложения без создания холдинга. Договор выбираешь сам.",
  "scale.price:work": "Лекси · Хорошо, только не бери второй заказ, если не успеваешь с первым. Выбирай доступную работу.",
  "scale.price:off": "Лекси · Отлично, сегодня оставь время себе. Можешь прогуляться или отдохнуть.",
  "scale.price:debt": "Лекси · Разумно, сначала сверим запас и платежи. Не обязательно оформлять новое вложение."
};
// 71.14 candidate: keep the actual journal result and give each late choice
// a response from the person who was in the conversation.
const priceReplies7114={
 'overload:review':'Лекси · Давай выпишем самое срочное. Остальное можно перенести.',
 'overload:life':'Лекси · Ладно, рабочие вопросы пока подождут. Чем ты сам хочешь заняться?',
 'health:rest':'Релекс · Сначала восстановись. Работа будет и завтра.',
 'health:work':'Релекс · Хорошо, выбери одно дело, которое точно успеешь закончить.',
 'health:travel':'Релекс · Можно сменить обстановку. Посмотри маршрут и цену, пока ничего не оплачивай.',
 'delegate:team':'Релекс · Откроем штаб. Проверь, кто уже назначен и какие полномочия у него есть.',
 'delegate:self':'Релекс · Тогда не бери всё одновременно. Начни с одного дела.',
 'delegate:pause':'Релекс · Договорились. На сегодня дай себе немного времени.',
 'friends:listen':'Артём · Помнишь, как мы первый раз гуляли у моря? Давай как-нибудь повторим.',
 'friends:later':'Артём · Хорошо, напиши, когда освободишься. Не хочу тебя торопить.',
 'friends:distance':'Артём · Понимаю. Мне важнее, чтобы ты предупредил, чем обещал невозможное.',
 'offer:study':'Денис · Покажу условия и цифры, но ничего не подписывай, пока не проверишь расходы.',
 'offer:pass':'Денис · Ладно, не будем расширяться. Другой шанс ещё появится.',
 'conflict:work':'Релекс · Тогда оставим одно рабочее окно. Сверь встречи, чтобы никого не подвести.',
 'conflict:boundary':'Релекс · Правильно. Отметь, когда работа заканчивается, и не обещай лишнего.',
 'conflict:release':'Релекс · Лучше предупредить Марину сейчас. Так она сможет поменять свои планы.',
 'home:keep':'Лекси · Тогда оставим всё как есть. Не каждому улучшению нужно стоить денег.',
 'home:improve':'Лекси · Посмотри, что именно хочешь поменять дома, и сколько это будет стоить.',
 'home:save':'Лекси · Давай посмотрим, сколько можно отложить, не оставаясь без денег на жизнь.',
 'betrayal:clarify':'Денис · Согласен. Вот наши расчёты; право собственности проверим отдельно.',
 'betrayal:talk':'Денис · Спасибо. Начнём с того, о чём действительно договорились.',
 'betrayal:pause':'Денис · Понял. Не буду настаивать на новом проекте.',
 'rest:off':'Лекси · Хорошая идея. Пройдись у моря, а телефон оставь в кармане.',
 'rest:trip':'Лекси · Тогда выбери район. Сначала посмотри, как туда добраться.',
 'rest:work':'Лекси · Хорошо. Выбери одну смену или поручение и после него не забудь про отдых.',
 'truth:honest':'Лекси · Договорились. Оставь время на то, о чём потом не захочешь жалеть.',
 'truth:space':'Лекси · Хорошо, не будем менять всё сразу. Ты можешь вернуться к этому разговору.',
 'audit:start':'Релекс · Начинаем контрольный период. Через 30 закрытых суток сверим, что получилось.',
 'audit:skip':'Релекс · Тогда оставим эксперимент. Можно заниматься своими делами без него.',
 'community:inspect':'Артём · Давай начнём с прогулки. Посмотрим, где людям действительно неудобно.',
 'community:pass':'Артём · Не проблема. Давай просто увидимся в другой день.',
 'priority:balance':'Лекси · Пусть в расписании будет время и для работы, и для себя.',
 'priority:family':'Лекси · Тогда начни с простого: найди время для тех, кого хочешь увидеть.',
 'priority:delegate':'Лекси · Проверь, что действительно можешь передать команде. Не обещай себе автоматизацию без проверки.',
 'priority:career':'Лекси · Выбери следующую ступень и посмотри, чему ещё нужно научиться.',
 'priority:travel':'Лекси · Отлично. Выбери маршрут, который тебе и по времени, и по деньгам подходит.',
 'priority:reset':'Лекси · Начнём спокойно. Не обязательно принимать все решения сегодня.',
 'end:next':'Лекси · Ты выбрал свой ритм. Теперь решай, что будет дальше.'
};
function priceReply7114(h){
 if(!h?.id?.startsWith('price.'))return null;
 const id=h.id.slice(6),key=id+':'+h.choice;
 if(id==='truth'&&h.variant==='family')return h.choice==='honest'?'Марина · Спасибо. Давай договоримся о времени, на которое можем рассчитывать оба.':'Марина · Хорошо. Мне тоже нужно своё пространство. Обсудим это спокойно.';
 if(id==='friends'&&h.variant==='strain'&&h.choice==='listen')return 'Артём · Спасибо, что выслушал. Мне хотелось сказать это давно.';
 if(id==='delegate'&&h.variant==='business'&&h.choice==='self')return 'Релекс · Хорошо. Состав команды не меняем, пока сам не решишь иначе.';
 return priceReplies7114[key]||null;
}
// Candidate 71.15: choice-specific reactions for Chapter 14. The real family
// profile determines the partner; don't put a different person in a conversation.
const genReplies7115={
 'talk:talk':'Лекси · Давай спокойно решим, чего ты хочешь от следующего этапа жизни.',
 'talk:space':'Лекси · Конечно, можно жить своим темпом. Никто не должен выбирать за тебя.',
 'proposal:offer':'Лекси · Обсудите, готовы ли вы к этому решению. Оформление будет отдельным шагом.',
 'proposal:later':'Лекси · Не нужно принимать это решение сейчас. Можно вернуться к разговору позже.',
 'wedding:civil':'Лекси · Хорошо, скромная регистрация без лишних расходов.',
 'wedding:celebrate':'Лекси · Поздравляю! Праздник учтён в твоих расходах.',
 'wedding:later':'Лекси · Хорошо, продолжай своим путём.',
 'house:keep':'Лекси · Тогда ничего не меняем. Главное, чтобы тебе было удобно.',
 'house:address':'Лекси · Записали фактический адрес. Он не означает, что дом принадлежит тебе.',
 'house:plan':'Лекси · Посмотри цены и условия переезда. Покупать сейчас необязательно.',
 'addition:child':'Лекси · Теперь у тебя появится больше ответственности. Планируй время и расходы на ребёнка.',
 'addition:adopt':'Лекси · Теперь в игровом профиле есть ребёнок. Можно начать с совместного времени и заботы.',
 'addition:mentor':'Лекси · Отлично. У Никиты есть собственные цели. Начни с разговора о его интересах.',
 'addition:none':'Лекси · Хорошо. Семья и наставничество не обязательны, можно продолжать своим путём.',
 'firstyears:care':'Лекси · Выбери прогулку или спокойный отдых. Только реальное действие отметит заботу.',
 'firstyears:later':'Лекси · Лучше не обещать, пока не знаешь свой график.',
 'firstyears:own':'Лекси · Тогда проведи свободное время так, как хочется тебе.',
 'budget:separate':'Релекс · Хорошо, каждый распоряжается своими средствами. Общие расходы можно согласовать отдельно.',
 'budget:shared':'Релекс · Давай сверим, что нужно купить и кто за что платит. Сам выбор ничего не списывает.',
 'budget:supplies':'Релекс · 300 RC учтены в семейных расходах. Проверь запись в бюджете.',
 'school:enroll':'Лекси · Начался школьный этап. Дальше важен реальный прогресс.',
 'school:materials':'Лекси · Материалы учтены, обучение началось.',
 'school:plan':'Лекси · Пока оставим образование добровольным. Можно присмотреться к курсам.',
 'travel:stay':'Артём · Ладно, можно отдохнуть и дома. Билеты сегодня не нужны.',
 'travel:local':'Артём · Давай выберем место рядом. Для начала подойдёт обычная прогулка.',
 'travel:trip':'Артём · Посмотри, как добраться, сколько стоит дорога и успеешь ли вернуться.',
 'character:creative':'Лекси · Поддержи творчество. Пусть человек сам выберет, что ему ближе.',
 'character:practical':'Лекси · Можно вместе разобраться с практической задачей, без давления.',
 'character:social':'Лекси · Поддержи общение и интерес к людям, но выбор остаётся за ним.',
 'character:none':'Лекси · Конечно. Не обязательно выбирать чужой путь за другого человека.',
 'conflict:listen':'Лекси · Хорошо, сначала выслушай, а уже потом объясни свою точку зрения.',
 'conflict:boundary':'Лекси · Спокойно объясни правила и почему они нужны.',
 'conflict:order':'Лекси · Если просто приказать, доверие может пострадать. Лучше потом вернуться к разговору.',
 'earn:own':'Релекс · Давай сверим фактические доходы. Обещанные деньги не считаем заработком.',
 'earn:project':'Релекс · Обсудим небольшой учебный проект. Пока он не приносит доход.',
 'business:career':'Денис · Хорошо. Посмотри доступные смены или действующее дело; ничего оформлять не нужно.',
 'business:teach':'Денис · Давай начнём с посещения настоящего игрового объекта, а не с обещания должности.',
 'business:pass':'Денис · Понимаю. Семейные отношения и бизнес можно вести отдельно.',
 'project:plan':'Релекс · Давай сначала разберём план и расходную часть, никаких покупок пока.',
 'project:observe':'Релекс · Подготовь практический пример: смену или осмотр объекта. Результат появится после действия.',
 'council:respect':'Лекси · Договорились. Каждый может решать сам и при этом слышать других.',
 'council:review':'Лекси · Откроем бюджет. Сверим обязательные расходы перед новыми планами.',
 'capital:hold':'Релекс · Не будем ставить сумму ради галочки. Деньги остаются у тебя.',
 'capital:ten':'Релекс · Записали цель 10 000 RC. Можно проверить резерв и выбрать способ накопления.',
 'capital:fifty':'Релекс · Записали цель 50 000 RC. Сначала убедись, что хватает на текущие расходы.',
 'tradition:none':'Артём · Хорошо. Будем встречаться, когда захочется, без обязательного графика.',
 'tradition:walk':'Артём · Отличная идея. Выбери свободный вечер и место для прогулки.',
 'tradition:trip':'Артём · Можно запланировать маршрут. Сверим время и цены перед выездом.',
 'transfer:hold':'Релекс · Оставим действующее управление. Никаких новых полномочий.',
 'transfer:team':'Релекс · Открой штаб и проверь, какие обязанности действительно переданы.',
 'transfer:successor':'Релекс · Начнём с обучения взрослого преемника. Должность и имущество не передаются автоматически.',
 'next:family':'Лекси · Если хочешь посвятить время близким, начни с простого — выдели время для них.',
 'next:education':'Лекси · Тогда посмотри доступные занятия. Важно, что действительно было изучено.',
 'next:successor':'Лекси · Проверь действующую команду и подготовку преемника. Собственность пока остаётся прежней.',
 'next:mentor':'Лекси · Передавай опыт постепенно, сохраняя свободу выбора взрослого ученика.',
 'next:independent':'Лекси · Хорошо. Своя жизнь и всё, чего ты достиг, остаются с тобой.',
 'next:career':'Лекси · Посмотри следующую доступную ступень карьеры и выбери, чему научиться.',
 'next:travel':'Лекси · Открой карту. Выбери новый маршрут, если позволяют деньги и время.',
 'next:reset':'Лекси · Начинаем новый этап, не теряя прежних достижений и обязательств.'
};
function genReply7115(h){
 if(!h?.id?.startsWith('gen.'))return null;
 const id=h.id.slice(4),c=h.choice,partner=h.presentationPartner;
 if(partner&&id==='talk'&&h.variant==='pair')return partner+' · '+(c==='talk'?'Спасибо, давай спокойно обсудим, чего хотим оба.':'Понимаю. У каждого из нас должно оставаться личное время.');
 if(partner&&id==='proposal')return partner+' · '+(c==='offer'?'Давай обсудим это вместе. Саму свадьбу решим отдельно.':'Хорошо, не будем торопиться.');
 if(partner&&id==='wedding'&&h.variant==='offer')return partner+' · '+({civil:'Мне нравится, что мы выбрали спокойный день для нас двоих.',celebrate:'Очень рада! Праздник уже учтён в расходах.',later:'Понимаю, давай отложим до подходящего момента.'}[c]||'Договорились.');
 if(id==='school'&&c==='plan'&&h.variant==='mentor')return 'Никита · Спасибо! Давай посмотрим программы и сравним, что мне подходит. Не хочу выбирать курс наугад.';
 if(id==='school'&&c==='plan'&&h.variant==='young')return 'Лекси · До школы ещё есть время. Пока можно обсудить интересы и будущие занятия.';
 if(id==='school'&&c==='plan'&&h.variant==='age')return 'Лекси · Хорошо, не будем отмечать школу начатой раньше времени.';
 if(id==='earn'&&c==='own'&&h.variant==='young')return 'Релекс · Объясни, откуда берутся деньги и как планировать карманный бюджет. Работать ребёнку не нужно.';
 return genReplies7115[id+':'+c]||null;
}
function responseLines(h){
 if(h?.id==='love.trust'&&h.variant==='calm7123')return String(h.result||'').split('\n').filter(Boolean);
 if(h?.presentationRegion==='mountain'&&['test.road','trip.start'].includes(h.id)){
  const name=({max:'Максим',artem:'Артём',friend:'Артём',solo:'Лекси',map:'Лекси'})[h.variant]||'Лекси';
  const reaction=h.choice==='solo'||h.choice==='stay'?'Хорошо. Ты уже в Красной Поляне, поэтому можешь остаться здесь и выбрать занятие самостоятельно.':h.id==='trip.start'?'Отлично, ты уже в Поляне. Сначала решим, с кем проведёшь время. Можно выбрать местную прогулку или другой район.':'Ты уже в Красной Поляне! Можешь прогуляться здесь или открыть карту, чтобы выбрать другой район.';
  return [name+' · '+reaction,h.id==='trip.start'&&h.choice==='map'?'Повторная поездка в Поляну не требуется. Выбирай местное занятие или другой маршрут.':h.result].filter(Boolean);
 }

 const familyReply7117={
  'extra14.canceltrip:cancel':'Артём · Конечно, давай отложим. Поездку можно запланировать заново, когда появится время.',
  'extra14.cancelcare:cancel':'Лекси · Хорошо, предупреди заранее. Совместное время ещё не состоялось, зато обещание больше не висит.',
  'extra14.school:enroll':'Лекси · Отлично! Учёбу можно начать бесплатно. Теперь проверим, как изменился образовательный прогресс.',
  'extra14.school:materials':'Лекси · Хорошо, материалы пригодятся. Проверь покупку в семейном бюджете.',
  'extra14.school:later':'Лекси · Понимаю. Пока не записываем начало обучения.',
  'extra14.books:buy':'Лекси · Отлично, теперь будет с чем заниматься. Книги учтены в расходах.',
  'extra14.books:later':'Лекси · Хорошо, покупать их прямо сейчас не обязательно.',
  'extra14.lesson:pay':'Релекс · Занятие оплачено. Посмотрим на образовательный прогресс.',
  'extra14.lesson:later':'Релекс · Можно отложить занятие. Никаких обязательств.',
  'extra14.project:review':'Релекс · Вот теперь у нас есть реальный пример для разбора. Не будем выдавать его за заработок ученика.',
  'extra14.care:review':'Лекси · Вы действительно нашли время друг для друга. Это уже отмечено в профиле.',
  'extra14.trip:review':'Артём · Хорошо, давай сохраним то, что действительно состоялось.'
 }[h?.id+':'+h?.choice];
 if(familyReply7117)return [familyReply7117,h.result].filter(Boolean);
 const gen=genReply7115(h);if(gen){const native=mentorLine7092(h.id,h.result);return [gen,...String(native||'').split('\n').filter(l=>l&&l!==gen)];}
 const price=priceReply7114(h);if(price){const native=mentorLine7092(h.id,h.result);return [price,...String(native||'').split('\n').filter(l=>l&&l!==price)];}
 if(h?.id==='test.dispute'){
  const line={artem:'Артём · Спасибо. Я убираю фотографии с детьми. Давайте найдём кадры, на которые у нас есть разрешение.',denis:'Денис · Вот счёт типографии. Давай посчитаем, сколько потеряем, если сейчас остановим печать.',listen:'Артём · Хорошо, поговорим отдельно. Денис тоже расскажет, что именно обещал типографии.'}[h.choice];
  if(line)return [line,h.result].filter(Boolean);
 }
 const scale=scaleReplies7110[h?.id+':'+h?.choice];if(scale)return [scale,mentorLine7092(h.id,h.result)].filter(Boolean);
 if(h?.id==='again.home'&&h.choice==='solo'&&h.variant==='friend')return ['Марина · Понимаю. Не буду настаивать, побудь один. Если захочешь, напиши позже.',h.result].filter(Boolean);
 if(h?.id==='again.ties'&&h.variant==='work'){
  const line={job:'Релекс · Хорошо, покажу доступные смены. Стаж всё равно проверим.',solo:'Релекс · Тогда осмотрись сам. Если нужна будет помощь, я на связи.'}[h.choice];
  if(line)return [line,mentorLine7092(h.id,h.result)].filter(Boolean);
 }
 const late=lateReplies7109[h?.id+':'+h?.choice];
 if(late)return [late,mentorLine7092(h.id,h.result)].filter(Boolean);
 const early=earlyReplies7108[h?.id+':'+h?.choice];
 if(early)return [early,h.result].filter(Boolean);
 const extra=h?.id?.startsWith('extra7.')&&personalReply7103[h.id.slice(7)];
 if(extra&&['yes','pass'].includes(h.choice))return [extra[0]+' · '+(h.choice==='yes'?extra[1]:personalDecline7103[h.id.slice(7)]||'Хорошо, не буду настаивать. Напишу в другой раз.'),h.result].filter(Boolean);
 if(h?.id==='sea.date'){
  const line={friend:'Марина · Вот, я даже этот столик успела зарисовать. Хочешь посмотреть?',date:'Марина · Да, давай. Мне с тобой спокойно.',leave:'Марина · Спасибо за вечер. Напиши, когда дойдёшь.'}[h.choice];
  if(line)return [line,h.result].filter(Boolean);
 }
 if(h?.id==='pier.invite'&&h.choice==='promise')return ['Артём · Отлично, жду точку до конца сегодняшнего дня.',h.result].filter(Boolean);
 if(h?.id==='sea.talk'){
  const p=h.variant==='artem'?'Артём':'Денис',line={listen:'Спасибо, что выслушал. Мне правда нужно было с кем-то поговорить.',support:'Спасибо. Я боялся даже набрать номер.',help:'Сейчас отправлю смету. Посмотри, пожалуйста, где я ошибся.',no:'Понимаю. Спасибо, что сказал честно.'}[h.choice];
  if(line)return [p+' · '+line,h.result].filter(Boolean);
 }
 const social=socialReply7099(h);if(social)return [social,...String(h.result||'').split('\n').filter(l=>l&&!l.startsWith('Выбрано · ')&&l!==social)];

 if(h?.id==='love.album'&&h.choice==='keep')return ['Лекси · Конечно, дневник личный. Оставь записи себе, если так удобнее.',h.result].filter(Boolean);
 if(h?.id==='love.meet'){
  const solo=h.variant==='solo',line=solo?(h.choice==='call'?'Артём · Рад, что позвонил. Как поездка прошла?':'Лекси · Хорошая идея, иногда полезно побыть наедине.'):{tea:'Марина · Спасибо за чай. Мне нравится, что мы наконец можем поговорить спокойно.',pier:'Марина · Обожаю, когда у воды ещё тихо. Садись ближе, я покажу свой рисунок.',call:'Марина · Привет! Как хорошо услышать твой голос.'}[h.choice];
  if(line)return [line,h.result].filter(Boolean);
 }
 if(h?.id==='trip.home'&&h.choice==='stay')return ['Релекс · Хорошо, отчёт о поездке закрываем здесь. Когда захочешь вернуться, выбери транспорт.',h.result].filter(Boolean);
 if(h?.id==='trip.start'){
  const name=({max:'Максим',friend:'Артём',map:'Лекси'})[h.variant]||'Лекси';
  const reaction=h.choice==='map'?(h.variant==='max'?'Отлично, давай сначала сравним цены. Я подожду, пока решишь.':h.variant==='friend'?'Давай посмотрим, как удобнее добраться. Пока ничего не оплачивай.':'Хорошо! Сравни автобус, такси и маршрут через центр. Ничего пока не списывается.'):'Понял'+(name==='Лекси'?'а':'')+'. Останемся рядом, горы никуда не денутся.';
  return [name+' · '+reaction,h.result].filter(Boolean);
 }
 if(h?.id==='trip.south'){
  const reaction=h.choice==='later'?'Лекси · Конечно, можно отложить. Ты ничем не обязан.':h.choice==='solo'?'Лекси · Хорошо, поезжай в своём темпе. Проверь расписание и запас денег.':'Лекси · Хорошая компания! Сверьте маршрут и стоимость транспорта перед отправлением.';
  return [reaction,h.result].filter(Boolean);
 }
 if(h?.id==='trip.ab'){
  const reaction=h.choice==='arrive'?'Релекс · Ты добрался. Осмотрись и не забудь про отдых.':h.choice==='skip'?'Релекс · Без проблем, границу сегодня не пересекаем.':null;
  if(reaction)return [reaction,h.result].filter(Boolean);
 }
 if(h?.id==='trip.depart'){
  const reply={here:'Релекс · Ты уже в Поляне. Не спеши: сначала реши, куда пойдём.',stop:'Релекс · Хорошо, остановимся в Сочи. Дальше можно поехать в другой день.',skip:'Релекс · Принято, горы сейчас пропускаем. Выбирай, что тебе удобнее.'}[h.choice];
  if(reply)return [reply,h.result].filter(Boolean);
 }
 const slot=slotReply7094(h);if(slot)return slot;const alarm=alarmReply7093(h);if(alarm)return [alarm];
 if(h?.id==='scale.site'&&h.variant==='funded')return ['Релекс · Операция проведена, теперь сверим запас денег. Это ещё не начало стройки.',h.result].filter(Boolean);
 if(h?.id==='price.promise'){
  const couple=h.variant==='couple';const choices=couple?{evening:'Марина · Спасибо. Главное, правда оставь нам этот вечер, я буду ждать.',later:'Марина · Лучше честно, чем в очередной раз ждать.'}:{later:'Артём · Конечно, просто черкни, когда будешь свободен.',own:'Артём · Без проблем. Разберись со своими делами, потом увидимся.'};
  const line=choices[h.choice];if(line)return [line,...(h.choice==='evening'?[h.result]:[])];
 }
 const lines=rawResponseLines(callPresentation7093(mentorScene7092(h))).map(line=>mentorLine7092(h?.id||'',line)); 
 if(lines.some(line=>/^[^·]{1,23} · (?![0-9])/m.test(line)&&/^(Лекси|Релекс|Марина|Артём|Денис|Анна|Виктор|Максим|Кристина|Давид) · /.test(line)))return lines;
 const variants7098={
  'dark.check:share':'Денис · Хорошо, я получил расчёт. Теперь мы оба видим цифры.',
  'again.ties:yes':'Денис · Дам Виктору твой контакт. О встрече договоришься сам.',
  'again.offer':'Виктор · Хорошо, давай подробнее разберём условия по этому отелю.',
  'again.home:friend':'Марина · Рада, что ты заглянешь. Скидываю тебе афишу.',
  'again.regions':'Артём · Вот расстояния и расходы. Можешь сравнить всё, не выезжая из дома.',
  'again.next':'Денис · Хорошо, оставлю тебе расчёты. Решение за тобой.',
  'scale.land':'Денис · Сначала проверь цену земли и подъезд. Покупать пока не нужно.',
  'scale.sales':'Денис · Посмотри реальные условия продажи в реестре. Никаких заявок без твоего согласия.',
  'scale.rivals':'Денис · Сравни не только тариф, но и то, что включено в стоимость.',
  'price.offer':'Денис · Понял. Прежде чем брать ещё один проект, сверим, хватает ли времени.',
  'price.betrayal':'Денис · Давай разделим личные отношения и расчёты по договору.',
  'price.community':'Артём · Можно сначала просто посмотреть, что происходит на месте.',
  'gen.wedding:later':'Лекси · Хорошо, ничего не обязаны решать прямо сейчас.',
  'gen.wedding:own':'Лекси · Хорошо, живи так, как удобно тебе.'
 };
 const text=variants7098[h?.id+':'+h?.choice]||variants7098[h?.id]||conversation7095[h?.id+':'+h?.choice]||conversation7095[h?.id];return text?[text,...lines]:lines;
}
function responseSpeaker7095(lines,fallback='lexi'){for(const line of lines||[]){const speaker=String(line).match(/^(Лекси|Релекс|Марина|Артём|Денис|Сергей|Давид|Анна|Максим|Кристина|Виктор) · /);if(speaker)return cast81[speaker[1]];}return fallback;}
function responseActions7095(h,lines){ 
 const id=h?.id||'',choice=h?.choice||'',result=(lines||[]).join(' ');
 if(h?.presentationRegion==='mountain'&&['test.road','trip.start'].includes(id))return ['walk','travel'];
 const genActions7115={
  'gen.house':{keep:[],address:[],plan:['housing']},
  'gen.firstyears':{care:['walk','care'],later:[],own:['care','walk']},
  'gen.budget':{separate:['budget'],shared:['budget'],supplies:['budget']},
  'gen.travel':{stay:[],local:['walk','care'],trip:['travel']},
  'gen.earn':{own:['budget'],project:['budget']},
  'gen.business':{career:['work','network'],teach:['hotelmarket'],pass:[]},
  'gen.project':{plan:['budget'],observe:['work','hotelmarket']},
  'gen.council':{respect:[],review:['budget']},
  'gen.capital':{hold:[],ten:['budget','bank'],fifty:['budget','bank']},
  'gen.tradition':{none:[],walk:['walk','care'],trip:['travel']},
  'gen.transfer':{hold:[],team:['network'],successor:['study','network']},
  'gen.next':{family:['care','walk'],education:['study'],successor:['study','network'],mentor:['study'],independent:[],career:['work','study'],travel:['travel'],reset:[]},
 };
 if(id==='gen.school'&&choice==='plan'&&['mentor','solo'].includes(h.variant))return ['study'];
 if(genActions7115[id]&&Object.hasOwn(genActions7115[id],choice))return genActions7115[id][choice];

 const scaleActions7110={"scale.company": {"self": ["network"], "delegate": ["network", "work"], "small": ["work"]}, "scale.network": {"market": ["network"], "hold": []}, "scale.project": {"guest": ["estimate", "site"], "small": ["estimate", "site"], "resort": ["estimate", "site"], "apart": ["estimate", "site"], "large": ["estimate", "site"]}, "scale.ost": {"invest": ["ostunits", "ostplan"], "run": ["ostbuild", "ostplan"], "visit": ["ostplan", "ostvisit"]}, "scale.finance": {"build": ["site"], "capital": ["bank", "budget"], "job": ["work", "gig"], "field": ["walk", "travel"]}, "scale.site": {"road": ["travel"], "wait": []}, "scale.sales": {"price": ["property"], "hold": []}, "scale.manage": {"staff": ["network", "work"], "self": ["network"]}, "scale.rivals": {"price": ["hotelmarket"], "service": ["hotelmarket"], "ads": ["hotelmarket"], "wait": []}, "scale.portfolio": {"risk": ["bank", "budget"], "stay": []}, "scale.group": {"ledger": ["budget"], "next": ["network"]}, "scale.price": {"work": ["work", "gig"], "off": ["care", "walk"], "debt": ["budget", "bank"]}};
 if(scaleActions7110[id]&&Object.hasOwn(scaleActions7110[id],choice))return scaleActions7110[id][choice];
 const lateActions7109={"again.want": {"restore": ["budget", "network"], "career": ["work"], "new": ["property", "budget"], "manage": ["network"], "units": ["property"], "invest": ["bank", "budget"], "solo": ["walk", "care"]}, "again.terms": {"practice": ["gig", "work"], "pass": ["walk", "travel"]}, "again.improve": {"practice": ["work"], "solo": ["work"], "hotel": ["network"], "cost": ["budget"], "local": ["travel"], "view": ["walk"]}, "again.home": {"friend": ["messages"]}, "again.regions": {"compare": ["travel"], "land": ["site"]}, "again.meeting": {"revise": ["budget", "network"], "work": ["work"], "open": ["network"], "run": ["network"]}, "again.report": {"flow": ["budget"], "people": ["work"]}, "again.next": {"network": ["network"], "build": ["site"], "invest": ["bank", "budget"], "later": []}, "again.end": {"grow": ["network"], "hold": ["budget"], "life": ["care", "walk"]}, "scale.route": {"dev": ["site"], "chain": ["network"], "invest": ["bank"], "chief": ["work"], "family": ["messages"], "travel": ["travel"], "reset": ["gig"]}, "scale.end": {"dev": ["site"], "chain": ["network"], "invest": ["bank"], "chief": ["work"], "family": ["messages"], "travel": ["travel"], "reset": ["gig"]}};
 if(lateActions7109[id]&&Object.hasOwn(lateActions7109[id],choice))return lateActions7109[id][choice];
 const priceActions7114={
  'price.overload':{review:['budget'],life:['care','walk']},
  'price.health':{rest:['care','walk'],work:['work','gig'],travel:['travel','walk']},
  'price.delegate':{team:['network'],self:['work'],pause:['care']},
  'price.offer':{study:['budget','network'],pass:[]},
  'price.conflict':{work:['messages'],boundary:['care'],release:['messages']},
  'price.home':{keep:[],improve:['housing'],save:['budget','bank']},
  'price.rest':{off:['walk','care'],trip:['travel'],work:['work','gig']},
  'price.truth':{honest:['messages'],space:[]},
  'price.community':{inspect:['walk','travel'],pass:[]},
  'price.priority':{balance:['care','walk'],family:['messages'],delegate:['network'],career:['work','study'],travel:['travel'],reset:['care']},
 };
 if(id==='price.delegate'&&h.variant==='business'&&choice==='self')return ['network'];
 if(priceActions7114[id]&&Object.hasOwn(priceActions7114[id],choice))return priceActions7114[id][choice];
 if(id==='again.ties'&&h.variant==='work')return choice==='job'?['work','gig']:['walk','travel'];
 if(id==='friends.road'&&choice==='route')return ['messages','travel'];
 if(id==='money.start')return choice==='own'?['budget']:choice==='gig'?['gig']:choice==='job'?['work']:[];
 if(id==='money.receipt')return ({save:['budget'],stay:['housing'],rest:['care'],study:['study'],hold:[]})[choice]||[];
 if(id==='sea.off')return choice==='rest'?['care']:choice==='walk'?['walk']:choice==='friends'?['walk','messages']:choice==='work'?['work']:[];
 if(id==='sea.balance')return choice==='job'?['work']:choice==='rest'?['care']:choice==='friend'||choice==='love'?['messages']:choice==='cash'?['gig']:[];
 if(id==='sea.future'&&['go','call'].includes(choice))return ['messages'];
 if(id==='trip.start'&&choice==='map'||id==='trip.car'||id==='trip.budget'||id==='trip.home'&&choice==='stay')return ['travel'];
 if(id==='trip.depart'&&choice==='here')return ['walk','housing'];
 if(id==='trip.depart'&&choice==='stop'||id==='trip.south'&&choice!=='later')return ['travel'];
 if(id==='test.result')return ['messages'];
 if(id==='test.road')return ['travel'];
 if(id==='love.meet'&&h.variant==='solo'&&choice==='pier')return ['walk'];
 if(id==='love.shift')return ['work','split'].includes(choice)?['work']:choice==='rest'?['care','walk']:choice==='move'?['messages']:[];
 if(id==='love.escape')return choice==='walk'?['walk']:choice==='mountain'?['mountain','travel']:choice==='spa'?['leisure']:choice==='skip'&&h.variant==='one'?['care']:[];
 if(id==='love.house'&&choice==='apart')return ['housing'];
 if(id==='love.budget')return ['budget'];
 if(id==='self.home')return choice==='units'?['property']:choice==='later'?[]:['housing'];
 if(id==='self.search')return choice==='register'?['property']:['housing'];
 if(id==='gen.house'&&choice!=='keep')return ['housing'];
 if(id==='self.repair')return choice==='quote'?['housing']:[];
 if(id==='self.auto')return choice==='bus'?['travel']:['garage'];
 if(id==='self.expense')return choice==='night'?['housing']:choice==='service'?['budget']:[];
 if(id==='self.bank')return ['deposit','pay'].includes(choice)?['bank']:['budget'];
 if(id==='self.credit')return choice==='bank'?['bank']:[];
 if(id==='self.plan')return ({home:['housing','property'],auto:['garage'],business:['property','gig'],save:['budget','bank'],divide:['budget']})[choice]||[];
 if(id==='self.reserve'&&choice==='recover')return ['work','gig'];
 if(id==='self.audit'||id==='self.reserve'||id==='self.priority'||id==='self.bills'&&choice!=='private'||id==='again.morning'||id==='heritage.audit'||id==='again.report'||id==='gen.earn')return ['budget'];
 if(id==='scale.portfolio')return ['bank','budget'];
 if(id==='self.career')return /учиться|курс/i.test(h.label||'')?['study']:['work'];
 if(id==='big.open'||id==='dark.plan'||id==='dark.decision'||id==='scale.price'&&/заказ|работ/i.test(h.label||''))return ['work','gig'];
 if(id==='dark.offer')return ['gig'];
 if(id==='again.terms'&&choice==='practice')return ['gig','work'];
 if(id==='price.health'&&choice==='work')return ['work','gig'];
 if(id==='price.overload'||id==='dark.home'||id==='price.health'||id==='price.rest'||id==='price.promise'&&choice==='evening')return ['care','walk'];
 if(id==='dark.friend'&&/жду на прогулке/i.test(result))return ['walk'];
 if(id==='scale.route'&&choice==='dev'||id==='scale.end'&&choice==='dev'||id==='scale.land'||id==='scale.project'||id==='scale.finance'&&choice==='build')return ['site'];
 if(id==='scale.ost'&&choice==='invest')return ['property','site'];
 if(id==='scale.network'||id==='again.next'&&choice==='network')return ['network'];
 if(id==='again.next'&&choice==='build')return ['site'];
 if(id==='gen.firstyears'&&choice==='care')return ['care','walk'];
 if(id==='price.community'&&choice==='inspect')return ['walk','travel'];
 if(id==='again.regions'||id==='scale.route'||id==='scale.end'&&/путешеств/i.test(h.label||''))return ['travel'];
 if(id==='scale.finance'&&choice==='field')return ['walk','travel'];
 if(id==='scale.sales')return ['property'];
 return [];
}

// A new day is a receipt, not a trip or a purchase. Indoor pictures and
// remote mentor messages remain valid in every region and do not invent clothes.
const neutralMornings7089=Object.freeze([
 {asset:'morning7089-window.webp',clip:'morning7089-window',caption:'Новое утро · в комнате',who:null,place:1,starterOnly:false,line:'Новый день. Сначала реши, чем хочешь заняться.'},
 {asset:'morning7089-desk.webp',clip:'morning7089-desk',caption:'Утро · план на день',who:null,place:1,starterOnly:false,line:'Сегодня можно составить новый план.'},
 {asset:'morning7089-door.webp',clip:'morning7089-door',caption:'Утро · жильё',who:null,place:1,starterOnly:false,line:'Новый день начинается с твоего решения.'},
 {asset:'p70-mentors7040.webp',clip:'motion7066-mentors',caption:'Видеосообщение · наставники',who:'relex',place:1,starterOnly:false,line:'Релекс · Доброе утро! Выбирай, чем займёшься сегодня.'}
]);
const starterMornings7089=Object.freeze([
 ...neutralMornings7089,
 {asset:'care7074-home.webp',clip:'care7074-home',caption:'Утро · у себя в комнате',who:null,place:1,starterOnly:true,line:'Новый день. Можно не спешить с решениями.'},
 {asset:'day7071-lexi.webp',clip:'day7071-lexi',caption:'Утро · звонок Лекси',who:'lexi',place:1,starterOnly:true,line:'Лекси · Доброе утро! Какие планы на сегодня?'},
 {asset:'day7071-relex.webp',clip:'day7071-relex',caption:'Утро · звонок Релекса',who:'relex',place:1,starterOnly:true,line:'Релекс · Как настроение? Сегодня всё в твоих руках.'},
 {asset:'care7074-sleep.webp',clip:'care7074-sleep',caption:'Утро · новый день',who:null,place:1,starterOnly:true,line:'Сутки закончились. Теперь можешь продолжить.'}
]);
function morningFor(s,phase='receipt'){
 const eq=s.life349?.wardrobe7090?.equipped;const starter=(s.life349?.outfit||'basic')==='basic'&&(!eq||eq.top==='top-starter'&&eq.legs==='legs-starter'&&eq.shoes==='shoe-starter'&&['watch','glasses','head','chain','bracelet'].every(k=>!eq[k]));
 // Existing saves keep their outfit and region; no region-specific café fallback.
 const pool=starter?starterMornings7089:neutralMornings7089;
 const day=Math.max(2,Number(s.day)||2),at=(day-2+(phase==='plan'?3:0))%pool.length;
 return {...pool[at]};
}
function morningCareFor(stats,care){
 const actions=['food','rest'].filter(kind=>(care||[]).some(a=>a.kind===kind&&!a.reason));
 const line=actions.includes('food')&&Number(stats?.food)<=35?'Сытость '+stats.food+'/100. Перекусить?':'';
 return {actions,line};
}
const api=Object.freeze({sceneFor,context7120,themes,exact,responseLines,moneyPathDialogue,morningFor,morningCareFor,mentorScene7092,mentorLine7092,mentorQuest7092,caller7093,alarmReply7093,callPresentation7093,slotReply7094,slotActions7094,responseSpeaker7095,responseActions7095});g.RWStoryScene7066=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
