'use strict';
// Relex-Meshy6Lite / Meshy AI, CC BY 4.0. Geometry stays byte-identical.
function paintGLB(bytes){
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),J=dv.getUint32(12,true),O=28+J,g=JSON.parse(String.fromCharCode(...bytes.slice(20,20+J))),bin=bytes.slice(O,O+g.buffers[0].byteLength),p=g.meshes[0].primitives[0],N=g.accessors[p.attributes.POSITION].count;
 if(N!==9162||g.accessors[p.indices].count!==55020)throw Error('Unexpected base mesh');
 const arr=(name,Type)=>{const a=g.accessors[p.attributes[name]],v=g.bufferViews[a.bufferView];return new Type(bin.buffer,v.byteOffset||0,a.count*(a.type==='VEC4'?4:3))};
 const P=arr("POSITION",Float32Array),normal=arr("NORMAL",Float32Array),C=arr("COLOR_0",Uint16Array),old=C.slice(),UV=new Float32Array(N*2);
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*clamp(t)),rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),lin=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
 const palette=Object.fromEntries(Object.entries({gold:"c28a49",cream:"edc48b",side:"a66d3a",dark:"332720",black:"241e20",muzzle:"4c352a",nose:"272328",ear:"bc8170",earDeep:"755049",brow:"392921",white:"e8ddc6",iris:"a96a28",irisEdge:"50301b",pupil:"17161a",mouth:"33191d",tongue:"ce777d",teeth:"e9dbc0",lip:"382526"}).map(([k,v])=>[k,rgb(v)]));
 const ell=(x,y,cx,cy,rx,ry)=>Math.hypot((x-cx)/rx,(y-cy)/ry);const counts={fur:0,ear:0,eye:0,nose:0,mouth:0};
 for(let i=0;i<N;i++){
  const [x,y,z]=P.subarray(i*3,i*3+3),ax=Math.abs(x),[nx,ny,nz]=normal.subarray(i*3,i*3+3);
  const front=sm(.01,.13,z),rear=1-sm(-.08,.035,z),muzzle=sm(.19,.30,z)*(1-sm(.125,.18,ax))*(1-sm(.115,.155,y))*sm(-.082,-.055,y);
  const crown=sm(.16,.29,y)*(1-sm(.04,.115,ax));let c=mix(palette.gold,palette.side,sm(.10,.22,ax)*.65);c=mix(c,palette.cream,(1-sm(-.035,.10,y))*.62+sm(.10,.19,ax)*.22);c=mix(c,palette.dark,clamp(rear*.91+crown*.96));
  c=mix(c,palette.muzzle,muzzle*.96);
  // Shepherd ear leather, with dark outer edge. The ear bowls face +Z.
  const ear=sm(.235,.285,y)*sm(.07,.105,ax),cy=.327,ex=.135+(y-cy)*.39,er=ell(ax,y,ex,cy,.050,.096);
  if(ear>.05){c=mix(c,palette.dark,ear*.94);const inner=(1-sm(.70,1.05,er))*sm(.005,.042,z)*ear;c=mix(c,mix(palette.earDeep,palette.ear,sm(.12,.85,er)),inner);counts.ear++;}
  // Brow and eye socket are distinct surfaces. Avoid painting the projecting muzzle.
  const brow=ell(ax,y,.065,.222-.28*(ax-.065),.059,.019),br=(1-sm(.72,1.18,brow))*front*(1-sm(.20,.25,z));
  c=mix(c,palette.brow,br);
  const exy=ell(ax,y,.062,.149,.036,.030),eyeMask=(1-sm(.79,1.13,exy))*sm(.095,.145,z)*(1-sm(.181,.200,z));
  if(eyeMask>.02){const ir=ell(ax,y,.060,.151,.023,.024);let e=mix(palette.white,palette.irisEdge,1-sm(.91,1.02,ir));e=mix(e,palette.iris,(1-sm(.65,.92,ir)));e=mix(e,palette.pupil,1-sm(.47,.60,ir));const sparkle=1-sm(.65,1.1,ell(ax,y,.052,.161,.006,.007));e=mix(e,[.98,.96,.91],sparkle);c=mix(c,e,eyeMask);counts.eye++;}
  const nose=sm(.345,.385,z)*(1-sm(.048,.066,ax))*(1-sm(.036,.054,Math.abs(y-.077)));
  if(nose>.05){c=mix(c,palette.nose,nose);counts.nose++;}
  // The sculpted teeth and tongue already exist; tint their geometric zones.
  const mouth=sm(.17,.24,z)*sm(-.070,-.051,y)*(1-sm(.013,.029,y))*(1-sm(.070,.110,ax));
  if(mouth>.04){let m=palette.mouth;
   const upper=sm(-.003,.009,y)*(1-sm(.025,.038,y))*sm(.235,.290,z);
   const lower=(1-sm(.007,.017,Math.abs(y+.041)))*sm(.28,.306,z)*sm(.042,.065,ax);
   const tongue=(1-sm(.013,.024,Math.abs(y+.040)))*(1-sm(.038,.065,ax))*sm(.275,.312,z);
   m=mix(m,palette.teeth,Math.max(upper,lower));m=mix(m,palette.tongue,tongue);c=mix(c,m,mouth);counts.mouth++;}
  const lip=(1-sm(.012,.026,Math.abs(y+.003)))*sm(.24,.31,z)*sm(.07,.096,ax)*(1-sm(.11,.15,ax));c=mix(c,palette.lip,lip);
  const fine=.975+.025*Math.sin(x*271+y*319+z*193)*Math.sin(z*341-y*113);
  const ao=clamp(old[4*i]/65535/.61,.29,1);const shade=.68+.32*ao;
  for(let k=0;k<3;k++)C[i*4+k]=Math.round(clamp(lin(c[k]*fine)*shade)*65535);
  C[i*4+3]=65535;UV[i*2]=clamp((x+.24)/.48);UV[i*2+1]=clamp((.44-y)/.58);counts.fur++;
 }
 // A seamless neutral micro-detail map; vertex colors carry the anatomical pigment.
 const w=256,h=256,raw=new Uint8Array(h*(w*3+1));for(let y=0;y<h;y++)for(let x=0;x<w;x++){let q=.98+.012*Math.sin(2*Math.PI*(x*47+y*9)/256)+.008*Math.sin(2*Math.PI*(x*91-y*13)/256);let v=Math.round(clamp(q)*255),i=y*(w*3+1)+1+x*3;raw[i]=raw[i+1]=raw[i+2]=v;}
 const be=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255],cat=a=>{let r=new Uint8Array(a.reduce((n,x)=>n+x.length,0)),p=0;for(const x of a){r.set(x,p);p+=x.length}return r},crc=a=>{let c=-1;for(const b of a){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^-1)>>>0},chunk=(s,d)=>{let b=cat([Uint8Array.from([...s].map(x=>x.charCodeAt(0))),d]);return cat([Uint8Array.from(be(d.length)),b,Uint8Array.from(be(crc(b)))])};let a1=1,a2=0;for(const v of raw){a1=(a1+v)%65521;a2=(a2+a1)%65521}const blocks=[Uint8Array.from([0x78,1])];for(let i=0;i<raw.length;i+=65535){const n=Math.min(65535,raw.length-i);blocks.push(Uint8Array.from([i+n===raw.length?1:0,n&255,n>>8,~n&255,(~n>>8)&255]),raw.subarray(i,i+n))}blocks.push(Uint8Array.from(be((a2<<16)|a1)));const png=cat([Uint8Array.from([137,80,78,71,13,10,26,10]),chunk("IHDR",Uint8Array.from([...be(w),...be(h),8,2,0,0,0])),chunk("IDAT",cat(blocks)),chunk("IEND",new Uint8Array(0))]);
 const uvb=new Uint8Array(UV.buffer),align=n=>(n+3)&~3,uvOff=align(bin.length),texOff=align(uvOff+uvb.length),size=align(texOff+png.length),B=new Uint8Array(size);B.set(bin);B.set(uvb,uvOff);B.set(png,texOff);
 const v=g.bufferViews.length;g.bufferViews.push({buffer:0,byteOffset:uvOff,byteLength:uvb.length,target:34962},{buffer:0,byteOffset:texOff,byteLength:png.length});p.attributes.TEXCOORD_0=g.accessors.length;g.accessors.push({bufferView:v,componentType:5126,count:N,type:"VEC2"});g.images=[{bufferView:v+1,mimeType:"image/png",name:"Fur microdetail"}];g.samplers=[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}];g.textures=[{source:0,sampler:0}];g.materials[0].name="Relex shepherd painted";g.materials[0].pbrMetallicRoughness={baseColorFactor:[1,1,1,1],baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:.72};g.buffers[0].byteLength=size;g.asset.generator="RELEXIA WORLD / paint-head";g.asset.copyright="Relex-Meshy6Lite / Meshy AI, CC BY 4.0, adapted for RELEXIA WORLD";
 const j=JSON.stringify(g),jLen=align(j.length),out=new Uint8Array(28+jLen+B.length),d=new DataView(out.buffer);d.setUint32(0,0x46546c67,true);d.setUint32(4,2,true);d.setUint32(8,out.length,true);d.setUint32(12,jLen,true);d.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+jLen);for(let i=0;i<j.length;i++)out[20+i]=j.charCodeAt(i);d.setUint32(20+jLen,B.length,true);d.setUint32(24+jLen,0x004e4942,true);out.set(B,28+jLen);
 return {bytes:out,counts};
}
module.exports={paintGLB};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');const base=__dirname;const {bytes,counts}=paintGLB(new Uint8Array(fs.readFileSync(path.join(base,'mesh-head.glb'))));fs.writeFileSync(path.join(base,'mesh-head-painted.glb'),bytes);console.log(counts);}
