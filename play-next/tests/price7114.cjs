const assert=require('node:assert/strict'),P=require('../story-scene7066.js');
const groups={overload:['review','life'],health:['rest','work','travel'],delegate:['team','self','pause'],friends:['listen','later','distance'],offer:['study','pass'],conflict:['work','boundary','release'],home:['keep','improve','save'],betrayal:['clarify','talk','pause'],rest:['off','trip','work'],truth:['honest','space'],audit:['start','skip'],community:['inspect','pass'],priority:['balance','family','delegate','career','travel','reset'],end:['next']};
let count=0;
for(const [id,choices] of Object.entries(groups)){
 const seen=new Set();
 for(const choice of choices){
 const h={id:'price.'+id,choice,result:'Нативный результат · RC',variant:'base'},before=JSON.stringify(h),lines=P.responseLines(h);
 assert.match(lines[0],/^(Лекси|Релекс|Артём|Денис) · /);assert(lines.includes(h.result));assert(!seen.has(lines[0]),id);seen.add(lines[0]);assert.equal(JSON.stringify(h),before);count++;
 }
}
assert.match(P.responseLines({id:'price.truth',variant:'family',choice:'honest',result:'Отношения сохранены'})[0],/^Марина · /);
assert.match(P.responseLines({id:'price.friends',variant:'strain',choice:'listen',result:'Разговор сохранён'})[0],/^Артём · Спасибо/);
for(const [id,choice,actions] of [['rest','trip',['travel']],['rest','work',['work','gig']],['health','travel',['travel','walk']],['home','improve',['housing']],['priority','career',['work','study']],['priority','travel',['travel']],['audit','skip',[]],['offer','pass',[]]])assert.deepEqual(P.responseActions7095({id:'price.'+id,choice},[]),actions);
assert.match(P.sceneFor({id:'price.promise',who:'artem',choice:'own',variant:'independent'}).asset,/story81-artem/);
console.log('PASS',count,'individual replies; conditional speakers; exact direct actions; preserved native receipts');
