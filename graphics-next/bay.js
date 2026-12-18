// Adler, a playable interpretation of the public waterfront, in metres.
// The map and distant skyline are illustrations. Foreground geometry is local to this zone.
const coastImage=new Image()
coastImage.src='sochi.webp'
const coastReady=coastImage.decode().catch(()=>{})
let bayMotion=null,sails=[],traffic=[]
// Real, shallow rolling wave geometry shared by WebGL and the CPU renderer.
function bayWave(X,Z,t){
 return .042*sin(X*.82+Z*.13+t*1.35)+.022*sin(X*1.64-Z*.33+t*1.91)+.011*cos(X*2.7+Z*.51+t*2.4)
}
function beachHeight(X){
 const p=[[-12,-1.69],[-9.3,-1.34],[-8.25,-1.19],[-6.3,-.93],[-3.23,-.81]]
 for(let i=1;i<p.length;i++)if(X<=p[i][0]){
  const [a,y]=p[i-1],[b,z]=p[i],u=Math.max(0,Math.min(1,(X-a)/(b-a)))
  return y+(z-y)*u
 }
 return p.at(-1)[1]
}
function bayFoamX(line,Z,t){
 return -8.73-line*.92+.18*sin(Z*.56+t*1.18+line*1.4)+.09*sin(Z*1.31-t*.64)
}
let baySurfaceMeshes=[],bayLastWave=-Infinity
function baySurface(mesh,X,Z,mat,kind){
 put(mesh,X,-1.23,Z,mat);world.pop();mesh.parent=bayMotion;mesh.isPickable=false
 const p=mesh.getVerticesData(B.VertexBuffer.PositionKind)
 baySurfaceMeshes.push({mesh,p,base:Float32Array.from(p),normal:mesh.getVerticesData(B.VertexBuffer.NormalKind),indices:mesh.getIndices(),X,Z,kind})
 return mesh
}
function updateBaySurface(t,force=false){
 if(!force&&t-bayLastWave<.13)return
 bayLastWave=t
 for(const a of baySurfaceMeshes){
  const {p,base,X,Z,kind}=a
  for(let i=0;i<p.length;i+=3){
   const z=base[i+2]+Z
   if(kind>=0){
    const center=bayFoamX(kind,z,t),width=.54+.46*sin(z*.95+t*.9+kind)
    p[i]=center-X+base[i]*width
   }
   p[i+1]=bayWave(p[i]+X,z,t)+(kind>=0?.014:0)
  }
  B.VertexData.ComputeNormals(p,a.indices,a.normal)
  a.mesh.updateVerticesData(B.VertexBuffer.PositionKind,p,true)
  a.mesh.updateVerticesData(B.VertexBuffer.NormalKind,a.normal)
 }
}
function bayWaterGeometry(sea){
 baySurfaceMeshes=[];bayLastWave=-Infinity
 baySurface(B.MeshBuilder.CreateGround('rolling sea',{width:66,height:119,subdivisions:42,updatable:true},sc),-38,4,sea,-1)
 for(let i=0;i<3;i++){
  baySurface(B.MeshBuilder.CreateGround('breaking wave '+i,{width:.16+i*.045,height:86,subdivisionsX:2,subdivisionsY:112,updatable:true},sc),-8.73-i*.92,6,i===0?'!e1f4ed':i===1?'!bededa':'!99cdd0',i)
 }
 updateBaySurface(seconds,true)
}
function bayBeachGeometry(sand){
 const rows=[]
 for(let i=0;i<=72;i++){
  const z=-50+i*112/72
  rows.push([-12,-9.3,-8.25,-6.3,-3.23].map(X=>vec(X,beachHeight(X)+.025*sin(z*.41)*Math.max(0,1-Math.abs(X+7)/4),z)))
 }
 put(B.MeshBuilder.CreateRibbon('sloping pebble beach',{pathArray:rows,sideOrientation:B.Mesh.DOUBLESIDE},sc),0,0,0,sand)
}
// Use genuine 3D foliage instead of alpha-textured cards that can show black
// backgrounds. Keep the existing planter collision envelope unchanged.
function bayPlanter(z,q){
 const offsets=q===0?[-.82,.82]:[-1.02,0,1.02]
 for(const [i,d] of offsets.entries()){
  const key=i===1&&q>0?'fern_1':'bush_common_flowers'
  const sx=key==='fern_1'?.235:.32,sy=key==='fern_1'?.43:.37,sz=key==='fern_1'?.32:.43
  placeGLB(key,4.04,.56,z+1+d,sx,i%2?P:0,sy,sz)
 }
}
function bayCityProfile(j){
 const variants=[
  ['building_e',9.0,6.9,8.2,19.1],
  ['building_a',9.0,8.0,8.4,18.3],
  ['building_g',8.4,8.1,8.3,18.7],
  ['building_h',9.4,7.1,8.5,19.0],
  ['building_b',8.8,9.0,8.2,18.8],
  ['building_type_k',8.8,7.0,8.0,18.2],
  ['building_d',9.3,8.4,8.7,18.9],
  ['building_type_a',8.5,7.9,8.0,19.0],
  ['building_g',8.8,8.7,8.3,18.8]
 ]
 return variants[j%variants.length]
}
// Continuous two-lane loop: straight travel and slower semicircular turns.
// The turns are beyond the playable promenade; no discontinuous car respawn.
function bayLoop(t,phase,c,r,a,b,speed,turnSpeed){
 const straight=(b-a)/speed,turn=Math.PI*r/turnSpeed,period=2*(straight+turn)
 let q=((t+phase*period)%period+period)%period
 let X,Z,dx,dz,v
 if(q<straight){X=c-r;Z=a+speed*q;dx=0;dz=1;v=speed}
 else if((q-=straight)<turn){
  const u=q/turn*Math.PI
  X=c-r*cos(u);Z=b+r*sin(u);dx=sin(u);dz=cos(u);v=turnSpeed
 }else if((q-=turn)<straight){X=c+r;Z=b-speed*q;dx=0;dz=-1;v=speed}
 else{
  const u=(q-straight)/turn*Math.PI
  X=c+r*cos(u);Z=a-r*sin(u);dx=-sin(u);dz=-cos(u);v=turnSpeed
 }
 return {X,Z,yaw:Math.atan2(dx,dz)+Math.PI,speed:v,period}
}
function bayCarPose(i,t){return bayLoop(t,i/4,7.305,1.265,-39,47,5.25,2.1)}
function bayGuestPose(i,t){
 const lane=i%2,phase=i===2?.5:lane?.25:.05
 return bayLoop(t,phase,lane?1.50:-.78,.44,-11,21,1.25,.78)
}
function bayInside(X,Z,margin,camera){
 if(camera)return X>-8&&X<7.6&&Z>-20&&Z<32
 if(X< -2.95+margin||X>4.35-margin||Z< -14+margin||Z>24-margin)return false
 return !blockers.some(b=>Math.abs(X-b.X)<b.w+margin&&Math.abs(Z-b.Z)<b.d+margin)
}
function bayTick(){
 updateBaySurface(seconds)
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
 for(const [i,n] of traffic.entries()){
  const a=bayCarPose(i,seconds);n.position.set(a.X,0,a.Z);n.rotation.y=a.yaw
 }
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
  for(let i=0;i<1450;i++)rect(g,'#ffffff65',rand()*w,rand()*h,rand()*6,.75)
  // Soft, broken wave fronts aligned with the coast rather than random noise alone.
  for(let k=0;k<34;k++){
   const X=k*w/34
   g.beginPath()
   for(let y=0;y<=h;y+=8){const x=X+5*sin(y*.021+k*.7)+2.4*cos(y*.06+k);if(!y)g.moveTo(x,y);else g.lineTo(x,y)}
   g.strokeStyle=k>26?'#bcebe040':'#a9d8e829';g.lineWidth=1.4;g.stroke()
  }
  for(const [x,y] of [[0,0],[0,h]]){
   const wash=g.createLinearGradient(x,y,x,y?y-260:260)
   wash.addColorStop(0,'#5892bd');wash.addColorStop(1,'#5892bd00')
   rect(g,wash,0,0,w,h)
  }
 })
 const pebbles=paint('beachPebbles',768,512,(g,w,h)=>{
  rect(g,'#ae9b83',0,0,w,h)
  for(let i=0;i<9500;i++){
   const x=rand()*w,y=rand()*h,r=1.1+rand()*2.9
   g.beginPath();g.ellipse(x,y,r,r*(.5+rand()*.5),rand()*P,0,2*P)
   g.fillStyle=['#a69b90','#c2b5a2','#dfd1bb','#807d78','#b9ac9d'][i%5];g.fill()
  }
 })
 bayBeachGeometry(pebbles);bayWaterGeometry(sea)
 // Retaining wall with layered masonry, cap and drainage seams.
 box(-3.28,-.43,6,.35,.81,88,'b7aa96')
 for(let z=-36;z<=50;z+=2.2){
  box(-3.48,-.41,z,.028,.66,.036,'8c8378')
  box(-3.24,-.018,z,.54,.11,2.18,'ded0bc')
 }
 for(let z=-34;z<=50;z+=4.4){
  box(-2.72,.006,z,.23,.012,.33,steel)
  for(let k=0;k<4;k++)box(-2.72,.016,z-.105+k*.07,.16,.008,.018,'666965')
 }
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
 for(let z=-36;z<44;z+=4)box(7.25,-.007,z,.09,.015,2,cream)
 // Edge markings stop before the two turnaround areas.
 for(const X of [4.78,9.85])box(X,-.005,4,.075,.014,85,'e5e1d5')
 for(const z of [-39,47])box(7.305,-.035,z,5.4,.045,5.4,'696a74')
 box(9.92,-.07,5,.44,.28,106,cream)
 // A real inland sidewalk separates traffic from the building frontage.
 for(let z=-36;z<=52;z+=8)plane(11.45,-.006,z,2.7,8,paving).rotation.x=P/2
 box(11.45,-.13,5,2.7,.24,98,'aaa096')
 for(let z=-32;z<=48;z+=8){
  box(10.21,.045,z,.18,.11,7.88,'dad4c7')
  placeGLB('light_square',12.22,0,z,2.8,P/2)
 }
 for(let y of [.23,.96])box(-3.13,y,6,.095,.075,86,steel)
 for(let i=-17;i<28;i++){
  const z=2*i
  box(-3.13,.53,z,.18,1.04,.18,foam);box(-3.13,1.066,z,.24,.082,.24,cream)
  for(let f of [.5,1,1.5])box(-3.13,.56,z+f,.034,.78,.034,steel)
 }
 for(let z of [-19,-10,-1,8,17,26,36]){
  placeGLB('tree_palm_detailed_tall',4.14,0,z,3.64+rand(),z);placeGLB('tree_palm_bend',-4.89,-1,z+2,4.06+rand(),z)
  shadow(3.04,z+.7,3.5,4.8)
  shadow(-4.89,z+2,5.6,4.5,-1.03)
  // Low stone flower troughs, outside the through path.
  box(4.04,.24,z+1,.78,.51,3.3,'ceac8b')
  box(4.04,.53,z+1,.86,.09,3.37,cream)
  block(3.92,z+1,1,3.4)
  bayPlanter(z,quality)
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
  const [key,w,h,d,X]=bayCityProfile(j)
  placeGLB(key,X,0,z,w,P/2,h,d)
  shadow(X-2,z,7.4,7.6)
  if(j%2===0)placeGLB(j%4?'building_l':'building_m',34,0,z,8.6,P/2,7.2+j%3*.45,8.5)
  // Trees and shrub groups are in the inland frontage, never on a walk route.
  const vz=z+4.4
  placeGLB(j%2?'tree_palm_bend':'tree_palm_detailed_tall',13.05,0,vz,3.8+j%3*.46,j*.7)
  placeGLB('bush_common_flowers',13.05,.02,vz-1.55,.47,j,.58,.54)
  shadow(13.05,vz,2.4,2.8)
 }
 for(let i=0;i<3;i++)sails.push({node:placeGLB(i===1?'boat_speed_a':'boat_sail_a',0,0,0,1.35),x0:-15-i*7,z0:13-11*i,k:i*2.36})
 for(const [i,key] of ['taxi','sedan_sports','van','suv_luxury'].entries()){
  const a=bayCarPose(i,seconds);traffic.push(roadCar(key,a.X,a.Z,a.yaw))
 }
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
