const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(root,'index.html'),'utf8'),start=h.indexOf('function routine7077Scene('),end=h.indexOf('function routine7061Run(',start);
const scene=vm.runInNewContext(h.slice(start,end)+';routine7077Scene',{M:{career7014View:()=>null}});
const s={route701:{employment702:{role:'tech',finished:false}}};
let x=scene(s,{stage:'ready',off:false},null);assert.match(x.location,/Рица/);assert.equal(x.detail,'Техник');assert.notEqual(x.art,'art/p70-room.webp');
x=scene(s,{stage:'commute',off:false},{role:'booking'});assert.match(x.location,/Головной офис/);
for(const role of ['booking','marketing','purchase','accounts','legal','hr','security','director','ceo']){x=scene(s,{stage:'ready',off:false},{role});assert.match(x.location,/RELEXIA GROUP/);assert(x.key);assert(fs.existsSync(path.join(root,x.art)));assert(fs.existsSync(path.join(root,'art/live7042',x.key+'.mp4')))}
for(const role of ['admin','maid','houseman','tech','waiter','cook','spa','manager']){x=scene(s,{stage:'ready',off:false},{role});assert.match(x.location,['waiter','cook','spa'].includes(role)?/Империал/:/Рица/);assert(fs.existsSync(path.join(root,x.art)));assert(fs.existsSync(path.join(root,'art/live7042',x.key+'.mp4')))}
assert.equal(scene({},{stage:'ready'},null).location,'Выбери рабочее место');assert.equal(scene({},{stage:'ready',off:true},null).location,'Свободный день');assert.equal(scene(s,{stage:'return'},null).location,'Дорога домой');assert.equal(scene(s,{stage:'bed'},null).location,'Дома');
console.log('PASS contextual destination and existing animated art for all professions, commute, return and free day');
