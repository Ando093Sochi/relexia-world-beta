const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const root=path.join(__dirname,'..'),C=require('../city7049.js'),h=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const x={day:13,career:{day:13,shifts:0},life349:{homeDay:13,routine7061:{day:13,stage:'ready',minute:520}},route701:{life7017:{social:{visit7024:{day:13,minute:490}}},career7014:{phase:'work',shift:{day:13,timeline7047:{elapsed:35}},history:[]}}};
assert.equal(C.clock(x),575);
const before=JSON.stringify(x);C.profile(x);assert.equal(JSON.stringify(x),before);
x.route701.career7014.shift.timeline7047.elapsed=480;x.route701.career7014.phase='result';x.career.shifts=1;
assert.equal(C.clock(x),1020);
delete x.route701.life7017.social.visit7024;x.route701.career7014.history.push({day:13,pay:1908,timing:{elapsed:480}});x.route701.career7014.phase='hub';x.route701.career7014.shift=null;
assert.equal(C.clock(x),1020);
x.life349.routine7061={day:13,stage:'dinner',minute:1040};assert.equal(C.clock(x),1040);
x.route701.life7017.social.visit7024={day:13,minute:1220};assert.equal(C.clock(x),1220);
x.health7092={day:13,lost:45};assert.equal(C.clock(x),1265);
const art=vm.runInNewContext(h.slice(h.indexOf('const hotel7078Roles='),h.indexOf('function guide706Office(){'))+';({career7095Scene,hotel7078Dialogue})');
for(const [role,title,key] of [['maid','Перчатки','maid-cart'],['maid','Пакеты для мусора','maid-cart'],['maid','Новые покрывала','maid-linen'],['houseman','Проверка ведёр','houseman-cart'],['waiter','Подносы','waiter-stock'],['cook','Хлеб для шведской линии','cook-stock'],['spa','Косметические наборы','spa-linen']]){
 const q={title,short:'fallback',facts:[]};
 assert.equal(art.career7095Scene(role,q),'hotel7097-'+key);assert.notEqual(art.hotel7078Dialogue(role,q).context,'fallback');
 for (const rel of ['art/hotel7097-'+key+'.webp','art/live7042/hotel7097-'+key+'.mp4'])assert(fs.statSync(path.join(root,rel)).size>20000);
}
assert(h.includes("window.dispatchEvent(new Event('rw-city-clock7104'))"));
assert(h.includes("window.addEventListener('rw-city-clock7104',refreshCityClock7104)"));
const cityVersion=h.match(/city7049\.js\?v=\d+/)?.[0];assert(cityVersion&&sw.includes(cityVersion));
console.log('PASS exact shift clock including result and saved history, later routine/social time, health offset, contextual art and dialogue; read-only projection, same journal.')
