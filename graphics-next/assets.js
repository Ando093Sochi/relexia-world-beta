// Blender exports in metres. Loading a pack never modifies gameplay state.
const bank=new Map(),packs=new Map(),placed=[]
let district=null,probe=null,districtCars=[],deskX=0,salonLamp=true
const filePixels=new Map()
async function baseMaps(bytes,meshes){
 const size=new DataView(bytes).getUint32(12,true)
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)))
 const byId=new Map(),imageKey=img=>img.name+'-'+meta.bufferViews[img.bufferView].byteLength
 for(const m of meshes){
  const mat=m.material
  if(!mat||mat.rwPixels)continue
  const idx=meta.materials.find(t=>t.name===mat.name)?.pbrMetallicRoughness?.baseColorTexture?.index
  if(idx===undefined)continue
  const id=meta.textures[idx].source
  if(filePixels.has(imageKey(meta.images[id])))byId.set(id,filePixels.get(imageKey(meta.images[id])))
  if(!byId.has(id)){
   const image=meta.images[id],view=meta.bufferViews[image.bufferView],start=28+size+(view.byteOffset||0)
   const url=URL.createObjectURL(new Blob([bytes.slice(start,start+view.byteLength)],{type:image.mimeType}))
   try{
    const img=new Image();img.src=url;await img.decode()
    const c=document.createElement('canvas'),g=c.getContext('2d')
    const w=c.width=img.width,h=c.height=img.height
    g.drawImage(img,0,0);byId.set(id,{w,h,d:g.getImageData(0,0,w,h).data})
   }finally{URL.revokeObjectURL(url)}
  }
  mat.rwPixels=byId.get(id);filePixels.set(imageKey(meta.images[id]),mat.rwPixels)
 }
}
function fetchPack(file){
 if(!packs.has(file))packs.set(file,(async()=>{
  const response=await fetch(file+'.glb')
  if(!response.ok)throw Error('Не удалось загрузить '+file)
  const raw=await response.arrayBuffer()
  const result=await B.SceneLoader.ImportMeshAsync('','',new Uint8Array(raw),sc,undefined,'.glb')
  result.meshes[0].setEnabled(false)
  if(typeof document!=='undefined'&&(file==='lounge'||(cpu&&(file==='marina'||file==='ritsa-photo'||file.startsWith('quarter')))))await baseMaps(raw,result.meshes)
  for(const src of result.meshes){
   if(!src.getTotalVertices())continue
   const key=src.name.replace(/_primitive\d+$/,'')
   src.isPickable=false
   src.material.backFaceCulling=false
   src.material.environmentIntensity=.48
   if(!bank.has(key))bank.set(key,[])
   bank.get(key).push(src)
  }
 })().catch(e=>{packs.delete(file);throw e}))
 return packs.get(file)
}
// One rig per visible person. Per-character time sampling also works in NullEngine.
const visitorIds=['casual3_female','casual2_male','old_classy_male']
const staffIds=['suit_female','suit_male']
const cast=new Map()
async function loadPerson(file){
 if(cast.has(file))return cast.get(file)
 const imp=await B.SceneLoader.ImportMeshAsync('','',new Uint8Array(await (await fetch(file+'.glb')).arrayBuffer()),sc,undefined,'.glb')
 const root=imp.meshes[0]
 root.rotationQuaternion=null;root.setEnabled(false)
 root.scaling.scaleInPlace(file.startsWith('suit_')?.601:file.endsWith('female')?.524:.55)
 const clips={}
 for(const a of imp.animationGroups){a.stop();clips[a.name]=a}
 const actor={root,clips,active:null}
 cast.set(file,actor)
 return actor
}
function runClip(r,name,time){
 const a=r.clips[name]
 if(!a)return
 if(a!==r.active){r.active?.stop();a.start(true);a.pause();r.active=a}
 const fps=a.targetedAnimations[0].animation.framePerSecond
 a.goToFrame(a.from+time*fps%(a.to-a.from))
}
function crowdIds(){
 return [...visitorIds,...staffIds,...(data.site&&!data.site.opened?['worker_male']:[])]
}
function scenePacks(){
 const id=gallery?.id||(['district','salon'].includes(zone)&&district?.id)||'ritsa'
 return Promise.all([...crowdIds().map(loadPerson),...[...new Set(['marina','hotelkit','lounge','skyline','quarter3',properties[id].file])].map(fetchPack),
  // Optional: a failed photo pack must not prevent entering the original scene.
  fetchPack('ritsa-photo').catch(e=>{console.warn('Ritsa photo facade unavailable; using legacy facade',e)})])
}
const ritsaTinted=new Map()
// Colorize the existing UV atlas instead of replacing it by a flat material.
function recolorPixels(source,color){
 const {w,h,d}=source,base=[0,2,4].map(i=>parseInt(color.slice(i,i+2),16)),out=new Uint8ClampedArray(d.length)
 const luma=i=>.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]
 let total=0,weight=0
 for(let i=0;i<d.length;i+=4){const a=d[i+3]/255;total+=luma(i)*a;weight+=a}
 const mean=total/Math.max(1,weight)
 for(let i=0;i<d.length;i+=4){
  const tone=mean<.5?1:Math.max(.66,Math.min(1.38,1+.32*(luma(i)/mean-1)))
  for(let k=0;k<3;k++)out[i+k]=base[k]*tone
  out[i+3]=d[i+3]
 }
 return {w,h,d:out}
}
function tintedAlbedo(original,mat,color){
 const pixels=original.rwPixels
 if(!pixels)return false
 const p=recolorPixels(pixels,color)
 mat.rwPixels=p;mat.albedoColor=rgb('ffffff')
 if(!cpu){
  const t=new B.DynamicTexture('tint-'+mat.name,{width:p.w,height:p.h},sc,true),g=t.getContext(),image=g.createImageData(p.w,p.h)
  image.data.set(p.d);g.putImageData(image,0,0)
  const src=original.albedoTexture
  if(src)for(const k of ['coordinatesIndex','uScale','vScale','uOffset','vOffset','uAng','vAng','wAng','wrapU','wrapV','level'])t[k]=src[k]
  t.gammaSpace=true;t.hasAlpha=!!src?.hasAlpha;t.update(false)
  mat.albedoTexture=t
 }else mat.albedoTexture=null
 return true
}
function placeGLB(key,X,Y,Z,s=1,yaw=0,sy=s,sz=s,tints=null){
 const meshes=bank.get(key)
 if(!meshes)throw Error('Нет модели '+key)
 const pivot=new B.TransformNode('Scene/'+key,sc)
 pivot.position.set(X,Y,Z);pivot.rotation.y=yaw;pivot.scaling.set(s,sy,-sz)
 for(const src of meshes){
  const copy=src.clone('GLB/'+key,pivot,true)
  copy.rotationQuaternion=null;copy.position.setAll(0);copy.rotation.setAll(0);copy.scaling.setAll(1)
  if(tints&&Object.hasOwn(tints,src.material.name)){
   const [color,roughness]=tints[src.material.name],k=src.material.name+'-'+color+'-'+roughness
   if(!ritsaTinted.has(k)){
    const mat=src.material.clone(k);if(!tintedAlbedo(src.material,mat,color)){mat.albedoColor=rgb(color);mat.albedoTexture=null;mat.rwPixels=null}mat.roughness=roughness;mat.metallic=0;ritsaTinted.set(k,mat)
   }
   copy.material=ritsaTinted.get(k)
  }
  copy.receiveShadows=true;copy.isPickable=false;copy.setEnabled(true)
 }
 placed.push(pivot)
 return pivot
}
function clearAssets(){
 for(const a of cast.values())a.root.setEnabled(false)
 if(probe){sc.environmentTexture=null;probe.dispose();probe=null}
 for(const node of placed.splice(0))node.dispose(false,false)
 districtCars=[]
}
function bounce(X,Z){
 if(cpu||quality===0||!B.ReflectionProbe)return
 probe=new B.ReflectionProbe('local light',quality===2?128:64,sc)
 probe.position.set(X,1.9,Z)
 // No feedback path. Only the standard, non-reflective surfaces enter the cube.
 probe.renderList=[...world.filter(m=>m.material instanceof B.StandardMaterial&&!m.material.disableDepthWrite),...(skyBox?[skyBox]:[])]
 probe.refreshRate=0
 sc.environmentTexture=probe.cubeTexture
}
const blocks4=['building_a','building_g','building_d','building_h','building_b','building_type_k']
function roadCar(key,x,z,yaw){
 const node=placeGLB(key,x,0,z,1.18,yaw,key==='suv_luxury'?.92:1.04,1.55)
 const patch=plane(0,.009,0,2.1,3.55,'shadow')
 world.pop()
 patch.rotation.x=P/2
 patch.parent=node
 return node
}
function avenue(h,C,streetOnly=false){
 const stone=h.reg==='mountain'||h.reg==='armenia'
 const A=data.sites.findIndex(t=>t.id===h.id),idx=Math.max(0,A)
 const w=properties[h.id].width
 for(const sign of [-1,1]){
  const X=C+sign*(w*.5+9.3)
  for(let i=0;i<3;i++){
   const k=(i+idx+(sign>0?1:3))%6
   placeGLB(blocks4[k],X+sign*i*11,0,5,10,0,stone?6.6:8.6+((idx+i)%4),10)
   if(!streetOnly)placeGLB(blocks4[(k+3)%6],C+sign*(5.6+11*i),0,-20,10,P,9+i*1.6,10)
  }
  if(!stone&&quality>0)placeGLB(idx%2?'building_l':'building_m',X+sign*7,0,21,9,0,8,9)
  for(let i=0;i<(streetOnly?2:5);i++){
   const p=C+sign*(6.7+i*7.7)
   if(stone)canopy(p,-5.7,7,true,i)
   else placeGLB(i%2?'tree_palm_bend':'tree_palm_detailed_tall',p,0,-5.7,3.8+i%3*.56,i)
   placeGLB('light_square',p+1,0,-5.7,5.1,P/2)
   placeGLB('bush_common_flowers',p,.04,-5.7,.58,sign)
   shadow(p,-5.7,2.7,1.8)
   block(p+.43,-5.7,1.96,1.19)
   if(i%2===0){
    placeGLB('painted_wooden_bench',p+2.32,0,-5.88,1.17,P)
    shadow(p+2.32,-5.88,2.12,1.08);block(p+2.32,-5.88,1.4,.57)
   }
  }
 }
 for(const [i,n] of ['taxi','van','sedan_sports','suv_luxury'].entries()){
  const sign=i%2?-1:1
  districtCars.push({node:roadCar(n,C+15*i,sign===1?-8.9:-12.25,sign*P/2),C,sign})
 }
}
function cityTick(){
 for(const [i,{node,C,sign}] of districtCars.entries())node.position.x=C+sign*((seconds*(sign>0?6.2:5.7)+i*21+31)%92-46)
}
function walkAround(){
 if(!gallery||loading)return
 district=gallery;stopPreview();room=null;level=1;tour=false;returnSpot=null
 zone='district';x=-3;z=-6;tilt=-.146;zoom=4.92;yaw=face=.41
 open()
}
function siteAction(h){
 const there=api.data().weather.region===h.reg
 if(h.id==='ostrovsky'||!there)return core('visit',h.id)
 return core('reception4',h.id)
}
function sign4(h,C,Z){
 const t=h.name.toUpperCase(),D=clamp(.24*t.length,2.86,5.88)
 box(C,2.74,Z-.97,D+.2,.65,.18,'293947')
 box(C,3.1,Z-.97,D+.26,.045,.24,brass)
 label(t,C,2.73,Z-1.071,D,.56,'#293947')
}
function districtRoute(loop=false){
 // The two service lanes are clear of the entry planters and road traffic.
 const side=x<0?-1:1,edge=properties[district.id].width*.5+2.38
 const bend=edge*side
 auto=z>10.25?[[x,12.19],[bend,12.19],[bend,-3.3]]:[[x,-3.3]]
 if(loop)auto.push([-bend,-3.3],[-bend,12.19],[bend,12.19],[bend,-3.3])
 auto.push([0,-3.3],[0,-1.75]);aim=0
}
function districtBuild(){
 const h=district,q=properties[h.id],ost=h.id==='ostrovsky'
 skyBox=plane(0,0,0,286,174,scenicBackdrop(h.reg));world.pop()
 box(0,-.12,-6,148,.195,94,'road');pavedWalk(0,0,8)
 placeGLB('hotel_'+h.id,0,0,0)
 for(const side of [-1,1]){
  const X=side*2.68
  placeGLB('potted_plant',X,0,-1.47,2.52)
  placeGLB('fern_1',X,.68,-1.47,.56,side)
  block(X,-1.47,.66,.68);shadow(X,-1.47,1.35,1.1)
  light(side*1.77,1.98,-.84,.93,2.55)
  plane(side*1.77,2.04,-.85,1.1,1.45,'glow')
 }
 sign4(h,0,q.entry)
 shadow(0,0,q.width*1.4,4.6)
 avenue(h,0)
 const edge=q.width*.5
 for(const sign of [-1,1]){
  const X=sign*(edge+4.16)
  for(const z of [1.71,7.88,14]){
   placeGLB('light_square',X,0,z,5.25,sign*.15)
   placeGLB('bush_common_flowers',X,.012,z,.69)
   shadow(X,z,2.38,1.66)
  }
  placeGLB('painted_wooden_bench',sign*3.89,0,13.66,1.38)
  shadow(sign*3.89,13.66,2.33,1.31)
  block(sign*3.89,13.66,1.64,.52)
 }
 const blocks=h.reg==='mountain'?['building_type_f','building_type_a','building_e']:['building_m','building_e','building_l']
 for(let j=-1;j<=1;j++){
  const X=j*15.3
  placeGLB(blocks[1+j],X,0,24,9.3,0,j?8.7:11,9)
  if(h.reg!=='mountain'&&h.reg!=='armenia')placeGLB('tree_palm_bend',X,0,15.2,4.35,j)
  else canopy(X,15.2,7,true,j+1)
 }
 mark(0,-1.23,ost?'К проекту':'Войти в холл',()=>{
  if(ost)return siteAction(h)
  salonLamp=true;change('salon',0,2.35,0)
 },1.94)
}
function salonBuild(){
 const h=district,i=data.sites.findIndex(b=>b.id===h.id),side=i%2?1:-1
 const trim4=h.trim.slice(1),paint4=h.wall.slice(1),wide=properties[h.id].width>20
 deskX=side*(wide?1.26:.85)
 const D=deskX
 const wood4=['wood','door','oak'][i%3]
 const parquet=paint('parquet'+i,1536,1280,(g,w,h)=>{
  // Local coordinates in metres, origin at the outer doors.
  g.scale(w/11,h/9.3);g.translate(5.5,0)
  const oak=finishSheet.naturalWidth/2,grain=finishSheet.naturalHeight/2
  g.fillStyle='#422e29';g.fillRect(-5.5,0,11,9.3)
  for(let j=0;j<44;j++)for(let k=-1;k<7;k++){
   const x=-5.5+k*1.91+(j%3)*.637,y=j*.215
   g.save();g.translate(x,y+.211);g.rotate(-Math.PI/2)
   if(oak)g.drawImage(finishSheet,oak*(.01+.7*(((k+3)*17+j*11)%10)/10),grain*.04,oak*.21,grain*.9,0,0,.211,1.906)
   g.fillStyle=['#7b6252a9','#433532b3','#9e8164be'][i%3];g.fillRect(0,0,.211,1.906)
   g.fillStyle='rgba(255,235,209,'+(.074+.026*((j*19+5*k+17)%7))+')';g.fillRect(0,0,.211,1.906)
   g.restore()
  }
  function edge(x,z,W,H,color,d){
   g.strokeStyle=color;g.lineWidth=d;g.strokeRect(x,z,W,H)
  }
  edge(-5.15,.42,10.3,8.43,'#322229',.105)
  edge(-5.15,.42,10.3,8.43,'#d7ad72',.02)
  const shade=g.createRadialGradient(0,4.6,.7,0,4.6,6)
  shade.addColorStop(0,'#2d161400');shade.addColorStop(1,'#291923a8')
  g.fillStyle=shade;g.fillRect(-5.5,0,11,9.3)
  // Window reveals and mullions break the light into six strips.
  if(!night){
   g.save();g.transform(1,-.28,0,1,0,1.5)
   const light=g.createLinearGradient(5.45,0,-1.45,0)
   light.addColorStop(0,'#ffe9b838');light.addColorStop(.24,'#ffdea695');light.addColorStop(1,'#ffeabc00')
   g.fillStyle=light
   for(const z of [1.73,4.67,7.65])for(const offset of [-1.17,.045])g.fillRect(-1.45,z+offset,6.45,1.12)
   g.restore()
  }
  for(const x of [D-1.6,D+1.6]){
   const glow=g.createRadialGradient(x,6.6,0,x,6.6,1.63)
   glow.addColorStop(0,'#ffc177ad');glow.addColorStop(1,'#ffbe6600')
   g.fillStyle=glow;g.fillRect(x-1.7,4.9,3.4,3.4)
  }
 })
 plane(0,0,4.65,11,9.3,parquet).rotation.x=P/2
 box(0,3.94,4.6,11,.13,9.3,cream)
 for(const s of [-1,1]){
  for(let z of [.38,3.18,6.16,8.99]){
   box(5.14*s,1.84,z,.48,3.54,.21,'curtain7',Math.PI/2)
   shadow(5.02*s,z,1.23,.92)
  }
  box(5.5*s,1.95,4.6,.15,3.9,9.4,paint4)
  box(5.35*s,3.62,4.6,.39,.39,9.4,trim4)
  box(5.15*s,3.38,4.6,.063,.043,9.4,'!ffdda4')
  for(const z of [1.73,4.67,7.65]){
   windowPanel(5.39*s,z,2.46,2.59,1.92,s*P/2)
   box(5.22*s,1.84,z+1.31,.27,3.67,.19,wood4)
  }
  for(const z of [1.04,8.35]){
   placeGLB('potted_plant',s*4.68,.005,z,2.38)
   placeGLB('plant_1_big',s*4.68,.48,z,.69,s)
   shadow(s*4.68,z,1.7,1.27)
   block(s*4.68,z,.82,.79)
  }
 }
 box(0,1.975,0,11,3.95,.12,paint4)
 placeGLB('doorway_front',0,0,.15,3.58,P,2.68,2.4)
 label('ВЫХОД',0,2.9,.26,1.53,.39,'#204849','#f9deb5',P)
 box(0,1.975,9.2,11,3.95,.12,'door')
 for(let j=-20;j<=20;j++)box(j*.26,1.93,9.04,.179,3.86,.13,i%3?'wood':'door')
 box(D,2.14,8.88,5.05,2.79,.23,'door')
 for(const y of [.79,3.46])box(D,y,8.73,4.89,.036,.042,'@dba65b')
 for(const s of [-1,1]){
  plane(D+1.99*s,2.05,8.71,2.07,2.72,'glow')
  shadow(D+1.74*s,6.67,1.5,1.41)
 }
 for(let j of [-1,1]){
  box(D+2.44*j,2.14,8.73,.038,2.64,.04,brass)
  box(D+2.6*j,2.14,8.73,.058,2.74,.06,'!ffcf88')
  lampWall(D+j*1.99,2.05,8.51)
 }
 label(h.name.toUpperCase(),D,2.62,8.72,3.39,.58,'clear')
 label('R E L E X I A',D,2.12,8.72,1.64,.23,'clear')
 box(D,.515,7.06,3.87,.99,.81,'door')
 box(D,.081,8.07,2.77,.16,1.3,'wood')
 block(D,8.07,2.77,1.3)
 for(let j=-14;j<=14;j++)box(D+j*.132,.55,6.628,.117,.94,.068,i%2?'wood':'door')
 for(const y of [.15,.98])box(D,y,6.561,3.93,.038,.061,'!ffc572')
 bevel(D,1.04,7.06,4.08,.129,.97,.053,'wood')
 block(D,7.06,4.1,1.09,true);shadow(D,7.05,5.9,2.14)
 placeGLB('books',D+.78,1.108,6.94,2)
 placeGLB('plant_small1',D+1.59,1.108,6.96,2.42)
 placeGLB('lamp_round_table',D-1.46,1.108,6.97,1.98)
 placeGLB('chair_desk',D,.007,8.55,1.72)
 if(i%3===0){
  placeGLB('bookcase_open_low',side*4.74,0,2.89,3.46,side*P/2)
  placeGLB('books',side*4.72,1.39,2.75,2.51,side*P/2)
  block(side*4.74,2.89,1.04,1.43)
 }else if(i%3===1){
  placeGLB('ottoman_01',side*4.16,0,2.91,1.04,side*P/2)
  block(side*4.16,2.91,.73,1.03)
  shadow(side*4.16,2.91,1.28,1.57)
 }else{
  placeGLB('desk',side*4.55,0,2.24,2.55,side*P/2)
  placeGLB('lamp_round_table',side*4.55,.98,1.71,2.32)
  placeGLB('chair_desk',side*3.71,0,2.44,1.81,-side*P/2)
  block(side*4.19,2.38,1.65,1.88)
 }
 const L=-3.64*side,az=side*P/2
 const fabric=paint('salonRug'+i,512,768,(g,w,h)=>{
  swatch(g,finishSheet,2,w,h)
  g.fillStyle=['#14365496','#69373591','#134f4c88'][i%3];g.fillRect(0,0,w,h)
  g.strokeStyle='#e3c18d'
  for(const edge of [8,17,40,46]){
   g.lineWidth=edge===17?5:1.75;g.strokeRect(edge,edge,w-2*edge,h-2*edge)
  }
  for(let j=30;j<w-16;j+=14)for(const y of [30,h-30]){
   g.save();g.translate(j,y);g.rotate(Math.PI/4);g.strokeRect(-3,-3,6,6);g.restore()
  }
 })
 plane(L,.004,4.66,3.03,4.97,fabric).rotation.x=P/2
 placeGLB('sofa_02',L-side*.82,0,4.66,1.15,-az)
 placeGLB('coffee_table_round_01',L+side*.58,0,4.66,.94)
 placeGLB('plant_small1',L+side*.58,.463,4.66,1.91)
 block(L,4.66,2.91,2.45,true);shadow(L,4.63,3.5,2.78)
 for(const z of [2.78,6.45]){
  placeGLB('modern_arm_chair_01',L+side*.47,0,z,1.03,z>4?-.24*side:P+.24*side)
  block(L+side*.47,z,1.05,1.1,true);shadow(L+side*.47,z,1.5,1.67)
 }
 placeGLB('lamp_round_floor',-L-side*.35,0,4.39,2.44)
 shadow(-L-side*.35,4.39,1.32,1.02)
 shadow(-L-side*.29,5.2,1.76,1.37)
 shadow(L+side*.58,4.66,1.65,1.64)
 placeGLB('side_table_01',-L-side*.29,0,5.2,1.16)
 block(-L-side*.35,4.81,.94,1.89)
 if(salonLamp){light(-L-side*.35,1.71,4.39,1.56,4.87);plane(-L-side*.35,1.71,4.24,2.04,2.04,'glow')}
 light(D-1.36,1.58,6.77,1.21,3.87);light(D,2.96,7.78,1.4,4.3)
 light(L,2.86,4.72,1.12,5.28,'ffe1bd')
 for(let j of [-1,1]){
  const ring=put(B.MeshBuilder.CreateTorus('Ring',{diameter:j>0?1.45:2.08,thickness:.064,tessellation:48},sc),0,3.22+j*.21,4.68,'!ffdc95')
  for(let a of [-1,1])rod([a*(j>0?.71:1.04),3.22+j*.21,4.68],[a*(j>0?.71:1.04),3.88,4.68],.012,brass)
 }
 mark(-L-side*.35,4.39,salonLamp?'Погасить торшер':'Включить торшер',()=>{salonLamp=!salonLamp;build()},1.59)
 mark(0,.39,'На улицу',()=>change('district',0,-2.14,P),1.33)
 mark(D,6.5,data.weather.region===h.reg?'Ресепшен':'Выбрать транспорт',()=>siteAction(h),2.18)
}
