const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(process.argv[2]||'dist-graphics')
const B=require(path.join(dir,'babylon.js')),engine=new B.NullEngine(),sc=new B.Scene(engine)
const read=n=>fs.readFileSync(path.join(dir,n),'utf8')
new Function('module','exports','require',read('loaders.js'))({},{},name=>B)
const s=read('next.js'),ctx={sc,B,window:{},fetch:async file=>{
 const b=fs.readFileSync(path.join(dir,file))
 return {arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
}}
vm.runInNewContext(read('software.js')+s.slice(s.indexOf('const visitorIds='),s.indexOf('function crowdIds(')),ctx)
async function test(){
 for(const n of ['casual3_female','casual2_male','old_classy_male','suit_female','suit_male','worker_male','chef_female']){
  const model=await ctx.loadPerson(n)
  assert.equal(model,await ctx.loadPerson(n))
  const body=model.root.getChildMeshes().find(m=>m.skeleton)
  assert(body&&body.skeleton.bones.length>=15,n)
  model.root.setEnabled(true)
  for(const name of ['Idle','Walk','PickUp']){
   const frames=[]
   for(const time of [.05,.51]){
    ctx.runClip(model,name,time)
    assert.equal(model.active.name,name)
    ctx.window.RitsaSkinFrame(sc)
    body.skeleton.prepare();body.applySkeleton(body.skeleton)
    const p=Array.from(body.getVerticesData('position'))
    assert(p.every(v=>Number.isFinite(v)&&Math.abs(v)<6))
    frames.push(p)
   }
   assert(frames[0].some((v,i)=>Math.abs(v-frames[1][i])>.002),n+': '+name)
  }
 }
 console.log('7 Quaternius GLB files, skinning, 21 clips, cached loads OK')
}
test().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1}).finally(()=>engine.dispose())
