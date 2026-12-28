window.ResortArt70=true
// 70 · The portrait layer only renders state and binds existing game actions.
const Resort70=(()=>{
'use strict'
let facade=()=>''
const $=(n,q)=>n.querySelector(q), list=(n,q)=>Array.from(n.querySelectorAll(q))
function node(t,c,text){const n=document.createElement(t);n.className=c;if(text!=null)n.textContent=text;return n}
const div=(c,t)=>node('div',c,t)
function button(c,t,fn){const b=node('button',c,t);b.type='button';b.onclick=fn;return b}
function art(key,c=''){const im=new Image();im.className='p70img '+c;im.alt='';im.src=key==='mentors'?'art/p70-mentors7040.webp':'art/p70-'+key+'.webp';return im}
const fmt=n=>n.toLocaleString('ru-RU')+' RC'
const icon=k=>Inside68.icon(k)
const live=()=>RELEXIA50.snapshot()
const faceKey='rw70-expression'
function read(){try{return JSON.parse(localStorage['rw50-look']||'{}').avatar68||{}}catch{return {}}}
function mood(){try{return Math.max(0,Math.min(+localStorage[faceKey]||0,2))}catch{return 0}}
const outfits=['basic','beach','sport','formal','shirt']
function model(s,fit,sex,pose){
 const a=read(),life=RW39.life349State(s)
 const age=(a.age||21)+Math.floor(Math.max(0,s.day-1)/365)
 const years=age-21, shifts=Object.values(s.career?.counts||{}).reduce((a,b)=>a+b,0)
 const owner=Story69.business(s)
 const index=outfits.indexOf(fit||life.outfit),heavy=(a.weight||0)>=120
 const late=owner&&years>=15&&shifts>=20
 const suit=heavy&&owner?7:late?(years>=22&&shifts>=120?7:6):5
 const well=RW39.personal399State(s),expression=pose??(well.food<=24||well.energy<=24||well.mood<=25?2:mood()),female=sex??a.sex??0
 const rig=!!life.wardrobe7090||index===3&&age<36&&!female;
 const idx=index===3&&rig&&!female?0:index===4?(female?4:8):index===3?suit:index===1?2:index===2?1:expression===1?1:0
 return {idx,age,shifts,female,expression,index,late,suit,rig,state:s}
}
// The atlas boundaries are artwork coordinates, independent of resolution.
function figure(m,i=m.idx,zoom=false){
 const v=div('p70actor'+(zoom?' p70zoom':''));
 if(i===8&&!m.female){const shirt=art('shirt7087');shirt.alt='Герой в купленной белой рубашке и старых спортивных брюках';shirt.style.cssText='width:100%;height:100%;left:0;top:0;object-fit:contain!important';v.dataset.frame=i;v.dataset.sex=0;v.append(shirt);return v}
 const im=art(m.female?'woman':'man')
 const split=m.female?50:47.55
 im.style.cssText='width:402%;height:'+(10050/(i<4?split:100-split))+'%;left:'+(-.25-i%4*100.5)+'%;top:'+(i<4?-.24:-.24-100.5*split/(100-split))+'%'
 v.dataset.frame=i;v.dataset.sex=m.female
 v.append(im)
 return v
}
function plate(b,k,label,sub,glyph){
 b.className+=' p70card'
 const note=div('p70cap')
 const title=div('p70label',label)
 if(sub)title.append(node('span','p70sub',sub))
 note.append(icon(glyph||'work'),title,node('span','chev70','›'))
 b.replaceChildren(typeof k==='string'?art(k):k,note)
 return b
}
function titlebar(t,glyph){
 const a=div('p70title',t)
 a.prepend(icon(glyph));return a
}

// Use the actual resort bar configuration. Keep map markup and its assets isolated.
function chrome(root,s,section,close){
 const target=document.getElementById('rwResort')?.shadowRoot
 if(!target?.querySelector('.top'))return
 let shell=$(root,':scope>.p70chrome')
 if(!shell){shell=div('p70chrome');shell.attachShadow({mode:'open'});root.append(shell)}
 const shadow=shell.shadowRoot,header=$(target,'.top').parentElement.cloneNode(true),nav=$(target,'nav').cloneNode(true)
 const style=node('style','',Array.from(target.querySelectorAll('style'),x=>x.textContent).join('\n')+`
 :host{inset:0!important;position:absolute!important;z-index:7!important;pointer-events:none;background:transparent!important}
 header,nav{position:absolute!important;left:0;right:0;width:100%;pointer-events:auto}
 header{top:0;height:var(--upper)!important;display:flex;flex-direction:column;justify-content:center;padding:0!important}
 .ui7040brand{height:22px!important;min-height:22px!important;flex:0 0 22px}
 .top{height:auto!important;flex:1 1 auto;min-height:0!important;gap:3px!important;padding-top:1px!important;padding-bottom:0!important}
 .clock{height:25px!important;flex:0 0 25px;min-height:0!important;padding:0 6px!important}
 .user i{border-radius:50%;overflow:hidden;width:clamp(30px,10vw,43px)!important;height:auto!important;aspect-ratio:1;background-size:cover!important;position:relative}
 .user span{min-width:0}.user b{font-size:clamp(10px,2.9vw,13px)!important;line-height:1.15;white-space:normal!important;overflow-wrap:anywhere}
 .center strong{font-size:clamp(9px,2.8vw,13px)!important}
 nav{bottom:0;height:var(--lower)!important;padding:4px 5px max(5px,env(safe-area-inset-bottom))!important}
 nav button{min-height:0!important;height:100%!important;padding:1px!important;gap:3px!important}
 @media(max-height:650px){header .clock{display:none!important}.top{height:100%!important}nav svg{height:18px}}
 `)
 refreshCare(s,header);const name=s.route701?.employment702?.profile?.name,userName=$(header,'.user b');if(name&&userName)userName.textContent=name;const money=$(header,'.wallet b');money.textContent=s.cash.toLocaleString('ru-RU')
 money.style.fontSize=money.textContent.length>11?'11px':'15px'
 $(header,'.wallet').setAttribute('aria-label','Кошелёк '+fmt(s.cash))
 const id=$(header,'.user i'),m=model(s)
 const a=read(),young=m.rig&&!m.female&&m.age<31&&(!Object.keys(a).length||a.sex===0&&a.hair===0&&a.style===1&&a.beard===0&&a.skin===1&&a.face===2);
 if(young){const im=art('wardrobe7090-face');im.src='art/wardrobe7090-face.webp';im.alt='';im.style.cssText='position:absolute;width:100%;height:100%;object-fit:contain;inset:0';id.replaceChildren(im)}
 else {const im=figure(m).firstChild;
 im.style.cssText='position:absolute;width:795%;height:auto;max-width:none;left:'+(-50-m.idx%4*199)+'%;top:'+((m.idx<4?0:-1)*(m.female?795:378)-(m.female?134:4))+'%';
 if(id.dataset.starter!=='true')id.replaceChildren(im)}
 list(nav,'button').forEach(b=>b.classList.toggle('gold',b.dataset.a===section))
 shadow.replaceChildren(style,header,nav)
 const navigate=e=>{
  const k=e.composedPath().find(n=>n?.matches?.('button[data-a]'))?.dataset.a
  if(!k)return
  e.preventDefault();e.stopPropagation()
  if(typeof target.host.routeAction7040==='function')target.host.routeAction7040(k)
  else{close();if(k!=='map')$(target,'[data-a="'+k+'"]')?.click()}
 }
 // Bind to new cloned nodes, not an unsupported ShadowRoot onclick property.
 header.addEventListener('click',navigate)
 nav.addEventListener('click',navigate)
}
function refreshCare(s,only){
 const p=RW39.personal399State(s),view=document.getElementById('rwResort')?.shadowRoot,roots=only?[only]:[view,...Array.from(document.querySelectorAll('.p70chrome'),x=>x.shadowRoot)].filter(Boolean);
 for(const root of roots)for(const [id,k,t] of [['careFood','food','Сытость'],['careRest','energy','Энергия'],['careMood','mood','Настроение']])for(const b of root.querySelectorAll('[data-a="'+id+'"]')){
  const v=p[k];b.classList.toggle('low',v<=35&&v>15);b.classList.toggle('critical',v<=15);b.setAttribute('aria-label',t+' '+v+' из 100');b.querySelector('b').textContent=v;b.querySelector('i').style.setProperty('--v',v+'%')
 }
 const money=s.cash.toLocaleString('ru-RU'),short=fmt(s.cash).length>13?new Intl.NumberFormat('ru-RU',{notation:'compact',maximumFractionDigits:1}).format(s.cash):money;
 for(const root of roots){const wallet=root.querySelector('.wallet b');if(wallet){wallet.textContent=short;wallet.closest('.wallet')?.setAttribute('aria-label','Кошелёк '+fmt(s.cash));}}
}
function landscape(parent,s,m,kind='arrival'){
 const field=div('p70land')
 const base=kind==='shift'?kind:m.idx===0&&!m.female&&kind==='arrival'?'arrival':null
 if(base&&!m.female&&!m.rig)field.append(art(base,'p70scene'))
 else{
  const bg=m.index===3&&m.idx>=5?'bank':kind==='shift'?'desk':kind==='wardrobe'?'closet':'coast'
  if(m.rig&&kind!=='shift'){const stage=div('p70actor w7090profile');field.classList.add('w7090profileBackdrop');field.append(stage);const a=read();requestAnimationFrame(()=>{if(stage.isConnected)Wardrobe7090.renderAvatar(stage,s,{avatar68:Object.keys(a).length?a:null},RW39.wardrobe7090View(s).equipped,RW39,true,{sex:m.female})})}else field.append(art(bg,'p70far'),figure(m,kind==='shift'?3:m.idx))
 }
 parent.prepend(field)
 return field
}
function life(rows,s){
 const state=RW39.life349State(s),m=model(s),p=RW39.personal399State(s)
 const buttons=list(rows,'.r-tool'),more=$(rows,':scope>details')
 const screen=div('p70screen p70life'),rail=div('p70rail'),tools=div('p70tools')
 const get=i=>buttons[i]
 const night=RW39.life349Night(s)
 const home=state.homes?.length?'Своё жильё':night?'Ночь оплачена':'Подобрать жильё'
 const companion=Inside68.companion(s)
 const role=s.career.role&&RW39.careerRole(s.career.role)?.name
 const car=state.car&&RW39.life349Cars[state.car.id]?.name
 const items=[[1,'Жильё',home,night?'flat':state.homes?.length?'house':'room','home'],[2,'Гараж',car||'Выбрать транспорт',state.car?.id==='compact'?'compact':'car','ride'],[0,'Гардероб',state.wardrobe7090?'Свой образ':RW39.life349Clothes[state.outfit].name,'closet','delivery'],[3,'Встречи',companion?RW39.foundationView(s).profiles[companion].name:'Личная жизнь',companion==='marina'?'date':'friends','personal'],[4,'Карьера',role||'Найти смену','desk','work']]
 for(const [i,t,a,k,g]of items)rail.append(plate(get(i),k,t,a,g))
 for(const [i,k]of [[7,'contacts'],[6,'day'],[5,'story']]){
  const b=get(i);b.className='r-tool p70shortcut';b.replaceChildren(icon(k),node('span','',b.getAttribute('aria-label').replace('Личный распорядок','Мой день').replace('Обучение и навыки','Навыки')));tools.append(b)
 }
 const stats=div('p70stats')
 for(const [g,t,num] of [['delivery','Сытость',p.food],['charge','Энергия',p.energy],['personal','Настроение',p.mood]]){
  const n=div('p70stat'),bar=node('progress','');bar.max=100;bar.value=num
  n.append(icon(g),div('',t),node('b','',num),bar);stats.append(n)
 }
 const world=landscape(screen,s,m);
 if(!m.female&&RW39.wardrobe7090IsStarter(s)&&m.age<30&&p.food<=24&&!m.rig){world.replaceChildren(art('hungry7074','p70scene'))}
 for(const [k,v] of [['food',p.food],['energy',p.energy],['mood',p.mood]]){const i=['food','energy','mood'].indexOf(k),tile=stats.children[i];tile.classList.toggle('care7074Low',v<=35);tile.classList.toggle('care7074Critical',v<=15);tile.setAttribute('role','button');tile.tabIndex=0;const route=()=>document.getElementById('rwResort')?.routeAction7040(k==='food'?'careFood':k==='energy'?'careRest':'careMood');tile.onclick=route;tile.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();route()}}}
 if(p.food<=35||p.energy<=35||p.mood<=35){const msg=div('care7074Bubble',p.food<=35?'Я жрать хочу!':p.energy<=35?'Надо передохнуть…':'Что-то настроение упало…');world.append(msg)}

 screen.dataset.outfit=state.outfit
 if(companion)get(3).dataset.pick='partner'
 if(state.car){get(2).dataset.pick='car';get(2).dataset.vehicle=state.car.id}
 if(state.car)world.append(div('p70ride',car))
 screen.append(stats,rail,tools)
 rows.replaceChildren(screen)
 if(more)rows.append(more)
}
function modeButtons(rail,active,select,names){
 const bar=div('p70modes')
 names.forEach((v,i)=>{
  const b=button('',v,()=>{list(bar,'button').forEach((a,j)=>a.setAttribute('aria-pressed',j===i));select(i)})
  b.setAttribute('aria-pressed',i===active);bar.append(b)
 })
 rail.append(bar);return bar
}
function storePose(x){try{localStorage.setItem(faceKey,x)}catch{}}
function edit(rows,prefs,life,done){
 const s=live(),a=prefs.avatar68||{age:21,weight:61,sex:0}
 let sex=a.sex,expression=mood()
 const screen=div('p70screen p70fit u-edit'),rail=div('p70rail')
 const draw=()=>{
  $(screen,'.p70land')?.remove()
  const m=model(s,RW39.life349State(s).outfit,sex,expression)
  landscape(screen,s,m,'wardrobe')
 }
 modeButtons(rail,sex,x=>{sex=x;draw()},['Мужчина','Женщина'])
 rail.append(div('p70hint','Образ'))
 const face=div('p70pose')
 for(let i=0;i<3;i++){
  const b=button('',null,()=>{expression=i;draw();refresh()})
  face.append(b)
 }
 function refresh(){
  list(face,'button').forEach((b,i)=>{
   b.setAttribute('aria-pressed',i===expression)
   plate(b,figure({female:sex},i,true),['Спокойствие','Улыбка','Уверенность'][i],'',['day','personal','story'][i])
  })
 }
 rail.firstChild.addEventListener('click',refresh)
 rail.append(face,button('p70gold u-save','Сохранить',()=>{prefs.avatar68=Inside68.restore({...a,sex});storePose(expression);done()}))
 screen.append(rail);draw();refresh();rows.replaceChildren(screen)
}
function wardrobe(rows,s){
 const state=RW39.life349State(s),m=model(s)
 const buttons=list(rows,'button').filter(b=>b.preview681?.view.mode==='outfit')
 if(buttons.length!==outfits.length)return
 const screen=div('p70screen p70ward'),rail=div('p70rail'),looks=div('p70looks')
 const edit=list(rows,'button').find(b=>b.textContent==='Внешность'),back=list(rows,'button').find(b=>b.textContent==='Вернуться')
 let pick=m.index,expression=m.expression
 const save=button('p70gold','Сохранить образ',()=>{
  if(pick===m.index){storePose(expression);$(rows.closest('.sheet'),'.u-back').click()}
  else buttons.find(b=>b.dataset.wardrobeKit===outfits[pick])?.click()
 })
 function draw(){
  $(screen,'.p70land')?.remove()
  landscape(screen,s,model(s,outfits[pick],m.female,expression),'wardrobe')
  list(looks,'button').forEach((b,i)=>b.setAttribute('aria-pressed',i===pick))
  const id=outfits[pick],owned=state.clothes.includes(id)
  save.textContent=pick===m.index?'Сохранить образ':owned?'Надеть':'Купить за '+fmt(RW39.life349Clothes[id].price);save.disabled=!owned&&s.cash<RW39.life349Clothes[id].price
 }
 for(let i=0;i<outfits.length;i++){
  const id=outfits[i],item=RW39.life349Clothes[id]
  const b=button('',null,()=>{pick=i;draw()})
  const preview=model(s,id,m.female,expression);plate(b,figure(preview,preview.idx,true),item.name,i===m.index?'На мне':state.clothes.includes(id)?'В шкафу':fmt(item.price),'delivery')
  looks.append(b)
 }
 rail.append(div('p70hint','Личная одежда сохраняется. Рабочая форма выдаётся отелем на смену бесплатно.'),looks)
 if(edit){edit.className='p70edit';edit.replaceChildren(icon('contacts'),'Внешность');rail.append(edit)}
 if(back){back.className='p70edit';rail.append(back)}
 screen.append(rail,save)
 draw();rows.replaceChildren(screen)
}

function tileKind(t){
 for(const [r,a] of [
  [/горничн|хаусмен/,'maid'],[/официант|повар|еда|поесть/,'waiter'],[/ваканс|работ|смен|заработ/,'job'],[/празд|встреч|друз|общен/,'friends'],[/жиль|комнат|снять|отдых|домой/,'room'],[/банк|счёт|платеж/,'bank'],[/бухгалтер|отчёт|долг|обязательств/,'debt'],[/земл|участ|строит|проект/,'garden'],[/капитал|деньг|кошел/,'savings'],[/предприят|бизнес|дело/,'deal'],[/день|ночь/,'flat'],[/карьер|обучен|команд/,'staff'],[/администрат|номер|отел/,'desk'],[/одежд|образ/,'closet'],[/начать|поезд|гуля|Адлер/,'coast']
 ])if(r.test(t.toLowerCase()))return a
 return 'coast'
}
function jobList(rows,s){
 const all=list(rows,'button.u-card')
 const defs=all.filter(b=>/RC/.test(b.textContent))
 if(!defs.length)return
 const screen=div('p70screen p70jobs'),rail=div('p70rail'),m=model(s)
 landscape(screen,s,m,'shift')
 const more=div('p70below')
 let first=all.find(b=>/Вступить/.test(b.textContent))
 for(const b of defs){
  const n=$(b,'strong')?.textContent||b.textContent,sub=$(b,'small')?.textContent
  const high=/администратор|горничная|официант/i.test(n)
  ;(high?rail:more).append(plate(b,tileKind(n),n,sub,'work'))
 }
 if(first){
  first.className='p70gold'
  first.replaceChildren('Вступить в команду')
  first.setAttribute('aria-label','Вступить в команду бесплатно')
  rail.append(first)
 }
 screen.append(rail)
 rows.prepend(screen)
 screen.after(more)
 for(const x of list(rows,'.u-grid:empty'))x.remove()
}
// Only these verified personal stills actually show the early hero's old
// dark tracksuit or a purchased shirt. When a different outfit is equipped,
// use the real setting in first person instead of silently changing clothes.
function wardrobeScene7087(s,selected,title,body){
 if(!selected||selected.story7120||body?.dataset.morningAsset)return selected;
 const fit=RW39.wardrobe7090IsStarter(s)?'basic':RW39.wardrobe7090IsShirt(s)?'shirt':RW39.life349State(s).wardrobe7090?'custom':RW39.life349State(s).outfit;
 const asset=selected.asset;
 if(asset==='story81-denis.webp'&&fit!=='shirt'&&fit!=='formal')return {...selected,key:'meeting',asset:'denis7113.webp',caption:'Денис · обсуждение планов за столом'};
 if(asset==='nikita7117.webp'&&fit!=='basic')return {...selected,asset:'nikita7117-pov.webp',caption:'Никита · обсуждение обучения от первого лица'};
 if(body?.dataset.foundation==='scale.finance'&&asset==='call7093-denis-detail.webp'&&fit!=='basic')return {...selected,key:'bank',asset:'p70-bank.webp',caption:'Денис · звонок о финансировании · вид от первого лица'};
 if(asset==='story81-budget-lexi.webp'&&fit==='basic')return {...selected,key:'phone',asset:'day7071-lexi.webp',caption:'Лекси · видеозвонок о бюджете'};
 const uniform=/^story81-(?:desk-lexi|desk-relex|audit|checkout|irina|inspection|sergey)\.webp$/.test(asset);
 if(uniform&&RW39.employment702View(s)?.finished!==false)
  return {...selected,caption:selected.caption+' · выданная рабочая форма'};
 const tracksuit=/^(?:social7103-|day7071-|story81-(?:budget-relex|artem|bills|cafe|david|frames|kristina|marina|max|road|route|sunset)|friends7072|sketch7072|sofia7072|p70-(?:arrival|phone|youth)|e702-020)/.test(asset);
 const purchased=/^story81-(?:budget-lexi|anna|denis)\.webp$/.test(asset);
 if((tracksuit&&fit!=='basic')||(purchased&&fit!=='shirt'&&fit!=='formal')){
  const setting={phone:'coast.webp',home:'room68.webp',room:'room68.webp',bank:'p70-bank.webp',date:'mobile7120.webp',dinner:'mobile7120.webp',work:'work706-office.webp',office:'office706-accounts.webp',hotel:'../photos/ritsa7040-hall.webp',sea:'week7018-park.webp',road:'coast.webp',arrival:'coast.webp',city:'week7018-park.webp',meeting:'week7018-park.webp'}[selected.key]||'coast.webp';
  return {...selected,asset:setting,caption:selected.caption+' · вид от первого лица'};
 }
 return selected;
}
function storytelling(rows,title,s,f){
 const body=$(f,'.q69-body'),stage=$(f,'.u-stage'),m=model(s)
 const text=$(body,'.q69-text')?.textContent||'',name=$(body,'.q69-name')?.textContent
 const buttons=list(f,'.q69-choice')
 const club=title==='Бизнес'
 const offer=stage.classList.contains('q69-photo')
 f.className+=' p70story'
 // The old cinematic crop stretched square avatar atlases behind the speech panel.
 // All regular conversations now use a compact, complete composition, never a pasted hero silhouette.
 if(!offer&&club){
  const rail=div('p70rail')
  f.classList.add('p70screen',club?'p70business':'p70start')
  const key=m.late&&m.suit===7&&!m.female?'office':m.female?'bank':Story69.business(s)?'proposal':'interview'
  const view=div('p70biz');view.append(art(key));stage.replaceWith(view)
  const bubble=$(f,'.q69-bubble')
  if($(f,'.q69-pair'))$(bubble,'.q69-name').textContent='Новая жизнь'
  f.prepend(bubble)
  for(const b of buttons){
   const t=b.getAttribute('aria-label'),k=tileKind(t)
   let g={job:'work',room:'home',friends:'personal',bank:'bank',debt:'news',coast:'map',garden:'property',flat:'day',savings:'wallet'}[k]||'work'
   rail.append(plate(b,k,t,b.dataset.delta68,g))
  }
  $(body,'.q69-choices')?.remove()
  f.append(rail)
  f.after(body)
  return
 }
 f.classList.add('rw7063cinema');
 if(offer){f.classList.add('p70deal');stage.classList.add('rw7063stage');
  // Protected hotel and development art is a real image, not a crop of a CSS background.
  const source=$(stage,'[role=img]'),match=source?.style.backgroundImage.match(/^url\(["']?([^)"']+)["']?\)$/);
  if(match&&/^(?:art\/ost-overview|photos\/(?:hall|front|standard))\.webp$/.test(match[1])){const photo=node('img','p70img rw7063sceneArt');photo.src=match[1];photo.alt=source.getAttribute('aria-label')||'Объект';source.replaceWith(photo)}
  return}
 const speakerId=({Лекси:'lexi',Релекс:'relex',Марина:'marina',Артём:'artem',Денис:'denis',Анна:'anna',Максим:'max',Кристина:'kristina',Сергей:'sergey',Давид:'david'})[name];
 const who=speakerId||f.dataset.who,place=+f.dataset.place,mentor=['lexi','relex'].includes(who)||['Лекси','Релекс'].includes(name);
 stage.className='p70portrait rw7063stage';
 const selected=body.dataset.morningAsset?{asset:body.dataset.morningAsset,caption:body.dataset.morningCaption,key:'morning'}:window.RWStoryScene7066?.sceneFor({id:body.dataset.foundation||'',title,who,place,text,phone:body.dataset.storyPhone==='1',shifts:m.shifts,choice:body.dataset.storyChoice||'',variant:body.dataset.variant||'',meet:s.foundation?.done?.['love.meet']?.choice,meetVariant:s.foundation?.done?.['love.meet']?.variant,region:s.life349?.region||'adler',hotel:s.journey330?.lastStay?.day===s.day?s.journey330.lastStay.hotel:'',...body.dataset.storyCaller&&{who:body.dataset.storyCaller}});
 const visual=wardrobeScene7087(s,selected,title,body),sceneKey=visual?.key||'city';
 const background=node('img','p70img rw7063sceneArt');background.src='art/'+(visual?.asset||'p70-walk.webp');background.alt=visual?.caption||'Локация разговора';stage.replaceChildren(background);
 if(['meeting','mentors','work','interview','date','phone','office','hotel','construction','morning'].includes(sceneKey))stage.classList.add('rw7063fullArt');
 // A separate speaker badge identifies the actual actor without pasting a cutout into the scene.
 const nameBadge=$(body,'.q69-name'),face=speakerId&&portrait(speakerId,/неприят|обид|подв[её]л|сердит|злюсь|тревож|отказ|ссора/i.test(text));
 if(face&&nameBadge){face.classList.add('rw7066speakerAvatar');face.setAttribute('aria-hidden','true');nameBadge.classList.add('rw7066speakerBadge');nameBadge.prepend(face)}
 stage.append(div('rw7063sceneTag',visual?.caption||'Событие дня'));stage.dataset.storyScene=sceneKey;
 if(['love.trust','love.shift','test.result'].includes(body.dataset.foundation)){
  stage.classList.add('rw7123Uncropped');
  for(const [k,v] of Object.entries({'display':'block','height':'auto','min-height':'0','max-height':'none','aspect-ratio':'auto','overflow':'hidden','flex':'none'}))stage.style.setProperty(k,v,'important');
  for(const [k,v] of Object.entries({'position':'relative','inset':'auto','width':'100%','height':'auto','min-height':'0','max-height':'none','max-width':'100%','object-fit':'contain','object-position':'center','aspect-ratio':'auto','display':'block','transform':'none','animation':'none'}))background.style.setProperty(k,v,'important');
  const caption=stage.querySelector('.rw7063sceneTag');if(caption)for(const [k,v] of Object.entries({'position':'relative','inset':'auto','display':'block','transform':'none','margin':'0','max-width':'100%','white-space':'normal','border-radius':'0','width':'100%','box-sizing':'border-box'}))caption.style.setProperty(k,v,'important');
  return;
 }
 if(body.dataset.morningClip)window.RWLive7042?.attach(background,body.dataset.morningClip);else if(visual?.asset?.startsWith('call7093-'))window.RWLive7042?.attach(background,visual.asset.replace('.webp',''));else if(visual?.asset==='friends7072.webp')window.RWLive7042?.attach(background,'friends7072');
 else if(/^nikita7117(?:-pov)?\.webp$/.test(visual?.asset||''))window.RWLive7042?.attach(background,visual.asset.replace('.webp',''));
 else if(visual?.asset==='p70-lens7065.webp')window.RWLive7042?.attach(background,'lens7065');
}

function decorate(rows,title,s,close){
 const sheet=rows.closest('.sheet'),root=sheet.parentElement
 root.classList.add('p70')
 const f=$(rows,':scope>.q69')
 const section=rows.dataset.ui7040Hub|| (title==='Бизнес'||/Бухгалтерия|Капитал|предпри/i.test(title)?'business':f?'tasks':'profile')
 chrome(root,s,section,close)
 if(title==='Где жить?'&&$(rows,'.u-grid')){
  const m=model(s),v=div('p70rent')
  v.append(art('room'),div('p70rentTitle','Выбери жильё на ночь'))
  rows.prepend(v)
 }
 if(title==='Герой')life(rows,s)
 else if(title==='Гардероб'&&!$(rows,'[data-wardrobe7090]'))wardrobe(rows,s)
 else if(title==='Работа рядом')jobList(rows,s)
 else if(f)storytelling(rows,title,s,f)
 // Cinematic choices already have a full scene; legacy decorative pseudo-elements would consume a fourth grid cell.
 for(const v of list(rows,'.u-preview')){
  const ctx=v.model
  if(!ctx)continue
  const outfit=ctx.hero.kit||ctx.view.kit||outfits[ctx.hero.outfit]
  const image=ctx.view.car?(ctx.view.car==='compact'?'compact':'car'):ctx.view.home===2?'house':ctx.view.home===1?'room':'bank'
  v.classList.add('p70preview')
  v.prepend(art(image),figure(model(s,outfit)))
 }
 for(const v of list(rows,'button').filter(b=>b.preview681&&b.querySelector('.u-art'))){
  const ctx=v.preview681
  if(ctx.view.mode==='outfit')continue
  const img=$(v,'.u-art')
  img.replaceChildren(art(ctx.view.mode==='car'?(ctx.view.car==='compact'?'compact':'car'):ctx.view.home===2?'house':'room'))
 }
}
function reset(root){root.classList.remove('p70');$(root,':scope>.p70chrome')?.remove()}
function phone(d,body,tab,s,go){
 if(tab!=='bank'||d.dataset.tab!=='bank')delete d.dataset.bankView7095;
 d.dataset.tab=tab
 if(tab==='home'){
  const group=$(body,'.p389grid')
  if(group){
   for(const b of list(group,'button')){
    const name=b.dataset.phone.slice(4)
    if(name==='property'&&!Story69.business(s))$(b,'span').textContent='Жильё'
   }
  }
 }
 if(tab==='stay'){
  const hero=$(body,'.u-scene')
  const src=facade($(body,'[data-phone=hotel]')?.value)
  if(hero&&src){hero.className='p70front';hero.innerHTML=src}
  else hero?.remove()
 }
 if(tab==='property'&&!Story69.business(s)){
  $(d,'#rw389name').textContent='Жильё'
  const b=$(body,'[data-phone=myhome]');if(b)plate(b,'room','Выбрать жильё','','home')
 }
 if(tab==='messages'){
  if(body.firstElementChild?.tagName==='SMALL')body.firstElementChild.remove()
  let expanded=d.rw102ExpandedMessages??=new Map(),firstPending=true;
  for(const el of list(body,'article.p389card')){
   const first=$(el,':scope>strong');if(!first)continue
   const from=first.textContent.replace(/^(.)\1/,'$1'),p=div('p70contact')
   const avatar=$(first,'.p70face')||(/Марина/.test(from)?art('marina'):div('p70initial',from[0]))
   first.querySelector('.u-initial,.r-portrait')?.remove()
   const key=el.dataset.phoneMessageKey;
   const row=button('p70sender','',()=>{p.hidden=!p.hidden;row.setAttribute('aria-expanded',!p.hidden);if(key)expanded.set(key,!p.hidden)})
   const lines=list(el,'p,small')
   row.append(avatar,first,div('p70snippet',lines[0]?.textContent||'Открыть диалог'),div('p70arrow','›'))
   p.append(...el.childNodes)
   const pending=!!p.querySelector('[data-phone^=choice-],[data-phone^=reply-]');
   const opened=key&&d.rw103Focus===key?true:key&&expanded.has(key)?expanded.get(key):pending&&firstPending;if(key&&d.rw103Focus===key){expanded.set(key,true);d.rw103Focus=null;}
   if(pending)firstPending=false;p.hidden=!opened;row.setAttribute('aria-expanded',!p.hidden)
   el.append(row,p)
  }
 }
 if(tab!=='bank')return
 const v=RW39.bank279Summary(s)
 const cover=div('p70bank'),bal=div('p70balance')
 bal.append(div('','Баланс'),node('b','',fmt(s.cash)))
 cover.append(art('bank'),bal)
 const rack=div('p70accounts')
 const data=[['wallet','Операции',()=>go('wallet')],['news','Счета',()=>show('summary')],['bank','Вклады',()=>show('deposit')],['work','Кредиты',()=>show('loan')]]
 for(const [g,t,fn]of data){const b=button('',t,fn);b.prepend(icon(g));rack.append(b)}
 const details=div('p70ledger'),info=div('p70info')
 const original=list(body,':scope > :not([role=status])')
 const bank=$(body,'[data-phone=bank-open]'),start=$(body,'[data-phone=bank-start]')
 if(bank){bank.className='p70gold';bank.textContent='Все банковские операции'}
 details.append(info,...original)
 details.hidden=true
 function show(kind,scroll=true){
  d.dataset.bankView7095=kind;
  details.hidden=false
  info.textContent=kind==='deposit'?'На вкладах · '+fmt(v.deposits):kind==='loan'?'Кредиты и проценты · '+fmt(v.debt):'Мои счета'
  for(const l of original)if(l.tagName==='P')l.hidden=kind!=='summary'
  if(start?.disabled)info.append(div('p70hint','Открытие счёта пока недоступно'))
  if(scroll)details.scrollIntoView({block:'nearest'})
 }
 const posters=div('p70posters')
 for(const [key,t,value,id]of [['savings','Вклады',v.deposits,'deposit'],['loan','Кредиты',v.debt,'loan']]){
  const b=button('p70poster','',()=>show(id));b.append(art(key),div('',t),node('span','',fmt(value)),node('span','p70gold','Условия  ›'));posters.append(b)
 }
 body.prepend(cover,rack,posters,details)
 if(d.dataset.bankView7095)show(d.dataset.bankView7095,false);
}
function launch(intro,buttons,S){
 const first=buttons.find(b=>b.dataset.choice==='guest'),resume=!!S()?.journey330?.path
 const face=$(intro,'.arrival')
 if(!face||!first)return
 first.textContent=resume?'Продолжить':'Играть'
 // The main map's launch opens the saved employment step deterministically.
 if(resume){
  first.onclick=null
  first.addEventListener('click',()=>intro.close())
 }
 for(const b of buttons)if(b!==first)b.remove()
 $(face,'.talk').replaceChildren(div('p70intro','Твоя история в мире большого бизнеса'))
 $(face,'.foot')?.remove()
 $(face,'.s1').textContent='♛'
 if(resume&&!intro.open&&!location.search&&!location.hash){
  window.addEventListener('load',()=>{if(!document.querySelector('dialog[open]'))intro.showModal()},{once:true})
 }
}
function portrait(id,sad=false){
 if(['lexi','relex'].includes(id)){const p=node('span','p70face'),im=art('mentors'),left=id==='lexi'?670:215,top=id==='lexi'?80:36,side=300;im.style.cssText='width:'+(1280/side*100)+'%!important;height:'+(853/side*100)+'%!important;left:'+(-left/side*100)+'%!important;top:'+(-top/side*100)+'%!important';p.dataset.person=id;p.append(im);return p}

 // The first-meeting portraits use the same approved ordinary characters, not the former muscular render.
 if(['artem','denis'].includes(id)){const p=node('span','p70face'),im=art('lens7065'),left=id==='artem'?250:650,top=id==='artem'?25:35,side=230;im.style.cssText='width:'+(1152/side*100)+'%!important;height:'+(768/side*100)+'%!important;left:'+(-left/side*100)+'%!important;top:'+(-top/side*100)+'%!important';p.dataset.person=id;p.append(im);return p}
 const ids=['marina','artem','denis','anna','max','kristina','sergey','david']
 let i=ids.indexOf(id)
 if(i<0)return null
 if(sad)i+=8
 const p=node('span','p70face'),im=art('cast')
 im.style.cssText='width:402%!important;height:402%!important;left:'+(-.25-i%4*100.5)+'%!important;top:'+(-.25-Math.floor(i/4)*100.5)+'%!important'
 p.dataset.person=id
 p.append(im)
 return p
}
return {portrait,registerFacade:fn=>{facade=fn},launch,decorate,edit,reset,chrome,phone,refreshCare}
})()

