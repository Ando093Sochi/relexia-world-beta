// Painted character layers. Render on demand, never use a render loop on the map.
const Studio68=(()=>{
const images=new Map(),jobs=new WeakMap()
let frame=0
function load(key){
 if(!images.has(key))images.set(key,new Promise((resolve,reject)=>{
  const img=new Image()
  // Some preview hosts redirect artwork to a separate origin. Keep the tint layers readable.
  if(/^https?:$/.test(location.protocol))img.crossOrigin='anonymous'
  img.onload=()=>resolve(img)
  img.onerror=()=>{images.delete(key);reject(Error(key))}
  img.src='art/'+key+'681.webp'
 }))
 return images.get(key)
}
function surface(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 const g=c.getContext('2d',{willReadFrequently:true})
 g.imageSmoothingQuality='high'
 return g
}
function pixels(g,fn){
 const {width:w,height:h}=g.canvas
 let data;try{data=g.getImageData(0,0,w,h)}catch(e){if(e.name==='SecurityError')return;throw e}
 const p=data.data
 for(let k=0;k<p.length;k+=4){
  if(p[k+3]<25){p[k+3]=0;continue}
  fn(p,k,k/4%w,Math.floor(k/4/w))
 }
 g.putImageData(data,0,0)
}
const clamp=v=>Math.min(1,Math.max(0,v))
const tint=[[1.14,1.25,1.31],[1,1,1],[.89,.81,.72],[.68,.59,.56],[.46,.4,.4]]
function skin(p,k,n){
 const rgb=tint[n]||tint[1]
 for(let i=0;i<3;i++)p[k+i]*=rgb[i]
}
function head(img,a){
 const f=a.sex,i=a.style
 const center=(f?[177,537,894,1261,1624]:[174,535,890,1255,1614])[i]
 const left=(f?[0,334,736,1049,1476,1774]:[0,338,727,1054,1460,1774])
 const y=f?415:0,eye=f?262:220
 const g=surface(430,460)
 g.drawImage(img,left[i],y,left[i+1]-left[i],f?463:414,215+left[i]-center,0,left[i+1]-left[i],f?463:414)
 const age=clamp((a.age-31)/44)
 pixels(g,(p,k,x,v)=>{
  const u=Math.abs(x-215),r=p[k],l=p[k+1],b=p[k+2],z=v-eye
  const side=u>112&&z<57||u>117&&z>=57&&i===3||f&&u>101&&z>65&&i===3
  const hair=(z< -60&&i!==4||side||i===4&&z< -104)&&r<185&&r-l<53&&l-b<37
  const beard=!f&&a.beard&&z>63&&z<200&&((z>160-.006*u*u&&u<107)||(u>86&&z>65)||(z>83&&z<98&&u<46))
  if(hair||beard){
   let lum=.3*r+.5*l+.2*b
   const color=[[1.12,.81,.66],[1.77,.97,.66],[1.8,1.5,1.06],[.56,.54,.59],[1.66,1.62,1.6]][a.hair]
   if(beard)lum*=.41+.22*Math.sin(x*41+v*203)
   else if(a.hair===2||a.hair===4)lum+=35
   const grey=age*clamp(.24+u/145)
   const strength=beard?clamp((z-58)/35)*(a.beard===1?.36:.87):1
   for(let j=0;j<3;j++)p[k+j]+=strength*(lum*color[j]*(1-grey)+(lum+72)*grey-p[k+j])
  }else if(r>l+12&&r>68){
   skin(p,k,a.skin)
   if(age>0){
    const crease=(z>13&&z<42&&u>28&&u<80&&Math.abs(z-29+.009*(u-48)**2)<2)||(z< -52&&z> -84&&u<70&&((z+90+.0015*u*u)%14)<2)
    for(let j=0;j<3;j++)p[k+j]*=1-age*(crease?.23:.07)
   }
  }
 })
 if(a.extra===1){
  g.fillStyle='rgba(15,35,43,.74)';g.strokeStyle='#28242a';g.lineWidth=7
  for(let cx of [161,269]){g.beginPath();g.roundRect(cx-46,eye-22,92,59,[13,13,28,28]);g.fill();g.stroke()}
  g.beginPath();g.moveTo(206,eye-7);g.lineTo(224,eye-7);g.stroke()
 }
 if(a.extra===2)for(let x of [98,332]){
  g.strokeStyle='#a36a32';g.lineWidth=10;g.beginPath();g.ellipse(x,eye+71,9,16,0,0,7);g.stroke()
  g.strokeStyle='#ffecac';g.lineWidth=5;g.stroke()
 }
 return g.canvas
}
function body(img,a){
 const f=a.sex,i=a.outfit,cx=[291,610,931,1251][i],dy=f?523:0
 const g=surface(200,490)
 // One common chin anchor across the eight seams. Retain the collar and neck.
 g.drawImage(img,cx-100,dy+62,200,428,0,62,200,428)
 pixels(g,(p,k,x,y)=>{
  const u=Math.abs(x-100),r=p[k],h=p[k+1],b=p[k+2]
  if(y<76&&u>13+(y-65)*.4){p[k+3]=0;return}
  const shoe=y>(x<100?456:439)&&!(i===1&&r>140&&r-h>27&&h-b>14)
  if(shoe&&a.shoe){
   const tone=[[1,1,1],[.27,.31,.39],[1.1,.38,.28],[.15,.84,.73]][a.shoe]
   for(let j=0;j<3;j++)p[k+j]=((h+r+b)/3*.84+35)*tone[j]
  }else if(r-h>16&&h-b>7&&r>64&&!(i===1&&y>89&&y<(f?325:216)&&u<48&&r-h>60)){
   skin(p,k,a.skin)
  }
 })
 if(a.extra===3){
  g.strokeStyle='#9e6d3d';g.lineWidth=2;g.beginPath();g.moveTo(85,77);g.quadraticCurveTo(100,139,115,77);g.stroke()
  g.strokeStyle='#f9dc97';g.lineWidth=1;g.stroke()
 }
 return g.canvas
}
function drawActor(g,x,feet,scale,a,people,heads){
 const torso=body(people,a),portrait=head(heads,a)
 const mass=(a.weight-79)/76,fit=(a.muscle-30)/70
 g.save()
 g.translate(Math.round(x),Math.round(feet-490*scale))
 // Interpolate widths along anatomical landmarks, preserving head, wrist and foot size.
 const bands=[[62,1],[82,1+mass*.19],[116,1+mass*.25+fit*.22],[185,1+mass*.44-fit*.06],[237,1+mass*.39],[300,1+mass*.28+fit*.07],[404,1+mass*.13],[460,1],[490,1]]
 const strip=(src,start,end,origin,offset,width,step)=>{
  let old=Math.round(origin+start*step)
  for(let y=start;y<end;y++){
   const bottom=Math.round(origin+(y+1)*step)
   if(bottom>old){
    const w=width(y)
    g.drawImage(src,0,y,src.width,1,offset-w/2,old,w,bottom-old);old=bottom
   }
  }
 }
 let j=0
 strip(torso,62,490,0,0,y=>{
  while(y>bands[j+1][0])j++
  const [u,m]=bands[j],[v,n]=bands[j+1]
  return 200*scale*(m+(n-m)*(y-u)/(v-u))
 },scale)
 const unit=scale*(a.sex?.162:.164),chin=a.sex?439:407
 const w=430*unit*(1+mass*.17)
 strip(portrait,0,458,scale*69-chin*unit,0,y=>{
  const jaw=clamp((y-chin+222)/135)
  return w*(1+(a.face===1?.14:a.face===2?-.12:0)*jaw)
 },unit)
 g.restore()
}
function shadow(g,x,y,w,h){
 g.save();g.translate(x,y);g.scale(w,h)
 const grad=g.createRadialGradient(0,0,0,0,0,1)
 grad.addColorStop(0,'#2d1f24a6');grad.addColorStop(1,'#36231100')
 g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
}
function draw(c,a,view,[coast,people,heads,cars]){
 const w=c.width,h=c.height,g=c.getContext('2d')
 g.imageSmoothingQuality='high'
 const {home=0,car='',zoom=false,mode='profile'}=view
 const size=625*Math.min(1,w/h),height=625*Math.min(1,h/w)
 g.drawImage(coast,1+627*(home%2)+(625-size)/2,1+627*(home>>1)+(625-height)*.6,size,height,0,0,w,h)
 if(mode==='studio'||mode==='outfit'){
  const grad=g.createLinearGradient(0,0,w,h)
  grad.addColorStop(0,'#d0edeee8');grad.addColorStop(1,'#fff0dddf');g.fillStyle=grad;g.fillRect(0,0,w,h)
 }
 if(!zoom&&car&&cars){
  const suv=car==='suv',alone=mode==='car',cw=Math.min(w*(alone?.92:.72),h*(alone?1.54:1.04)),ch=cw*.505
  const dx=alone?(w-cw)/2:w*.99-cw,dy=h*.875-ch
  shadow(g,dx+cw*.5,dy+ch*.89,cw*.54,ch*.2)
  g.drawImage(cars,suv?211:296,suv?468:0,suv?1122:903,suv?556:466,dx,dy,cw,ch)
 }
 if(!['car','home'].includes(mode)){
  const scale=zoom?Math.min(h/103,w/132):Math.min(h/510*(.91+(a.height-178)*.0028),w/210)
  const x=car&&!zoom?Math.max(w*.19,scale*96):w*.5
  if(!zoom)shadow(g,x,h*.93,scale*78,scale*16)
  drawActor(g,x,zoom?495*scale:h*.967,scale,a,people,heads)
 }
 c.dataset.ready='true'
 c.dataset.look=[a.sex,a.outfit,home,car].join(':')
}
function show(zone,a,pal,zoom=false,options={}){
 const c=zone.querySelector('canvas'),view={...options,zoom}
 cancelAnimationFrame(jobs.get(c))
 delete c.dataset.ready
 const stamp=++frame
 c.dataset.paint=stamp
 jobs.set(c,requestAnimationFrame(async()=>{
  const keys=['coast',...(['car','home'].includes(view.mode)?[null,null]:['people','heads']),view.car?'cars':null]
  try{
   const layers=await Promise.all(keys.map(k=>k?load(k):null))
   if(c.dataset.paint!=stamp)return
   const box=c.getBoundingClientRect()
   if(!box.width||!box.height)return
   const d=Math.min(2.5,Math.max(2,window.devicePixelRatio))
   c.width=Math.round(box.width*d);c.height=Math.round(box.height*d)
   draw(c,a,view,layers)
  }catch(e){console.warn('Portrait studio',e);zone.append('Не удалось загрузить образ. Открой раздел повторно.')}
 }))
}
function hide(){/* Detached stage canvases remain in the navigation stack. */}
return {show,hide}
})()
