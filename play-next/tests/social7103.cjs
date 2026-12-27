const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),src=fs.readFileSync(path.join(root,'index.html'),'utf8'),start=src.indexOf('const RW39=(()=>'),end=src.indexOf('</script>',start),M=vm.runInNewContext(src.slice(start,end)+';RW39',{structuredClone,window:{},console});
const journal=JSON.parse(fs.readFileSync(process.argv[2])).snapshots.afterFinale.events;
const s=M.replay(journal),v=M.foundationView(s),pick=(id,choice)=>{const a=v.available.find(x=>x.id===id);assert(a,id);return M.step(structuredClone(s),{t:'story449',kind:'choose636',day:s.day,id,variant:a.variant,choice})};
const gift=v.available.find(x=>x.id==='extra7.gift');assert(gift?.options.some(o=>o.id==='yes'));const original=JSON.stringify(s),paid=pick('extra7.gift','yes'),declined=pick('extra7.gift','pass');
assert.equal(s.cash-paid.cash,180);assert.equal(s.cash,declined.cash);assert.equal(JSON.stringify(s),original);assert.throws(()=>M.step(paid,{t:'story449',kind:'choose636',day:s.day,id:gift.id,variant:gift.variant,choice:'yes'}));
const S=require('../story-scene7066.js');
for(const [id,asset] of [['extra7.film','social7103-cinema'],['extra7.dinner','social7103-kitchen'],['extra7.plans','story81-road'],['extra7.help','story81-bills'],['extra7.photo','pier7102-group']]){
  assert.equal(S.sceneFor({id,choice:'yes'}).asset,asset+'.webp');assert.equal(S.sceneFor({id,choice:'pass'}).asset,'mobile7120.webp');
  const h={id,choice:'yes',result:'Native'};assert.match(S.responseLines(h)[0],/^(Марина|Анна|Артём|Денис) · /);assert.equal(S.responseLines(h).at(-1),'Native');
  assert(fs.statSync(path.join(root,'art',asset+'.webp')).size>50000);assert(fs.statSync(path.join(root,'art/live7042',asset+'.mp4')).size>50000);
}
const yes=pick('sea.invite','yes');assert(M.foundationView(yes).available.some(e=>e.id==='sea.date'));const moved=pick('friends.invite','yes');assert(Object.values(M.foundationView(moved).promises).some(p=>p.status==='open'&&/маяка/.test(p.title)));
assert.match(src,/phonePending=\{title:o\.label/);assert.match(src,/const next=M\.step\(structuredClone\(fresh\)/);assert.match(src,/rw103Focus='story-'\+p\.id/);assert.match(src,/ride637\(target,'sea\.date'\)/);
console.log('PASS phone social: gift price from detached native event, cancel and duplicate semantics, explicit invitation and promise, contextual replies, art/clip files, legacy response focus');
