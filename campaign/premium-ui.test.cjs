const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..','play');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ui=fs.readFileSync(path.join(root,'inside68.js'),'utf8')
test('Portrait editor retains all four legacy body profiles and validates old saves',()=>{
 assert.match(html,/function premiumBuild\(value\)/);
 const src=html.match(/function premiumBuild\(value\)\{[^\n]+\}/)[0];
 const normalize=Function(src+';return premiumBuild')();
 assert.deepEqual([undefined,null,-1,0,1,2,3,4,'3',NaN].map(normalize),[0,0,0,0,1,2,3,0,0,0]);
 assert.match(ui,/prefs\.build=a\.weight>=128\?3:a\.weight>=100\?2:a\.muscle>=55\?0:1/);
 assert.match(html,/prefs\.build=premiumBuild\(v\?\.build\)/);
 assert.match(html,/hero-portraits-hd\.webp/);
 const portrait=fs.readFileSync(path.join(root,'art','hero-portraits-hd.webp'));
 assert.equal(portrait.subarray(8,12).toString(),'WEBP');
 assert.equal(portrait.subarray(12,16).toString(),'VP8 ');
 assert.equal(portrait.readUInt16LE(26)&0x3fff,1536);
 assert.equal(portrait.readUInt16LE(28)&0x3fff,1024);
 assert.ok(portrait.length>100000,'HD sprite must not be a tiny thumbnail');
 assert.match(html,/\.premium67portrait\{[^}]*aspect-ratio:3\/2/);
 assert.match(html,/\.premium67mini\{[^}]*aspect-ratio:3\/2/);
});
test('existing avatar settings survive, editor choices do not touch the campaign',()=>{
 assert.match(html,/prefs\.avatar68=Inside68\.restore\(v\?\.avatar68\)/);
 assert.match(html,/remember\(\);sync\(\);premiumSyncPortrait\(\);interface68\.back\(\)/)
 const factory=ui.slice(ui.indexOf('const defaults='),ui.indexOf('function stage()'))
 const {actor,restore}=Function(factory+';return {actor,restore}')()
 assert.equal(restore(null),null)
 assert.equal(restore({sex:2,height:'170',age:6}).age,26)
 assert.equal(actor({look:[1,0,1,1],build:3},{outfit:'basic'}).weight,142)
 assert.equal(actor({avatar68:{outfit:3,sex:1,weight:135}},{outfit:'beach'}).outfit,1)
 assert.doesNotMatch(ui.slice(ui.indexOf('function edit('),ui.indexOf('function phone(')),/\.act\(|dispatch\(/)
 const editor=html.match(/function look\(\)\{[\s\S]*?\nfunction menu\(\)/)[0];
 assert.doesNotMatch(editor,/\bact\(|\bevent\(/);
 assert.doesNotMatch(editor,/Внешность хранится на этом устройстве/);
 assert.match(fs.readFileSync(path.join(root,'sw.js'),'utf8'),/\.\/art\/hero-portraits-hd\.webp/);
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

test('body choice changes torso geometry in the actual 2D and 3D renderers without stretching the face',()=>{
 const source=html.match(/function premiumBody67\(value\)\{[^\n]+\}/)?.[0];
 assert.ok(source,'shared body proportions');
 const resolve=Function(html.match(/function premiumBuild\(value\)\{[^\n]+\}/)[0]+source+';return premiumBody67')();
 const all=[0,1,2,3].map(resolve);
 assert.deepEqual(resolve(undefined),all[0]);
 assert.ok(all.every((v,i)=>!i||v.torso>all[i-1].torso&&v.depth>all[i-1].depth));
 const human=html.match(/function human\(x,y,k,v,walk=0,dir=1,staff=false\)\{[\s\S]*?\n\}\nfunction pane/)[0].split('\nfunction pane')[0];
 const draw2=build=>{
  const calls=[],v=[0,0,0,0],prefs={look:v,build},c={scale:(...a)=>calls.push(['scale',...a]),translate:()=>{}};
  const capture=name=>(...a)=>calls.push([name,...a]);
  Function('local','c','prefs','skins','hair','shirts','sin','ellipse','rect','path','premiumBody67',human+';human(0,0,1,prefs.look)')((x,y,k,fn)=>fn(),c,prefs,['skin'],['hair'],['shirt'],Math.sin,capture('ellipse'),capture('rect'),capture('path'),resolve);
  return calls;
 };
 const small=draw2(0),large=draw2(3);
 assert.deepEqual(small.filter(v=>v[0]==='scale'),large.filter(v=>v[0]==='scale'));
 assert.deepEqual(small.find(v=>v[0]==='rect'&&v[2]===-80),large.find(v=>v[0]==='rect'&&v[2]===-80));
 assert.ok(large.find(v=>v[0]==='rect'&&v[2]===-49)[3]>small.find(v=>v[0]==='rect'&&v[2]===-49)[3]);
 const world=fs.readFileSync(path.join(root,'resort.js'),'utf8');
 const person=world.match(/function person\(look,[\s\S]*?\n\}\nconst X=/)[0].split('\nconst X=')[0];
 const draw3=build=>{
  const calls=[],group=()=>({position:{set(){}},scaling:{setAll(){}}}),capture=(...a)=>calls.push(a);
  Function('group','ball','tube','box','flush','disk','actors','white','dark','gold','slate','pi','build',person+";person(['skin','hair','coat',0],false,false,'',false,'regular',build)")(group,capture,()=>{},()=>{},()=>{},()=>{},[],'white','dark','gold','slate',Math.PI,build);
  return calls;
 };
 const a=draw3(all[0]),b=draw3(all[3]);
 assert.ok(b[0][3]>a[0][3]&&b[0][5]>a[0][5],'torso grows in width and depth');
 assert.deepEqual(a.find(v=>v[1]===1.653),b.find(v=>v[1]===1.653),'same head geometry');
 assert.match(html,/bodyBuild:premiumBody67\(prefs.build\)/);
 assert.match(world,/person\(j.look,ex==='maid',false,'',ex==='maid','regular',j.bodyBuild\)/);
 assert.match(html,/avatar\.dataset\.build=String\(premiumBuild\(prefs\.build\)\)/);
});
