const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const out=path.resolve('gdevelop-result'),project=path.resolve(out,'project'),prefix='https://raw.githubusercontent.com/GDevelopApp/GDevelop-examples/main/examples/starting-first-person-haunted-house/';
const entry=prefix+'project.json';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block',acceptDownloads:false});
 let served=0,errors=[];const snapshots=[];
 await ctx.route(prefix+'**',async r=>{
  const rel=decodeURIComponent(new URL(r.request().url()).pathname.split('/starting-first-person-haunted-house/')[1]||'');
  const f=path.resolve(project,rel);if(!f.startsWith(project+path.sep)||!fs.existsSync(f))return r.abort();
  const ext=path.extname(f);await r.fulfill({path:f,contentType:({'.json':'application/json','.png':'image/png','.glb':'model/gltf-binary','.wav':'audio/wav'})[ext]||'application/octet-stream',headers:{'access-control-allow-origin':'*'}});served++;
 });
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));
 try{
  await page.goto('https://editor.gdevelop.io/?project='+encodeURIComponent(entry),{waitUntil:'domcontentloaded',timeout:45000});
  const preview=page.getByRole('button',{name:/^(preview|launch preview|start preview|play)$/i}).first();
  // This is a true native editor import and preview, never a Babylon.js proxy.
  await preview.waitFor({timeout:75000});
  await page.screenshot({path:out+'/editor.png'});snapshots.push('editor.png');
  assert(served>0,'Local GDevelop project was not actually requested');
  const pages=ctx.pages();await preview.click({timeout:10000});
  let game=page;for(let i=0;i<30;i++){const extra=ctx.pages().find(p=>!pages.includes(p));if(extra){game=extra;break}await new Promise(r=>setTimeout(r,1000))}
  await game.waitForTimeout(5000);
  await game.screenshot({path:out+'/preview.png'});snapshots.push('preview.png');
  const canvas=game.locator('canvas').first();await canvas.waitFor({timeout:15000});
  assert(game!==page || await page.locator('iframe').count()>0,'Preview not confirmed as distinct running game');
  console.log('Native editor opened and preview canvas found',game.url());
 }catch(e){await page.screenshot({path:out+'/blocked.png'}).catch(()=>{});snapshots.push('blocked.png');throw e}
 finally{fs.writeFileSync(out+'/browser-report.json',JSON.stringify({served,errors,snapshots,url:page.url(),body:(await page.locator('body').innerText().catch(()=>'' )).slice(0,2500)},null,2));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
