const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path'),os=require('os'),cp=require('child_process');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start);const M=vm.runInNewContext(html.slice(start,end)+';RW39',{structuredClone,window:{},console});
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rw7066-')),f=path.join(tmp,'journal.json');cp.execFileSync(process.execPath,[path.join(__dirname,'story7065.cjs'),f]);const events=JSON.parse(fs.readFileSync(f,'utf8'));fs.rmSync(tmp,{recursive:true});
const state=M.replay(events.after),h=state.foundation.history.at(-1),source=html.slice(html.indexOf('const rw7065ReplyKey='),html.indexOf('function guide701(){'));
const storage=new Map(),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
function node(){return {dataset:{},children:[],append(...x){this.children.push(...x)},prepend(...x){this.children.unshift(...x)}}}
let current=state,passed=0,scene,title,button;
const build=()=>vm.runInNewContext(source+';({guide7065Chosen,guide7065Pending,guide7065Remember,guide7065Acknowledge,guide7065Response})',{M,localStorage,S:()=>current,sheet:t=>title=t,rows:node(),el:node,Inside68:{cinema:(r,s,a)=>{scene=a;return node()},reply:x=>x},add:(label,fn)=>{button={label,fn};return button},lifeStory:()=>passed++,guided701:()=>false,foundationBoard:()=>passed++});
let ui=build();
// Real replay fixture and actual result text; no new model event on the reply.
const before=JSON.stringify(current);
ui.guide7065Chosen({id:h.id},{id:h.choice},()=>passed++);assert.equal(passed,0);assert.equal(title,'Свет на капоте · ответ');assert.match(scene.lines.join(' '),/70 минут.*285 RC/);assert.match(button.label,/Попрощаться/);assert.equal(JSON.stringify(current),before);
ui=build();assert.equal(ui.guide7065Pending(current).choice,h.choice);ui.guide7065Response(current,h,()=>passed++);button.fn();assert.equal(passed,1);assert.equal(ui.guide7065Pending(current),null);
const unguided=structuredClone(state);delete unguided.route701;current=unguided;
ui.guide7065Chosen({id:h.id},{id:h.choice},()=>passed++);assert.equal(passed,1);ui=build();assert.equal(ui.guide7065Pending(unguided).id,h.id);ui.guide7065Response(unguided,h,()=>passed++);button.fn();assert.equal(passed,2);
// A native observer may append another story record in the same action.
// The selected scene still owns its response and survives reload.
const later=structuredClone(state),other={id:'observer.test',day:h.day,choice:'note',label:'Служебное событие',result:'Отдельная запись'};
later.foundation.history.push(other);later.foundation.done[other.id]={day:h.day,choice:other.choice};current=later;
ui=build();ui.guide7065Chosen({id:h.id},{id:h.choice},()=>passed++);assert.equal(title,'Свет на капоте · ответ');assert.equal(passed,2);
ui=build();assert.equal(ui.guide7065Pending(current).id,h.id);ui.guide7065Response(current,h,()=>passed++);button.fn();assert.equal(passed,3);
assert.match(html,/foundationBoard\(pier=true,focus=''\)\{const pending=guide7065Pending/);
assert.match(html,/guide7065Chosen\(e,o,\(\)=>foundationBoard\(pier\)\)/);
assert.match(html,/window.addEventListener\('rw-story-reply'/);
console.log('PASS explicit chosen reply before continuation; native journal unchanged; persisted receipt survives reload with or without guided route; smartphone and foundation board use same receipt');
