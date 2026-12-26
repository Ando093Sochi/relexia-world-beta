const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),start=src.indexOf('const RW39=(()=>'),end=src.indexOf('</script>',start),
 M=vm.runInNewContext(src.slice(start,end)+';RW39',{structuredClone,window:{},console});
const journal=JSON.parse(fs.readFileSync(process.argv[2])).snapshots.afterFinale.events;
const check=vm.runInNewContext(src.slice(src.indexOf('function bank7095Check('),src.indexOf('function bank7095Refresh('))+';bank7095Check',{M,structuredClone});
const propertyReason=vm.runInNewContext(src.slice(src.indexOf('function property7095Reason('),src.indexOf('function property7095Ritsa('))+';property7095Reason',{M,structuredClone,Story69:{business:s=>M.route701(s)==='open'},fmt:String});
function legal(log){
 let state=M.replay(log);
 for(const id of ['canteen','hotMeal','snackBar']){
  if(M.personal399State(state).food>=35)break;
  try{state=M.step(state,{t:'personal399',kind:'care7074',day:state.day,id})}catch{}
 }
 return state
}
function open(s){return M.bank279State(s)?s:M.step(s,{t:'bank279',kind:'start',day:s.day})}
const early=open(legal(journal.slice(0,journal.findIndex(e=>e.id==='money.path')))),snapshot=JSON.stringify(early);
assert.equal(check(early,'deposit',{bank:'capital',term:0,product:'flex',plan:'7085',amount:10000}).delta,-10000);
for(const [kind,args] of [['loan',{bank:'capital',term:360,amount:500000}],['mortgage',{bank:'capital',term:360,id:'ritsa',room:'В101'}],['fundBuy',{amount:10000}]]){
 assert.match(check(early,kind,args).reason,/наставника/);
}
assert(check(early,'deposit',{bank:'capital',term:0,product:'flex',plan:'7085',amount:999999}).reason);
assert.match(propertyReason(early,'В101'),/подготовки/);assert.equal(JSON.stringify(early),snapshot);
const late=open(legal(journal)),before=JSON.stringify(late),q=check(late,'fundBuy',{amount:10000});
assert.equal(q.reason,'');assert(q.delta<0);assert(q.delta>=-10000);
assert(check(late,'fundBuy',{amount:late.cash+1}).reason);
assert.equal(check(late,'deposit',{bank:'capital',term:180,product:'fixed',plan:'7085',amount:10000}).delta,-10000);
assert.equal(JSON.stringify(late),before);
for(const regex of [/loanBtn.disabled=!!reason/,/fundBuy.disabled=!!q.reason/,/property7095Detail\(r.id(?:,selectedFloor)?\)/,/bank7095Refresh\(top\)/,/routeAction7040\(a\)\{\s*if\(guided701\(\)&&!\(S\(\).career.shifts>0&&\['wallet','finance'\]/])assert.match(src,regex);
console.log('PASS bank native preflight: early locks, exact flexible/fixed debits, late fund valid/invalid, property lock, state unchanged, UI wiring')
