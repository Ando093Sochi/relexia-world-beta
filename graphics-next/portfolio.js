// Architectural previews are read-only. Cross-region travel always goes through trip().
const regionSheet=new Image(),finishSheet=new Image()
regionSheet.src='regions.webp';finishSheet.src='finishes.webp'
const extraReady=Promise.all([regionSheet.decode(),finishSheet.decode()]).catch(()=>{})
const folio=tag(ui,'section','rwFolio')
folio.hidden=true
let gallery=null,comparePlan=false,lens=1,spin=.27,pitch=.19
function regionIndex(reg){return reg==='mountain'?1:reg==='armenia'?3:['gagra','machara','sukhum','gudauta'].includes(reg)?2:0}
function swatch(ctx,img,index,w=512,h=512){
 if(!img.naturalWidth)return
 const x=img.naturalWidth/2,y=img.naturalHeight/2
 ctx.drawImage(img,(index%2)*x+3,(index>>1)*y+3,x-6,y-6,0,0,w,h)
}
function chooseBuilding(id,plan=false){
 if(loading)return
 hideAtlas();cancelRoute();reset();data=api.data()
 gallery=data.sites.find(b=>b.id===id);comparePlan=plan
 if(!gallery)return
 ui.hidden=false;ui.classList.add('inFolio')
 folio.hidden=false;folio.replaceChildren()
 const {name,reg,region,id:key,detail}=gallery,ost=key==='ostrovsky',state=data.site,design=data.plan
 const selected=data.sites.findIndex(h=>h.id===gallery.id)
 lens=1;spin=ost?.36:.29;pitch=.17
 const top=tag(folio,'div','rwTourBar')
 tag(top,'button','',api.icons('map')+'Карта').onclick=backToResorts
 const sel=tag(top,'select','');sel.setAttribute('aria-label','Выберите объект сети')
 for(const h of data.sites){let opt=new Option(h.name,h.id);opt.selected=h.id===key;sel.add(opt)}
 sel.onchange=()=>chooseBuilding(sel.value)
 const legend=tag(folio,'div','rwCaption')
 let status=ost?(plan?'Визуализация проекта':state?.opened?'Введён в игре':state?'Строительство · этап '+(state.stage+1)+' из 6':'Существующее здание'):'Фасад'
 tag(legend,'small','',region+'　/　'+String(selected+1).padStart(2,'0')+' из '+data.sites.length)
 tag(legend,'h2','',name)
 tag(legend,'p','',ost?(status+(plan?' · '+['Орех','Белый дуб','Графит'][design.tone]+' · '+(design.wellness?'Бани':'SPA')+' · '+(design.dining?'Пивной зал':'Ресторан'):' · каменное покрытие')):detail)
 tag(legend,'div','rwFine','Условная реконструкция · вращайте и приближайте')
 const buttons=tag(legend,'div','rwSteps')
 if(key!=='ritsa'&&!plan&&!(ost&&state))tag(buttons,'button','',ost?'Улица':'Осмотр 3D').onclick=walkAround
 if(ost)tag(buttons,'button','',plan?'Текущее состояние':'Показать проект').onclick=()=>chooseBuilding(key,!plan)
 const go=tag(buttons,'button','goHotel',data.weather.region!==reg?'Выбрать транспорт':ost?'К стройке':key==='ritsa'?'К входу':'Посетить отель')
 go.onclick=()=>{
  if(loading)return
  if(!ost&&key!=='ritsa'&&data.weather.region===reg){api.interact('visit',key);return walkAround()}
  stopPreview()
  if(key==='ritsa'&&data.weather.region==='adler'){api.locate();room=null;level=1;tour=false;returnSpot=null;zone='street';x=9.6;z=-8.5;tilt=-.19;zoom=4.65;yaw=face=.265;open()}
  else core('visit',key)
 }
 const prev=tag(folio,'button','rwPrev','‹'),next=tag(folio,'button','rwNext','›')
 prev.setAttribute('aria-label','Предыдущий объект');next.setAttribute('aria-label','Следующий объект')
 prev.onclick=()=>cycle(-1);next.onclick=()=>cycle(1)
 for(const j of [1,-1]){
  const mag=tag(folio,'button','rwMag '+(j>0?'plusGlass':'minusGlass'),j>0?'＋':'−')
  mag.setAttribute('aria-label',j>0?'Приблизить':'Отдалить')
  mag.onclick=()=>{lens=clamp(lens-j*.14,.55,1.22)}
 }
 open()
}
function cycle(i){if(gallery)chooseBuilding(data.sites[(data.sites.findIndex(h=>h.id===gallery.id)+i+data.sites.length)%data.sites.length].id)}
function stopPreview(){
 gallery=null;folio.hidden=true;ui.classList.remove('inFolio');drawing=false;reset();size()
}
function backToResorts(){
 if(loading)return
 stopPreview()
 if(canResume){drawing=true;build()}
 resortMap()
}
function viewModel(){
 // Repaint the software renderer only when the camera or viewport changes.
 if(cpu){
  const key=[lens,spin,pitch,canvas.clientWidth,canvas.clientHeight,!!drag].join('/')
  if(gallery.viewKey===key)return
  gallery.viewKey=key
 }
 const aspect=canvas.clientWidth/canvas.clientHeight,vertical=aspect<.94
 const [cx,cy,cz,w,h]=gallery.frame
 const fov=vertical?1.01:.74
 const distance=Math.max(w/(aspect*(vertical?.84:.68)),h/(vertical?.47:.59))*.5/Math.tan(fov/2)*lens
 const yaw=spin+(cpu?0:.018*sin(seconds*.41))
 cam.fov=fov
 cam.position.set(cx-distance*sin(yaw)*cos(pitch),Math.max(1.7,cy+distance*sin(pitch)),cz-distance*cos(yaw)*cos(pitch))
 cam.rotation.set(pitch+(vertical?.075:.058),yaw,0)
 if(skyBox){skyBox.position.copyFrom(cam.position);skyBox.rotation.y=yaw;skyBox.position.x+=sin(yaw)*90;skyBox.position.z+=cos(yaw)*90;skyBox.position.y-=90*Math.tan(pitch-.067)}
 if(cpu)cpu(quality,!!drag);else sc.render()
}
let skyBox
function scenicBackdrop(reg,panel=-1,reverse=false){
 const i=regionIndex(reg),id='far'+i+night+panel+reverse
 if(!mats[id]){
  const mat=mats[id]=new B.StandardMaterial(id,sc)
  const t=new B.DynamicTexture(id,{width:1024,height:1024},sc,false),g=t.getContext()
  if(panel<0)swatch(g,regionSheet,i,g.canvas.width,g.canvas.height)
  else if(regionSheet.naturalWidth){
   const w=regionSheet.naturalWidth/2,h=regionSheet.naturalHeight/2
   g.drawImage(regionSheet,(i%2)*w+(.025+.325*(reverse?2-panel:panel))*w,(i>>1)*h+.26*h,.294*w,.48*h,0,0,g.canvas.width,g.canvas.height)
  }
  if(night){g.fillStyle='#14294e99';g.fillRect(0,0,1024,1024)}
  t.update();mat.diffuseTexture=t;mat.emissiveTexture=t;mat.disableLighting=true;mat.fogEnabled=false;mat.backFaceCulling=false
 }
 return mats[id]
}
function buildPreview(){
 const h=gallery
 for(const a of [avatar,guides.Lexi,guides.Relex])a.root.setEnabled(false)
 if(baseShadow)baseShadow.setEnabled(false)
 canvas.setAttribute('aria-label',h.name+' · осмотр фасада')
 sc.fogStart=105;sc.fogEnd=175
 const ost=h.id==='ostrovsky',build=data.site,planned=ost&&(comparePlan||build?.opened)
 const id=planned?'future':h.id,{width:W,height:H,entry}=id==='ritsa'&&ritsaPhotoReady()?{...properties[id],width:14.5,height:15.25}:properties[id]
 const wood=h.reg==='mountain'||id==='glamping',slate='374452',mid=12
 const span=planned?3*W+5:W
 gallery.frame=[mid,H*.49,2.4,span+1.6,H+1.3]
 skyBox=plane(0,0,0,396,146,scenicBackdrop(h.reg));world.pop()
 box(mid,-.12,-6,165,.19,110,'road');pavedWalk(mid,0,10)
 if(id==='ritsa')street()
 else{
  for(const j of (planned?[-1,0,1]:[0])){
   const X=mid+j*(W+2)
   placeGLB('hotel_'+id,X,0,0)
   if(planned){
    const t=j<0?(data.plan.wellness?'БАНИ':'SPA'):j?(data.plan.dining?'ПИВНОЙ ЗАЛ':'РЕСТОРАН'):'ОСТРОВСКИЙ'
    label(t,X,2.69,-1.02,3.54,.59,['#795135','#867453','#494556'][data.plan.tone])
   }else sign4(h,X,entry)
   shadow(X,-.11,W*1.41,4.7)
  }
  if(ost&&build&&!comparePlan&&!build.opened){
   if(typeof cast!=='undefined'&&cast.has('worker_male')){
    const worker=cast.get('worker_male')
    worker.root.setEnabled(true);worker.root.position.set(mid-3.1,0,-2.61);worker.root.rotation.y=-.67
    runClip(worker,'PickUp',.68)
   }
   // Construction scaffolding only appears after the core starts the calendar.
   const stage=Math.min(5,Math.max(0,build.stage))
   for(let j=0;j<=stage;j++)for(let k=0;k<5;k++){
    const X=mid-W/2+.38+j*2.32,Y=1.55+k*3.12
    box(X,Y,-1,.082,3.15,.082,'465368')
    box(X+1.15,Y+.96,-1,2.37,.12,.6,'d7823c')
    box(X+1.15,Y,-1,.054,3.86,.064,slate).rotation.z=.636
   }
  }
 }

 // Public pavement and street planting. Keep circulation clear at the entry.
 // Overlapping windbreaks mask the transition into the atmospheric distance.
 for(let j=-13;j<=13;j++){
  const X=mid+j*4.25,Z=15+rand()*2.5
  const H=6.9+rand()*4.1
  const paint=leafMat(false,j&1)
  plane(X,H*.38,Z,H*1.17,H,paint)
  if(j%2===0)plane(X,H*.54,Z+3,8.35,H*1.08,leafMat(wood,j&1),.29)
 }
 const blooms=flowers(),r=gallery.frame[3]*.49
 for(let side of [-1,1]){
  const X=mid+side*(r+.32)
  // Surrounding street frontage stands outside the surveyed property.
  if(!planned&&!wood&&h.reg!=='armenia'){
   for(let j=0;j<2;j++){
    const bx=mid+side*(r+10.55+j*10.8)
    placeGLB(blocks4[(j+(side>0?1:4))%6],bx,0,6.7,10,0,j?8.7:7.8,9.9)
    shadow(bx,1.46,12,4.5)
   }
  }
  if(!wood&&h.reg!=='armenia')placeGLB('tree_palm_detailed_tall',X,0,-1,4.65+side*.4,side)
  for(let k=0;k<5;k++){
   let Z=k*3.6+1,x0=X+side*(.66+sin(k)*1.1)
   const hh=(5.4+rand()*3.24)*(wood?1.28:1)
   cyl(x0,1.9,Z,.14,3.8,'725640',.28)
   canopy(x0,Z,hh,wood||k%3===1,k)
   shadow(x0,Z,5,4)
  }
  for(let k=0;k<3;k++){
   const x0=mid+side*(Math.max(3,r*.76)+k*2.51),Z=-6.66
   if(!k){
    cyl(x0,1.63,Z,.06,3.26,slate,.111);cyl(x0,.32,Z,.135,.63,slate,.188)
    cyl(x0,3.3,Z,.215,.49,'!ffeece',.158);cyl(x0,3.66,Z,.037,.24,slate,.305)
    if(night)plane(x0,3.34,Z-.32,2.1,2.1,'glow')
   }
   box(x0,.33,Z,2.28,.65,.82,slate);box(x0,.6,Z,2.31,.044,.85,brass)
   plane(x0,.99,Z,2.45,1.12,blooms)
   plane(x0,.93,Z-.34,2.45,.96,blooms)
   for(let j of [-.99,0,.99])plane(x0,.9,Z,1.25,1.01,blooms,P/2)
   shadow(x0,Z,3.24,2.13)
  }
 }
 if(!wood){
  roadCar('sedan_sports',mid-5,-8.46,-P/2)
  roadCar('van',mid+7,-11.89,P/2)
 }
 batch()
 bounce(mid,-4)
}
function pavedWalk(cx,z,radius){
 const blocks=paint('cutstone',512,512,(g,w,h)=>{
  rect(g,'#887869',0,0,w,h)
  for(let y=0;y<16;y++)for(let x=-1;x<8;x++){
   const X=x*64+(y%2?32:0)
   rect(g,'#ebd3bb',X,y*32,63,31)
   rect(g,['#bcad9c','#cdbca9','#c9b8a5','#c6b7a4'][rand()*4|0],X+1,y*32+1,62,30)
  }
  for(let i=0;i<11000;i++)rect(g,'#5e422c22',rand()*w,rand()*h,2,1.5)
 })
 for(let i=-radius;i<=radius;i++){
  for(let k=0;k<3;k++)plane(cx+i*7,-.003,z-3.5+7*k,7,7,blocks).rotation.x=P/2
  box(cx+i*7,.004,z-6.97,6.97,.063,.22,cream)
  box(cx+i*7,-.004,z-10.89,3.52,.012,.124,'e0d9c7')
  box(cx+i*7,-.005,z-7.51,7,.01,.115,'e4c785')
 }
}

// Three intersecting layers per tree, with a different silhouette for cypress.
// Leaf clusters are drawn once at startup and cached with the other materials.
function canopy(x,z,H,taper,k){
 const w=taper?H*.44:H*.83
 for(let i=0;i<3;i++)plane(x,H*(taper?.5:.605),z,w,H*(taper?1:.87),leafMat(taper,(i+k)&1),i*P/3+.12*k)
}
function leafMat(taper,variant){
 const mat=paint('leaves-'+taper+'-'+variant,512,512,(g,w,h)=>{
  const palette=variant?['#172f27','#224a38','#396135','#617e33','#88a444','#b2bc64']:['#102d2c','#173f34','#235738','#31723b','#65913e','#8bac53']
  // Independent seed so switching scenes never affects the layout of other props.
  let state=1181+variant+(taper?230:0)
  const r=()=>((state=state*16807%2147483647)/2147483647)
  const crown=(x,y,radius,shade)=>{
   for(let k=0;k<52;k++){
    const a=2*P*r(),v=Math.sqrt(r()),dx=v*cos(a),dy=v*sin(a)
    const b=Math.max(0,Math.min(5,Math.round(shade-.71*dx-1.2*dy+r()*1.23)))
    g.fillStyle=palette[b]
    g.beginPath();g.ellipse(x+radius*dx,y+radius*dy,radius*(.09+.085*r()),radius*(.07+.055*r()),r()*P,0,2*P);g.fill()
   }
  }
  g.fillStyle='#284532'
  g.beginPath();g.ellipse(255,taper?295:262,taper?97:151,166,0,0,2*P);g.fill()
  for(let i=0;i<510;i++){
   const t=r(),u=r()*2-1,R=taper?Math.sin(t*P*.79)**.83:Math.sqrt(4*t*(1-t))
   const x=256+u*186*R,y=36+t*421
   crown(x,y,(16+r()*32)*Math.min(1,R+.27),.55+(1-t)*1.46-u*.76+r()*.95)
  }
 })
 mat.diffuseTexture.hasAlpha=true;mat.transparencyMode=B.Material.MATERIAL_ALPHATEST
 return mat
}
