const assert=require('node:assert/strict'),fs=require('fs'),P=require('../story-scene7066.js'),path=require('path');
const early=[
 ['friends.road','route','denis',['messages','travel']],['friends.circle','open','lexi',[]],['friends.circle','work','lexi',[]],['friends.circle','solo','lexi',[]],['money.start','own','relex',['budget']],
 ...[['save','budget'],['stay','housing'],['rest','care'],['study','study'],['hold',null]].map(([c,a])=>['money.receipt',c,'lexi',a?[a]:[]]),
 ['sea.off','walk','lexi',['walk']],['sea.off','work','lexi',['work']],
 ...[['job','work'],['rest','care'],['friend','messages'],['love','messages'],['cash','gig']].map(([c,a])=>['sea.balance',c,'lexi',[a]]),
 ['sea.future','go','relex',['messages']],['sea.future','solo','relex',[]],['sea.future','call','relex',['messages']],['sea.future','later','relex',[]]
];
const seen=new Set();
for(const [id,choice,who,actions] of early){const h={id,choice,result:'Журнал · без списания'},copy=JSON.stringify(h),lines=P.responseLines(h);assert.equal(P.responseSpeaker7095(lines),who);assert(lines.includes(h.result));assert(!seen.has(lines[0]),id+'/'+choice);seen.add(lines[0]);assert.deepEqual(P.responseActions7095(h,lines),actions);assert.equal(JSON.stringify(h),copy)}
assert.equal(P.sceneFor({id:'friends.sea',choice:'cafe',who:'artem'}).asset,'story81-cafe.webp');
assert.equal(P.sceneFor({id:'friends.sea',choice:'no',who:'artem'}).asset,'story81-artem.webp');
assert.equal(P.sceneFor({id:'friends.road',who:'denis'}).asset,'story81-route.webp');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
assert.match(html,/function jobs637\(selectRole\)\{if\(guided701\(\)\)\{[\s\S]*?guide7062WorkOptions\(now\).length[\s\S]*?sheet\('Работа рядом'/);
assert.match(html,/function educationHub\(\)\{if\(guided701\(\)&&!S\(\).career.shifts\)/);
for(const script of ['story-scene7066.js','live-scenes7042.js','motion7066.js','resort70.js']){const version=html.match(new RegExp(script.replace('.','\\.')+'\\?v=([^"]+)'))[1];assert(sw.includes(script+'?v='+version))}
for(const name of ['story81-sunset','story81-route','story81-cafe'])assert(sw.includes('./art/live7042/'+name+'.mp4'));
console.log('PASS 21 distinct contextual replies, native receipts, direct action routing, three scenes and cache references');
