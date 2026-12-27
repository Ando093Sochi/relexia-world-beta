const {readFileSync}=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),src=readFileSync(path.join(root,'motion7066.js'),'utf8'),live=readFileSync(path.join(root,'live-scenes7042.js'),'utf8');
const sandbox={};vm.runInNewContext(src,sandbox);
const motion=sandbox.RWSceneMotion7066;
assert.equal(Object.keys(motion.clips).length,61);
for(const [art,clip] of Object.entries(motion.clips)){
 assert.equal(motion.clipFor('https://site.test/art/'+art+'.webp?v=7066'),clip);
 const picture=readFileSync(path.join(root,'art',art==='imperial-front'?'game-tours/imperial-front.webp':art+'.webp'));assert(picture.length>1000);
 const video=readFileSync(path.join(root,'art/live7042',clip+'.mp4'));
 assert(video.length>50000&&video.length<({'pier7102-group':900000,'slot7094-group':600000}[clip]||500000));
 for(const atom of ['ftyp','avc1','moov','mdat'])assert(video.includes(Buffer.from(atom)),clip+' '+atom);
 assert(video.indexOf(Buffer.from('moov'))<video.indexOf(Buffer.from('mdat')),clip+' faststart');
 assert(!video.includes(Buffer.from('mp4a')),clip+' silent');
 assert(live.includes("'"+clip+"'"),clip+' native binding');
}
assert.equal(motion.clipFor('art/e702-001.webp'),null);
for(const [asset] of Object.values(require('../story-scene7066.js').themes))assert(motion.clipFor('art/'+asset),'Motion mapped for '+asset);
for(const selector of ['rw7063sceneArt','rw7027image','rw702art','rw7018scene','rw704hero','rw7025photo','rw70162casePic','rw704location','rw7060photo','rw7061motor','rw7061art','p70scene','p70biz']){
 assert(Object.values(motion.groups).some(g=>g.includes(selector)),selector+' covered');
 const mock={closest:()=>false,matches:g=>g.includes(selector)};
 assert(motion.typeFor(mock),selector+' classifies');
 assert.equal(motion.typeFor({...mock,closest:()=>true}),null,'no buttons or thumbnails');
}
// Lifecycle smoke test in a minimal DOM: animation begins only when intersecting,
// pauses on screen exit and background tab, cancels after removal/preference change.
let callback,observer,frames=[],hiddenHandler,prefHandler;
const doc={readyState:'complete',hidden:false,addEventListener:(name,fn)=>{if(name==='visibilitychange')hiddenHandler=fn},getElementById:id=>id==='isle'?body:null};
const animation={playState:'idle',play(){this.playState='running'},pause(){this.playState='paused'},cancel(){this.playState='idle'}};
const el={isConnected:true,closest:()=>false,matches:s=>s.includes('.rw7061art'),dataset:{},classList:{contains:()=>false},animate:()=>animation,getAttribute:()=>null,removeAttribute:()=>{},parentElement:{querySelector:()=>null,matches:()=>false}};
const body={querySelectorAll:()=>[el]};
const pref={matches:false,addEventListener:(name,fn)=>prefHandler=fn};
const win={document:doc,matchMedia:()=>pref,MutationObserver:class{constructor(f){observer=f}observe(){}disconnect(){}},IntersectionObserver:class{constructor(f){callback=f}observe(){}unobserve(){}},requestAnimationFrame:f=>frames.push(f),getComputedStyle:()=>({opacity:'1'})};
vm.runInNewContext(src,{window:win});frames.shift()();assert.equal(animation.playState,'paused');
callback([{target:el,isIntersecting:true,intersectionRatio:1}]);assert.equal(animation.playState,'running');
doc.hidden=true;hiddenHandler();assert.equal(animation.playState,'paused');
doc.hidden=false;hiddenHandler();assert.equal(animation.playState,'running');frames.shift()();
callback([{target:el,isIntersecting:false,intersectionRatio:0}]);assert.equal(animation.playState,'paused');
callback([{target:el,isIntersecting:true,intersectionRatio:1}]);pref.matches=true;prefHandler();assert.equal(animation.playState,'idle');
pref.matches=false;prefHandler();frames.shift()();assert.equal(animation.playState,'paused');
el.isConnected=false;body.querySelectorAll=()=>[];observer();frames.shift()();assert.equal(animation.playState,'idle');
assert(!src.includes('setInterval('));
console.log('PASS 61 original-art silent native clips, 13 presentation families, button exclusions, intersection/background/preference/removal safeguards');
