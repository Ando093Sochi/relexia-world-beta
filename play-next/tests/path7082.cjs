const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start);
const M=vm.runInNewContext(html.slice(start,end)+';RW39',{structuredClone,window:{},console});
const {responseLines,moneyPathDialogue}=require('../story-scene7066.js');
const uiSource=html.slice(html.indexOf('const rw7065ReplyKey='),html.indexOf('function guide701(){'));
const journal=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).snapshots.afterFinale.events;
const cut=journal.findIndex(e=>e.id==='money.path');assert(cut>0);
const base=M.replay(journal.slice(0,cut)),e=M.foundationView(base).available.find(x=>x.id==='money.path');assert(e);
let count=0;
function node(){return {dataset:{},children:[],append(...x){this.children.push(...x)},prepend(...x){this.children.unshift(...x)}}}
for(const o of e.options){
 const current=M.step(structuredClone(base),{...journal[cut],choice:o.id}),h=current.foundation.history.findLast(x=>x.id==='money.path');assert.equal(h.choice,o.id);
 const t=moneyPathDialogue(h),before=JSON.stringify(current),storage=new Map();let scene,buttons=[],opened=[],continued=0;
 const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
 const build=()=>vm.runInNewContext(uiSource+';({guide7065Chosen,guide7065Pending,guide7065Response})',{window:{RWStoryScene7066:{responseLines,moneyPathDialogue}},M,localStorage,S:()=>current,sheet:()=>buttons=[],rows:node(),el:node,Inside68:{cinema:(r,s,a)=>{scene=a;return node()},reply:x=>x},add:(label,fn)=>{const b={label,fn};buttons.push(b);return b},lifeStory:()=>continued++,guided701:()=>true,foundationBoard:()=>continued++,budget637:()=>opened.push('budget'),property:()=>opened.push('property'),careerHub:()=>opened.push('career'),gigs637:()=>opened.push('gig'),firms:()=>opened.push('firms'),personalHub:()=>opened.push('rest')});
 assert.match(t.line,/^Лекси · /);assert.equal(t.questions.length,2);
 for(let i=0;i<2;i++){
  const ui=build();ui.guide7065Chosen(e,o,()=>continued++);assert.equal(scene.lines[0],t.line);assert.equal(scene.tag,'Лекси');assert.equal(buttons.length,3);assert.equal(buttons[i].label,t.questions[i].label);
  buttons[i].fn();assert.equal(scene.lines[0],t.questions[i].line);assert.equal(buttons[0].label,t.questions[i].actionLabel);buttons[1].fn();assert.equal(scene.lines[0],t.questions[1-i].line);buttons[1].fn();assert.equal(scene.lines[0],t.questions[i].line);buttons[0].fn();assert.equal(opened.at(-1),t.questions[i].action);assert.equal(ui.guide7065Pending(current),null);assert.equal(JSON.stringify(current),before);count++;
 }
 const ui=build();ui.guide7065Chosen(e,o,()=>continued++);buttons[2].fn();assert.equal(continued,1);assert.equal(JSON.stringify(current),before);
 // Upgrade from 70.81 with the original reply already dismissed, then acknowledge once.
 storage.clear();storage.set('rw7065-seen-replies',JSON.stringify(['money.path|'+h.day+'|'+h.choice]));const upgraded=build();assert.equal(upgraded.guide7065Pending(current).choice,o.id);upgraded.guide7065Response(current,h,()=>continued++);buttons[2].fn();assert.equal(build().guide7065Pending(current),null);
}
assert(e.options.some(o=>o.id==='invest'));assert(e.options.length>=5);assert(moneyPathDialogue({id:'money.path',choice:'free'}));
console.log('PASS '+e.options.length+' native path choices, '+count+' follow-up buttons, route links, reload and zero game-state changes');
