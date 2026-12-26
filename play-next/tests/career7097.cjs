const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),h=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const x=vm.runInNewContext(h.slice(h.indexOf('const hotel7078Roles='),h.indexOf('function guide706Office(){'))+';({career7095Scene,hotel7078Dialogue,career7097Title})');
const tests=[['maid','Ревизия бельевой','maid-linen','Бельевая'],['maid','Шампунь после группы','maid-cart','Коридор · тележка горничной'],['tech','Аварийный котёл','tech-boiler','Техническое помещение'],['tech','Кабель для гостевого ТВ','tech-tv','Гостевой номер · проверка ТВ'],['houseman','Проверка тележек','houseman-cart','Бельевая · проверка тележек'],['waiter','Чашки завтрака','waiter-stock','Ресторан · сервировка'],['cook','Молоко для завтрака','cook-stock','Кухня · проверка запасов'],['spa','Халаты в SPA','spa-linen','SPA · зона выдачи текстиля']];
const live=fs.readFileSync(path.join(root,'live-scenes7042.js'),'utf8');
for(const [role,title,asset,place] of tests){
 const key='hotel7097-'+asset,q={title,short:'Проверка',facts:[]};
 assert.equal(x.career7095Scene(role,q),key);
 assert.equal(x.hotel7078Dialogue(role,q,null).place,place);
 for(const rel of ['art/'+key+'.webp','art/live7042/'+key+'.mp4']){
  assert(fs.statSync(path.join(root,rel)).size>20000,rel);assert(sw.includes('./'+rel),rel+' missing from PWA');
 }
 assert(live.includes(key),key+' missing from motion allowlist');
}
const straps={id:'h7015_houseman_20',title:'Заявка на плечевые ремни',short:'Ремни тележек износились.',facts:[]};
assert.equal(x.career7097Title(straps),'Крепёжные ремни тележек');assert.equal(x.career7095Scene('houseman',straps),'hotel7097-houseman-cart');
assert.equal(x.career7095Scene('tech',{title:'Сервисный инструмент',facts:[]}), 'hotel7078-tech');
assert.equal(x.career7095Scene('admin',{title:'Ранний заезд',facts:[]}), 'desk7073-check');
assert.match(h,/Проверка заявки: /);
console.log('PASS 8 contextual career illustrations, motion loops, truthful locations, original fallback preserved');
