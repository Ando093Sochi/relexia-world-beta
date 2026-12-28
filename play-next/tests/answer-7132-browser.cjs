const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),css=['next.css','inside68.css','resort70.css'].map(n=>fs.readFileSync(path.join(root,n),'utf8')).join('\n');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
try{for(const width of [320,360,393,430]){const page=await browser.newPage({viewport:{width,height:800}});for(const kind of ['restaurant','career','story'])for(const count of [2,3,4,5]){
 const labels=['Поставить грязные щипцы','Проверить чистые тарелки, приборы, щипцы и маркировку','Открыть линию без приборов','Уточнить у управляющего'];
 const buttons=Array.from({length:count},(_,i)=>kind==='story'?'<button class="q69-choice u-card q69-c'+(i%4)+'" onclick="window.chosen='+i+'"><span class="rw7063index">'+(i+1)+'</span><span class="rw7123AnswerText">'+labels[i%4]+'</span><b>›</b></button>':kind==='career'?'<button class="rw70162choice rw7091vendor" onclick="window.chosen='+i+'"><div class="rw70162choiceText"><strong>'+labels[i%4]+'</strong></div></button>':'<button class="rw7126tile" onclick="window.chosen='+i+'">'+labels[i%4]+'</button>').join('');
 const group=kind==='story'?'<div class="q69-body"><div class="q69-choices rw7121Choices">'+buttons+'</div></div>':'<div class="rw7132Answers">'+buttons+'</div>';
 await page.setContent('<style>body{margin:0}'+css+'</style><div id="isle"><div class="sheet rw7063surface ui68"><div class="rw7063cinema"><section class="'+(kind==='restaurant'?'rw7126restaurant':kind==='career'?'rw7022 rw70162':'')+'">'+group+'</section></div></div></div>');
 const selector=kind==='story'?'.q69-choices>button':'.rw7132Answers>button';
 const boxes=await page.locator(selector).evaluateAll(bs=>bs.map(b=>{const r=b.getBoundingClientRect(),s=getComputedStyle(b);return {x:r.x,y:r.y,w:r.width,h:r.height,sw:b.scrollWidth,cw:b.clientWidth,sh:b.scrollHeight,ch:b.clientHeight,bg:s.backgroundColor}}));
 assert(boxes.every(b=>b.w>=44&&b.h>=96&&b.sw<=b.cw+2&&b.sh<=b.ch+2&&Math.abs(b.w-boxes[0].w)<2&&Math.abs(b.h-boxes[0].h)<2),JSON.stringify({kind,width,count,boxes}));
 assert(Math.abs(boxes[0].y-boxes[1].y)<1&&boxes[1].x>boxes[0].x);
 assert(boxes[0].bg==='rgb(201, 236, 255)'&&boxes[1].bg==='rgb(198, 245, 232)',JSON.stringify(boxes));
 await page.locator(selector).last().evaluate(b=>b.click());assert.equal(await page.evaluate(()=>window.chosen),count-1);
 }await page.close();}console.log('PASS equal bright cards at 4 phone widths, 3 task renderers, 2–5 choices');}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
