// Test actual geometry and live surface updates with the bundled Babylon engine.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const B=require(path.resolve(process.argv[2]||'dist-ci','babylon.js')),engine=new B.NullEngine(),sc=new B.Scene(engine)
const source=fs.readFileSync(path.join(__dirname,'bay.js'),'utf8'),i=source.indexOf('function bayWave('),j=source.indexOf('function bayInside(',i)
assert(i>=0&&j>i,'Native shore geometry must exist')
const world=[],bayMotion=new B.TransformNode('marina',sc),ctx={B,sc,world,bayMotion,sin:Math.sin,cos:Math.cos,seconds:0,vec:(...a)=>new B.Vector3(...a),put:(o,X,Y,Z,m)=>{o.position.set(X,Y,Z);world.push(o);return o}}
vm.runInNewContext(source.slice(i,j),ctx)
for(let z=-30;z<=30;z++)for(let x=-15;x<-3;x++){
 const y=ctx.bayWave(x,z,2)
 assert(Number.isFinite(y)&&Math.abs(y)<=.076)
}
assert(ctx.beachHeight(-12)<ctx.beachHeight(-9.3)&&ctx.beachHeight(-9.3)<ctx.beachHeight(-3.23))
ctx.bayBeachGeometry('sand');assert.equal(world.length,1);assert(world[0].getTotalVertices()>300)
ctx.bayWaterGeometry('sea')
const meshes=bayMotion.getChildMeshes()
assert.equal(meshes.length,4)
assert.equal(world.length,1,'Dynamic meshes must not enter static batch')
const snapshots=meshes.map(m=>Array.from(m.getVerticesData('position')))
ctx.updateBaySurface(.55)
for(let i=0;i<meshes.length;i++){
 const p=meshes[i].getVerticesData('position'),n=meshes[i].getVerticesData('normal')
 assert(p.every(Number.isFinite)&&n.every(Number.isFinite))
 assert(p.some((v,j)=>Math.abs(v-snapshots[i][j])>.0001),'Every wave mesh must actually move')
}
assert(meshes.reduce((n,m)=>n+m.getTotalVertices(),0)<7000,'Mobile geometry budget')
bayMotion.dispose();assert(meshes.every(m=>m.isDisposed()),'Zone lifecycle releases wave meshes')
console.log('PASS: live sea and three moving foam bands, sloping shore, finite normals, mobile geometry budget and cleanup')
engine.dispose()
