const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8')
function checkHall(source,core,vm,assert){
 const section=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j)}
 const M=vm.runInNewContext(section(core,'const RW39=(()=>','</script>')+';RW39',{window:{}})
 const shape=section(source,'function hall(){','function bedroom')
 const pre=`
 const log=[],calls=[],data={rooms},P=Math.PI,{sin,cos,hypot}=Math,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),dummy=()=>({rotation:{}})
 const box=(...a)=>{log.push(['box',...a]);return dummy()},plane=(...a)=>{log.push(['plane',...a]);return dummy()},placeGLB=(...a)=>{log.push(['glb',...a]);return dummy()},mark=(...a)=>{calls.push(a)},block=(...a)=>log.push(['block',...a]),label=(...a)=>{log.push(['label',...a]);return dummy()}
 const [bevel,shadow,cyl,plant,entrance,windowPanel,lampWall,light,ball]=Array(9).fill(dummy)
 let shift=null,ink='ink',ivory='ivory',brass='brass',cream='cream',trim='trim',oak='oak',black='black',api,core,level
 `
 const run=`
 level=1;hall()
 const floor=log.find(a=>a[0]==='box'&&a[1]===10.98&&a[2]===-.075)
 assert.equal(floor[7],'ritsaHallTile')
 assert(!log.some(a=>a[0]==='label'&&a[1]==='GRACE   RITSA'),'No fictional reception logo')
 assert(!log.some(a=>a[0]==='box'&&a[1]===13&&a[2]===.48),'No fictional counter')
 assert(log.some(a=>a[0]==='glb'&&a[1]==='sofa_02'),'Sofa mesh')
 assert(log.some(a=>a[0]==='glb'&&a[1]==='ottoman_01'),'Pink ottoman')
 assert.equal(log.filter(a=>a[0]==='glb'&&a[1]==='modern_arm_chair_01').length,2)
 assert.equal(log.filter(a=>a[0]==='plane'&&typeof a[6]==='string'&&/^ritsaArt[0-2]$/.test(a[6])).length,3)
 assert(calls.some(a=>a[2]==='Администратор'),'Administrator interaction')
 assert.equal(calls.filter(a=>a[2]==='Передохнуть').length,3)
 for(level=2;level<=5;level++){
  log.length=0;calls.length=0;hall()
  assert.equal(log.find(a=>a[0]==='box'&&a[1]===10.98&&a[2]===-.075)[7],'ritsaHallCarpet')
  assert(!log.some(a=>a[0]==='glb'&&a[1]==='sofa_02'))
 }
 `
 vm.runInNewContext(pre+shape+run,{rooms:M.ritsaRooms251,assert})
 return 'PASS: hall furniture, 3 photo artworks, no invented counter, admin, 4 upper floors'
}
console.log(checkHall(read('next.js'),read('../core54/index.html'),vm,assert))
