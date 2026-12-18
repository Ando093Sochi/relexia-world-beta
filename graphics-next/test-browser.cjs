// Browser verification of the generated distribution, using a fresh guest save.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const dist=path.resolve(process.argv[2]||'dist-ci'),url=process.env.RW_URL||'http://127.0.0.1:8090/'
const out=path.resolve(process.argv[3]||'preview-check');fs.mkdirSync(out,{recursive:true})
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 try{
  for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
   const context=await browser.newContext({viewport,serviceWorkers:'block'})
   const page=await context.newPage(),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   // A read-only position probe for the test, not present in the shipped code.
   const source=fs.readFileSync(path.join(dist,'next.js'),'utf8'),anchor='return {open:ritsaEntry,resortMap}'
   assert.equal(source.split(anchor).length,2)
   await page.route('**/next.js',r=>r.fulfill({contentType:'application/javascript',body:source.replace(anchor,"window.__rwPreviewState=()=>({loaded,drawing,zone,x,z,yaw,room:room?.id,near:near?.title,auto:!!auto,cpu:!!cpu,plantCount:placed.filter(p=>p.name==='Scene/bush_common_flowers'||p.name==='Scene/fern_1').length,traffic:zone==='bay'?traffic.map(n=>[n.position.x,n.position.z]):[],pedestrians:zone==='bay'?actors.filter(a=>a.mode==='guest').map(a=>[a.r.root.position.x,a.r.root.position.z]):[]});window.__rwPreviewTalk=mode=>meet(mode);\n"+anchor)}))
   const shot=async label=>{await page.screenshot({path:path.join(out,viewport.width+'-'+label+'.png')})}
   const state=()=>page.evaluate(()=>window.__rwPreviewState?.())
   const wait=async (zone,room)=>{await page.waitForFunction(({zone,room})=>{const s=window.__rwPreviewState?.();return s?.loaded&&s.drawing&&s.zone===zone&&(!room||s.room===room)},{zone,room},{timeout:90000});await page.waitForTimeout(600)}
   try{
    await page.goto(new URL('?legacy=1',url).href,{waitUntil:'load',timeout:60000})
    const guest=page.locator('#rw330dialog[open] [data-choice=guest]')
    await guest.waitFor({timeout:45000});await shot('start');await guest.click();await page.waitForTimeout(600);await shot('map')
    await page.locator('#rnAtlas:not([hidden]) .rwPin-shore').click({timeout:45000})
    await wait('bay');await page.waitForTimeout(1200);await shot('waterfront');assert((await state()).plantCount>=14,'Native waterfront foliage was actually instantiated')
    const initial=await state();assert.equal(initial.traffic.length,4);assert(initial.pedestrians.length>=1)
    await page.waitForFunction(({traffic,pedestrians})=>{const s=window.__rwPreviewState?.();return s?.traffic?.some((p,i)=>Math.hypot(p[0]-traffic[i][0],p[1]-traffic[i][1])>.10)&&s?.pedestrians?.some((p,i)=>Math.hypot(p[0]-pedestrians[i][0],p[1]-pedestrians[i][1])>.03)},{traffic:initial.traffic,pedestrians:initial.pedestrians},{timeout:20000})
    assert((await state()).traffic.every(p=>p[0]>=6.039&&p[0]<=8.571),'Cars remain on road')
    await page.locator('#rnRoute').click()
    await page.locator('#rnAtlas:not([hidden]) .rwPin-hotel').click({timeout:45000})
    await wait('street');await shot('facade')
    assert((await state()).loaded)
    await page.locator('#rnRoute').click()
    await page.getByRole('button',{name:/^Администратор · этаж 1/}).click()
    await wait('lobby');await page.waitForTimeout(1800);await shot('hall')
    if(viewport.width===1280){
     await page.evaluate(()=>window.__rwPreviewTalk('desk'))
     await page.getByRole('button',{name:'К Релексу',exact:true}).waitFor({timeout:15000})
     await page.waitForTimeout(1200);await shot('lexi-portrait')
     await page.getByRole('button',{name:'К Релексу',exact:true}).click()
     await page.getByRole('button',{name:'К Лекси',exact:true}).waitFor({timeout:15000})
     await page.waitForTimeout(1200);await shot('relex-portrait')
     await page.getByRole('button',{name:'Назад',exact:true}).click()
    }
    await page.locator('#rnRoute').click()
    await page.getByRole('button',{name:/^3 этаж/}).click()
    await page.getByRole('button',{name:/^В304\s/}).click()
    await page.getByRole('button',{name:'Осмотреть макет',exact:true}).click()
    await wait('room','В304');await shot('room')
    // Hold a real key until movement is observed. Brief wall-clock taps can miss
    // every rendered frame on a software-rendering CI runner.
    if(viewport.width===1280){
     await page.keyboard.down('KeyD')
     try{await page.waitForFunction(()=>window.__rwPreviewState?.().near==='В санузел',null,{timeout:90000})}
     finally{await page.keyboard.up('KeyD')}
     // Re-open the room from its original spawn to exercise the new guided route too.
     await page.locator('#rnRoute').click()
     await page.getByRole('button',{name:/^3 этаж/}).click()
     await page.getByRole('button',{name:/^В304\s/}).click()
     await page.getByRole('button',{name:'Осмотреть макет',exact:true}).click()
     await wait('room','В304')
    }
    await page.locator('#rnRoute').click()
    await page.getByRole('button',{name:'К санузлу',exact:true}).click()
    await page.waitForFunction(()=>{const s=window.__rwPreviewState?.();return s?.near==='В санузел'&&!s.auto},null,{timeout:90000})
    await shot('bath-entrance')
    assert.equal((await state()).near,'В санузел','Bathroom action must be reachable through movement')
    await page.getByRole('button',{name:/В санузел/}).click();await wait('bath','В304');await shot('bath')
    assert.equal((await state()).room,'В304')
    assert.equal(errors.length,0,errors.join('\n'))
    console.log('PASS',viewport.width,JSON.stringify(await state()))
   }catch(e){await shot('failure').catch(()=>{});console.error(JSON.stringify({state:await state().catch(()=>null),errors}));throw e}
   finally{await context.close()}
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
