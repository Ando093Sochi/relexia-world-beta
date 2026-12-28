// RELEXIA 68. Presentation layer for the existing resort. No wallet, clock or campaign state.
const Inside68=(()=>{
'use strict'
const el=(tag,cls='',text)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
const btn=(t,fn,c)=>{let b=el('button',c,t);b.type='button';b.onclick=fn;return b}
const all=(e,sel)=>Array.from(e.querySelectorAll(sel))
const paths={
 back:'M15 5l-7 7 7 7',charge:'M13 2L4 14h7l-1 8 10-13h-8z',
 home:'M3 10l9-7 9 7v11h-7v-7h-4v7H3z',
 messages:'M5 4h14q3 0 3 3v8q0 3-3 3H9l-6 4v-5q-1-1-1-3V7q0-3 3-3M7 9h10M7 13h6',
 bank:'M2 9l10-6 10 6H2M5 12v6m5-6v6m4-6v6m5-6v6M2 21h20',
 stay:'M3 21V4h12v17M15 9h5v12M1 21h22M7 8h4m-4 4h4M7 21v-5h4v5',
 ride:'M4 11l2-6h12l2 6M3 11h18v8H3zM6 15h2m8 0h2M5 19v2m14-2v2M10 3h4',
 delivery:'M5 7h14l2 14H3zM9 10V6a3 3 0 0 1 6 0v4',
 map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
 property:'M9 12a5 5 0 1 1 4 3L6 22H2v-4zM16 7h.1',
 work:'M3 7h18v13H3zM8 7V4h8v3M3 11q9 5 18 0m-9 2v3',
 business:'M3 3v18h18M7 16v-3m5 3V9m5 7V6M6 9l5-5 4 1 5-3',
 news:'M3 5h15v14q0 2 2 2H5q-2 0-2-2zM18 9h4v10q0 2-2 2M7 9h7M7 13h7m-7 4h4',
 wallet:'M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12q0 2 2 2h15V8M21 12h-6v4h6z',
 personal:'M12 21C-9 8 7-1 12 7c5-8 21 1 0 14z',
 contacts:'M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21a8 7 0 0 1 16 0M20 5v6m-3-3h6',
 story:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10h6m-3-3v6',
 settings:'M3 6h7m4 0h7M3 12h2m4 0h12M3 18h12m4 0h2M10 4h4v4h-4zM5 10h4v4H5zM15 16h4v4h-4z',
 phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M10 5h4m-3 14h2',
 day:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'
}
function icon(k){let t=el('i','u-icon');t.setAttribute('aria-hidden','true');t.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[k]||paths.story)+'"/></svg>';return t}
const crops={hotel:['global',0,0,2,2],pool:['global',100,100,2,2],hall:['global',100,0,2,2],lot:['dev-land',0,0,3,3],spa:['paraiso',100,100,3,2],build:['dev-growth',50,50,3,1]}
function art(k){
 let a=el('span','u-art'),im=el('span','u-img')
 a.setAttribute('aria-hidden','true')
 if(Number.isInteger(k)){
  let cell=k%16
  im.classList.add(k<16?'u-life':'u-activity')
  im.style.backgroundPosition=cell%4*100/3+'% '+Math.floor(cell/4)*100/3+'%'
  if([12,15,20,22,29,30].includes(k))im.classList.add('u-portrait')
 }else if(crops[k]){
  let [file,x,y,w,h]=crops[k]
  im.classList.add('u-'+file);im.style.backgroundPosition=x+'% '+y+'%';im.style.backgroundSize=(100*w)+'% '+(100*h)+'%'
 }else im.classList.add('u-full','u-'+k)
 if(k==='device'){im.append(icon('phone'));im.classList.add('u-device')}
 a.append(im);return a
}
const rules=[
 [/разовы|поручен|наставник|делов/i,15],[/рецепц|администратор/i,20],[/техник|мастер|ремонт/i,27],[/продажам|риелтор/i,24],[/управляющ/i,26],[/хозслуж|служба порядка/i,30],
 [/марин[ауыойе]|девушк/i,12],[/личная жизнь|роман|отношени|семь[яию]|вместе|свидан/i,22],[/артём|денис|друз|друж|общени/i,15],
 [/банк|кредит|ипотек|вклад|долг/i,25],[/обуч|навык|уч[её]б|курс|техни[кч]|опыт/i,21],[/предприяти|кафе|клиент|свой бизнес|своё дело/i,28],
 [/водител|внедорож|горы|полян/i,19],[/такси|трансфер|машин|транспорт|гараж|автомобил|путешеств|поездк|маршрут/i,17],
 [/арендовать гостиниц|управление гостиниц|отель|отели|отеля|гостиниц|сеть|портфель/i,'hotel'],[/выбрать номер|брони|засел|комнат/i,'bed'],
 [/снять|отдох|высп|расслаб|ночев|жильё|квартир|остаться дома/i,6],[/собствен|продаж|недвиж|апартамент|(?:^| )ключ|купить жиль/i,24],
 [/бассейн|купани/i,'pool'],[/спа|spa/i,'spa'],[/горнич|убор|прачеч|бельё/i,30],[/повар|блюд|кухн/i,29],
 [/ужин|официант|ресторан|кафе/i,13],[/завтрак|обед|еда|перекус|питани|распоряд/i,23],
 [/заработ|смен|админист|сотрудник|карьер|работ|професс|стажёр/i,20],[/бухгалтер|капитал|цен[ау]|выписк|расч[её]т|деньг|убыт|отч[её]т|финанс|кошел|тариф|доход|оценк|резерв|план/i,26],
 [/трениров|спорт|разминк/i,31],[/гардероб|одежд|образ/i,16],[/земл|участ|площадк/i,'lot'],[/стро|ремонт|девелоп|проект/i,27],
 [/море|моря|прогул|пешком|пройт|вечер|погуля|берег|причал|вод[ыа]/i,14],[/продолж|город|начало|адлер|жизн|истори|сюжет|день|регион/i,'coast']]
function match(t,alt){return rules.find(([r])=>r.test(t))?.[1]??alt}
function taskThumb7119(label,region,caller){
 if(/отели · |номер и услуги|гостиницы района/i.test(label))return region==='mountain'?'game-tours/imperial-front.webp':null;
 if(/карта и транспорт|направлени|маршрут/i.test(label))return 'story81-route.webp';
 if(/вакансии и смены/.test(label.toLowerCase()))return 'story81-desk-relex.webp';
 if(label==='Чужие проблемы')return ['denis','artem'].includes(caller)?'call7093-'+caller+'-detail.webp':'mobile7120.webp';
 if(label==='Спор друзей')return 'dispute7111.webp';
 if(label==='Старые обиды')return 'mobile7120.webp';
 if(/горная тропа|горный маршрут/i.test(label))return 'route7095-mountain.webp';
 if(/^Завершить день/.test(label))return region==='mountain'?'evening7118-mountain.webp':'care7074-home.webp';
 return null;
}
function storyToolCard7119(b,s){
 const label=b.textContent,region=s.life349?.region||'adler';
 const caller=String(s.foundation?.done?.['test.alarm']?.variant||'').split('.')[0];
 const explicit=taskThumb7119(label,region,caller),fallback=null;
 if(!explicit&&fallback===null)return b; // Do not illustrate unknown scenes with a random coast.
 card(b,explicit?'coast':fallback,label,'','line');
 if(explicit){const im=b.querySelector('.u-img');if(im){im.style.backgroundImage='url("art/'+explicit+'")';im.style.backgroundPosition='center';im.style.backgroundSize='cover';}}
 return b;
}
function card(b,pic,title,sub='',type='tile'){
 if(b.classList.contains('u-card'))return b
 const orig=b.textContent.trim()
 if(orig&&!b.hasAttribute('aria-label'))b.setAttribute('aria-label',orig)
 b.classList.add('u-card','u-'+type)
 const cap=el('span','u-cap'),h=el('strong','',title||orig)
 cap.append(h);if(sub)cap.append(el('small','',sub))
 b.replaceChildren(art(pic),cap)
 return b
}
function task(b,t,sub,kind){card(b,kind==='friend'?22:kind==='story'?'coast':14,t,sub,kind==='story'?'wide':'tile')}
function groups(rows,buttons,cls='u-grid'){
 if(!buttons.length)return
 let g=el('div',cls)
 buttons[0].before(g);g.append(...buttons)
 return g
}
function fold(rows,list,label='Подробнее'){
 if(!list.length)return
 let d=el('details','u-more');d.append(el('summary','',label));list[0].before(d);d.append(...list)
 return d
}
// Character sheets are presentation data. Never use a portrait to infer a contact,
// relationship, account, job or unlocked action.
const cast={
 marina:{sex:1,face:2,age:27,style:3,hair:1,freckles:1,eyes:2,iris:2,brows:1,lips:2,weight:62,height:169,muscle:12,extra:2,outfit:1,dress:1,topColor:'#df5049'},
 artem:{age:24,style:1,hair:1,face:2,eyes:1,iris:1,glasses:1,brows:1,nose:2,freckles:1,weight:64,height:185,muscle:20,outfit:0,topColor:'#d46825',pantsColor:'#3c4d48',shoe:1,camera:true},
 denis:{age:24,style:4,hair:3,face:2,skin:2,eyes:2,iris:4,beard:1,brows:2,weight:71,height:181,muscle:17,outfit:0,topColor:'#2b5259'},
 anna:{sex:1,age:25,style:5,hair:3,face:1,freckles:1,skin:0,iris:5,eyes:0,brows:1,glasses:2,weight:80,height:164,muscle:23,extra:2,outfit:0,topColor:'#8a4cba',pantsColor:'#233858'},
 max:{age:34,style:4,face:1,hair:2,skin:1,eyes:1,iris:3,brows:2,nose:2,weight:109,height:185,muscle:73,moustache:2,cap:1,outfit:0,topColor:'#31776b',pantsColor:'#444c62'},
 kristina:{sex:1,age:30,style:2,hair:5,skin:2,face:2,eyes:2,iris:0,lips:2,extra:2,weight:66,height:182,muscle:50,outfit:3,topColor:'#a12757',pantsColor:'#5e2044'},
 sergey:{age:59,hair:4,eyes:1,brows:1,skin:1,face:0,nose:1,iris:1,beard:0,glasses:1,weight:108,height:178,muscle:15,watch:1,outfit:3},
 david:{age:42,style:1,face:2,hair:3,skin:3,eyes:1,iris:0,nose:2,beard:2,moustache:1,weight:85,height:179,muscle:75,outfit:2,topColor:'#953b25'}
}
function person(id){return {...defaults,who:id,beard:0,...cast[id]}}
function companion(s){
 const x=s.foundation
 if(!x)return null
 const rel=x.live65,alt=rel?.alt660,family=x.family642,d=x.done||{}
 let id=null
 if(alt?.status==='couple')id=alt.who
 else if(alt?.status==='dating')return null
 else if(family){
  if(!['partner','married'].includes(family.status))return null
  id=family.partnerId||'marina'
 }else if(['couple','home'].includes(d['love.future']?.choice||d['love.status']?.choice))id='marina'
 if(!id||!Object.hasOwn(cast,id)||!Meetings681.met(s,id))return null
 if(id==='marina'&&(rel?.separated||rel?.noContact||x.flags?.['marina.space']||['space','solo','split','friend'].includes(d['again.home']?.choice)))return null
 if(id!=='marina'&&alt&&alt.status!=='couple')return null
 return id
}
function npcMood(s,id){
 const x=s.foundation,r=x?.npc?.[id],l=x?.live65
 const mood=l?.people?.[id]?.mood||0
 const conflict=id==='marina'?l?.tension:l?.alt660?.who===id&&l.alt660.tension
 if(r?.resentment>=3||mood<=-4)return 'angry'
 if(conflict||mood<0||r?.resentment>0)return 'sad'
 return mood>=4||r?.closeness>4?'joy':r?.trust<0?'neutral':'smile'
}
function playerLook(s){
 let prefs=null
 try{prefs=JSON.parse(localStorage.getItem('rw50-look')||localStorage.getItem('rw43-look'))}catch{}
 if(!Array.isArray(prefs?.look))prefs={look:[0,0],build:0}
 return actor(prefs,RW39.life349State(s))
}
function portrait(s,id,label){
 const shot=Resort70.portrait(id,['angry','sad'].includes(npcMood(s,id)))
 if(shot){
  shot.classList.add('r-portrait')
  shot.setAttribute('aria-label',label||RW39.foundationView(s).profiles[id].name)
  return shot
 }
 const badge=stage()
 badge.classList.add('r-portrait')
 badge.dataset.person=id
 badge.querySelector('canvas').setAttribute('aria-label',label||RW39.foundationView(s).profiles[id].name)
 Studio68.show(badge,person(id),pal,true,{mode:'portrait',emotion:npcMood(s,id)})
 return badge
}
let contactFocus='',answer=null
function contactArt(root,s){
 const v=RW39.foundationView(s)
 const lookup=name=>Object.keys(cast).find(id=>v.profiles[id]?.name===name&&Meetings681.met(s,id))
 for(const d of all(root,'.known681')){
  const summary=d.querySelector('summary'),id=lookup(summary.textContent.split(' · ')[0])
  if(!id)continue
  summary.prepend(portrait(s,id,v.profiles[id].name))
  if(contactFocus===id){d.open=true;d.parentNode.querySelector(':scope>summary').after(d)}
 }
 for(const d of all(root,'.social65')){
  const header=d.querySelector('summary')
  for(const p of all(d,':scope>p+p'))if(p.previousElementSibling.textContent.endsWith(p.textContent))p.remove()
  if(header.textContent==='Личная жизнь · Анна и Кристина')header.textContent='Наши планы'
 }
 for(const name of all(root,'article strong, .social65>strong')){
  const id=lookup(name.textContent.split(' · ')[0])
  if(id)name.prepend(portrait(s,id,v.profiles[id].name))
 }
 if(contactFocus){
  const pair=companion(s)
  if(pair&&pair===contactFocus){
   const social=all(root,'.social65').find(d=>d.querySelector('summary').textContent===(pair==='marina'?'Марина · наши планы':'Наши планы'))
   if(social){social.open=true;root.prepend(social)}
   root.scrollTop=0
  }
  contactFocus=''
 }
}
function storyFrame(s,id,label){
 const life=RW39.life349State(s)
 const box=stage()
 box.classList.add('u-scene','r-story')
 if(id)box.dataset.person=id
 box.setAttribute('role','img')
 box.setAttribute('aria-label',label||'Моя история')
 Studio68.show(box,playerLook(s),pal,false,{mode:'story',mountain:['mountain','armenia'].includes(life.region),emotion:feelings(s)[0],
  partner:id?person(id):null,partnerEmotion:id&&npcMood(s,id),speaking:!!id})
 return box
}
function speaker(e,s,v){
 // Only the person in the current dialogue can make a first on-screen appearance.
 const allowed=e.people.filter(id=>Object.hasOwn(cast,id))
 for(const l of e.lines){
  const who=allowed.find(id=>l.startsWith(v.profiles[id].name+' · '))
  if(who)return who
 }
 return allowed.find(id=>Meetings681.met(s,id)&&e.lines.some(l=>l.includes(v.profiles[id].name)))||
  (allowed.length===1&&Meetings681.met(s,allowed[0])?allowed[0]:null)
}
function response(rows,s){
 const recent=answer;answer=null
 if(rows.querySelector('[data-foundation]')||!recent||s.foundation?.done?.[recent.id]?.choice!==recent.choice)return
 // The dedicated plan and reply screens own this receipt; never prepend an obsolete raw native hint elsewhere.
 if(/^(test|trip|love)\./.test(recent.id))return;
 const id=recent.person
 if(!id||!Meetings681.met(s,id))return
 const item=el('div','r-feedback')
 const actual=s.foundation.history.findLast(h=>h.id===recent.id)
 const delta=recent.delta||actual?.result
 if(!delta||all(rows,':scope>p').some(p=>p.textContent===delta))return
 item.append(portrait(s,id),el('span','',delta))
 item.setAttribute('role','status')
 rows.prepend(item)
}


function illustrate(b,label,i){
 const kind=[[/встреч|свидан|вместе|друж|люб|приду|улыб/i,'personal'],[/прогул|идём|поед|уед|поезд|дорог/i,'map'],
  [/плат|руб|счёт|денег|RC/i,'wallet'],[/телефон|позвон|пишу/i,'phone'],[/завтра|сегодня|потом|позже|день/i,'day'],[/дом|останусь/i,'home']]
   .find(([rx])=>rx.test(label))?.[1]||['messages','story','day','map'][i%4]
 const band=b.querySelector('.u-art')
 band.replaceChildren(icon(kind))
 band.className='r-answer'
 band.style.setProperty('--tone',['#d2f3ed','#ffecbc','#ffded9','#e1e6ff'][i%4])
}
function scenic(rows,title,s){
 const lines=all(rows,':scope > .premium67dialogue')
 for(const box of lines){
  let ps=all(box,'p'),statement=ps.findLast(x=>x.textContent.includes('?'))||ps.find(x=>x.textContent.includes(' · '))||ps[0]
  if(!statement)continue
  const originalDetails=all(box,':scope>details')
  const shown=statement.textContent.split(/ · (.*)/s)
  const details=all(box,'p').filter(n=>n!==statement)
  box.replaceChildren()
  if(shown.length>1&&shown[0].length<38)box.append(el('strong','u-speaker',shown[0]),el('p','',shown[1]))
  else box.append(statement)
  if(details.length){box.append(...details);fold(box,details,'Разговор')}
  box.append(...originalDetails)
  let prev=box.previousElementSibling
  if(!prev?.matches('img,[role=img]')){prev=art(match(box.dataset.scene68+' '+statement.textContent,'coast'));box.before(prev)}
  prev.classList.add('u-scene')
  if(box.speaker68||box.dataset.scene68==='life.arrival'){
   const pic=storyFrame(s,box.speaker68,box.dataset.scene68==='life.arrival'?'На набережной':shown[0])
   if(!prev.matches('[aria-label^="Панорама комплекса"],[aria-label^="Грейс Рица"]'))prev.replaceWith(pic)
   else box.before(pic)
  }
 }
 const cues=all(rows,':scope>[data-story-scene]')
 if(cues.length){
  const office=el('section','q69'),copy=cues.map(n=>n.textContent)
  const place=/отел|гостиниц/i.test(title)?2:11
  const body=cinema(office,s,{place,tag:'Разговор',lines:copy.map(t=>t.replace(/^([^:]{1,20}): «(.*)»$/,'$1 · $2'))})
  cues[0].before(office.firstChild)
  for(const n of cues)n.remove()
 }
 const altPlots=rows.querySelector('[data-personal-story],[data-daily-encounter],[data-adventure-episode],[data-story-scene]')
 if(altPlots&&!lines.length&&!altPlots.dataset.storyScene){
  const who=title==='Личная история'?'marina':title.includes('Артём')?'artem':null
  const hero=who?storyFrame(s,who,title):art(title.includes('События')?22:'coast')
  hero.classList.add('u-scene');altPlots.before(hero)
 }
 let decisions=all(rows,':scope > button[data-answer]')
 if(!decisions.length&&altPlots)decisions=all(rows,':scope > button').filter(b=>!/^К делам|^Назад|^Отмена/.test(b.textContent))
 const seen=new Set()
 for(let [i,b]of decisions.entries()){
  let img=match(b.textContent,[14,28,6,15,26,9,24][i%7])
  if(seen.has(img))img=[14,13,20,24,6,28,22,9,'coast'].find(k=>!seen.has(k))??img
  seen.add(img)
  const plain=b.textContent
  card(b,img,b.textContent.replace(/^Хочу /,'').replace(/^./,m=>m.toUpperCase()),b.dataset.delta68)
  if(rows.querySelector('.r-story'))illustrate(b,plain,i)
 }
 // Preserve option adjacency and prerequisites, including more than one conversation on a page.
 for(const item of decisions){
  if(item.parentNode!==rows)continue
  let list=[item],n=item.nextElementSibling
  while(n&&decisions.includes(n)){list.push(n);n=n.nextElementSibling}
  groups(rows,list,list.length===1?'u-stack':'u-grid')
 }
 if(lines.length){
  let extra=all(rows,':scope > button').filter(b=>!b.dataset.answer&&!/^(К делам|Сообщения|Завершить день|Прогулка|Подтвердить|К встрече)/.test(b.textContent))
  if(extra.length>4)fold(rows,extra.slice(3),'Ещё действия')
 }
}
function effects(rows,M,s,e){
 const v=M.foundationView(s)
 for(let b of all(rows,'button[data-answer]').slice(-e.options.length)){
  const box=all(rows,'[data-scene68]').find(n=>n.dataset.scene68===e.id)
  if(box){
   const id=box.speaker68=speaker(e,s,v)
   b.addEventListener('click',()=>{answer={id:e.id,choice:b.dataset.answer,person:b.dataset.replySpeaker68||id,delta:b.dataset.delta68}},true)
  }
  // Simulate exactly one choice against a detached copy, without dispatch or save writes.
  try{
   const next=M.step(structuredClone(s),{t:'story449',kind:'choose636',day:s.day,id:e.id,variant:e.variant,choice:b.dataset.answer,...(['gen.travel','heritage.travel'].includes(e.id)?{strict65:true}:{})})
   const after=M.foundationView(next),parts=[],plus=q=>(q>0?'+':'')+q.toLocaleString('ru-RU')
   const receipt=after.history.findLast(h=>h.id===e.id&&h.choice===b.dataset.answer),story=window.RWStoryScene7066;
   if(receipt&&story?.responseSpeaker7095&&story?.responseLines){const actor=story.responseSpeaker7095(story.responseLines(receipt),box?.speaker68);if(actor)b.dataset.replySpeaker68=actor;}
   if(next.cash!==s.cash)parts.push(plus(next.cash-s.cash)+' RC')
   for(const [id,p]of Object.entries(after.promises))if(p.status==='open'&&!v.promises[id])parts.push('Обещание до дня '+p.due)
   for(const [who,r]of Object.entries(after.npc))for(const [k,t]of Object.entries({trust:'доверие',sympathy:'симпатия',romance:'романтика',respect:'уважение',resentment:'обида',closeness:'близость'})){
    const q=r[k]-(v.npc[who]?.[k]??0)
    if(q&&(Meetings681.met(s,who)||e.lines.some(l=>l.includes(v.profiles[who].name))))parts.push(v.profiles[who].name+' · '+t+' '+plus(q))
   }
   if(parts.length)b.dataset.delta68=parts.filter(t=>/RC|Обещание/.test(t)&&!(t.includes('RC')&&b.textContent.includes('RC'))).join(' · ')
  }catch(error){b.dataset.delta68=error.message}
 }
}
// All panels use live state. Nothing here awards money or advances the journal.
function cinema(rows,s,{place=0,who,tag,lines=[],emotion='smile',label,photo}){
 const frame=el('section','q69'),box=stage(),body=el('div','q69-body')
 rows.append(frame);frame.append(box,body);Object.assign(frame.dataset,{place,who:who||''})
 const local=['adler','central','resort','mountain','armenia','gagra','gudauta','sukhum','machara','tuapse'].indexOf(who)
 const partner=local>=0?{...defaults,local,who,outfit:0,sex:+[0,2,4,6,8].includes(local),dress:+[0,2,4,6,8].includes(local),weight:69,topColor:place===3?'#ae2342':'#16777e'}:cast[who]?person(who):null
 if(photo){box.replaceChildren(photo);box.classList.add('q69-photo')}
 else if(!window.ResortArt70)Studio68.show(box,playerLook(s),pal,false,{mode:'cinema',place,partner,emotion,partnerEmotion:emotion==='sad'||emotion==='joy'?emotion:partner&&cast[who]?npcMood(s,who):emotion})
 const where=RW39.life349Regions[RW39.life349State(s).region].name
 box.append(el('span','q69-loc',where+'  ·  День '+s.day),el('span','q69-cash',s.cash.toLocaleString('ru-RU')+' RC'))
 const bubble=el('div','q69-bubble'),name=el('strong','q69-name'),text=el('div','q69-text')
 if(label)bubble.append(label)
 bubble.append(name,text);body.append(bubble)
 // Keep complete context available, without fake looping “Дальше” screens.
 const named=new Set(['Лекси','Релекс','Артём','Денис','Марина','Сергей','Максим','Анна','Виктор','Давид','Кристина','Никита','София','Прораб','Лидия',...Object.values(RW39.foundationView(s).profiles||{}).map(p=>p.name)]);
 // A middot in a financial report is punctuation, not a character's name.
 const speech=[...new Set(lines.filter(Boolean))].map(l=>{const pair=l.match(/^([^·]{1,23}) · (.+)$/s);const known=pair&&named.has(pair[1].trim());return {speaker:known?pair[1].trim():'',line:(known?pair[2]:l).trim()}});
 const firstSpeaker=speech.find(q=>q.speaker)?.speaker;
 name.textContent=firstSpeaker||(named.has(tag)?tag:tag==='Итог выбора'?tag:'Ситуация');name.classList.toggle('q69-wide',name.textContent.length>22);
 const write=(parent,q)=>{const p=el('p','rw7063line');if(q.speaker&&q.speaker!==name.textContent)p.append(el('strong','rw7063speaker',q.speaker+': '));p.append(document.createTextNode(q.line));parent.append(p)};
 // Never hide spoken turns; fold only consecutive extra factual narration.
 if(speech.length<=5){speech.forEach(q=>write(text,q))}else{
  let i=0;while(i<speech.length){if(i===0||i===speech.length-1||speech[i].speaker){write(text,speech[i++]);continue}let j=i;while(j<speech.length-1&&!speech[j].speaker)j++;if(j-i===1){write(text,speech[i]);i=j;continue}const extra=el('details','rw7063dialogMore');extra.append(el('summary','','Подробности · '+(j-i)));speech.slice(i,j).forEach(q=>write(extra,q));text.append(extra);i=j}
 }
 if(speech.length===0)text.hidden=true;
 text.setAttribute('aria-live','polite');

 return body
}
function reply(b,idx){
 b.setAttribute('aria-label',b.textContent);b.className='q69-choice u-card q69-c'+Math.min(3,idx)
 const txt=b.textContent
 const meta=b.dataset.delta68
 const span=el('span','rw7123AnswerText',txt)
 if(meta)span.append(el('small','',meta))
 b.replaceChildren(el('span','rw7063index',String(idx+1)),span,el('b','','›'))
 return b
}
// 70.92: money choices show real figures instead of a wall of financial notes.
// All values are derived from the native journal. This is presentation only;
// it does not reserve funds, change the wallet, select a reply or pay any fee.
function money7092Facts(M,s){
 const f=M.storyFinance637(s),b=M.bank279Summary(s),journal=M.phone389Receipts(s);
 const received=journal.reduce((n,r)=>n+Math.max(0,r.delta),0),spent=journal.reduce((n,r)=>n+Math.max(0,-r.delta),0);
 const cash=s.cash,required=Math.max(0,f.required),free=Math.max(0,cash-required),shortfall=Math.max(0,required-cash);
 return {cash,required,free,shortfall,adequate:cash>=required&&!b.workout,night:f.night,monthly:f.monthly,deposits:b.deposits,debt:b.debt,arrears:b.arrears,operatingDebt:b.operatingDebt,workout:b.workout,received,spent,transactions:journal.length,lastShift:s.foundation?.triggered?.lastShift,lastGig:s.foundation?.triggered?.gig};
}
function money7092Panel(parent,M,s,{receipt=false,ledger=false}={}){
 const f=money7092Facts(M,s),fmt=v=>Number(v).toLocaleString('ru-RU')+' RC',panel=el('section','rw7092Money'+(ledger?' rw7092Ledger':''));
 panel.setAttribute('aria-label','Личные деньги · расчёт по кошельку');
 const top=el('div','rw7092MoneyTop');top.append(el('strong','','Твои деньги'),el('small','','Расчёт · без списания'));panel.append(top);
 const grid=el('div','rw7092MoneyGrid');
 const facts=[['Кошелёк',f.cash,'balance'],['Нужно на 7 дней',f.required,'reserve'],[f.shortfall?'Не хватает':f.workout?'После резерва*':'Свободно',f.shortfall||f.free,f.shortfall||f.workout?'short':'good']];
 for(const [label,value,tone] of facts){const a=el('div','rw7092MoneyCell '+tone);a.append(el('small','',label),el('b','',fmt(value)));grid.append(a)}panel.append(grid);
 if(receipt){const item=f.lastShift||f.lastGig;if(item?.amount!=null)panel.append(el('p','rw7092Pay','Последняя оплата · день '+item.day+' · +'+fmt(item.amount)))}
 const details=el('details','rw7092MoneyDetails');details.append(el('summary','','Что входит в расчёт'));
 const list=el('div','rw7092MoneyLines');
 for(const [label,value] of [['Жильё на ночь',f.night],['Ближайшие платежи',f.monthly],['Вклады',f.deposits],['Долг банку',f.debt],['Просрочка',f.arrears],['Долг объектов',f.operatingDebt],['Поступления · '+f.transactions+' оп.',f.received],['Списания · '+f.transactions+' оп.',f.spent]]){const row=el('div');row.append(el('span','',label),el('b','',fmt(value)));list.append(row)}
 if(f.workout)list.append(el('small','','* Сначала урегулируй задолженность. Расчёт свободного остатка не означает доступность вклада.'));
 details.append(list);panel.append(details);parent.append(panel);return panel;
}
const money7092Scenes=new Set(['money.start','money.receipt','money.after','money.audit','money.path','self.audit','self.priority','self.expense','self.bank','self.credit','self.bills','self.reserve','self.plan','big.fund','dark.audit','dark.plan','scale.finance','price.audit','gen.budget','heritage.fund']);
function money7092Enhance(rows,M,s){
 const frame=rows.querySelector(':scope>.q69'),body=frame?.querySelector('.q69-body'),id=body?.dataset.foundation||'';
 if(!body)return;
 // Shared later tasks retain the approved bright Q69 dialogue components.
 if(/^(?:money|sea|test|trip|love|self|big|dark|again|scale|price|gen|heritage|extra(?:[3-9]|1\d))\./.test(id)||id==='friends.circle')frame.classList.add('rw7092Later');
 if(!money7092Scenes.has(id)||body.querySelector('.rw7092Money'))return;
 const choices=body.querySelector('.q69-choices');
 if(!choices||body.dataset.storyChoice)return; // show facts on decisions, not again on their receipts
 const panel=money7092Panel(body,M,s,{receipt:id==='money.receipt'||id==='money.after'});choices.before(panel);
}
function chat(rows,M,s,e){
 const title=rows.querySelector('[data-foundation]'),who=rows.querySelector('[data-scene68]').speaker68
 const answers=all(rows,'button[data-answer]')
 const other=all(rows,':scope>button:not([data-answer]),:scope>details:not(.rw441zone)>button').filter(b=>!['К делам','Сообщения'].includes(b.textContent))
 const propertyPhoto=rows.querySelector('[role=img][aria-label^="Грейс"],[role=img][aria-label^="Панорама комплекса"]');
 const spoken=e.lines.some(line=>/^(Лекси|Релекс|Марина|Артём|Денис|Виктор|Сергей|Анна|Максим|Кристина|Давид) · /.test(line));
 const spot=propertyPhoto&&(!spoken||['scale.ost','extra12.ost','big.inspect','extra9.visit'].includes(e.id))?propertyPhoto:null;
 const notes=all(rows,':scope>p').filter(p=>p!==title&&/RC|срок|до конца дня|условия|резерв/.test(p.textContent))
 const last=s.foundation?.done?.[answer?.id],prev=answer&&last&&last.choice===answer.choice?answer:null
 answer=null
 rows.replaceChildren()
 const place=e.id==='life.arrival'?5:e.id==='friends.max'?10:e.id==='life.lens'?10:/trail|mountain|hike/.test(e.id)?6:/gallery|friends.meet|sketch|show/.test(e.id)?9:/plan|project|finance|bank|deal|debt|office/.test(e.id)?11:/keys|home|house|quiet|sleep/.test(e.id)?1:/interview|shift|work|office|money|hotel|deal|market|big\.|again\.|scale\./.test(e.id)?2:/party|wedding|birthday|festival/.test(e.id)?3:/cafe|table|love|coffee|life.city/.test(e.id)?4:0
 let lines=e.id==='life.arrival'&&e.variant==='train'?['Релекс · С приездом! Какие планы на сегодня?',...e.lines.slice(0,2)]:e.lines
 if(RW39.life349State(s).region==='mountain'&&['test.road','trip.start'].includes(e.id)){
  const actor=({max:'Максим',artem:'Артём',friend:'Артём',solo:'Лекси',map:'Лекси'})[e.variant]||'Лекси';
  lines=[actor+' · '+(e.id==='trip.start'?'Раз ты уже в Поляне, давай решим, проведём время здесь или отложим другие поездки.':'Ты уже в Красной Поляне. Есть свободное время: погуляешь здесь или посмотришь маршрут в другой район?')];
 }

 lines=window.RWStoryScene7066?.context7120?.(s,e,lines)||lines;
 // Attach narration to the actual character, not an anonymous report or a
 // different partner. Pure endings remain factual summaries.
 if(e.id.startsWith('gen.')&&e.id!=='gen.end'&&!lines.some(l=>/^(Лекси|Релекс|Марина|Артём|Денис|Сергей|Анна|Кристина|Никита) · /.test(l))){
  const family=s.foundation?.family642,partner=['partner','married'].includes(family?.status)?M.foundationView(s).profiles[family.partnerId||'marina']?.name:null;
  const genActors={'gen.proposal':partner||'Лекси','gen.house':'Лекси','gen.addition':'Лекси','gen.budget':'Релекс','gen.school':'Лекси','gen.travel':'Артём','gen.conflict':'Лекси','gen.business':'Денис','gen.project':'Релекс','gen.council':'Лекси','gen.capital':'Релекс','gen.tradition':'Артём','gen.transfer':'Релекс','gen.next':'Лекси'};
  const actor=genActors[e.id];if(actor&&lines.length)lines=[...lines.slice(0,-1),actor+' · '+lines.at(-1)];
 }

 // Long chapter-13 analyses were shown before the actual character's question.
 // Retain every generated fact, but move non-dialogue reports below decisions.
 const report7114=/^(?:price|gen)\./.test(e.id)&&lines.some(l=>/^(Лекси|Релекс|Марина|Артём|Денис|Сергей|Анна|Кристина|Никита) · /.test(l))?lines.filter(l=>!/^(Лекси|Релекс|Марина|Артём|Денис|Сергей|Анна|Кристина|Никита) · /.test(l)):[];
 const shown7114=report7114.length?lines.filter(l=>!report7114.includes(l)):lines;
 const body=cinema(rows,s,{who,place,tag:e.title,lines:shown7114,photo:spot,label:title,emotion:/fight|conflict|dark\.|clash|debt|fail|crisis/.test(e.id)?'sad':'smile'})
 Object.assign(body.dataset,title.dataset);body.dataset.storyPhone=e.phone?'1':'0';title.remove();
 if(propertyPhoto&&!spot){const detail=el('details','q69-propertyDetail');detail.append(el('summary','','Объект разговора'),propertyPhoto);body.append(detail)}
 if(prev&&prev.id===e.id){
  const receipt=M.foundationView(s).history.findLast(h=>h.id===prev.id)
  if(receipt?.result){
   const flash=el('div','q69-result q69-reaction',receipt.result)
   flash.setAttribute('role','status');body.prepend(flash)
   if(!/RC|долг|штраф|обещан|срок/.test(receipt.result))setTimeout(()=>flash.remove(),4200)
  }
 }
 const choices=el('div','q69-choices')
 if(e.id==='life.arrival')choices.classList.add('q69-pair')
 if(answers.length>=3&&!choices.classList.contains('q69-pair'))body.parentNode.classList.add('q69-many')
 body.append(choices)
 const direct=other.filter(b=>b.dataset.storyDirect);
 // When the dialogue asks the player to travel, do not hide the required
 // action inside the optional tasks drawer; leaving it unchosen stays possible.
 direct.forEach((b,i)=>choices.append(reply(b,i)));
 answers.forEach((b,i)=>choices.append(reply(b,i+direct.length)))
 if(choices.children.length>=2)choices.classList.add("rw7121Choices");
 if(report7114.length){const details=el('details','rw7063dialogMore rw7114Report');details.append(el('summary','','Расчёты и факты · '+report7114.length));for(const line of report7114)details.append(el('p','rw7063line',line));body.append(details)}

 for(const b of direct)other.splice(other.indexOf(b),1);
 if((notes.length||other.length)&&!['love.trust','love.shift'].includes(e.id)){
  if(e.chapter>=3){
   // Keep tools closed so the player sees the actual scene decisions first.
   // Reuse every original button and its handler; opening the drawer has no side effects.
   const tools=el('details','rw7092tools');tools.append(el('summary','',e.id==='love.trust'?'Другие дела':'Дела и встречи'+(other.length?' · '+other.length:'')));
   const list=el('div','rw7092toolList');
   if([5,6,7].includes(e.chapter)&&e.type==='main'){
    const section=(name,buttons)=>{
     if(!buttons.length)return;
     const group=el('details','rw7120Group');group.append(el('summary','',name+(e.id==='love.trust'?'':' · '+buttons.length)));
     for(const b of buttons){storyToolCard7119(b,s);group.append(b)}
     list.append(group);
    };
    const pool=other.splice(0),daily=pool.filter(b=>/^(Еда|Вакансии|Карта и транспорт|Завершить день|Отели ·|Смены|Работа|Подработка|Горная тропа|Прогулка|Номер и услуги)/.test(b.textContent));
    section('Мой день и работа',daily);section('Другие истории',pool.filter(b=>!daily.includes(b)));
   }
   for(const p of notes)list.append(p);
   for(const b of other){storyToolCard7119(b,s);list.append(b)}
   tools.append(list);body.append(tools);
  }else{
   const tools=btn('Дела и встречи',()=>{
    tools.hidden=true
    for(const p of notes)body.append(p)
    for(const b of other){storyToolCard7119(b,s);body.append(b)}
    other[0]?.scrollIntoView({block:'nearest'})
   },'q69-tools');body.append(tools)
  }
 }
 money7092Enhance(rows,M,s);
}

function decorate(rows,title,M,s,fmt){
 if(rows.querySelector(':scope>.q69')){money7092Enhance(rows,M,s);return}
 if(rows.querySelector('[data-housing7060],[data-garage7061],[data-wardrobe7090],.rw7092Ledger,.rw7095Confirm,.rw7095Route'))return
 const script=rows.querySelector('[data-scene68]')?.script69
 if(script)return chat(rows,M,s,script)

 const direct=()=>all(rows,':scope > button')
 const paras=()=>all(rows,':scope > p')
 let buttons=direct()
 const by=t=>buttons.find(b=>b.textContent===t)
 const make=(label,pic,t,u,type)=>{let b=by(label);return b?card(b,pic,t,u,type):null}
 if(title==='Герой'){
  lifePanel(rows,M,s,paras(),by);return
 }else if(title==='Бизнес'){
  const firms=M.biz379State(s)?.firms||[],contracts=Object.values(M.econ229State(s).contracts).filter(c=>!c.term||s.day<c.start+c.term)
  const ps=paras(),balance=el('div','u-wallet')
  balance.append(el('small','','Доступно сегодня'),el('b','',fmt(s.cash)),el('small','',ps[1]?.textContent));ps.forEach(p=>p.remove());rows.prepend(balance)
  const plots=Object.entries(M.dev61Sites).filter(([k,a])=>a.land>0&&!s.build289?.projects?.[k])
  const deals=plots.filter(([,a])=>a.land<=s.cash).length
  const minLand=Math.min(...plots.map(([,a])=>a.land))
  const items=[
    make('Управление гостиницами','hotel',contracts.length?'Мои отели':'Гостиницы',contracts.length?'Договоров · '+contracts.length:'Покупка и аренда'),
    make('Мои предприятия',28,'Предприятия',firms.length?'В работе · '+firms.filter(f=>f.active).length:'Сравнить условия'),
    make('Купить землю','lot','Купить землю',deals?'По бюджету · '+deals:plots.length?'От '+fmt(minLand):'Мои участки'),
    make('Недвижимость и инвестиции',24,'Недвижимость','Апартаменты'),
    make('Штаб и сеть отелей',20,'Штаб сети',contracts.length?'Управлять':'Условия работы'),
    make('Банк и финансы',25,'Банк','Счета и вклады')]
  const grid=groups(rows,items.filter(Boolean));balance.after(grid)
  const lines=[make('Бухгалтерия сети',26,'Бухгалтерия','Доходы и расходы','line'),make('Капитал и обязательства',8,'Капитал','Имущество и долги','line')]
  const building=make('Строительство',27,'Строительство','Проекты и развитие','line')
  grid.after(...[building,...lines].filter(Boolean))
  for(const b of buttons.filter(b=>!b.classList.contains('u-card')))b.classList.add('u-link')
 }else if(title==='Меню'){
  const quick=rows.querySelector('.premium67quick')
  if(quick){
   const shortcuts=all(quick,'button'),mobile=shortcuts[0]?.textContent.includes('землю')
   shortcuts.forEach((b,i)=>{
    let t=b.textContent
    if(i<4)card(b,(mobile?['lot','coast',15,'device']:['hotel','coast',14,20])[i],mobile?['Купить землю','Мои дела','Герой','Смартфон'][i]:t)
    else {b.replaceChildren(icon(i===4?'settings':'day'),el('span','',t));b.classList.add('u-link')}
   })
  }
 }else if(title==='Задание на сегодня'){
  let [main,stories,meet]=buttons
  const active=buttons.slice(3),ps=paras()
  if(main&&stories&&meet){
   main.classList.add('u-lead')
   for(let [i,b]of active.entries())card(b,match(b.textContent,'hotel'),b.textContent,i||ps[1]?.textContent.startsWith('Выбери гостиницу')?'':ps[1]?.textContent,'line')
   if(ps[1]&&active.length)ps[1].remove()
   if(ps[0])ps[0].classList.add('u-chip')
   rows.append(stories,meet);groups(rows,[stories,meet])
  }
 }else if(title==='Карьера и смены'){
  const list=paras().filter(p=>p.textContent.includes('за смену'))
  if(list.length>1)fold(rows,list,'Оплата по профессиям')
 }else if(title==='Персонаж')return
 scenic(rows,title,s)
 response(rows,s)
 const isConfirm=buttons.some(b=>/^Подтвердить/.test(b.textContent))
 if(title.startsWith('Управление · ')){
  const stats=paras().filter(p=>/^(Модель объекта|Номерная модель|В составе расходов|Покрытие потребности)/.test(p.textContent))
  fold(rows,stats,'Структура расходов и загрузка')
 }
 if(title==='Гостиничный портфель RELEXIA')fold(rows,paras().slice(3,6),'Итоги и номерной фонд')
 if(isConfirm&&!rows.querySelector('img,[role=img],.u-scene,.u-preview')){
  const source=window.RWConfirm7095?.art(title,{region:M.life349State(s).region});
  if(source){const cover=el('img','u-scene rw7095Cover');cover.src=source;cover.alt=title;rows.prepend(cover)}
 }
 const single=all(rows,':scope > button,:scope > details > div > button,:scope > details > button')
 let block=[]
 function flush(){if(block.length>1)groups(rows,block);block=[]}
 for(const b of single){
  const text=b.textContent.trim(),plain=!b.children.length||Array.from(b.children).every(c=>['SMALL','SVG'].includes(c.tagName))
  if(b.classList.contains('u-card')||b.classList.contains('q69-plain')||!plain||!text||isConfirm||b.classList.contains('danger')||/^(Назад|Отмена|К делам|Вернуться|Готово|Подтвердить|Сохранить|Закрыть|К главному|Завершить сутки|Сдать смену|Дальше|Выход|К карте)/.test(text)){flush();continue}
  let k=match(text)
  if(b.dataset.firmQuote)k=({cafe:28,restaurant:13,garage:19,wash:17})[b.dataset.firmQuote]??27
  if(title.startsWith('Управление · '))k=/Купить отель/.test(text)?24:/Арендовать/.test(text)?'bed':/Взять в управление|кадров/.test(text)?20:/Прогноз|Договоры/.test(text)?26:k
  const catalog=['Работа рядом','Разовые поручения','Работа','Гардероб','Жильё','Гараж и транспорт','Личная жизнь','Личный распорядок','Обучение и навыки','Апартаменты','Где жить?','Путешествия','Карьера и смены','Мои предприятия','Финансы'].includes(title)
  if(k==null&&!catalog&&!b.closest('.premium67group')){flush();continue}
  let old=b.firstChild?.nodeType===3?b.firstChild.textContent:text,part=old.split(' · '),name=part.shift(),sub=part.join(' · ')
  if(name==='Купить'&&sub){name=part.shift();sub=part.join(' · ')}
  if(title==='Гардероб'&&name==='Внешность'){flush();b.classList.add('u-link');b.prepend(icon('settings'));continue}
  if(title==='Гардероб')k=({'Стартовый спортивный костюм':16,'Простая белая рубашка':16,Курортная:14,Спортивная:31,Деловая:20,Внешность:15})[name]
  if(title==='Жильё')k=/гостиницу/.test(text)?'hotel':text.startsWith('Купить')?24:/снять|ночевать/i.test(text)?'room':27
  if(title==='Гараж и транспорт')k=/Внедорож/.test(text)?19:/маршрут/.test(text)?14:17
  if(title==='Личная жизнь'){
   if(text.startsWith('Друзья'))k='device'
   else if(/телефон|свет на капоте/i.test(text))k=14
   else if(/встреча|праздник|фестивал/i.test(text))k=13
   else if(k==null)k='coast'
  }
  if(/работа рядом|^работа$|обучение и навыки/i.test(title))k=match(text,21)
  if(title==='Настройки'||title==='Сохранение и перенос'||title==='Изображение')continue
  let info=b.querySelector('small')?.textContent||''
  let compact=catalog&&b.parentNode===rows&&old.length<100&&!info
  if(!compact||block.length&&block.at(-1).nextElementSibling!==b)flush()
  card(b,k??[20,4,14,8][Math.abs(buttons.indexOf(b))%4],name,[sub,info].filter(Boolean).join(' · '),compact?'tile':'line')
  if(b.preview681)display681(b)
  if(compact)block.push(b)
 }
 flush()
 // Plain task menus that did not have their own visual component get the
 // same daylight palette. Exclude custom views, forms, hotel maps and asset cards.
 const children=all(rows,':scope>*');
 if(/^(Задание|Событие дня|Встреча у причала|Смена закрыта|Поручение выполнено|Давай завтра|Доверие заслужено|Рабочая смена|Карьера и смены|Команда Релекса|После разговора|День \d+)/.test(title)&&!rows.querySelector('.q69,.rw702scene,input,select,textarea')&&children.every(n=>n.matches('p,button,details,.u-grid,.u-stack,.r-feedback,.u-chip')))rows.classList.add('rw7113Plain');
 if(['Гардероб','Гараж и транспорт','Жильё'].includes(title)){
  catalog(rows,title,M,s,by)
  if(title==='Жильё')room(rows,M.life349State(s),s)
 }
 // Keep checks, prices, deadlines and confirmations visible. Fold only redundant explanatory paragraphs.
 for(const p of paras()){
  if(p.children.length||p.dataset.foundation||p.dataset.storyScene||p.textContent.length<170||/RC|срок|штраф|обещан|оплат|потер|платёж|до конца|долг|риск|заверш|нельзя|нужно|осталось|−|%/i.test(p.textContent))continue
  const i=p.textContent.search(/[.!?] /)
  if(i>0&&i<125){let intro=el('p','',p.textContent.slice(0,i+1));p.before(intro);p.textContent=p.textContent.slice(i+2);fold(rows,[p])}
 }
}

let modalBack,phoneBack,phoneOrigin=false
function guard(){
 if(history.state?.inside68)return
 try{history.pushState({inside68:1},'')}catch{}
}
addEventListener('popstate',()=>{
 if(document.body?.classList.contains('rw57ledger')){ledgerBack();return}
 if(document.querySelector('#rw389dialog[open]'))phoneBack?.()
 else if(document.querySelector('#isle .scrim:not([hidden])'))modalBack?.()
 if(document.querySelector('#rw389dialog[open],#isle .scrim:not([hidden])'))guard()
})
// 70.80 — retain the exact working position while a native action redraws the same task.
// A different screen or a deliberate queue/case transition still starts at the top.
const workScroll7080=(()=>{
 function root(rows){return rows.querySelector('.rw702scene')}
 function key(area){
  if(!area)return '';
  const d=area.dataset||{},phase=d.phase||d.office706||'';
  if(d.legacyShift)return 'legacy-shift:'+d.legacyShift;
  if(d.employment&&/^022(?:$|-work-)/.test(d.employment))return 'employment:'+d.employment;
  if(!d.office706||['hub','life','arrival','result','finished','tour'].includes(phase)||area.classList.contains('rw7017'))return '';
  return 'office:'+d.office706+':'+phase+':'+(d.scrollPane||'');
 }
 function signature(b){
  if(!b)return '';
  return b.dataset?.scrollKey?'key:'+b.dataset.scrollKey:b.dataset?.maidAction?'maid:'+b.dataset.maidAction:b.getAttribute('aria-label')?'aria:'+b.getAttribute('aria-label'):'text:'+b.textContent.trim().replace(/\s+/g,' ');
 }
 function capture(rows,sheet,panel,trigger){
  const area=root(rows),k=key(area);if(!k)return null;
  const elements=[sheet,rows,panel,...(()=>{const a=[];let x=rows.parentElement;while(x&&x!==panel){a.push(x);x=x.parentElement}return a})()];
  const holders=[...new Set(elements)].filter(Boolean).map(e=>({e,top:e.scrollTop}));
  const primary=holders.find(h=>h.top>0)||holders.find(h=>h.e.scrollHeight>h.e.clientHeight+3&&/auto|scroll/.test(getComputedStyle(h.e).overflowY))||holders[0];
  const anchor=trigger?.area===area&&area.contains(trigger.button)?trigger.button:null;
  const sig=signature(anchor),matches=sig?[...area.querySelectorAll('button')].filter(b=>signature(b)===sig):[];
  return {key:k,holders,primary,anchor:sig?{signature:sig,index:matches.indexOf(anchor),y:anchor.getBoundingClientRect().top,focused:document.activeElement===anchor}:null};
 }
 function restore(saved,rows,focus=false){
  const area=root(rows);if(!saved||key(area)!==saved.key)return false;
  for(const h of saved.holders)if(h.e.isConnected)h.e.scrollTop=h.top;
  const a=saved.anchor,holder=saved.primary?.e;
  if(a&&holder?.isConnected){
   const fresh=[...area.querySelectorAll('button')].filter(b=>signature(b)===a.signature)[a.index];
   if(fresh){const delta=fresh.getBoundingClientRect().top-a.y;if(Math.abs(delta)>1)holder.scrollTop+=delta;if(focus&&a.focused&&!fresh.disabled)fresh.focus({preventScroll:true})}
  }
  return true;
 }
 return {root,key,signature,capture,restore};
})();
function menu({panel,rows,S,M,fmt,close}){
 const sheet=panel.querySelector('.sheet'),head=sheet.querySelector('.head'),caption=head.querySelector('h2')
 let stack=[],active='',version=0,returning=null,routes={},suspended=null,workTrigger=null,workInteraction=0;
 // Input cancels late scroll corrections: never drag the player back after they scroll/tap.
 for(const name of ['pointerdown','touchstart','wheel','keydown'])panel.addEventListener(name,()=>{workInteraction++},{capture:true,passive:true});
 rows.addEventListener('click',ev=>{const b=ev.target?.closest?.('button'),area=workScroll7080.root(rows);workInteraction++;workTrigger=b&&area?.contains(b)?{area,button:b}:null},{capture:true});
 const arrow=btn('Назад',back,'u-back');arrow.prepend(icon('back'));head.prepend(arrow)
 modalBack=back
 function reset(){Resort70.reset(panel);stack=[];active='';phoneOrigin=false;version++;Studio68.hide();sheet.classList.remove('ui68');arrow.hidden=true}
 function capture(){
  return {name:active,content:Array.from(rows.childNodes),cls:rows.className,top:sheet.scrollTop,expanded:all(rows,'details').map(d=>d.open),style:sheet.classList.contains('ui68'),room:!!rows.querySelector('.r-inside'),day:S().day}
 }
 function restoreFrame(frame){
  if(!frame)return close()
  if(routes[frame.name]&&!(frame.content.some(x=>x.classList?.contains('rw71regions'))&&!frame.stale)){
   returning=frame;routes[frame.name]();return
  }
  if(frame.stale||frame.day!==S().day)return back()
  Studio68.hide();version++;panel.hidden=false;active=caption.textContent=frame.name
  sheet.classList.toggle('ui68',frame.style);arrow.hidden=false
  rows.className=frame.cls;rows.replaceChildren(...frame.content);sheet.scrollTop=frame.top;Resort70.reset(panel);if(frame.style){panel.classList.add('p70');Resort70.chrome(panel,S(),frame.name==='Бизнес'?'business':'profile',close)}
 }
 function back(){
  if(phoneOrigin&&stack.length===phoneOrigin.depth){
   phoneOrigin=false
   restoreFrame(stack.pop())
   RW330.openApp('home')
   return
  }
  restoreFrame(stack.pop())
 }
 function begin(title){
  panel.parentElement.scrollLeft=0;panel.scrollLeft=0
  const previous=active,cache=returning;const hold=!panel.hidden&&previous===title&&!cache?workScroll7080.capture(rows,sheet,panel,workTrigger):null,interaction=workInteraction;workTrigger=null;
  returning=null
  if(panel.hidden)stack=[]
  if(!cache&&previous&&previous!==title){
   const i=stack.findLastIndex(f=>f.name===title)
   if(i>=0){returning=stack[i];stack.length=i}
   else if(!panel.hidden&&!rows.querySelector('.u-edit')&&!all(rows,':scope > button').some(b=>/^Подтвердить/.test(b.textContent)))stack.push(capture())
  }
  if(phoneOrigin===true)phoneOrigin={depth:stack.length}
  if(stack.length>25)stack.shift()
  const restore=cache||returning;returning=null
  active=title;Studio68.hide()
  Resort70.reset(panel);sheet.classList.remove('ui68');arrow.hidden=false
  guard()
  const tick=++version
  queueMicrotask(()=>{
   if(version!==tick||panel.hidden)return
   if(rows.querySelector('.rw702scene')){
    sheet.classList.add('ui68');panel.classList.add('p70');Resort70.chrome(panel,S(),'tasks',close);
    // A redraw within a task is not a page entrance. Measure the button
    // after the 9px entrance transition, even on slower Android frames.
    if(hold&&workScroll7080.key(workScroll7080.root(rows))===hold.key){
     for(const a of rows.getAnimations?.()||[])if(a.animationName==='rise68')a.finish();
    }
    if(!hold||!workScroll7080.restore(hold,rows,true)){sheet.scrollTop=restore?.top||0;rows.scrollTop=0;return}
    // Restoring after the synchronous build and then after layout/video metadata prevents
    // both the legacy microtask reset and delayed Android layout from changing the viewport.
    const settle=()=>{if(version===tick&&!panel.hidden&&workInteraction===interaction)workScroll7080.restore(hold,rows)};
    requestAnimationFrame(()=>{settle();requestAnimationFrame(settle)});setTimeout(settle,90);setTimeout(settle,180);return
   }
   const protectedView=title==='Купить землю'||!!rows.querySelector('[data-dev63],[data-dev71],[data-land-id],.rw71hero,.rw71growth,.rw71regions,.rw57rooms,.rw57stock,.rw57row,.rw71landcard')
   if(!protectedView){
    sheet.classList.add('ui68')
    decorate(rows,title,M,S(),fmt)
    Resort70.decorate(rows,title,S(),close)
    // Retain context-specific return actions. Avoid a second plain Back.
    for(const b of all(rows,':scope > button'))if(stack.length&&['Назад','Назад к герою','Назад к бизнесу'].includes(b.textContent))b.hidden=true
   }
   if(restore)all(rows,'details').forEach((d,i)=>{if(i<restore.expanded.length)d.open=restore.expanded[i]})
   if(restore?.room)rows.querySelector('.r-enter')?.click()
   sheet.scrollTop=restore?.top||0
  });return !!hold
 }
 function suspend(){if(!panel.hidden&&active)suspended={stack:stack.slice(),frame:capture(),stamp:JSON.stringify(S())}}
 function resume(){if(!suspended)return;let x=suspended;suspended=null;stack=x.stack;if(x.stamp!==JSON.stringify(S())){x.frame.stale=true;stack.forEach(q=>q.stale=true)}restoreFrame(x.frame)}
 return {begin,back,reset,suspend,resume,routes:r=>Object.assign(routes,r),invalidate:()=>{for(let f of stack)f.stale=true}}
}
const pal={skin:Studio68.skinTones,hair:Studio68.hairTones,shoe:Studio68.shoeTones,iris:Studio68.irisTones}
const defaults={sex:0,face:0,age:26,height:178,weight:76,muscle:30,skin:1,hair:0,style:0,beard:1,shoe:0,extra:0,
 iris:0,eyes:0,brows:0,nose:0,lips:0,moustache:0,glasses:0,freckles:0,cap:0,watch:0,dress:0,jacket:0}
function restore(v){
 if(!v||typeof v!=='object')return null
 const out={...defaults},bounds={sex:[0,1],face:[0,2],age:[18,75],height:[150,207],weight:[47,151],muscle:[0,100],skin:[0,4],hair:[0,6],style:[0,5],beard:[0,2],shoe:[0,3],extra:[0,3],
  iris:[0,5],eyes:[0,2],brows:[0,2],nose:[0,2],lips:[0,2],moustache:[0,2],glasses:[0,3],freckles:[0,1],cap:[0,1],watch:[0,1],dress:[0,1],jacket:[0,1]}
 for(let [k,[l,h]]of Object.entries(bounds))if(Number.isInteger(v[k])&&v[k]>=l&&v[k]<=h)out[k]=v[k]
 // Migrate old single-slot sunglasses to the independent glasses layer.
 if(out.extra===1){out.extra=0;out.glasses=3}
 return out
}
function costume(hero,life){
 const item={...hero}
 if(life.outfit!=='beach'||!life.clothes?.includes('beach'))item.cap=item.dress=0
 if(life.outfit!=='sport'||!life.clothes?.includes('sport'))item.jacket=0
 if(life.outfit!=='formal'||!life.clothes?.includes('formal'))item.watch=0
 return item
}
function actor(prefs,life){
 const a=restore(prefs.avatar68)||{...defaults,skin:[1,2,3,0][prefs.look[0]],hair:prefs.look[1],weight:[73,82,111,142][prefs.build]||76,muscle:prefs.build===0?61:27}
 a.kit=life.outfit||'basic';
 a.outfit=a.kit==='shirt'?0:Math.max(0,['basic','beach','sport','formal'].indexOf(a.kit))
 const item=costume(a,life);
 if(a.kit==='basic'){item.outfit=2;item.topColor='#292d37';item.pantsColor='#292d37';item.jacket=0}
 if(a.kit==='shirt'){item.shirt=true;item.topColor='#f3f0e8';item.pantsColor='#292d37'}
 return item
}
function stage(){
 const zone=el('div','u-stage'),canvas=el('canvas')
 canvas.setAttribute('aria-label','Образ героя')
 zone.append(canvas);return zone
}
function residence(life,s){
 if(life.homes.includes(life.region))return life.repairs?.[life.region]?.furnished?3:2
 const stay=s.journey330?.lastStay
 return life.homeDay===s.day||(stay?.day===s.day&&RW39.network269Region(stay.hotel)===life.region)?1:0
}
function feelings(s){
 const x=s.personal399
 if(!x)return ['smile','В хорошем настроении']
 if(x.energy<28)return ['tired','Мало сил']
 if(x.food<24)return ['sad','Хочется есть']
 if(x.mood<17)return ['angry','Всё раздражает']
 if(x.mood<40)return ['sad','Грустно']
 if(x.mood>=90)return ['joy','Отличный день']
 return x.mood<60?['neutral','Спокойно']:['smile','Хорошее настроение']
}
let previous=null
function reaction(s,life){
 const now={cash:s.cash,day:s.day,bought:[life.car?.id,life.homes.length,life.clothes.length,life.outfit,life.repairs?.[life.region]?.furnished].join('/'),region:life.region}
 const last=previous;previous=now
 if(!last||last.day>s.day)return 'hello'
 if(now.region!==last.region)return 'walk'
 if(now.bought!==last.bought&&now.cash<last.cash)return 'purchase'
 if(now.cash>last.cash)return 'money'
 return ''
}
function scene681(rows,prefs,life,s,view={}){
 const zone=stage()
 zone.classList.add('u-preview')
 if(view.title)zone.append(el('small','',view.title))
 rows.prepend(zone)
 const hero=actor(prefs,life)
 const home=residence(life,s)
 const mountain=!home&&['armenia','mountain'].includes(life.region)
 const denied=!!rows.querySelector(':scope>button:disabled')&&!!view.title&&['Примерка','Предпросмотр'].includes(view.title)
 const scene={home,car:life.car?.id,emotion:feelings(s)[0],mountain,...(denied?{action:'fail'}:{}),...view}
 zone.model={hero,view:scene}
 if(!window.ResortArt70)Studio68.show(zone,hero,pal,false,scene)
 return zone
}
function profile(rows,prefs,life,s){
 const change=rows.querySelector('button'),banner=el('div','u-profile'),meta=el('div','u-meta')
 const pick=t=>all(rows,':scope>button').find(x=>x.textContent===t)
 const [emotion,mood]=feelings(s),home=residence(life,s)
 const partner=companion(s)
 const scene=scene681(rows,prefs,life,s,{mode:'profile',action:reaction(s,life),emotion,
  partner:partner&&person(partner),partnerEmotion:partner&&npcMood(s,partner)})
 change.classList.add('u-change')
 meta.append(change);banner.append(meta,scene);rows.prepend(banner)
 scene.onclick=e=>{if(e.target===scene||e.target.tagName==='CANVAS')scene.querySelector('[data-pick=home]')?.click()}
 const targets=[['home','Открыть жильё',pick('Жильё')],['hero','Изменить образ',change]]
 if(life.car)targets.push(['car','Мой автомобиль',pick('Гараж и транспорт')])
 if(partner){
  const name=RW39.foundationView(s).profiles[partner].name
  const goal={click:()=>{contactFocus=partner;RW330.openApp('contacts')}}
  targets.push(['partner','Отношения · '+name,goal])
  scene.dataset.partner=partner
  const badge=btn(name,goal.click,'r-companion')
  badge.prepend(icon('personal'));scene.append(badge)
 }
 for(const [key,name,target]of targets){
  if(!target)continue
  const touch=btn('',()=>target.click(),'u-touch')
  touch.dataset.pick=key;touch.setAttribute('aria-label',name);scene.append(touch)
 }
 const status=el('div','r-status')
 const chip=el('span','r-mood',mood)
 chip.prepend(icon(emotion==='tired'?'charge':emotion==='sad'||emotion==='angry'?'personal':'day'))
 status.append(chip)
 if(s.personal399)for(const [k,key,name]of [['charge','energy','Энергия'],['delivery','food','Сытость'],['personal','mood','Настроение']]){
  const n=el('span','',s.personal399[key])
  n.prepend(icon(k));n.setAttribute('aria-label',name+' '+s.personal399[key]+' из 100');status.append(n)
 }
 else status.append(el('span','','День '+s.day))
 const stay=s.journey330?.lastStay
 const hotel=home===1&&stay?.day===s.day&&RW39.econ229Data[stay.hotel]?.name
 const tag=el('span','r-home',hotel||['На прогулке','Ночь оплачена','Своё жильё','Дом обустроен'][home])
 if(life.car){
  const ride=btn(RW39.life349Cars[life.car.id].name.replace('Городской автомобиль','Городской'),()=>scene.querySelector('[data-pick=car]').click(),'r-drive')
  ride.prepend(icon('ride'));scene.append(ride)
 }
 tag.prepend(icon(home?'home':'map'));scene.append(tag)
 banner.append(status)
}
function lifePanel(rows,M,s,paras,by){
 const x=rows.querySelector('.u-profile'),meta=x.querySelector('.u-meta')
 const [name,level,count]=paras[0].textContent.split(' · ')
 const [region,balance]=paras[1].textContent.split(' · ')
 const title=rows.closest('.sheet').querySelector('.head h2')
 title.textContent='Моя жизнь'
 const info=el('span','r-info'),money=el('strong','r-money',balance)
 const portfolio=Object.values(M.econ229State(s).contracts).filter(c=>(!c.term||s.day<c.start+c.term)&&c.mode!=='units')
 const job=s.career.role&&M.careerRole(s.career.role)?.name
 info.append(el('strong','',name),el('span','',region+' · '+(portfolio.length?'Отели '+portfolio.length:job||level)))
 money.prepend(el('i','', 'RC'));money.lastChild.textContent=balance.replace(/\s*RC$/,'')
 meta.append(info,money)
 paras.forEach(n=>n.remove());rows.prepend(x)
 const dock=el('nav','r-nav')
 const ordered=[['Гардероб','Гардероб'],['Жильё','Жильё'],['Гараж и транспорт','Гараж'],['Личная жизнь','Встречи'],['Карьера и смены','Карьера'],['Обучение и навыки','Учёба'],['Личный распорядок','Мой день'],['Внешность','Внешность']]
 ordered.forEach(([key,label],i)=>{
  const b=i===7?x.querySelector('.u-change'):by(key)
  if(!b)return
  b.setAttribute('aria-label',key)
  profileActions[key]=b
  b.className='r-tool'
  const img=el('i','r-pict')
  img.style.backgroundPosition=(i%4)*100/3+'% '+(i<4?0:100)+'%'
  b.replaceChildren(img,el('span','',label))
  dock.append(b)
 })
 x.after(dock)
 const more=rows.querySelector(':scope>details')
 if(more&&count)more.querySelector('summary').textContent='Ещё · '+count
}
function preview681(b,prefs,life,view){
 b.preview681={a:actor(prefs,life),view}
}
function display681(b){
 const {a,view}=b.preview681,zone=b.querySelector('.u-art')
 zone.replaceChildren(el('canvas'));zone.classList.add('u-stage','u-'+view.mode)
 if(!window.ResortArt70)Studio68.show(zone,a,pal,false,view)
}
function edit(rows,prefs,life,done){
 const a=actor(prefs,life),wrap=el('div','u-edit'),zone=stage(),fields=el('div','u-fields'),tabs=el('div','u-tabs'),footer=el('div','u-commit')
 rows.append(wrap);wrap.append(zone,tabs,fields,footer)
 let index=styling?4:0,zoom=false,emotion=0
 if(styling)Object.assign(a,styling)
 const faces=[['smile','Улыбка'],['joy','Радость'],['surprise','Удивление'],['angry','Злость'],['sad','Грусть'],['tired','Усталость'],['talk','Разговор'],['hello','Приветствие'],['walk','Ходьба']]
 const render=()=>{
  const [pose,name]=faces[emotion]
  mood.setAttribute('aria-label','Эмоция · '+name)
  mood.querySelector('span').textContent=name
  magnify.setAttribute('aria-pressed',zoom)
  Studio68.show(zone,a,pal,zoom,{mode:'studio',emotion:pose})
 }
 const magnify=btn('',()=>{zoom=!zoom;render()},'u-zoom')
 magnify.setAttribute('aria-label','Изменить масштаб');magnify.append(icon('zoom'))
 const mood=btn('',()=>{emotion=(emotion+1)%faces.length;if(emotion>=7)zoom=false;render()},'r-expression')
 mood.append(icon('day'),el('span'))
 zone.append(magnify,mood)
 function thumb(b,model,close=true){
  const layer=stage();layer.setAttribute('aria-hidden','true')
  b.prepend(layer)
  Studio68.show(layer,model,pal,close,{mode:'thumb'})
 }
 function options(label,key,choices,pictures=false){
  const line=el('div','u-options')
  if(label)fields.append(el('strong','',label))
  if(pictures){line.classList.add('r-choices');line.style.setProperty('--cols',choices.length===6?3:choices.filter(Boolean).length)}
  fields.append(line)
  choices.forEach((name,i)=>{
   if(!name)return
   const model={...a,[key]:i}
   if(key==='sex'&&i!==a.sex){model.style=i?3:0;model.beard=model.moustache=0}
   const b=btn(name,()=>{
    a[key]=i
    if(key==='sex'){a.style=model.style;a.beard=model.beard;a.moustache=model.moustache}
    if(key==='shoe')zoom=false
    if(['extra','glasses'].includes(key))zoom=true
    update()
   })
   b.dataset.feature=key;b.dataset.value=i;b.setAttribute('aria-label',name)
   b.setAttribute('aria-pressed',String(a[key]===i))
   if(pal[key]){b.className='u-dot';b.style.setProperty('--color',pal[key][i]);b.textContent=''}
   if(pictures)thumb(b,model)
   line.append(b)
  })
 }
 function range(t,k,l,h){
  const label=el('label','',t),v=el('b','',a[k]),i=el('input')
  i.type='range';i.min=l;i.max=h;i.value=a[k];i.setAttribute('aria-label',t)
  label.append(v,i);fields.append(label)
  i.oninput=()=>{
   a[k]=+i.value;v.textContent=i.value;render()
   if(['muscle','weight'].includes(k))for(const b of all(fields,'[data-build]')){
    const [,w,m]=Studio68.presets[b.dataset.build]
    b.setAttribute('aria-pressed',w===a.weight&&m===a.muscle)
   }
  }
  i.onchange=update
 }
 function builds(){
  const group=el('div','r-choices r-builds')
  fields.append(group)
  Studio68.presets.forEach(([name,weight,muscle],i)=>{
   const b=btn(name,()=>{Object.assign(a,{weight,muscle});zoom=false;update()})
   b.dataset.build=i;b.setAttribute('aria-label',name)
   b.setAttribute('aria-pressed',weight===a.weight&&muscle===a.muscle)
   thumb(b,{...a,weight,muscle},false)
   group.append(b)
  })
 }
 function update(){
  const top=fields.scrollTop
  tabs.replaceChildren();fields.replaceChildren()
  ;['Образ','Тело','Черты','Волосы','Стиль'].forEach((label,i)=>{
   const b=btn(label,()=>{index=i;zoom=i===2||i===3;fields.scrollTop=0;update()});tabs.append(b);b.setAttribute('aria-pressed',String(i===index))
  })
  if(index===0){
   options('','sex',['Мужчина','Женщина'],true)
   range('Возраст','age',18,75)
   options('Тон кожи','skin',['Светлый','Песочный','Медный','Каштан','Тёмный'])
   options('Форма лица','face',['Овал','Круг','Скулы'],true)
  }else if(index===1){
   builds();range('Рост, см','height',150,207);range('Вес, кг','weight',47,151);range('Мускулатура','muscle',0,100)
  }else if(index===2){
   options('Цвет глаз','iris',['Карие','Голубые','Зелёные','Серые','Тёмные','Янтарные'])
   options('Глаза','eyes',['Круглые','Узкие','Миндальные'],true)
   options('Брови','brows',['Дугой','Тонкие','Прямые'],true)
   options('Нос','nose',['Маленький','Прямой','Широкий'],true)
   options('Губы','lips',['Обычные','Узкие','Полные'],true)
   options('Веснушки','freckles',['Нет','Есть'])
  }else if(index===3){
   options('','style',['Короткие','Кудри','Пучок','Длинные','Ёжик','Каре'],true)
   options('Цвет волос','hair',['Шатен','Рыжие','Блонд','Чёрные','Седые','Вишня','Изумруд'])
   if(!a.sex){
    options('Борода','beard',['Нет','Щетина','Густая'],true)
    options('Усы','moustache',['Нет','Тонкие','Пышные'],true)
   }
  }else{
   if(a.outfit===1){
    options('Курортный образ','dress',['Шорты','Платье'])
    options('Головной убор','cap',['Без кепки','Кепка'])
   }
   if(a.outfit===2)options('Спортивный образ','jacket',['Олимпийка','Ветровка'])
   if(a.outfit===3)options('Часы','watch',['Без часов','Надеть часы'])
   options('Цвет обуви','shoe',['Белый','Чёрный','Красный','Зелёный'])
   options('Очки','glasses',['Нет','Оправа','Круглые','Тёмные'],true)
   options('Аксессуары','extra',['Нет',null,'Серьги','Цепочка'],true)
  }
  fields.scrollTop=top;render()
 }
 footer.append(btn('Сохранить',()=>{
  prefs.avatar68=restore(a)
  prefs.build=a.weight>=128?3:a.weight>=100?2:a.muscle>=55?0:1
  prefs.look=[[3,0,1,2,2][a.skin],[0,1,2,0,3,1,0][a.hair],[4,3,1,5][a.outfit],[0,1,2,1,0,1][a.style]]
  done()
 },'u-save'));update()
}

// Optional cuts are local styling of the equipped set. No inventory or wallet writes.
const sets=['basic','beach','sport','formal','shirt']
const pieces=[
 ['Стартовый спортивный костюм',0,{},false],['Простая рубашка',4,{},false],['Футболка',1,{},false],['Брюки',3,{},false],
 ['Шорты',1,{dress:0},false],['Платье',1,{dress:1},false],['Спортивный костюм',2,{jacket:0},false],
 ['Курортный комплект',1,{dress:0},false],['Деловой костюм',3,{},false],['Ветровка',2,{jacket:1},false],
 ['Кеды',0,{shoe:2},false],['Часы',3,{watch:1},false],['Очки',0,{glasses:3},true],
 ['Украшения',0,{extra:3},true],['Кепка',1,{cap:1},true]
]
let styling=null
function catalog(rows,title,M,s,by){
 const wear=title==='Гардероб',car=title==='Гараж и транспорт',life=M.life349State(s)
 const details=el('details','r-catalog')
 const group=el('div','r-list'),summary=el('summary','',wear?'Вещи и аксессуары':car?'Другие виды транспорта':'Виды жилья')
 details.append(summary,el('small','',wear?'Цена указана за весь комплект. Фасон можно выбрать, когда комплект надет.':'Эскизы для просмотра. Купить их пока нельзя.'),group)
 const first=rows.querySelector('.u-grid, .u-card')
 if(first)first.before(details);else rows.append(details)
 // Catalog thumbnails are allocated only when requested.
 details.ontoggle=()=>{
  if(!details.open||group.children.length)return
  const items=wear?pieces:car?
    [['Велосипед','bike'],['Скутер','scooter'],['Седан','sedan'],['Бизнес-класс','business'],['Спортивный','sport'],['Лимузин','executive']]:
    [['Хостел',0],['Студия',1],['Пентхаус',2],['Вилла',3]]
  const current=all(rows,'button').find(b=>b.preview681?.view.mode==='outfit')?.preview681.a
  for(const [name,id,patch,close] of items){
   const b=el(wear?'button':'div','r-item')
   const stageBox=stage()
   if(wear){
    const target=all(rows,'button').find(t=>t.preview681?.a.kit===sets[id])
    const kit=M.life349Clothes[sets[id]],owned=life.clothes.includes(sets[id]),on=life.outfit===sets[id]
    const hero={...current,...target?.preview681?.a,dress:0,cap:0,watch:0,jacket:0,...patch}
    b.append(stageBox,el('strong','',name),el('small','',on?'Примерить':owned?'Надеть комплект':kit.price.toLocaleString('ru-RU')+' RC'))
    b.type='button'
    b.onclick=()=>{
     if(on){
      styling={...patch}
      by('Внешность').click()
      styling=null
     }else{
      target.click()
      const zone=rows.querySelector('.u-preview')
      if(zone){
       Studio68.show(zone,hero,pal,false,{mode:'studio',home:residence(life,s)})
       zone.querySelector('small').textContent='Примерка · '+name
       const confirm=all(rows,'button').find(n=>/^Подтвердить/.test(n.textContent))
      if(Object.keys(patch).length&&confirm){
       zone.after(el('small','','После подтверждения комплекта «'+kit.name+'» можно сохранить фасон.'))
       confirm.addEventListener('click',()=>{
        if(RW39.life349State(RELEXIA50.snapshot()).outfit!==sets[id])return
        const edit=all(rows,'button').find(n=>n.textContent==='Внешность')
        if(!edit)return
        styling={...patch}
        try{edit.click()}finally{styling=null}
       })
      }
      }
     }
    }
    group.append(b)
    Studio68.show(stageBox,hero,pal,close,{mode:'outfit'})
   }else{
    b.append(stageBox,el('strong','',name));group.append(b)
    Studio68.show(stageBox,defaults,pal,false,car?{mode:'car',car:id}:{mode:'home',atlas:'estate',home:id})
   }
  }
 }
}
function room(rows,life,s){
 const home=residence(life,s)
 if(!home)return
 const zone=rows.querySelector('.u-preview')
 if(!zone?.model)return
 const {hero,view}=zone.model
 const buttons=all(rows,'button')
 const night=buttons.find(b=>/^(Ночевать дома|Снять жильё на сутки)/.test(b.textContent))
 const order=buttons.find(b=>/^(Покраска|Панели|Кровать)/.test(b.textContent))
 const wardrobe=profileActions['Гардероб'],day=profileActions['Личный распорядок']
 const enter=btn('Войти',()=>toggle(!zone.classList.contains('r-inside')),'r-enter')
 zone.append(enter)
 function toggle(inside){
  zone.classList.toggle('r-inside',inside)
  enter.textContent=inside?'На улицу':'Войти'
  all(zone,'.r-object').forEach(b=>b.remove())
  if(!window.ResortArt70||inside)Studio68.show(zone,hero,pal,false,inside?{mode:'room',atlas:'interior',home:home-1,emotion:feelings(s)[0]}:view)
  if(!inside)return
  const object=(key,name,target,pos)=>{
   if(!target)return
   const b=btn(name,()=>target.click(),'r-object '+pos)
   b.prepend(icon(key));b.disabled=target.disabled
   zone.append(b)
  }
  if(home===2){
   if(order)object('settings',order.textContent.split(' · ')[0],order,'r-left')
   else if(!night?.disabled)object('day','Ночлег',night,'r-left')
  }else object('day',night?.disabled?'Оплачено':'Сон',night,'r-left')
  object('work','Шкаф',wardrobe,'r-right')
  if(home!==2)object('delivery','Еда',day,'r-fridge')
 }
}
const profileActions={}


function phone({go,close,paint}){
 let history=[],contacts=false,restore=null
 const body=()=>document.getElementById('rw389body')
 function back(){
  const f=history.pop()
  if(!f)return close()
  restore=f;paint(f.tab)
 }
 phoneBack=back
 function visit(from,to){
  if(from===to)return
  if(to==='home'){history=[];return}
  history.push({tab:from,scroll:body().scrollTop,expanded:all(body(),'details').map(e=>e.open)})
 }
 function render(d,root,tab,s,inbox,apps){
  guard()
  let home=tab==='home',header=d.querySelector('header')||d.firstElementChild,footer=d.lastElementChild
  d.classList.toggle('u-home',home)
  let prev=d.querySelector('.u-back')
  if(!prev){prev=btn('Назад',back,'u-back');prev.prepend(icon('back'));header.prepend(prev)}
  let cancel=d.querySelector('[data-phone=close]')||header.lastElementChild
  cancel.textContent='×';cancel.setAttribute('aria-label','Закрыть')
  const title=d.querySelector('#rw389name')
  if(home)title.textContent='RELEXIA'
  let unread=inbox.filter(a=>!a.read),latest=unread.find(a=>a.ask)||unread[0]||inbox[0]
  if(home){
   const grid=root.querySelector('.p389grid'),jobs=root.querySelector('[data-phone=jobs637]'),life=root.querySelector('[data-phone=life]')
   const colors=['#16ba8b','#477bea','#af75dd','#ee9725','#dc5377','#179e9d','#4384cf','#8c64d6','#328e79','#5789bd','#43557f','#dc7157']
   root.replaceChildren()
   if(latest){
    let note=btn('',()=>go('messages'),'u-note')
    note.append(icon('messages'),el('b','',latest.from),el('small','',unread.length?'Новых · '+unread.length:'Входящие'),el('span','',latest.text))
    root.append(note)
   }
   for(const [i,[id,_,label]] of apps.entries()){
    let b=grid.querySelector('[data-phone=app-'+id+']')
    if(!b)continue
    if(s.route701&&RW39.route701(s)!=='open'&&(['property','business'].includes(id)||!s.career.shifts&&['bank','map','ride','delivery','stay','personal'].includes(id))){b.remove();continue}
    // Early tabs route to available accounts, housing and jobs only.
    b.replaceChildren(icon(id),el('span','',({property:'Жильё',wallet:'Чеки',personal:'Жизнь',messages:'Чаты'})[id]||label));b.style.setProperty('--t',colors[i])
    if(id==='messages'&&unread.length)b.firstChild.append(el('b','u-badge',unread.length))
   }
   const friends=btn('Контакты',()=>{contacts=true;go('messages')})
   jobs.textContent='Смены';life.textContent='История'
   for(let b of [jobs,life]){let run=b.onclick;b.onclick=()=>{phoneOrigin=true;run()}}
   const dock=el('div','u-dock')
   ;[friends,jobs,life].forEach((b,i)=>{b.prepend(icon(['contacts','work','story'][i]));dock.append(b)})
   root.append(grid,dock)
  }else{
   if(tab==='messages'){
    const people=all(root,'details').find(x=>x.firstChild.textContent==='Друзья и знакомые')
    if(people&&contacts){people.open=true;root.prepend(people)}
    contacts=false
    contactArt(root,s)
    for(let article of all(root,'.p389card')){
     const name=article.querySelector('strong')
     if(!name)continue
     if(!name.querySelector('.r-portrait'))name.prepend(el('span','u-initial',name.textContent.charAt(0)))
     const answers=all(article,'button[data-phone^="choice-"],button[data-phone^="reply-"]')
     answers.forEach((b,i)=>{
      let pending=inbox.find(n=>n.ask&&b.dataset.phone.startsWith('choice-'+n.ask.id+'-'))
      if(pending&&typeof RW39!=='undefined'){
       const clone=el('div'),mock=btn('');mock.dataset.answer=b.dataset.phone.slice(('choice-'+pending.ask.id+'-').length);clone.append(mock)
       effects(clone,RW39,s,pending.ask);b.dataset.delta68=(mock.dataset.delta68||'').split(' · ').filter(effect=>{const amount=effect.match(/^[-+]([\d\s]+) RC$/);return !amount||!b.textContent.replace(/\s/g,'').includes(amount[1].replace(/\s/g,'')+'RC')}).join(' · ')
      }
      card(b,match(b.textContent,[14,28,20,22,26][i%5]),b.textContent,b.dataset.delta68,'line')
     })
    }
   }else{
    if(['stay','work','news','business','ride','map','delivery','personal'].includes(tab)){
     if(tab==='news'){
      const region=RW39.life349State(s).region,source=window.RWConfirm7095?.path(region);
      if(source){const frame=el('div','rw7116ForecastArt'),cover=el('img');cover.src=source;cover.alt=RW39.life349Regions[region].name+' · игровой прогноз';frame.append(cover);root.prepend(frame);window.RWLive7042?.attach(cover,source.split('/').pop().replace('.webp',''))}
      const facts=el('section','rw7116ForecastFacts'),data=RW39.world359Today(s),head=el('div','rw7116Weather'),score=el('div','rw7116Demand');
      head.append(el('small','','Погода сегодня'),el('strong','',data.weatherName+' · '+data.temp+' °C'));
      score.append(el('div','', 'Спрос '+Math.round(data.demand*100)+'%'),el('div','','Предложение '+data.offer+'%'));
      facts.append(head,el('p','rw7116Festival',data.event?data.event.name+' · до '+data.event.to+' числа':'Сегодня нет фестиваля в регионе.'),score,el('small','rw7116Note','Игровые события и погода.'));
      all(root,':scope>p:not([role=status]),:scope>small').filter(p=>p.tagName==='P'||p.textContent==='Все события и погода вымышлены.').forEach(p=>p.remove());root.querySelector('.rw7116ForecastArt')?.after(facts);if(!facts.isConnected)root.prepend(facts);
      for(const button of all(root,':scope>button'))button.classList.add('rw7116NewsAction');

     }else{const cover=art(({stay:'hotel',work:20,business:28,ride:17,map:'coast',delivery:23,personal:22})[tab]);cover.classList.add('u-scene');root.prepend(cover)}
    }
    all(root,'article').forEach((a,i)=>{
     if(tab==='property')a.classList.add('q69-plain')
    })
    for(const [i,b] of all(root,':scope > button').entries()){
     if(!b.children.length&&tab!=='news')card(b,match(b.textContent,[25,24,26,20,13][i%5]),b.textContent,'','line')
    }
   }
  }
  Resort70.phone(d,root,tab,s,go)
  if(restore){const f=restore;restore=null;all(root,'details').forEach((e,i)=>e.open=!!f.expanded[i]);root.scrollTop=f.scroll}
 }
 return {render,back,visit,contacts(){contacts=true;go('messages')},reset(){history=[];contacts=false;restore=null}}
}
function hotel(b,x,src){
 card(b,'coast',x.name,[x.region,x.status].filter(Boolean).join(' · '),'line')
 if(!src){b.querySelector('.u-art')?.remove();b.classList.add('q69-plain')}
 if(src){const a=b.querySelector('.u-art');a.replaceChildren();a.insertAdjacentHTML('beforeend',src)}
}
let resumePhone=null,officeHistory=[],officeCurrent=null,officeScroll=0
function afterOffice(fn){resumePhone=fn}
function finishOffice(){
 const fn=resumePhone;resumePhone=null;officeHistory=[];officeCurrent=null
 if(fn)fn()
}
function ledgerBack(){
 const item=officeHistory.pop(),root=document.getElementById('rw229main')
 if(!item)return root.querySelector('[data-e229=hide]')?.click()
 officeCurrent=item.tab;officeScroll=item.top
 root.querySelector('[data-e229="'+item.tab+'"]')?.click()
 root.scrollTop=item.top
 guard()
}
function office(root){
 const active=root.querySelector('button.active[data-e229^="tab-"]')
 if(!active||active.closest('.u-ledger'))return
 const row=active.parentNode,tab=active.dataset.e229
 guard()
 if(officeCurrent&&officeCurrent!==tab){officeHistory.push({tab:officeCurrent,top:officeScroll});officeScroll=0}
 officeCurrent=tab
 root.onscroll=()=>officeScroll=root.scrollTop
 const nav=el('details','u-ledger'),sum=el('summary','',active.textContent),bar=el('div','u-ledgerbar')
 active.hidden=true
 sum.append(el('small','',' Разделы ▾'))
 const prev=btn('Назад',ledgerBack,'u-back');prev.prepend(icon('back'))
 row.before(bar);bar.append(prev,nav);nav.append(sum,row)
 const photos={hotel:'hotel',bank:25,registry:24,portfolio:9,network:26,live:30,scene:'hall',guest:20,tour:14,build:27}
 for(let b of all(row,'button[data-e229^="tab-"]'))if(b!==active)b.prepend(art(photos[b.dataset.e229.slice(4)]||'coast'))
 root.scrollTop=officeScroll
}
function localContact(root,p,town){
 const summary=el('summary','',p.name+' · '+town),d=el('details','known681')
 summary.style.setProperty('--initial',JSON.stringify(p.name.charAt(0)))
 d.append(summary,el('p','','Познакомились в день '+p.metDay))
 root.append(d)
}
return {icon,cinema,localContact,reply,menu,phone,companion,scene681,preview681,profile,edit,restore,task,effects,hotel,office,afterOffice,finishOffice,money7092Panel}
})()

// Presentation only. The journal and all original engine events stay replayable.
const Meetings681=(()=>{
 const names={marina:/Марин[аеуойы]/,artem:/Арт[её]м/,denis:/Денис/,anna:/Анн[аеуойы]/,max:/Максим(?![ал])/,kristina:/Кристин[аеуойы]/,sergey:/Серге[йеяю]/,david:/Давид/}
 function met(s,id){
  if(s.route701&&['marina','artem','denis','sergey','sofia'].includes(id))return !!s.route701.contacts[id]
  if(!Object.hasOwn(names,id))return true
  const d=s.foundation?.done||{}
  // The legacy invitation writes an empty Denis score before his own trail scene.
  if(s.foundation?.npc?.[id]?.memory?.some(m=>id!=='denis'||m.id!=='adventure633.invitation'))return true
  if(['marina','artem','denis'].includes(id)&&d['pier.meet'])return true
  if(id==='marina')return !!s.personal632?.arrival
  const photo=d['life.lens']&&d['life.lens'].choice!=='pass'
  if(id==='artem')return !!(photo||s.adventure633?.invitation||d['friends.sea'])
  if(id==='denis')return !!(photo||s.adventure633?.trail||d['friends.road'])
  return false
 }
 const pier=s=>!!s.foundation?.done?.['pier.invite']||['marina','artem','denis'].every(id=>met(s,id))
 function visible(s,text){
  // The old engine uses a shared section title containing both possible names.
  // Check each actual option and its note. The neutral title is drawn by contactArt.
  const body=text.replace(/^Личная жизнь · Анна и Кристина /,'')
  return Object.keys(names).every(id=>!names[id].test(body)||met(s,id))
 }
 function inbox(s,M){
  const notes=(s.route701?.messages||[]).map(m=>({...m,from:m.from==='Сергей'?'Релекс':m.from,text:window.RWStoryScene7066?.mentorLine7092('guided701.interview',m.text)||m.text,mentor:true,read:!!m.read}))
  if(s.route701&&M.route701(s)!=='open')return notes
  return notes.concat(M.phone389Inbox(s).map(a=>({...a,text:Story69.prose(a.text),result:Story69.prose(a.result),ask:a.ask&&Story69.clean(a.ask)})).filter(a=>{
   if(a.ask?.id.startsWith('pier.')||/^(sent|ask)-pier\./.test(a.id))return pier(s)
   if(a.id==='contact')return true // native regional channel already requires a completed meeting
   if(a.storyId==='artem_invite')return met(s,'artem')
   if(a.ask?.people?.some(id=>!met(s,id)))return false
   return visible(s,[a.from,a.text,a.result,...(a.ask?.options||[]).map(o=>o.label)].join(' '))
  }))
 }
 return {met,pier,visible,inbox}
})()

// Admission for live commands. Historical event streams replay under their
// original rules so restoring a pre-69 journal cannot silently erase progress.
const Story69=(()=>{
 function owns(s){return Object.keys(s.econ229?.contracts||{}).length>0}
 function business(s){if(s.route701)return RW39.route701(s)==="open";return !!(owns(s)||s.biz379?.firms?.length||s.campaign73?.done||s.foundation?.done?.['money.start']||s.build289&&Object.keys(s.build289.projects||{}).length)}
 function hotels(s){return !!(owns(s)||s.campaign76?.done||s.campaign77||s.foundation?.done?.['big.direction']||s.foundation?.done?.['big.market']||s.foundation?.done?.['ind.end'])}
 function can(s,n){
  if(s.route701&&RW39.route701(s)!=='open')return false
  if(s['campaign'+n])return true
  if(n===72)return hotels(s)
  if(n===73)return !!(s.foundation?.done?.['life.arrival']||business(s)||Object.values(s.career?.counts||{}).some(v=>v>0))
  return !!s['campaign'+(n-1)]?.done
 }
 function allow(s,e){
  if(e?.t!=='story449')return true
  const n=/(7[2-9]|8[0-4])$/.exec(e.kind)
  if(n&&!can(s,+n[1]))return false
  if(e.kind==='personal632'&&e.id==='arrival'){
   // The guided campaign already decides when a meeting is available.
   // A previous regional trip must not block the displayed choices in a cafe.
   if(s.route701)return RW39.route701(s)==='marina';
   return !!(s.foundation?.done?.['life.arrival']&&s.life349?.exploreDay&&s.life349.region==='adler');
  }
  if(e.kind==='adventure633'||e.kind==='message635'&&e.id==='artem_invite')return Meetings681.met(s,'artem')
  if(e.kind==='choose636'&&String(e.id).startsWith('pier.'))return Meetings681.pier(s)
  if(e.kind==='start60'&&!business(s))return false
  if(e.kind==='social65'){
   const item=RW39.socialMenu(s).find(a=>a.id===e.id)
   return !!item?.enabled&&Meetings681.visible(s,[item.section,item.label,item.note].join(' '))&&item.id.split('.').every(id=>Meetings681.met(s,id))
  }
  return true
 }
 // Narration in old saves contains version notes. Clean presentation copies only.
 function prose(t){
  if(typeof t!=='string')return t
  return t.replace(/Глава \d+ откроется после следующего обновления\./g,'').replace(/Глава 10: .*?\. Обещаний/,'Обещаний')
   .replace('В следующей главе сравним его с фактом.','Позже сравним с фактом.')
   .replace(/расширенный режим главы\? Появятся 28 новых контекстных событий/,'больше встреч? Появятся новые ситуации')
   .replace(/с начала главы/gi,'за это время').replace(/после (начала|открытия) главы/gi,'Недавно')
   .replace(/за главу/g,'за этот период').replace(/после главы/g,'позже').replace(/новой главы/g,'новой истории')
   .replace(/с главой/g,'вместе с историей').replace(/глава завершена/gi,'история завершена')
   .replace(/Кампания завершена\. /g,'').trim()
 }
 function clean(e){const copy={...e,title:prose(e.title),lines:e.lines?.map(prose),result:prose(e.result),label:prose(e.label),...(e.options&&{options:e.options.map(o=>({...o,label:prose(o.label)}))})};const mentor=window.RWStoryScene7066?.mentorScene7092(copy)||copy;return window.RWStoryScene7066?.callPresentation7093(mentor)||mentor;}
 return {allow,can,business,hotels,prose,clean}
})()
