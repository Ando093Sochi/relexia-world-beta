// Migration-safe life consumption for new restaurant and housekeeping paid closures.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../play-next'),read=n=>fs.readFileSync(path.join(root,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(root,n),s);
const release=JSON.parse(read('mobile-release.json'));assert.equal(release.uiVersion,'71.42');
let html=read('index.html');
function replace(a,b){assert.equal(html.split(a).length-1,1,'Missing or ambiguous target: '+a.slice(0,120));html=html.replace(a,b);}
replace("function step(s,e){\n if(!story449Depth&&e?.t==='health7092')",[
 "function step(s,e){",
 " // Versioned journal command: historical close events keep their original result.",
 " const vitals7143=!story449Depth&&e?.kind==='close7143'&&['restaurant7126','housekeeping7142'].includes(e.t);",
 " const role7143=vitals7143?(e.t==='restaurant7126'?s.restaurant7126?.native:'maid'):null;",
 " const count7143=role7143?(s.career.counts[role7143]||0):0;",
 " if(vitals7143)e={...e,kind:e.t==='restaurant7126'?'close7138':'close'};",
 " if(!story449Depth&&e?.t==='health7092')"
].join('\n'));
replace("  const out=step449Core(s,e);\n  if(story449Depth===1){",[
 "  const out=step449Core(s,e);",
 "  // Only an actual newly paid shift consumes needs; buffet subcases do not.",
 "  if(vitals7143&&role7143&&(out.career.counts[role7143]||0)===count7143+1){",
 "   const x=out.personal399??=personal399State(out);",
 "   personal399Change(x,-18,-10,-3);x.shifts++;",
 "  }",
 "  if(story449Depth===1){"
].join('\n'));
replace("b('Сдать смену · '+fmt(a.wage),()=>go('close','finish'),'primary')}","b('Сдать смену · '+fmt(a.wage),()=>go('close7143','finish'),'primary')}");
replace("()=>go('close7138','finish'),'primary');","()=>go('close7143','finish'),'primary');");
for(const [a,b] of [['ОДИНОЧНАЯ ИГРА · 71.42','ОДИНОЧНАЯ ИГРА · 71.43'],['RELEXIA WORLD · 71.42','RELEXIA WORLD · 71.43'],['Версия игры 71.42">71.42','Версия игры 71.43">71.43']]){assert(html.includes(a),a);html=html.replaceAll(a,b)}
write('index.html',html);
const variant=release.variant;release.variant=variant.replace('7142-housekeeping','7143-life-vitals');assert.notEqual(variant,release.variant);
write('sw.js',read('sw.js').replace(variant,release.variant));
write('tests/choice-grid-7121.cjs',read('tests/choice-grid-7121.cjs').replaceAll('71.42','71.43'));
release.uiVersion='71.43';release.title='71.43 · Жизненные показатели';write('mobile-release.json',JSON.stringify(release));
console.log('PASS targeted patch: new journaled paid close, legacy unchanged, cache and visible release incremented.');
