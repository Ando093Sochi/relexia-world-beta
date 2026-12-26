const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),M=require('../story-scene7066.js');
const fixture={life349:{region:'adler',outfit:'basic',clothes:['basic']},career:{shifts:4,day:1},personal399:{food:60,energy:100,mood:80}};
const shots=Array.from({length:8},(_,i)=>M.morningFor({...fixture,day:i+2},'receipt'));
assert.equal(new Set(shots.map(s=>s.asset)).size,8,'eight different consecutive indoor morning illustrations');
assert.equal(new Set(shots.map(s=>s.clip)).size,8,'eight distinct native animations');
assert(shots.some(s=>s.who==='lexi')&&shots.some(s=>s.who==='relex')&&shots.some(s=>!s.who));
for(let i=0;i<shots.length;i++){
 const shot=shots[i],plan=M.morningFor({...fixture,day:i+2},'plan');
 assert.notEqual(shot.asset,plan.asset,'morning and work plan should not share an animation');
 for(const a of [shot,plan]){assert(fs.existsSync(path.join(root,'art',a.asset)),a.asset);assert(fs.existsSync(path.join(root,'art/live7042',a.clip+'.mp4')),a.clip);assert(a.caption.length&&a.line.length)}
 const dressed=M.morningFor({...fixture,day:i+2,life349:{region:'adler',outfit:'shirt',clothes:['basic','shirt']}},'receipt');assert(!dressed.starterOnly,'never show an unselected starter outfit after dressing');
}
console.log('PASS 8 distinct mornings, separate daily-plan scene, matching media, varied voices and outfit-safe selection');
