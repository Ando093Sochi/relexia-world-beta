const assert=require('node:assert/strict'),fs=require('fs'),P=require('../story-scene7066.js');
const html=fs.readFileSync(require.resolve('../index.html'),'utf8'),js=fs.readFileSync(require.resolve('../resort70.js'),'utf8'),live=fs.readFileSync(require.resolve('../live-scenes7042.js'),'utf8');
assert.equal(P.sceneFor({id:'gen.school',variant:'mentor',text:'Никита · Мне бы выбрать направление обучения.'}).asset,'nikita7117.webp');
assert.match(P.responseLines({id:'gen.school',variant:'mentor',choice:'plan',result:'Реальный курс доступен в разделе обучения.'})[0],/^Никита · /);
for(const [id,choice,who] of [['canceltrip','cancel','Артём'],['cancelcare','cancel','Лекси'],['school','enroll','Лекси'],['school','materials','Лекси'],['school','later','Лекси'],['books','buy','Лекси'],['books','later','Лекси'],['lesson','pay','Релекс'],['lesson','later','Релекс'],['project','review','Релекс']])assert(P.responseLines({id:'extra14.'+id,choice,result:'Нативный результат'})[0].startsWith(who+' · '));
for(const file of ['nikita7117','nikita7117-pov']){assert(fs.existsSync(require.resolve('../art/'+file+'.webp')));assert(fs.existsSync(require.resolve('../art/live7042/'+file+'.mp4')));assert(live.includes(file));}
assert(js.includes("fit!=='basic')return {...selected,asset:'nikita7117-pov.webp'"));
assert.match(html,/familySteps\.length\?familySteps/);assert.match(html,/care7074Hub\('rest',lifeStory\)/);assert.match(html,/Отменить план поездки/);assert.match(html,/Отменить обещание/);
console.log('PASS family7117: 12 contextual replies, art pair and motion, direct plan actions');
