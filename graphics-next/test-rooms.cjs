const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8')
function checkRooms(source,core,vm,assert){
 const section=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j)}
 assert(source.includes("zone==='bath'?(bathLamp?.29:.045)"),'Bath ambient light follows switch')
 assert(source.includes("sunLight.intensity=zone==='bath'?0:"),'No direct sunlight in windowless bathroom')
 assert(source.includes("zone==='room'?'roomVista':'vista'"),'Bedroom window has its own muted exterior material')
 assert(source.includes("fill('#29394638')"),'Bedroom view is toned down without modifying the world panorama')
 const M=vm.runInNewContext(section(core,'const RW39=(()=>','</script>')+';RW39',{window:{}})
 const shape=section(source,'function bedroom(){','let bounds=')+section(source,'function inside(','function foot()')+section(source,'function block(','function plane')+section(source,'function mark(','function lampWall')+section(source,'function move(','function stairsDone()')
 const pre=`
 const log=[],P=Math.PI,{sin,cos,hypot}=Math,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),dummy=()=>({rotation:{},scaling:{set(){}},position:{set(){}}})
 const box=(...a)=>{log.push(['box',...a]);return dummy()},plane=(...a)=>{log.push(['plane',...a]);return dummy()},bevel=(...a)=>{log.push(['bevel',...a]);return dummy()}
 const vec=(...a)=>a,sc={},B={Mesh:{DOUBLESIDE:2,NO_CAP:0},MeshBuilder:{CreateLathe:(n,o)=>{log.push(['lathe',n,o]);return dummy()},CreateRibbon:(n,o)=>{log.push(['ribbon',n,o]);return dummy()}}},put=o=>o
 const [cyl,plant,entrance,windowPanel,lampWall,light,ball,rod,placeGLB,shadow]=Array(10).fill(dummy)
 let shift=null,night=false,lamp=true,tv=false,tour=true,bathLamp=true,bathCurtain=false,bathReturn=null,room,level,x,z,yaw=0,zone='room',bounds,blockers=[],targets=[],data={key:null},ink='ink',ivory='ivory',brass='brass',cream='cream',trim='trim',oak='oak',black='black'
 const api={data:()=>data},change=(to,X,Z,A)=>{zone=to;x=X;z=Z;yaw=A;blockers=[];targets=[];bounds=to==='bath'?bathroom():bedroom()},build=()=>{blockers=[];targets=[];bounds=zone==='bath'?bathroom():bedroom()},core=()=>{throw Error('preview must not charge or invoke core')},unlock=(n,f)=>f()
 `
 const run=`
 let count=0
 for(room of rooms){
  level=room.floor;zone='room';blockers=[];targets=[];log.length=0
  bounds=bedroom()
  assert(log.some(a=>a[0]==='bevel'&&a.includes('ritsaRoomThrow')),room.id+' throw texture')
  assert(log.some(a=>a[0]==='box'&&a.includes('ritsaRoomWood')),room.id+' wood texture')
  const drapes=log.filter(a=>a[0]==='ribbon'&&a[1]==='roomCurtain')
  assert.equal(drapes.length,2,room.id+' two continuous curtain panels')
  for(const a of drapes){const rows=a[2].pathArray;assert(rows.length>=4&&rows[0].length>=20,room.id+' textile folds');assert(rows.at(-1)[0][1]>rows[0][0][1],room.id+' vertical fabric');assert(new Set(rows[0].map(p=>p[2])).size>8,room.id+' folds are not flat')}
  const target=targets.find(a=>a.title==='В санузел');assert(target,room.id+' bathroom entrance')
  // Reproduce the browser's entry position, using the same collision and motion functions.
  x=.81;z=1.67
  assert(inside(x,z),room.id+' clear spawn')
  const route=roomPath(target.X,target.Z);assert(route?.length,room.id+' bathroom route from spawn')
  for(const [X,Z] of route){
   const n=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/.035)),from=[x,z]
   for(let i=1;i<=n;i++){
    assert(inside(from[0]+(X-from[0])*i/n,from[1]+(Z-from[1])*i/n),room.id+' route does not cross furniture')
    move((X-x)/(n-i+1),(Z-z)/(n-i+1))
   }
   assert(Math.hypot(X-x,Z-z)<1e-6,room.id+' path blocked')
  }
  assert(Math.hypot(x-target.X,z-target.Z)<1e-6,room.id+' route ends at bathroom')
  x=target.X;z=target.Z;yaw=.35;assert(inside(x,z),room.id+' reachable bathroom entrance')
  target.act();assert.equal(zone,'bath');assert(inside(x,z),room.id+' clear spawn')
  assert(Math.abs(bounds[0]*bounds[1]-room.bath)<1e-8,room.id+' bath ledger area')
  assert(log.some(a=>a[0]==='lathe'&&a[1]==='toilet'),room.id+' toilet')
  assert(log.some(a=>a[0]==='lathe'&&a[1]==='sink'),room.id+' sink')
  assert(log.some(a=>a[0]==='box'&&a.includes('ritsaBathStone')),room.id+' dark stone')
  for(let Z=.28;Z<bounds[1]-.23;Z+=.04)assert(inside(.69,Z),room.id+' clear centre '+Z)
  targets.find(a=>a.title==='Выключить свет').act();assert(targets.some(a=>a.title==='Включить свет'))
  const before=log.filter(a=>a[0]==='ribbon'&&a[1]==='showerCurtain').at(-1);assert(before,'One continuous fabric mesh')
  const span=o=>o[2].pathArray[0].at(-1)[0]-o[2].pathArray[0][0][0]
  assert(span(before)<.30)
  targets.find(a=>a.title==='Закрыть шторку').act();assert(targets.some(a=>a.title==='Открыть шторку'))
  const after=log.filter(a=>a[0]==='ribbon'&&a[1]==='showerCurtain').at(-1)
  assert(span(after)>1.1,'Closed curtain covers the wet zone')
  targets.find(a=>a.title==='В номер').act();assert.equal(zone,'room');assert(Math.abs(x-target.X)<1e-8&&Math.abs(z-target.Z)<1e-8);assert(inside(x,z))
  count++
 }
 room=rooms[0];tour=false;data.key=null;zone='room';x=.9;z=.82;enterBath();assert.equal(zone,'room','unbooked room cannot open bath')
 data.key=room.id;enterBath();assert.equal(zone,'bath','booked guest can enter bath');backBath()
 shift={read:()=>({done:{}})};enterBath();assert.equal(zone,'room','staff uses existing cleaning flow')
 assert.equal(count,27)
 `
 vm.runInNewContext(pre+shape+run,{rooms:M.ritsaRooms251,assert})
 return 'PASS: 27 room photo finishes, collision-safe bathroom walking routes, light and curtain, return, key and staff guards'
}
console.log(checkRooms(read('next.js'),read('../core54/index.html'),vm,assert))
