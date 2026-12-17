'use strict';
// Relex-Meshy6Lite / Meshy AI CC BY 4.0. All original geometry is preserved.
const {paintGLB}=require('./paint-head.cjs');
function upgradeRelex(base){
 // Same topology, positions, normals and indices; different pigment and PBR maps.
 const d=new DataView(base.buffer,base.byteOffset,base.byteLength),L=d.getUint32(12,true),O=28+L,g=JSON.parse(String.fromCharCode(...base.slice(20,20+L))),p=g.meshes[0].primitives[0],N=g.accessors[p.attributes.POSITION].count;
 if(N!==9162||g.accessors[p.indices].count!==55020)throw Error('Unexpected mesh revision');
 const bin=base.slice(O,O+g.buffers[0].byteLength),arr=(name,Type,k)=>{const a=g.accessors[p.attributes[name]],v=g.bufferViews[a.bufferView];return new Type(bin.buffer,v.byteOffset||0,a.count*k)};
 const P=arr("POSITION",Float32Array,3),C=arr("COLOR_0",Uint16Array,4),UV=arr("TEXCOORD_0",Float32Array,2);
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=(a,b,v)=>{let t=clamp((v-a)/(b-a));return t*t*(3-2*t)},lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,srgb=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;
 const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*clamp(t)),ell=(x,y,cx,cy,rx,ry)=>Math.hypot((x-cx)/rx,(y-cy)/ry);
 const warm=rgb('d79a57'),dark=rgb('322823'),mask=rgb('3e3029'),cream=rgb('edbc78'),brow=rgb('2c2420'),ear=rgb('c18167'),iris=rgb('b47837'),pupil=rgb('161318'),white=rgb('e9dfcc'),edge=rgb('55301c'),nose=rgb('28252a'),lip=rgb('382826'),teeth=rgb('e9decc');
 let eyeN=0,noseN=0,furN=0;
 for(let i=0;i<N;i++){
  const [x,y,z]=P.subarray(i*3,i*3+3),ax=Math.abs(x),front=sm(.015,.115,z);
  let c=Array.from(C.subarray(i*4,i*4+3),v=>srgb(v/65535));
  const eye=ell(ax,y,.062,.149,.036,.030),eyeMask=(1-sm(.8,1.10,eye))*sm(.095,.145,z)*(1-sm(.180,.202,z));
  const earMask=sm(.245,.29,y)*sm(.075,.105,ax);
  const noseMask=sm(.345,.385,z)*(1-sm(.051,.069,ax))*(1-sm(.036,.054,Math.abs(y-.077)));
  const mouthMask=sm(.17,.24,z)*sm(-.075,-.051,y)*(1-sm(.013,.029,y))*(1-sm(.070,.110,ax));
  const muzzle=sm(.18,.275,z)*(1-sm(.13,.185,ax))*(1-sm(.105,.155,y))*sm(-.10,-.075,y);
  const protectedZone=clamp(Math.max(eyeMask,earMask,noseMask,mouthMask,muzzle));
  const cheek=sm(.07,.15,ax)*(1-sm(.10,.22,y))*front*(1-protectedZone);
  c=mix(c,warm,.40*cheek);c=mix(c,cream,.28*(1-sm(-.04,.10,y))*cheek);
  // A shepherd's warm blaze is surrounded by dark brow patches, not a flat cap.
  const blaze=(1-sm(.018,.048,ax))*sm(.17,.22,y)*(1-sm(.255,.292,y))*front;
  c=mix(c,warm,.82*blaze);
  const temple=sm(.075,.12,ax)*(1-sm(.175,.22,ax))*sm(.15,.21,y)*(1-sm(.245,.28,y))*front;
  c=mix(c,dark,.72*temple*(1-eyeMask));
  const br=(1-sm(.68,1.12,ell(ax,y,.065,.222-.28*(ax-.065),.059,.019)))*front*(1-sm(.20,.25,z));
  c=mix(c,brow,.82*br);
  c=mix(c,mask,.70*muzzle*(1-mouthMask)*(1-eyeMask));
  // Preserve the eye geometry; add a dark limbal ring and an amber radial iris.
  if(eyeMask>.015){
   const dx=(ax-.060)/.024,dy=(y-.151)/.024,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
   const spokes=.5+.5*Math.sin(23*a+7*r+1.6*Math.sin(7*a));
   let e=mix(white,edge,1-sm(.89,1.01,r));e=mix(e,mix(iris,warm,.23*spokes),(1-sm(.69,.91,r)));
   e=mix(e,pupil,1-sm(.49,.62,r));e=mix(e,[.99,.98,.95],1-sm(.65,1.16,ell(ax,y,.052,.161,.005,.006)));
   c=mix(c,e,eyeMask);eyeN++;
  }
  if(noseMask>.03){c=mix(c,nose,noseMask*.88);noseN++;}
  // Dark lip and ivory tips without adding or moving teeth.
  const lipBand=(1-sm(.012,.025,Math.abs(y+.004)))*sm(.20,.29,z)*sm(.065,.092,ax)*(1-sm(.115,.155,ax));
  c=mix(c,lip,lipBand*.82);
  const tooth=sm(.001,.010,y)*(1-sm(.025,.037,y))*sm(.25,.32,z)*(1-sm(.075,.105,ax));
  c=mix(c,teeth,.45*tooth*mouthMask);
  const earInner=(1-sm(.67,1,ell(ax,y,.135+(y-.327)*.39,.327,.047,.09)))*sm(.008,.045,z)*earMask;
  c=mix(c,ear,.19*earInner);
  const fiber=Math.sin(283*x+68*y+119*z+2*Math.sin(69*y+55*z))*Math.cos(151*x-203*z),grain=.985+.025*fiber*(1-protectedZone);
  for(let k=0;k<3;k++)C[i*4+k]=Math.round(clamp(lin(clamp(c[k]*grain)))*65535);
  // Front and rear halves share a continuous transition on the lateral fur.
  // Facial landmarks stay in the front half; the glossy maps do not repeat on the rear.
  const u=clamp((x+.24)/.48),v=clamp((.44-y)/.58),rear=1-sm(.015,.115,z);
  UV[i*2]=.012+.476*u+.5*rear;UV[i*2+1]=v;furN++;
 }
 const cat=a=>{const b=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let o=0;for(const x of a){b.set(x,o);o+=x.length}return b},be=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255],crc=a=>{let c=-1;for(const b of a){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^-1)>>>0};
 function png(w,h,channels,sample){
  const row=w*channels+1,raw=new Uint8Array(h*row);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let q=sample(x,y,w,h);for(let k=0;k<channels;k++)raw[y*row+1+x*channels+k]=q[k];}
  const chunk=(s,data)=>{const b=cat([Uint8Array.from([...s].map(x=>x.charCodeAt(0))),data]);return cat([Uint8Array.from(be(data.length)),b,Uint8Array.from(be(crc(b)))])};
  let a1=1,a2=0;for(const v of raw){a1=(a1+v)%65521;a2=(a2+a1)%65521}const blocks=[Uint8Array.from([0x78,1])];
  for(let i=0;i<raw.length;i+=65535){const n=Math.min(65535,raw.length-i);blocks.push(Uint8Array.from([i+n===raw.length?1:0,n&255,n>>8,~n&255,(~n>>8)&255]),raw.subarray(i,i+n))}
  blocks.push(Uint8Array.from(be((a2<<16)|a1)));
  return cat([Uint8Array.from([137,80,78,71,13,10,26,10]),chunk("IHDR",Uint8Array.from([...be(w),...be(h),8,channels===1?0:2,0,0,0])),chunk("IDAT",cat(blocks)),chunk("IEND",new Uint8Array(0))]);
 }
 const fract=x=>x-Math.floor(x),hash=(x,y)=>fract(Math.sin(x*12.9898+y*78.233)*43758.5453);
 function zone(u,v){const rear=u>.5,xx=((u-(rear?.512:.012))/.476)*.48-.24,y=.44-v*.58,ax=Math.abs(xx);let eye=rear?0:1-sm(.68,1.20,ell(ax,y,.062,.149,.034,.028)),nose=rear?0:(1-sm(.70,1.12,ell(xx,y,0,.077,.058,.043))),mouth=rear?0:(1-sm(.70,1.22,ell(xx,y,0,-.026,.08,.037)));return {eye,nose,mouth,fur:1-Math.max(eye,nose,mouth)}}
 function fibers(u,v){const k=u*2,flow=k+.016*Math.sin(19*v+9*k)+.009*Math.sin(43*v-11*k);return (.63*Math.sin(2*Math.PI*(flow*106+v*5))+.37*Math.sin(2*Math.PI*(flow*67-v*11)))*.5+.5}
 const byte=x=>Math.round(clamp(x)*255);
 const albedo=png(512,256,1,(x,y,w,h)=>{const u=(x+.5)/w,v=(y+.5)/h,z=zone(u,v),fiber=fibers(u,v),random=hash(x,y);return [byte(1-z.fur*(.035+.057*fiber+.018*random))]});
 const rough=png(256,128,1,(x,y,w,h)=>{const z=zone((x+.5)/w,(y+.5)/h);return [byte(.79-.59*z.eye-.41*z.nose-.24*z.mouth)]});
 const normal=png(256,128,3,(x,y,w,h)=>{const u=(x+.5)/w,v=(y+.5)/h,z=zone(u,v),dx=(fibers(u+1/w,v)-fibers(u-1/w,v))*.12*z.fur,dy=(fibers(u,v+1/h)-fibers(u,v-1/h))*.10*z.fur;return [byte(.5+dx),byte(.5+dy),byte(Math.sqrt(Math.max(0,1-4*(dx*dx+dy*dy)))*.5+.5)]});
 // Strip the first-pass neutral image; preserve its geometry and UV buffers.
 const oldImage=g.bufferViews[g.images[0].bufferView],align=n=>(n+3)&~3,offset=oldImage.byteOffset,parts=[albedo,rough,normal],positions=[];let end=offset;
 for(const a of parts){positions.push(end);end=align(end+a.length)}
 const B=new Uint8Array(end);B.set(bin.subarray(0,offset));for(let i=0;i<3;i++)B.set(parts[i],positions[i]);
 const first=g.images[0].bufferView;g.bufferViews=g.bufferViews.slice(0,first);for(let i=0;i<3;i++)g.bufferViews.push({buffer:0,byteOffset:positions[i],byteLength:parts[i].length});
 g.images=['Fur fibers','Roughness by anatomical region','Fur micro normal'].map((name,i)=>({name,mimeType:'image/png',bufferView:first+i}));g.textures=g.images.map((_,i)=>({source:i,sampler:0}));g.samplers=[{magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071}];
 const mat=g.materials[0];mat.name='Relex expressive shepherd';mat.pbrMetallicRoughness={baseColorFactor:[1,1,1,1],baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:1,metallicRoughnessTexture:{index:1}};mat.normalTexture={index:2,scale:.43};g.buffers[0].byteLength=B.length;g.asset.generator='RELEXIA WORLD / expressive-head v2';
 const json=JSON.stringify(g),n=align(json.length),out=new Uint8Array(28+n+B.length),v=new DataView(out.buffer);v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,out.length,true);v.setUint32(12,n,true);v.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+n);for(let i=0;i<json.length;i++)out[20+i]=json.charCodeAt(i);v.setUint32(20+n,B.length,true);v.setUint32(24+n,0x004e4942,true);out.set(B,28+n);return {bytes:out,counts:{eyeN,noseN,furN}};
}
module.exports={upgradeRelex};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');const read=n=>new Uint8Array(fs.readFileSync(path.join(__dirname,n)));const {bytes,counts}=upgradeRelex(paintGLB(read('mesh-head.glb')).bytes);fs.writeFileSync(path.join(__dirname,'mesh-head-expressive.glb'),bytes);console.log(counts);}
