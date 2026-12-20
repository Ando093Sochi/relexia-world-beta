const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..','play');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
test('portrait editor keeps four body choices and valid persisted index',()=>{
 assert.match(html,/function premiumBuild\(value\)/);
 const src=html.match(/function premiumBuild\(value\)\{[^\n]+\}/)[0];
 const normalize=Function(src+';return premiumBuild')();
 assert.deepEqual([undefined,null,-1,0,1,2,3,4,'3',NaN].map(normalize),[0,0,0,0,1,2,3,0,0,0]);
 assert.match(html,/prefs\.build=premiumBuild\(i\)/);
 assert.match(html,/prefs\.build=premiumBuild\(v\?\.build\)/);
 assert.match(html,/hero-portraits\.webp/);
 assert.equal(fs.readFileSync(path.join(root,'art','hero-portraits.webp')).subarray(8,12).toString(),'WEBP');
});
test('existing avatar settings survive, photo choices do not touch the campaign',()=>{
 assert.match(html,/prefs\.look\[k\]=i;remember\(\);sync\(\)/);
 const editor=html.match(/function look\(\)\{[\s\S]*?\nfunction menu\(\)/)[0];
 assert.doesNotMatch(editor,/\bact\(|\bevent\(/);
 assert.doesNotMatch(editor,/Внешность хранится на этом устройстве/);
 assert.match(fs.readFileSync(path.join(root,'sw.js'),'utf8'),/\.\/art\/hero-portraits\.webp/);
});
