const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path'),cp=require('child_process'),os=require('os');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(root,'index.html'),'utf8'),start=h.indexOf('const RW39=(()=>'),end=h.indexOf('</script>',start);
const M=vm.runInNewContext(h.slice(start,end)+';RW39',{structuredClone,window:{},console});
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'rw7074-')),fixture=process.argv[2]||path.join(temp,'fixture.json');
if(!process.argv[2])cp.execFileSync(process.execPath,[path.join(__dirname,'desk7073.cjs'),fixture]);
const j=JSON.parse(fs.readFileSync(fixture))['Ранний заезд'];let s=M.replay(j);
assert.equal(s.personal399.food,0);assert(M.phone389Inbox(s).some(m=>m.id==='care7074-food-critical'));
const journal=[...j],doCare=id=>{const e={t:'personal399',kind:'care7074',day:s.day,id};s=M.step(s,e);journal.push(e)};
const city=require('../city7049.js'),clock=city.clock(s);let cash=s.cash;assert(M.care7074View(s).find(q=>q.id==='canteen').reason);assert.throws(()=>M.step(structuredClone(s),{t:'personal399',kind:'care7074',day:s.day,id:'canteen'}));
doCare('snackBar');assert.equal(s.personal399.food,32);assert.equal(s.cash,cash-150);assert.equal(city.clock(s),clock+15);assert(!M.phone389Inbox(s).some(m=>m.id==='care7074-food-critical'));assert(M.phone389Inbox(s).some(m=>m.id==='care7074-food-low'));
doCare('hotMeal');assert.equal(s.personal399.food,84);assert.equal(s.cash,cash-400);assert(!M.phone389Inbox(s).some(m=>m.id.startsWith('care7074-food')));
let energy=s.personal399.energy,mood=s.personal399.mood;doCare('bench');assert.equal(s.personal399.food,82);assert.equal(s.personal399.energy,Math.min(100,energy+14));assert.equal(s.personal399.mood,Math.min(100,mood+8));assert.equal(s.cash,cash-400);
assert.equal(JSON.stringify(s),JSON.stringify(M.replay(journal)));let working=M.replay(j.slice(0,-2));assert(!M.care7074View(working).find(q=>q.id==='canteen').reason);{const e={t:'personal399',kind:'care7074',day:working.day,id:'canteen'},before=working.cash;M.step(working,e);assert.equal(working.cash,before);assert(working.personal399.food>=55)}
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(j));fs.rmSync(temp,{recursive:true,force:true});console.log('PASS hunger 0 -> 32 -> 84, actual cash spent, rest stat effects, inbox thresholds, journal replay, no canteen outside shift');
