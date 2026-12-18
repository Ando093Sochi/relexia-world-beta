const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const out=path.resolve('gdevelop-result'),project=path.resolve(out,'project'),prefix='https://raw.githubusercontent.com/GDevelopApp/GDevelop-examples/main/examples/starting-first-person-haunted-house/';
const entry=prefix+'project.json';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'allow',acceptDownloads:false});
 let served=0,errors=[],failed=[],responses=[];const snapshots=[];
 await ctx.route(prefix+'**',async r=>{
  const rel=decodeURIComponent(new URL(r.request().url()).pathname.split('/starting-first-person-haunted-house/')[1]||'');
  const f=path.resolve(project,rel);if(!f.startsWith(project+path.sep)||!fs.existsSync(f))return r.abort();
  const ext=path.extname(f);await r.fulfill({path:f,contentType:({'.json':'application/json','.png':'image/png','.glb':'model/gltf-binary','.wav':'audio/wav'})[ext]||'application/octet-stream',headers:{'access-control-allow-origin':'*'}});served++;
 });
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));ctx.on('requestfailed',r=>failed.push([r.url(),r.failure()?.errorText]));ctx.on('response',r=>{if(r.status()>=400)responses.push([r.status(),r.url()])});
 try{
  await page.goto('https://editor.gdevelop.io/?project='+encodeURIComponent(entry),{waitUntil:'domcontentloaded',timeout:45000});
  const preview=page.getByRole('button',{name:/^(preview|launch preview|start preview|play)$/i}).first();
  // This is a true native editor import and preview, never a Babylon.js proxy.
  await preview.waitFor({timeout:75000});
  await page.waitForFunction(async()=>{if(!navigator.serviceWorker)return false;const reg=await navigator.serviceWorker.getRegistration();return !!reg?.active},{},{timeout:45000});await page.waitForTimeout(3000);await page.screenshot({path:out+'/editor.png'});snapshots.push('editor.png');
  assert(served>0,'Local GDevelop project was not actually requested');
  const pages=ctx.pages();await preview.click({timeout:10000});
  let game=null,frame=null;
  for(let i=0;i<80;i++){
   for(const candidate of ctx.pages()){
    // The editor includes its own canvas. Only the standalone generated game counts.
    if(candidate===page)continue;
    if(!/\/browser_sw_preview\/\d+\/preview\/index\.html/.test(candidate.url()))continue;
    const f=candidate.mainFrame();
    if(await f.locator('canvas').first().isVisible().catch(()=>false)){game=candidate;frame=f;break}
   }
   if(frame)break;
   await new Promise(r=>setTimeout(r,1000))
  }
  assert(frame,'Standalone exported game canvas not found');
  game.on('pageerror',e=>errors.push(String(e)));
  await game.bringToFront();
  await game.waitForFunction(()=>typeof globalThis.gdjs==='object',{},{timeout:20000});
  await game.waitForTimeout(5000);
  const canvas=frame.locator('canvas').first(),bounds=await canvas.boundingBox();
  assert(bounds&&bounds.width>100&&bounds.height>100,'Invalid game canvas');
  await canvas.screenshot({path:out+'/game-before.png'});snapshots.push('game-before.png');
  await canvas.click({position:{x:Math.floor(bounds.width/2),y:Math.floor(bounds.height/2)}});
  await game.keyboard.down('w');await game.waitForTimeout(2200);await game.keyboard.up('w');await game.waitForTimeout(1000);
  await canvas.screenshot({path:out+'/game-after.png'});snapshots.push('game-after.png');
  assert(!fs.readFileSync(out+'/game-before.png').equals(fs.readFileSync(out+'/game-after.png')),'Canvas did not change after input');
  console.log('Standalone native preview confirmed; canvas changed after input',game.url(),JSON.stringify(bounds));

 }catch(e){await page.screenshot({path:out+'/blocked.png'}).catch(()=>{});snapshots.push('blocked.png');throw e}
 finally{fs.writeFileSync(out+'/browser-report.json',JSON.stringify({served,errors,failed,responses,frames:ctx.pages().map(p=>p.frames().map(f=>f.url())),snapshots,url:page.url(),body:(await page.locator('body').innerText().catch(()=>'' )).slice(0,2500)},null,2));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
