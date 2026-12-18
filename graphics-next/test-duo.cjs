// Run from the repository root with: node graphics-next/test-duo.cjs dist-graphics
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const dir=path.resolve(process.argv[2]||'dist-graphics')
const read=name=>fs.readFileSync(path.join(dir,name))
const B=require(path.join(dir,'babylon.js'))
new Function('module','exports','require',read('loaders.js').toString())({},{},name=>{assert.equal(name,'babylonjs');return B})
const source=read('next.js').toString()
const cut=(a,b)=>{let i=source.indexOf(a),j=source.indexOf(b,i);assert(i>=0&&j>i);return source.slice(i,j)}
const engine=new B.NullEngine(),sc=new B.Scene(engine),guides={}
const ctx={cpu:false,window:{},B,guides,sin:Math.sin,cos:Math.cos,hypot:Math.hypot,keys:new Set(),dx:0,dz:0,seconds:0,elapsed:0,talking:null}
vm.runInNewContext(read('software.js').toString(),ctx)
vm.runInNewContext(cut('function rig(root',' avatar=rig(')+cut('function pose(','function inside('),ctx)
async function check(name){
 const file=name.toLowerCase()+'.glb'
 assert(read('sw.js').includes(file))
 const imp=await B.SceneLoader.ImportMeshAsync('','',new Uint8Array(read(file)),sc,undefined,'.glb')
 const g=guides[name]=ctx.rig(imp.meshes[0],imp.transformNodes,false)
 const sk=imp.skeletons[0],body=imp.meshes[1]
 assert.equal(sk.bones.length,26)
 assert.equal(g.morph.numTargets,6)
 assert(body.getTotalVertices()<15000)
 assert(body.getTotalIndices()/3<23000)
 const uv=body.getVerticesData('uv')
 assert.equal(uv.length,2*body.getTotalVertices())
 assert(uv.every(v=>Number.isFinite(v)&&v>=0&&v<=1),'UV coordinates')
 const bytes=read(file),length=bytes.readUInt32LE(12)
 const meta=JSON.parse(bytes.subarray(20,20+length).toString())
 const tex=meta.bufferViews[meta.images[0].bufferView],offset=28+length+tex.byteOffset
 assert.equal(meta.materials[0].pbrMetallicRoughness.baseColorTexture.index,0)
 assert(bytes.subarray(offset,offset+tex.byteLength).equals(read('tailors.jpg')))
 const mat=meta.materials[0]
 assert.equal(mat.extras?.surfaceRevision,'guide-tailoring-1','Guides must use the final tailoring pass')
 assert(mat.extras.remappedVertices>2200&&mat.extras.sculptedVertices>140)
 assert.equal(meta.images.length,3,'Base atlas, normal and roughness maps')
 assert.equal(meta.images[meta.textures[mat.normalTexture.index].source].mimeType,'image/png')
 assert.equal(meta.images[meta.textures[mat.pbrMetallicRoughness.metallicRoughnessTexture.index].source].mimeType,'image/png')
 const va=meta.accessors[meta.meshes[0].primitives[0].attributes.TEXCOORD_0],vv=meta.bufferViews[va.bufferView]
 let remapped=0,flat=0
 for(let k=0;k<va.count;k++){
  const u=bytes.readFloatLE(28+length+vv.byteOffset+8*k),v=bytes.readFloatLE(28+length+vv.byteOffset+8*k+4)
  if(u<128/1536)remapped++
  if(Math.abs(u-395/1536)<1e-5&&Math.abs(v-234/1024)<1e-5)flat++
 }
 assert(remapped>2200&&flat===0,'No single-pixel UVs remain on clothes/paws')
 console.log(name,remapped,'textured vertices;',mat.extras.sculptedVertices,'sculpted vertices')
 const weights=body.getVerticesData('matricesWeights')
 for(let i=0;i<weights.length;i+=4)assert(Math.abs(weights[i]+weights[i+1]-1)<.001)
 // Exercise each shape independently and detect drift when an expression is cleared.
 const neutral=body.setPositionsForCPUSkinning().slice()
 for(let n=0;n<6;n++){
  const shape=g.morph.getTarget(n)
  shape.influence=1
  ctx.window.RitsaExpressions(body)
  assert(body.setPositionsForCPUSkinning().some((v,i)=>Math.abs(v-neutral[i])>.001),shape.name)
  shape.influence=0
  ctx.window.RitsaExpressions(body)
  assert.deepEqual(body.setPositionsForCPUSkinning(),neutral)
 }
 console.log(name,'6 expressions, neutral reset OK')
 const samples={}
 for(const mode of ['idle','walk','run','talk','wave','desk','blink']){
  ctx.seconds=mode==='blink'?(name==='Lexi'?.76:2.95):.37
  ctx.elapsed=.124
  ctx.talking=mode==='talk'?{r:g}:null
  ctx.keys=mode==='run'?new Set(['ShiftLeft']):new Set()
  ctx.pose(g,.97,+(['walk','run'].includes(mode)),+(mode==='wave'),+(mode==='desk'))
  if(mode==='talk')assert(g.morph.getTarget(2).influence>.1)
  ctx.window.RitsaSkinFrame(sc)
  ctx.window.RitsaExpressions(body);sk.prepare();body.applySkeleton(sk)
  const p=body.getVerticesData('position')
  assert(p.every(v=>Number.isFinite(v)&&Math.abs(v)<2.25),name+' '+mode)
  samples[mode]=Float32Array.from(p)
 }
 for(const [a,b] of [['walk','run'],['idle','talk'],['idle','desk'],['idle','blink'],['idle','wave']]){
  assert(samples[a].some((v,i)=>Math.abs(samples[b][i]-v)>.001),a+' / '+b)
 }
 assert(g.joints.Eye1.n.scaling.y<.1)
 console.log(name,body.getTotalVertices(),'vertices, 26 joints, 7 skinning poses OK')
}
check('Lexi').then(()=>check('Relex')).finally(()=>engine.dispose()).catch(e=>{console.error(e.message,e.stack.slice(0,480));process.exitCode=1})
