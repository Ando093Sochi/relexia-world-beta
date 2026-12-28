const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');const root=path.join(__dirname,'..'),h=fs.readFileSync(path.join(root,'index.html'),'utf8');(function check(html,assert){
 const a=html.indexOf("function restaurant7128Intro(s=S())"),b=html.indexOf("function restaurant7127Next(s=S())",a),s=html.slice(a,b);
 assert(a>=0&&b>a);
 assert(s.includes("art(p.hotel==='lazur'?'restaurant7130-lazur-manager':'restaurant7129-global-lobby'"),'Lazur manager must use approved scene');
 assert(s.includes("art(p.hotel==='lazur'?'restaurant7130-lazur-hall':p.hotel"),'Lazur arrival must show approved restaurant');
 assert(!s.includes("art('hotel7045-manager'")&&!s.includes("art(p.hotel==='lazur'?'restaurant7129-lazur-lobby'"),'No wrong hotel or lobby in meeting');
 assert(html.includes("x.hotel==='lazur'?(x.stage==='terms'?'restaurant7130-lazur-manager':'restaurant7130-lazur-hall'):'hotel7078-waiter'"),'Lazur learning scenes must remain in chosen hotel');
})(h,assert.ok);for(const n of ['hall','manager']){const f=fs.readFileSync(path.join(root,'art/restaurant7130-lazur-'+n+'.webp'));assert.equal(f.toString('ascii',8,12),'WEBP');}console.log('PASS approved Lazur scenes and distinct Global art');