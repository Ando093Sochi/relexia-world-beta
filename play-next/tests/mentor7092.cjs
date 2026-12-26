const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),M=require('../story-scene7066.js');
const source={title:'Предложение Сергея',lines:['Сергей · Прими задачу.'],people:['sergey'],options:[{id:'sergey',label:'Ответить Сергею'}],result:'Сергей · Жду отчёт.',choice:'sergey'};
for(const id of ['guided701.promotion','money.growth','self.career','extra8.study','big.open','extra9.manager','dark.offer','extra10.snow','again.improve','extra11.boss','scale.manage','extra12.network','price.delegate','extra13.latecall','heritage.mentor']){
 const raw={...source,id},before=JSON.stringify(raw),shown=M.mentorScene7092(raw),shot=M.sceneFor({id,who:shown.people[0],title:shown.title,text:shown.lines.join('\n')});
 assert.equal(JSON.stringify(raw),before);assert.equal(shown.options[0].id,'sergey');assert.equal(shown.choice,'sergey');assert.ok(['lexi','relex'].includes(shown.people[0]));assert(!/Сергей|Сергею|Сергея/.test(JSON.stringify([shown.title,shown.lines,shown.options[0].label,shown.result])));assert.notEqual(shot.asset,'story81-sergey.webp');assert(fs.existsSync(path.join(root,'art',shot.asset)));assert(!M.responseLines(raw).join('\n').includes('Сергей ·'));
}
const friend={id:'friends.sergey',...source};assert.deepEqual(M.mentorScene7092(friend),friend);assert.equal(M.sceneFor({id:friend.id,who:'sergey'}).asset,'story81-sergey.webp');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');for(const [fn,next,mentor] of [['guide708Marketing','guide709Purchase','Релекс'],['guide709Purchase','guide7010Accounts','Релекс'],['guide7010Accounts','guide7011Legal','Лекси']]){
 const part=html.slice(html.indexOf('function '+fn+'(){'),html.indexOf('function '+next+'(){'));
 assert.match(part,new RegExp('office7075-mentor7092-'));assert(part.includes("n('b','','"+mentor+"')"));
}
for(const id of ['booking','marketing','purchase','finance']){const k='office7075-mentor7092-'+id;assert(fs.statSync(path.join(root,'art',k+'.webp')).size>30000);const mp=fs.readFileSync(path.join(root,'art/live7042',k+'.mp4'));assert(mp.length>50000);assert(mp.indexOf(Buffer.from('moov'))<mp.indexOf(Buffer.from('mdat')))}
console.log('PASS mentor display for historical and future career quests, native ids/records untouched, actual colleague conversation retained, new office art and silent motion loops present');
