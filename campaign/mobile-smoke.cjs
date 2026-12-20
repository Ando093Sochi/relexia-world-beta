const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox']});
 try{
 const context=await browser.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const page=await context.newPage();page.setDefaultTimeout(15000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.MOBILE_URL,{waitUntil:'load',timeout:45000});
 await page.locator('#rw330dialog[open] [data-choice=guest]').tap();
 const tasks=page.locator('#rwResort [data-a="tasks"]').first();
 const panel=page.locator('#isle .scrim');
 const row=name=>panel.getByRole('button',{name,exact:true});
 const initial=await page.evaluate(()=>({day:RELEXIA50.snapshot().day,cash:RELEXIA50.snapshot().cash}));
 await tasks.tap();await row('Сюжетная кампания').tap();
 await row('→ Новая жизнь').waitFor();
 await row('→ Новая жизнь').tap();
 await panel.locator('[data-story-scene="opening"][data-story-chapter="73"]').first().waitFor();
 assert((await panel.textContent()).includes('Какой будет твоя новая жизнь?'));
 await row('Назад').tap();
 await row('→ Новая жизнь').waitFor();
 assert((await panel.textContent()).includes('0 / 12 основных глав'));
 for(const chapter of ['Большие переговоры','Девелопер','Гостиничная империя','Совет директоров','Наследие RELEXIA']){
   await row('○ '+chapter).tap();
   await row('К сюжету').waitFor();
   assert((await panel.textContent()).includes(chapter));
   await row('К сюжету').tap();
 }
 await page.locator('#cancel43').tap();
 await page.locator('#rwResort [data-a="business"]').first().tap();
 await row('Штаб и сеть отелей').waitFor();
 assert((await panel.textContent()).includes('Договоров: 0'));
 for(const name of ['Управление гостиницами','Мои предприятия','Капитал и обязательства','Бухгалтерия сети','Текущая глава','Завершить игровые сутки'])assert(await row(name).isVisible(),name);
 await row('Бухгалтерия сети').tap();
 await row('Назад в офис').tap();
 await row('Бухгалтерия · месячные отчёты').waitFor();
 assert((await panel.textContent()).includes('Требуют внимания: 0 / 0'));
 assert((await panel.textContent()).includes('Добавьте первый объект'));
 await panel.locator('[data-owner-finance="true"]').waitFor();
 assert((await panel.textContent()).includes('Условный остаток после договоров'));
 assert((await panel.textContent()).includes('Коммунальный долг сейчас'));
 assert(await row('Банк и обязательства').isVisible());
 await row('Эффективность гостиниц').tap();
 await panel.locator('[data-owner-performance="true"]').waitFor();
 assert((await panel.textContent()).includes('Сопоставимых гостиниц: 0'));
 await row('Назад в офис').tap();
 await panel.locator('[data-owner-finance="true"]').waitFor();
 await page.locator('#cancel43').tap();
 await page.locator('#rwResort [data-a="business"]').first().tap();
 await row('Завершить игровые сутки').tap();
 await row('Завершить сутки').waitFor();
 const final=await page.evaluate(()=>({day:RELEXIA50.snapshot().day,cash:RELEXIA50.snapshot().cash}));
 assert.deepEqual(final,initial,'Viewing locked chapters, business and day confirmation must not change balance or date');
 assert.deepEqual(errors,[]);
 console.log('360×800: main chapter progress and status visible; all five chapter screens reachable; business shortcuts and day confirmation verified; no balance/date changes or page errors');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
