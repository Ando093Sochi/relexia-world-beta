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
 if(ost)tag(buttons,'button','',plan?'Текущее состояние':'Показать проект').onclick=()=>chooseBuilding(key,!plan)
 const go=tag(buttons,'button','goHotel',data.weather.region!==reg?'Выбрать транспорт':ost?'К стройке':key==='ritsa'?'К входу':'Посетить отель')
 go.onclick=()=>{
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
function scenicBackdrop(reg){
 const i=regionIndex(reg),id='far'+i+night
 if(!mats[id]){
  const mat=mats[id]=new B.StandardMaterial(id,sc)
  const t=new B.DynamicTexture(id,{width:1024,height:1024},sc,false),g=t.getContext()
  swatch(g,regionSheet,i,g.canvas.width,g.canvas.height)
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
 const compact=h.style==='cabins',count=ost?(planned?3:1):compact?3:1
 const levels=ost?(planned?3:5):h.levels,cols=ost&&planned?4:h.bays
 const W=cols*(compact?1.76:2.86),H=levels*3.13,span=(W+1.6)*count
 const accent=ost&&planned?['795135','cfb88b','494556'][data.plan.tone]:h.trim.slice(1)
 const wall=ost&&!planned?'d6c6ae':h.wall.slice(1),slate='374452'
 const style=h.style,wood=compact||style==='alpine',deck=['round','bay','red','curve','deck','eaves'].includes(style)
 const gable=wood||['bay','eaves','stone'].includes(style)
 const mid=12
 const ritsa=h.id==='ritsa'
 gallery.frame=[mid,ritsa?7.45:H*.49,1.8,ritsa?27:span+2,ritsa?16:H+(gable?3:1.6)]
 skyBox=plane(0,0,0,396,146,scenicBackdrop(h.reg));world.pop()
 box(mid,-.22,1,206,.4,194,'road')
 pavedWalk(mid,0,7)
 if(ritsa)street()
 else{

  for(let i=0;i<count;i++){
   const C=mid+(i-(count-1)/2)*(W+1.6),Z=i===1?0:count>1?2:0
   box(C,H/2,Z+4,W,H,8,compact?'wood':wall)
   box(C,.36,Z+3.99,W+.21,.72,8.24,accent)
   box(C,H+.15,Z+4,W+.63,.31,8.52,accent)
   box(C,H-.17,Z+4,W+.36,.21,8.45,cream)
   if(gable){
    for(let side of [-1,1])box(C,H+1,Z+4+side*2.35,W+.96,.27,5.3,accent).rotation.x=.33*side
    box(C,H+.53,Z+4,W,1.14,3.8,wall)
   }
   if(planned){
    // Project signage changes with the original 54.9 design settings.
    const sign=[data.plan.dining?'ПИВНОЙ ЗАЛ':'РЕСТОРАН','ОСТРОВСКИЙ',data.plan.wellness?'БАНИ':'SPA'][i]
    label(sign,C,H+.587,Z-.09,5.21,.84,'#263941')
    for(let side of [-1,1])box(C+side*2.35,H+.27,Z+.16,.095,.64,.41,slate)
   }
   for(let f=0;f<levels;f++){
    const Y=f*3.13
    box(C,Y+.14,Z+4,W+.12,.23,8.24,style==='red'?accent:'f9e9cf')
    for(let j=0;j<cols;j++){
     let X=C+(j-(cols-1)/2)*(W/cols)
     const centre=Math.abs(X-C)<1.6
     if(f===0&&centre)continue
     const curved=centre&&['round','bay','glass','curve'].includes(style)
     const BZ=Z-(curved?1.05:0)
     if(curved)box(X,Y+1.56,BZ+.58,2.85,3.12,1.12,wall)
     const wid=compact?1.29:style==='mirror'||style==='glass'?2.74:2.12
     box(X,Y+1.58,BZ-.068,wid+.15,2.34,.14,accent)
     plane(X,Y+1.58,BZ-.15,wid,2.19,((f+j)%4===1||style==='mirror')?'glass':'panes')
     box(X,Y+.44,BZ-.224,wid+.29,.11,.4,ivory)
     box(X+.03,Y+2.78,BZ-.22,wid+.25,.13,.31,accent)
     // Recessed reveals and a small sun shade keep the glazing distinct from the wall.
     for(const edge of [-1,1])box(X+edge*(wid*.5+.022),Y+1.58,BZ-.214,.058,2.24,.146,slate)
     box(X,Y+2.615,BZ-.176,wid,.116,.039,'534942')
     if(!compact&&style!=='mirror')box(X,Y+1.6,BZ-.19,.06,2.16,.045,slate)
     if(style==='arch'||style==='crown'||style==='stone'){
      for(let k=0;k<8;k++){
       const a=P*(k+.5)/8
       box(X+cos(a)*1.13,Y+2.35+sin(a)*.59,BZ-.21,.47,.12,.19,'ffefce').rotation.z=Math.atan2(.59*cos(a),-1.13*sin(a))
      }
     }
     if(f&&deck){
      box(X,Y+.2,BZ-.62,2.85,.19,1.53,style==='red'?accent:ivory)
      for(let y of [.29,1.17])box(X,Y+y,BZ-1.33,2.85,.055,.05,slate)
      for(let k=-4;k<=4;k++)box(X+k*.317,Y+.73,BZ-1.33,.038,.9,.038,slate)
     }
    }
    for(let side of [-1,1])for(let q=0;q<3;q++)plane(C+side*(W/2+.024),Y+1.65,Z+1.44+q*2.57,1.6,2.01,q%2?'panes':'glass',-P/2*side)
   }
   for(let j=0;j<=cols;j++){
    const X=C+(j-cols/2)*(W/cols)
    if(Math.abs(X-C)<1.1)continue
    box(X,H/2,Z-.13,wood?.28:.16,H,.32,wood||style==='stripe'||style==='mirror'?accent:cream)
   }
   for(let k of [-1,1]){
    box(C+k*1.52,1.37,Z-.3,.2,2.73,.65,accent)
    plane(C+k*.72,1.36,Z-.24,1.33,2.55,'panes')
    cyl(C+k*.17,1.33,Z-.39,.034,.71,brass)
    lampWall(C+k*1.6,2.12,Z-.56)
   }
   box(C,2.86,Z-.85,4.59,.23,2.29,accent)
   box(C,2.736,Z-1.97,4.53,.036,.05,'!ffdda1')
   if(!compact)label(h.name.toUpperCase(),C,2.93,Z-2.025,3.49,.46,'#273b43')
   for(let k=0;k<3;k++)box(C,.045+k*.087,Z-.99+.15*k,4.44-.14*k,.09,2.11-.27*k,'eadac5')
   shadow(C,Z-.47,W*1.56,6.6)
   shadow(C,Z-.27,6.7,4.4,.015)
  }
  if(ost&&build&&!comparePlan&&!build.opened){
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
  if(!wood&&h.reg!=='armenia')palm(X,-1,7.3+side*.77)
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
 batch()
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
