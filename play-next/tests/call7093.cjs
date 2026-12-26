const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path'),cp=require('child_process'),os=require('os');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start),M=vm.runInNewContext(html.slice(start,end)+';RW39',{structuredClone,window:{},console}),art=require('../story-scene7066.js');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'rw7093-')),f=process.argv[2]||path.join(temp,'journal.json');if(!process.argv[2])cp.execFileSync(process.execPath,[path.join(__dirname,'campaign7066.cjs'),f]);
const full=JSON.parse(fs.readFileSync(f)).snapshots.afterFinale.events,pos=full.findIndex(e=>e.id==='test.alarm'&&e.kind==='choose636');assert(pos>0);
for(const caller of ['artem','denis']){
 let s=M.fresh(),events=[];
 for(let e of full.slice(0,pos)){
  if(caller==='artem'&&e.id==='life.lens')e={...e,choice:'light'};
  if(e.kind==='choose636'){const v=M.foundationView(s).available.find(x=>x.id===e.id);assert(v,e.id);e={...e,variant:v.variant};if(!v.options.some(o=>o.id===e.choice))e.choice=v.options[0].id}
  s=M.step(s,e);events.push(e)
 }
 const alarm=M.foundationView(s).available.find(x=>x.id==='test.alarm');assert.equal(alarm.variant,caller);
 const shot=art.sceneFor({id:alarm.id,title:alarm.title,variant:alarm.variant,who:'artem',text:alarm.lines.join('\n'),phone:true});assert.equal(shot.asset,`call7093-${caller}-alarm.webp`);
 for(const c of ['hear','later','no']){
  const e={t:'story449',kind:'choose636',day:s.day,id:alarm.id,variant:alarm.variant,choice:c};const next=M.step(structuredClone(s),e),h=next.foundation.history.at(-1),snapshot=JSON.stringify(h);assert.equal(h.variant,caller);const display=art.callPresentation7093(h);assert.deepEqual(display.people,[caller]);const reply=art.responseLines(h).join('\n');assert(reply.startsWith(caller==='artem'?'Артём ·':'Денис ·'));if(c==='hear'){assert(reply.includes(caller==='artem'?'Карта памяти':'автобус'));if(caller==='artem')assert(!reply.includes('вокзал'));assert(M.foundationView(next).available.some(x=>x.id==='test.story'))}assert.equal(JSON.stringify(h),snapshot);assert.equal(JSON.stringify(next),JSON.stringify(M.replay([...events,e])));
 }
 for(const beat of ['alarm','detail','later']){const k=`call7093-${caller}-${beat}`;assert(fs.statSync(path.join(root,'art',k+'.webp')).size>30000);const mp=fs.readFileSync(path.join(root,'art/live7042',k+'.mp4'));assert(mp.length>20000);assert(mp.indexOf(Buffer.from('moov'))<mp.indexOf(Buffer.from('mdat')))}
}
assert(html.includes("foundationBoard(false,'test.story')"));fs.rmSync(temp,{recursive:true,force:true});console.log('PASS both real story caller variants and 3 choices, correct remote art, reply, follow-up, replay and silent motion');
