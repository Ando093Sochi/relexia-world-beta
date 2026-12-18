// Adler, a playable interpretation of the public waterfront, in metres.
// The map and distant skyline are illustrations. Foreground geometry is local to this zone.
const coastImage=new Image()
coastImage.src='sochi.webp'
const coastReady=coastImage.decode().catch(()=>{})
let bayMotion=null,sails=[],traffic=[]
function bayInside(X,Z,margin,camera){
 if(camera)return X>-8&&X<7.6&&Z>-20&&Z<32
 if(X< -2.95+margin||X>4.35-margin||Z< -14+margin||Z>24-margin)return false
 return !blockers.some(b=>Math.abs(X-b.X)<b.w+margin&&Math.abs(Z-b.Z)<b.d+margin)
}
function bayTick(){
 const tide=mats["baysea"+(night?"N":"D")]?.diffuseTexture
 if(tide){
  tide.uOffset=.0035*sin(seconds*.72)+.0012*sin(seconds*1.83)
  tide.vOffset=.0018*cos(seconds*.57)
 }
 for(const {node,x0,z0,k} of sails){
  const t=seconds*.48+k
  node.position.set(x0+.47*sin(t*.4),-1.68+.064*sin(t*2.35),z0+2.6*sin(.34*t))
  node.rotation.set(.02*sin(t*1.7),.28*sin(t*.34),.043*cos(t*2.4))
 }
 for(const [i,n] of traffic.entries())n.position.z=4+(i%2?-1:1)*((seconds*(i%2?5.8:4.7)+23*i+25)%88-44)
}
function bayBuild(){
 const blue='235575',sand='edd2a6',foam='fff9ed',steel='223f52'
 bayMotion=new B.TransformNode('marina',sc);sails=[];traffic=[]
 // All directions share a common horizon colour and cloud height at the seams.
 function backdrop(g,w,h,city){
  const sky=g.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,'#70a7ec');sky.addColorStop(.57,'#9ccfff')
  sky.addColorStop(.90,'#ffe1c1');sky.addColorStop(1,'#699fc2')
  rect(g,sky,0,0,w,h)
  if(!coastImage.naturalWidth)return
  const layer=document.createElement('canvas');layer.width=w;layer.height=h
  const c=layer.getContext('2d')
  if(city&&regionSheet.naturalWidth){
   const rw=regionSheet.naturalWidth/2,rh=regionSheet.naturalHeight/2
   c.drawImage(regionSheet,4,4,rw-8,rh*.56,0,.22*h,w,h*.73)
  }else if(city)c.drawImage(coastImage,0,0,1672,368,0,.345*h,w,h*.655)
  else c.drawImage(coastImage,0,0,640,87,0,.37*h,w,h*.51)
  c.globalCompositeOperation='destination-in'
  const fade=c.createLinearGradient(0,0,w,0)
  for(const [p,a] of [[0,0],[.16,1],[.84,1],[1,0]])fade.addColorStop(p,'rgba(255,255,255,'+a+')')
  rect(c,fade,0,0,w,h)
  const m=c.createLinearGradient(0,0,0,h)
  m.addColorStop(.35,'#fff0');m.addColorStop(.58,'#fffe')
  m.addColorStop(.74,'#fffe');m.addColorStop(city?1:.88,'#fff0')
  rect(c,m,0,0,w,h)
  g.drawImage(layer,0,0)
  const haze=g.createLinearGradient(0,.82*h,0,h)
  haze.addColorStop(0,'#ffe9d100');haze.addColorStop(.71,'#ffe0bd96')
  haze.addColorStop(.72,'#90bfdc');haze.addColorStop(1,'#5892bd')
  rect(g,haze,0,.82*h,w,.18*h)
 }
 const horizon=paint('horizon',2048,1024,(g,w,h)=>backdrop(g,w,h,true))
 const coastSky=paint('sky',1024,512,(g,w,h)=>backdrop(g,w,h,false))
 plane(0,22,62,132,47,horizon)
 plane(0,22,-54,132,47,coastSky,P)
 plane(-66,22,4,116,47,coastSky,P/2)
 plane(66,22,4,116,47,coastSky,-P/2)
 const sea=paint('sea',1024,1024,(g,w,h)=>{
  const grd=g.createLinearGradient(0,0,w,0)
  for(const [p,c] of [[0,'#15508d'],[.56,'#1479b3'],[.87,'#0eabc5'],[1,'#7de4ce']])grd.addColorStop(p,c)
  rect(g,grd,0,0,w,h)
  for(let i=0;i<32000;i++){
   let x=rand()*w,y=rand()*h
   rect(g,rand()>.42?'#99ecee54':'#003f683d',x,y,1+rand()*11,rand()*3)
  }
  for(let i=0;i<1450;i++)rect(g,'#ffffffaa',rand()*w,rand()*h,rand()*6,1.3)
  for(const [x,y] of [[0,0],[0,h]]){
   const wash=g.createLinearGradient(x,y,x,y?y-260:260)
   wash.addColorStop(0,'#5892bd');wash.addColorStop(1,'#5892bd00')
   rect(g,wash,0,0,w,h)
  }
 })
 const water=plane(-38,-1.23,4,66,119,sea);water.rotation.x=P/2
 box(-5.84,-1.4,6,5.75,.71,112,sand)
 for(let i=0;i<50;i++)box(-8.57+rand()*.29,-1.03,i*1.36-24,.09+rand()*.35,.055,.7+rand(),foam)
 const paving=paint('pavement',1024,1024,(g,w,h)=>{
  rect(g,'#9b8a80',0,0,w,h)
  for(let j=0;j<20;j++)for(let i=-1;i<10;i++){
   rect(g,['#ddcab5','#dfc6aa','#e6d3bc','#d5c3ad'][rand()*4|0],(i+(j%2)*.5)*102.4,j*51.2,101.5,50.2)
  }
  for(let i=0;i<20000;i++)rect(g,'#ac8f7b50',rand()*w,rand()*h,2,2)
 })
 for(let z=-36;z<=52;z+=8)plane(.8,-.012,z,8,8,paving).rotation.x=P/2
 box(.8,-.45,5,8,.84,91,'decdb5')
 for(let x of [-2.49,-2.33,3.54,3.7])box(x,.003,6,.062,.007,88,'a47756')
 box(7.31,-.1,5,5.4,.175,105,'696a74')
 for(let z=-36;z<52;z+=4)box(7.25,-.007,z,.09,.015,2,cream)
 box(9.92,-.07,5,.44,.28,106,cream)
 for(let y of [.23,.96])box(-3.13,y,6,.095,.075,86,steel)
 for(let i=-17;i<28;i++){
  const z=2*i
  box(-3.13,.53,z,.18,1.04,.18,foam);box(-3.13,1.066,z,.24,.082,.24,cream)
  for(let f of [.5,1,1.5])box(-3.13,.56,z+f,.034,.78,.034,steel)
 }
 const blooms=flowers()
 for(let z of [-19,-10,-1,8,17,26,36]){
  placeGLB('tree_palm_detailed_tall',4.14,0,z,3.64+rand(),z);placeGLB('tree_palm_bend',-4.89,-1,z+2,4.06+rand(),z)
  shadow(3.04,z+.7,3.5,4.8)
  shadow(-4.89,z+2,5.6,4.5,-1.03)
  // Low stone flower troughs, outside the through path.
  box(4.04,.24,z+1,.78,.51,3.3,'ceac8b')
  box(4.04,.53,z+1,.86,.09,3.37,cream)
  block(3.92,z+1,1,3.4)
  for(let i=0;i<3;i++){
   const Z=z-.1+i*1.1
   plane(3.92,.84,Z,1.15,.62,blooms,P/2)
   plane(4.14,.91,Z,1.15,.74,blooms,P/2)
   plane(4.02,.83,Z-.37,.82,.59,blooms)
   plane(4.02,.83,Z+.14,.82,.61,blooms)
  }
  cyl(-2.87,1.55,z+4,.043,3.1,steel,.086)
  cyl(-2.87,.29,z+4,.11,.58,steel,.17)
  cyl(-2.87,3.26,z+4,.177,.42,'!fff1bf',.115)
  cyl(-2.87,3.55,z+4,.03,.19,steel,.26)
  if(night)plane(-2.87,3.22,z+3.94,2,2,'glow')
  block(-2.89,z+4,.29,.29)
  let bz=z+4
  placeGLB('painted_wooden_bench',3.54,0,bz,1.52,P/2,1.08,1.16)
  shadow(3.51,bz,1.35,2.93);block(3.54,bz,.63,2.14)
  cyl(-5.93,.01,z+5.8,.032,2.13,oak)
  cyl(-5.93,1.27,z+5.8,.04,.5,z>0?'ef8056':'26788a',1.33)
  cyl(-5.93,1.15,z+5.8,.53,.2,'fff2d6',1.03)
 }
 for(let j=0;j<9;j++){
  const z=-30+j*10
  placeGLB(blocks4[j%6],16,0,z,9.86,P/2,10+j%3,10)
  if(j%2===0)placeGLB(j%4?'building_l':'building_m',31,0,z,10,P/2,8.2,10)
 }
 for(let i=0;i<3;i++)sails.push({node:placeGLB(i===1?'boat_speed_a':'boat_sail_a',0,0,0,1.35),x0:-15-i*7,z0:13-11*i,k:i*2.36})
 for(const [i,key] of ['taxi','sedan_sports','van','suv_luxury'].entries())
  traffic.push(roadCar(key,i%2?8.57:6.04,0,i%2?0:P))
 for(const end of [-1,1]){
  const z=4+end*50
  box(3.9,-.36,z,14,.68,11,'cdb79b')
  placeGLB(end>0?'building_g':'building_d',5,0,z+end*3,11,end>0?0:P,8,9)
  for(let i=0;i<4;i++)placeGLB('tree_palm_bend',-2+i*3.65,0,z-end*4,4.6-.42*(i%2),i)
 }
 mark(1,18,'Завершить прогулку',()=>{
  if(!api.data().walked&&api.walk()){data=api.data();api.tone(true,560)}
 },2.3)
}

// Street materials and planting shared between the coast and the inspection camera.
 function paint(id,w,h,draw){
  let key='bay'+id+(night?'N':'D')
  if(mats[key])return mats[key]
  let m=mats[key]=new B.StandardMaterial(key,sc),t=new B.DynamicTexture(key,{width:w,height:h},sc,true),g=t.getContext()
  // NullEngine can cap the backing canvas at 512 px. Retain the full image.
  g.setTransform(g.canvas.width/w,0,0,g.canvas.height/h,0,0)
  draw(g,w,h)
  if(night){g.fillStyle='rgba(9,24,57,.67)';g.fillRect(0,0,w,h)}
  t.update();m.backFaceCulling=false;m.diffuseTexture=t;m.emissiveTexture=t;m.disableLighting=true;m.disableDepthWrite=false;m.fogEnabled=false
  return m
 }
 function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function flowers(){
 const blooms=paint('hydrangeas',512,256,(g,w,h)=>{
  // Layer individual petals over leaves. One reusable texture for all planters.
  for(let i=0;i<200;i++){
   let x=rand()*w,y=135+rand()*120
   g.beginPath();g.ellipse(x,y,9+rand()*8,14+rand()*24,rand()*4,0,2*P)
   g.fillStyle=['#427143','#234e34','#6b9148','#95af5c'][i%4];g.fill()
  }
  for(let i=0;i<8;i++){
   let x=40+60*i,y=100+rand()*69
   for(let j=0;j<68;j++){
    const a=rand()*6.28,d=Math.sqrt(rand())*43
    let u=x+sin(a)*d,v=y+cos(a)*d
    g.fillStyle=(i%3?['#a12663','#d5467f','#fb85ad','#fcb6cc']:['#c48796','#ffc4ae','#fff5dc','#fffdf9'])[Math.floor((y-v+56)/29)]
    for(let k=0;k<4;k++){
     g.beginPath();g.arc(u+4*cos(k*P/2),v+4*sin(k*P/2),4.8,0,2*P);g.fill()
    }
    rect(g,'#ffeeb9',u-2,v-2,4,4)
   }
  }
 })
 blooms.diffuseTexture.hasAlpha=true;blooms.transparencyMode=B.Material.MATERIAL_ALPHATEST
 return blooms
}
