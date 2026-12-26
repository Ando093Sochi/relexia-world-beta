const fs=require('fs'),vm=require('vm'),a=require('assert/strict');let h=fs.readFileSync(require('path').resolve(__dirname,'../index.html'),'utf8'),start=h.indexOf('const RW39=(()=>'),end=h.indexOf('</script>',start),M=vm.runInNewContext(h.slice(start,end)+';RW39',{structuredClone,window:{},console});let s=M.fresh(),events=[];
const e=(t,kind,choice)=>{const ev=kind===undefined?{t}:{t,kind,day:s.day,choice};s=M.step(s,ev);events.push(ev)};
for(const t of ['start330','bots','expand42','skills45','estate46','market47','ops48','scope219',...Array.from({length:9},(_,i)=>'ownership'+(250+i)),'balance419'])e(t);
e('mentor701','begin','employment705');const g=c=>e('mentor702',M.employment702View(s).id,c);
g('bus');g('learn');g({name:'Тест',surname:'Герой',patronymic:'',experience:'none',role:'maid'});g('interview:check');g('accept');g('train-employer');g('schedule');g('rent');g('rest');g('start');
for(let i=0;i<3;i++){const r=M.maid705View(s,M.employment702View(s)).rooms[i].plan;const act=k=>g(i+':'+k);for(const k of ['inspect',r.checkout?'report':'protect','trash',...(r.full?['strip']:[]),'surfaces','bathroom'])act(k);if(r.full){for(const k of ['sheet','duvet','pillow'])for(let j=0;j<r.need[k];j++)act('load:'+k);act('bed')}for(const k of ['bath','face','mat'])for(let j=0;j<r.need[k];j++)act('load:'+k);act('towels');act('floor');act('supplies');act('check');}
g('audit');g('submit');g('continue');e('career7014','open','hub');e('life7017','start','calendar');
const l=(kind,choice)=>e('life7017',kind,choice),career=(kind,choice)=>e('career7014',kind,choice),v=()=>M.life7017SocialView(s),c=()=>v().colleague;
const advance=()=>{do{l('day','next')}while(!M.life7017DayAllowed(s,'maid'))};
function shift(good){career('start','daily17:maid');const sh=M.career7014View(s).shift;for(const q of sh.plan){const score=r=>r.rep-r.risk*10;const choices=q.choices.slice().sort((a,b)=>good?score(b)-score(a):score(a)-score(b));career('choose',q.id+':'+choices[0].id)}career('submit','finish');career('hub','hub')}
advance();shift(false);a.equal(c().quality,'risk');a.equal(c().trust,35);const id=c().id,cash=s.cash; l('colleague7045',id+'|dismiss');a.equal(c().trust,23);a.equal(c().done,true);a.equal(s.cash,cash);a.throws(()=>l('colleague7045',id+'|team'));a.equal(v().contacts.filter(p=>p.id===id).length,1);
advance();shift(true);a.equal(c().quality,'good');a.match(c().speech,/В прошлый раз/);l('colleague7045',id+'|team');a.equal(c().trust,32);a.equal(c().done,true);
advance();shift(true);l('colleague7045',id+'|team');a.equal(c().trust,41);const p=v().contacts.find(p=>p.id===id);a.equal(p.friendOnly,true);a.equal(p.romance,false);a.equal(p.messenger.dialogue.kind,'friend');a.equal(p.messenger.dialogue.canInvite,true);
const beforeInvite=events.slice();
l('social:dialogueInvite',id+'|weekend:cafe');const future=structuredClone(s),futureEvents=events.slice();a.equal(v().contacts.find(p=>p.id===id).appointment.type,'friend');const day=v().contacts.find(p=>p.id===id).appointment.day;while(s.day<day)l('day','next');const contact=v().contacts.find(p=>p.id===id);a.equal(contact.messenger.dialogue.plan.due,true);a.equal(contact.messenger.dialogue.plan.canVisit,true);

const base=structuredClone(s),startEvents=events.slice(),balance=s.cash;
// Before a weekday's shift, cancellation is allowed, but ordinary chat is not.
while(M.life7017View(future).dayKind==='work'&&M.life7017SocialView(future).worked){M.step(future,{t:'life7017',day:future.day,kind:'day',choice:'next'});}
a.equal(M.life7017SocialView(future).available,false);
const cancelCash=future.cash,cancelDay=future.day;M.step(future,{t:'life7017',day:cancelDay,kind:'social:cancelDate',choice:id+'|cancel'});
a.equal(future.cash,cancelCash);a.equal(M.life7017SocialView(future).contacts.find(x=>x.id===id).appointment,undefined);
a.throws(()=>M.step(future,{t:'life7017',day:cancelDay,kind:'social:cancelDate',choice:id+'|cancel'}));

function act(ch){l('social:visit',ch);return v().visit}
l('social:startVisit51',id);
a.equal(v().visit.phase,'budget');
a.equal(v().visit.choices.filter(c=>c.id.startsWith('budget:')).length,3);
act('budget:600');a.equal(s.cash,balance);a.equal(v().visit.budget7051,600);
act('walk');act('warm');act('order:coffee');act('separate');
let visit=v().visit;a.equal(visit.phase,'talk');a.ok(visit.choices.some(x=>x.id==='share'));a.ok(visit.talk7051);
act('share');a.equal(v().visit.turns7051.length,1);a.ok(v().visit.turns7051[0].reply);
act('order:cake');a.equal(v().visit.own,510);
act('listen');act('listen');a.equal(v().visit.phase,'bill');
a.equal(v().visit.choices.find(x=>x.id==='payAll').allowed,false);
act('payOwn');a.equal(s.cash,balance-510);
a.equal(v().visit.choices.find(x=>x.id==='cab').allowed,false);
act('escort');const beforeFarewell=structuredClone(s);act('byeWarm');
const last=v().lastVisit,updatedContact=v().contacts.find(c=>c.id===id);
a.equal(last.paid,510);a.equal(last.transport,0);a.equal(v().outing.hour,'16:53');a.equal(v().outing.period,1);a.equal(last.turns7051.length,3);a.ok(updatedContact.visitMemory7051);a.equal(updatedContact.affection,0);
a.deepEqual(JSON.parse(JSON.stringify(M.replay(events))),JSON.parse(JSON.stringify(s)));
let failed=structuredClone(base);const f=(ch)=>M.step(failed,{t:'life7017',day:failed.day,kind:'social:visit',choice:ch});
M.step(failed,{t:'life7017',day:failed.day,kind:'social:startVisit51',choice:id});
f('budget:flex');f('walk');f('rude');f('skip');f('no');f('phone');
a.equal(M.life7017SocialView(failed).visit.phase,'bill');f('payOwn');f('escort');
a.match(M.life7017SocialView(failed).lastVisit.notice,/самостоятельно|сама|сам/);
const old=structuredClone(base);M.step(old,{t:'life7017',day:old.day,kind:'social:startVisit',choice:id});a.equal(M.life7017SocialView(old).visit.phase,'depart');a.equal(M.life7017SocialView(old).visit.budget7051,undefined);
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({beforeInvite,futureEvents,beforeVisit:startEvents,activeVisit:[...startEvents,{t:'life7017',day:base.day,kind:'social:startVisit51',choice:id}],complete:events,contact:id}));
console.log('PASS cancellation before shift, actual visit budget, dialogue, costs, split, replay');
