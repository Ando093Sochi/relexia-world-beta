// Ritsa Next. Metres, +X towards the stairs, +Z away from the street.
window.RitsaNext=function(api){
'use strict'
const ui=document.createElement('section')
ui.id='rn';ui.hidden=true
const glyph=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
ui.innerHTML='<canvas tabindex="0" aria-label="Грейс Рица · 3D"></canvas><header><div class="glass place"><i>R</i><div><b>Грейс Рица</b><small></small></div></div><button id="rnCash"></button><button class="round" id="rnOpt" aria-label="Настройки и управление">'+glyph('M3 6H14M18 6H21M3 12H6M10 12H21M3 18H14M18 18H21M15 4V8H18V4ZM6 10V14H9V10ZM15 16V20H18V16Z')+'</button><button class="round" id="rnExit" aria-label="Вернуться в основной мир">'+glyph('M6 6L18 18M6 18L18 6')+'</button></header><div class="glass tip"></div><div class="stick"><b></b></div><div class="note3">Игровая реконструкция · корпус № 2</div><button id="rnDo" hidden></button><footer></footer><div class="shade" hidden><article></article></div><div id="rnLoad">RELEXIA<span>Готовим локацию…</span><button>Вернуться в игру</button></div>'
document.body.append(ui)
const $=q=>ui.querySelector(q),canvas=$('canvas'),shade=$('.shade'),card=$('article'),stick=$('.stick'),doIt=$('#rnDo')
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h)),{PI:P,sin,cos,hypot}=Math
let cpu,B,engine,sc,cam,avatar,guides={},actors=[],data,drawing=false,loading=false
let x=9.6,z=-8.5,yaw=.265,tilt=-.19,zoom=4.65,face=0,level=1,room=null,zone='street',quality=innerWidth<700?1:2
let blockers=[],targets=[],mats={},world=[],lights=[],near=null,stamp=0,phase=0,seconds=0,dx=0,dz=0,keys=new Set(),drag=null,thumb=null,auto=null,night=false,animating=false,high=false,aim=null
let tv=false,lamp=true,hinges=new Map(),opening=null,loaded=false,camDist=3,heroKind='Host'
const vec=(...a)=>new B.Vector3(...a),rgb=h=>B.Color3.FromHexString('#'+h)
const ritsaArt=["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"].map(data=>{const i=new Image();i.src='data:image/jpeg;base64,'+data;return i})
const ritsaArtReady=Promise.all(ritsaArt.map(i=>i.decode().catch(()=>{})))
const anchor=(tag,t)=>{const a=document.createElement(tag);a.textContent=t;card.append(a);return a}
function choice(t,f,sel=false){let b=anchor('button',t);b.onclick=f;if(sel)b.className='sel'}
function popup(t){reset();card.replaceChildren();anchor('h2',t);shade.hidden=false}
function resume(){shade.hidden=true;canvas.focus()}
let shift=null,task=null,prop=null,jobClock=0
window.RitsaShiftView=async session=>{
 if(!session.valid())return
 if(!loaded)await open()
 if(!loaded||!session.valid()){leave();session.back();return}
 cancelRoute();tour=false;heroKind='Host';shift=session;data=api.data()
 room=data.rooms.find(r=>r.id===shift.read().plan.room)
 if(!room)return endShift()
 level=room.floor
 show();change('room',.9,.61,0)
 routeBtn.innerHTML=api.icons('jobs')+'Журнал'
 $('footer').hidden=true
}
function endShift(){
 const s=shift
 shift=task=null;jobClock=0
 if(prop){prop.dispose();prop=null}if(playerRig)playerRig.root.rotation.x=0
 leave();room=null;level=1;zone='lobby';x=11.18;z=.42;yaw=1.06
 routeBtn.innerHTML=api.icons('key')+'Маршрут'
 $('footer').hidden=false
 if(s)s.back()
}
function equipment(){
 const {cart,done}=shift.read()
 // Folded linen cart at the door, within reach from the central passage.
 for(let X of [1.68,2.1])for(let Z of [.22,.63]){
  ball(X,.073,Z,.129,.143,.062,black)
  cyl(X,.506,Z,.019,.81,'@b8b2a1')
 }
 for(let y of [.22,.8])box(1.89,y,.43,.57,.055,.55,ink)
 let n=Object.values(cart).reduce((a,b)=>a+b,0)
 for(let i=0;i<n;i++)bevel(1.89,.86+i*.056,.43,.45,.054,.36,.025,i%2?ivory:'d2e7e5')
 if(!done.trash){cyl(.25,.187,.81,.157,.37,ink,.12);ball(.25,.354,.81,.24,.21,.23,'c3ac99')}
 if(!done.floor)for(let i=0;i<5;i++)shadow(.73+rand()*.28,1.52+rand()*.9,.21,.24)
}
function shiftAction(){
 if(task)return
 let a=shift.next()
 if(!a||!shift.valid())return endShift()
 const big=room.category==='deluxe'
 let [X,Z,A]=({entry:[.85,.54,P],cart:[1.19,.53,P/2],bed:big?[3.48,2.93,P/2]:[.86,bounds[1]-1.62,P/2],bath:big?[4.72,.87,P/2]:[1.87,.82,P/2],floor:[.88,2.33,0]})[a.zone]
 task={...a,X,Z,A}
 const long=big&&x>2
 auto=long?[[3.48,z],[3.48,2.23],[.88,2.23]]:[[.88,z]]
 if(big&&X>2)auto.push([.88,2.23],[3.48,2.23],[3.48,Z])
 else auto.push([.88,Z])
 auto.push([X,Z])
}
function animateTask(dt){
 if(!task||auto)return
 if(!shift.valid())return endShift()
 const {key,X,Z,A}=task
 if(hypot(x-X,z-Z)>.08){task=null;return}
 jobClock+=dt
 const t=Math.min(1,jobClock/(key==='floor'?2.4:key.startsWith('load:')?.8:1.55)),e=sin(P*t)
 face=A;playerRig.root.rotation.y=A+P
 const wipe=sin(t*P*5)
 playerRig.root.rotation.x=-e*(key==='inspect'?.06:.3)
 pose(playerRig,0,0,0,e*(.9+.3*wipe))
 if(!prop){
  prop=new B.TransformNode('Equipment',sc)
  const n=world.length
  if(key==='floor'){
   rod([0,.09,0],[0,1.35,-.32],.022,'@b4baba')
   bevel(0,.055,0,.4,.08,.17,.029,'398b81')
  }else if(['bed','towels','strip'].includes(key)||key.startsWith('load:'))bevel(0,.93,0,.46,.12,.32,.052,'linen')
  else if(['bathroom','surfaces','supplies'].includes(key))box(.11,.87,0,.21,.07,.17,key==='surfaces'?'50a364':'eb8d40')
  else box(0,1.07,0,.26,.33,.028,ink)
  for(const a of world.splice(n))a.parent=prop
 }
 prop.rotation.y=A
 const reach=.34+.18*e
 prop.position.set(x+sin(A)*reach+cos(A)*wipe*.13,0,z+cos(A)*reach-sin(A)*wipe*.13)
 if(t<1)return
 prop.dispose();prop=null;jobClock=0;playerRig.root.rotation.x=0;task=null
 if(key==='strip'&&!shift.read().done.strip){
  // The actual deposit, not stripping, completes the step.
  task={key:'deposit',zone:'cart',label:'Отнести бельё',X:1.19,Z:.53,A:P/2}
  auto=room.category==='deluxe'?[[3.48,2.23],[.88,2.23],[.88,.53],[1.19,.53]]:[[.88,.53],[1.19,.53]]
  return
 }
 const op=key==='deposit'?'strip':key
 if(!shift.valid()||shift.next()?.key!==op||!shift.apply(op))return endShift()
 api.tone(true,400);build()
}

let tour=false,goalRoom=null,routing=false
function routes(){
 popup('Корпус № 2')
 anchor('p','Выбери этаж для пешего маршрута. Осмотр показывает макет номера без заселения, оплаты и доступа к услугам.')
 choice('Администратор · этаж 1',()=>begin('desk'),true)
 for(let i=1;i<=5;i++){
  const list=data.rooms.filter(r=>r.floor===i)
  choice(i+' этаж   ·   '+list[0].id+' — '+list.at(-1).id,()=>{
   popup('Этаж '+i)
   for(let r of list)choice(r.id+'  ·  '+r.type+'  /  '+r.area.toLocaleString('ru')+' м²',()=>{
    popup(r.id+' · '+r.type)
    anchor('p','БТИ № '+r.bti+' · комната '+r.living.toLocaleString('ru')+' м², санузел '+r.bath.toLocaleString('ru')+' м². '+r.label+'.')
    choice('Дойти до двери',()=>begin(r),true)
    choice('Осмотреть макет',()=>{resume();if(tour)backRoom();tour=true;returnSpot=[x,z,yaw,zone,level,room,returnSpot];room=r;level=r.floor;lamp=true;tv=false;change('room',.81,1.67,room.category==='deluxe'?1.306:.88)})
    choice('Назад',routes)
   },r.mine)
   choice('Назад',routes)
  })
 }
 choice('Продолжить',resume)
}
function begin(r){
 resume()
 if(room)backRoom()
 if(room)backRoom()
 goalRoom=r;routing=true;follow()
}
function follow(){
 if(!routing)return
 let n=goalRoom==='desk'?1:goalRoom.floor
 if(zone==='street'){auto=[[12.18,-1.7]];return}
 if(zone==='up'||zone==='down'){
  let a=zone==='up'?2.02:.68,b=2.7-a
  auto=(z>1.35)===(a>1.35)?[[22.58,a],[22.58,b],[17.75,b]]:[[17.75,b]]
  return
 }
 const a=targets.find(a=>a.title.endsWith(goalRoom.id?.slice(1)||'~'))
 let X=n===level?(a?Math.max(4,a.X):11.18):18.35
 let Z=n===level?(a&&a.Z>2?1.54:.77):n>level?1.98:.67
 auto=hallwayRoute(X,Z);aim=n!==level?P/2:a?(a.X<3.5?-P/2:0):1.06
}
function hallwayRoute(X,Z){
 if(level!==1)return [[x,.76],[X,.76],[X,Z]]
 const gate=10.36,lane=1.23
 if(x<gate&&X<gate)return [[x,.76],[X,.76],[X,Z]]
 if(x<gate)return [[x,.76],[gate,.76],[gate,lane],[X,lane],[X,Z]]
 if(X<gate)return [[x,lane],[gate,lane],[gate,.76],[X,.76],[X,Z]]
 return [[x,lane],[X,lane],[X,Z]]
}
function nextStop(){
 if(zone==='street'){change('lobby',11.18,.42,1.06);follow();return}
 let n=goalRoom==='desk'?1:goalRoom.floor
 if(level===n){routing=false;return}
 if(zone==='up'||zone==='down')return
 change(n>level?'up':'down',17.83,n>level?2.02:.68,P/2);follow()
}
function cancelRoute(){auto=null;routing=false;aim=null}
let routeBtn=document.createElement('button')
routeBtn.id='rnRoute';routeBtn.innerHTML=api.icons('key')+'Маршрут';routeBtn.onclick=()=>{if(shift)return endShift();cancelRoute();if(zone==='district')return districtRoute(true);if(['bay','salon'].includes(zone))return resortMap();routes()}
$('.tip').after(routeBtn)

// Display live information only. All transactions and job rules stay in 54.9.
// Relex-Meshy6Lite, Meshy AI, CC BY 4.0. See meshy/CREDIT.md.
let headTest=null
function relexHeadFile(mode){return mode==='meshy'?'mesh-head-expressive.glb':mode==='meshy-painted'?'mesh-head-painted.glb':mode==='meshy-clay'?'mesh-head.glb':null}
function buildRelexHeadMotion(positions,normals){
 const base=new Float32Array(positions),normal=new Float32Array(normals),len=base.length;
 if(len!==9162*3||normal.length!==len||!base.every(Number.isFinite)||!normal.every(Number.isFinite))throw Error('Unexpected Meshy head data');
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 const close=new Float32Array(len),open=new Float32Array(len),blink=new Float32Array(len),round=new Float32Array(len),nc=new Float32Array(len),no=new Float32Array(len),nb=new Float32Array(len);
 let jawVertices=0,eyeVertices=0;
 for(let i=0;i<len;i+=3){
  const x=base[i],y=base[i+1],z=base[i+2],ax=Math.abs(x);
  // Jaw is a smooth deformation of the existing lower mouth, anchored at the cheeks and neck.
  const w=(1-sm(-.027,.007,y))*sm(.145,.245,z)*sm(-.114,-.078,y)*(1-.77*sm(.103,.178,ax));
  if(w>.02)jawVertices++;
  for(const [delta,dn,angle] of [[close,nc,-.205],[open,no,.082]]){
   const t=angle*w,c=Math.cos(t),s=Math.sin(t),dy=y-.005,dz=z-.12;
   delta[i+1]=dy*c-dz*s-dy;delta[i+2]=dy*s+dz*c-dz;
   dn[i+1]=normal[i+1]*c-normal[i+2]*s-normal[i+1];dn[i+2]=normal[i+1]*s+normal[i+2]*c-normal[i+2];
  }
  // Eye compression is local to the sculpted eye bowls, not a scale of the whole head.
  const eye=Math.hypot((ax-.062)/.049,(y-.149)/.045),eyew=(1-sm(.50,1.10,eye))*sm(.095,.135,z)*(1-sm(.184,.207,z));
  if(eyew>.02)eyeVertices++;
  blink[i+1]=-(y-.149)*.82*eyew;blink[i+2]=-.0045*eyew;
  nb[i+1]=normal[i+1]*.16*eyew;nb[i+2]=-normal[i+2]*.08*eyew;
  const lip=sm(.21,.30,z)*(1-sm(.038,.073,Math.abs(y+.014)))*sm(.028,.065,ax)*(1-sm(.086,.145,ax));
  round[i]=-x*.075*lip;round[i+2]=.008*lip;
 }
 if(jawVertices<100||eyeVertices<100)throw Error('Meshy landmark masks are empty');
 const out=new Float32Array(len),outN=new Float32Array(len);
 function frame(voice=0,lids=0,vowel=0,enabled=true){
  if(!enabled){out.set(base);outN.set(normal);return {positions:out,normals:outN}}
  const v=clamp(Number.isFinite(voice)?voice:0),b=clamp(Number.isFinite(lids)?lids:0),r=clamp(Number.isFinite(vowel)?vowel:0)*v,c=(1-v)*.93,o=v*.96;
  for(let i=0;i<len;i+=3){
   for(let j=0;j<3;j++){const k=i+j;out[k]=base[k]+c*close[k]+o*open[k]+b*blink[k]+r*round[k];outN[k]=normal[k]+c*nc[k]+o*no[k]+b*nb[k]}
   const norm=Math.hypot(outN[i],outN[i+1],outN[i+2]);if(norm>1e-8){outN[i]/=norm;outN[i+1]/=norm;outN[i+2]/=norm}
  }
  return {positions:out,normals:outN}
 }
 return {frame,base,normal,stats:{jawVertices,eyeVertices}};
}
function makeRelexHeadMotion(mesh){
 const motion=buildRelexHeadMotion(mesh.getVerticesData('position'),mesh.getVerticesData('normal'));
 // Mark both buffers updatable once. The same geometry drives WebGL and the CPU renderer.
 mesh.setVerticesData('position',motion.base.slice(),true);
 mesh.setVerticesData('normal',motion.normal.slice(),true);
 let enabled=false,prev=null;
 function apply(v,b,r,active){
  const state=[v,b,r,active];
  if(prev&&prev[3]===active&&Math.max(...state.slice(0,3).map((n,i)=>Math.abs(n-prev[i])))<.006)return;
  const frame=motion.frame(v,b,r,active);
  mesh.updateVerticesData('position',frame.positions,false,false);
  mesh.updateVerticesData('normal',frame.normals,false,false);
  prev=state;
 }
 return {stats:motion.stats,setActive(value){enabled=!!value;prev=null;apply(0,0,0,enabled)},pose(v,b,r,talking){if(enabled&&talking)apply(v,b,r,true)}};
}
async function prepareHeadTest(body,rig){
 const file=relexHeadFile(new URLSearchParams(location.search).get('relex'))
 if(!file)return
 const joints=body.getVerticesData('matricesIndices'),all=body.getIndices().slice()
 const facial=new Set(body.skeleton.bones.filter(b=>/^(Head|Jaw|Ear|Eye|Iris|Brow)/.test(b.name)).map(b=>b.getIndex()))
 const torso=[]
 for(let i=0;i<all.length;i+=3){
  if(!facial.has(joints[4*all[i]]))torso.push(all[i],all[i+1],all[i+2])
 }
 if(!torso.length||torso.length===all.length)throw Error('Unexpected Relex skin')
 let imp,raw
 if(cpu&&file==='mesh-head-expressive.glb'){
  const response=await fetch(file);if(!response.ok)throw Error('Meshy head download '+response.status)
  raw=await response.arrayBuffer()
  imp=await B.SceneLoader.ImportMeshAsync('','',new Uint8Array(raw),sc,undefined,'.glb')
 }else imp=await B.SceneLoader.ImportMeshAsync('','./',file,sc)
 const head=imp.meshes[1]
 head.parent=rig.joints.Head.n
 head.setEnabled(false);head.isPickable=false
 if(file!=='mesh-head.glb'&&!cpu){const fill=sc.lights.find(l=>l.name==='portrait fill Relex');if(fill)fill.includedOnlyMeshes.push(head);head.material.directIntensity=.93;head.material.environmentIntensity=.58}
 if(file==='mesh-head-expressive.glb'){
  rig.meshyMotion=makeRelexHeadMotion(head)
  // CPU fallback samples the same embedded albedo; normal and roughness maps require WebGL.
  if(raw)try{
   const n=new DataView(raw).getUint32(12,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,n))),v=meta.bufferViews[meta.images[0].bufferView],offset=28+n+(v.byteOffset||0)
   const url=URL.createObjectURL(new Blob([raw.slice(offset,offset+v.byteLength)],{type:'image/png'}))
   try{const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas'),g=c.getContext('2d');const w=c.width=img.width,h=c.height=img.height;g.drawImage(img,0,0);head.material.rwPixels={w,h,d:g.getImageData(0,0,w,h).data}}
   finally{URL.revokeObjectURL(url)}
  }catch(e){console.warn('Meshy CPU texture unavailable; using vertex pigment',e)}
 }
 imp.meshes[0].dispose()
 const cut=new Uint16Array(torso)
 headTest=enabled=>{
  body.setIndices(enabled?cut:all)
  head.setEnabled(enabled)
  rig.meshyMotion?.setActive(enabled)
 }
}
let talking=null,elapsed=0
const speech=document.createElement('div')
speech.id='rnTalk';speech.hidden=true;speech.setAttribute('role','dialog');speech.setAttribute('aria-label','Разговор в холле');ui.append(speech)
function closeTalk(){
 if(headTest&&talking?.r===guides.Relex)headTest(false)
 talking=null;speech.hidden=true;ui.classList.remove('inTalk');size();reset();canvas.focus()
}
function meet(mode){
 const person=actors.find(a=>a.mode===mode)
 if(!person||person.r===avatar)return core(mode==='desk'?'desk':'greet')
 reset();cancelRoute();data=api.data();talking=person;elapsed=0
 ui.classList.add('inTalk');speech.hidden=false;speech.replaceChildren()
 const lexi=person.r===guides.Lexi
 if(headTest&&!lexi)headTest(true)
 const title=document.createElement('b'),line=document.createElement('p'),row=document.createElement('div')
 title.textContent=lexi?'Лекси':'Релекс'
 line.textContent=lexi?(data.key?'Ключ от '+data.key+' у тебя. Показать дорогу?':data.available?'Добро пожаловать! На сегодня есть свободные номера. Посмотрим варианты?':'Сегодня всё занято. Могу показать, как выглядят номера, без заселения.'):(data.team?'Готов к смене? Заглянем в журнал и выберем задачу.':'Привет! Я Релекс. Хочешь узнать, как устроена работа в отеле?')
 const where=document.createElement('small');where.textContent=lexi?'ГРЕЙС РИЦА   /   АДМИНИСТРАТОР':'ГРЕЙС РИЦА   /   КОМАНДА'
 // One movement per vowel, with rests for punctuation and lip rounding.
 person.r.cues=dialogueCues(line.textContent)
 speech.append(where,title,line,row)
 function answer(text,fn){
  const b=document.createElement('button');b.textContent=text
  b.onclick=()=>{closeTalk();fn()};row.append(b)
 }
 if(lexi){
  if(data.key)answer('К номеру',()=>begin(data.rooms.find(r=>r.id===data.key)))
  else if(!data.available)answer('Осмотреть номера',routes)
  answer('Администратор',()=>core('desk'))
 }else{
  answer('Открыть смены',()=>core('work'))
  answer(data.team?'Поручения':'Знакомство',()=>core('greet'))
 }
 const other=actors.find(a=>a.mode===(lexi?'wave':'desk'))
 if(other&&other.r!==avatar)answer(lexi?'К Релексу':'К Лекси',()=>meet(other.mode))
 answer('Назад',()=>{})
 canvas.focus()
}
function dialogueCues(text){
 let t=.13
 const cues=[]
 for(const ch of text.toLowerCase()){
  if('аоуыэяёюие'.includes(ch)){
   cues.push([t,'оуюё'.includes(ch)?1:0,'ая'.includes(ch)?1:.72])
   t+=.115
  }else t+=/[.!?]/.test(ch)?.26:ch===','?.15:ch===' '?.058:.036
 }
 return cues
}
function portrait(){
 const {X,Z,r}=talking,lexi=r===guides.Lexi
 const aspect=canvas.clientWidth/canvas.clientHeight,vertical=aspect<.91,short=aspect>=1.3
 const az=lexi?.184:1.128,d=vertical?1.46:1.31
 const eye=lexi?1.591:1.677
 cam.position.set(X-d*sin(az),eye+.02,Z-d*cos(az))
 cam.fov=vertical?Math.max(.93,Math.min(1.48,.517/aspect)):short?.89:.82
 cam.rotation.set(short?.104:vertical?.188:.115,az+(short?Math.atan(.174*aspect):0),0)
}

function settings(){if(shift)return endShift();cancelRoute();
 popup('Графика и управление');anchor('p',cpu?'Программный 3D · WebGL недоступен':'Аппаратный 3D · WebGL')
 anchor('p','WASD или джойстик — ходьба. Shift — бег. Проведи по экрану для поворота камеры. Колесо и + / − меняют расстояние. E — действие, Esc — назад.')
 for(let [i,t] of ['Низкая','Средняя','Высокая'].entries())choice(t,()=>{quality=i;size();build();resume()},quality===i)
 choice('Камера · '+(zoom<1?'от глаз':'за спиной'),()=>{zoom=zoom<1?3.2:0;resume()})
 choice('Герой · '+({Host:'Сотрудник',Lexi:'Лекси',Relex:'Релекс'})[heroKind],()=>{heroKind=({Host:'Lexi',Lexi:'Relex',Relex:'Host'})[heroKind];build();resume()})
 anchor('p',zone==='bay'?'Участок побережья Адлера воссоздан условно.':zone==='district'||zone==='salon'?'Улица и холл показаны условно. Заселение и поездки проходят по правилам игры.':'Холл и отделка основаны на фотографиях. Расстановка и размеры мебели и проходов приблизительны; администратор открывает штатное меню. Выбор героя меняет только вид.')
 choice('Продолжить',resume,true)
}
function reset(){keys.clear();if(!task)auto=null;thumb=drag=null;dx=dz=0;stick.firstChild.style.transform='none'}
function leave(){if(gallery)stopPreview();if(onMap)hideAtlas();if(talking)closeTalk();if(shift)return endShift();cancelRoute();reset();ui.hidden=true;window.RitsaActive=false;shade.hidden=true;drawing=false;stamp=0}
function core(name,id){
 if(shift)return endShift()
 leave();api.interact(name,id)
 if(['reception4','desk','door','relax','service','greet'].includes(name)){
 const panel=document.querySelector('#isle .scrim')
 if(!panel||panel.hidden)return
 const ob=new MutationObserver(()=>{if(!panel.hidden)return;ob.disconnect()
 if(document.querySelector('dialog[open]')||!window.RW42.isHome()||!ui.hidden)return
 const d=api.data();if(d.day!==data.day||d.weather.region!==data.weather.region)return
 if(room&&!tour&&room.id!==d.key)room=null
 if(!room&&zone==='room')return
 data=d;show();build()
 })
 ob.observe(panel,{attributes:true,attributeFilter:['hidden']})
 }
}
$('#rnExit').onclick=$('#rnLoad button').onclick=leave;$('#rnOpt').onclick=settings;$('#rnCash').onclick=()=>core('wallet')
for(const [id,title,k] of [['map','Карта','map'],['jobs','Смена','work'],['phone','Телефон','phone'],['firm','Бизнес','business']]){
 let b=document.createElement('button');b.innerHTML=api.icons(id)+'<span>'+title+'</span>';b.title=title;b.setAttribute('aria-label',title);b.onclick=k==='map'?resortMap:()=>core(k);$('footer').append(b)
}
function size(){if(!engine)return;cam.fov=innerWidth<innerHeight?1.38:1.04;if(cpu)return;engine.setHardwareScalingLevel(Math.max([1.62,1.16,.85][quality],Math.sqrt(innerWidth*innerHeight/[460000,940000,1970000][quality])));engine.resize();cam.fov=innerWidth<innerHeight?1.38:1.04}
addEventListener('resize',size)
function show(){ui.hidden=false;window.RitsaActive=true;canvas.focus();size();drawing=loaded;$('#rnLoad').hidden=loaded}
async function open(){
 data=api.data();show()
 if(loaded){
  if(gallery&&(!bank.has('hotel_'+gallery.id)||crowdIds().some(n=>!cast.has(n)))){
   loading=true;drawing=false;$('#rnLoad').hidden=false
   try{await scenePacks();loading=false;if(ui.hidden)return;show()}catch(e){return fail(e)}
  }
  if(!gallery&&room?.id!==data.key&&room){tour=false;level=1;room=null;zone='lobby';x=12;z=.7;yaw=0}build();return}
 if(loading)return
 loading=true
 try{
 if(!window.BABYLON||!window.BABYLON.GLTFFileLoader)await new Promise((ok,no)=>{const end=Date.now()+22000;function check(){if(window.BABYLON?.GLTFFileLoader)return ok();if(Date.now()>end)return no(Error('Babylon.js не загрузился'));setTimeout(check,80)}check()})
 B=BABYLON
 await Promise.all([coastReady,extraReady,ritsaArtReady])
 try{engine=new B.Engine(canvas,true,{stencil:true,preserveDrawingBuffer:false},false)}
 catch{engine=new B.NullEngine({renderWidth:1024,renderHeight:720,textureSize:512,deterministicLockstep:false,lockstepMaxSteps:1});cpu=true}
 sc=new B.Scene(engine);sc.skipPointerMovePicking=true;sc.autoClear=true
 cam=new B.FreeCamera('Camera',vec(0,2,0),sc);cam.minZ=.036;cam.maxZ=210
 if(cpu)cpu=RitsaSoftware(canvas,B,sc,cam)
 // Decode the embedded JPEG once for the canvas renderer, which has no GPU textures.
 let atlasPixels
 async function model(n){
  if(!cpu||n==='host.glb')return B.SceneLoader.ImportMeshAsync('','./',n,sc)
  const raw=await (await fetch(n)).arrayBuffer()
  if(n==='lexi.glb'){
   const length=new DataView(raw).getUint32(12,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,length)))
   const bytes=meta.bufferViews[meta.images[0].bufferView],offset=28+length+bytes.byteOffset
   const blobURL=URL.createObjectURL(new Blob([raw.slice(offset,offset+bytes.byteLength)],{type:'image/jpeg'}))
   try{
    const img=new Image();img.src=blobURL;await img.decode()
    const c=document.createElement('canvas'),g=c.getContext('2d')
    const w=c.width=img.width,h=c.height=img.height
    g.drawImage(img,0,0);atlasPixels={w,h,d:g.getImageData(0,0,w,h).data}
   }finally{URL.revokeObjectURL(blobURL)}
  }
  return B.SceneLoader.ImportMeshAsync('','',new Uint8Array(raw),sc,undefined,'.glb')
 }
 const imports=await Promise.all(['host.glb','lexi.glb','relex.glb'].map(model))
 function rig(root,nodes,skin){
  root.rotationQuaternion=null;const joints={}
  for(let n of nodes){let a=n.name.replace(/^Lexi|^Relex/,'');joints[a]={n,q:(n.rotationQuaternion||B.Quaternion.FromEulerVector(n.rotation)).clone()}}
  return {root,joints,skin,morph:root.getChildMeshes().find(m=>m.morphTargetManager)?.morphTargetManager}
 }
 avatar=rig(imports[0].meshes[0],imports[0].transformNodes,true)
 for(const [i,name] of [[1,'Lexi'],[2,'Relex']]){
  const imp=imports[i]
  const mat=imp.meshes[1].material
  mat.rwPixels=atlasPixels
  if(!cpu){
   // A dim diffuse fill preserves the painted fur in shadow.
   mat.ambientColor=rgb('fff1e0')
   mat.directIntensity=.93
   mat.environmentIntensity=.58
   const fill=new B.HemisphericLight('portrait fill '+name,vec(0,.35,-.65),sc)
   fill.groundColor=rgb('e1cddb');fill.diffuse=rgb('ffefe1');fill.intensity=.74
   fill.includedOnlyMeshes=imp.meshes.slice(1)
  }
  guides[name]=rig(imp.meshes[0],imp.transformNodes,false)
 }
 for(let a of sc.materials){if(a.albedoColor){a.metallic=0;a.roughness=.76}}
 try{await prepareHeadTest(imports[2].meshes[1],guides.Relex)}catch(e){console.warn('Meshy head unavailable',e)}
 await scenePacks()
 loaded=true;loading=false
 if(!ui.hidden){show();build()}
 if(cpu){function loop(){requestAnimationFrame(loop);run()}loop()}else engine.runRenderLoop(run)
 }catch(e){fail(e)}
}
function fail(e){console.error(e);drawing=loading=false;$('#rnLoad').hidden=false;$('#rnLoad span').textContent='Ошибка 3D · '+e.message}
const ink='35373d',oak='854e36',brass='cc9953',cream='f2e8d9',ivory='fff9ed',trim='e8d4b8',black='242131'
let seed=32
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function material(id){
 if(typeof id!=='string')return id
 if(mats[id])return mats[id]
 let m=mats[id]=new B.StandardMaterial(id,sc)
 m.specularColor=rgb('19171a')
 if(id.startsWith('!')){m.disableLighting=true;m.emissiveColor=rgb(id.slice(1));return m}
 if(id.startsWith('@')){m.diffuseColor=rgb(id.slice(1));m.specularColor=rgb('b99e72');m.specularPower=48;return m}
 if(id.length===6&&/^[a-f0-9]+$/i.test(id)){m.diffuseColor=rgb(id);return m}
 const t=new B.DynamicTexture('finish-'+id,512,sc,true),c=t.getContext()
 function fill(color){c.fillStyle=color;c.fillRect(0,0,512,512)}
 function noise(scale){
  let a=c.getImageData(0,0,512,512),d=a.data
  for(let i=0;i<d.length;i+=4){let n=scale*(rand()-.5);for(let j=0;j<3;j++)d[i+j]+=n}
  c.putImageData(a,0,0)
 }
 if(id==='curtain7'){
  let g=c.createLinearGradient(0,0,512,0)
  for(let i=0;i<5;i++){
   for(const [p,v] of [[0,'#614330'],[.24,'#ae8662'],[.53,'#edc99a'],[.81,'#ba9177']])g.addColorStop((i+p)/5,v)
  }
  g.addColorStop(1,'#614330');fill(g);noise(7)
 }else if(id==='loungeFloor'){
  if(finishSheet.naturalWidth)swatch(c,finishSheet,2)
  fill('#59453234')
 }else if(finishSheet.naturalWidth&&['wood','door','sunwall','weave','wool','panes'].includes(id)){
  swatch(c,finishSheet,({wood:0,door:0,sunwall:1,weave:2,wool:2,panes:3})[id])
  if(id==='door'||id==='wood')fill(id==='door'?'#210f0eb3':'#3e120959')
  if(id==='sunwall')fill('#fff6de75')
  if(id==='panes'){m.specularColor=rgb('b0b6be');m.specularPower=64}
 }else if(id==='shadow'||id==='glow'){
  let g=c.createRadialGradient(256,256,1,256,256,254)
  g.addColorStop(0,id==='shadow'?'#271522a8':'#ffd0838a');g.addColorStop(.53,id==='shadow'?'#24142960':'#ffb35530');g.addColorStop(1,'#381e1300')
  fill(g);t.hasAlpha=true;m.useAlphaFromDiffuseTexture=true;m.disableLighting=true;m.emissiveTexture=t;m.disableDepthWrite=true
 }else if(id==='wood'||id==='door'){
  let dark=id==='door';fill(dark?'#463735':'#995937')
  for(let i=0;i<550;i++){let p=rand()*512;c.strokeStyle=rand()<.5?'#260c0620':'#ffcd870f';c.lineWidth=rand()*4;c.beginPath();c.moveTo(p,0);c.bezierCurveTo(p+rand()*12,180,p-7,270,p+4,512);c.stroke()}
  noise(12)
 }else if(/^ritsaArt[0-2]$/.test(id)){
  const a=ritsaArt[Number(id.at(-1))];fill('#b2a794');if(a?.naturalWidth)c.drawImage(a,0,0,512,512)
 }else if(id==='ritsaHallTile'){
  fill('#827e72')
  for(let i=0;i<32;i++)for(let j=0;j<5;j++){
   c.fillStyle=(i+j)%2?'#918b70':'#746f68';c.fillRect(i*16+.25,j*102.4+.55,15.5,101.3)
  }
  noise(9);m.specularColor=rgb('77736a');m.specularPower=48
 }else if(id==='ritsaHallCarpet'){
  fill('#777474');noise(58);m.specularColor=rgb('151414')
 }else if(id==='ritsaDoor'){
  fill('#353638');noise(5)
 }else if(id==='tile'){
  fill('#796457')
  for(let i=0;i<32;i++)for(let j=0;j<5;j++){
   c.fillStyle=['#d7be9f','#e3c9aa','#d9c1a8','#dec8b3'][(i*3+j*5)%4];c.fillRect(16*i+.24,102.4*j+1.35,15.52,99.7)
  }
  for(const side of [0,1]){
   const edge=c.createLinearGradient(0,512*side,0,side?324:188)
   edge.addColorStop(0,'#40281d99');edge.addColorStop(1,'#51311d00');fill(edge)
   c.fillStyle='#79563d';c.fillRect(0,side?467:36,512,8)
  }
  noise(5);m.specularColor=rgb('564337')
 }else if(id==='stone'){
  let wall=id==='stone',w=wall?24:16,h=wall?24:85;fill(wall?'#c5ad93':'#968570')
  for(let i=0;i<512;i+=w)for(let j=0;j<512;j+=h){c.fillStyle=wall?['#ecdec8','#f1e2cf','#e9d8c0'][Math.floor(rand()*3)]:((Math.round(i/w)+Math.round(j/h))%2?'#b39d8b':'#ded1b1');c.fillRect(i+1,j+1,w-1,h-1)}
  noise(wall?9:6);m.specularColor=rgb('544d46')
 }else if(id==='glass'){
  let g=c.createLinearGradient(0,0,50,510)
  for(let [k,v] of [[0,'#2d4d69'],[.11,'#406992'],[.68,'#86b4cf'],[.94,'#faf0da'],[1,'#7896a3']])g.addColorStop(k,v)
  fill(g);c.fillStyle='#fffbec28';c.beginPath();c.moveTo(40,0);c.lineTo(180,0);c.lineTo(395,512);c.lineTo(270,512);c.fill()
  if(regionSheet.naturalWidth){c.globalAlpha=.53;swatch(c,regionSheet,0);c.globalAlpha=1}
  c.fillStyle='#0b253863';c.fillRect(0,0,512,24);c.fillRect(0,0,18,512)
 }else if(id==='vista'&&coastImage.naturalWidth){
  if(regionSheet.naturalWidth)swatch(c,regionSheet,0);else c.drawImage(coastImage,666,0,746,746,0,0,512,512)
  m.disableLighting=true;m.emissiveTexture=t
 }else if(id==='vista'||id==='sky'||id==='night'){
  let g=c.createLinearGradient(0,0,0,512)
  g.addColorStop(0,id==='night'?'#17233b':'#468acf');g.addColorStop(.59,id==='night'?'#976986':'#ffecd3');g.addColorStop(1,'#ffd9a7');fill(g)
  for(let k=0;k<4;k++){
   c.beginPath();c.moveTo(0,512)
   for(let i=0;i<=512;i+=3)c.lineTo(i,203+k*58+sin(i*.028+k*5)*22+cos(k+i*.061)*9+rand()*10)
   c.lineTo(512,512);c.fillStyle=['#a6b0bd','#7894a4','#4e7778','#325d53'][k];c.fill()
  }
  for(let i=0;i<48;i++){let p=rand()*512,q=282+rand()*174;c.fillStyle=rand()>.5?'#dbc6ac':'#f3e7d5';c.fillRect(p,q,44,150);c.fillStyle='#885c50';c.fillRect(p-3,q-6,50,8)
   for(let j=0;j<4;j++)for(let k=0;k<3;k++){c.fillStyle=id==='night'&&rand()>.4?'#ffe290':'#556670';c.fillRect(p+4+13*k,q+7+j*21,8,13)}}
  if(id==='night')fill('#121938aa')
  m.disableLighting=true;m.emissiveTexture=t
 }else if(id==='rug'&&finishSheet.naturalWidth){
  swatch(c,finishSheet,2);fill('#473e38a8')
  for(const y of [18,26,486,494]){c.fillStyle='#d2b37f';c.fillRect(0,y,512,2)}
 }else{fill(({rug:'#8a8384',linen:'#fff9f4',wool:'#d89349',road:'#827d7b',drape:'#35374b',plaster:'#f1e5d6'})[id]||'#ece1cf');noise(id==='rug'?70:id==='plaster'?6:id==='road'?9:27)}
 t.update();m.diffuseTexture=t;m.backFaceCulling=false;return m
}
function put(o,X,Y,Z,m){o.position.set(X,Y,Z);o.material=material(m);world.push(o);return o}
function box(X,Y,Z,w,h,d,m,rot=0){let a=put(B.MeshBuilder.CreateBox('block',{width:w,height:h,depth:d},sc),X,Y,Z,m);a.rotation.y=rot;return a}
function ball(X,Y,Z,w,h,d,m){let a=put(B.MeshBuilder.CreateSphere('curve',{segments:8,diameterX:w,diameterY:h,diameterZ:d},sc),X,Y,Z,m);return a}
function cyl(X,Y,Z,r,h,m,r2=r){return put(B.MeshBuilder.CreateCylinder('lathe',{height:h,diameterTop:r*2,diameterBottom:r2*2,tessellation:18},sc),X,Y,Z,m)}
function rod(A,C,r,m){return put(B.MeshBuilder.CreateTube('rail',{path:[vec(...A),vec(...C)],radius:r,tessellation:8,cap:3},sc),0,0,0,m)}
function block(X,Z,w,d,wall=false){blockers.push({X,Z,w:w/2,d:d/2,wall})}
function plane(X,Y,Z,w,h,m,rot=0){let a=put(B.MeshBuilder.CreatePlane('panel',{width:w,height:h,sideOrientation:cpu?B.Mesh.FRONTSIDE:B.Mesh.DOUBLESIDE},sc),X,Y,Z,m);a.rotation.y=rot;return a}
function label(t,X,Y,Z,w,h,bg='#302b32',fg='#ffe4a3',rot=0){
 let id='text'+t+bg+fg
 if(!mats[id]){
 let tex=new B.DynamicTexture(id,{width:512,height:Math.round(512*h/w)},sc,true),c=tex.getContext(),H=tex.getSize().height
 if(bg==='clear'){
  c.clearRect(0,0,512,H);c.shadowColor='#210d05';c.shadowOffsetY=2;c.shadowBlur=0
  const gilt=c.createLinearGradient(0,0,0,H)
  for(const [k,v] of [[0,'#deb270'],[.47,'#fff6ce'],[.54,'#ffd583'],[1,'#b67e3e']])gilt.addColorStop(k,v)
  c.fillStyle=gilt;tex.hasAlpha=true
 }else{c.fillStyle=bg;c.fillRect(0,0,512,H);c.fillStyle=fg}
 c.font='600 '+Math.min(H*.72,770/t.length)+'px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(t,256,H*.53,483)
 const m=mats[id]=new B.StandardMaterial(id,sc);m.diffuseTexture=tex;m.emissiveTexture=tex;m.emissiveColor=rgb('625e57');m.specularColor=rgb('171111')
 if(bg==='clear'){m.useAlphaFromDiffuseTexture=true;m.transparencyMode=B.Material.MATERIAL_ALPHATEST;m.alphaCutOff=.36;m.disableLighting=true}
 tex.update()}
 return plane(X,Y,Z,w,h,mats[id],rot)
}
function shadow(X,Z,w,d,Y=.009){let a=plane(X,Y,Z,w,d,'shadow');a.rotation.x=P/2}
function light(X,Y,Z,p,r,color='ffd59c'){
 let a=new B.PointLight('warm',vec(X,Y,Z),sc);a.diffuse=rgb(color);a.intensity=p;a.range=r;lights.push(a);return a
}
function bevel(X,Y,Z,w,h,d,r,m){
 let q=[],rings=[[-h/2,.01],[-h/2+r*.25,.66],[-h/2+r,1],[h/2-r,1],[h/2-r*.25,.66],[h/2,.01]]
 for(let [y,k] of rings){let path=[]
 for(let i=0;i<4;i++)for(let j=0;j<=4;j++){let a=P/2*(i+j/4);path.push(vec((i===0||i===3?1:-1)*(w/2-r)+cos(a)*r*k,y,(i<2?1:-1)*(d/2-r)+sin(a)*r*k))}
 q.push(path)}
 let a=put(B.MeshBuilder.CreateRibbon('upholstery',{pathArray:q,closePath:true,sideOrientation:B.Mesh.DOUBLESIDE},sc),X,Y,Z,m)
 box(X,Y,Z,w-r*1.95,h,d-r*1.95,m);return a
}
function mark(X,Z,title,act,range=1.55){targets.push({X,Z,title,act,range})}
function lampWall(X,Y,Z){
 box(X,Y+.12,Z+.035,.07,.29,.08,black);rod([X,Y+.22,Z],[X,Y+.22,Z-.22],.018,black)
 cyl(X,Y+.12,Z-.22,.026,.22,black);cyl(X,Y,Z-.22,.05,.09,brass);ball(X,Y-.07,Z-.22,.1,.132,.1,'!fff1bd')
 plane(X,Y,Z-.29,1.08,1.08,'glow')
}
function plant(X,Z,y=0,k=1){
 cyl(X,y+.22*k,Z,.213*k,.44*k,'80513b',.135*k);cyl(X,y+.44*k,Z,.208*k,.03,'433426')
 for(let i=0;i<13;i++){let a=i*2.4,r=(.1+.09*sin(i))*k,H=.26+rand()*.45
 let leaf=ball(X+cos(a)*r,y+(.42+H*.47)*k,Z+sin(a)*r,.115*k,H*k,.061*k,['3b6a48','538354','295441'][i%3]);leaf.rotation.z=-.66*cos(a);leaf.rotation.x=.66*sin(a)}
 shadow(X,Z,.9*k,.76*k,y+.007)
}


// The photo asset changes the render only. The existing route and journal stay authoritative.
function ritsaPhotoReady(){
 return bank.has('hotel_ritsa_photo')&&bank.has('ritsa_photo_door')
}
function placeRitsaPhoto(){
 if(!ritsaPhotoReady())return false
 placeGLB('hotel_ritsa_photo',12,0,0)
 const door=placeGLB('ritsa_photo_door',11.159,0,-.02)
 // build() disposes hinges separately from the placed static assets.
 placed.pop()
 hinges.set('entry',door)
 return true
}
function street(){
 if(!gallery){
  box(12,-.12,-7,98,.19,80,'road');pavedWalk(12,0,6)
  avenue(data.sites.find(h=>h.id==='ritsa'),12,true)
 }
 if(!placeRitsaPhoto()){
 placeGLB('hotel_ritsa',12,0,0)
 for(let X of [10.33,14.01]){
  plane(X,2.29,-.65,1.55,1.51,'glow');light(X,2.2,-.81,.49,2.44)
 }
 let start=world.length;box(12.18,1.47,-.383,1.87,2.69,.13,'door')
 for(let X of [11.73,12.63]){for(let Y of [1,2.13]){box(X,Y,-.42,.78,.95,.07,'513634');box(X,Y,-.46,.63,.79,.055,'422f2c')}cyl(X+(X<12?.32:-.32),1.3,-.56,.028,.38,'@d8ac5c')}
 hinge('entry',11.24,-.39,start)
 label('GRACE   RITSA',12.18,3.46,-1.55,2.21,.39,'#48332a')
 }
 shadow(12,-.19,ritsaPhotoReady()?17:30,1.4);shadow(12.18,-.3,6,4)
 mark(12.18,-.9,'Войти в корпус',()=>unlock('entry',()=>change('lobby',11.18,.42,1.06)),2.1)
}
function windowPanel(X,Z,w,h,Y,rot=0){
 const place=(dx,y,dz,width,H,D,m)=>box(X+dx*cos(rot)+dz*sin(rot),y,Z-dx*sin(rot)+dz*cos(rot),width,H,D,m,rot)
 place(0,Y,0,w+.18,h+.17,.13,'fff5e3')
 plane(X-.085*sin(rot),Y,Z-.085*cos(rot),w,h,night?'night':zone==='salon'?scenicBackdrop(district.reg,Math.round((Z-1.73)/2.96),rot<0):'vista',rot)
 for(let x of [-.49,0,.49])place(w*x,Y,-.115,.047,h,.061,ivory)
 place(0,Y-h/2,-.12,w+.27,.075,.28,ivory)
}
function hinge(name,X,Z,start){
 const a=new B.TransformNode('hinge',sc)
 a.position.set(X,0,Z)
 for(let m of world.splice(start))m.setParent(a)
 hinges.set(name,a)
}
function unlock(name,done){
 if(opening)return
 if(!hinges.has(name)){done();return}
 cancelRoute();reset();api.tone(false,480)
 opening={node:hinges.get(name),done,elapsed:0}
}
function entrance(X,Z,t,rot=0,kind='door'){
 const loc=(dx,y,dz,w,H,d,m)=>box(X+dx*cos(rot)+dz*sin(rot),y,Z-dx*sin(rot)+dz*cos(rot),w,H,d,m,rot)
 loc(0,1.1,0,1.06,2.2,.1,'282326')
 const start=world.length
 loc(0,1.043,-.063,.914,2.08,.056,kind)
 loc(0,1.059,-.097,.805,1.93,.028,'403838')
 loc(0,1.062,-.115,.76,1.87,.016,kind)
 loc(.343,1,-.14,.065,.258,.049,kind==='ritsaDoor'?black:'@c6aa75');loc(.29,1.02,-.204,.191,.041,.045,kind==='ritsaDoor'?black:'@dcb463')
 label(t,X-.14*sin(rot),1.66,Z-.14*cos(rot),.38,.157,'#f3d9ac','#382b26',rot)
 if(t!=='WC')hinge(t,X-.452*cos(rot),Z+.452*sin(rot),start)
}
function stairwell(){
 // A landing and two opposed runs. End-of-flight portals only change the active floor.
 const sign=zone==='up'?1:-1,H=3.12
 for(let Z of [0,2.73])box(20,1,Z,7.1,12,.1,'plaster')
 box(23.45,1,1.35,.1,12,2.7,'plaster')
 for(let k=0;k<2;k++){
  let Z=sign===1?(k===0?2.02:.68):(k===0?.68:2.02)
  for(let j=0;j<10;j++){
   let X=18.45+.36*(k===0?j:9-j),Y=sign*H*(10*k+j+(sign>0?1:0))/20
   box(X,Y-.108,Z,.366,.21,1.3,'b39d89')
   box(X,Y-.026,Z,.37,.05,1.31,trim)
   if(!(j%2))cyl(X,Y+.44,1.36,.023,.88,'@9d9485')
  }
  let y=sign*k*1.56+.94
  rod([k?21.91:18.28,y,1.36],[k?18.28:21.91,y+sign*1.56,1.36],.045,oak)
  box(17.45,sign*k*H-.1,Z,1.71,.2,1.36,trim)
 }
 box(22.69,sign*1.56-.1,1.35,1.56,.2,2.75,trim)
 windowPanel(23.37,1.36,1.6,1.8,sign*1.56+1.6,P/2)
 box(16.6,1,1.35,.12,12,2.81,cream)
 box(20,sign*1.56+4.4,1.35,7,.13,2.82,cream)
 box(20,sign*1.56-2.6,1.35,7,.12,2.8,ink)
 for(let Z of [0,2.72])for(let i=0;i<2;i++)box(17.25,sign*i*H+1.6,Z,1.6,3.8,.08,cream)
 for(let k=0;k<2;k++)label('ЭТАЖ '+(level+sign*k),16.7,1.64+sign*H*k,1.4,1.1,.33,'#134738','#f9d99d',-P/2)
 light(22.58,sign*1.56+2,1.33,1.04,5)
}
function hall(){
 const first=level===1,h=first?3.28:level===5?2.67:2.87
 box(10.98,-.075,1.3,15.7,.15,2.6,first?'ritsaHallTile':'ritsaHallCarpet')
 box(10.98,h+.06,1.28,15.7,.12,2.85,cream)
 box(10.98,h/2,-.07,15.8,h,.14,'plaster')
 box(3.12,h/2,1.27,.14,h,2.55,cream)
 for(let [a,b,Z] of (first?[[3.2,9.85,1.66],[9.85,11.3,2.51],[14.72,18.75,2.51]]:[[3.2,16.58,1.56],[16.58,18.75,2.51]])){
  box((a+b)/2,h/2,Z+.08,b-a,h,.16,'plaster')
  box((a+b)/2,.063,Z-.018,b-a,.126,.05,ink)
  box((a+b)/2,h-.07,Z-.025,b-a,.14,.12,ivory)
 }
 const step=first?9.85:16.58
 box(step,h/2,2.1,.125,h,1.06,cream)
 box(11,.06,.025,15.75,.12,.05,ink)
 for(let i=0;i<5;i++){
  let X=4.82+3*i
  if(!first||i!==2)windowPanel(X,.01,1.51,level===5?.63:1.58,level===5?1.93:1.68,P)
  cyl(X,h-.029,.83,.112,.049,'@cfc2b5');cyl(X,h-.057,.83,.09,.015,'!fffbe4')
  plane(X,h-.068,.83,1.13,1.13,'glow').rotation.x=P/2
  if(i<4){box(X+1.5,.46,.085,.129,.19,.078,ivory);plane(X+1.5,.44,.145,.83,.83,'glow',P)}
  if(i<4&&!first){box(X+1.48,1.62,.08,.75,.54,.055,oak);plane(X+1.48,1.62,.115,.68,.47,'vista',P)}
 }
 const xs=first?[9.12,4.02,3.22]:[17.26,15.83,10.64,9.09,4,3.22]
 data.rooms.filter(r=>r.floor===level).forEach((r,i)=>{
  let end=i===xs.length-1,zz=end?.81:first?1.65:i===0?2.49:1.55
  entrance(xs[i],zz,r.id.slice(1),end?-P/2:0,'ritsaDoor')
  mark(xs[i],zz,(r.mine?'Открыть ':'Номер ')+r.id.slice(1),()=>r.mine?unlock(r.id.slice(1),()=>enterRoom(r)):core('door',r.id),1.32)
  shadow(xs[i],zz,.9,.42)
 })
 if(first){
  // Owner-photo hall: no invented counter or logo.
  box(13.01,h/2,2.59,3.42,h,.16,'plaster')
  box(13.01,.063,2.492,3.42,.126,.05,ivory)
  box(13.01,h-.07,2.485,3.42,.14,.12,ivory)
  for(const X of [11.25,12.76,14.27,15.78,17.33]){
   box(X,2.05,2.435,.13,2.42,.095,'wood')
   box(X,.86,2.33,.58,.055,.37,'wood')
   placeGLB('plant_small1',X+.10,.89,2.27,1.04)
  }
  for(const [i,X] of [12,13.51,16.55].entries()){
   box(X,1.78,2.445,.435,.64,.035,'594236')
   plane(X,1.78,2.416,.415,.62,'ritsaArt'+i)
  }
  placeGLB('sofa_02',14.02,0,.46,1,P,1.14,.90,{sofa_02:['302823',.43]})
  shadow(14.02,.46,1.94,.83);block(14.02,.46,1.84,.76)
  mark(14.02,.96,'Передохнуть',()=>core('relax'),1.03)
  const chairPaint=color=>({modern_arm_chair_01_pillow:[color,.74]})
  for(const [X,color] of [[15.28,'a92f2d'],[16.68,'e8e3d8']]){
   placeGLB('modern_arm_chair_01',X,0,2.08,.75,0,.83,.65,chairPaint(color))
   shadow(X,2.08,.72,.68);block(X,2.08,.65,.66)
   mark(X,1.76,'Передохнуть',()=>core('relax'),.96)
  }
  placeGLB('side_table_01',15.98,0,2.18,.76,0,.84,.72,{side_table_01:['302c2a',.61]})
  placeGLB('plant_small1',15.98,.47,2.18,1.5)
  block(15.98,2.18,.44,.36)
  placeGLB('ottoman_01',17.58,0,2.11,.56,0,.74,.77,{Ottoman_01:['b17876',.9]})
  shadow(17.58,2.11,.58,.57);block(17.58,2.11,.52,.51)
  placeGLB('potted_plant',10.64,0,2.15,1.65);block(10.64,2.15,.40,.42)
  entrance(12.18,.02,'ВЫХОД',P)
  mark(12.18,0,'На улицу',()=>unlock('ВЫХОД',()=>change('street',12.18,-2.05,P)),.62)
  mark(12.98,1.39,'Администратор',()=>meet('desk'),2.36)
 }
 for(let i=0;i<2;i++){
  const up=i===1,Z=up?1.94:.64,enabled=up?level<5:level>1
  if(!enabled){box(18.86,h/2,Z,.12,h,1.33,cream);continue}
  for(let j=0;j<9;j++)box(18.99+j*.36,(up?j:-j-1)*.156-.08,Z,.37,.16,1.28,trim)
  label(up?'↑  '+(level+1):'↓  '+(level-1),18.74,2.17,Z,.74,.36,'#155043','#ffebbb',P/2)
  mark(18.79,Z,up?'Вверх на '+(level+1):'Вниз на '+(level-1),()=>change(up?'up':'down',17.83,up?2.02:.68,P/2),1.59)
 }
 box(21.22,h+.06,1.34,5.1,.13,2.85,cream)
 box(21.22,h/2,1.35,5,h,.136,cream)
 for(let Z of [-.03,2.68])box(21.22,h/2,Z,5,h,.12,cream)
 box(23.48,h/2,1.34,.16,h,2.78,cream)
 windowPanel(23.38,1.36,1.43,1.6,1.51,P/2)
 light(12.9,2.46,.86,1.09,4.6);light(6.7,2.47,.76,.76,5.7);light(17.61,2.26,1,.75,4.65)
}
function bedroom(){
 let big=room.category==='deluxe',attic=level===5,w=big?6.68:3.76,d=big?4.6:clamp(room.area/3.18,4.55,5.54),h=attic?2.82:2.93
 let mid=w/2,end=d-1.6,cx=w-1.27
 for(const side of [-1,1]){
  const Z=end+side*1.12
  if(lamp){
   light(w-.63,1.47,Z,.76,2.35)
   cyl(w-.36,1.445,Z,.143,.26,'!ffdea4',.184)
   for(let y of [1.315,1.58])cyl(w-.36,y,Z,y<1.4?.184:.143,.018,brass)
  }
 }
 for(let j=0;j<7;j++)bevel(w-.184,1.095,end-.84+j*.28,.14,1.55,.268,.044,'a58670')
 for(let j of [-1,1]){
  box(cx-.27+j*.026,.751,end,.011,.01,1.86,'d9b677')
  bevel(w-.957,.909,end+j*.407,.247,.346,.467,.091,'weave')
 }
 box(mid,-.08,d/2,w,.16,d,'rug')
 box(mid,h+.055,d/2,w,.11,d,cream)
 for(let X of [0,w])box(X,h/2,d/2,.12,h,d,'plaster')
 for(let Z of [0,d])box(mid,h/2,Z,w,h,.12,'sunwall')
 if(attic)box(mid,2.57,d-.72,w,.11,1.63,cream).rotation.x=.35
 windowPanel(1.71,d-.08,1.88,attic?.64:1.94,attic?1.57:1.49)
 for(let i=0;i<14;i++){
  let X=i<7?.19+i*.116:2.62+(i-7)*.116
  cyl(X,1.32,d-.23+sin(i*3)*.06,.083,attic?1.65:2.57,i%2?'343442':'424457')
 }
 for(let i=0;i<2;i++){
  let Z=end+(i?1.12:-1.12)
  box(w-.1,1.4,Z,.104,2.8,.72,'wood')
  placeGLB('classicnightstand_01',w-.389,0,Z,.84,P/2,.84,1)
  if(lamp){ball(w-.36,1.433,Z,.121,.16,.12,'!ffebbc');plane(w-.426,1.4,Z,1.34,1.34,'glow',P/2)}
  rod([w-.15,1.64,Z],[w-.36,1.64,Z],.018,ink);cyl(w-.36,1.58,Z,.04,.13,ink)
  shadow(w-.4,Z,1.24,1.12)
 }

 shadow(cx,end,4,2.94)
 bevel(w-.21,.79,end,.18,1.24,1.97,.085,'95786b')
 bevel(cx,.258,end,2.13,.41,1.79,.084,'745447')
 bevel(cx,.551,end,2.16,.251,1.83,.112,'linen')
 if(!shift||!shift.read().done.strip||shift.read().done.bed){
  bevel(cx+.26,.692,end,.88,.056,1.866,.035,'f9f1e4')
  bevel(cx+.43,.734,end,.19,.04,1.879,.018,'eee6db')
 }
 // Gold piping and a soft fabric crown over the headboard.
 for(const side of [-1,1]){
  const z=end+side*.999
  box(w-.272,1.21,z,.045,1.45,.042,brass)
  box(w-.232,1.08,z+side*.035,.02,1.77,.018,'!ffe4ac')
 }
 box(w-.277,1.92,end,.032,.027,2.046,brass)
 bevel(cx-.64,.667,end,.94,.135,1.896,.067,'wool')
 for(let k of [-1,1])box(cx-.64,.51,end+k*.938,.94,.32,.044,'wool')
 if(!shift||!shift.read().done.strip||shift.read().done.bed){
  for(let a of [-1,1]){bevel(w-.671,.781,end+.436*a,.55,.211,.787,.101,'e7ded2')}
 }
 block(cx+.15,end,2.66,1.96);block(w-.34,end,.68,2.73)
 for(let j=0;j<16;j++)box(.092,1.33,end-.99+j*.13,.09,2.6,.071,oak)
 box(.165,1.53,end,.095,1.23,1.98,ink)
 box(.26,1.5,end,.11,.62,1.079,black)
 plane(.324,1.5,end,1.03,.587,tv?'vista':'17232e',-P/2)
 box(.225,.732,end,.36,.069,1.98,'wood');block(.19,end,.4,2)
 if(big){
  // A low framed coastal print above the sitting area, out of the walking path.
  box(4.09,1.73,d-.09,1.78,1.1,.058,'7e5034')
  box(4.09,1.73,d-.128,1.69,1.01,.024,'f5e5d1')
  plane(4.09,1.73,d-.144,1.52,.851,'vista')
  placeGLB('sofa_02',2.07,0,1.44,.95,P)
  block(2.07,1.4,1.73,.86);shadow(2.07,1.4,2.83,1.45)
 }
 // Bath footprint comes from the room ledger. Closed until its fixtures are surveyed.
 let bw=1.38,bd=room.bath/bw
 box(w-bw/2,1.37,bd/2,bw,2.74,bd,cream);block(w-bw/2,bd/2,bw,bd,true)
 entrance(w-bw-.01,.77,'WC',P/2)
 entrance(.886,.066,'ВЫХОД',P)
 mark(.9,.13,tour?'Закончить осмотр':'В коридор',()=>unlock('ВЫХОД',backRoom),1.12)
 mark(.31,end,tv?'Выключить ТВ':'Включить ТВ',()=>{tv=!tv;build()},.94)
 if(!tour)mark(cx-.98,end,'Отдохнуть',()=>core('relax'),1.3)
 mark(w-.79,end-1.21,lamp?'Погасить бра':'Включить бра',()=>{lamp=!lamp;build()},1.17)
 if(!tour)mark(.23,end-.91,'Услуги номера',()=>core('service'),.84)
 light(1.47,2.3,d-.56,night?.13:1.22,5,'fff6eb')
 if(lamp)for(let Z of [end-1.1,end+1.1])light(w-.65,1.33,Z,1.3,2.66)
 return [w,d]
}


let bounds=[0,0],playerRig,baseShadow,returnSpot,shadows,skyLight,sunLight,stage=0,frameTime=0
function change(to,X,Z,A){
 zone=to;x=X;z=Z;face=yaw=A;tilt=to==='salon'?.04:to==='district'?-.17:to==='street'?-.16:to==='room'?.14:.095;zoom=to==='street'?4.4:2.55
 reset();stage=0;api.tone(false,370);build()
}
function enterRoom(r){
 if(api.data().key!==r.id)return core('door',r.id)
 room=r;returnSpot=[x,z,yaw];tv=false;lamp=true;change('room',.81,1.67,room.category==='deluxe'?1.306:.88)
}
function backRoom(){
 if(tour){tour=false;let [X,Z,A,prev,f,prior,spot]=returnSpot;level=f;room=prior;returnSpot=spot;change(prev,X,Z,A);return}
 room=null;change('hall',returnSpot[0],returnSpot[1],returnSpot[2]+P)
}
function batch(){
 let groups=new Map()
 for(let m of world){let group=groups.get(m.material)||[];group.push(m);groups.set(m.material,group)}
 world=[]
 for(let a of groups.values()){
  let m=a.length>1?B.Mesh.MergeMeshes(a,true,true):a[0]
  if(!m)continue
  m.isPickable=false;m.freezeWorldMatrix();world.push(m)
 }
}
function build(){
 if(!loaded)return
 clearAssets()
 for(let a of hinges.values())a.dispose();hinges.clear();opening=null
 if(shadows)shadows.dispose();shadows=null
 for(let o of [...world,...lights])o.dispose()
 lights=[];world=[];targets=[];blockers=[];actors=[];seed=242;near=null;doIt.hidden=true;camDist=zoom
 night=data.night;high=quality===2
 const outside=!!gallery||zone==='district'||zone==='street'||zone==='bay',wet=['rain','storm'].includes(data.weather.weather)
 sc.clearColor=B.Color4.FromColor3(rgb(night?'243553':wet?'a9bdcb':'88c2eb'))
 sc.fogMode=outside?B.Scene.FOGMODE_LINEAR:B.Scene.FOGMODE_NONE;sc.fogColor=rgb(night?'353451':'cbe1ea');sc.fogStart=17;sc.fogEnd=66
 skyLight=new B.HemisphericLight('skylight',vec(-.25,1,-.34),sc);skyLight.groundColor=rgb('c5a896')
 skyLight.intensity=night?.48:outside?.84:.74
 sunLight=new B.DirectionalLight('sun',vec(.41,-.98,.51),sc)
 sunLight.diffuse=rgb(night?'95afea':'ffe6c6');sunLight.intensity=night?.31:outside?.92:.48
 lights.push(skyLight,sunLight)
 if(skyBox){skyBox.dispose();skyBox=null}
 if(bayMotion){bayMotion.dispose();bayMotion=null}
 if(gallery){buildPreview();return}
 if(zone==='district'){sc.fogStart=37;sc.fogEnd=90;districtBuild()}
 else if(zone==='salon')salonBuild()
 else if(zone==='bay'){sc.fogStart=40;sc.fogEnd=109;bayBuild()}
 else if(outside){street();skyBox=plane(0,0,0,286,174,scenicBackdrop('adler'));world.pop()}
 else if(zone==='room'){bounds=bedroom();if(shift)equipment()}
 else if(zone==='up'||zone==='down')stairwell()
 else hall()
 batch()
 bounce(x,z)
 playerRig=heroKind==='Host'?avatar:guides[heroKind]
 for(let r of [avatar,guides.Lexi,guides.Relex])r.root.setEnabled(r===playerRig)
 if(!baseShadow){baseShadow=plane(x,.012,z,1.18,.79,'shadow');baseShadow.rotation.x=P/2;world.pop()}
 function npc(r,X,Z,A,mode){
  r.root.setEnabled(true);r.root.position.set(X,0,Z);r.root.rotation.y=A-P
  actors.push({r,X,Z,A,mode});shadow(X,Z,.99,.67)
 }
 if(zone==='salon'){
  const i=data.sites.findIndex(t=>t.id===district.id)
  const attendant=i%3===1?(playerRig===guides.Lexi?guides.Relex:guides.Lexi):cast.get(staffIds[i%2])
  npc(attendant,deskX,7.86,P,'desk');attendant.root.position.y=attendant.clips?.16:.076
 }
 if(['lobby','hall'].includes(zone)&&level===1){
  let deskRig=playerRig===guides.Lexi?avatar:guides.Lexi
  npc(deskRig,12.5,1.95,P,'desk')
  let other=[avatar,guides.Lexi,guides.Relex].find(v=>v!==playerRig&&v!==deskRig)
  npc(other,14.95,1.22,-1.98,'wave')
  mark(14.98,1.1,'Поговорить',()=>meet('wave'),1.26)
 }
 if(zone==='district'||zone==='bay'||(!outside&&['hall','lobby'].includes(zone))){
  const count=Math.min(cpu?1:quality+1,zone==='district'?(district.id==='ostrovsky'?0:api.occupancy(district.id)):data.load.guests)
  for(let i=0;i<count;i++){
   const person=cast.get(visitorIds[(i+(zone==='district'?data.sites.findIndex(b=>b.id===district.id):0))%visitorIds.length])
   person.root.setEnabled(true)
   let sh=plane(0,.01,0,1.05,.68,'shadow');sh.rotation.x=P/2
   actors.push({r:person,mode:'guest',i,sh})
  }
 }
 if(high&&!cpu){
  sunLight.position.set(x-4,9,z-5);sunLight.autoCalcShadowZBounds=true;sunLight.shadowFrustumSize=outside?23:9
  shadows=new B.ShadowGenerator(1024,sunLight);shadows.usePercentageCloserFiltering=true;shadows.filteringQuality=B.ShadowGenerator.QUALITY_LOW;shadows.bias=.0008;shadows.normalBias=.023;shadows.setDarkness(.38)
  for(let m of world)if(!['glow','shadow'].includes(m.material?.name))m.receiveShadows=true
  for(const p of placed)if(hypot(p.position.x-x,p.position.z-z)<18)for(const m of p.getChildMeshes())shadows.addShadowCaster(m,false)
  for(let a of [playerRig,...actors.filter(a=>a.mode!=='guest').map(a=>a.r)])for(let m of a.root.getChildMeshes())shadows.addShadowCaster(m,false)
 }
 canvas.setAttribute('aria-label',zone==='bay'?'Набережная Адлера · 3D':'Грейс Рица · 3D')
 $('.place b').textContent=zone==='bay'?'Адлер':'Грейс Рица'
 $('.note3').textContent=zone==='bay'?'Игровая реконструкция · побережье':'Игровая реконструкция · корпус № 2'
 if(!shift)routeBtn.innerHTML=zone==='bay'?api.icons('map')+'Курорты':api.icons('key')+'Маршрут'
 const title=zone==='bay'?'Приморская набережная':outside?'Адлер · корпус № 2':room?(tour?'Осмотр · ':'')+room.id+' · '+room.type:zone==='up'||zone==='down'?'Лестница · '+level+' этаж':level===1?'Холл · 1 этаж':(level===5?'Мансарда':'Коридор')+' · '+level+' этаж'
 $('.place small').textContent=title;$('#rnCash').textContent=data.cash
 if(zone==='salon'||zone==='district'){
  canvas.setAttribute('aria-label',district.name+' · 3D')
  $('.place b').textContent=district.name
  $('.place small').textContent=district.region+' · '+(zone==='salon'?'Холл':'Улица')
  $('.note3').textContent='Осмотр · условная реконструкция'
  routeBtn.innerHTML=api.icons('map')+(zone==='district'?'Обойти квартал':'Курорты')
 }
}
function pose(r,t,walk,wave=0,desk=0){
 function rot(k,X,Y=0,Z=0){let a=r.joints[k];if(a)a.n.rotationQuaternion=a.q.multiply(B.Quaternion.RotationYawPitchRoll(Y,X,Z))}
 let s=walk*sin(t),bob=sin(seconds*2.35)
 if(r.skin){
  rot('face',.028*bob,.085*sin(seconds*1.4)+.32*wave)
  rot('spine',.043*walk,0,.026*s)
  for(let i of [-1,1]){
   let k=i===1?'L':'R',w=i===1?wave:0
   rot('thigh'+k,i*s*.52);rot('shin'+k,-.69*Math.max(0,i*cos(t))*walk)
   rot('upper'+k,-i*s*.44+desk*.37,0,-i*(.045+w*1.76))
   rot('lower'+k,.16+.28*walk+desk*.83,0,w*(-1.05+.28*sin(seconds*9)))
  }
 }else{
  const cat=r===guides.Lexi,active=talking?.r===r,clock=seconds+(cat?0:1.72)
  const blink=Math.exp(-Math.pow(((clock+1.3)%3.91-2.06)/.077,2))
  const breath=sin(clock*2.35),stride=walk*sin(t),run=walk>.85&&(keys.has('ShiftLeft')||keys.has('ShiftRight')||hypot(dx,dz)>.95)
  let voice=0,round=0
  if(active)for(const [time,shape,amp] of r.cues||[[.12,0,1]]){
   const delta=elapsed-time
   if(Math.abs(delta)>.19)continue
   const pulse=Math.exp(-((delta/.065)**2))
   voice=Math.max(voice,pulse*amp);round=Math.max(round,pulse*shape)
  }
  const speech=.17*voice
  r.meshyMotion?.pose(voice,blink,round,active)
  const listen=active?Math.min(1,Math.max(0,(elapsed-(r.cues?.at(-1)?.[0]??4)) * 2.8)):0
  if(r.morph){
   r.morph.getTarget(0).influence=.41+.28*wave+.15*breath
   r.morph.getTarget(1).influence=(active?.43:.13)*(1+sin(clock*2.06))
   r.morph.getTarget(2).influence=4.83*speech
   r.morph.getTarget(3).influence=.84*round
   r.morph.getTarget(4).influence=active?.54+.24*breath:.29+.35*wave
   r.morph.getTarget(5).influence=listen*(.67+.22*breath)
  }
  const glance=active?.043*sin(2*clock):.086*sin(clock*.78)
  const nod=active?.033*sin(4*clock)+.043*voice-.038*listen:.034*breath
  rot('Root',0,-.041*stride,0)
  const bow=active&&elapsed<1.38?(cat?.055:.115)*sin(Math.PI*elapsed/1.38)**2:0
  rot('Chest',bow+(run?.14:.042*walk),.13*stride+.019*breath,.019*sin(clock))
  rot('Head',nod-.025+.5*bow,glance-.071*stride,(cat?.047:-.027)*sin(1.72*clock)+listen*(cat?.075:-.062))
  rot('Jaw',speech*(cat?.41:.54)+.009*breath)
  rot('Tail',.15*walk,.38*sin(clock*(cat?2.36:4.7)))
  rot('Brush',.14*sin(clock*2.9),.43*sin(clock*(cat?2.36:4.7)-.84))
  for(let i of [-1,1]){
   const w=i===1?wave:0
   const scale=1-.958*blink
   r.joints['Eye'+i].n.scaling.y=scale
   r.joints['Iris'+i].n.position.x=.0026*sin(clock*1.95)+.002*glance
   rot('Iris'+i,.015*sin(clock*2),(active?(cat?-.087:.108):0)-.55*glance+.014*Math.tanh(5*sin(clock*1.52)))
   rot('Brow'+i,0,0,i*(.036*sin(clock*1.9)+speech*.36))
   rot('Ear'+i,.075*sin(clock*1.5),0,i*(.072+.102*sin(clock*2.45+i)*Math.max(0,cos(clock*1.8))+.09*speech))
   rot('Leg'+i,-stride*i*(run?.78:.51))
   rot('Knee'+i,walk*(run?1.06:.68)*Math.max(0,-i*cos(t)))
   rot('Foot'+i,-.32*walk*Math.max(0,-i*cos(t)))
   rot('Arm'+i,-.058+stride*i*.44-.19*desk-w*.22,0,i*(.086+w*1.24+.018*breath))
   rot('Elbow'+i,-.16-walk*.35-desk*1.38-w*.65,0,i*(.07-desk*.46+w*(1.15+.18*sin(8*seconds))))
   rot('Wrist'+i,-.12+desk*.23,0,i*w*.46*sin(clock*9))
  }
 }
}
function inside(X,Z,margin=.225,camera=false){
 if(zone==='district'||zone==='salon'){
  if(zone==='district'){
   const ax=Math.abs(X),edge=properties[district.id].width*.5
   const front=ax<38-margin&&Z< -1-margin&&Z>(camera?-14:-6.95)+margin
   const lane=ax>edge+.86+margin&&ax<edge+3.33-margin&&Z> -2&&Z<13-margin
   const back=ax<edge+3.33-margin&&Z>10.26+margin&&Z<13.93-margin
   if(!front&&!lane&&!back)return false
  }
  if(zone==='salon'&&(Math.abs(X)>5.11-margin||Z<.14+margin||Z>8.85-margin))return false
  return !blockers.some(b=>(!camera||b.wall)&&Math.abs(b.X-X)<b.w+margin&&Math.abs(b.Z-Z)<b.d+margin)
 }
 if(zone==='bay')return bayInside(X,Z,margin,camera)
 if(zone==='street')return X>.1&&X<24&&Z<-.61-margin&&Z>-17
 if(zone==='room'){if(shift&&X>1.47&&X<2.31&&Z<.76)return false;if(X<margin+.06||Z<margin+.06||X>bounds[0]-margin-.06||Z>bounds[1]-margin-.06)return false}
 else if(zone==='up'||zone==='down'){
  if(X<16.75+margin||X>23.36-margin||Z<margin||Z>2.65-margin)return false
  if(X<22+margin&&Math.abs(Z-1.35)<margin+.06)return false
 }else{
  if(X<3.36+margin||X>18.8-margin||Z<.12+margin||Z>(X<(level===1?9.85:16.58)+margin?(level===1?1.66:1.55):2.5)-margin)return false
 }
 return !blockers.some(b=>(!camera||b.wall)&&Math.abs(b.X-X)<b.w+margin&&Math.abs(b.Z-Z)<b.d+margin)
}
function foot(){
 if(zone==='street')return Math.abs(x-12.18)<1.17?clamp((z+1.85)*.35,0,.3):0
 if(zone!=='up'&&zone!=='down')return 0
 let q=clamp((x-18.27)/3.6,0,1)
 return (zone==='up'?1:-1)*1.56*((z>1.35)===(zone==='up')?q:2-q)
}
function move(vx,vz){
 let n=Math.max(1,Math.ceil(hypot(vx,vz)/.063))
 for(let i=0;i<n;i++){
  if(inside(x+vx/n,z))x+=vx/n
  if(inside(x,z+vz/n))z+=vz/n
 }
}
function stairsDone(){
 if(zone!=='up'&&zone!=='down')return
 let up=zone==='up',far=(z<1.35)===up
 if(x>22.27)stage=1
 if(x<18.11&&(far||x<17.21)){
  if(far)level+=up?1:-1
  change(level===1?'lobby':'hall',18.38,z,-P/2);follow()
 }
}
function hints(){
 const flight=zone==='up'||zone==='down',outside=zone==='street',key=data.key
 let best=Infinity;near=null
 for(let a of targets){
  const u=a.X-x,v=a.Z-z,d=hypot(u,v),dot=(u*sin(yaw)+v*cos(yaw))/(d||1)
  let score=d-.48*dot
  if(d<a.range&&score<best&&(dot>-.4||d<.54)){best=score;near=a}
 }
 let hint=outside?'Подойди к входу · W или джойстик':flight?(stage?'Развернись на площадке и пройди обратно':'Иди до площадки, затем развернись'):room?'Подойди к кровати, телевизору или двери':key?'Ключ '+key+'  ·  этаж '+key[1]:(level===1?'Подойди к администратору за ключом':'Этаж '+level+'  ·  выбери свободный номер')
 if(zone==='bay'){
  hint=data.walked?'Прогулка засчитана · Адлер':'Пройди до смотровой площадки · '+Math.ceil(hypot(x-1,z-18))+' м'
  if(data.walked&&near?.title==='Завершить прогулку')near=null
 }
 if(near?.title.startsWith('Номер ')){let r=data.rooms.find(r=>r.id.endsWith(near.title.slice(-3)));if(r)hint=r.type+' · '+r.label}
 if(tour)hint='Осмотр · без заселения';if(routing)hint='Идём · '+(goalRoom.id||'администратор')
 if(shift){let a=shift.read();hint='Уборка '+a.plan.room+' · '+a.progress+' / '+a.total;near={title:task?task.label+'…':shift.next()?.label||'Вернуться в журнал'}}
 if(zone==='district')hint=z>-.95?'Переулок · осмотр':'Вход · '+Math.ceil(hypot(x,z+1))+' м  /  Осмотр'
 if(zone==='salon')hint='Холл · подойди к стойке или торшеру'
 const tip=$('.tip');if(tip.textContent!==hint)tip.textContent=hint
 let text=opening?'Открываем…':routing?'Остановиться':near?.title|| (flight?'Пройти марш':outside?'К входу':room?'К двери':key&&+key[1]===level?'К номеру':level===1&&!key?'К администратору':'К лестнице')
 if(zone==='bay')text=auto?'Остановиться':near?.title||(data.walked?'Карта курорта':'К площадке')
 if(zone==='district'||zone==='salon')text=auto?'Остановиться':near?.title||(zone==='district'?'К входу':'К стойке')
 if(doIt.dataset.t!==text){doIt.dataset.t=text;doIt.innerHTML='<kbd>E</kbd>'+text}
 doIt.hidden=false
}
function act(){
 if(!drawing||!shade.hidden||opening)return
 if(shift)return shiftAction()
 if(routing){cancelRoute();return}
 if((zone==='district'||zone==='salon')&&auto){cancelRoute();return}
 if(near){near.act();return}
 if(auto){cancelRoute();return}
 if(zone==='bay'){
  if(data.walked)return resortMap()
  auto=[[1,z],[1,18]];aim=-1.24;return
 }
 if(zone==='district')return districtRoute()
 if(zone==='salon'){
  const side=Math.sign(deskX)
  if(z>6.15&&Math.abs(x-deskX)<2.33){auto=[[deskX-side*2.52,z],[deskX-side*2.52,5.25],[deskX,5.25]]}
  else if(Math.abs(x)>2.17&&z>5.99)auto=[[x,5.96],[0,5.96],[0,5.25],[deskX,5.25]]
  else auto=[[0,z],[0,5.25],[deskX,5.25]]
  aim=0;return
 }
 if(zone==='street'){auto=[[12.18,-2]];aim=0}
 else if(zone==='up'||zone==='down'){
  let a=zone==='up'?2.02:.68,b=2.7-a
  auto=(z>1.35)===(a>1.35)?[[22.58,a],[22.58,b],[17.75,b]]:[[17.75,b]]
 }else if(room){
  aim=P;auto=x>1.2&&room.category==='deluxe'?[[3.48,2.15],[.94,2.15],[.94,.7]]:[[.9,z],[.9,.67]]
 }else{
  const a=targets.find(a=>a.title.startsWith('Открыть '))
  let floorGoal=data.key?+data.key[1]:1
  let X=a?a.X<3.5?4.04:a.X:level===1&&!data.key?11.18:18.36
  let Z=a&&a.Z>2?1.53:X>18&&floorGoal>level?1.95:.77
  auto=hallwayRoute(X,Z);aim=a&&a.X<3.5?-P/2:X>18?P/2:!a?1.06:0
 }
}
doIt.onclick=act
function advance(dt,key){
 let u=dx+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),v=-dz+key('KeyW','ArrowUp')-key('KeyS','ArrowDown')
 let speed=(keys.has('ShiftLeft')||keys.has('ShiftRight')||hypot(dx,dz)>.95)?3.65:2.12
 let vx=u*cos(yaw)+v*sin(yaw),vz=v*cos(yaw)-u*sin(yaw)
 if(auto?.length){
  let [X,Z]=auto[0],d=hypot(X-x,Z-z)
  vx=(X-x)/(d||1);vz=(Z-z)/(d||1)
  if(d<.025){vx=vz=0;auto.shift();if(!auto.length){auto=null;if(aim!=null){yaw=aim;aim=null}vx=vz=0;if(routing)nextStop()}}
  else {speed=Math.min(routing?3.5:speed,d/dt);let a=Math.atan2(vx,vz)-yaw;yaw+=Math.atan2(sin(a),cos(a))*Math.min(1,dt*6)}
 }
 const n=Math.max(1,hypot(vx,vz)),X=x,Z=z
 move(vx*speed*dt/n,vz*speed*dt/n)
 let distance=hypot(X-x,Z-z),walk=Math.min(1,distance/(dt*1.88))
 if(auto&&distance<.00001&&n>0&&(vx||vz)&&dt>.01&&['salon','district'].includes(zone))cancelRoute()
 if(walk>.02){let a=Math.atan2(vx,vz)-face;face+=Math.atan2(sin(a),cos(a))*Math.min(1,dt*14)}
 phase+=distance*4.85
 stairsDone()
 return walk
}
function run(){
 if(!drawing||ui.hidden||document.hidden||!shade.hidden)return
 try{
 let now=performance.now(),dt=Math.min(cpu?.28:.09,(now-stamp)/1000||.016)
 if(now-stamp<(quality===0?32:15))return
 stamp=now;seconds+=dt
 if(gallery){viewModel();return}
 if(zone==='bay')bayTick()
 if(districtCars.length)cityTick()
 if(opening){
  opening.elapsed+=dt
  const p=clamp(opening.elapsed/.57,0,1)
  opening.node.rotation.y=1.37*p*p*(3-2*p)
  if(p===1){const fn=opening.done;opening=null;fn()}
 }
 const key=(a,b)=>+(keys.has(a)||keys.has(b))
 const walk=advance(dt,key);if(shift)animateTask(dt);if(!drawing)return
 const y=foot(),player=playerRig.root
 player.position.set(x,y+.037*walk*Math.abs(cos(phase)),z)
 player.rotation.y=face+P
 if(!jobClock)pose(playerRig,phase,walk)
 baseShadow.position.set(x,y+.023,z)
 for(let a of actors){
  if(a.mode==='guest'){
   runClip(a.r,'Walk',seconds*1.35+.43*a.i)
   if(zone==='district'){
    const T=seconds*.072+a.i*2.7,X=19*sin(T),Z=-3.37-.58*a.i
    a.r.root.position.set(X,.016*Math.abs(sin(7*seconds)),Z)
    a.sh.position.set(X,.013,Z);a.r.root.rotation.y=cos(T)>0?-P/2:P/2
    continue
   }
   const t=seconds*.48+2*a.i,xx=7.42+2.86*sin(t)
   a.r.root.position.set(xx,.017*Math.abs(sin(8*t)),.54+a.i*.24)
   if(zone==='bay'){
    const T=seconds*.096+1.91*a.i,Z=5+16*sin(T)
    a.r.root.position.set(a.i%2?-.12:2.39,.018*Math.abs(sin(7*seconds)),Z)
    a.sh.position.set(a.r.root.position.x,.013,Z);a.r.root.rotation.y=cos(T)>0?P:0
    continue
   }
   a.sh.position.set(xx,.013,.54+a.i*.24)
   a.r.root.rotation.y=cos(t)>0?-P/2:P/2
  }else{
   const desk=a.mode==='desk',active=talking===a
   const az=active?(desk?.095:1.238):Math.atan2(a.X-x,a.Z-z)
   const theta=clamp(az,desk?-.82:.52,desk?.82:1.64)
   const r=a.r.root
   r.rotation.y+=Math.atan2(sin(theta-r.rotation.y),cos(theta-r.rotation.y))*Math.min(1,dt*6.8)
   const greet=active?Infinity:seconds%8
   if(a.r.clips)runClip(a.r,'Idle',seconds)
   else pose(a.r,0,0,!desk&&greet<2.34?Math.min(1,greet*3,(2.34-greet)*3):0,desk&&zone==='salon'?.96+.05*sin(seconds*4):0)
  }
 }
 if(shadows)sunLight.position.set(x-4,9+y,z-5)
 let target=zoom
 for(let i=.05;i<zoom;i+=.06)if(!inside(x-i*sin(yaw),z-i*cos(yaw),.105,true)){target=i-.05;break}
 camDist=Math.min(target,camDist+dt*5)
 if(shift){yaw=P;tilt=.135;camDist=2.24}
 let first=camDist<1.47
 player.setEnabled(!first&&!talking);baseShadow.setEnabled(!first&&!talking)
 let dist=first?0:camDist
 cam.position.set(x-sin(yaw)*dist,y+(first?1.54:1.52+Math.min(.77,dist*.245)),z-cos(yaw)*dist)
 cam.rotation.set(tilt+(first?0:.155),yaw,0)
 if(shift){cam.position.set(room.category==='deluxe'?2.97:1.33,2.17,bounds[1]-.48);cam.setTarget(vec(x,.92,z))}
 if(skyBox){
  skyBox.position.set(cam.position.x+sin(yaw)*62,17,cam.position.z+cos(yaw)*62)
  skyBox.rotation.y=yaw
 }
 if(talking){elapsed+=dt;portrait()}
 for(let a of actors){
  const pos=a.r.root.position
  a.r.root.setEnabled(talking?talking===a:hypot(cam.position.x-pos.x,cam.position.z-pos.z)>.65)
  if(a.sh)a.sh.setEnabled(!talking)
 }
 if(!talking)hints()
 if(cpu)cpu(quality,walk>.1||!!auto||!!drag,talking?.r.root,elapsed);else sc.render()
 }catch(e){fail(e)}
}
function onKey(e){
 if(ui.hidden)return
 e.stopImmediatePropagation()
 if(gallery){
  if(e.type==='keydown'&&e.target.tagName!=='SELECT'){
   if(e.code==='Escape')backToResorts()
   else if(e.code==='ArrowRight')cycle(1)
   else if(e.code==='ArrowLeft')cycle(-1)
  }
  return
 }
 if(onMap){if(e.type==='keydown'&&e.code==='Escape')returnAtlas();return}
 if(talking){
  if(e.type==='keydown'&&e.code==='Escape')closeTalk()
  return
 }
 if(e.type==='keyup'){keys.delete(e.code);return}
 if(e.code==='Escape'){if(shade.hidden)leave();else resume();return}
 if(!shade.hidden||task)return
 if(['KeyE','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)act();return}
 if(e.code==='Equal'||e.code==='Minus')zoom=clamp(zoom+(e.code==='Equal'?-.5:.5),0,6)
 if(e.code.startsWith('Arrow')||['KeyW','KeyS','KeyA','KeyD'].includes(e.code)){cancelRoute();e.preventDefault()}
 keys.add(e.code)
}
for(let t of ['keydown','keyup'])window.addEventListener(t,onKey,true)
window.addEventListener('blur',reset)
canvas.onpointerdown=e=>{if(talking)return;drag=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag?.[0]!==e.pointerId)return
 if(gallery){
  spin=clamp(spin+(e.clientX-drag[1])*.005,-.69,.69)
  pitch=clamp(pitch+(e.clientY-drag[2])*.003,-.06,.38)
  drag=[e.pointerId,e.clientX,e.clientY];return
 }
 yaw+=(e.clientX-drag[1])*.006;tilt=clamp(tilt+(e.clientY-drag[2])*.004,-1,1);drag=[e.pointerId,e.clientX,e.clientY]}
canvas.onpointerup=canvas.onpointercancel=()=>drag=null
canvas.onwheel=e=>{e.preventDefault();if(gallery){lens=clamp(lens+e.deltaY*.001,.55,1.22);return}zoom=clamp(zoom+e.deltaY*.005,0,7)}
stick.onpointerdown=e=>{if(task)return;cancelRoute();thumb=e.pointerId;stick.setPointerCapture(thumb);stick.onpointermove(e)}
stick.onpointermove=e=>{if(thumb!==e.pointerId)return;let r=stick.getBoundingClientRect(),R=r.width*.335;dx=(e.clientX-r.left-r.width/2)/R;dz=(e.clientY-r.top-r.width/2)/R;let n=Math.max(1,hypot(dx,dz));dx/=n;dz/=n;stick.firstChild.style.transform='translate('+dx*R+'px,'+dz*R+'px)'}
stick.onpointercancel=stick.onpointerup=()=>{dx=dz=0;thumb=null;stick.firstChild.style.transform='none'}
// COAST_MODULE
function ritsaEntry(){
 if(['district','salon'].includes(zone)){
  zone='street';x=9.6;z=-8.5;face=yaw=.265;tilt=-.19;zoom=4.65;level=1;room=null;tour=false
 }
 return open()
}
return {open:ritsaEntry,resortMap}
}
