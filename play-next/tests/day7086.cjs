const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start),M=vm.runInNewContext(html.slice(start,end)+';RW39',{structuredClone,window:{},console});
const journal=JSON.parse(fs.readFileSync(process.argv[2])).snapshots.afterFinale.events;
let log=[],s=M.fresh();
for(const e of journal){s=M.step(s,e);log.push(e);if(M.route701(s)==='experience'&&s.career.counts.admin===4&&s.career.day<s.day)break}
assert.equal(M.route701(s),'experience');assert.equal(s.career.counts.admin,4);assert(s.career.day<s.day);
function event(t,kind,fields){const e={t,kind,day:s.day,...fields};s=M.step(s,e);log.push(e)}
if(!s.bank279)event('bank279','start',{});
event('bank279','deposit',{bank:'capital',term:0,product:'flex',plan:'7085',amount:10000});
event('personal399','care7074',{id:'hotMeal'});
const a=html.indexOf('function advanceDay7086('),b=html.indexOf('function finishDay7086(',a);assert(a>=0&&b>a,'day-close helper must exist');
const advance=vm.runInNewContext(html.slice(a,b)+';advanceDay7086',{});
let calls=0;const day=s.day,cash=s.cash,submit=()=>{calls++;s=M.step(structuredClone(s),{t:'day'});log.push({t:'day'});return true};
let result=advance(()=>s,submit,()=>{throw Error('unexpected fallback')},day);
assert.equal(result.ok,true);assert.equal(s.day,day+1);assert.equal(s.cash,cash);assert.equal(s.career.counts.admin,4);assert.equal(M.route701(s),'experience');
assert.equal(s.bank279.deposits[0].amount,10000);assert.equal(M.replay(log).day,s.day);
result=advance(()=>s,submit,submit,day);assert.equal(result.ok,true);assert.equal(calls,1);assert.equal(s.day,day+1);
const old=s.day;
result=advance(()=>s,()=>false,()=>{throw Error('must not override native rejection')},old);assert.equal(result.ok,false);assert.equal(s.day,old);
result=advance(()=>s,()=>{throw Error('render before commit')},submit,old);assert.equal(result.ok,true);assert.equal(s.day,old+1);
const newer=s.day;result=advance(()=>s,()=>{submit();throw Error('render after commit')},()=>{throw Error('no duplicate day')},newer);assert.equal(result.ok,true);assert.equal(s.day,newer+1);
console.log('PASS real experience route, day off, care and deposit preserved, journal replay, stale tap, rejection and render failure');
