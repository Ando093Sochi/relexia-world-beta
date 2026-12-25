const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const h=fs.readFileSync(require('path').resolve(__dirname,'../index.html'),'utf8'),start=h.indexOf('const RW39=(()=>'),end=h.indexOf('</script>',start),M=vm.runInNewContext(h.slice(start,end)+';RW39',{structuredClone,window:{},console});
const base=['start330','bots','expand42','skills45','estate46','market47','ops48','scope219',...Array.from({length:9},(_,i)=>'ownership'+(250+i)),'balance419'].map(t=>({t}));
for(const role of ['admin','maid','houseman','tech']){
 const log=[...base,{t:'mentor701',kind:'begin',choice:'employment705',day:1}]
 const add=(kind,choice)=>{log.push({t:'mentor702',day:1,kind,choice});return M.replay(log)}
 add('001','walk');add('002','earn');add('004',{name:'Иван',surname:'Яшин',patronymic:'',role,experience:'none'})
 const cash=add('005','interview:check').cash
 const legacy=add('012','accept');assert(!legacy.route701.employment702.desk7072);log.pop()
 for(const [kind,choice] of [['012','tour-desk7072'],['012A','tour'],['013','enter'],['014','room'],['015','inspect'],['016','work'],['017','train-employer'],['018','wrong']]){
  assert.equal(M.employment702View(M.replay(log)).id,kind)
  assert.equal(add(kind,choice).cash,cash)
 }
 let s=M.replay(log);assert.equal(M.employment702View(s).id,'018')
 assert(s.route701.employment702.feedback.length>20)
 assert.equal(M.employment702View(add('018','correct')).id,'019')
 s=add('019','schedule');assert.equal(s.cash,cash);assert.equal(M.employment702View(s).id,'020')
}
console.log('PASS 4 professions, legacy accept, optional tour, free employer training, retry and schedule after replay')
