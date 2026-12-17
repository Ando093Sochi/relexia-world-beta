'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {paintGLB}=require('./paint-head.cjs'),{upgradeRelex}=require('./expressive-head.cjs');
const read=n=>new Uint8Array(fs.readFileSync(path.join(__dirname,n)));
const raw=read('mesh-head.glb'),final=read('mesh-head-expressive.glb');
const parse=b=>{const d=new DataView(b.buffer,b.byteOffset,b.byteLength),n=d.getUint32(12,true);assert.equal(d.getUint32(0,true),0x46546c67);assert.equal(d.getUint32(8,true),b.length);return {g:JSON.parse(String.fromCharCode(...b.slice(20,20+n))),bin:b.slice(28+n)}};
const a=parse(raw),b=parse(final),ap=a.g.meshes[0].primitives[0],bp=b.g.meshes[0].primitives[0];
function data(x,i){const v=x.g.bufferViews[x.g.accessors[i].bufferView];return x.bin.slice(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)}
for(const k of ['POSITION','NORMAL'])assert.deepEqual(data(a,ap.attributes[k]),data(b,bp.attributes[k]),k);
assert.deepEqual(data(a,ap.indices),data(b,bp.indices),'geometry indices');
assert.equal(b.g.images.length,3);assert.equal(b.g.materials[0].pbrMetallicRoughness.metallicRoughnessTexture.index,1);assert.equal(b.g.materials[0].normalTexture.index,2);
assert(b.g.asset.copyright.includes('CC BY 4.0'));
for(const im of b.g.images){const v=b.g.bufferViews[im.bufferView];assert(v.byteOffset+v.byteLength<=b.bin.length);assert.deepEqual(Array.from(b.bin.slice(v.byteOffset,v.byteOffset+8)),[137,80,78,71,13,10,26,10]);}
assert.deepEqual(upgradeRelex(paintGLB(raw).bytes).bytes,final);
const source=fs.readFileSync(path.join(__dirname,'../next.js'),'utf8'),start=source.indexOf('function buildRelexHeadMotion('),end=source.indexOf('async function prepareHeadTest(',start);
assert(start>=0&&end>start,'motion functions installed');
const {buildRelexHeadMotion,makeRelexHeadMotion}=Function(source.slice(start,end)+';return {buildRelexHeadMotion,makeRelexHeadMotion}')();
const P=new Float32Array(data(b,bp.attributes.POSITION).buffer),N=new Float32Array(data(b,bp.attributes.NORMAL).buffer),motion=buildRelexHeadMotion(P,N);
const copy=(voice,blink,round,on=true)=>{const q=motion.frame(voice,blink,round,on);return {positions:q.positions.slice(),normals:q.normals.slice()}};
const idle=copy(0,0,0),speech=copy(1,0,0),closedEye=copy(0,1,0),rounded=copy(1,0,1);
assert(motion.stats.jawVertices>100&&motion.stats.eyeVertices>100,'nonempty landmarks');
let jaw=0,eye=0,neck=0;
for(let i=0;i<P.length;i+=3){
 const y=P[i+1],z=P[i+2];
 if(y<-.025&&z>.25&&Math.abs(P[i])<.095){jaw=Math.max(jaw,idle.positions[i+1]-speech.positions[i+1])}
 if(Math.abs(y-.149)<.035&&Math.abs(Math.abs(P[i])-.062)<.04&&z>.12&&z<.19)eye=Math.max(eye,Math.abs(idle.positions[i+1]-closedEye.positions[i+1]));
 if(z<.13||y>.29){assert.equal(idle.positions[i],P[i]);assert.equal(idle.positions[i+1],P[i+1]);assert.equal(idle.positions[i+2],P[i+2]);neck++;}
}
assert(jaw>.017,'jaw opens visibly');assert(eye>.004,'eye moves visibly');assert(neck>1000);
assert(rounded.positions.some((n,i)=>Math.abs(n-speech.positions[i])>.001),'round vowel');
for(const [v,blink,r] of [[.25,.4,.3],[.75,.8,.2],[1,1,1],[0,0,0],[-10,9,NaN]]){
 const q=copy(v,blink,r);assert(q.positions.every(Number.isFinite));assert(q.normals.every(Number.isFinite));
 for(let i=0;i<q.normals.length;i+=3)assert(Math.abs(Math.hypot(q.normals[i],q.normals[i+1],q.normals[i+2])-1)<.01,'unit normal');
}
assert.deepEqual(copy(0,0,0).positions,idle.positions,'no cumulative displacement');
assert.deepEqual(copy(0,0,0,false).positions,P);assert.deepEqual(copy(0,0,0,false).normals,N);
const mesh={p:P.slice(),n:N.slice(),writes:0,getVerticesData(k){return k==='position'?this.p:this.n},setVerticesData(k,v,up){assert(up);this[k==='position'?'p':'n']=v.slice()},updateVerticesData(k,v){this.writes++;this[k==='position'?'p':'n']=v.slice()}};
const controller=makeRelexHeadMotion(mesh);controller.setActive(true);controller.pose(1,0,0,true);assert.deepEqual(mesh.p,speech.positions);
let w=mesh.writes;controller.pose(1,0,0,true);assert.equal(mesh.writes,w,'skip repeated frame');
controller.setActive(false);assert.deepEqual(mesh.p,P,'restore neutral');w=mesh.writes;controller.pose(1,1,1,true);assert.equal(mesh.writes,w,'disabled head never animates');
controller.setActive(true);assert.deepEqual(mesh.p,idle.positions,'repeat dialogue');
assert(source.includes('r.meshyMotion?.pose(voice,blink,round,active)'));
assert(source.includes('rig.meshyMotion?.setActive(enabled)'));
console.log('Meshy expression geometry, 3 maps, jaw, blink, vowel, bounded normals, restore and re-entry OK',motion.stats,jaw,eye);
