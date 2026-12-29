const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),a=html.indexOf('const RW39=(()=>'),b=html.indexOf('</script>',a),M=vm.runInNewContext(html.slice(a,b)+';RW39',{structuredClone,window:{},console});
for(const [n,rep] of [[0,5],[1,3],[2,3],[3,1],[4,1],[5,-2],[7,-2],[8,-5],[50,-5]]){assert.equal(M.restaurant7138Grade(n).rep,rep);assert.equal(M.restaurant7138Grade(n).training,n>=8)}
function simulate(wrong,legacy=false,hotel='lazur',direct=false){
 const log=[{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}];let s=M.replay(log);const go=(t,k,c)=>{const e={t,kind:k,choice:c,day:s.day};s=M.step(s,e);log.push(e)};
 if(direct)go('restaurant7126','select',hotel+':cook');else for(const [k,c] of [['office','enter'],['hotel',hotel],['arrive','yes'],['meet','yes']])go('restaurant7128',k,c);
 go('restaurant7126','terms','yes');go('restaurant7126','uniform','get');if(!direct)go('restaurant7128','brief','yes');go('restaurant7126','start','shift');const cash=s.cash,wage=s.restaurant7126.active.wage;
 const view=()=>M.restaurant7126View(s);const choose=(scene,correct)=>{const o=scene.options.find(o=>o.correct===correct);go('restaurant7134',scene.kind,o.id);assert.equal(s.restaurant7126.coach7134.correct,correct);go('restaurant7134','continue','ack');};
 for(let i=0;i<(direct?1:7);i++){const initial=view().scene7137;if(i===0){for(let j=0;j<wrong;j++){if(legacy){const t=view().task;go('restaurant7134','answer',String(t.opts.find(o=>!o.correct).id));go('restaurant7134','continue','ack')}else choose(initial,false)}assert.equal(s.restaurant7126.active.score7138?.errors||0,wrong)}
 choose(initial,true);for(let j=1;j<=2;j++)choose(view().scene7137,true);
 if(!direct&&i===3){assert.equal(s.restaurant7126.active.score7138.errors,wrong);s=M.replay(log);assert.equal(s.restaurant7126.active.score7138.errors,wrong)}
 go('restaurant7126',direct||i===6?'close7138':'close','finish');
 }
 const r=s.restaurant7126.review7138;assert.equal(r.errors,wrong);assert.equal(r.pay,wage);assert.equal(s.cash,cash+wage);assert.equal(r.rep,M.restaurant7138Grade(wrong).rep);assert.equal(r.repAfter,70+r.rep);assert.equal(r.tasks,direct?1:7);assert.equal(r.correct,direct?3:21);assert.deepEqual(M.replay(log).restaurant7126.review7138,r);
 assert.throws(()=>M.step(s,{t:'restaurant7126',kind:'close7138',choice:'finish',day:s.day}));go('restaurant7134','reviewAck7138','ack');
 if(wrong>=8){assert(view().pending7138);const q=view().remedial7138;assert(q);go('restaurant7134','remedial7138',q.options.find(o=>!o.correct).id);go('restaurant7134','continue','ack');assert(view().pending7138);go('restaurant7134','remedial7138',q.options.find(o=>o.correct).id);go('restaurant7134','continue','ack');assert.equal(s.restaurant7126.review7138.trainingPassed,true)}
 assert.equal(view().pending7138,false);assert.equal(s.cash,cash+wage);assert.equal(s.restaurant7126.reputation7138,r.repAfter);assert.equal(M.replay(log).cash,s.cash);
}
simulate(0);simulate(4);simulate(9,true);simulate(2,false,'global',true);
console.log('PASS grade boundaries, legacy mistakes, one payout, ordinary and buffet review, remediation and replay');