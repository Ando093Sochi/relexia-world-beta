// Portrait studio. The renderer is allocated only on first use and released on exit.
const Studio68=(()=>{
let engine,scene,canvas,angle=.14,wait,active,last,raf
const colors=['#577ca5','#f29151','#197566','#233951']
function load(){
 if(window.BABYLON)return Promise.resolve()
 return wait??=new Promise((resolve,reject)=>{let script=document.createElement('script');script.src='babylon.js';script.onload=resolve;script.onerror=reject;document.head.append(script)})
}
function hide(){
 active=null;last=null
 cancelAnimationFrame(raf)
 if(engine){engine.dispose();engine=scene=canvas=null}
}
function show(el,a,pal,zoom){
 last=[el,a,pal,zoom];active=el
 cancelAnimationFrame(raf)
 raf=requestAnimationFrame(async()=>{
  if(!el.isConnected||active!==el)return
  try{
   if(!window.BABYLON){el.querySelector('small').textContent='Загружаем 3D…';await load()}
   if(!el.isConnected||active!==el)return
   if(!BABYLON.Engine.isSupported())throw Error('WebGL')
   const c=el.querySelector('canvas')
   if(c!==canvas){
    hide();active=el;last=[el,a,pal,zoom];canvas=c;engine=new BABYLON.Engine(c,true,{preserveDrawingBuffer:true,stencil:false})
    engine.setHardwareScalingLevel(1/Math.min(1.7,devicePixelRatio))
    let start
    c.onpointerdown=e=>{start=e.clientX;c.setPointerCapture(e.pointerId)}
    c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId)&&scene){angle+=(e.clientX-start)*.017;start=e.clientX;scene.root.rotation.y=angle;scene.render()}}
    c.ondblclick=()=>{angle=0;scene.root.rotation.y=0;scene.render()}
   }
   el.querySelector('small').textContent='Вращайте пальцем'
   engine.resize();scene?.dispose();scene=model(BABYLON,engine,a,pal,zoom);scene.render()
   let ref=scene;scene.executeWhenReady(()=>{if(scene===ref)scene.render()})
  }catch(err){
   console.warn('2D',err.message)
   el.querySelector('small').textContent='Примерка · 2D'
   el.querySelector('canvas').hidden=true
   el.querySelector('svg.preview')?.remove()
   el.insertAdjacentHTML('afterbegin',fallback(a,pal,zoom))
  }
 })
}
addEventListener('resize',()=>{if(active)show(...last)})
function model(B,engine,a,pal,zoom){
 const sc=new B.Scene(engine),V=(...xyz)=>new B.Vector3(...xyz)
 sc.clearColor=new B.Color4(0,0,0,0)
 const root=sc.root=new B.TransformNode('hero',sc),cam=new B.FreeCamera('studio',V(0,3.8,-13),sc)
 cam.mode=B.Camera.ORTHOGRAPHIC_CAMERA
 const h=a.height/178,sy=zoom?5.59*h:3.26,w=zoom?1.44:3.56,ratio=engine.getRenderWidth()/engine.getRenderHeight()
 cam.position.y=sy+.7;cam.setTarget(V(0,sy,0));cam.orthoLeft=-w*ratio;cam.orthoRight=w*ratio;cam.orthoTop=w;cam.orthoBottom=-w
 root.scaling.y=h;root.rotation.y=angle
 let light=new B.HemisphericLight('sky',V(-.4,1,-.8),sc);light.intensity=.93;light.groundColor=B.Color3.FromHexString('#c4aaa6')
 let rim=new B.DirectionalLight('sun',V(.6,-.6,.7),sc);rim.intensity=.48
 let bounce=new B.DirectionalLight('rim',V(-1,-.5,-1),sc);bounce.intensity=.54
 const mats={}
 function mat(c){
  if(!mats[c]){let m=new B.StandardMaterial(c,sc);m.diffuseColor=B.Color3.FromHexString(c);m.specularColor=new B.Color3(.055,.055,.055);m.backFaceCulling=false;mats[c]=m}
  return mats[c]
 }
 function obj(o,x,y,z,c,parent=root){o.parent=parent;o.position=V(x,y,z);o.material=mat(c);return o}
 function ball(c,x,y,z,rx,ry,rz,r=0,parent){
  let o=obj(B.MeshBuilder.CreateSphere('shape',{segments:13,diameter:2},sc),x,y,z,c,parent)
  o.scaling=V(rx,ry,rz);o.rotation.z=r;return o
 }
 function tube(c,points,r,parent=root){
  return obj(B.MeshBuilder.CreateTube('stroke',{path:points.map(p=>V(...p)),radius:r,tessellation:9,cap:3},sc),0,0,0,c,parent)
 }
 function form(c,rows,x=0,parent=root){
  let pathArray=rows.map(([y,w,d,z=0,cx=0])=>Array.from({length:33},(_,i)=>{let t=i*Math.PI/16;return V(cx+w*Math.cos(t),y,d*Math.sin(t)+z)}))
  return obj(B.MeshBuilder.CreateRibbon('tailored',{pathArray,sideOrientation:B.Mesh.DOUBLESIDE},sc),x,0,0,c,parent)
 }
 const f=a.sex,wgt=(a.weight-72)/94,mus=a.muscle/100,old=(a.age-18)/57
 const skin=pal.skin[a.skin],hair=pal.hair[a.hair],shoe=pal.shoe[a.shoe],shirt=colors[a.outfit],pants=['#263d55','#f3d9b4','#28373e','#263653'][a.outfit],trim='#fff8e9',dark='#29202a',gold='#e6ac58'
 const shoulder=.72-.1*f+.21*mus+.22*wgt,waist=.535-.095*f+.46*wgt,hip=.57+.035*f+.27*wgt,belly=.38+.38*wgt
 const head=new B.TransformNode('face',sc);head.parent=root;head.position.y=5.56;head.scaling.x=[1,1.1,.94][a.face]+wgt*.12
 root.scaling.x=1+.025*wgt
 ball(skin,0,4.76,.01,.267,.49,.25)
 form(skin,[[-.76,.06,.09,-.13],[-.72,.24,.31,-.11],[-.59,.41-.06*f,.45,-.04],[-.37,.54-.05*f,.53],[-.15,.59,.56],[.19,.585,.57],[.44,.52,.52],[.63,.37,.38],[.73,0,0]],0,head)
 const brow=old>.75?'#817168':hair
 for(let d of [-1,1]){
  ball(skin,d*.575,-.13,0,.115,.18,.09,0,head)
  ball('#bc7963',d*.607,-.12,-.072,.053,.108,.024,0,head)
  if(a.extra===2)ball(gold,d*.614,-.29,-.06,.062,.062,.062,0,head)
  let x=d*(.208+.014*a.face),y=-.087-old*.03,op=.103+.012*f-.024*old
  ball('#fff7e7',x,y,-.523,.124,op,.041,0,head)
  ball('#53382c',x,y,-.561,.067,op*.86,.019,0,head)
  ball('#171823',x,y,-.574,.045,op*.68,.014,0,head)
  ball('#ffffff',x-.025,y+.038,-.588,.02,.02,.011,0,head)
  tube(dark,[[x-.125,y+.012,-.532],[x-.08,y+op*.84,-.553],[x,y+op,-.566],[x+.09,y+op*.7,-.551],[x+.13,y+.02,-.527]],.012+.006*f,head)
  tube(brow,[[d*.085,.084,-.56],[d*.202,.13+.025*a.face,-.555],[d*.313,.135,-.495],[d*.37,.092,-.46]],.035-.011*f,head)
  if(old>.38)tube('#b47964',[[d*.13,-.24,-.54],[d*.23,-.241,-.51],[d*.307,-.21,-.47]],old*.009,head)
  if(a.extra===1){
   tube('#232d43',Array.from({length:25},(_,i)=>[x+.194*Math.cos(i*Math.PI/12),y+.147*Math.sin(i*Math.PI/12),-.626]),.022,head)
   tube('#232d43',[[d*.39,y+.03,-.627],[d*.62,y+.05,-.03]],.022,head)
  }
  if(a.style!==4){
   ball(hair,.497*d,.235,.085,.13,.373,.4,d*.16,head)
   if(old>.54)ball('#b5abb0',.545*d,.18,-.185,.063,old*.22,.13,0,head)
   if(a.style===3){for(let j=0;j<4;j++)ball(hair,d*(.48+j*.041),-.21,.19-j*.07,.137,.88,.18,d*.11,head)}
  }
 }
 if(a.extra===1)tube(dark,[[-.05,-.075,-.627],[0,-.045,-.646],[.05,-.075,-.627]],.021,head)
 ball(skin,0,-.215,-.542,.093,.132,.102,0,head)
 ball(skin,0,-.275,-.588,.102,.069,.086,0,head)
 if(a.beard){
  let c=a.beard===1?'#795040':brow
  form(c,[[-.76-(a.beard-1)*.124,0,0,-.19],[-.71,.31,.38,-.085],[-.57,.447,.487,-.023],[-.48,.475,.509,-.02],[-.45,.42,.45]],0,head)
  for(let d of [-1,1])tube(c,[[d*.55,-.155,-.15],[d*.48,-.33,-.28],[d*.36,-.48,-.37]],a.beard*.038,head)
 }
 tube(f?'#a84443':'#8c4336',[[-.167,-.393,-.503],[-.08,-.433,-.541],[.01,-.44,-.553],[.119,-.422,-.53],[.166,-.38,-.511]],f?.026:.019,head)
 if(a.style!==4){
  ball(hair,0,.418,.13,.601,.404,.506,0,head)
  ball(hair,0,.04,.383,.53,.58,.253,0,head)
  for(let j=0;j<7;j++){
   let x=(j-3)*.153
   ball(hair,x,.517+.13*Math.cos(x*4),-.267,.181,.213+(a.style===1?.146:0),.246,-.42,head)
  }
  ball(hair,-.09,.49,-.41,.462,.153+(a.style===1?.13:0),.199,.24,head)
  if(a.style===2)ball(hair,0,.847,.235,.329,.326,.304,0,head)
  if(a.style===3)ball(hair,0,-.384,.386,.677,.962,.287,0,head)
 }
 for(let d of [-1,1]){
  let x=d*(hip*.52),leg=.272+.1*wgt+.03*mus
  form(pants,[[.27,.151,.17,0,.076*d],[.36,.18,.187,0,.08*d],[1.16,.206,.219,0,.04*d],[1.57,.218,.221,0,.04*d],[2.43,leg,.292+.138*wgt],[2.88,leg,.305+.134*wgt],[3.04,.195,.2]],x)
  if(a.outfit===2)tube('#ecebea',[[x+d*.23,.37,0],[x+d*.24,1.3,0],[x+d*leg,2.4,0]],.019)
  ball(trim,x+.08*d,.108,-.123,.218,.094,.395)
  ball(shoe,x+.08*d,.206,-.12,.211,.154,.373)
  ball(shoe,x+.08*d,.295,.018,.194,.151,.202)
  for(let j=0;j<3;j++)tube(shoe===trim?dark:'#ccd6dc',[[x+.08*d-.12,.334,-.15-.053*j],[x+.08*d+.12,.334,-.15-.053*j]],.012)
  let ax=shoulder-.071,offset=d*(.25+.14*wgt)
  form(skin,[[2.56,.096,.105,-.051,offset],[3.17,.145+.033*mus,.149,-.036,offset],[3.39,.14,.15,0,.185*d],[3.84,.148+.088*mus,.186,0,.144*d],[4.32,.186,.181]],d*ax)
  ball(skin,d*ax+offset,2.461,-.067,.132,.246,.13,d*.053)
  ball(skin,d*ax+offset-d*.067,2.51,-.161,.065,.132,.067,d*.12)
  form(shirt,[[a.outfit===3?2.68:3.67,.192+.075*mus,.221,0,a.outfit===3?offset:.169*d],[4.19,.212+.079*mus,.249,0,.08*d],[4.422,.183,.208],[4.535,0,0,0,-d*.098]],d*ax)
  if(a.outfit===2)ball(trim,d*(ax+.08*d*d),4.09,0,.244+.08*mus,.04,.266)
 }
 ball(pants,0,2.786,0,hip,.387,.382+.11*wgt)
 form(shirt,[[2.76,hip,.387+.15*wgt],[2.81,hip+.025,.402+.15*wgt],[3.13,waist+.04,belly,-wgt*.08],[3.45,waist,belly,-wgt*.11],[3.98,shoulder*.89,.397+.155*wgt+.061*f,-f*.05],[4.31,shoulder,.373+.1*wgt],[4.478,shoulder*.89,.308],[4.62,.26,.26],[4.62,.22,.21]])
 ball(a.outfit===3?trim:shirt,0,4.608,0,.307,.054,.299)
 if(a.outfit===3){
  for(let d of [-1,1])tube(trim,[[d*.21,4.575,-.194],[0,4.043,-.446]],.066)
  tube('#ab4734',[[0,4.559,-.305],[0,4.09,-.449]],.058)
 }else if(a.outfit===1){
  for(let j=0;j<4;j++)ball(trim,0,4.43-j*.248,-.411-.13*wgt,.035,.035,.035)
 }else{ball('#ecf6f7',-.31,4.128,-.366-wgt*.158,.083,.061,.033)}
 if(a.extra===3)tube(gold,[[-.24,4.69,-.137],[-.224,4.465,-.327],[0,4.17,-.492-.157*wgt],[.224,4.465,-.327],[.24,4.69,-.137]],.026)
 return sc
}
function fallback(a,p,z){
 let h=p.hair[a.hair],skin=p.skin[a.skin],w=1+(a.weight-70)/190,sh=33+a.muscle/10,face=[28,32,25][a.face],age=(a.age-18)/55
 return '<svg class="preview" style="position:absolute;inset:0;width:100%;height:100%" viewBox="'+(z?'40 0 120 115':'0 0 200 330')+'"><g transform="translate(100 317) scale('+w+' '+(a.height/210)+') translate(-100 -317)"><path d="M81 173L78 302M119 173L123 302" stroke="#30455b" stroke-width="31"/><path d="M61 305h34m12 0h34" stroke="'+p.shoe[a.shoe]+'" stroke-width="17"/><path d="M'+(100-sh)+' 99L48 193M'+(100+sh)+' 99L152 193" stroke="'+skin+'" stroke-width="17" stroke-linecap="round"/><path d="M'+(100-sh)+' 83Q100 69 '+(100+sh)+' 83L'+(132-a.sex*8)+' 167H'+(68+a.sex*8)+'Z" fill="'+colors[a.outfit]+'"/><ellipse cx="100" cy="50" rx="'+face+'" ry="34" fill="'+skin+'"/>'+(a.style!==4?'<ellipse cx="100" cy="26" rx="33" ry="'+(12+a.style*3)+'" fill="'+h+'"/>':'')+'<path d="M86 50h6m16 0h6M92 65q8 6 16 0" fill="none" stroke="#37272a" stroke-width="3"/><path d="M77 46l-4 9m54-9 4 9" stroke="silver" stroke-width="'+(age*9)+'"/><path d="M77 68q23 26 46 0" fill="none" stroke="'+h+'" stroke-width="'+a.beard*5+'"/>'+(a.extra?'<circle cx="100" cy="'+(80+a.extra*10)+'" r="6" fill="gold"/>':'')+'</g></svg>'
}
return {hide,show}
})()
