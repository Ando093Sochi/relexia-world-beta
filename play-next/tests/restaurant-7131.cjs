const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),a=html.indexOf('const RW39=(()=>'),b=html.indexOf('</script>',a),M=vm.runInNewContext(html.slice(a,b)+';RW39',{structuredClone,window:{},console});(function test(M,assert){
 const copy=s=>JSON.parse(JSON.stringify(s));
 for(const hotel of ['global','lazur']){
 let s=M.replay([{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}]);
 const go=(t,k,c)=>{s=M.step(s,{t,kind:k,choice:c,day:s.day})};
 for(const [k,c] of [['office','enter'],['hotel',hotel],['arrive','yes'],['meet','yes']])go('restaurant7128',k,c);
 go('restaurant7126','terms','yes');go('restaurant7126','uniform','get');go('restaurant7128','brief','yes');
 // Reproduce an existing career-calendar save on days 16–17.
 s.route701={career7014:{phase:'hub',stats:{},history:[]},life7017:{startDay:16,closedDay:15,days:[],expenses:[],spent:0,livingDebt:0,missed:0,decision:'salary',social:null}};
 for(const day of [16,17,18]){
  s.day=day;assert.equal(M.restaurant7126View(s).canStart,true,'Assigned restaurant training on day '+day);
  const old=copy(s);delete old.restaurant7126.intro7128;if(day!==18)assert.equal(M.restaurant7126View(old).canStart,false,'Ordinary work retains weekend restriction');
  const worked=copy(s);worked.career.day=day;worked.career.shifts=1;assert.equal(M.restaurant7126View(worked).canStart,false);
  const history=copy(s);history.route701.career7014.history.push({day,pay:100});assert.equal(M.restaurant7126View(history).canStart,false);
  const independent=copy(s);independent.route701.life7017.assets={path:'independent'};assert.equal(M.restaurant7126View(independent).canStart,false);
  const pending=copy(s);pending.seasonWork53={day,paid:false};assert.equal(M.restaurant7126View(pending).canStart,false);
 }
 s.day=17;const cash=s.cash;go('restaurant7126','start','shift');assert.equal(s.restaurant7126.active.id,'waiter_buffet-D1');assert.equal(s.restaurant7126.active.day,17);assert.equal(s.cash,cash);
 }
})(M,assert);console.log('PASS assigned shifts on days 16 and 17, calendar and duplicate-pay restrictions preserved');