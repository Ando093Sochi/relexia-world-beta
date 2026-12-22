const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const html=fs.readFileSync('play/index.html','utf8'),start=html.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(html.slice(start,html.indexOf('</script>',start))+';RW39',{structuredClone,console,window:{}})
function start701(){
 const events='start330 bots expand42 skills45 estate46 market47 ops48 scope219 ownership250 ownership251 ownership252 ownership253 ownership254 ownership255 ownership256 ownership257 ownership258 balance419'.split(' ').map(t=>({t}))
 const s=M.replay(events)
 const doIt=e=>{M.step(s,e);events.push(e)}
 const op=(t,kind,p={})=>doIt({t,kind,day:s.day,...p})
 const mentor=(kind,choice)=>op('mentor701',kind,{choice})
 const pick=(id,choice)=>{const v=M.foundationView(s).available.find(x=>x.id===id);a.ok(v,id);op('story449','choose636',{id,variant:v.variant,choice:choice||v.options[0].id})}
 mentor('begin','guest')
 return {events,s,doIt,op,mentor,pick}
}
test('70.1 first appointment, skipped day and historical fold',()=>{
 const {s,events,op,mentor,pick,doIt}=start701()
 const early=()=>{for(const t of ['shift44','shift441','shift529','hotel519','hire43','biz379','team87','work61','career112'])a.throws(()=>M.step(structuredClone(s),{t,day:s.day,role:'admin'}),/наставника/)}
 early();mentor('welcome','hello');pick('life.arrival','new');mentor('keys','verify')
 op('life349','sleep');pick('life.keys','walk');op('life349','explore',{kindOf:'walk'});pick('life.city');pick('life.lens','pass');pick('life.day')
 op('story449','personal632',{id:'arrival',choice:'leave'})
 op('personal399','start');op('personal399','study',{id:'service'})
 mentor('practice','clean');mentor('interview','accept');op('journey330','choose',{path:'team'})
 early();doIt({t:'day'});pick('life.plan','career')
 a.equal(M.route701(s),'shift');doIt({t:'day'});early()
 mentor('missed','again');early();doIt({t:'day'});a.equal(M.route701(s),'shift')
 a.equal(s.route701.contacts.marina,false);a.equal(s.route701.contacts.artem,false)
 a.deepEqual(M.replay(events),s)
})
