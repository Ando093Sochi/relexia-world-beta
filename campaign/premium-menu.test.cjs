const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','play','index.html'),'utf8');
test('compact menu exposes important actions, preserves all other routes under expandable groups',()=>{
 const source=html.match(/function menu\(\)\{[\s\S]*?\n\}\n\$\('face'\)\.onclick=look;/)?.[0];
 assert.ok(source,'menu source');
 assert.match(source,/sheet\('Меню',''\)/);
 assert.match(source,/el\('details','premium67group'\)/);
 assert.match(source,/add\('Сохранения',\(\)=>portal\('save'\)/);
 for(const route of ['network547Board','atlas50','options50','endDay','look','progress450Board','story449Board',"portal('personal')","portal('story')","portal('scene')","portal('all')",'moduleList','prefs.audio'])assert.ok(source.includes(route),route);
 assert.doesNotMatch(source,/RELEXIA WORLD · 54\.7/);
 assert.match(html,/rows\.classList\.remove\('premium67','premium67menu'\)/);
});

test('six quick menu cards show distinct decorative icons with visible labels',()=>{
 const source=html.match(/function menu\(\)\{[\s\S]*?\n\}\n\$\('face'\)\.onclick=look;/)?.[0];
 assert.ok(source,'menu source');
 const icons=source.match(/const quickIcons=\[([^\]]+)\]/)?.[1]?.match(/'[^']+'/g)||[];
 assert.equal(icons.length,6);
 assert.equal(new Set(icons).size,6);
 assert.match(source,/top\.querySelectorAll\('button'\)\.forEach\(\(button,i\)=>button\.insertAdjacentHTML\('afterbegin',icon\(quickIcons\[i\]\)\)\)/);
 assert.match(html,/\.premium67quick button \.ico\{[^}]*width:24px/);
});
