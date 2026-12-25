const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {sceneFor,themes,exact}=require('../story-scene7066.js'),root=path.join(__dirname,'..');
for(const [asset] of Object.values(themes))assert(fs.existsSync(path.join(root,'art',asset)),asset);
for(const [id,key] of Object.entries(exact))assert.equal(sceneFor({id,who:'lexi'}).key,key,id);
assert.equal(sceneFor({id:'life.lens'}).asset,'p70-lens7065.webp');
assert.equal(sceneFor({id:'life.day'}).key,'phone');
assert.equal(sceneFor({id:'guided701.tomorrow',who:'lexi',title:'Дождаться смены',phone:true,text:'звонит Лекси',shifts:4}).asset,'day7071-lexi.webp');
assert.equal(sceneFor({id:'life.plan',who:'relex'}).asset,'day7071-relex.webp');
assert.equal(sceneFor({who:'lexi',place:2,shifts:4}).key,'mentors');
assert.equal(sceneFor({who:'relex',place:2,shifts:4}).key,'mentors');
assert.equal(sceneFor({id:'scale.ost'}).asset,'ost-overview.webp');
assert.equal(sceneFor({id:'heritage.end',who:'relex'}).key,'final');
assert.equal(sceneFor({id:'gen.house',who:'lexi'}).key,'home');
assert.equal(sceneFor({id:'big.model',who:'lexi'}).key,'bank');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),r=fs.readFileSync(path.join(root,'resort70.js'),'utf8');
for(const file of ['story-scene7066.js','motion7066.js','motion7066.css']){assert(html.includes(file+'?v='+(file==='motion7066.css'?'7066':'7072')));assert(sw.includes(file+'?v='+(file==='motion7066.css'?'7066':'7072')))}
assert(r.includes('if(offer)'));assert(r.includes('body.dataset.foundation'));
console.log('PASS contextual scenes, exact mappings, approved hotel photos, release wiring');
const vm=require('node:vm');
const start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start);
const instrument=html.slice(start,end).replace(" const metrics=['trust','sympathy','respect','closeness','romance','resentment'];"," globalThis.__sceneAudit=events; const metrics=['trust','sympathy','respect','closeness','romance','resentment'];");
const context={structuredClone,window:{},console};vm.runInNewContext(instrument+';RW39',context);
let variants=0,answers=0;const ev=context.__sceneAudit;
const {responseLines}=require('../story-scene7066.js');
for(const e of ev)for(const v of e.variants){variants++;const s=sceneFor({id:e.id,title:e.title,who:e.people[0],text:v.lines.join(' '),phone:e.phone});assert(fs.existsSync(path.join(root,'art',s.asset)),e.id);for(const o of v.options){answers++;assert(o.label&&o.label.trim());assert(typeof o.result==='function'||(typeof o.result==='string'&&o.result.trim()),e.id+' '+o.id);if(typeof o.result==='string'){const shown=responseLines({id:e.id,choice:o.id,result:o.result}).join('\n');if(e.id==='life.plan'){const expected={career:/предложения смен/,business:/Сергеем/,travel:/Артём.*горы/,people:/перил.*набережной/,wait:/не торопись/i};assert.match(shown,/^Релекс · /);assert.match(shown,expected[o.id]);}else assert(shown.includes(o.result),e.id+' native result');}}}
assert.equal(ev.length,579);assert.equal(variants,775);assert.equal(answers,1583);
console.log('PASS '+ev.length+' scenes, '+variants+' variants and '+answers+' choices have valid artwork and recorded outcomes');
