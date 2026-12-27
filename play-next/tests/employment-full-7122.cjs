const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const h=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),start=h.indexOf('const RW39=(()=>'),end=h.indexOf('</script>',start),M=vm.runInNewContext(h.slice(start,end)+';RW39',{structuredClone,window:{},console});
const base=['start330','bots','expand42','skills45','estate46','market47','ops48','scope219',...Array.from({length:9},(_,i)=>'ownership'+(250+i)),'balance419'].map(t=>({t}));
const roles=['admin','maid','houseman','tech'];
const report=[];
for(const role of roles){
 const log=[...base,{t:'mentor701',kind:'begin',choice:'employment706',day:1}];
 let s=M.replay(log),initial=s.cash;const step=(kind,choice)=>{assert.equal(M.employment702View(s)?.id,kind,role+' '+kind);const e={t:'mentor702',day:s.day,kind,choice};s=M.step(s,e);log.push(e);return s;};
 const seq=[['001','walk'],['002','learn'],['003','form'],['004',{name:'Алексей',surname:'Соколов',patronymic:'',experience:'none'}],['005','learn']];
 for(const [id,c] of seq)step(id,c);
 // Failed interview must remain blocked, then a successful retry unlocks vacancies.
 for(const [id,c] of [['006','give'],['007','argue'],['008','hide'],['009','confirm']])step(id,c);
 assert.equal(M.employment702View(s).score,0);
 assert.throws(()=>M.step(structuredClone(s),{t:'mentor702',day:s.day,kind:'010',choice:'vacancies'}));
 step('010','retry');
 for(const [id,c] of [['006','check'],['007','technician'],['008','reconcile'],['009','private'],['010','vacancies'],['011',role],['012','tour-desk7072'],['012A','tour'],['013','enter'],['014','room'],['015','inspect'],['016','work'],['017','train-employer'],['018','wrong'],['018','correct'],['019','schedule']])step(id,c);
 assert.equal(s.cash,initial,'No fees before accommodation');
 step('020','rent');const rent=M.employment702View(s).cost;
 assert.equal(s.cash,initial-rent);step('020','rest');step('021','start');
 assert.equal(M.employment702View(s).id,'022');
 const cash=s.cash,action=c=>{step('022',c);assert.equal(s.cash,cash,'No early payment');assert.equal(M.employment702View(s).feedback,'',role+' '+c);};
 if(role==='admin'){
  const p=M.admin441Plan(s),out=p.departing.room;
  for(const a of ['settle:'+(p.departing.total-p.departing.paid),'checkout:'+out,'clean:'+out,'confirm:'+out])action(a);
  for(const [i,g] of p.requests.entries()){const room=i===0?out:p.rooms[2].id;for(const a of ['book:'+g.id+':'+room,'identity:'+g.id,'pay:'+g.id+':'+g.balance,'key:'+g.id+':'+room])action(a);}
 }else if(role==='tech'){
  const p=M.tech444Plan(s,'ritsa'),contractor=p.contractors.find(q=>q.qualified&&q.price<=p.limit);
  for(const a of ['inspect:A','isolate:A','notify:A','diagnose:A:external','approve:A:'+contractor.id,'call:A','service:A','verify:A','close:A'])action(a);
  for(const id of ['B','C'])for(const a of ['inspect:'+id,'diagnose:'+id+':local','repair:'+id,'verify:'+id,'close:'+id])action(a);
 }else if(role==='maid'){
  const rooms=M.maid705View(s,s.route701.employment702).rooms;
  for(const [i,r] of rooms.entries()){
   const p=r.plan;action(i+':inspect');for(const [k,v] of Object.entries(p.need))for(let j=0;j<v;j++)action(i+':load:'+k);
   for(const a of r.required.filter(k=>k!=='inspect').concat('check'))action(i+':'+a);
  }
 }else{
  const p=M.house442Plan(s);let location='stock';const go=to=>{to=String(to);if(location!==to){action('go:'+to);location=to}};
  for(const t of p.tasks){go('stock');for(const [k,n] of Object.entries(t.items))if(n)action('load:'+k+':'+n);go(t.floor);action('deliver:'+t.id);}
  go(p.dirty.floor);action('pickup:'+p.dirty.room);go('laundry');action('return');go('stock');
 }
 action('audit');const expected=M.employment702View(s).pay;step('022','submit');assert.equal(M.employment702View(s).id,'023');
 const paid=M.employment702View(s).paid;assert(paid>0);assert.equal(paid,expected);assert.equal(s.cash,cash+paid);assert.throws(()=>M.step(structuredClone(s),{t:'mentor702',day:s.day,kind:'022',choice:'submit'}));
 step('023','continue');assert.equal(M.employment702View(s),null);
 assert.equal(JSON.stringify(s),JSON.stringify(M.replay(log)));report.push({role,paid,rent,events:log.length-base.length});
}
const old=[...base,{t:'mentor701',kind:'begin',choice:'employment705',day:1},{t:'mentor702',day:1,kind:'001',choice:'walk'},{t:'mentor702',day:1,kind:'002',choice:'learn'}];
assert.equal(M.employment702View(M.replay(old)).id,'004');
console.log(JSON.stringify(report));console.log('PASS all 4 complete employment paths, quiz retry, wrong practice, native salary once, replay and old journals');
