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

test('3D body profiles change torso shape without changing face or height',()=>{
 const next=fs.readFileSync(path.join(root,'next.js'),'utf8');
 const block=next.match(/\/\/ HERO BODY PROFILE START\n([\s\S]*?)\n\/\/ HERO BODY PROFILE END/);
 assert.ok(block,'body deformation must be part of the 3D renderer');
 const point=Function(block[1]+';return heroBodyPoint')();
 const base=point(.18,.95,.12,0);
 assert.deepEqual(base,[.18,.95,.12]);
 let last=base;
 for(const build of [1,2,3]){
  const body=point(.18,.95,.12,build);
  assert.ok(body[0]>last[0]&&body[2]>last[2]);
  assert.equal(body[1],.95);
  for(const p of [[.08,1.29,.15],[-.12,1.6,.1],[.18,.1,.1]])assert.deepEqual(point(...p,build),p);
  last=body;
 }
 assert.deepEqual(point(.18,.95,.12,99),base);
 assert.match(next,/shapeHost\(avatar,playerRig===avatar\?data\.heroBuild:0\)/);
 assert.match(html,/heroBuild:premiumBuild\(prefs\.build\)/);
 assert.match(html,/premium67profilePortrait/);
});
