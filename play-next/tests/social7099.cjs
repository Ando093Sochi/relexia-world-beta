const assert=require('node:assert/strict'),P=require('../story-scene7066.js'),fs=require('node:fs'),path=require('node:path');
const opts=[
 ['test.road','solo','go','Открой карту и сравни цены.','lexi',['travel']],
 ['test.road','max','solo','Группу собирать не обязательно.','max',['travel']],
 ['test.road','artem','go','Открой карту и сравни цены.','artem',['travel']],
 ['love.values','base','career','В расписании придётся защищать время для себя и близких.','lexi',[]],
 ['love.values','base','freedom','В расписании придётся защищать время для себя и близких.','lexi',[]],
 ['love.trust','calm','ask','Артём убирает телефон.','artem',[]],
 ['love.trust','calm','private','Снимок остаётся у тебя.','artem',[]],
 ['love.trust','repair','pause','Вопрос остался открытым.','marina',[]],
 ['love.escape','two','walk','Выбрано · Пешком по берегу','marina',['walk']],
 ['love.escape','two','mountain','Выбрано · На автобусе в горы','marina',['mountain','travel']],
 ['love.escape','two','spa','Выбрано · Отель, ресторан и SPA','marina',['leisure']],
 ['love.escape','two','skip','Выбрано · В другой раз','marina',[]],
 ['love.escape','one','skip','Выбрано · Остаться дома','lexi',['care']],
 ['love.shift','base','work','Подмена оплачивается только за пройденную смену.','relex',['work']],
 ['love.house','own','apart','Выбрано · Сохранить личное пространство','lexi',['housing']],
 ['love.signal','invite','space','Личные приглашения прекращаются.','marina',[]],
 ['love.budget','base','own','Выбрано · Полная самостоятельность','relex',['budget']],
 ['love.budget','base','separate','Выбрано · Раздельные финансы','relex',['budget']],
 ['love.future','base','solo','Личные цели в приоритете.','lexi',[]]
];
for(const [id,variant,choice,result,speaker,actions] of opts){const h={id,variant,choice,result},before=JSON.stringify(h),lines=P.responseLines(h);assert.equal(P.responseSpeaker7095(lines),speaker,id+'/'+choice);assert.deepEqual(P.responseActions7095(h,lines),actions,id+'/'+choice);if(!result.startsWith('Выбрано'))assert(lines.includes(result),id+' keeps receipt');assert.equal(JSON.stringify(h),before,id)}
assert.notEqual(P.responseLines({id:'love.values',choice:'career'})[0],P.responseLines({id:'love.values',choice:'freedom'})[0]);
assert.notEqual(P.responseLines({id:'love.escape',choice:'walk',variant:'two'})[0],P.responseLines({id:'love.escape',choice:'mountain',variant:'two'})[0]);
assert.equal(P.sceneFor({id:'love.meet',choice:'tea',variant:'date'}).asset,'love7099-tea.webp');
assert.equal(P.sceneFor({id:'love.meet',choice:'pier',variant:'date'}).asset,'sketch7072.webp');
assert.equal(P.sceneFor({id:'test.result',variant:'warn'}).asset,'slot7094-group.webp');
assert.equal(P.sceneFor({id:'love.circle',variant:'guest',region:'mountain',who:'marina'}).asset,'love7099-mountain.webp');
assert.match(P.responseLines({id:'test.story',variant:'denis',choice:'sum',result:'«Тысяча двести до послезавтра. Я уже договорился о выплате».'})[0],/Денис · Не хватает 1 200/);
assert.match(P.responseLines({id:'life.plan',choice:'business'})[0],/Рицу.*Софией/);
assert(fs.existsSync(path.join(__dirname,'../art/live7042/love7099-tea.mp4')));
console.log('PASS branch-specific speaker, dialogue, direct plan actions, unchanged receipt and separate evening scene');
