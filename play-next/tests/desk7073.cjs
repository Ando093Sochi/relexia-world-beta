const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),i=html.indexOf('const RW39=(()=>'),M=vm.runInNewContext(html.slice(i,html.indexOf('</script>',i))+';RW39',{structuredClone,window:{},console}),desk=require('../desk7073.js');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rw7073-')),f=path.join(tmp,'journal.json');cp.execFileSync(process.execPath,[path.join(__dirname,'story7065.cjs'),f]);let events=JSON.parse(fs.readFileSync(f)).after;fs.rmSync(tmp,{recursive:true});let s=M.replay(events);
const send=e=>{s=M.step(s,e);events.push(e)};const choose=(id,choice)=>{const q=M.foundationView(s).available.find(z=>z.id===id);assert(q,id);send({t:'story449',kind:'choose636',id,variant:q.variant,choice,day:s.day});};
choose('life.day','go');send({t:'story449',kind:'personal632',id:'arrival',choice:'help',day:s.day});send({t:'day'});choose('life.plan','career');send({t:'hire43',role:'admin'});const r=M.careerRole('admin');const initial=s.cash;assert(!s.route701.employment702.desk7073);send({t:'desk7073',role:'admin',day:s.day});assert(s.route701.employment702.desk7073);assert.equal(s.cash,initial);assert.throws(()=>M.step(structuredClone(s),{t:'desk7073',role:'admin',day:s.day}));
const seen=[],fixtures={};let nChoices=0;for(let n=0;n<9;n++){
 const game=M.workGame44(s,r),title=game[0],cfg=desk.cases[title],cash=s.cash;seen.push(title);assert(cfg,title);assert.equal(cfg.length,game[2].length);
 fixtures[title]=[...structuredClone(events),{t:'work61',role:'admin',d:{day:s.day,count:s.career.counts.admin||0,stage:0,selected:[],answers:[],focus:-1}}];let completed=[];for(let j=0;j<game[2].length;j++){
  const st=game[2][j],order=M.order52(s,r,j),indices=order||st[3];assert.equal(cfg[j].replies.length,st[2].length,title+' replies');assert(cfg[j].line&&cfg[j].task);for(let k=0;k<st[2].length;k++){nChoices++;assert.equal(desk.answer(st,[],order,k).ok,st[3].includes(k)&&(!order||order[0]===k));}
  const chosen=[];for(const k of indices){assert(desk.answer(st,chosen,order,k).ok);chosen.push(k);assert(desk.answer(st,chosen,order,k).duplicate);send({t:'work61',role:'admin',d:{day:s.day,count:s.career.counts.admin||0,stage:j,selected:[...chosen],answers:completed.map(a=>[...a]),focus:-1}});assert.equal(s.cash,cash,'checkpoint not paid');assert.equal(JSON.stringify(s),JSON.stringify(M.replay(events)));}
  completed.push([...chosen]);
 }
 send({t:'shift44',role:'admin',rules:52,answers:completed});assert.equal(s.cash,cash+M.careerPay(M.replay(events.slice(0,-1)),r));assert.throws(()=>M.step(structuredClone(s),events.at(-1)));if(n<8)send({t:'day'});
}
assert.equal(new Set(seen).size,9);assert.equal(seen[1],'Ранний заезд');assert.equal(seen[8],'Потерянный ключ');assert.equal(JSON.stringify(s),JSON.stringify(M.replay(events)));
for(const name of ['ask','check','wrong','ok','family','family-key','handover','phone']){for(const file of ['art/desk7073-'+name+'.webp','art/live7042/desk7073-'+name+'.mp4'])assert(fs.statSync(path.join(root,file)).size>50000);const video=fs.readFileSync(path.join(root,'art/live7042/desk7073-'+name+'.mp4'));assert(video.includes(Buffer.from('avc1'))&&video.indexOf(Buffer.from('moov'))<video.indexOf(Buffer.from('mdat'))&&!video.includes(Buffer.from('mp4a')));}
assert(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('const first=["./desk7073.js?v=7079"'));
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(fixtures));
console.log('PASS 9 distinct paid admin shifts in legal journal, '+nChoices+' choice classifications, all checkpoints reloaded, 8 silent fast-start clips, duplicate salary rejected');
