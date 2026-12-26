const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),M=require('../story-scene7066.js');
const regions=['adler','central','resort','mountain'];
for(const region of regions)for(const outfit of ['basic','shirt','formal']){
 const shots=[];
 for(let day=2;day<=32;day++){
  const s={day,life349:{region,outfit,clothes:['basic',outfit]},personal399:{food:25,energy:100,mood:78},career:{counts:{admin:6},day:day-1}};
  for(const phase of ['receipt','plan']){
   const q=M.morningFor(s,phase);shots.push(q.asset);
   assert.doesNotMatch([q.asset,q.clip,q.caption,q.line].join(' '),/cafe|кафе|пекарн|перекус|завтрак|обед|поесть/i,'unselected food/venue '+region+' '+outfit+' '+day);
   assert(fs.existsSync(path.join(root,'art',q.asset)),q.asset);
   assert(fs.existsSync(path.join(root,'art/live7042',q.clip+'.mp4')),q.clip);
   if(outfit!=='basic')assert(!q.starterOnly,'no unowned clothes');
  }
  assert.notEqual(M.morningFor(s,'receipt').asset,M.morningFor(s,'plan').asset);
  assert.notEqual(M.morningFor(s,'receipt').asset,M.morningFor({...s,day:day+1},'receipt').asset);
 }
 assert(new Set(shots).size>=4,'variety across region and outfit');
}
const x={food:25,energy:100,mood:78};
let c=M.morningCareFor(x,[{kind:'food',reason:''},{kind:'rest',reason:''}]);
assert.deepEqual(c.actions,['food','rest']);assert.match(c.line,/25/);
c=M.morningCareFor(x,[{kind:'food',reason:'Недостаточно RC'},{kind:'rest',reason:''}]);
assert.deepEqual(c.actions,['rest']);assert(!c.line,'no food prompt without available food action');
c=M.morningCareFor({food:100},[{kind:'food',reason:'Ты уже сыт'}]);assert.deepEqual(c.actions,[]);assert(!c.line);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.match(html,/care7074Hub\(tab,back\)/);assert.match(html,/renderDayReceipt7089\(result,continuation\)/);
console.log('PASS morning receipt and plan in every region/outfit, no unchosen cafe, no repeated consecutive shots, real care availability');
