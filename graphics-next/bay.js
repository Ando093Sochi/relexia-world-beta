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
 for(const {node,x0,z0,k} of sails){
  const t=seconds*.48+k
  node.position.set(x0+.47*sin(t*.4),-1.11+.084*sin(t*2.35),z0+2.6*sin(.34*t))
  node.rotation.set(.02*sin(t*1.7),.28*sin(t*.34),.043*cos(t*2.4))
 }
 for(const [i,n] of traffic.entries())n.position.z=((seconds*(i?5.8:4.7)+37*i+25)%93)-42
}
function bayBuild(){
 const blue='235575',sand='edd2a6',foam='fff9ed',steel='223f52'
 bayMotion=new B.TransformNode('marina',sc);sails=[];traffic=[]
 const moveGroup=(from,name)=>{
  const n=new B.TransformNode(name,sc);n.parent=bayMotion
  for(const a of world.splice(from))a.parent=n
  return n
 }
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
   c.drawImage(regionSheet,4,4,rw-8,rh*.73,0,.22*h,w,h*.78)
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
  palm(4.14,z,4.1+rand()*1.96);palm(-4.89,z+2,4.93+rand()*2.2)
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
  for(let k=0;k<4;k++){
   box(3.3+.117*k,.486,bz,.104,.067,2.1,'9e5e3a')
   if(k<3)box(3.77,.67+k*.115,bz,.072,.097,2.1,'985b3e')
  }
  for(let a of [-.79,.79])box(3.54,.236,bz+a,.43,.46,.085,steel)
  shadow(3.51,bz,1.35,2.93);block(3.54,bz,.63,2.14)
  cyl(-5.93,.01,z+5.8,.032,2.13,oak)
  cyl(-5.93,1.27,z+5.8,.04,.5,z>0?'ef8056':'26788a',1.33)
  cyl(-5.93,1.15,z+5.8,.53,.2,'fff2d6',1.03)
 }
 const windows=paint('windows',512,512,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#436f91');grad.addColorStop(.64,'#94c2d2');grad.addColorStop(1,'#ffe7bd');rect(g,grad,0,0,w,h)
  for(let i=0;i<5;i++)rect(g,'#f1e2d5',i*126,0,8,h)
  rect(g,'#354658',0,328,w,11);for(let i=0;i<22;i++)rect(g,'#3f505b',i*24,328,4,184)
 })
 for(let j=0;j<9;j++){
  const z=-30+j*10,stories=[4,5,3,5,4,3,5,4,3][j],H=stories*3.1
  box(15,H/2,z,7,H,9.43,['ead9bf','e5c4aa','f9e3be'][j%3])
  box(15,H,z,7.6,.33,9.82,cream)
  box(15,H+.29,z,7.1,.31,9.37,j%2?'b55238':'4a5961')
  for(let i=0;i<stories;i++){
   for(let k of [-3,0,3])plane(11.44,1.49+i*3.12,z+k,2.31,2.33,(j+k+i)%3===0?windows:(i+k)%2?'panes':'glass',P/2)
   box(11.27,.14+i*3.12,z,1.28,.2,9.65,cream)
   if(i>0){
    box(10.73,1.18+i*3.12,z,.051,.07,9.66,steel)
    for(let n=0;n<=(cpu?9:24);n++)box(10.73,.69+i*3.12,z-4.77+n*9.54/(cpu?9:24),.036,.96,.045,steel)
   }
  }
  for(let k=0;k<14;k++)box(10.73,2.68,z-4.39+k*.676,1.84,.133,.68,k%2?'fff1d8':j%2?'256e72':'d67851').rotation.z=.21
 }
 // Sailing yachts and street traffic are independent of the static render batches.
 for(let i=0;i<3;i++){
  const n=world.length
  box(0,.15,0,1.48,.61,4.1,cream)
  box(0,.21,0,1.52,.118,4.16,blue)
  cyl(0,3.05,0,.033,5.73,foam)
  for(let s of [-1,1]){
   const pathArray=[[vec(0,.93,.12*s),vec(.04,.94,1.93*s)],[vec(0,5.8,.12*s),vec(.07,1.94,1.53*s)]]
   put(B.MeshBuilder.CreateRibbon('sail',{pathArray,sideOrientation:B.Mesh.DOUBLESIDE},sc),0,0,0,s===1?foam:i===1?'f8ad61':'e9ebee')
  }
  sails.push({node:moveGroup(n,'sloop'),x0:-15-i*7,z0:13-11*i,k:i*2.36})
 }
 for(let i=0;i<2;i++){
  let first=world.length
  box(0,.46,0,1.68,.56,3.92,i?'2c7296':'fcd065')
  box(0,.994,-.14,1.54,.66,2.28,'314761');box(0,1.344,-.14,1.55,.069,2.26,cream)
  for(let side of [-1,1]){
   box(side*.59,.49,1.983,.34,.15,.063,'!fff6d5')
   for(let k of [-1,1])cyl(side*.79,.317,k*1.23,.32,.23,ink).rotation.z=P/2
  }
  let car=moveGroup(first,'cab');car.position.x=6.04;traffic.push(car)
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
 function palm(x,z,H){
  const base=x<0&&!gallery?-1.08:0
  cyl(x,base+H/2,z,.129,H,'906144',.225)
  for(let i=0;i<11;i++)cyl(x,base+H*(.51+i*.044),z,.178,.068,'694833',.194)
  const Y=H+base
  const lightMesh=cpu||quality===0
  for(let i=0;i<(lightMesh?10:16);i++){
   const a=i*2.4,dx=cos(a),dz=sin(a),L=1.5+rand()*1.37,U=i%3*.39
   const pt=(t,s)=>vec(x+dx*t*L-s*dz,Y+sin(t*P*.97)*.51+t*U-t*t*.94-Math.abs(s)*.66,z+dz*t*L+s*dx)
   const pathArray=[]
   const steps=lightMesh?8:16
   for(let j=0;j<=steps;j++){
    const t=j/steps,D=(.021+.247*sin(P*t)**.58)*(j%2?.54:1)
    pathArray.push([pt(t,-D),pt(t,0),pt(t,D)])
   }
   put(B.MeshBuilder.CreateRibbon('frond',{pathArray,sideOrientation:B.Mesh.DOUBLESIDE},sc),0,0,0,['49782a','7b9d36','3d7435','285639'][i%4])
  }
  if(x>0||gallery){
   shadow(x,z,3.9,3.8)
   if(!night){
    const X=x+H*.45,Z=z+H*.46
    shadow(X,Z,3.8,3.8,.013)
    for(let i=0;i<8;i++){
     let a=i*P/4
     const f=plane(X+sin(a)*1.17,.014+i*.0004,Z+cos(a)*1.17,.92,3.06,'shadow')
     f.rotation.x=P/2;f.rotation.y=a
    }
   }
  }
 }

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
