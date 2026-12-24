window.RW50Scene=function(canvas,antialias=true){
const B=BABYLON,V=(...a)=>new B.Vector3(...a),C=s=>B.Color3.FromHexString(s),pi=Math.PI,{sin,cos}=Math
const en=new B.Engine(canvas,antialias,{stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'},false)
const s=new B.Scene(en);s.useRightHandedSystem=true;s.skipPointerMovePicking=true;s.autoClear=true
const cam=new B.FreeCamera('World',V(0,4,13),s),sun=new B.DirectionalLight('Sun',V(-.5,-1,-.38),s),sky=new B.HemisphericLight('Sky',V(.12,1,0),s)
cam.minZ=.08;cam.maxZ=175;cam.inputs.clear();sun.position=V(7,14,6)
let maidVisualNodes={},traffic=[],cityLoad=null;
let shade,meshes=[],mats={},materials=[],batches={},g,actors=[],car,focus,active=false,dynamic=[],h,j,ex,indoor,night,sceneId,stars,ready=false,hostNodes={},shadowDisk,seed,effect,rendered=false,goalRing=null,lastPlayer=null,lastFrameTime=null
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const white='#fff7e6',oak='#986244',dark='#343047',gold='#ecb756',light='#ffdf93',slate='#344661',sea='#197f99',glass='#427492',leaf='#36744a',milk='#f7e6d1'
const geos={box:B.VertexData.CreateBox({size:1}),orb:B.VertexData.CreateSphere({diameter:1,segments:6}),tube:B.VertexData.CreateCylinder({height:1,diameter:1,tessellation:12}),cone:B.VertexData.CreateCylinder({height:1,diameterBottom:1,diameterTop:.02,tessellation:10}),hip:B.VertexData.CreateCylinder({height:1,diameterBottom:1,diameterTop:.58,tessellation:4})}
function paint(key,w,h,fn,em=0){
 const t=new B.DynamicTexture(key,{width:w,height:h},s,true);const c=t.getContext();fn(c,w,h);t.update(false);t.vScale=-1;t.vOffset=1;t.hasAlpha=true
 const m=new B.StandardMaterial(key,s);m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.backFaceCulling=false;m.specularColor=C('#111111');m.emissiveColor=new B.Color3(em,em,em);materials.push(m);return m
}
function mat(k){
 if(mats[k])return mats[k]
 let m=new B.PBRMaterial(k,s);materials.push(m);m.metallic=k==='metal'?.38:.01;m.roughness=k==='metal'?.3:k==='glaze'?.22:.78;m.backFaceCulling=false;m.directIntensity=1.1;m.environmentIntensity=.5
 if(k==='window'){
 let t=new B.DynamicTexture('reflection',256,s,true),c=t.getContext(),a=c.createLinearGradient(0,0,45,256)
 ;(night?['#563940','#ffcc7e','#875946']:['#335373','#9ac6dc','#f9d1ab']).forEach((v,i)=>a.addColorStop(i/2,v))
 c.fillStyle=a;c.fillRect(0,0,256,256);c.fillStyle=night?'#462a33aa':'#265375a6'
 for(let i=0;i<33;i++){let x=i*8,y=137+Math.sin(i*.25)*16+rand()*18;c.fillRect(x,y,10,256-y)}
 for(let i=0;i<2;i++){c.fillStyle='#ffefd650';c.beginPath();c.moveTo(i*256,0);c.lineTo(i?209:47,0);c.lineTo(i?231:25,160);c.lineTo(i?202:54,256);c.lineTo(i*256,256);c.fill()}
 c.fillStyle='#fff5ed2b';c.beginPath();c.moveTo(200,0);c.lineTo(226,0);c.lineTo(54,256);c.lineTo(12,256);c.fill()
 t.update();m.albedoTexture=t;m.emissiveColor=C(night?'#f68c3b':'#3e5a84').toLinearSpace().scale(night?.52:.16)
 }
 if(k==='lamp')m.emissiveColor=C(night?'#ffc365':'#ffce87').scale(.75)
 if(['wood','pave','woven','render','water','tile'].includes(k)){
 let t=new B.DynamicTexture(k,256,s,true),c=t.getContext();c.fillStyle='#fffcfb';c.fillRect(0,0,256,256)
 for(let i=0;i<3000;i++){
 c.fillStyle='rgba(40,25,17,'+rand()*(k==='wood'?.16:.085)+')';let x=rand()*256,y=rand()*256
 c.fillRect(x,y,k==='wood'?rand()*74:k==='water'?rand()*32:2,rand()*2)
 }
 if(k==='tile'||k==='pave'||k==='wood'){c.strokeStyle='#49382d50';c.lineWidth=1.6;let a=k==='tile'?128:64,b=k==='wood'?28:a/2
 for(let y=0;y<256;y+=b)for(let x=-(y/b%2)*a*.5;x<256;x+=a)c.strokeRect(x,y,a,b)}
 if(k==='woven'){c.fillStyle='#6b48402a';for(let i=0;i<256;i+=4){c.fillRect(i,0,1,256);c.fillRect(0,i,256,1)}}
 t.update();t.wrapU=t.wrapV=1;m.albedoTexture=t
 }
 if(j.quality==='low'){
 const tex=m.albedoTexture
 let vs='precision highp float;attribute vec3 position;attribute vec3 normal;attribute vec2 uv;attribute vec4 color;uniform mat4 worldViewProjection;uniform mat4 world;uniform vec3 sun50;uniform vec3 sky50;uniform vec3 emit50;uniform vec3 fog50;uniform vec2 span50;varying vec3 tint;varying vec2 vUV;varying float fog;void main(){gl_Position=worldViewProjection*vec4(position,1.);vec3 n=normalize(mat3(world)*normal);float a=max(0.,dot(n,normalize(vec3(.5,1.,.38))));float t=clamp(0.5+0.5*n.y,0.,1.);tint=pow(max(vec3(0.),color.rgb*(sun50*a+sky50*mix(.45,1.,t))+emit50),vec3(.4545));vUV=uv;fog=clamp((gl_Position.w-span50.x)/(span50.y-span50.x),0.,1.);}'
 let fs='precision mediump float;varying vec3 tint;varying vec2 vUV;varying float fog;uniform vec3 fog50;uniform sampler2D diffuse;void main(){gl_FragColor=vec4(mix(tint'+(tex?'*texture2D(diffuse,vUV).rgb':'')+',fog50,fog),1.);}'
 let fast=new B.ShaderMaterial('economy',s,{vertexSource:vs,fragmentSource:fs},{attributes:['position','normal','uv','color'],uniforms:['worldViewProjection','world','sun50','sky50','emit50','fog50','span50'],samplers:tex?['diffuse']:[]})
 fast.setColor3('sun50',sun.diffuse.toLinearSpace().scale(sun.intensity*.405));fast.setColor3('sky50',sky.diffuse.toLinearSpace().scale(sky.intensity));fast.setColor3('emit50',m.emissiveColor);fast.setColor3('fog50',s.fogColor);fast.setVector2('span50',new B.Vector2(s.fogStart,s.fogEnd))
 if(tex)fast.setTexture('diffuse',tex)
 fast.backFaceCulling=false;materials.push(fast);m=fast
 }
 return mats[k]=m
}
function shape(kind,x,y,z,w,h,d,color,rx=0,ry=0,rz=0,k='base'){
 const b=batches[k]??={positions:[],indices:[],normals:[],uvs:[],colors:[]}
 const geo=geos[kind],q=B.Quaternion.RotationYawPitchRoll(ry,rx,rz),n=b.positions.length/3,cl=C(color).toLinearSpace(),u=k==='wood'||k==='pave'||k==='tile'?Math.max(1,w/3):1,v=k==='pave'||k==='tile'?Math.max(1,d/3):k==='wood'?Math.max(1,h/2):1
 for(let i=0;i<geo.positions.length;i+=3){
 let a=geo.positions,o=geo.normals,p=V(a[i]*(kind==='hip'?1:w),a[i+1]*h,a[i+2]*(kind==='hip'?1:d)),r=V(o[i]/w,o[i+1]/h,o[i+2]/d).normalize()
 if(rx||ry||rz){p.rotateByQuaternionToRef(q,p);r.rotateByQuaternionToRef(q,r)}
 b.positions.push(x+p.x*(kind==='hip'?w:1),y+p.y,z+p.z*(kind==='hip'?d:1));b.normals.push(r.x,r.y,r.z);b.colors.push(cl.r,cl.g,cl.b,1)
 b.uvs.push(geo.uvs[i/3*2]*u,geo.uvs[i/3*2+1]*v)
 }
 for(let i of geo.indices)b.indices.push(n+i)
}
const box=(x,y,z,w,h,d,col,k='base',rz=0,ry=0,rx=0)=>shape('box',x,y,z,w,h,d,col,rx,ry,rz,k)
const ball=(x,y,z,w,h,d,col,rz=0,rx=0,ry=0)=>shape('orb',x,y,z,w,h,d,col,rx,ry,rz)
const tube=(x,y,z,w,h,col,rx=0,rz=0)=>shape('tube',x,y,z,w,h,w,col,rx,0,rz)
function group(){let a=new B.TransformNode('group',s);meshes.push(a);return a}
function flush(parent=null,casts=false){
 for(let [k,d] of Object.entries(batches)){let m=new B.Mesh(k,s);Object.assign(new B.VertexData(),d).applyToMesh(m);m.material=mat(k);m.isPickable=false;m.parent=parent;m.receiveShadows=true;if((casts||['render','wood'].includes(k))&&shade)shade.addShadowCaster(m);if(!parent)meshes.push(m)}
 batches={}
}
function plane(x,y,z,w,h,m,rot=0,parent=null){
 let a=B.MeshBuilder.CreatePlane('detail',{width:w,height:h,sideOrientation:B.Mesh.DOUBLESIDE},s);a.material=m;a.position.set(x,y,z);a.rotation.x=rot;a.parent=parent;a.isPickable=false;if(!parent)meshes.push(a);return a
}
function sign(x,y,z,w,h,txt,bg='#192c43',fg='#ffdb90'){
 let m=paint(txt,512,96,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(5,5,W-10,H-10);c.font='bold 54px sans-serif';c.textAlign='center';c.fillStyle=fg;c.fillText(txt,256,67,476)},.45)
 plane(x,y,z,w,h,m)
}
function disk(x,z,w,d,p=null){if(!shadowDisk)shadowDisk=paint('soft',128,128,c=>{let a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#1c102189');a.addColorStop(1,'#23183000');c.fillStyle=a;c.fillRect(0,0,128,128)})
 return plane(x,.014,z,w,d,shadowDisk,-pi/2,p)}
function pot(x,z,y=0,r=1){
 tube(x,y+.28*r,z,.61*r,.56*r,'#cb885c');tube(x,y+.57*r,z,.67*r,.092*r,milk)
 for(let i=0;i<14;i++){let a=i*2.4,f=rand()*.36;ball(x+sin(a)*f*r,y+(.97-f*.36)*r,z+cos(a)*f*r,.21*r,(.78+rand()*.61)*r,.14*r,i%3?'#3e7950':'#879d49',-sin(a)*f*3,cos(a)*f*3)}
 for(let i=0;i<7;i++)ball(x+sin(i)*.27*r,y+1.23*r,z+cos(i)*.3*r,.21*r,.18*r,.19*r,i%3?'#e26a78':'#fff0ce')
}
function palm(x,z,k=1){
 for(let i=0;i<12;i++)tube(x+i*.019*k,(i+.5)*.37*k,z,(.355-.013*i)*k,.389*k,i%2?oak:'#91603e',0,-.055)
 for(let i=0;i<16;i++){let a=i*2.4,b=i%3*.31
 for(let t=0;t<6;t++){let l=(t+.5)*.36*k;shape('orb',x+.23*k+sin(a)*l,4.4*k+l*(1.16-b)-.38*l*l/k,z+cos(a)*l,(.24+.32*sin(t*pi/5))*k,.117*k,.65*k,['#38623a','#59813c','#859835'][i%3],Math.atan(.76*l/k-1.16+b),a,0)}}
}
function peaks(x0,z0,H,rock,snow){
 let n=90,L=9,m=new B.Mesh('ridge',s),d=new B.VertexData(),p=[],colors=[],ix=[],norm=[]
 for(let i=0;i<=n;i++){
 let x=i*1.21-54,a=H*(.74+.189*sin(i*.27)+.086*cos(i*.84)+rand()*.122)
 for(let k=0;k<=L;k++){
 let r=k/L;p.push(x0+x+sin(k*1.3)*.51,a*(1-r)-1,z0+sin(i*.67)*1.13+10*r+rand()*.51)
 let c=C(k<2&&a>H*.81?snow:k>=6?'#397160':rock).toLinearSpace().scale(.64+rand()*.56)
 colors.push(c.r,c.g,c.b,1)
 if(i<n&&k<L){let t=i*(L+1)+k;ix.push(t,t+L+1,t+1,t+1,t+L+1,t+L+2)}
 }}
 B.VertexData.ComputeNormals(p,ix,norm,{useRightHandedSystem:true});Object.assign(d,{positions:p,indices:ix,normals:norm,colors});d.applyToMesh(m);m.material=mat('base');meshes.push(m)
}
function skyline(urban){
 let wet=['rain','storm','snow'].includes(j.weather)
 let m=paint('sky',1024,512,(c,w,h)=>{let b=c.createLinearGradient(0,0,0,h),colors=night?['#0b1533','#202850','#8b5b79']:wet?['#517997','#a7bacc','#fddfc3']:['#1671c0','#86d1f6','#ffe1b5']
 colors.forEach((v,i)=>b.addColorStop(i/2,v));c.fillStyle=b;c.fillRect(0,0,w,h)
 if(!night){let sun=c.createRadialGradient(439,319,2,439,319,118);sun.addColorStop(0,'#fff8cc');sun.addColorStop(.33,'#ffdea973');sun.addColorStop(1,'#ffd7af00');c.fillStyle=sun;c.fillRect(0,0,w,h)}
 for(let i=0;i<120;i++){c.fillStyle=night?'#fffbd9cc':'#fff9e42a';c.beginPath();c.ellipse(rand()*w,rand()*400,night?1:rand()*90,night?1:rand()*13,0,0,7);c.fill()}},1)
 m.disableLighting=true;plane(0,24,-56,170,83,m)
 let land=['armenia','mountain'].includes(j.region)
 peaks(0,-42,land?23:16,'#566d95','#f9f6fc')
 peaks(2,-32,land?11:7,'#276875','#48887c')
  box(0,-.45,-16,124,.4,39,land?'#537850':'#1499af',land?'base':'water')
 if(!land)for(let i=0;i<6;i++){let x=i*6-15;ball(x,.04,-14-i,2,.61,1,white);tube(x,1.14,-14-i,.054,2.4,white);shape('cone',x+.33,1.25,-14-i,.8,2,.14,white,0,0,.26)}
 for(let i=0;i<44;i++){let x=rand()*57-28;if(urban&&Math.abs(x)<10)continue;let y=1.5+rand()*8,z=-14-rand()*12
 box(x,y/2,z,2.45,y,3,[milk,'#e8c19c',white,'#c7c9cb'][i%4]);for(let l=1;l<y;l+=1.02)box(x,l,z+1.52,2.13,.45,.05,night&&rand()>.42?light:glass,night?'lamp':'base')}
}
function facade(x,z,w,f,n,style,a,b){
 let tall=style==='cabins'?3.26:2.08,H=tall*f+.35,bay=w/n
 let deck=['red','deck','eaves','stripe','round','curve','crown','arch','roof'].includes(style),pan=['alpine','glass','mirror','bay'].includes(style)
 box(x,H/2,z-2.6,w,H,5.2,a,style==='cabins'?'wood':'render')
 box(x,.19,z+.06,w,.36,.19,b);box(x,H+.08,z-2.6,w+.37,.22,5.59,b)
 if(['alpine','red','cream','arch','bay','cabins','eaves','annex','project'].includes(style))shape('hip',x,H+.51,z-2.6,(w+.64)*1.414,1.12,8.35,b,0,pi/4,0)
 if(style==='project')for(let i=-2;i<=2;i++){box(x+i*1.35,H+.46,z-.46,.91,.98,1.1,milk);box(x+i*1.35,H+.47,z+.12,.64,.65,.1,glass)}
 for(let l=0;l<f;l++){
 let y=l*tall+1.21
 if(l&&style==='cream')box(x,y-1.08,z+.021,w,.049,.043,'#dbc2a6');if(l&&style!=='cream')box(x,y-1.085,z+.01,w+.14,.12,.17,b)
 for(let i=0;i<n;i++){
 let X=x-w/2+(i+.5)*bay,D=Math.abs(i-(n-1)/2),door=l===0&&D<.6
 let near=pan&&D<1.6?.46-.18*D:0,Z=z+.05+near
 let W=bay*(pan?.95:style==='cream'?.59:.75),ht=l===4&&style==='cream'?.69:door?2.16:pan||deck?1.79:1.39
 if(near)box(X,y,z+near/2,bay,2.07,near,a)
 if(door&&n%2===0)continue
 box(X,y,Z,W+.125,ht+.14,.11,style==='alpine'||style==='don'?b:white)
 box(X,y,Z+.068,W,ht,.06,night&&rand()>.42?light:['#f3fcff','#e1e9fa','#d7ecfb','#d5d9de'][(l+i)%4],'window')
 box(X,y,Z+.11,.045,ht,.052,white)
 box(X,y+ht*.21,Z+.106,W,.044,.032,pan?slate:white)
 if(!deck&&!pan){box(X,y-ht*.5-.098,Z+.142,W+.29,.095,.246,milk);box(X,y-ht*.5-.177,Z+.029,W+.21,.059,.08,'#9b887a')}
 if(l===0&&style==='cream'&&!door)for(let k=-2;k<=2;k++)box(X+k*W*.18,y,Z+.155,.026,ht,.04,dark)
 if(l===0||!deck)continue
 let u=style==='round'||style==='curve'
 if(u)shape('tube',X,y-.98,Z+.24,bay*1.06,.14,1.4,white)
 box(X,y-1,Z+.29,bay+.02,.13,.72,style==='red'?b:white)
 box(X,y-.28,Z+.65,bay+.01,.065,.09,b)
 if(style==='stripe')box(X,y-.63,Z+.64,bay*.94,.61,.09,b)
 else for(let r=-2;r<=2;r++)box(X+r*bay*.19,y-.64,Z+.65,.043,.74,.05,style==='deck'?white:b)
 }
 }
 if(['alpine','mirror','stripe','deck','roof','glass','bay'].includes(style))for(let i=0;i<=n;i++)box(x-w/2+i*bay,H/2,z+.32,.105,H,.16,style==='alpine'||style==='mirror'?b:white)
 if(style==='crown'||style==='round')for(let i=0;i<n;i++)ball(x-w/2+(i+.5)*bay,H,z-.41,bay*.98,i===1?1.66:.84,.76,a)
 if(style==='curve'){
  box(x-w*.32,H/2,z+.35,w*.345,H,.9,'#45505a')
  for(let l=0;l<f;l++){
   box(x-w*.32,l*2.08+1.236,z+.827,w*.294,1.69,.13,'#b4d7e5','window')
   box(x-w*.32,l*2.08+.39,z+.87,w*.334,.132,.52,dark)
   for(let i=-3;i<=3;i++)box(x-w*.32+i*.49,l*2.08+1.22,z+.92,.051,1.78,.08,dark)
  }
  box(x+w*.39,H/2,z+.505,2.88,H,1.18,'#c7c1bc','render')
  sign(x+w*.39,H*.726,z+1.109,2.51,.558,'GRACE','#d4cfc5','#413c3a')
 }
 if(style==='red'){for(let i=0;i<f;i++)box(x,i*2.08+.183,z+.82,w+.15,.173,.25,b)}
 if(style==='glass'||style==='bay'){
 for(let i=0;i<f;i++){shape('tube',x,i*2.08+1.3,z-.37,5.31,1.89,3.54,'#77c3e3',0,0,0,'window');shape('tube',x,i*2.08+.272,z-.37,5.42,.155,3.66,white)}
 for(let i=-3;i<=3;i++)box(x+sin(i*.342)*2.71,H/2,z-.37+cos(i*.342)*1.767,.087,H,.119,white)
 box(x,1.176,z+1.398,2.19,2.374,.099,dark);for(let l of [-1,1])box(x+l*.518,1.154,z+1.48,.946,2.13,.14,glass)
 }
 if(style==='roof'){box(x,H+.29,z-2.67,w*.91,.42,4.24,white);for(let xx of [-2.5,2.5])box(x+xx,H+.54,z-2.672,4.84,.077,3.52,'#31b6c8','water');for(let xx=-5.4;xx<5.5;xx+=.61)box(x+xx,H+.58,z,.047,.99,.058,slate);box(x,H+1.03,z,11.31,.044,.077,slate)}
 if(style==='alpine'){for(let m of [-1,1])for(let f=0;f<4;f++){let xx=x+m*5.7,zz=z+f*1.186;box(xx,H/2,zz,1.47,H,1.192,'#533f38');for(let i=0;i<5;i++)box(xx-m*.758,i*2.156+1.279,zz,.07,1.721,.998,'#c0d2e1','window')}}
 if(style==='annex'){box(x+4,2,z+.61,4,4,1.3,a);for(let y of [1,3])for(let q=0;q<4;q++)box(x+2.55+q,y,z+1.3,.91,1.73,.14,glass)}
 if(style==='arch'||style==='stone'||style==='cream')for(let i=-9;i<=9;i++){let t=i*pi/18;box(x+sin(t)*1.43,2.22+cos(t)*.49,z+.525,.266,.124,.98,b,'base',-.4*t)}
 else box(x,2.49,z+.5,3.54,.15,1.18,b)
 for(let i of [-1,1]){box(x+i*.491,1.11,z+.263,.97,2.22,.13,dark);box(x+i*.491,1.23,z+.34,.83,1.89,.054,'#385671','glaze');box(x+i*.119,1.19,z+.45,.053,.51,.08,gold,'metal');box(x+i*1.31,1.64,z+.244,.159,.5,.195,light,'lamp')}
}
// Regional public-space simulation, independent of any single hotel's occupancy.
function citySeason(month,region,night,quality){
 const coastal=['adler','resort','central','gagra','sukhum','machara','gudauta','nebug'].includes(region);
 const ski=region==='mountain'&&[12,1,2,3].includes(month),summer=coastal&&[6,7,8].includes(month);
 const activity=region==='mountain'?[.95,.95,.8,.42,.32,.50,.63,.63,.45,.32,.20,.78][month-1]:coastal?[.32,.36,.4,.52,.73,.95,1,1,.82,.50,.16,.24][month-1]:[.45,.42,.5,.56,.65,.72,.76,.76,.68,.55,.42,.48][month-1];
 const demand=(activity??.4)*(night?.44:1),cap=quality==='low'?3:5;
 return {guests:Math.max(1,Math.min(cap,Math.ceil(demand*cap))),vehicles:quality==='low'?1:demand>=.75?3:demand>=.35?2:1,crowd:ski?'ski':summer?'summer':'regular',activity:demand};
}
function trafficRoute(t,i,count){
 const spacing=34/count,phase=((t*2.7+i*spacing)%34+34)%34;
 return {x:phase-17,z:2.48};
}
function street(){
 let city=ex==='city',proj=ex==='project'
 skyline(city);box(0,-.18,7,68,.34,city?19:31,'#dfcaba','pave')
 for(let x of [-10.7,10.7]){if(!proj)facade(x,-6,6,3,3,'deck',x>0?'#d29b79':milk,slate)}
 if(proj){
 let a=[milk,white,'#a69b91'][j.plan.tone],b=['#484552','#635a54','#363140'][j.plan.tone]
 facade(0,-4,8.65,2,7,'project',a,b);facade(-7.3,-3.7,5.25,2,3,'deck',a,b);facade(7.25,-5,4.9,2,3,'deck',a,b)
 for(let i=0;i<3;i++){let x=-9+1.67*i;box(x,5.53,-6.84,1.63,2.1,2.7,a);box(x,5.5,-5.43,1.33,1.65,.09,glass);box(x-.814,5.12,-4.76,.08,1.3,1.84,b);box(x,5,-3.74,1.62,.75,.1,'#729787')}
 for(let i=0;i<19;i++)box(3.47,.125+i*.23,-1.7-i*.112,1.11,.22,.28,b)
 box(7.25,4.72,-7.42,4.71,.15,4.82,leaf);for(let i=0;i<3;i++){tube(6+i,5.17,-5.4-i*.64,.049,.9,white);box(6.23+i,5.42,-5.4-i*.64,.44,.28,.05,'#ea572f')}
 // Construction stage is represented by gameplay, not unverified site scaffolding.

 }else if(!city){
 if(ex==='kirp'){facade(0,-3.76,14,9,7,'deck','#e6ceaf','#997463');box(0,.61,-2.62,2.5,1.32,.56,slate);for(let i=0;i<5;i++)box(0,.13*i,-2+i*.19,2.25,.13,.24,'#98979c')}
 else if(h.style==='cabins'){for(let x of [-5,0,5])facade(x,-3.6,4.6,1,3,h.style,h.wall,h.trim)}
 else facade(0,-3.7,11.8,h.levels,h.bays,h.style,h.wall,h.trim)
 }
 if(city){
 if(cityLoad?.crowd==='ski'){
  for(const x of [-10,-7,7,10])box(x,-.004,-.55,2.1,.035,1.08,'#f1f3f5');
  for(const x of [-6.4,6.4]){for(const z of [-1.4,-.9]){box(x,.87,z,.085,1.67,.09,'#396e9e','base',-.18);box(x+.18,.87,z,.085,1.67,.09,'#bb5b44','base',-.18)}}
 }
 if(cityLoad?.crowd==='summer'&&!night){
  for(const x of [-4.6,4.6]){tube(x,1.12,-1.15,.055,2.24,white);shape('cone',x,2.23,-1.15,1.86,.34,1.86,'#e1a95e');}
 }
 for(let f of [-1,1]){
 for(let i=0;i<20;i++){
 let x=f*(7+i*.41),z=-16+sin(.52*i)*2.1,h=2+rand()*2.6
 box(x,h/2,z,1.34,h,1.53,i%2?milk:'#e7a275');for(let k=1;k<h;k+=.85)box(x,k,z+.78,.77,.45,.05,glass)
 }
 if(!['armenia','mountain'].includes(j.region)){
 for(let ii=0;ii<5;ii++){let x=f*(6.37+ii*.65);palm(x,-4-ii*.24,.44+rand()*.37)}
 }
 }
 for(let side of [-1,1]){for(let k=0;k<4;k++){let x=side*(8+k*2.7);if(!['armenia','mountain'].includes(j.region))palm(x,-4-k*1.83,.77+rand()*.45)}
 for(let k=0;k<4;k++){let x=side*(1.9+k*.78);box(x,.47,-1.47,.76,.14,.53,oak,'wood');for(let y of [.861,1.076])box(x,y,-1.784,.76,.173,.089,oak);tube(x,.421,-1.699,.074,.84,dark)}}
 if(!['armenia','mountain'].includes(j.region))for(let i=0;i<120;i++){let x=rand()*39-19,z=-3-rand()*12;box(x,-.202,z,.514+rand()*.92,.012,.034,'#a4dfdc')}
 for(let i=-6;i<=6;i++){tube(i*1.6,.6,-2.3,.09,1.2,white);box(i*1.6,1.2,-2.3,1.61,.083,.086,white)}}
 else sign(0,ex==='kirp'?1.68:2.37,proj?-2.66:['glass','bay'].includes(h.style)?-2.12:-2.42,3.55,.56,ex==='kirp'?'GRACE   ↓':j.name.toUpperCase())
 box(0,.002,2.64,56,.012,3.08,'#636477','woven')
 for(let i=-9;i<=9;i++)box(i*3,.018,3,1.45,.017,.072,milk)
 for(let m of [-1,1]){
 let x=m*5.16
 if(j.hotel==='ritsa'&&!ex){/* No speculative courtyard trees. */}
 else if(!['mountain','armenia'].includes(j.region)&&ex!=='kirp')palm(x,-1.21,.95+rand()*.41)
 else for(let i=0;i<6;i++)shape('cone',x,1+i*.7,-1,2.7-i*.3,3.6,2.7,i%2?leaf:'#205047')
 tube(m*4.31,1.72,-1.71,.096,3.44,dark);ball(m*4.31,3.57,-1.71,.48,.56,.48,light)
 if(!city&&ex!=='kirp'&&!(j.hotel==='ritsa'&&!ex)){pot(m*2.35,-2.16,0,.81);pot(m*2.99,-2.22,0,.62)}
 }
}
function lamp(x,z,y=0){
 tube(x,y+.13,z,.44,.11,gold);tube(x,y+.55,z,.05,.91,gold)
 shape('tube',x,y+1,z,.61,.58,.61,light,0,0,0,'lamp')
}
function couch(x,z,y,w,col){
 box(x,y+.32,z,w,.57,1.07,col,'woven');box(x,y+.84,z-.47,w,.92,.3,col,'woven')
 for(let r of [-1,1]){box(x+r*(w/2-.12),y+.57,z,.24,.77,1.1,col);ball(x+r*w*.218,y+.675,z,w*.45,.275,.98,milk);box(x+r*w*.31,y+1.03,z-.13,.56,.56,.23,r===1?gold:white,'woven',r*.27)}
}
function desk(x,z,w,b){
 box(x,.66,z,w,1.34,.9,b,'wood');for(let i=0;i<w*5;i++)box(x-w/2+.1+i*.2,.69,z+.461,.067,1.18,.047,oak)
 box(x,1.38,z,w+.18,.115,1.13,milk);box(x,.12,z+.47,w,.06,.053,gold)
 box(x-.43,1.84,z-.04,.91,.578,.096,slate);tube(x-.43,1.58,z,.087,.33,dark)
 ball(x+.71,1.57,z+.17,.33,.218,.31,gold)
}
// Ritsa: floor IDs come from the existing game registry, not a confirmed BTI-to-room mapping.
function ritsaFloor(doors){
 const ids=doors.map(d=>/^В([1-5])0[1-6]$/.exec(d.id)).filter(Boolean);
 if(!ids.length||ids.length!==doors.length||ids.some(x=>x[1]!==ids[0][1]))return null;
 return Number(ids[0][1]);
}
function ritsaStairs(floor){
 // Schematic staircase on the right, matching the existing interactive staircase marker.
 const x=5.56,z=.18,w=1.27,n=11,rise=.225,run=.235;
 for(let i=0;i<n;i++)box(x,(i+1)*rise/2,z-i*run,w,(i+1)*rise,run+.035,'#aaa5a1');
 for(let i=0;i<n;i+=2)box(x-w*.46,(i+1)*rise+.49,z-i*run,.048,.98,.048,'#686d72','metal');
 const length=Math.hypot((n-1)*rise,(n-1)*run);
 box(x-w*.46,(n+1)*rise/2+.98,z-(n-1)*run/2,.085,.085,length,'#686d72','metal',0,0,Math.atan2((n-1)*rise,(n-1)*run));
 sign(0,4.26,-3.96,2.7,.43,'ЭТАЖ '+floor,'#3f4950','#fff4da');
 sign(x,3.54,-2.62,1.52,.38,'ЛЕСТНИЦА','#3f4950','#fff4da');
}
function interior(){
 let accent=h.cloth,wall=milk,room=j.id==='room'||ex==='preview'||ex==='maid',wood=h.trim,bright=ex==='t'||ex==='p'
 if(ex==='design'){accent=['#347178','#bc9c74','#ae654d'][j.plan.tone];wood=[oak,'#d7b08a','#514948'][j.plan.tone]}
 if(bright)skyline(true)
 const neutralRitsa=j.hotel==='ritsa'&&!room&&(j.id==='hall'||j.id==='lobby')&&!ex
 let F=neutralRitsa?'base':room?'woven':j.id==='hall'?'woven':'tile'
 box(0,-.136,1,25,.26,18,neutralRitsa?'#a9a6a2':room?'#966b52':j.id==='hall'?'#81777a':'#d6bdab',F)
 if(!bright){
 box(0,3,-4.33,22,6.1,.25,h.style==='cabins'?oak:wall,h.style==='cabins'?'wood':'render')
 box(0,6.1,3.8,29,.21,23,'#bc9582');box(0,5.79,-4.03,20,.14,.24,light,'lamp')
 box(0,.16,-4.15,20,.29,.17,wood)
 for(let side of [-1,1]){
 let x=side*6.6;box(x,3,1,.21,6,12,'#e1c5ae');box(x*.976,.17,1,.13,.32,12,wood,'wood')
 for(let z of [-2,1.2,4.4]){
 box(x*.972,2.77,z,.105,3.14,2.27,wood);box(x*.96,2.77,z,.047,2.95,2.115,milk);box(x*.946,2.77,z,.05,2.79,1.96,'#adc7da','window')
 box(x*.93,2.77,z,.069,2.82,.095,white)
 }
 }
 for(let z of [-2.7,1.4,5.5,9.6]){
 box(0,5.9,z,13.2,.09,.221,wood);box(0,5.838,z,12.76,.054,.074,light,'lamp')
 for(let x of [-4.6,-2.14,2.14,4.6])shape('tube',x,5.849,z+.534,.43,.09,.43,light,0,0,0,'lamp')
 }
 for(let x of [-5.62,5.62])box(x,5.87,2,.19,.124,12,milk)
 
 for(let x of [-4,0,4])for(let z of [-3,.5])tube(x,5.932,z,.46,.086,light)
 }
 if(j.id==='hall'){
 j.doors.forEach(({id,mine,status,label,color},i)=>{let x=(j.doorX(i,j.doors.length)-240)/38
 box(x,1.68,-4,1.67,3.41,.2,wood,'wood');box(x,1.615,-3.85,1.45,3.23,.16,mine?'#a56438':'#4c3531','wood')
 for(let r of [-1,1])box(x+r*.564,1.58,-3.75,.026,2.77,.04,gold)
 sign(x,2.28,-3.737,1.056,.349,id,mine?'#0c735e':'#433029')
 if(status&&label){sign(x,1.91,-3.733,1.20,.32,label,color||'#747d87','#ffffff');box(x+.49,1.70,-3.60,.10,.10,.055,color||'#747d87','lamp')}
 ball(x+.488,1.47,-3.61,.142,.156,.143,gold);box(x,3.84,-4,.64,.18,.2,light,'lamp')
 });if(neutralRitsa){const floor=ritsaFloor(j.doors);if(floor!==null)ritsaStairs(floor)}else for(let z of [-1.6,-1.48,.9,1.02])box(0,.01,z,14,.01,.042,'#d7b885')
 }else if(room){
 let attic=j.category==='mansard',pc=j.category==='pc',lux=j.category==='deluxe'
 for(let i=0;i<21;i++){let x=-6.22+.62*i;box(x,.001,4.86,.606,.012,18.71,['#b18160','#b88965','#b78668','#bf8964'][i%4],'wood')}
 if(attic)accent='#4675a7';if(lux)accent='#718391'
 if(j.hotel==='ritsa'&&(!ex||ex==='maid')){
  // Stylized category differences; exact furniture and roof dimensions remain unverified.
  const label={mansard:'МАНСАРДА',standard:'СТАНДАРТ',pc:'СТАНДАРТ ПК',deluxe:'ДЕЛЮКС'}[j.category];
  if(label)sign(0,5.25,-3.96,3.4,.39,label,'#3f4950','#fff4da');
  if(attic){
   const slope=.31,span=4.65;
   for(const side of [-1,1]){
    box(side*4.52,5.25,1.2,span,.17,12.7,'#e5ded4','render',-side*slope);
    box(side*6.37,4.27,1.2,.15,2.2,12.7,'#e5ded4','render');
   }
  }
  if(lux&&ex!=='maid'){
   couch(4.78,1.05,0,2.28,'#718391');
   tube(4.25,.4,2.31,.10,.80,'#8e8175');
   tube(4.25,.83,2.31,1.15,.095,'#d7cab9');
  }
 }
 if(pc||lux||['lazur','global','imperial'].includes(j.hotel))for(let i=0;i<29;i++)box(-5.09+i*.238,2.66,-3.96,.171,5.3,.13,wood,'wood')
 box(-1.95,1.64,-3.75,4.26,2.79,.294,wood,'wood')
 if(!attic){
 box(-1.951,4.029,-3.711,2.83,1.263,.188,wood);box(-1.951,4.029,-3.602,2.675,1.113,.065,milk)
 let art=paint('Breeze',512,192,(c,w,h)=>{let b=c.createLinearGradient(0,0,0,h);b.addColorStop(0,'#5988b8');b.addColorStop(.62,'#ffcb94');b.addColorStop(.635,'#5897ae');b.addColorStop(1,'#264e69');c.fillStyle=b;c.fillRect(0,0,w,h);c.fillStyle='#fff2bc';c.beginPath();c.arc(194,88,23,0,7);c.fill()
 for(let n=0;n<3;n++){c.beginPath();c.moveTo(0,121);for(let i=0;i<=26;i++)c.lineTo(i*20,55+n*23+sin(i*.28)*21-rand()*18);c.lineTo(w,122);c.fillStyle=['#7b869a','#596881','#344662'][n];c.fill()}
 for(let i=0;i<111;i++){c.fillStyle='#ffdead83';c.fillRect(164+rand()*76,124+rand()*60,rand()*24,1)}},.126);plane(-1.951,4.029,-3.556,2.49,.977,art)
 }
 if(h.style==='red')for(let k=0;k<8;k++)for(let r=0;r<3;r++)ball(-3.76+.51*k,1.6+r*.53,-3.56,.74,.7,.21,'#b1a6a2')
 box(-1.95,.433,-1.931,3.85,.803,3.39,wood,'wood')
 box(-1.95,.934,-1.9,3.97,.35,3.5,white,'woven');
 if(ex==='maid'&&j.practice){
  maidVisualNode('dirty',-1.95,1.11,-1.9,()=>{
   box(0,.045,.30,4.03,.18,2.9,'#c6c0b9','woven');
   for(let i=0;i<5;i++)ball(-1.37+i*.67,.15,.19+sin(i)*.45,.95,.18,.77,'#d0c8bf',.06*i);
   for(const x of [-.94,.938])ball(x,.28,-1.05,1.70,.57,.94,'#ded8cc');
  });
  maidVisualNode('clean',-1.95,1.11,-2.95,()=>box(0,.063,1.35,4.03,.22,2.9,'#fffcf6','woven'));
  maidVisualNode('runner',-1.95,1.318,-.837,()=>box(0,0,0,4.06,.091,1.038,accent,'woven'));
  maidVisualNode('pillows',-1.95,1.40,-2.949,()=>{for(const x of [-.94,.938]){ball(x,.093,0,1.815,.688,.994,white,0,-.24);ball(x,.01,.335,1.52,.438,.762,'#f8eadd')}});
 }else{box(-1.95,1.173,-1.6,4.03,.22,2.9,'#fffcf6','woven');
 box(-1.95,1.318,-.837,4.06,.091,1.038,accent,'woven');for(let x of [-2.89,-1.012]){ball(x,1.493,-2.949,1.815,.688,.994,white,0,-.24);ball(x,1.41,-2.614,1.52,.438,.762,'#f8eadd')}}
 for(let x of [-4.62,.74]){box(x,.63,-2.96,1.11,1.25,1.16,wood,'wood');lamp(x,-3,1.22)}
 box(3.64,2.81,-4,4.084,attic?1.52:4.83,.21,night?slate:'#deecff','window')
 for(let i of [-1,0,1])box(3.64+i*1.048,2.81,-3.835,.078,attic?1.52:4.85,.18,white)
 for(let r of [-1,1])for(let i=0;i<5;i++)tube(3.64+r*(1.59+i*.17),2.88,-3.43+sin(i*4)*.11,.244,5.63,i%2?accent:'#e1c8b3')
 box(3.85,1.42,-1.803,2.61,.13,1.1,wood,'wood');for(let x of [2.77,4.96])box(x,.697,-1.8,.118,1.4,.84,wood)
 box(3.841,2.214,-1.87,2.188,1.247,.15,dark);box(3.841,2.214,-1.778,2.02,1.103,.04,'#294a67','glaze')
 box(-1.95,.011,.26,5.3,.019,2.023,'#dfc8a9','woven');pot(5.58,-1.21)
 if(ex==='maid'&&j.practice)maidPracticeScene(j.practice)
 }else if(ex==='laundry'){
 for(let i=0;i<3;i++){let x=-4+i*2.17
 box(x,1.29,-2.66,2.054,2.57,2.16,'#e1ebeb');box(x,2.233,-1.535,1.95,.46,.12,slate)
 tube(x,1.08,-1.521,1.604,.15,slate,pi/2);tube(x,1.08,-1.428,1.27,.116,glass,pi/2);ball(x+.6,2.255,-1.441,.193,.193,.1,gold)}
 for(let y of [0,1,2,3]){box(3.65,y+.3,-2.58,2.94,.104,1.612,oak);for(let l=0;l<4;l++)box(3.53,y+.49+l*.197,-2.47,1.833,.179,1.02,l%2?white:'#bdd9de','woven')}
 for(let y of [4.1,4.43,4.76])box(0,y,-3.75,14,.185,.21,'#778a9a')
 }else if(['i','t','p'].includes(ex)){
 for(let x of (ex==='t'?[-2.75,2.75]:[0])){let w=ex==='t'?4.71:9.94;box(x,.13,-2.195,w+.39,.25,3.85,white);box(x,.282,-2.19,w,.075,3.57,'#29c8da','water');for(let k=0;k<29;k++)box(x+(rand()-.5)*(w-.77),.339,-.65-rand()*3,.33+rand()*.42,.009,.025,'#a3edef')}
 for(let x of [-5.71,5.71])pot(x,-2)
 }else if(['b','h','n','s'].includes(ex)){
 for(let i=0;i<16;i++)box(0,i*.353,-4.021,12,.341,.14,ex==='h'?'#c4e6e1':'#c28758',ex==='h'?'tile':'wood')
 if(ex==='s'){for(let x of [-2.71,2.71]){box(x,.72,-2.16,2.34,1.33,3,oak);box(x,1.39,-2.16,2.4,.25,3.12,milk);ball(x,1.58,-3.23,1.85,.38,.77,white)}}else for(let i=0;i<3;i++)box(0,.35+i*.516,-1.7-i*.86,9,.7,.91,ex==='h'?white:oak,ex==='h'?'tile':'wood')
 pot(-5,-1)
 }else if(['c','d','r','design'].includes(ex)){
 for(let x of [-3.61,0,3.61]){
 tube(x,.69,-1.92,.17,1.39,gold);tube(x,1.416,-1.92,2.35,.15,wood);pot(x,-1.95,1.49,.429)
 for(let r of [-1,1]){tube(x+r*.76,1.532,-1.92,.46,.048,white);box(x+r*1.188,.574,-1.91,.73,1.07,.83,accent,'woven');box(x+r*1.49,1.238,-1.91,.106,1.138,.847,accent)}
 tube(x,4.85,-1.91,.044,2.19,gold);ball(x,3.76,-1.91,.79,.73,.79,light)}
 if(ex==='design'){if(j.plan.wellness)for(let k=0;k<17;k++)box(-4.9+k*.272,2.24,-3.85,.234,4.48,.27,oak);else couch(-2.87,-3.41,0,3.5,accent);sign(2.033,3.56,-3.78,4.72,.69,j.plan.dining?'ПИВНОЙ ЗАЛ':'ТУРЕЦКИЙ РЕСТОРАН')}
 }else{
 box(0,2.84,-3.91,5.7,5.632,.32,wood,'wood');for(let i=-9;i<=9;i++)box(i*.295,2.84,-3.71,.061,5.55,.06,oak)
 sign(0,3.69,-3.586,4.563,.804,ex==='office'?j.office.toUpperCase():j.name.toUpperCase(),dark)
 desk(ex==='office'?-2.42:0,-1.948,4.13,wood);pot(-2.842,-2.21,0,1.316);pot(2.79,-2.44,0,1.361)
 if(j.hotel==='ritsa'&&(j.id==='lobby'&&!ex||ex==='admin'))sign(0,2.53,-3.56,4.32,.42,'ЗАЕЗД 14:00 · ВЫЕЗД 12:00','#3f4950','#fff4da')
 if(ex==='admin'&&j.reception)adminPracticeScene(j.reception);
 if(!neutralRitsa&&ex!=='admin'){box(-3.969,.012,-.38,3.92,.023,2.91,'#516c81','woven');box(-3.969,.029,-.38,3.64,.013,2.68,'#b68c60');box(-3.969,.039,-.38,3.53,.014,2.56,'#446075','woven')}
 if(ex!=='office'){tube(-4.946,.43,-.637,.137,.798,gold);tube(-4.946,.842,-.637,1.04,.071,oak);pot(-4.946,-.637,.88,.428)}
 
 if(ex==='office')desk(2.735,-1.8,3.28,wood)
 else{couch(-4.62,-2.22,0,2.912,'#386077');for(let i=0;i<14;i++)box(4.41,i*.221,-.46-i*.238,2.126,.225,.264,oak,'wood')
 box(3.39,2.36,-1.83,.073,.093,4.67,gold,'metal',0,0,.75)}
 for(let i of [-1,1]){tube(i*1.888,5.321,-1.78,.036,1.51,gold);ball(i*1.888,4.529,-1.78,.61,.61,.61,light)}
 }
}
// Dynamic props are kept separate from static geometry and updated without rebuilding the room.
function maidVisualNode(key,x,y,z,draw){
 flush();
 const node=group();node.position.set(x,y,z);draw();flush(node,true);maidVisualNodes[key]=node;return node;
}
function maidVisual51(pr,action,carry){
 const d=pr?.done||{},k=action?.key,p=Math.max(0,Math.min(1,Number.isFinite(action?.progress)?action.progress:0));
 const stage=(start,end)=>Math.max(0,Math.min(1,(p-start)/(end-start)));
 const cleared=(name,i,count)=>d[name]?0:k===name?1-stage(i/count,(i+1)/count):1;
 const returning=carry==='dirty'||k==='deposit';
 const dirty=pr?.full&&!d.strip&&!returning?(k==='strip'?1-p:1):0;
 const clean=!pr?.full||d.bed?1:k==='bed'?stage(.08,.65):0;
 return {dirty,clean,runner:!pr?.full||d.bed?1:k==='bed'?stage(.62,.85):0,pillows:!pr?.full||d.bed?1:k==='bed'?stage(.8,1):0,dirtyCart:d.strip?1:k==='deposit'?stage(.3,.9):0,trash:Array.from({length:3},(_,i)=>cleared('trash',i,3)),floor:Array.from({length:5},(_,i)=>cleared('floor',i,5)),surfaces:Array.from({length:3},(_,i)=>cleared('surfaces',i,3)),bathroom:Array.from({length:4},(_,i)=>cleared('bathroom',i,4))};
}
function updateMaidVisual51(action,carry){
 const v=maidVisual51(j.practice,action,carry);
 const set=(name,n,axis='all')=>{
  const node=maidVisualNodes[name];if(!node)return;
  node.setEnabled(n>.001);
  node.scaling.set(1,1,1);
  if(axis==='z')node.scaling.z=Math.max(.001,n);else node.scaling.setAll(Math.max(.001,n));
 };
 set('dirty',v.dirty,'z');set('clean',v.clean,'z');set('runner',v.runner);set('pillows',v.pillows);set('dirtyCart',v.dirtyCart);
 for(const key of ['trash','floor','surfaces','bathroom'])v[key].forEach((n,i)=>set(key+i,n));
}
// Training props are schematic, not a reconstruction of actual bathroom placement.
function maidPracticeScene(pr){
 const d=pr.done||{},cart=pr.cart||{};
 sign(0,4.66,-3.93,3.68,.37,pr.room+' · '+pr.progress+'/'+pr.total,'#3f4950','#fff4da');
 // Washbasin and towel rack on the right, outside the central walking lane.
 box(5.1,.54,-.58,1.32,1.03,.76,'#c7c1b6');box(5.1,1.11,-.58,1.48,.13,.86,white);
 ball(5.1,1.16,-.58,.85,.10,.46,'#fdfcf7');
 for(let i=0;i<4;i++)maidVisualNode('bathroom'+i,4.82+i*.18,1.218,-.58+sin(i)*.1,()=>ball(0,0,0,.17,.012,.095,'#9b9e8a'));
 tube(5.1,1.30,-.91,.068,.36,'#657780');box(5.1,1.49,-.80,.068,.068,.25,'#657780','metal');
 box(5.1,2.05,-1.07,1.15,1.20,.08,'#7fa4b2','glaze');
 box(5.35,1.22,.19,.80,.045,.045,'#657780','metal');
 if(d.towels){for(let i=0;i<2;i++)box(5.16+i*.36,.99,.19,.30,.40,.09,white,'woven')}
 if(d.supplies){for(let i=0;i<3;i++)box(4.67+i*.22,1.24,-.80,.13,.20,.12,'#fcf3dc')}
 // Cleaning cart, with actual item count from the practice replay.
 box(1.65,.35,1.52,1.18,.11,.80,'#78898f','metal');
 for(let x of [1.18,2.12])for(let z of [1.22,1.82])ball(x,.13,z,.18,.18,.18,dark);
 for(let x of [1.12,2.18])box(x,.68,1.52,.045,.65,.76,'#889a9d','metal');
 box(1.65,.98,1.52,1.20,.08,.82,'#a4b2b4','metal');
 const n=Object.values(cart).reduce((a,b)=>a+b,0);
 for(let i=0;i<Math.min(n,12);i++)box(1.30+(i%3)*.33,.48+Math.floor(i/3)*.12,1.51,.28,.10,.48,i%2?white:'#c7dce0','woven');
 // A separate dirty-linen sack stays on the cart after a completed return.
 maidVisualNode('dirtyCart',1.65,1.01,1.52,()=>{
  ball(0,.24,0,.88,.48,.64,'#697d83');box(0,.46,0,.18,.06,.10,'#4e646d');
  for(let i=0;i<3;i++)ball(-.22+i*.21,.41,0,.27,.15,.33,'#c3bdb3');
 });
 for(let i=0;i<3;i++)maidVisualNode('trash'+i,-4.65+i*.23,.035,1.68-i*.12,()=>box(0,0,0,.17,.05,.16,'#a99d87'));
 for(let i=0;i<5;i++)maidVisualNode('floor'+i,-.45+i*.26,.023,2.30+i*.07,()=>box(0,0,0,.21,.012,.17,'#a99b89'));
 for(let i=0;i<3;i++)maidVisualNode('surfaces'+i,.49+i*.20,1.31,-2.82,()=>box(0,0,0,.17,.025,.19,'#b3a19b'));
 updateMaidVisual51(null,null);
}
function adminPracticeScene(p){
 const labels={occupied:'ЗАНЯТ',departing:'ВЫЕЗД',ready:'ГОТОВ',dirty:'ГРЯЗНЫЙ',cleaning:'УБОРКА'};
 const colors={occupied:'#a55255',departing:'#aa7534',ready:'#2d8965',dirty:'#8a674e',cleaning:'#527da0'};
 sign(0,4.52,-3.56,4.5,.45,'УЧЕБНАЯ СМЕНА','#3f4950');
 for(let i=0;i<p.rooms.length;i++){
  const r=p.rooms[i],x=-1.52+(i%3)*1.52,y=3.10-Math.floor(i/3)*.51;
  sign(x,y,-3.53,1.42,.42,r.id+' '+(labels[r.status]||'—'),colors[r.status]||'#747d87','#ffffff');
 }
 for(const [i,g] of p.guests.entries()){
  const x=i===0?-2.4:3.7;
  sign(x,1.33,-.36,1.32,.37,g.key?'КЛЮЧ ВЫДАН':'ГОСТЬ '+g.id.toUpperCase(),g.key?'#2d8965':'#3f4950');
  if(!g.key){box(x,.32,-.62,.49,.59,.32,'#a87643');box(x,.73,-.62,.21,.045,.08,dark)}
 }
 sign(-4.45,3.54,-3.73,2.1,.42,p.departed?'ВЫЕЗД ЗАКРЫТ':'ВЫЕЗД','#3f4950');
 sign(4.45,3.54,-3.73,2.1,.42,p.ready?'СМЕНА ГОТОВА':'СВЕРКА','#3f4950');
}
function person(look,staff=false,guest=false,role='',training=false,kind='regular',build=null){
 const r=group(),[skin,hair,coat,cut]=look,legs=[],arms=[],bdy=build||{torso:1,depth:1,shoulder:1,hip:1,limb:1};
 const pivot=group(),body=group();pivot.parent=r;pivot.position.y=.75;body.parent=pivot;body.position.y=-.75;
 ball(0,1.017,.09*(bdy.depth-1),.62*bdy.torso,.833,.43*bdy.depth,coat);ball(0,1.194,0,.731*bdy.shoulder,.395,.446*(1+(bdy.depth-1)*.32),coat)
 tube(0,1.37,0,.261,.243,skin);ball(0,1.653,0,.666,.688,.633,skin)
 ball(0,1.858,-.031,.714,.412,.666,hair);ball(.09,1.911,.149,.532,.244,.335,hair,.252)
 if(cut===3){ball(0,1.962,0,.746,.34,.713,coat);ball(0,1.912,.311,.757,.065,.51,coat)}
 if(cut===1)ball(0,1.62,-.146,.772,.769,.518,hair)
 if(cut===2)ball(0,2.067,-.089,.389,.39,.39,hair)
 for(let f of [-1,1]){
 ball(f*.119,1.669,.29,.118,.15,.058,white);ball(f*.119,1.677,.319,.081,.109,.039,dark);ball(f*.113,1.705,.341,.023,.024,.016,white)
 ball(f*.328,1.647,0,.099,.156,.124,skin)
 ball(f*.119,1.78,.289,.132,.029,.035,hair,f*.12)
 }
 ball(0,1.607,.325,.075,.068,.07,skin);ball(0,1.54,.291,.118,.031,.034,'#8a4840')
 if(staff)box(.156,1.214,.219,.164,.081,.025,gold)
 flush(body,true)
 for(let i of [-1,1]){
 let a=group();a.parent=r;a.position.set(.131*i*bdy.hip,.751,0);legs.push(a)
 ball(0,-.331,0,.252*bdy.limb,.808,.292*bdy.limb,slate);ball(0,-.645,.049,.245,.21,.401,dark);flush(a,true)
 let b=group();b.parent=body;b.position.set(.325*i*Math.max(bdy.shoulder,bdy.torso*.90),1.251,0);arms.push(b)
 ball(.029*i,-.168,0,.215*bdy.limb,.452,.239*bdy.limb,coat,.168*i);ball(.076*i,-.437,0,.166,.34,.181,skin);flush(b,true)}
 if(guest&&kind!=='child'&&kind!=='skier'){const bag=group();bag.parent=r;box(.65,.39,-.12,.43,.70,.34,'#c28b45');box(.65,.75,-.12,.25,.045,.10,dark);for(const q of [-1,1]){box(.65+q*.10,.87,-.12,.04,.22,.04,dark);ball(.65+q*.145,.065,-.12,.13,.13,.13,dark)}flush(bag,true)}
 if(kind==='child'){r.scaling.setAll(.70);}
 if(kind==='skier'){
  const gear=group();gear.parent=r;
  for(const x of [-.14,.14]){box(x,1.15,-.30,.10,1.93,.085,'#bf5149','base',-.22);box(x+.19,1.48,-.30,.10,.045,.095,white);}
  box(0,1.43,-.29,.40,.10,.16,'#303d50');box(0,1.78,.31,.52,.11,.08,'#283f56','glaze');flush(gear,true);
 }else if(kind==='summer'||kind==='parent'||kind==='child'){
  const gear=group();gear.parent=r;ball(0,1.93,.03,.77,.13,.75,'#dfba76');ball(0,2.01,.01,.58,.23,.55,'#e6c68b');flush(gear,true);
 }
 disk(0,0,1.62,.874,r)
 if(role==='housekeeping'){
  const trolley=group();trolley.parent=r;
  box(0,.37,-.91,.73,.11,.88,'#657780','metal');
  for(const x of [-.30,.30])for(const z of [-1.22,-.60])ball(x,.13,z,.19,.19,.19,dark);
  for(const x of [-.30,.30])box(x,.71,-.91,.045,.66,.80,'#8e999c','metal');
  box(0,.94,-.91,.70,.08,.77,'#8e999c','metal');
  for(let n=0;n<3;n++)box(-.13,.49+n*.14,-.91,.36,.125,.51,white,'woven');
  box(.24,.63,-.92,.21,.45,.54,'#426e7d');
  box(0,1.12,-.54,.76,.045,.045,'#657780','metal');
  flush(trolley,true)
 }
 let statusPlane=null,statusTexture=null;
 if(role){
  const m=paint('npc-'+role,384,96,(ctx,w,h)=>{ctx.clearRect(0,0,w,h)},.34);
  statusTexture=m.diffuseTexture;
  statusPlane=plane(0,2.48,0,1.76,.44,m,0,r);
  statusPlane.billboardMode=B.Mesh.BILLBOARDMODE_ALL;statusPlane.setEnabled(false);
 }
 const props={};
 if(training){
  const prop=(name,draw)=>{const n=group();n.parent=arms[1];n.position.set(.076,-.56,.03);draw();flush(n,true);n.setEnabled(false);props[name]=n;};
  prop('linen',()=>{for(let i=0;i<3;i++)box(-.13,-.018+i*.068,.095,.46,.066,.32,i%2?'#dce8e7':white,'woven')});
  prop('towels',()=>{for(let i=0;i<2;i++){tube(-.17+i*.18,.015,.11,.17,.30,white,pi/2);box(-.17+i*.18,.013,.26,.115,.11,.018,'#d7e5df')}});
  prop('dirty',()=>{for(let i=0;i<3;i++)ball(-.13+i*.08,.03+i*.035,.11,.34,.15,.29,i%2?'#b9b8ad':'#d7d3c7',.18*i)});
  prop('cloth',()=>box(-.025,-.035,.10,.24,.048,.22,'#76b5c4','woven'));
  prop('sponge',()=>{box(0,-.045,.09,.16,.08,.14,'#e8c35a');box(0,-.092,.09,.16,.016,.14,'#548269')});
  prop('bottle',()=>{box(0,-.08,.07,.115,.23,.09,'#70a4ad');tube(0,.066,.07,.054,.07,white);box(.028,.102,.07,.11,.037,.065,'#f5f2e7')});
  prop('bag',()=>{ball(0,-.26,.08,.32,.43,.28,'#46535b');box(0,-.055,.08,.09,.10,.08,'#364047')});
  prop('board',()=>{box(-.10,-.04,.14,.29,.035,.23,'#936d42');box(-.10,-.019,.14,.24,.013,.18,white);box(-.10,-.005,.06,.10,.018,.04,'#7f8e98')});
  prop('mop',()=>{tube(0,-.28,.05,.034,1.18,'#8e9ba2');box(0,-.87,.05,.37,.075,.19,'#537f90');box(0,-.919,.05,.40,.035,.22,white,'woven')});
 }
 let a={r,legs,arms,pivot,props,heading:0,previous:null,phase:0,staff,role,statusPlane,statusTexture,status:''};actors.push(a);return a
}
const X=x=>(x-240)/38,Z=y=>(y-410)/31
function turnToward(current,target,dt){
 const diff=Math.atan2(sin(target-current),cos(target-current));
 return current+diff*Math.min(1,Math.max(0,dt)*12);
}
function move(a,x,z,dt=0){
 let dx=0,dz=0;
 if(a.previous){dx=x-a.previous[0];dz=z-a.previous[1]}
 const distance=Math.hypot(dx,dz),walking=distance>.003&&distance<2.8;
 if(walking){
  a.heading=turnToward(a.heading,Math.atan2(dx,dz),dt);
  a.phase+=distance*5.8;
 }
 const swing=walking?sin(a.phase)*.43:0;
 a.r.position.set(x,walking?.032*Math.abs(sin(a.phase)):0,z);a.r.rotation.y=a.heading;
 a.pivot.rotation.x=0;
 a.legs.forEach((v,i)=>{v.rotation.x=swing*(i?1:-1);a.arms[i].rotation.x=-v.rotation.x*.85;a.arms[i].rotation.z=0});
 a.previous=[x,z];
}
function patrol(t,i,inside,scene){
 // A continuous route with a short stationary pause at either endpoint.
 const duration=i===1?18:22,cycle=((t+i*6)%duration+duration)%duration/duration;
 const u=Math.max(0,Math.min(1,(cycle-.08)/.34));
 const v=Math.max(0,Math.min(1,(cycle-.58)/.34));
 const ease=n=>n*n*(3-2*n);
 const range=inside?(i===1?125:98):188;
 const center=inside&&i===2?260:240;
 return {x:center+range*(-1+2*ease(u)-2*ease(v)),y:scene==='hall'?(i===1?463:409):i===1?464:411};
}
// Ambient hotel routines never mutate room inventory, bookings or payroll.
function hotelRoster(scene,night,extra,load){
 if(extra||!['street','lobby','hall'].includes(scene))return null;
 const staffRole=scene==='street'?(night||!load?.open?'security':'porter'):scene==='lobby'?(night?'nightdesk':'receptionist'):(night?'security':'housekeeping');
 const guestRole=scene==='street'?'arrival':scene==='lobby'?(night?'returning':'receptionguest'):'resident';
 const result=[];
 for(let i=0;i<(load?.staff??1);i++)result.push({role:staffRole,staff:true});
 for(let i=0;i<(load?.guests??1);i++)result.push({role:guestRole,staff:false});
 return result;
}
// Season-specific identities retain the original occupancy and performance budget.
function seasonalTraits(roster,crowd,scene){
 let guestIndex=0;
 const count=roster.filter(x=>!x.staff).length;
 return roster.map((entry,i)=>{
  if(entry.staff)return {...entry,kind:'staff',routeOffset:i*11.3,laneX:0,laneY:0};
  const n=guestIndex++,family=crowd==='summer'&&count>=2&&n<2;
  const kind=family?(n===1?'child':'parent'):crowd==='ski'&&scene!=='hall'?'skier':crowd==='summer'?'summer':'regular';
  return {...entry,kind,routeOffset:family?(i-n)*11.3:i*11.3,laneX:family&&n===1?32:0,laneY:family&&n===1?16:0};
 });
}
// One ambient reception desk serves parties in FIFO order. No real ledger or money changes.
function receptionRoute(t,rank,count,service){
 const duration=service?.serviceSeconds||12,desks=service?.desks??1,period=Math.max(96,12+Math.max(1,count)*duration+24),phase=((t%period)+period)%period;
 if(!desks){const x=195-rank*30,u=Math.min(1,phase/8);return {x:65+(x-65)*u,y:466-34*u,state:'Ожидание администратора',service:false};}
 const start=12+rank*duration,end=start+duration;
 if(phase<start){const front=Math.max(0,Math.floor((phase-12)/duration)),position=Math.max(0,rank-front),x=195-position*36,y=432,u=Math.min(1,phase/8),e=u*u*(3-2*u);return {x:65+(x-65)*e,y:466+(y-466)*e,state:phase<8?'Прибытие':'Очередь на регистрацию',service:false};}
 if(phase<end)return {x:239,y:394,state:'Регистрация',service:true};
 if(phase<end+9){const u=(phase-end)/9;return {x:239+141*u,y:394+59*u,state:'К номеру',service:false};}
 if(phase<period-12)return {x:380,y:453,state:'После заселения',service:false};
 const u=(phase-(period-12))/12;return {x:380-315*u,y:453+13*u,state:'Из холла',service:false};
}
const routinePaths={
 arrival:[[0,56,467,'Приезд'],[5,56,467,'Приезд'],[13,232,392,'К входу'],[18,232,392,'У входа'],[27,424,467,'Отъезд'],[32,424,467,'Отъезд'],[44,56,467,'На улице']],
 porter:[[0,340,417,'У входа'],[5,340,417,'Помощь гостям'],[14,149,438,'С багажом'],[20,149,438,'Ожидание'],[30,340,417,'К входу']],
 receptionguest:[[0,80,463,'Прибытие'],[6,80,463,'Ожидание'],[15,239,394,'К стойке'],[22,239,394,'Регистрация'],[32,380,453,'К номеру'],[39,380,453,'Выезд'],[51,80,463,'Из холла']],
 receptionist:[[0,290,389,'На стойке'],[13,290,389,'На стойке'],[20,333,418,'Помощь гостям'],[25,333,418,'Помощь гостям'],[32,290,389,'На стойке']],
 returning:[[0,92,461,'Возвращение'],[10,92,461,'Возвращение'],[20,377,454,'К номеру'],[27,377,454,'К номеру'],[42,92,461,'Из холла']],
 nightdesk:[[0,289,391,'Ночная смена'],[25,289,391,'Ночная смена'],[33,342,424,'Осмотр холла'],[40,289,391,'Ночная смена']],
 resident:[[0,400,460,'На этаже'],[6,400,460,'На этаже'],[17,96,460,'К номеру'],[26,96,460,'У номера'],[40,400,460,'К лестнице']],
 housekeeping:[[0,115,412,'Подготовка'],[7,115,412,'Подготовка'],[17,233,412,'Обход номеров'],[26,233,412,'Уборка'],[37,354,412,'Обход номеров'],[46,354,412,'Уборка'],[62,115,412,'К тележке']],
 security:[[0,91,431,'Ночной обход'],[8,91,431,'Осмотр'],[22,386,431,'Ночной обход'],[30,386,431,'Осмотр'],[45,91,431,'Ночной обход']]
};
function routine(t,role){
 const points=routinePaths[role];if(!points)return null;
 const period=points[points.length-1][0],phase=((t%period)+period)%period;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];if(phase>b[0])continue;
  const n=(phase-a[0])/(b[0]-a[0]),u=n*n*(3-2*n);
  return {x:a[1]+(b[1]-a[1])*u,y:a[2]+(b[2]-a[2])*u,state:a[1]===b[1]&&a[2]===b[2]?b[3]:b[3]};
 }
 return {x:points[0][1],y:points[0][2],state:points[0][3]};
}
// Keep independent agents on walkable paths; yield rather than walking through another guest.
function crowdStep(target,previous,others,dt,index){
 const max=Math.max(0,dt)*54, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const safe=(x,y)=>others.every(p=>Math.hypot((x-p.x)/38,(y-p.y)/31)>=.70);
 const candidate=(x,y)=>{x=clamp(x,45,435);y=clamp(y,374,480);
  if(previous){const dx=x-previous.x,dy=y-previous.y,d=Math.hypot(dx,dy);if(d>max&&d>0){x=previous.x+dx*max/d;y=previous.y+dy*max/d}}
  return {x,y};
 };
 const dir=index%2?1:-1;
 for(const [dx,dy] of [[0,0],[0,dir*29],[0,-dir*29],[dir*34,0],[-dir*34,0],[dir*34,dir*25],[-dir*34,-dir*25],[0,dir*55],[0,-dir*55]]){
  const p=candidate(target.x+dx,target.y+dy);if(safe(p.x,p.y))return {...p,waiting:false};
 }
 if(previous)return {...previous,waiting:true};
 // Initial spawn: select a free position on the same public walking strip.
 for(let y=390;y<=475;y+=28)for(let x=55;x<=425;x+=32)if(safe(x,y))return {x,y,waiting:false};
 return {...candidate(target.x,target.y),waiting:true};
}
function statusFor(route,x,y,paused){
 if(paused)return 'Ожидание';
 if(Math.hypot(route.x-x,route.y-y)>18)return 'В пути';
 return route.state||'';
}
function npcStatus(npc,label,show){
 if(!npc.statusPlane)return;
 npc.statusPlane.setEnabled(show&&!!label);
 if(npc.status===label||!label)return;
 npc.status=label;
 const t=npc.statusTexture,c=t.getContext(),w=384,h=96;
 c.clearRect(0,0,w,h);c.fillStyle='#182a3be8';c.fillRect(6,8,w-12,h-16);
 c.strokeStyle=npc.staff?'#c2dfd3':'#f1d9a7';c.lineWidth=3;c.strokeRect(7,9,w-14,h-18);
 c.fillStyle='#fff9eb';c.font='bold 34px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(label,w/2,h/2,w-28);t.update(false);
}
function groundPoint(origin,direction){
 if(direction.y>=-.025)return null;
 const distance=-origin.y/direction.y;
 if(!Number.isFinite(distance)||distance<0||distance>150)return null;
 const x=origin.x+direction.x*distance,z=origin.z+direction.z*distance;
 if(!Number.isFinite(x)||!Number.isFinite(z))return null;
 return [x*38+240,z*31+410];
}
function taxi(color='#ffaa26',marked=true){
 const car=group();box(0,.573,0,3.54,.755,1.41,color);box(.1,1.135,0,2.124,.616,1.32,'#204766','glaze');box(.1,1.48,0,2.27,.102,1.386,color);if(marked)box(.1,1.642,0,.676,.265,.359,white);box(.19,1.15,.66,.097,.642,.063,dark)
 for(let r of [-1,1]){ball(r*1.594,.783,0,.564,.34,1.411,color);box(r*1.784,.364,0,.156,.202,1.434,slate);box(r*1.792,.677,.456,.12,.19,.313,r>0?'#fff5b4':'#c13432','lamp');box(r*.592,.765,.721,.174,.059,.037,dark)}
 box(0,.499,.722,2.964,.081,.017,dark)
 for(let x of [-1.132,1.132]){tube(x,.32,.695,.672,.238,dark,pi/2);tube(x,.32,.828,.344,.073,milk,pi/2)}
 flush(car);disk(0,0,4.7,2.15,car);return car
}
function resize(){
 let W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return
 let q=j.quality==='high'?2.1:j.quality==='low'?1:1.55,d=Math.min(q,devicePixelRatio,Math.sqrt((q===1?205000:q>2?1800000:860000)/(W*H)))
 en.setSize(Math.round(W*d),Math.round(H*d))
 let ratio=W/H,portrait=ratio<.87,talk=ex==='friends',dist=talk?5.15:ex==='project'?18:indoor?12.75:14.5
 let span=talk?Math.max(3.47,3.25/ratio):Math.max(indoor?8.3:12.46,(ex==='project'?16.9:indoor?11.31:12.9)/ratio)
 if(j.zoom&&!talk)span*=.695;else if(j.id==='street'&&h.levels>5)span*=1+(h.levels-5)*.084
 cam.fov=2*Math.atan(span/(2*dist))
 cam.position.set(talk?0:ex==='project'?1.78:indoor?-2.25:3.73,talk?1.652:ex==='project'?10.25:indoor?5.68:6.64,dist)
 cam.setTarget(V(0,talk?.95:indoor?.87:ex==='project'?1.76:2.08,0))
 s.updateTransformMatrix(true)
}
function rebuild(v){
 if(shade)shade.dispose();shade=null
 for(let x of meshes)x.dispose();for(let x of materials)x.dispose(false,true)
 meshes=[];materials=[];actors=[];maidVisualNodes={};shadowDisk=null;mats={};batches={};seed=371;car=null;traffic=[];cityLoad=null;goalRing=null;lastPlayer=null;lastFrameTime=null
 rendered=false;j=v;ex=v.extra;night=v.night;h=v.h;indoor=!['street'].includes(v.id)&&!['city','kirp','project'].includes(ex)
 cityLoad=ex==='city'?citySeason(j.load?.month||1,j.region,night,j.quality):null;
 let nightOut=night&&!indoor,wet=['rain','storm','snow'].includes(j.weather)
 s.clearColor=indoor?new B.Color4(.19,.132,.115,1):new B.Color4(.41,.69,.8,1)
 sky.intensity=nightOut?.58:indoor&&night?.57:.87;sky.diffuse=C(nightOut?'#8bafff':indoor?'#ffe9dc':'#ffeadd');sky.groundColor=C(nightOut?'#817491':'#b99f97')
 sun.diffuse=C(nightOut?'#799aff':'#ffe0b9');sun.intensity=nightOut?.64:wet&&!indoor?1.15:indoor?(night?.92:1.43):1.79
 s.fogMode=B.Scene.FOGMODE_LINEAR;s.fogStart=indoor?15:wet?13:19;s.fogEnd=wet?79:142;s.fogColor=C(nightOut?'#273a60':'#bbdcf6')
 if(j.quality!=='low'){shade=new B.ShadowGenerator(j.quality==='high'?1024:512,sun);shade.usePercentageCloserFiltering=true;shade.filteringQuality=B.ShadowGenerator.QUALITY_LOW;shade.bias=.0012;shade.normalBias=.026;shade.darkness=.38;sun.shadowFrustumSize=17;sun.shadowMinZ=1;sun.shadowMaxZ=38}
 if(indoor)interior();else street()
 flush()
 if(cityLoad){for(let i=0;i<cityLoad.vehicles;i++)traffic.push(taxi(['#ffaa26','#617b9d','#c3c4c6'][i],i===0))}
 else if(!indoor&&ex!=='project')car=taxi()
 person(j.look,ex==='maid',false,'',ex==='maid','regular',j.bodyBuild)
 const zone=j.serviceZone,roster=zone?[...zone.staff.map((role,i)=>({role,staff:true,guestId:null,served:true,slot:i})),...zone.guests.map((a,i)=>({role:zone.guestRole,staff:false,guestId:a.n,served:a.served,slot:i,seated:a.seated,table:a.table,mealStatus:a.mealStatus}))]:cityLoad?Array.from({length:cityLoad.guests},()=>({role:'resident',staff:false})):hotelRoster(j.id,night,ex,j.load);
 if(roster){
  const traits=seasonalTraits(roster,cityLoad?.crowd||j.load?.crowd,j.id),partyKeys=[...new Set(traits.filter(v=>v.role==='receptionguest').map(v=>v.routeOffset))];
  for(const [i,{role,staff,kind,routeOffset,laneX,laneY,guestId,served,slot,seated,table,mealStatus}] of traits.entries()){
   const colors=(cityLoad?.crowd||j.load?.crowd)==='ski'?['#355580','#bb6747','#485e67','#9b5875']:(cityLoad?.crowd||j.load?.crowd)==='summer'?['#d55944','#d1aa55','#42a2a3','#7c85b1']:['#d55944','#5d7791','#9d8053','#63856d'];
   const look=staff?['#a66a50','#34242c',role==='housekeeping'?'#477d83':slate,0]:[['#dba77d','#a66a50','#efc5a6'][i%3],['#513732','#302b29','#98724e'][i%3],colors[i%colors.length],i%4];
   const npc=person(look,staff,['arrival','receptionguest','returning'].includes(role),role,false,kind);Object.assign(npc,{routeOffset,laneX,laneY,kind,guestId,served,slot,seated,table,mealStatus,partyRank:partyKeys.indexOf(routeOffset),partyCount:partyKeys.length});
  }
 }else if(!['room'].includes(j.id)&&!['preview','friends','maid','admin'].includes(ex)){
  person(['#dba77d','#513732','#d55944',2],false,j.id==='street'||j.id==='lobby');person(['#a66a50','#34242c',slate,0],true)
 }
 goalRing=B.MeshBuilder.CreateTorus('destination',{diameter:.67,thickness:.035,tessellation:24},s);
 const ringMat=new B.StandardMaterial('destination',s);ringMat.emissiveColor=C('#ffdd91');ringMat.diffuseColor=C('#ffdd91');ringMat.disableLighting=true;ringMat.alpha=.84;
 goalRing.material=ringMat;goalRing.isPickable=false;goalRing.setEnabled(false);meshes.push(goalRing);materials.push(ringMat);
 for(let [k,node]of Object.entries(hostNodes)){
 let talk=ex==='friends',show=talk||(!ex&&['street','lobby'].includes(j.id)&&(k==='Lexi'?(j.id==='lobby'||!j.team):(j.id==='lobby'||j.team)))
 node.setEnabled(show)
 if(!show)continue
 let x=talk?(k==='Lexi'?-.638:.646):j.id==='street'?3.48:k==='Lexi'?.25:-3.29,z=talk?.69:j.id==='street'?-.57:k==='Lexi'?-2.96:.158
 node.position.set(x,0,z);node.scaling.setAll(talk?1.22:k==='Lexi'?1.02:1.149)
 node.rotationQuaternion=null;node.rotation.y=x<0?.232:-.228;disk(x,z,1.57,.96)
 if(shade)for(let child of node.getChildMeshes())shade.addShadowCaster(child,false)
 }
 if(ex==='friends')actors[0].r.setEnabled(false)
 resize()
}
function guides(){
 B.SceneLoader.ImportMeshAsync('','./','guides.glb',s).then(r=>{
 for(let k of ['Lexi','Relex']){let a=r.transformNodes.find(x=>x.name===k);a.setEnabled(false);hostNodes[k]=a}
 dynamic=r.meshes.filter(x=>x.name.endsWith('Head')||x.name.endsWith('Tail')||x.name.includes('Arm'));for(let a of dynamic)a.rotationQuaternion=null
 ready=true;if(j)rebuild(j)
 }).catch(e=>console.warn('GLB',e.message))
}
function maidPose50(key,progress,carry){
 const p=Math.max(0,Math.min(1,Number.isFinite(progress)?progress:0)), e=Math.sin(Math.PI*p),w=Math.sin(Math.PI*4*p)*e;
 const neutral={leftX:0,rightX:0,leftZ:0,rightZ:0,lean:0,dip:0,prop:null};
 if(carry&&!key)return {...neutral,leftX:-.91,rightX:-.91,leftZ:.28,rightZ:-.28,prop:carry};
 const base={...neutral};
 if(key?.startsWith('load:'))return {...base,leftX:-.25*e,rightX:-.42-.82*e,rightZ:-.24*e,lean:.18*e,dip:.03*e,prop:'linen'};
 switch(key){
  case 'bed':return {...base,leftX:-.92-.43*e+.18*w,rightX:-.92-.43*e-.18*w,leftZ:.24,rightZ:-.24,lean:.31*e,dip:.06*e,prop:'linen'};
  case 'deposit':return {...base,leftX:-.91+.48*p,rightX:-.91+.48*p,leftZ:.20,rightZ:-.20,lean:.22*e,dip:.03*e,prop:p<.7?'dirty':null};
  case 'strip':return {...base,leftX:-.48-.80*e,rightX:-.48-.80*e,leftZ:.20,rightZ:-.20,lean:.36*e,dip:.07*e,prop:'dirty'};
  case 'towels':return {...base,leftX:-.86-.48*e,rightX:-.86-.48*e,leftZ:.22,rightZ:-.22,lean:.17*e,prop:'towels'};
  case 'floor':return {...base,leftX:-.62+.23*w,rightX:-.37-.27*w,leftZ:.29,rightZ:-.17,lean:.22+.1*e,dip:.03*e,prop:'mop'};
  case 'bathroom':return {...base,leftX:-.22*e,rightX:-.60-.52*e+.33*w,rightZ:-.12+.32*w,lean:.25*e,dip:.05*e,prop:'sponge'};
  case 'surfaces':return {...base,leftX:-.13*e,rightX:-.68-.45*e+.26*w,rightZ:-.16+.42*w,lean:.18*e,prop:'cloth'};
  case 'trash':return {...base,leftX:-.30*e,rightX:-.20-.69*e,lean:.47*e,dip:.11*e,prop:'bag'};
  case 'supplies':return {...base,leftX:-.44*e,rightX:-.55-.55*e,rightZ:-.12,lean:.12*e,prop:'bottle'};
  case 'inspect':case 'check':case 'report':case 'protect':return {...base,leftX:-.58,rightX:-.68-.15*w,leftZ:.18,rightZ:-.24,lean:.05*e,prop:'board'};
  default:return base;
 }
}
function zoneRoute540(t,n,staff,role,served,slot,npc,zone){
 const tablePos=k=>({x:[100,240,380,155,325,100,240,380][(k-1)%8],y:k<=3?385:k<=5?422:460});
 if(zone?.timed&&staff&&role==='waiter'&&zone.waiterTable){const a=tablePos(zone.waiterTable),u=(1-Math.cos(t*1.1))/2;return {x:104+(a.x-104)*u,y:384+(a.y-384)*u,state:'Стол '+zone.waiterTable};}
 if(zone?.timed&&npc?.seated&&npc.table){const a=tablePos(npc.table);return {...a,state:npc.mealStatus||'За столом'};}
 const phase=((t+(n%13)*1.3)%32+32)%32;
 if(staff){
  const x=slot%2?340:104;
  return {x:x+Math.sin(phase*Math.PI/16)*18,y:384+Math.sin(phase*Math.PI/8)*8,state:role==='cook'?'Приготовление заказов':role==='waiter'?'Обслуживание столов':role==='poolstaff'?'Контроль бассейна':'Подготовка процедур'};
 }
 if(!served)return {x:75+(slot%5)*38,y:445+(slot%2)*30,state:'Ожидание услуги'};
 const x=[100,240,380,155,325][slot%5],y=slot<3?385:422;
 if(phase<6){const u=phase/6;return {x:75+(x-75)*u,y:470+(y-470)*u,state:'К месту обслуживания'};}
 if(phase<26)return {x,y,state:role==='diner'?'За столом':role==='swimmer'?'Отдых у бассейна':'SPA · процедура'};
 const u=(phase-26)/6;return {x:x+(380-x)*u,y:y+(472-y)*u,state:'Завершение визита'};
}
function frame(t,p,goal,action=null){
 if(!j)return []
 let contacts=[],a=actors[0]
 if(!a)return contacts
 if(j.zoom&&ex!=='friends'){
 let pan=X(p.x)*.765
 cam.position.x=pan+1.06;cam.setTarget(V(pan,indoor?.95:1.59,0))
 }
 const dt=lastFrameTime===null?1/30:Math.max(0,Math.min(.15,t-lastFrameTime));lastFrameTime=t;lastPlayer=[p.x,p.y];
 move(a,X(p.x),Z(p.y),dt)
 if(ex==='maid'){
  updateMaidVisual51(action,goal?.carry);
  const pose=maidPose50(action?.key,action?.progress,goal?.carry);
  for(const [name,node] of Object.entries(a.props))node.setEnabled(name===pose.prop);
  if(action){
   const anchors={entry:[-4.4,1.65],bed:[-1.95,-1.6],bath:[5.1,-.58],cart:[1.65,1.52],floor:[0,2.7]};
   const target=anchors[action.zone]||[0,2.7];
   a.heading=turnToward(a.heading,Math.atan2(target[0]-X(p.x),target[1]-Z(p.y)),dt||1/30);
   a.r.rotation.y=a.heading;
  }
  if(action||goal?.carry){
   a.pivot.rotation.x=pose.lean;a.r.position.y-=pose.dip;
   a.arms[0].rotation.x=pose.leftX;a.arms[0].rotation.z=pose.leftZ;
   a.arms[1].rotation.x=pose.rightX;a.arms[1].rotation.z=pose.rightZ;
   if(pose.prop==='mop'){const n=a.props.mop;n.rotation.x=-pose.rightX-pose.lean;n.rotation.z=-pose.rightZ;n.position.y=-.42;}
  }
 }
 if(goalRing){
  const show=!!goal&&Number.isFinite(goal.x)&&Number.isFinite(goal.y)&&ex!=='friends';
  goalRing.setEnabled(show);
  if(show){goalRing.position.set(X(goal.x),.035,Z(goal.y));goalRing.scaling.setAll(1+.12*sin(t*5))}
 }
 if(car)car.position.set(-3.74-Math.max(0,1-(performance.now()-j.arrived)/1460)*10,0,2.48);
 for(let i=0;i<traffic.length;i++){const pos=trafficRoute(t,i,traffic.length);traffic[i].position.set(pos.x,0,pos.z)}
 for(let i=1;i<actors.length;i++){
  const npc=actors[i],queued=npc.role==='receptionguest'&&npc.partyRank>=0,route=j.serviceZone?zoneRoute540(t,npc.guestId??npc.slot??0,npc.staff,npc.role,npc.served,npc.slot??0,npc,j.serviceZone):queued?receptionRoute(t,npc.partyRank,npc.partyCount,j.load?.service):npc.role==='receptionist'&&actors.some(v=>v.role==='receptionguest')?{x:i===1?290:332,y:389,state:'Работа на стойке'}:routine(t+(npc.routeOffset??(i-1)*11.3),npc.role)||patrol(t,i,indoor,j.id);
  if(j.id==='room')continue;
  const lane=queued?(npc.kind==='child'?29:0):j.load&&!ex?(npc.kind==='parent'||npc.kind==='child'?(npc.laneY||0):((i-1)%3-1)*12):0;
  const side=queued||j.serviceZone?0:(npc.laneX||0);
  let x=route.x+side,y=Math.min(480,route.y+lane),paused=false;
  // Stop near the player or an active interaction destination.
  if(npc.previous){const px=npc.previous[0]*38+240,py=npc.previous[1]*31+410;
   if(Math.hypot(p.x-px,p.y-py)<38||(goal?.fn&&Math.hypot(goal.x-px,goal.y-py)<42)){x=px;y=py;paused=true}
   else{const dx=x-px,dy=y-py,d=Math.hypot(dx,dy),max=dt*54;
    if(d>max&&d>0){x=px+dx*max/d;y=py+dy*max/d}
   }
  }
  if(cityLoad||j.serviceZone||j.load&&!ex){
   const previous=npc.previous?{x:npc.previous[0]*38+240,y:npc.previous[1]*31+410}:null;
   const others=contacts.concat(actors.slice(i+1).filter(v=>v.previous).map(v=>({x:v.previous[0]*38+240,y:v.previous[1]*31+410})));
   const next=crowdStep({x,y},previous,others,dt,i);x=next.x;y=next.y;paused=paused||next.waiting;
  }
  const state=statusFor({...route,x:route.x+side,y:Math.min(480,route.y+lane)},x,y,paused);
  move(npc,X(x),Z(y),dt);npcStatus(npc,npc.kind==='child'?'С семьёй':npc.role==='security'&&!night&&j.load?.open===false?'Охрана закрытого отеля':state,Math.hypot(p.x-x,p.y-y)<110);contacts.push({x,y,staff:npc.staff,role:npc.role,state,guestId:npc.guestId})
 }
 for(let a of dynamic)if(a.name.endsWith('Head')){a.rotation.y=sin(t*.91)*.143;a.rotation.z=cos(t*1.26)*.052}else if(a.name.endsWith('Tail'))a.rotation.y=sin(t*3)*.59;else a.rotation.x=sin(t*1.67)*.082
 // Camera stays still for stable touchscreen targets
 let ok=rendered||s.isReady();s.render();rendered=ok;return contacts
}
function project(x,y,z){
 let p=B.Vector3.Project(V(x,y,z),B.Matrix.Identity(),s.getTransformMatrix(),new B.Viewport(0,0,canvas.clientWidth,canvas.clientHeight));return [p.x,p.y]
}
function ground(x,y){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h||!Number.isFinite(x)||!Number.isFinite(y))return lastPlayer||[240,428];
 let r=s.createPickingRay(x*en.getRenderWidth()/w,y*en.getRenderHeight()/h,B.Matrix.Identity(),cam)
 return groundPoint(r.origin,r.direction)||lastPlayer||[240,428]
}
guides()
return {get settled(){return rendered&&s.isReady()},frame,rebuild,resize,project,ground,get loaded(){return ready},get stats(){return [s.meshes.length,s.getTotalVertices(),en.getRenderWidth(),en.getRenderHeight()]}}
}
