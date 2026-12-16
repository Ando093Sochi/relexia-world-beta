const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const core=read('../v50/index.html'),source=read('next.js')
const section=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j)}
const M=vm.runInNewContext(section(core,'const RW39=(()=>','</script>')+';RW39',{structuredClone,console,window:{}})
let events=[],state=M.replay([])
const event=e=>{events.push(e);state=M.replay(events)}
event({t:'journey330',kind:'choose',day:state.day,path:'guest'})
event({t:'season53',day:state.day})
assert.equal(state.cash,20000)
assert.equal(M.journey339Rooms(state,'ritsa').length,0)
for(let i=0;i<8;i++)event({t:'day'})
let hotel='ritsa',id=M.journey339Rooms(state,hotel)[0],price=M.journey339Quote(state,hotel,id),cash=state.cash
assert(id&&price>0)
const booking={t:'journey339',kind:'roomStay',room:id,day:state.day,hotel}
event(booking)
assert.equal(state.cash,cash-price)
assert.throws(()=>M.replay([...events,booking]))
assert.equal(M.replay(JSON.parse(JSON.stringify(events))).journey330.lastStay.room,id)
console.log('54.9 replay, full holiday, day 9, room, price, cash, duplicate rejected:',id,price,state.cash)
const rooms=M.ritsaRooms251
assert.equal(rooms.length,27)
assert.deepEqual(['standard','mansard','pc','deluxe'].map(k=>rooms.filter(r=>r.category===k).length),[8,5,10,4])
// Execute production floor geometry and movement with no GPU. Draw calls are inert.
const geom=section(source,'function hall(){','function bedroom')
const model=section(source,'function inside(','function hints()')
const test=section(source,'function follow()','let routeBtn')+geom+model+
section(source,'function advance(','function run()')+section(source,'function block(','function plane')+section(source,'function mark(','function lampWall')
const pre=`
const data={rooms},P=Math.PI,{hypot,sin,cos}=Math,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),dummy=()=>({rotation:{}}),[box,bevel,shadow,cyl,plant,entrance,plane,windowPanel,lampWall,label,light,ball]=Array(12).fill(dummy)
let ink,ivory,brass,cream,trim,oak,black,api,core,level,zone,x,z,yaw,face,phase=0,auto,aim,goalRoom,routing,blockers,targets,stage,keys=new Set(),dx=0,dz=0
function change(to,X,Z,A){zone=to;x=X;z=Z;yaw=face=A;auto=null;targets=[];blockers=[];stage=0;if(to==='lobby'||to==='hall')hall()}
`
const run=`
let count=0
for(let dt of [.016,.033,.09,.28]){
 level=1;change('street',9.6,-8.5,.265)
 for(let r of [...rooms,...rooms.slice().reverse(),'desk']){
  goalRoom=r;routing=true;follow()
  for(let i=0;i<4000&&routing;i++)advance(dt,()=>0)
  assert(!routing,JSON.stringify({r,dt,level,zone,x,z,auto}))
  assert.equal(level,r.floor||1)
  let a=targets.find(a=>r==='desk'?a.title==='Ресепшен':a.title.endsWith(r.id.slice(1)))
  assert(a&&hypot(x-a.X,z-a.Z)<a.range,JSON.stringify({r,x,z,a}))
  count++
 }
}
console.log(count,'walks complete')
`
vm.runInNewContext(pre+test+run,{rooms,assert,console})
