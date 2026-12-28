const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),css=['next.css','inside68.css','resort70.css'].map(n=>fs.readFileSync(path.join(root,n),'utf8')).join('\n');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});try{
for(const width of [320,360,393,430]){const page=await browser.newPage({viewport:{width,height:800}});
const src='data:image/webp;base64,'+fs.readFileSync(path.join(root,'art','call7093-artem-detail.webp')).toString('base64');
const labels=['Сначала пришли условия','Не передавай мой номер','Сначала спросим всех','Оставим в личном архиве'];
const buttons=labels.map((l,i)=>'<button class="q69-choice u-card q69-c'+(i%4)+'" onclick="window.chosen='+i+'"><span class="rw7063index">'+(i+1)+'</span><span class="rw7123AnswerText">'+l+'</span><b>›</b></button>').join('');
await page.setContent('<style>body{margin:0}'+css+'</style><div id="isle"><div class="sheet rw7063surface"><section class="q69 rw7063cinema rw7092Later"><div class="rw7063stage rw7123Uncropped"><img class="rw7063sceneArt" src="'+src+'"><div class="rw7063sceneTag">Звонок Артёма</div></div><div class="q69-body" data-foundation="love.trust"><div class="q69-choices rw7121Choices">'+buttons+'</div></div></section></div></div>');
const boxes=await page.locator('.q69-choice').evaluateAll(bs=>bs.map(b=>{const r=b.getBoundingClientRect(),t=b.children[1].getBoundingClientRect(),n=b.children[0].getBoundingClientRect(),a=b.children[2].getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,textTop:t.top,textBottom:t.bottom,labelX:t.x,labelRight:t.right,numberBottom:n.bottom,arrowBottom:a.bottom,buttonBottom:r.bottom,buttonRight:r.right}}));
assert(Math.abs(boxes[0].y-boxes[1].y)<1&&boxes[1].x>boxes[0].x);
for(const b of boxes)assert(b.textTop>=Math.max(b.numberBottom,b.arrowBottom)-1&&b.textBottom<=b.buttonBottom+1&&b.labelX>=b.x-1&&b.labelRight<=b.buttonRight+1,JSON.stringify({width,b}));
assert.equal(await page.locator('.rw7063sceneArt').evaluate(img=>getComputedStyle(img).objectFit),'contain');
assert.equal(await page.locator('.rw7063sceneArt').evaluate(img=>getComputedStyle(img).position),'relative');
await page.locator('.q69-choice').nth(1).evaluate(b=>b.click());assert.equal(await page.evaluate(()=>window.chosen),1);
if(width===393&&process.env.RW_SCREENSHOT)await page.screenshot({path:process.env.RW_SCREENSHOT,fullPage:true});
await page.close();}
console.log('PASS RW-BUG-001 browser: non-overlapping labels and complete artwork at four phone widths');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});