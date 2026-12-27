const assert=require('node:assert/strict'),P=require('../story-scene7066.js');
const groups={
 'again.morning':['past','now'],'again.want':['restore','career','new','manage','units','invest','solo'],
 'again.offer':['ritsa','nairi','imperial','don'],'again.terms':['practice','pass'],
 'again.improve':['practice','solo'],'again.regions':['compare','land'],'again.meeting':['revise','work'],
 'again.report':['flow','people'],'again.next':['network','build','invest','later'],'again.end':['grow','hold','life'],
 'scale.route':['dev','chain','invest','chief','family','travel','reset'],'scale.end':['dev','chain','invest','chief','family','travel','reset']
};
for(const [id,choices] of Object.entries(groups)){const replies=new Set();for(const choice of choices){const h={id,choice,result:'Нативный результат · RC',variant:'base'},before=JSON.stringify(h),lines=P.responseLines(h);assert.match(lines[0],/^(Лекси|Релекс|Виктор|Артём|Денис) · /);assert(lines.includes(h.result));assert(!replies.has(lines[0]),id+':'+choice);replies.add(lines[0]);assert.equal(JSON.stringify(h),before)}}
for(const [id,choice,action,variant] of [['again.want','career','work'],['again.want','invest','bank'],['again.ties','job','work','work'],['again.terms','pass','walk'],['again.meeting','work','work'],['again.report','people','work'],['again.next','invest','bank'],['scale.route','chain','network'],['scale.route','invest','bank'],['scale.route','chief','work'],['scale.route','family','messages'],['scale.route','reset','gig']])assert(P.responseActions7095({id,choice,variant},[]).includes(action));
assert.match(P.responseLines({id:'again.home',choice:'solo',variant:'friend',result:'Марина не настаивает.'})[0],/^Марина · /);
assert.equal(P.sceneFor({id:'again.home',choice:'solo',variant:'friend'}).asset,'mobile7120.webp');
assert.equal(P.sceneFor({id:'again.regions',choice:'compare'}).asset,'call7093-artem-detail.webp');
console.log('PASS distinct late replies and native receipts, branch-specific direct actions and actual conversation scene');
