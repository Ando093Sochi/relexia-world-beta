const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

function inspect(source,assert){
 const end="return {show,hide,presets,skinTones,hairTones,irisTones,shoeTones}";
 if(!source.includes(end))throw Error("Renderer API anchor missing");
 const studio=new Function(source.replace(end,"return {eye,motion,palette,figure,tailor,expression,presets}")+";return Studio68;")();
 const a={sex:0,weight:76,height:178,muscle:30,skin:0,hair:0,shoe:0,outfit:0,eyes:0,iris:0,style:0,age:26};
 const trace=[],gradient={addColorStop(){}};
 const p={g:{save(){},restore(){},translate(){},getTransform(){return {a:1}},createRadialGradient(){return gradient}},path(...args){trace.push(["path",...args]);return {}},light(...args){trace.push(["light",...args])},line(...args){trace.push(["line",...args])},oval(...args){trace.push(["oval",...args])},ramp(){return gradient},inside(_,fn){fn()},local(x,y,angle,sx,sy,fn){trace.push(["local",x,y,angle,sx,sy]);fn()}};
 studio.eye(p,a,studio.palette(a),studio.motion(0,"neutral",true,0),1);
 const iris=trace.find(x=>x[0]==="oval"&&x[5]===gradient);
 assert(iris&&iris[3]<=5.8&&iris[4]<=6.5,"Adult iris geometry");
 const faces=new Set();
 for(const action of ["neutral","smile","joy","angry","sad","tired","surprise","talk"]){
  trace.length=0;studio.expression(p,a,studio.palette(a),studio.motion(.4,action,false,0));faces.add(JSON.stringify(trace));
 }
 assert(faces.size===8,"Eight distinct face traces");
 let combinations=0;
 for(const sex of [0,1])for(const [name,weight,muscle] of studio.presets)for(let outfit=0;outfit<4;outfit++){
  const person={...a,sex,weight,muscle,outfit,style:sex?3:0};
  for(const action of ["neutral","smile","joy","angry","sad","tired","surprise","talk","walk","hello","purchase","money","fail"]){
   trace.length=0;studio.figure(p,person,140,430,1,.65,action);
   assert(trace.some(x=>x[0]==="local"&&x[4]===(sex?.80:.84)&&x[5]===.86),"Neck-anchored adult head transform");
   assert(!JSON.stringify(trace).includes("NaN"),"Finite drawing geometry");
   assert(trace.length>20,"Complete figure");
   combinations++;
  }
 }
 return {combinations,distinctFaceTraces:faces.size,iris:[iris[3],iris[4]]};
}
test('68.6 adult face geometry, independent emotions and preserved wardrobe/build combinations',()=>{const result=inspect(fs.readFileSync(path.join(__dirname,'../play/avatar68.js'),'utf8'),assert.ok);assert.equal(result.combinations,832);assert.equal(result.distinctFaceTraces,8);});
