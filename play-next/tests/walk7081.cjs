// Run with Playwright and a Chromium executable. All progress by touchscreen only.
// Optional environment variables: CHROMIUM, URL. Argument: screenshot directory.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const out=process.argv[2];if(out)fs.mkdirSync(out,{recursive:true});
const steps=Array(147).fill(0);
const at=(step,...values)=>steps.splice(step-1,values.length,...values)
at(1,'[data-choice=guest]');at(12,1,2,3,4);at(18,1);
at(30,5,6,5,5,5,5,5,6,5,6,6,5,7,5,6,7,5,5,5);
at(49,2,1);at(65,'#isle .sheet button:text-is("Назад") >> nth=-1',2,1);
at(73,1,0,1);at(88,1);at(94,1,1);at(99,2);at(105,1,0,2);
at(121,1);at(129,2);at(139,1,0,2);at(145,1,1,1);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),errors=[];
 p.setDefaultTimeout(4500);p.on('pageerror',err=>errors.push(err.message));
 await p.goto(process.env.URL||require('url').pathToFileURL(path.resolve(__dirname,'../index.html')).href);
 const panel=p.locator('#isle .sheet'),btns=panel.locator('button:visible:enabled').filter({hasNotText:/^Назад$|^×$|^Закрыть$/});
 let last;
 for(const [i,n] of steps.entries()){
  const k=i+1,el=typeof n==='number'?btns.nth(n):p.locator(n).first(),pressed=await el.innerText();
  await el.tap();await p.waitForTimeout(295);
  const state=await p.evaluate(()=>{const s=RELEXIA50.snapshot();return {day:s.day,cash:s.cash}});
  last=state;const screen=await panel.innerText();
  const images=await panel.locator('img:visible').evaluateAll(imgs=>imgs.map(im=>[im.getAttribute('src'),im.naturalWidth]));
  console.log(JSON.stringify({k,pressed,...state,screen,images}));
  if(out)await p.screenshot({path:path.join(out,String(k).padStart(3,'0')+'.jpg'),quality:86});
  if(k===20)assert.equal(state.cash,20000);
  if(k===21)assert.equal(state.cash,18800);
  if(k===22)assert.equal(state.day,2);
  if(k===48)assert.equal(state.cash,20608);
  if(k===98){assert.match(screen,/своём деле/);assert(images.some(([s,w])=>s.includes('story81-budget-relex')&&w>0))}
 }
 assert.deepEqual(errors,[]);assert.equal(last.day,12);assert.equal(last.cash,30412);
 }finally{await browser.close()}
})()
