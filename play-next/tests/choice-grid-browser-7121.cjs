const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),css=['next.css','inside68.css','resort70.css'].map(n=>fs.readFileSync(path.join(root,n),'utf8')).join('\n');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
try{for(const width of [320,360,393,430]){const page=await browser.newPage({viewport:{width,height:800}});for(const n of [1,2,3,4,5]){
 const labels=['Посмотреть доступные смены','Сохранить вечер','Согласовать перенос','Разделить дежурство с коллегой'];
 const buttons=Array.from({length:n},(_,i)=>'<button class="q69-choice u-card q69-c'+Math.min(3,i)+'" aria-label="'+labels[i%4]+'" onclick="window.chosen='+i+'"><span class="rw7063index">'+(i+1)+'</span><span>'+labels[i%4]+'</span><b>›</b></button>').join('');
 await page.setContent('<style>body{margin:0}'+css+'</style><div id="isle"><div class="sheet rw7063surface"><div class="rw7063cinema"><div class="q69-body"><div class="q69-choices '+(n>1?'rw7121Choices':'')+'">'+buttons+'</div></div></div></div></div>');
 const boxes=await page.locator('.q69-choice').evaluateAll(bs=>bs.map(b=>{const r=b.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,sw:b.scrollWidth,cw:b.clientWidth}}));
 assert(boxes.every(b=>b.w>=44&&b.h>=44&&b.sw<=b.cw+2),JSON.stringify({width,n,boxes}));
 if(n>1)assert(Math.abs(boxes[0].y-boxes[1].y)<1&&boxes[1].x>boxes[0].x,JSON.stringify({width,n,boxes}));
 if(n>=4)assert(Math.abs(boxes[2].y-boxes[3].y)<1&&boxes[2].y>boxes[0].y);
 if(n%2&&n>1)assert(Math.abs(boxes[n-1].w-boxes[0].w)<2);
 await page.locator('.q69-choice').last().evaluate(b=>b.click());assert.equal(await page.evaluate(()=>window.chosen),n-1);
 }await page.close();}console.log('PASS full repository CSS, numbered options, 4 phone widths, click preservation');}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
