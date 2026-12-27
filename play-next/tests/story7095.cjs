const assert=require('node:assert/strict'),P=require('../story-scene7066.js');
function check(id,choice,result,expected,speaker,actions,label=''){const h={id,choice,result,people:['sergey'],label};const before=JSON.stringify(h),lines=P.responseLines(h);assert.match(lines.join(' '),expected,id);if(speaker)assert.equal(P.responseSpeaker7095(lines),speaker,id);assert.deepEqual(P.responseActions7095(h,lines),actions,id);assert.equal(JSON.stringify(h),before,id);assert.ok(lines.includes(result),id+' keeps receipt');}
check('dark.decision','work','После смены или поручения закрой день.',/реаль|действительно/,'relex',['work','gig']);
check('price.health','rest','Открой прогулку или отдых, затем вернись к истории.',/восстановись/,'relex',['care','walk']);
check('love.meet','pier','Пока город спит, вы рисуете лодки.',/Садись ближе/,'marina',[]);
check('again.terms','practice','Оплата только после штатной проверки.',/Выбирай поручение или смену/,'victor',['gig','work']);
check('scale.finance','field','Пройдись бесплатно или смени регион. Это не покупка.',/бесплатно пройтись/,'denis',['walk','travel']);
check('heritage.manager','hold','Ни одна должность не изменена.',/передать дела/,'relex',[]);
assert.equal(P.responseSpeaker7095(['41 · 1 RC','Денис · Хорошо.'],'lexi'),'denis');
assert.deepEqual(P.responseActions7095({id:'heritage.end',choice:'free'},[]),[]);
console.log('PASS contextual replies from actual speaker, unchanged receipts, optional action links, no mutation');
