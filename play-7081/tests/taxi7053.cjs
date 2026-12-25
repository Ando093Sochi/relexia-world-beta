const fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
let h=fs.readFileSync(require('path').resolve(__dirname,'../index.html'),'utf8'),start=h.indexOf('const RW39=(()=>'),end=h.indexOf('</script>',start),M=vm.runInNewContext(h.slice(start,end)+';RW39',{structuredClone,window:{},console});let s=M.fresh(),events=[];
const apply=ev=>{s=M.step(s,ev);events.push(ev)},event=(t,kind,choice)=>apply(kind===undefined?{t}:{t,kind,day:s.day,choice});
for(const t of ['start330','bots','expand42','skills45','estate46','market47','ops48','scope219',...Array.from({length:9},(_,i)=>'ownership'+(250+i)),'balance419'])event(t);
event('mentor701','begin','employment705');const g=c=>event('mentor702',M.employment702View(s).id,c);
a.match(M.taxi7053Blocked(s),/трудоустройство/);g('bus');g('learn');g({name:'Тест',surname:'Герой',patronymic:'',experience:'none',role:'maid'});g('interview:check');g('accept');g('train-employer');g('schedule');g('rent');g('rest');g('start');
for(let i=0;i<3;i++){const r=M.maid705View(s,M.employment702View(s)).rooms[i].plan;const act=k=>g(i+':'+k);for(const k of ['inspect',r.checkout?'report':'protect','trash',...(r.full?['strip']:[]),'surfaces','bathroom'])act(k);if(r.full){for(const k of ['sheet','duvet','pillow'])for(let j=0;j<r.need[k];j++)act('load:'+k);act('bed')}for(const k of ['bath','face','mat'])for(let j=0;j<r.need[k];j++)act('load:'+k);act('towels');act('floor');act('supplies');act('check');}
g('audit');g('submit');g('continue');event('career7014','open','hub');event('life7017','start','calendar');
a.equal(M.taxi7053Blocked(s),'');const local=Object.keys(M.econ229Data).filter(id=>M.network269Region(id)==='adler');a.ok(local.includes('ritsa')&&local.includes('global'));
const cash=s.cash;const localRide=hotel=>apply({t:'life349',kind:'localTaxi7053',day:s.day,hotel});
localRide('global');a.equal(s.cash,cash-350);a.equal(M.taxi7053Current(s),'global');a.equal(M.life349State(s).region,'adler');a.throws(()=>M.step(structuredClone(s),{t:'life349',kind:'localTaxi7053',day:s.day,hotel:'global'}));
localRide('ritsa');a.equal(s.cash,cash-700);a.equal(M.taxi7053Current(s),'ritsa');
a.equal(M.taxi7053Quote(s,'imperial'),null);const poorer=structuredClone(s);poorer.cash=100;a.match(M.taxi7053Quote(poorer,'global').reason,/Не хватает/);
const q=M.life349Travel(s,'mountain','taxi');if(!q.ready){event('life7017','day','next')}
const before=s.cash,quote=M.life349Travel(s,'mountain','taxi');a.ok(quote.ready);apply({t:'life349',kind:'travel',day:s.day,to:'mountain',mode:'taxi'});a.equal(s.cash,before-quote.cost);a.equal(M.life349State(s).region,'mountain');a.ok(M.taxi7053Quote(s,'imperial')?.ready);
localRide('imperial');a.equal(M.taxi7053Current(s),'imperial');a.equal(M.life349State(s).region,'mountain');
const back=M.life349Travel(s,'adler','taxi');a.ok(back.ready);apply({t:'life349',kind:'travel',day:s.day,to:'adler',mode:'taxi'});a.equal(M.life349State(s).region,'adler');
a.equal(JSON.stringify(M.replay(events)),JSON.stringify(s));
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({version:1,events:events.slice(0,events.findIndex(e=>e.kind==='localTaxi7053'))}));
console.log('PASS authentic onboarding, local taxi, repeat and foreign-address rejection, low balance, Imperial and return, exact journal replay');
