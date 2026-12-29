const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const mapping=html.match(/function restaurant7135Scene[^\n]+/)[0],scene=Function(mapping+';return restaurant7135Scene')();
for(let i=1;i<=8;i++){const id='waiter_alacarte-D'+i,key='restaurant7139-lazur-alacarte-d'+i;
 assert.equal(scene('lazur',id),key);assert.equal(scene('global',id),null);
 const data=fs.readFileSync(path.join(root,'art',key+'.webp'));assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');assert.ok(data.length>10000);assert.ok(sw.includes('./art/'+key+'.webp'));
 assert.equal(scene('lazur','waiter_buffet-D'+i),'restaurant7136-lazur-buffet-d'+i);
}
for(let i=1;i<=4;i++)assert.equal(scene('global','waiter_buffet-D'+i),'restaurant7135-global-buffet-d'+i);
assert.ok(html.includes("restaurant7134Demo(root,t,a,x.hotel)"));assert.ok(html.includes("restaurant7134Demo(root,v.task,x.active,x.hotel)"));assert.ok(html.includes("restaurant7134Demo(root,q,null,x.hotel)"));assert.ok(html.includes("id:'waiter_alacarte-D8'"));
console.log('PASS 8 Lazur images, retry, review and assessment mapping; buffet and Global unchanged');
