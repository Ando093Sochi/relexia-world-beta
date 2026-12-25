/* Guided arrival and a paid regional trip before the meeting are real legal
 * journal events. The live admission gate must agree with the guided route. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),cp=require('node:child_process'),os=require('node:os'),a=require('node:assert/strict');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),inside=fs.readFileSync(path.join(root,'inside68.js'),'utf8');
const start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start),M=vm.runInNewContext(html.slice(start,end)+';RW39',{structuredClone,window:{},console});
const gate=vm.runInNewContext(inside.slice(inside.indexOf('const Story69=(()=>'))+';Story69',{RW39:M});
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rw7068-')),file=path.join(tmp,'intro.json');
try{
 cp.execFileSync(process.execPath,[path.join(__dirname,'story7065.cjs'),file]);
 const init=JSON.parse(fs.readFileSync(file,'utf8')).after,starting=M.replay(init),scene=M.foundationView(starting).available.find(e=>e.id==='life.day');
 const fixtures={};
 for(const option of scene.options){
  let base=[...init,{t:'story449',kind:'choose636',day:starting.day,id:scene.id,variant:scene.variant,choice:option.id}],s=M.replay(base);
  a.equal(M.route701(s),'marina');
  for(const region of ['adler','central']){
   let journal=[...base],before=M.replay(journal);
   if(region!=='adler'){let trip={t:'life349',kind:'travel',day:before.day,to:region,mode:'bus'};a.ok(M.life349Travel(before,region,'bus').ready);journal.push(trip);before=M.replay(journal);}
   a.equal(before.life349.region,region);a.equal(M.route701(before),'marina');
   if(region!=='adler')a.equal(before.life349.region==='adler',false,'the old gate rejected this valid route');
   for(const choice of ['help','leave']){
    const e={t:'story449',kind:'personal632',day:before.day,id:'arrival',choice};
    a.equal(gate.allow(before,e),true,'live gate '+region+' '+choice);
    let next=M.step(structuredClone(before),e);
    a.equal(next.personal632.arrival.choice,choice);a.equal(!!next.route701.contacts.marina,choice==='help');a.equal(next.cash,before.cash);a.notEqual(M.route701(next),'marina');a.equal(gate.allow(next,e),false,'cannot repeat completed scene');
    a.equal(JSON.stringify(next),JSON.stringify(M.replay([...journal,e])));
    a.equal(M.route701(next),'tomorrow','after meeting wait until morning');
    const tomorrow=M.step(structuredClone(next),{t:'day',day:next.day});
    a.equal(tomorrow.day,next.day+1);a.equal(M.route701(tomorrow),'life.plan');
    a.equal(JSON.stringify(tomorrow),JSON.stringify(M.replay([...journal,e,{t:'day',day:next.day}])));
    const source=html.slice(html.indexOf('const rw7065ReplyKey='),html.indexOf('function guide701(){'));
    const store=new Map(),storage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
    const load=()=>vm.runInNewContext(source+';({guide7068MarinaReceipt,guide7065Pending,guide7065Remember,guide7065Acknowledge})',{M,localStorage:storage});
    let ui=load(),receipt=ui.guide7068MarinaReceipt(next);a.equal(receipt.choice,choice);a.match(receipt.result,/^Марина · /);a.equal(ui.guide7065Pending(next),null);
    ui.guide7065Remember(receipt);ui=load();a.equal(ui.guide7065Pending(next).choice,choice);ui.guide7065Acknowledge(receipt);a.equal(load().guide7065Pending(next),null);
   }
   fixtures[option.id+'-'+region]=journal;
  }
 }
 a.equal(gate.allow(starting,{t:'story449',kind:'personal632',id:'arrival'}),false,'still gated before Marina');
 const legacy=structuredClone(M.replay(fixtures['go-adler']));delete legacy.route701;
 a.equal(gate.allow(legacy,{t:'story449',kind:'personal632',id:'arrival'}),true);legacy.life349.region='central';a.equal(gate.allow(legacy,{t:'story449',kind:'personal632',id:'arrival'}),false);
 a.ok(!html.includes('Лекси просила проверить скамейку'));
 a.equal(require('../story-scene7066.js').sceneFor({id:'personal632.arrival',who:'marina',text:'Телефон найден'}).asset,'marina7070-intro.webp');
 a.match(html,/Ты возвращаешься домой по набережной/);
 a.match(html,/\{id:'personal632.arrival',phone:false\}/);
 a.equal(require('../story-scene7066.js').sceneFor({id:'personal632.arrival',who:'marina',title:'Знакомство с Мариной',text:'Телефон',phone:false}).caption,'Набережная · Марина');
 const w={};vm.runInNewContext(fs.readFileSync(path.join(root,'motion7066.js'),'utf8'),{window:w});a.equal(w.RWSceneMotion7066.clipFor('art/marina7070-intro.webp'),'marina7070-intro');
 for(const choice of ['help','leave']){
  const scene=require('../story-scene7066.js').sceneFor({id:'personal632.arrival',who:'marina',choice});
  a.equal(scene.asset,'marina7070-'+choice+'.webp');
  a.equal(w.RWSceneMotion7066.clipFor('art/'+scene.asset),'marina7070-'+choice);
 }
 a.match(html,/body.dataset.storyChoice=h.choice/);
 if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(fixtures));
 console.log('PASS both Marina choices, both preceding answers, Adler + central actual travel, saved response, no double reward, no repeated scene, old gate preserved');
} finally {fs.rmSync(tmp,{recursive:true,force:true})}
