from pathlib import Path
p=Path('play-next/index.html'); s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
model=r"""
const housekeeping7142Shifts=[
 {title:'Осмотр и подготовка номера',cases:[
 ['check','Номер после выезда','Гость выехал. В номере на тумбочке лежат часы. Что сначала?','Сообщить администратору и зарегистрировать находку','Убрать часы в карман до конца смены','Выбросить вместе с мусором','Находки регистрируют и передают по установленному порядку. Личные вещи не забирают.','Находка зарегистрирована. Можно начать уборку.','hotel7078-maid','Находка учтена'],
 ['priority','Очередь номеров','Один гость уже выехал, другой живёт третьи сутки. На какой номер поставить приоритет перед заездом?','Сначала освободившийся номер под заезд','Сначала занятый номер без согласования','Оба отметить готовыми до уборки','После выезда нужна полная уборка до следующего гостя. Текущую уборку согласуют.','Освободившийся номер поставлен первым.','hotel7078-maid','Очередь согласована'],
 ['cart','Тележка','На тележке нет чистой простыни, а номер ещё не готов. Что сделать?','Пополнить тележку в бельевой','Застелить кровать использованной простынёй','Пропустить кровать и сдать номер','Чистое бельё обязательно. При нехватке берём его из бельевой, а не сдаём номер.','Комплект собран.','hotel7097-maid-cart','Тележка укомплектована'],
 ['cloth','Раздельный инвентарь','Пора вытереть пыль и санузел. Как разделишь тряпки?','Зелёная для пыли, оранжевая для санузла','Оранжевая для пыли, зелёная для санузла','Одна тряпка для всех поверхностей','Раздельные тряпки не переносят загрязнения из санузла в жилую часть.','Инвентарь подготовлен правильно.','hotel7078-maid','Инвентарь разделён']
 ]},
 {title:'Бельевая и прачечная',cases:[
 ['count','Сбор белья','Приготовь комплект на номер с одной кроватью и двумя гостями: одна простыня, один пододеяльник, две наволочки. Что взять?','1 простыню, 1 пододеяльник, 2 наволочки','2 простыни, 2 пододеяльника, 1 наволочку','1 простыню и ничего больше','Комплект сверяют с кроватью и количеством гостей, а не берут произвольно.','Постельный комплект собран.','hotel7097-maid-linen','Постельное бельё собрано'],
 ['towels','Комплект полотенец','На двоих нужно по банному и лицевому полотенцу и один коврик. Что сложить?','2 банных, 2 лицевых и 1 коврик','2 банных и 1 лицевое','1 банное, 2 лицевых и 2 коврика','У каждого гостя свой комплект. Один коврик предназначен для номера.','Полотенца учтены.','hotel7097-maid-linen','Полотенца собраны'],
 ['laundry','Сдача прачечной','В мешке 4 простыни и 5 пододеяльников. В накладной только 8 изделий. Как поступишь?','Пересчитать, исправить накладную на 9','Отдать и подписать 8','Убрать одну простыню без записи','Количество считают до передачи. 4 + 5 = 9. Расхождение фиксируют.','Накладная исправлена, 9 изделий сданы.','hotel7097-maid-linen','Прачечная: 9 изделий'],
 ['short','Возврат прачечной','Прачечная привезла 8 изделий из 9 принятых. Что делать?','Записать недостачу и свериться с прачечной','Подписать полный возврат','Списать недостачу без причины','Недостачу фиксируют по накладной. Не подтверждаем возврат того, чего нет.','Расхождение зарегистрировано.','hotel7097-maid-linen','Недостача оформлена']
 ]},
 {title:'Контроль качества и работа с гостями',cases:[
 ['guest','Текущая уборка','На двери занятого номера висит «Не беспокоить». Гость не отвечает. Как поступить?','Не входить, согласовать время через администратора','Открыть мастер-ключом и быстро убрать','Отметить уборку выполненной','Личное пространство гостя защищено. Неотложные ситуации передают ответственному, обычную уборку согласуют.','Уборка перенесена, гость не потревожен.','hotel7097-maid-cart','Время уборки согласовано'],
 ['period','Плановое обслуживание','Гость проживает третьи сутки и просит уборку. Какой план?','Текущая сейчас, полная на седьмые сутки или после выезда','Только менять постель каждый день','Ничего до выезда','Текущая уборка каждые три дня, полная каждые семь и после выезда; запрос гостя учитывают.','План уборки обновлён.','hotel7078-maid','График обновлён'],
 ['complaint','Жалоба гостя','Гость говорит, что в номере не хватает полотенца. В тележке чистое есть. Что ответишь?','Извиниться, принести чистое и сообщить о выполнении','Сказать, что сегодня уборка не по графику','Попросить гостя самому искать бельевую','Просьбу гостя выполняют без спора, если есть возможность. Фиксируют результат.','Чистое полотенце доставлено.','hotel7097-maid-linen','Жалоба закрыта'],
 ['quality','Сдача номера','На финальной проверке обнаружил сломанный светильник. Заезд через час. Что сделать?','Сообщить технику и администратору, дождаться подтверждения готовности','Отметить номер чистым и готовым','Скрыть поломку до следующей уборки','Готовый номер должен быть исправным. Заявка технику и контроль администратора обязательны.','Заявка создана. Номер проверен после устранения.','hotel7078-maid','Готовность подтверждена']
 ]}
];
function housekeeping7142Available(s){const r=s.restaurant7126;return !!(restaurant7126Available(s)&&r?.qualified&&r.decision&&!r.active)}
function housekeeping7142Priority(s){const x=s.housekeeping7142;return housekeeping7142Available(s)&&(!x||!x.deferred)&&x?.phase!=='finished'}
function housekeeping7142CanStart(s,x){
 if(!housekeeping7142Available(s)||!x||x.phase!=='ready'||x.active||x.review?.length||x.completed.length>=3)return false;
 if(s.career.day===s.day&&s.career.shifts>0||s.career.last.maid===s.day||x.completed.some(a=>a.day===s.day))return false;
 if(s.seasonWork53?.day===s.day&&!s.seasonWork53.paid)return false;
 const teamShift=hotel519View(s);if(teamShift&&!teamShift.paid)return false;
 const cal=life7017State(s);return !cal||(cal.assets?.path!=='independent'&&!life7017Worked(s)&&life7017CareerAccess(s,'maid').ok);
}
function housekeeping7142Case(x){
 const a=x.active;if(!a)return null;
 const row=housekeeping7142Shifts[a.shift]?.cases[a.index];
 if(!row)return null;
 const [id,title,prompt,correct,bad1,bad2,reason,positive,art,result]=row;
 const options=[{id:'a',label:correct,correct:true},{id:'b',label:bad1,correct:false},{id:'c',label:bad2,correct:false}];
 const rotate=(a.day+a.index+a.shift)%3;
 return {id,title,prompt,reason,positive,art,result,options:[...options.slice(rotate),...options.slice(0,rotate)]};
}
function housekeeping7142View(s){
 const x=s.housekeeping7142,review=x?.review?.[0],row=review&&housekeeping7142Shifts.flatMap(z=>z.cases).find(z=>z[0]===review);
 return {available:housekeeping7142Available(s),state:x,canStart:housekeeping7142CanStart(s,x),case:x&&housekeeping7142Case(x),quote:Math.floor(careerPay(s,careerRole('maid'))/2),title:x&&housekeeping7142Shifts[x.active?.shift??x.completed.length]?.title,rep:career7014Stat(s,'maid').rep,review:row&&{id:row[0],title:row[1],prompt:row[2],art:row[8],reason:row[6],options:[{id:'b',label:row[4]},{id:'a',label:row[3]},{id:'c',label:row[5]}]}};
}
function housekeeping7142Event(s,e){
 exact109(e,'t,kind,day,choice');const check=(v,m='Действие недоступно')=>{if(!v)throw Error(m)};
 check(e.day===s.day&&housekeeping7142Available(s)&&typeof e.choice==='string');
 const k=e.kind,c=e.choice,receipt=(desc,delta=0)=>({desc,delta});let x=s.housekeeping7142;
 if(k==='open'){check(c==='yes'&&(!x||x.deferred)&&x?.phase!=='finished');if(!x)x=s.housekeeping7142={phase:'office',completed:[],active:null,deferred:false};x.deferred=false;return receipt('Открыт блок службы номерного фонда')}
 if(k==='defer'){check(c==='later'&&!x?.active&&x?.phase!=='finished');if(!x)x=s.housekeeping7142={phase:'office',completed:[],active:null,deferred:true};x.deferred=true;return receipt('Стажировка отложена')}
 check(x&&!x.deferred&&x.phase!=='finished');
 if(k==='office'){check(x.phase==='office'&&c==='ritsa');x.phase='manager';return receipt('Лекси направила на стажировку в Рицу')}
 if(k==='brief'){check(x.phase==='manager'&&c==='ready');x.phase='ready';return receipt('Инструктаж и бесплатная форма получены')}
 if(k==='start'){check(c==='shift'&&housekeeping7142CanStart(s,x));s.career.role='maid';const pending=x.pending?.shift===x.completed.length?x.pending:null;x.active={shift:x.completed.length,index:0,day:s.day,wage:Math.floor(careerPay(s,careerRole('maid'))/2),errors:pending?.errors||0,answers:pending?.answers||0,wrong:pending?.wrong||[],done:[]};delete x.pending;return receipt('Начата смена службы номерного фонда')}
 if(k==='abandon'){check(c==='stop'&&x.active);const a=x.active;x.pending={shift:a.shift,errors:a.errors,answers:a.answers,wrong:a.wrong};x.active=null;return receipt('Смена прервана без оплаты')}
 if(k==='review'){check(!x.active&&x.review?.length&&s.day>x.reviewDay&&['a','b','c'].includes(c));const row=housekeeping7142Shifts.flatMap(z=>z.cases).find(z=>z[0]===x.review[0]);check(row);if(c==='a'){x.review.shift();delete x.reviewFeedback}else x.reviewFeedback=row[6];return receipt(c==='a'?'Повторный инструктаж пройден':'Повторный инструктаж: '+row[6])}
 if(k==='finish'){check(c==='confirm'&&x.completed.length===3&&!x.active&&!x.review?.length);x.phase='finished';const cv=s.route701?.career7014,st=career7014Stat(s,'maid');st.trained=true;if(cv)cv.stats.maid=st;else (s.housekeeping7142Career??={}).maid=st;return receipt('Квалификация службы номерного фонда подтверждена')}
 const a=x.active;check(a&&a.day===s.day&&s.career.role==='maid'&&!(s.career.day===s.day&&s.career.shifts>0));const q=housekeeping7142Case(x);
 if(k==='answer'){check(q&&!a.feedback);const o=q.options.find(z=>z.id===c);check(o);a.answers++;if(!o.correct){a.errors++;if(!a.wrong.includes(q.id))a.wrong.push(q.id)}a.feedback={correct:o.correct,selected:o.label,text:o.correct?q.positive:q.reason};return receipt(o.correct?'Верное решение':'Наставник объяснил ошибку')}
 if(k==='continue'){check(c==='ack'&&a.feedback);if(a.feedback.correct){a.done.push({id:q.id,result:q.result});a.index++}delete a.feedback;return receipt('Инструктаж продолжен')}
 if(k==='close'){
 check(c==='finish'&&!q&&!a.feedback&&a.done.length===4&&!x.completed.some(z=>z.day===s.day||z.shift===a.shift)&&Number.isSafeInteger(a.wage)&&a.wage>0&&Number.isSafeInteger(s.cash+a.wage),'Смена ещё не выполнена');
 const grade=restaurant7138Grade(a.errors),st=career7014Stat(s,'maid'),before=st.rep;st.rep=live7016Clamp(before+grade.rep);st.shifts++;st.earned+=a.wage;st.lastDay=s.day;
 const cv=s.route701?.career7014;if(cv){st.liveGrade??=Math.max(0,st.shifts-1>=8?2:st.shifts-1>=3?1:0);if(!cv.development7048)career7016Promote(st,st.liveGrade);else {const d=cv.development7048,q=d.roles.maid??={points:0,goodShifts:0,decisions:0},points=a.errors<=2?6:a.errors<=4?1:0;q.points+=points;q.goodShifts+=Number(a.errors<=2);q.decisions+=a.answers;d.skills[career7048Domains.maid]+=points}cv.stats.maid=st;cv.role='maid';cv.history.push({id:'maid',mode:'intern',day:s.day,pay:a.wage,result:{cost:0,benefit:0,risk:a.errors>=5?1:0,rep:st.rep-before},choices:{housekeeping7142:a.shift}});if(cv.history.length>250)cv.history.shift()}else (s.housekeeping7142Career??={}).maid=st;
 const career=s.career;career.day=s.day;career.shifts=1;career.last.maid=s.day;career.counts.maid=(career.counts.maid||0)+1;s.xp+=12;if(s.work61)delete s.work61.maid;
 x.completed.push({shift:a.shift,day:s.day,pay:a.wage,answers:a.answers,errors:a.errors,done:a.done,grade:grade.label,comment:grade.comment,before,after:st.rep});if(a.errors>=8){x.review=a.wrong.slice(0,3);x.reviewDay=s.day}x.active=null;return receipt('Оплата стажировки · служба номерного фонда',a.wage)
 }
 throw Error('Неизвестное действие службы номерного фонда')
}"""
once('function restaurant7126Available(s){',model+'\nfunction restaurant7126Available(s){')
once("if(t==='restaurant7134'){check(restaurant7126Available(s));return false}","if(t==='housekeeping7142'){check(housekeeping7142Available(s));return false}\n if(s.housekeeping7142?.active&&(t==='day'||t==='life7017'&&k==='day'||t==='hire43'||/^shift\\d+$/.test(t)||t==='career7014'&&['start','leave'].includes(k)||t.startsWith('restaurant')))throw Error('Сначала сдай или прерви смену номерного фонда');\n if(t==='restaurant7134'){check(restaurant7126Available(s));return false}")
once("case 'restaurant7126':{const a=restaurant7126Event(s,e);delta=a.delta;desc=a.desc;break;}","case 'housekeeping7142':{const a=housekeeping7142Event(s,e);delta=a.delta;desc=a.desc;break;}case 'restaurant7126':{const a=restaurant7126Event(s,e);delta=a.delta;desc=a.desc;break;}")
once('return {route701,restaurant7134Catalog,','return {route701,housekeeping7142View,housekeeping7142Priority,restaurant7134Catalog,')
once('let trained=!!(old?.trained||priorPay);','let trained=!!(old?.trained||priorPay||s.housekeeping7142Career?.[id]?.trained);')
once('...s.restaurant7138Career?.[id],...old,trained','...s.restaurant7138Career?.[id],...s.housekeeping7142Career?.[id],...old,trained')
once("if(priority==='offer')return restaurant7128Intro(s);return false;","if(priority==='offer')return restaurant7128Intro(s);if(M.housekeeping7142Priority(s))return housekeeping7142Board(),true;return false;")
ui=r"""
function housekeeping7142Board(){
 const s=S(),v=M.housekeeping7142View(s),x=v.state;
 if(!v.available)return lifeStory();
 sheet('Служба номерного фонда · Рица');
 const root=el('section','rw7126restaurant rw7142housekeeping');rows.append(root);
 const n=(tag,text,cls='')=>{const a=el(tag,cls);a.textContent=text;root.append(a);return a};
 const b=(label,fn,cls='',p=root)=>{const a=add(label,fn,cls,false,p);a.dataset.housekeeping7142=label;return a};
 const go=(kind,choice)=>{const scroll=rows.scrollTop;if(event('housekeeping7142',kind,{choice})){RW72.flush();housekeeping7142Board();if(['answer','continue','review'].includes(kind))rows.scrollTop=scroll}};
 const grid=opts=>{const g=el('div','rw7126grid rw7132Answers');root.append(g);for(const [label,fn] of opts)b(label,fn,'rw7126tile',g)};
 const scene=(key,alt)=>{const stage=el('figure','rw7135scene');const img=el('img','rw7128art');img.src='art/'+key+'.webp';img.alt=alt;img.decoding='async';stage.append(img);const clips=['hotel7078-maid','hotel7097-maid-cart','hotel7097-maid-linen','story81-desk-lexi'];if(clips.includes(key)){const vid=el('video','rw7128art');vid.src='art/live7042/'+key+'.mp4';vid.poster=img.src;vid.muted=true;vid.autoplay=true;vid.loop=true;vid.playsInline=true;vid.preload='metadata';vid.style.display='none';vid.setAttribute('aria-label',alt);vid.addEventListener('loadeddata',()=>{img.style.display='none';vid.style.display='block'});vid.addEventListener('error',()=>{vid.style.display='none';img.style.display='block'});stage.append(vid)}root.append(stage)};
 n('small','День '+s.day+' · Смены '+(x?.completed.length||0)+'/3 · Репутация '+v.rep+'/100','rw7126meta');
 if(!x||x.deferred){scene('story81-desk-lexi','Лекси в кабинете');n('h2','Лекси · новая специальность');n('p','Ты освоил ресторан. Теперь разберёмся, как готовят номера к заезду. Стажировка в Рице: три смены, бесплатно, оплата '+fmt(v.quote)+' за смену.');grid([['Начать стажировку',()=>go('open','yes')],['Позже',()=>{if(x?.deferred||event('housekeeping7142','defer',{choice:'later'})){RW72.flush();lifeStory()}}]]);return}
 if(x.phase==='finished'){scene('hotel7078-maid','Грейс Рица · служба номерного фонда');n('h2','Квалификация подтверждена');n('p','Три смены завершены. Можно работать горничной в карьерном разделе по штатной ставке.');b('Вернуться к истории',lifeStory,'primary');return}
 if(x.phase==='office'){scene('story81-desk-lexi','Лекси в кабинете');n('h2','Лекси · Грейс Рица');n('p','Сегодня познакомишься с номерным фондом. Согласуй работу с ответственным сотрудником, получите форму и план.');b('Поехать в Рицу',()=>go('office','ritsa'),'primary');return}
 if(x.phase==='manager'){scene('hotel7078-maid','Рица · обучение горничной');n('h2','Инструктаж');n('p','Форма выдаётся бесплатно. Перед уборкой проверяем статус номера, комплект и личные вещи гостя; после уборки проводим контроль.');b('Получить форму и план',()=>go('brief','ready'),'primary');return}
 if(x.active){const a=x.active,q=v.case;scene(q?.art||'hotel7078-maid',q?.title||'Рица · итог смены');n('small','Смена '+(a.shift+1)+' · '+Math.min(a.index+1,4)+'/4 · Ошибок '+a.errors,'rw7126meta');n('h2',q?.title||'Сдать смену');
 if(a.feedback){n('p','Алексей: '+a.feedback.selected,'rw7134reply');n('p',(a.feedback.correct?'Всё верно. ':'Пока неправильно. ')+a.feedback.text,'rwTaskPrompt');b(a.feedback.correct?'Продолжить':'Попробовать ещё раз',()=>go('continue','ack'),'primary')}
 else if(q){n('p',q.prompt,'rwTaskPrompt');grid(q.options.map(o=>[o.label,()=>go('answer',o.id)]))}
 else{for(const r of a.done)n('p','✓ '+r.result,'rw7138line');b('Сдать смену · '+fmt(a.wage),()=>go('close','finish'),'primary')}
 b('Прервать смену без оплаты',()=>go('abandon','stop'),'rw7126back');return}
 const last=x.completed.at(-1);
 if(last?.day===s.day){scene('hotel7078-maid','Рица · итоги');n('h2','Смена сдана · '+last.grade);n('p',last.comment);n('p','Оплата '+fmt(last.pay)+' · Ошибок '+last.errors+' · Репутация '+last.before+' → '+last.after,'rwTaskPrompt');for(const r of last.done)n('p','✓ '+r.result,'rw7138line');b('Завершить день',()=>endDay(housekeeping7142Board),'primary');b('Отложить стажировку',()=>{if(event('housekeeping7142','defer',{choice:'later'})){RW72.flush();lifeStory()}},'rw7126back');return}
 if(v.review){scene(v.review.art,v.review.title);n('h2','Повторный инструктаж');n('p',v.review.prompt,'rwTaskPrompt');if(x.reviewFeedback)n('p',x.reviewFeedback,'rw7134solution');grid(v.review.options.map(o=>[o.label,()=>go('review',o.id)]));return}
 if(x.completed.length===3){scene('hotel7078-maid','Рица · подтверждение квалификации');n('h2','Стажировка завершена');b('Подтвердить квалификацию',()=>go('finish','confirm'),'primary');return}
 scene(['hotel7078-maid','hotel7097-maid-linen','hotel7097-maid-cart'][x.completed.length],v.title);n('h2',v.title);n('p','Оплата после сдачи: '+fmt(v.quote)+' · 4 рабочих ситуации','rwTaskPrompt');if(v.canStart)b('Начать смену',()=>go('start','shift'),'primary');else {n('p','Сегодня другая смена уже оплачена или активна. Продолжим в свободный день.');b('Завершить день',()=>endDay(housekeeping7142Board),'primary')};b('Отложить стажировку',()=>{if(event('housekeeping7142','defer',{choice:'later'})){RW72.flush();lifeStory()}},'rw7126back')
}"""
once("let restaurant7126Card='',restaurant7126Panel='work';",ui+"\nlet restaurant7126Card='',restaurant7126Panel='work';")
once("if(M.restaurant7126View(s).available)btn(s.restaurant7126?", "if(M.housekeeping7142View(s).available&&s.housekeeping7142?.phase!=='finished')btn('Служба номерного фонда · стажировка',housekeeping7142Board,'primary');\n  if(M.restaurant7126View(s).available)btn(s.restaurant7126?")
# ensure existing restaurant-related code untouched; UI version/cache candidate.
s='\n'.join(line if line.startswith('const econ229Data=') else line.replace('71.41','71.42') for line in s.split('\n'));p.write_text(s)
q=Path('play-next/sw.js');q.write_text(q.read_text().replace('resort7141-allergen-clarity','resort7142-housekeeping'))
q=Path('play-next/mobile-release.json');q.write_text(q.read_text().replace('resort7141-allergen-clarity','resort7142-housekeeping').replace('71.41','71.42').replace('À la carte: понятные аллергены','Служба номерного фонда'))
q=Path('play-next/tests/choice-grid-7121.cjs');q.write_text(q.read_text().replace('71.41','71.42'))
