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
const ctx={B,console,assert,avatar:rig,guides:{Lexi:rig,Relex:rig},baseShadow:null,vec:(...v)=>new B.Vector3(...v),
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
`+range('const ink=','function material(')+range('function put(o,','function label(')+range('function shadow(','function light(')+
 range('function mark(','function windowPanel(')+range('function hinge(','function unlock(')+range('function batch(','function build()')+
 range('function palm(','function flowers(')+range('function cycle(','function stopPreview(')+range('function viewModel()','let skyBox')+
 range('function buildPreview()','return {open,resortMap}'),ctx)
function verify(h,plan=false,site=null){
 const sc=ctx.sc=new B.Scene(engine)
 ctx.cam=new B.FreeCamera('test',B.Vector3.Zero(),sc)
 Object.assign(ctx,{world:[],mats:{},hinges:new Map(),targets:[],gallery:{...h},comparePlan:plan})
 ctx.data.site=site
 const prev=JSON.stringify(ctx.data)
 ctx.buildPreview()
 const i=sites.indexOf(h)
 for(const dir of [-1,1]){ctx.cycle(dir);assert.equal(ctx.found,sites[(i+dir+19)%19].id)}
 let count=0
 for(const m of sc.meshes){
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
 sc.dispose()
 return signature
}
try{
 const models=sites.map(h=>verify(h))
 assert.equal(new Set(models).size,19)
 const project=sites.find(h=>h.id==='ostrovsky')
 const stages=Array.from({length:6},(_,stage)=>verify(project,false,{stage,opened:false}))
 assert.equal(new Set(stages).size,6)
 const planned=verify(project,true)
 assert.notEqual(planned,models[sites.indexOf(project)])
 assert.equal(planned,verify(project,false,{stage:5,opened:true}))
 console.log('19 distinct scene signatures, previous/next including wrapping, 3 screens, 3 zoom levels, 6 stages and plan OK')
}finally{engine.dispose()}
