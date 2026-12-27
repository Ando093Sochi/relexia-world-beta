// Run from repository root with Node.js. Does not publish or commit anything.
const fs=require('node:fs');
const edits=[
  [
    "function walk637(focus=''){\n const s=S()",
    "function tripContinue637(focus=''){\n const available=M.foundationView(S()).available;\n const next=available.find(e=>e.id===focus)||available.find(e=>e.id==='trip.resort')||available.find(e=>e.id.startsWith('trip.')&&e.type==='main')||available.find(e=>e.id.startsWith('trip.'));\n if(next)return foundationBoard(false,next.id);return lifeStory();\n}\nfunction tripHotels637(back=lifeStory){\n if(!S().season53&&S().journey330?.path&&(!S().route701||M.route701(S())==='open'||S().career.shifts))act({t:'season53',day:S().day});\n const s=S(),r=today().region;\n sheet('Отели · '+M.life349Regions[r].name,'Выбирай гостиницу в текущем районе. Осмотр бесплатный.');\n const keys=Object.keys(M.econ229Data).filter(k=>region(k)===r);\n for(const k of keys){\n  const name=M.econ229Data[k].name,b=add(name,()=>tripHotel637(k,back),'rw57row');\n  if(sites[k]?.[5].front)b.innerHTML=art(sites[k][5].front)+'<span><b>'+name+'</b><small>Номера и услуги</small></span>'+glyph('next',16);\n }\n if(!keys.length)para('В этом районе нет гостиниц в каталоге.');\n add('Продолжить задание',back,primary);\n}\nfunction tripHotel637(k,back=lifeStory){\n const s=S(),r=today().region;if(region(k)!==r)return tripHotels637(back);\n const name=M.econ229Data[k].name,stay=s.journey330?.lastStay,here=stay?.day===s.day&&stay.hotel===k&&stay.room;\n sheet(name,M.life349Regions[r].name+' · '+(here?'Ты уже заселён':'Осмотр гостиницы'));\n const cover=sites[k]?.[5]?.[here?'room':'front'];\n if(cover){const box=el('div','q69-hotel');box.innerHTML=art(cover);rows.append(box)}\n if(here){\n  para('Номер № '+stay.room+' · проживание оплачено.');\n  for(const key of ['restaurant','spa','pool']){\n   if(!M.journey339Offers(s,k).includes(key)||stay.services.includes(key))continue;\n   const q=M.journey339Services[key];\n   add(q.name+' · '+fmt(q.price),()=>personalConfirm(q.name,q.price,()=>{if(event('journey339','service',{service:key}))tripHotel637(k,back)},()=>tripHotel637(k,back),{region:r,location:name}),primary,s.cash<q.price);\n  }\n }else if(M.life349Night(s))para('Сегодня ночлег уже оплачен. Можно осмотреть отель без повторной оплаты.');\n else{\n  const room=M.journey339Rooms(s,k)[0],fee=room?M.journey339Quote(s,k,room):null;\n  if(fee!=null)add('Посмотреть номер № '+room+' · '+fmt(fee),()=>{\n   sheet('Номер · '+name,'№ '+room+' · '+fmt(fee)+' за ночь');\n   const pic=sites[k]?.[5]?.room;if(pic){const box=el('div','q69-hotel');box.innerHTML=art(pic);rows.append(box)}\n   para('Оплата только после подтверждения. Услуги оплачиваются отдельно.');\n   add('Заселиться · '+fmt(fee),()=>{if(event('journey339','roomStay',{hotel:k,room}))tripHotel637(k,back)},primary,S().cash<fee);\n   add('Назад к отелю',()=>tripHotel637(k,back));\n  },primary);\n  else para('Свободных номеров нет.');\n }\n add('Продолжить задание',back,primary);add('Другие отели района',()=>tripHotels637(back));\n}\nfunction tripWalkDone637(focus){\n const r=M.life349Regions[today().region];\n sheet('Прогулка завершена',r.name);\n const source=window.RWConfirm7095?.path(today().region);\n if(source){const im=el('img');im.src=source;im.alt=r.spot;im.style.cssText='width:100%;height:auto;border-radius:14px';rows.append(im)}\n para('Ты осмотрелся. Можно продолжить путешествие или выбрать гостиницу в этом районе.');\n add('Продолжить задание',()=>tripContinue637(focus),primary);add('Выбрать отель',()=>tripHotels637(()=>tripContinue637(focus)));\n}\nfunction walk637(focus=''){\n if(typeof focus!=='string')focus='';\n const s=S()"
  ],
  [
    "if(focus&&M.foundationView(S()).available.some(e=>e.id===focus))foundationBoard(false,focus);else lifeStory()",
    "if(focus.startsWith('trip.'))tripWalkDone637(focus);else if(focus&&M.foundationView(S()).available.some(e=>e.id===focus))foundationBoard(false,focus);else lifeStory()"
  ],
  [
    "add('Гостиницы',pickHotel,'',false,root);add('Назад',lifeStory,'',false,root)",
    "add('Гостиницы',()=>tripHotels637(()=>focus.startsWith('trip.')?tripContinue637(focus):lifeStory()),'',false,root);add('Назад',()=>focus.startsWith('trip.')?tripContinue637(focus):lifeStory(),'',false,root)"
  ],
  [
    "add('Отели · '+name(r),nearby)\n   if(!M.life349Night(s))add('Номер и услуги отеля',housing637)\n   if(s.life349.exploreDay!==s.day)add(name(r)+' · прогулка',walk637,primary)",
    "add('Отели · '+name(r),()=>tripHotels637(()=>tripContinue637(e?.id)))\n   if(!M.life349Night(s))add('Номер и услуги отеля',()=>tripHotels637(()=>tripContinue637(e?.id)))\n   if(s.life349.exploreDay!==s.day)add(name(r)+' · прогулка',()=>walk637(e?.id||'trip.depart'),primary)"
  ],
  [
    "housing:['Посмотреть жильё',()=>housingHub()]",
    "housing:['Посмотреть жильё',()=>h.id.startsWith('trip.')?tripHotels637(()=>tripContinue637(h.id)):housingHub()]"
  ],
  [
    "walk:['Пойти на прогулку',()=>walk637()]",
    "walk:['Пойти на прогулку',()=>walk637(h.id.startsWith('trip.')?h.id:'')]"
  ],
  [
    "story-scene7066.js?v=7118",
    "story-scene7066.js?v=7119-tripfix"
  ],
  [
    "resort70.js?v=7118",
    "resort70.js?v=7119-tripfix"
  ]
];
function patch(source,edits){for(const [a,b] of edits){if(source.split(a).length!==2)throw new Error('Expected exactly one occurrence: '+a.slice(0,100));source=source.replace(a,b);}return source;}
function checkWalk(source){const buttons=[],stub=()=>({append(){},style:{}});const w=source.slice(source.indexOf("function walk637("),source.indexOf("\nfunction legacy637("));new Function("S","today","M","window","sheet","el","rows","add","pickHotel","lifeStory","tripHotels637","tripContinue637","primary",w+"\nwalk637('trip.depart');")(()=>({day:1,life349:{exploreDay:1}}),()=>({region:"mountain"}),{life349Regions:{mountain:{name:"Красная Поляна",spot:"Горная прогулка"}}},{},()=>{},stub,{append(){}},(label,fn)=>buttons.push({label,fn}),()=>buttons.push("global"),()=>buttons.push("story"),()=>buttons.push("local"),()=>buttons.push("continue"),"primary");buttons.find(x=>x.label==="Гостиницы").fn();return buttons.at(-1);}
const path='play-next/index.html';
const before=fs.readFileSync(path,'utf8');
let after=patch(before,edits);
after=after.replace('inside68.js?v=7116','inside68.js?v=7119-tripfix').replaceAll('71.18','71.19');
after=after.replace('</head>','<script defer src="replay17-7119.js"></script></head>');
after=after.replace("walk:['Пойти на прогулку',()=>walk637(h.id.startsWith('trip.')?h.id:'')]","walk:['Пойти на прогулку',()=>walk637(h.id==='test.road'?'trip.depart':h.id.startsWith('trip.')?h.id:'')]");
after=after.replace("travel:['Карта и транспорт',()=>travel()]","travel:[['test.road','trip.start'].includes(h.id)&&today().region==='mountain'?'Другой район · карта':'Карта и транспорт',()=>travel()]");
// Do not send an already-arrived traveler back to a general hotel/map screen.
after=patch(after,[
 ["const arrived=()=>focus?(M.foundationView(S()).available.some(e=>e.id===focus)?foundationBoard(false,focus):walk637(focus)):lifeStory();","const arrived=()=>focus.startsWith('trip.')?tripContinue637(focus):focus?(M.foundationView(S()).available.some(e=>e.id===focus)?foundationBoard(false,focus):walk637(focus)):lifeStory();"],
 ["const button=add(label,()=>ride637(id),primary);","const button=add(q.ready?label:'Маршрут · '+name(id),()=>ride637(id,e?.id||'trip.depart'),primary);"],
 ["add('Выбрать гостиницу',pickHotel);if(M.life7017View(S()))","add('Выбрать гостиницу',()=>tripHotels637(housingHub));if(M.life7017View(S()))"]
]);
if(checkWalk(before)!=='global'||checkWalk(after)!=='local')throw new Error('Walk hotel regression');
let count=0;for(const m of after.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(/\bsrc=/.test(m[1])||(/\btype=/.test(m[1])&&!/javascript/.test(m[1])))continue;new Function(m[2]);count++;}
fs.writeFileSync(path,after);
const sw='play-next/sw.js';let cache=fs.readFileSync(sw,'utf8');cache=cache.replaceAll('7118-evening','7119-tripfix').replaceAll('story-scene7066.js?v=7118','story-scene7066.js?v=7119-tripfix').replaceAll('resort70.js?v=7118','resort70.js?v=7119-tripfix');cache=cache.replaceAll('inside68.js?v=7116','inside68.js?v=7119-tripfix').replace('const assets=[','const assets=["./replay17-7119.js",');fs.writeFileSync(sw,cache);
const manifest='play-next/mobile-release.json',release=JSON.parse(fs.readFileSync(manifest,'utf8'));release.uiVersion='71.19';release.title='71.19 · Маршрут и повтор задания';release.variant=release.variant.replace('7118-evening','7119-tripfix');fs.writeFileSync(manifest,JSON.stringify(release)+'\n');
console.log('Route regression passed; inline scripts parsed: '+count);
