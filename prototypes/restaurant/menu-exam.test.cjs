'use strict';
const fs=require('node:fs');const assert=require('node:assert/strict');const html=fs.readFileSync(__dirname+'/menu-exam.html','utf8');const first=html.match(/<script>([\s\S]*?)<\/script>/)[1];const m={exports:{}};new Function('module',first)(m);const data=JSON.parse(html.slice(html.indexOf('const DATA=')+11,html.indexOf(';\nconst M=')));const Menu=m.exports.create(data);const Exam=(function createExam(Menu,data){
 const hotels=['global','lazur'];
 const total=h=>data.find(d=>d.id==='caesar').priceRC[h]+data.find(d=>d.id==='carbonara').priceRC[h];
 const diff=()=>Math.abs(data.find(d=>d.id==='mussels').priceRC.global-data.find(d=>d.id==='mussels').priceRC.lazur);
 const pool=h=>[
 ['total','Цезарь и карбонара. Сколько стоит заказ?',total(h)+' RC',[total(h)-50+' RC',total(h)+100+' RC',total(h)+50+' RC'],'Сложи цены двух блюд: '+total(h)+' RC.'],
 ['milk','У гостя аллергия на молоко. Что делать?','Уточнить состав, техкарту и перекрёстный контакт у кухни',['Гарантировать безопасность','Просто убрать соус','Ответить по памяти'],'Состав и риск контакта подтверждает кухня.'],
 ['soup','Что входит в учебную уху по-фински?','Рыба, картофель, сливки',['Рыба, рис, томаты','Курица, картофель, сливки','Рыба, грибы, сыр'],'Учебный состав: рыба, картофель, сливки.'],
 ['mussels','На сколько отличаются цены мидий в двух ресторанах?',diff()+' RC',[diff()-30+' RC',diff()+20+' RC',diff()+40+' RC'],'Разница: '+diff()+' RC.'],
 ['refusal','Гость отказался от блюда. Что делать?','Проверить чек и причину, согласовать замену или возврат со старшим',['Удалить заказ без согласования','Заставить оплатить','Обещать возврат без проверки'],'Сначала чек, причина и согласование со старшим.']
 ].map(([id,question,right,wrong,feedback])=>({id,question,feedback,options:[right,...wrong].map((label,i)=>({id:id+':'+i,label,correct:i===0}))}));
 function shuffled(xs,seed){let z=xs.slice();for(let i=z.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let j=seed%(i+1);[z[i],z[j]]=[z[j],z[i]]}return z}
 const eligible=s=>hotels.includes(s.hotel)&&Menu.complete(s);
 function start(s,attempt=1){if(!eligible(s)||!Number.isSafeInteger(attempt)||attempt<1)throw Error('Complete menu first');return {version:1,hotel:s.hotel,attempt,questions:['total',...shuffled(pool(s.hotel).map(x=>x.id).filter(x=>x!=='total'),attempt+(s.hotel==='global'?17:41)).slice(0,3)],answers:[],status:'active'}}
 function current(e){if(e.status!=='active')return null;const q=pool(e.hotel).find(x=>x.id===e.questions[e.answers.length]);return {...q,options:shuffled(q.options,e.attempt*31+e.answers.length*13+(e.hotel==='global'?7:19))}}
 function answer(s,e,qid,oid){if(!eligible(s)||s.hotel!==e.hotel)throw Error('Wrong hotel or incomplete menu');const q=current(e);if(!q||q.id!==qid)throw Error('Stale question');const o=q.options.find(x=>x.id===oid);if(!o)throw Error('Unknown answer');let answers=[...e.answers,{qid,oid}];return {...e,answers,status:!o.correct?'failed':answers.length===4?'passed':'active'}}
 function restore(s,x){if(!x||x.version!==1||x.hotel!==s.hotel||!Array.isArray(x.answers)||x.answers.length>4)throw Error('Invalid save');let e=start(s,x.attempt);if(JSON.stringify(e.questions)!==JSON.stringify(x.questions))throw Error('Invalid questions');for(const a of x.answers)e=answer(s,e,a.qid,a.oid);if(e.status!==x.status)throw Error('Invalid result');return e}
 function retry(s,e){if(e.status!=='failed'||e.hotel!==s.hotel)throw Error('Retry only after failure in same hotel');return start(s,e.attempt+1)}
 return {eligible,start,current,answer,restore,retry,pool};
})(Menu,data);const verify=function verify(Menu,data,Exam,assert){
 let n=0;const test=(label,fn)=>{fn();n++};
 const complete=h=>{let s=Menu.initial(h);for(const d of data){s=Menu.study(s,d.id);s=Menu.answer(s,d.id,Menu.card(s,d.id).options.findIndex(o=>o.correct));s=Menu.record(s,d.id)}return s};
 const right=(s,e)=>{const q=Exam.current(e);return Exam.answer(s,e,q.id,q.options.find(o=>o.correct).id)};
 test('exam locked at zero dishes',()=>assert.throws(()=>Exam.start(Menu.initial())));
 test('exam locked with seven dishes',()=>{let s=complete('global');delete s.progress.global[data[0].id];assert.throws(()=>Exam.start(s))});
 test('eight dishes unlock four distinct questions',()=>{const e=Exam.start(complete('global'));assert.equal(new Set(e.questions).size,4)});
 test('global total',()=>assert.equal(Exam.pool('global')[0].options[0].label,'1365 RC'));
 test('lazur total',()=>assert.equal(Exam.pool('lazur')[0].options[0].label,'1280 RC'));
 test('deterministic questions and options',()=>{let s=complete('global');assert.deepEqual(Exam.current(Exam.start(s)),Exam.current(Exam.start(s)))});
 test('three answers insufficient, fourth passes',()=>{let s=complete('global'),e=Exam.start(s);for(let i=0;i<3;i++)e=right(s,e);assert.equal(e.status,'active');e=right(s,e);assert.equal(e.status,'passed')});
 test('wrong answer fails without changing menu',()=>{let s=complete('global'),e=Exam.start(s),q=Exam.current(e),before=JSON.stringify(s);e=Exam.answer(s,e,q.id,q.options.find(o=>!o.correct).id);assert.equal(e.status,'failed');assert.equal(JSON.stringify(s),before);assert.equal(Exam.retry(s,e).attempt,2)});
 test('cannot answer for another hotel',()=>{let s=complete('global'),e=Exam.start(s);assert.throws(()=>right(complete('lazur'),e))});
 test('cannot resume an exam at wrong hotel',()=>{let s=complete('global');assert.throws(()=>Exam.restore(complete('lazur'),Exam.start(s)))});
 test('save restores active and passed states',()=>{let s=complete('lazur'),e=Exam.start(s);e=right(s,e);assert.deepEqual(Exam.restore(s,JSON.parse(JSON.stringify(e))),e);while(e.status==='active')e=right(s,e);assert.deepEqual(Exam.restore(s,e),e)});
 test('reject fake passed state and repeated answer',()=>{let s=complete('global'),e=Exam.start(s);assert.throws(()=>Exam.restore(s,{...e,status:'passed'}));let q=Exam.current(e);e=right(s,e);assert.throws(()=>Exam.answer(s,e,q.id,q.options[0].id))});
 test('hotel progress remains independent',()=>{let s=complete('global');assert.equal(Menu.count(Menu.switchHotel(s,'lazur')),0)});
 return n;
};console.log(verify(Menu,data,Exam,assert)+' integration assertions passed');
