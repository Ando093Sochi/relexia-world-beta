const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),i=html.indexOf('const RW39=(()=>'),M=vm.runInNewContext(html.slice(i,html.indexOf('</script>',i))+';RW39',{structuredClone,window:{},console}),desk=require('../desk7073.js');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rw7087-')),f=path.join(tmp,'journal.json');cp.execFileSync(process.execPath,[path.join(__dirname,'story7065.cjs'),f]);let events=JSON.parse(fs.readFileSync(f)).after;fs.rmSync(tmp,{recursive:true});let s=M.replay(events);
const send=e=>{s=M.step(s,e);events.push(e)};const choose=(id,choice)=>{const q=M.foundationView(s).available.find(z=>z.id===id);assert(q,id);send({t:'story449',kind:'choose636',id,variant:q.variant,choice,day:s.day});};
choose('life.day','go');send({t:'story449',kind:'personal632',id:'arrival',choice:'help',day:s.day});send({t:'day'});choose('life.plan','career');send({t:'hire43',role:'admin'});const r=M.careerRole('admin');send({t:'desk7073',role:'admin',day:s.day});
const initialCash=s.cash,legacy=M.workGame44(s,r),oldJournal=[...events];
const checkpoint={day:s.day,count:s.career.counts.admin||0,stage:0,selected:[],answers:[],focus:-1};
const inFlight=M.step(structuredClone(s),{t:'work61',role:'admin',d:checkpoint});
assert.throws(()=>M.step(inFlight,{t:'desk7087',role:'admin',day:s.day}),'do not switch a worksheet midway through a legacy shift');
send({t:'desk7087',role:'admin',day:s.day});assert(s.route701.employment702.desk7087);assert.equal(s.cash,initialCash);
assert.throws(()=>M.step(structuredClone(s),{t:'desk7087',role:'admin',day:s.day}));
assert.equal(JSON.stringify(legacy),JSON.stringify(M.workGame44(M.replay(oldJournal),r)));
const firstArts=new Set(),guests=new Set(),titles=new Set(),firstRound=new Map(),prices=new Set();
for(let n=0;n<18;n++){
 const game=M.workGame44(s,r),title=game[0],data=desk.session(game,s.day,s.career.counts.admin||0),cash=s.cash;
 assert(game[3],title+' has native day parameters');
 assert.equal(JSON.stringify(data),JSON.stringify(desk.session(game,s.day,s.career.counts.admin||0)));
 if(n<9){titles.add(title);guests.add(data.guest);const shot=desk.scene(data,0,'ask',false,null);firstArts.add(shot.art);firstRound.set(title,data.cases[0].line);}
 if(title==='Прямое бронирование'){
  const x=game[3];assert(x.night>=2&&x.night<=4);assert.equal(x.total,x.first+x.rest);
  assert.equal(game[2][0][2][game[2][0][3][0]][1],String(x.first).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' RC');
  assert.equal(game[2][1][2][game[2][1][3][0]][1],String(x.rest).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' RC');
  prices.add(x.first);
 }
 assert.equal(data.cases.length,game[2].length);
 for(let step=0;step<game[2].length;step++){
  const st=game[2][step],info=data.cases[step];assert.equal(info.replies.length,st[2].length);
  for(const [mood,done] of [['ask',false],['check',false],['wrong',false],['ok',true]]){
   const image=desk.scene(data,step,mood,done,null);assert(fs.existsSync(path.join(root,'art',image.art+'.webp')),image.art);
   if(image.clip)assert(fs.existsSync(path.join(root,'art/live7042',image.clip+'.mp4')),image.clip)
  }
 }
 const answers=game[2].map((st,j)=>M.order52(s,r,j)||st[3]);
 // New worksheet resume validates with native constraints and doesn't issue salary.
 send({t:'work61',role:'admin',d:{day:s.day,count:s.career.counts.admin||0,stage:1,selected:[],answers:[answers[0]],focus:-1}});assert.equal(s.cash,cash);
 assert.equal(JSON.stringify(s),JSON.stringify(M.replay(events)));
 send({t:'shift44',role:'admin',rules:52,answers});assert.equal(s.cash,cash+M.careerPay(M.replay(events.slice(0,-1)),r));
 if(n<17)send({t:'day'});
}
assert.equal(titles.size,9);assert.equal(firstArts.size,9,'each shift starts with a different case-specific scene');assert.equal(guests.size,9);assert.equal(prices.size,2,'two booking rounds use different prices');
assert.equal(JSON.stringify(s),JSON.stringify(M.replay(events)));
console.log('PASS 18 paid shifts, 9 distinct first scenes/guests, two unique booking prices, actual first-night prepayment, checkpoint and full journal replay, legacy work unchanged');
