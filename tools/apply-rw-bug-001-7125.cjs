const fs=require('node:fs');
const edits={
  "play-next/index.html": [
    [
      "function current(s,x,e,done,modern=false){\n  if(!s.journey330?.path||(!e.repeat&&x.done[e.id])",
      "function current(s,x,e,done,modern=false){\n  // 71.25: restore only an automatically skipped checkpoint, never a player's actual decision or a later completed task.\n  const restoreTrust=(modern===true||modern==='calm7123')&&e.id==='love.trust'&&x.done[e.id]?.variant==='retired7124'&&!x.done['love.shift'];\n  if(!s.journey330?.path||(!e.repeat&&x.done[e.id]&&!restoreTrust)",
      1
    ],
    [
      "const freshTrust=modern==='calm7123'&&e.id==='love.trust'&&v.id==='calm';",
      "const freshTrust=(modern===true||modern==='calm7123')&&e.id==='love.trust'&&v.id==='calm';",
      1
    ],
    [
      "const retiredTrust=(modern===true||modern==='retired7124')&&e.id==='love.trust'&&v.id==='calm';",
      "const retiredTrust=modern==='retired7124'&&e.id==='love.trust'&&v.id==='calm';",
      1
    ],
    [
      "function retireTrust7124(s){\n const e=M.foundationView(s).available.find(e=>e.type==='main'&&!e.id.startsWith('pier.'));\n if(e?.id!=='love.trust'||e.variant!=='retired7124')return false;\n return event('story449','choose636',{id:e.id,variant:e.variant,choice:'skip'});\n}\n",
      "",
      1
    ],
    [
      " if(!pier&&retireTrust7124(S()))return foundationBoard(false,focus==='love.trust'?'':focus);\n",
      "",
      1
    ],
    [
      "if(!guided701()&&retireTrust7124(S()))return foundationBoard(false);",
      "",
      1
    ],
    [
      "stored.id==='love.trust'&&['calm7123','retired7124'].includes(stored.variant)",
      "stored.id==='love.trust'&&stored.variant==='retired7124'",
      1
    ],
    [
      "'love.status':'Продолжить историю'",
      "'love.status':'Прочитать сообщение Артёма'",
      1
    ],
    [
      "inside68.js?v=7124-story-clean",
      "inside68.js?v=7125-scope-fix",
      1
    ],
    [
      "resort70.css?v=7124-story-clean",
      "resort70.css?v=7125-scope-fix",
      1
    ],
    [
      "story-scene7066.js?v=7124-story-clean",
      "story-scene7066.js?v=7125-scope-fix",
      1
    ],
    [
      "resort70.js?v=7124-story-clean",
      "resort70.js?v=7125-scope-fix",
      1
    ],
    [
      "ОДИНОЧНАЯ ИГРА · 71.24",
      "ОДИНОЧНАЯ ИГРА · 71.25",
      1
    ],
    [
      "RELEXIA WORLD · 71.24 · Тестовая",
      "RELEXIA WORLD · 71.25 · Тестовая",
      1
    ],
    [
      "node('small','RELEXIA WORLD · 71.24')",
      "node('small','RELEXIA WORLD · 71.25')",
      1
    ],
    [
      "aria-label=\"Версия игры 71.24\">71.24",
      "aria-label=\"Версия игры 71.25\">71.25",
      1
    ],
    [
      "sheet('Настройки','RELEXIA WORLD · 71.24')",
      "sheet('Настройки','RELEXIA WORLD · 71.25')",
      1
    ]
  ],
  "play-next/resort70.js": [
    [
      "'height':'clamp(120px,23dvh,220px)'",
      "'height':'auto'",
      1
    ],
    [
      "'object-fit':'contain','object-position':'center'",
      "'object-fit':'contain','object-position':'center','aspect-ratio':'auto'",
      1
    ],
    [
      "'position':'relative','inset':'auto','display':'block','transform':'none','margin':'0','max-width':'100%','white-space':'normal'",
      "'position':'relative','inset':'auto','display':'block','transform':'none','margin':'0','max-width':'100%','white-space':'normal','border-radius':'0','width':'100%','box-sizing':'border-box'",
      1
    ]
  ],
  "play-next/resort70.css": [
    [
      "__APPEND__",
      "\n/* 71.25: let the original aspect ratio determine the full-width scene height. No letterbox or cropping. */\n#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle .sheet.rw7063surface .rw7063cinema .rw7063stage.rw7123Uncropped>.rw7063sceneArt{width:100%!important;height:auto!important;max-height:none!important;min-height:0!important;aspect-ratio:auto!important;object-fit:contain!important;flex:none!important}\n",
      0
    ]
  ],
  "play-next/sw.js": [
    [
      "inside68.js?v=7124-story-clean",
      "inside68.js?v=7125-scope-fix",
      2
    ],
    [
      "resort70.css?v=7124-story-clean",
      "resort70.css?v=7125-scope-fix",
      2
    ],
    [
      "story-scene7066.js?v=7124-story-clean",
      "story-scene7066.js?v=7125-scope-fix",
      2
    ],
    [
      "resort70.js?v=7124-story-clean",
      "resort70.js?v=7125-scope-fix",
      2
    ],
    [
      "65.9-social-r4-resort7124-story-clean",
      "65.9-social-r4-resort7125-scope-fix",
      1
    ]
  ],
  "play-next/mobile-release.json": [
    [
      "65.9-social-r4-resort7124-story-clean",
      "65.9-social-r4-resort7125-scope-fix",
      1
    ],
    [
      "\"uiVersion\":\"71.24\"",
      "\"uiVersion\":\"71.25\"",
      1
    ],
    [
      "71.24 · Чистая сюжетная линия",
      "71.25 · Точное восстановление задания",
      1
    ]
  ],
  "play-next/tests/choice-grid-7121.cjs": [
    [
      ".uiVersion,'71.24'",
      ".uiVersion,'71.25'",
      1
    ],
    [
      "'resort70.css?v=7124-story-clean','inside68.js?v=7124-story-clean'",
      "'resort70.css?v=7125-scope-fix','inside68.js?v=7125-scope-fix'",
      1
    ],
    [
      "Версия игры 71.24",
      "Версия игры 71.25",
      1
    ]
  ]
};
for(const [p,changes] of Object.entries(edits)){let s=fs.readFileSync(p,'utf8');for(const [a,b,n] of changes){if(a==='__APPEND__'){s+=b;continue}if(s.split(a).length!==n+1)throw Error(p+' missing or duplicate anchor '+a.slice(0,120));s=s.replaceAll(a,b)}fs.writeFileSync(p,s)}
