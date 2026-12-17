// Exercise geometry with the bundled Babylon engine. Only raster materials, text and browser UI are stubbed.
const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(process.argv[2]||'dist-graphics')
const B=require(path.join(dir,'babylon.js')),engine=new B.NullEngine()
const source=fs.readFileSync(path.join(dir,'next.js'),'utf8'),read=p=>fs.readFileSync(path.join(dir,p),'utf8')
function range(a,b){const i=source.indexOf(a),j=source.indexOf(b,i);assert(i>=0&&j>i,a);return source.slice(i,j)}
const tmp={window:{}}
vm.runInNewContext(read('hotels.js'),tmp)
const core=read('index.html'),start=core.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(core.slice(start,core.indexOf('</script>',start))+';RW39',{window:{},structuredClone,console})
const sites=Object.entries(tmp.window.RW50Hotels).map(([id,h])=>({...h,id,name:id,reg:id==='ostrovsky'?'central':M.network269Region(id)}))
assert.equal(sites.length,19)
const rig={root:{setEnabled(b){assert.equal(b,false)}}}
new Function('module','exports','require',read('loaders.js'))({},{},name=>{assert.equal(name,'babylonjs');return B})
const sc=new B.Scene(engine)
const ctx={B,sc,clamp:(n,a,b)=>Math.max(a,Math.min(n,b)),blockers:[],fetch:async file=>{
 const b=fs.readFileSync(path.join(dir,file))
 return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
},zone:'street',console,assert,avatar:rig,guides:{Lexi:rig,Relex:rig},baseShadow:null,vec:(...v)=>new B.Vector3(...v),
 canvas:{setAttribute(){},clientWidth:390,clientHeight:844},seconds:1,quality:2,drag:null,cpu:()=>{},night:false,
 data:{sites,plan:{tone:1},site:null},gallery:null,lens:1,spin:.29,pitch:.17,comparePlan:false,skyBox:null,
 chooseBuilding(id){ctx.found=id}}
vm.runInNewContext(`
const {PI:P,sin,cos}=Math
function material(id){return mats[id]??=new B.StandardMaterial(String(id),sc)}
function paint(id){return id.startsWith('leaves')?{diffuseTexture:{}}:id}
function flowers(){return 'blooms'}
function scenicBackdrop(){return 'sky'}
function label(t,X,Y,Z,w,h){return plane(X,Y,Z,w,h,'label')}
function light(){}
function cancelRoute(){auto=null}
const hypot=Math.hypot

function lampWall(){}
function windowPanel(){}
function bevel(...args){box(...args.slice(0,6),args[7])}
`+range('const properties=', '// Panoramic route')+range('function block(','function plane(')+range('function inside(','function foot(')+range('function move(','function hints()')+range('function act()','doIt.onclick=act')+range('function advance(','function run()')+range('const ink=','function material(')+range('function put(o,','function label(')+range('function shadow(','function light(')+
 range('function mark(','function windowPanel(')+range('function hinge(','function unlock(')+range('function batch(','function build()')+
 range('function cycle(','function stopPreview(')+range('function viewModel()','let skyBox')+
 range('function buildPreview()','function ritsaEntry()'),ctx)
function verify(h,plan=false,site=null){
 ctx.clearAssets()
 ctx.cam=new B.FreeCamera('test',B.Vector3.Zero(),sc)
 Object.assign(ctx,{world:[],mats:{},hinges:new Map(),targets:[],gallery:{...h},comparePlan:plan})
 ctx.data.site=site
 const prev=JSON.stringify(ctx.data)
 ctx.buildPreview()
 const i=sites.indexOf(h)
 for(const dir of [-1,1]){ctx.cycle(dir);assert.equal(ctx.found,sites[(i+dir+19)%19].id)}
 let count=0
 for(const m of sc.meshes){
  if(!m.isEnabled()||!m.getTotalVertices())continue
  const pos=m.getVerticesData('position')
  assert(pos.every(Number.isFinite),h.id)
  count+=m.getTotalIndices()/3
 }
 assert(count>1200)
 for(const [w,h] of [[390,844],[1440,900],[844,390]]){
  Object.assign(ctx.canvas,{clientWidth:w,clientHeight:h})
  for(const lens of [.55,1,1.22]){
   ctx.lens=lens;ctx.viewModel()
   assert(ctx.cam.position.asArray().every(Number.isFinite));assert(ctx.cam.position.y>1.5)
  }
 }
 assert.equal(JSON.stringify(ctx.data),prev)
 const signature=JSON.stringify([ctx.gallery.frame,count,Object.keys(ctx.mats).sort()])
 for(const m of [...ctx.world,ctx.skyBox,...ctx.hinges.values()])m.dispose()
 ctx.clearAssets()
 if(h.id!=='ritsa'&&!plan&&!site){
  Object.assign(ctx,{gallery:null,world:[],blockers:[],targets:[],zone:'district',data:{...ctx.data,weather:{region:h.reg}}})
  vm.runInNewContext('district=data.sites.find(h=>h.id==="'+h.id+'")',ctx)
  function navigate(x,z,title,loop=false){
   Object.assign(ctx,{x,z,yaw:0,dx:0,dz:0,keys:new Set(),face:0,phase:0,auto:null,aim:null,near:null,shift:null,opening:false,routing:false,drawing:true,shade:{hidden:true}})
   if(loop)ctx.districtRoute(true);else ctx.act()
   for(let j=0;j<2340&&ctx.auto;j++)ctx.advance(.037,()=>0)
   assert(!ctx.auto)
   const t=ctx.targets.find(t=>t.title===title)
   assert(t&&Math.hypot(t.X-ctx.x,t.Z-ctx.z)<t.range,h.id+' '+title)
  }
  ctx.districtBuild()
  navigate(-3,-6,h.id==='ostrovsky'?'К проекту':'Войти в холл')
  navigate(28,-3,h.id==='ostrovsky'?'К проекту':'Войти в холл')
  navigate(-3,-6,h.id==='ostrovsky'?'К проекту':'Войти в холл',true)
  navigate(0,12.1,h.id==='ostrovsky'?'К проекту':'Войти в холл')
  assert(ctx.inside(0,-1.7));assert(!ctx.inside(0,0))
  for(const m of [...ctx.world,ctx.skyBox])m.dispose()
  ctx.clearAssets()
  if(h.id!=='ostrovsky'){
   Object.assign(ctx,{world:[],blockers:[],targets:[],zone:'salon'})
   ctx.salonBuild()
   navigate(0,2.35,'Ресепшен')
   for(let z=2.35;z<5.4;z+=.1)assert(ctx.inside(0,z),h.id+' lobby')
   const desk=ctx.targets.find(t=>t.title==='Ресепшен')
   assert(ctx.inside(desk.X,5.25));assert(!ctx.inside(desk.X,7))
   for(const m of ctx.world)m.dispose()
   ctx.clearAssets()
  }
 }

 return signature
}
async function test(){
 ctx.cpu=false
 for(const file of ['quarter0','quarter1','quarter2','quarter3','lounge','marina','hotelkit','skyline'])await ctx.fetchPack(file)
 assert.equal(vm.runInNewContext('bank.size',ctx),72)
 ctx.cpu=()=>{}
 const models=sites.map(h=>verify(h))
 assert.equal(new Set(models).size,19)
 const project=sites.find(h=>h.id==='ostrovsky')
 const stages=Array.from({length:6},(_,stage)=>verify(project,false,{stage,opened:false}))
 assert.equal(new Set(stages).size,6)
 const planned=verify(project,true)
 assert.notEqual(planned,models[sites.indexOf(project)])
 assert.equal(planned,verify(project,false,{stage:5,opened:true}))
 console.log('19 distinct scene signatures, previous/next including wrapping, 3 screens, 3 zoom levels, 6 stages, plan, 72 street routes and 17 lobby routes OK')
}
test().catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1}).finally(()=>engine.dispose())
