const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const h=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
const modelStart=h.indexOf('const RW39=(()=>'),modelEnd=h.indexOf('</script>',modelStart);
const M=vm.runInNewContext(h.slice(modelStart,modelEnd)+';RW39',{structuredClone,window:{},console});
const base=['start330','bots','expand42','skills45','estate46','market47','ops48','scope219',...Array.from({length:9},(_,i)=>'ownership'+(250+i)),'balance419'].map(t=>({t}));
const journal=[...base,{t:'mentor701',kind:'begin',day:1,choice:'employment705'},{t:'mentor702',kind:'001',day:1,choice:'walk'}];
const names=['story','tour','tycoon','academy','network','crisis','portfolio','sound','dialogues64','audio70','ritsa93','corridor94','scenes95','quest96','guest97'];
const make=events=>({format:'RELEXIA_WORLD_FULL',version:1,game:'41.9',savedAt:new Date(0).toISOString(),parts:Object.fromEntries(names.map(k=>[k,k==='portfolio'?{version:1,events}:{value:0}]))});
function digest(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')}
function pack(v,seq){const payload=JSON.stringify(v);return JSON.stringify({format:'RW72',seq,payload,digest:digest(seq+'|'+payload)})}
const extract=name=>{const start=h.indexOf('const '+name+'=(()=>');return h.slice(start,h.indexOf('})();',start)+5)};
function fixture(a,b,primary=journal){
 const map=new Map();if(a!==null)map.set('rw72-full-A',a);if(b!==null)map.set('rw72-full-B',b);
 const controls=new Map(), listeners={},stats={prepares:0};
 const doc={getElementById:id=>{if(!controls.has(id))controls.set(id,{});return controls.get(id)},querySelectorAll:()=>[],addEventListener(){}};
 const c={structuredClone,console,document:doc,localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},window:{RW40Recovery:{blocked:()=>false,merge:v=>v}},RW105:{refresh(){}},addEventListener:(k,fn)=>listeners[k]=fn,setTimeout:()=>1,clearTimeout:()=>{},confirm:()=>true,Date};
 const x=vm.runInNewContext(extract('RW54')+';'+extract('RW72')+';({RW54,RW72})',c),state=make(primary).parts;
 for(const k of names)x.RW54.register(k,()=>state[k],v=>{if(k==='portfolio'){stats.prepares++;M.replay(v.events)}if(v?.invalid)throw Error('invalid part');return v},v=>{if(v?.failApply)throw Error('apply failed');state[k]=v});
 return {...x,stats,map,controls,state,listeners,c};
}
const old=make(journal.slice(0,-1)),latest=make(journal),A=pack(old,1),B=pack(latest,2);
let f=fixture(A,B);f.RW72.boot();assert.equal(f.stats.prepares,2,'latest and rollback only');assert.equal(f.state.portfolio.events.length,journal.length);assert.equal(f.RW72.health().seq,2);assert.match(f.controls.get('rw72status').textContent,/Восстановлена локальная копия/);
// Real checksum, invalid model event: recover previous slot; no invalid event is applied.
let bad=make([...journal,{t:'broken-event'}]);f=fixture(A,pack(bad,2));f.RW72.boot();assert.deepEqual(JSON.parse(JSON.stringify(f.state.portfolio.events)),journal.slice(0,-1));assert.match(f.controls.get('rw72status').textContent,/Повреждённая копия пропущена/);assert.equal(f.stats.prepares,3);
// Broken checksum: skip bad slot, keep previous.
f=fixture(A,B.replace(/"digest":"[0-9a-f]+"/,'"digest":"00000000"'));f.RW72.boot();assert.equal(f.RW72.health().seq,1);assert.equal(f.state.portfolio.events.length,journal.length-1);
// Cross-tab change must be observed even after cached scan, never overwritten.
f=fixture(A,B);f.RW72.boot();const next=pack(latest,3);f.map.set('rw72-full-A',next);f.RW72.touch();assert.equal(f.RW72.flush(),false);assert.equal(f.RW72.health().health,'conflict');assert.equal(f.map.get('rw72-full-A'),next);
// A valid but different record at the SAME sequence number also blocks saving.
f=fixture(A,B);f.RW72.boot();const sameSeq=pack(old,2);f.map.set('rw72-full-B',sameSeq);f.RW72.touch();assert.equal(f.RW72.flush(),false);assert.equal(f.map.get('rw72-full-B'),sameSeq);
// Both corrupt: no silent reset of local slots.
f=fixture('corrupt A','corrupt B');f.RW72.boot();assert.equal(f.RW72.health().blocked,true);assert.equal(f.map.get('rw72-full-A'),'corrupt A');assert.equal(f.map.get('rw72-full-B'),'corrupt B');
// Explicit older restore still validates both and replays current rollback; latest preserved until confirmed.
f=fixture(A,B);f.RW72.boot();f.controls.get('rw72older').onclick();assert.equal(f.state.portfolio.events.length,journal.length-1);assert.equal(f.RW72.health().seq,3);
// A staged restore with a failing module rolls back every earlier part.
f=fixture(A,B);const failing=make(journal);failing.parts.story={value:8};failing.parts.guest97={failApply:true};assert.throws(()=>f.RW54.stage(failing)());assert.equal(f.state.story.value,0);
// Canonical offline shell appears once in required install assets and fallback still uses it.
const sw=fs.readFileSync(path.resolve(__dirname,'../sw.js'),'utf8'),first=JSON.parse(sw.match(/const first=(\[[^\n]+\])/)[1]);assert(first.includes('./index.html'));assert(!first.includes('./'));assert.match(sw,/store\.match\(index\.href\)\|\|await store\.match\(entry\.href\)/);
console.log('PASS: newest staged restore 2 validations, semantic/checksum recovery, cross-tab conflict, explicit older restore, rollback, canonical offline shell');
(async()=>{
 const scope='https://example.invalid/play-next/',handlers={},stores=new Map(),fetches=[];
 class TestRequest{constructor(url,opts={}){this.url=String(url);this.method='GET';this.mode=opts.mode;this.headers={has:()=>false};}}
 const cacheApi={keys:async()=>[...stores.keys()],delete:async k=>stores.delete(k),open:async k=>{if(!stores.has(k))stores.set(k,new Map());const m=stores.get(k);return {addAll:async requests=>{for(const q of requests){fetches.push(q.url);m.set(q.url,{url:q.url,ok:true})}},match:async q=>m.get(typeof q==='string'?q:q.url),put:async(q,v)=>m.set(q.url,v)}}};
 const self={registration:{scope},skipWaiting:async()=>{},clients:{claim:async()=>{}},addEventListener:(k,fn)=>handlers[k]=fn};
 vm.runInNewContext(sw,{self,caches:cacheApi,URL,Request:TestRequest,Response:class{},fetch:async()=>{throw Error('offline')}});
 let installed;handlers.install({waitUntil:p=>installed=p});await installed;
 assert.equal(fetches.filter(u=>u===scope+'index.html').length,1);assert(!fetches.includes(scope));
 let response;handlers.fetch({request:new TestRequest(scope+'?release=7055',{mode:'navigate'}),respondWith:p=>response=p});
 assert.equal((await response).url,scope+'index.html');
 console.log('PASS service-worker install with one HTML copy and offline navigation fallback');
})().catch(e=>{console.error(e);process.exitCode=1});
