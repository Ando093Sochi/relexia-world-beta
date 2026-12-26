// Riviera • original 2D rig. A figure is drawn from joints and garment patterns,
// never from a resampled photograph. The renderer cannot write to the simulation.
const Studio68=(()=>{
'use strict'
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(v,h))
const skinTones=['#ffdab6','#f9b37d','#cc8152','#99583e','#694039']
const hairTones=['#593326','#a34523','#efb955','#302940','#babac6','#7c2950','#155058']
const irisTones=['#95512b','#3794c1','#39947b','#607795','#3e2e39','#c98431']
const shoeTones=['#fbf8ee','#343648','#e3573d','#23af95']
const presets=[
 ['Очень худой',47,4],['Худощавый',60,16],['Обычный',76,30],['Спортивный',81,68],
 ['Мускулистый',94,100],['Крупный',107,48],['Полный',128,24],['Очень полный',151,12]
]
// Anatomical landmarks in drawing units. Shoulder, chest, waist, hip, upper arm,
// thigh, calf, neck, cheek, chin, depth of abdomen. Each pattern is graded
// between adjacent sizes; muscle changes deltoids, biceps, pectorals and taper.
const sizes=[
 [47,  37,30,26,32,8,15,10,11,-3,-2,0],
 [60,  41,35,30,36,9.5,17,11,12,-1,-1,1],
 [76,  46,40,36,40,11,19,12,14,0,0,3],
 [94,  49,46,43,44,13,22,14,16,2,1,6],
 [107, 53,51,51,49,15,24,16,18,4,3,10],
 [128, 60,60,65,57,18,28,18,21,7,5,16],
 [151, 68,72,81,66,21,32,21,25,11,9,24]
]
function tailor(a){
 const w=a.weight,f=a.sex,p=Math.max(1,sizes.findIndex(v=>w<=v[0]))
 const from=sizes[p-1],to=sizes[p],t=clamp((w-from[0])/(to[0]-from[0]))
 const [,s,c,b,h,r,u,k,n,j,q,d]=from.map((v,i)=>v+(to[i]-v)*t)
 const fit=clamp((a.muscle-22)/78),fat=clamp((w-85)/66),lean=1-.6*fat
 return {fit,fat,shoulder:s+fit*16-5*f,chest:c+fit*13+2*f,waist:b-fit*7*lean-f*5*lean,
  hip:h+f*6,arm:r+fit*7-f,thigh:u+fit*3+f*3,calf:k+fit*2,neck:n+fit*4-2*f,
  cheek:j,chin:q,belly:d*(1-.28*fit),leg:Math.round((a.height-178)*.81)}
}
function tint(col,amt){
 const c=parseInt(col.slice(1),16)
 const mix=v=>Math.round(v+((amt>0?255:0)-v)*Math.abs(amt))
 return 'rgb('+[mix(c>>16),mix(c>>8&255),mix(c&255)].join(',')+')'
}
const INK='#302239', SEAM='#462635', SOFT='#692b343b'
function pen(g){
 g.lineJoin='round';g.lineCap='round'
 function draw(p,fill,color=INK,width=2.65){
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(color&&width){g.lineWidth=width;g.strokeStyle=color;g.stroke(p)}
  return p
 }
 const path=(d,...style)=>draw(new Path2D(d),...style)
 const light=(d,c)=>path(d,c,null)
 const line=(d,c=INK,w=1.6)=>path(d,null,c,w)
 function oval(x,y,rx,ry,c,stroke=null,w=1.8){
  const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);draw(p,c,stroke,w)
 }
 function ramp(x,y,X,Y,...colors){
  const r=g.createLinearGradient(x,y,X,Y)
  colors.forEach((v,i)=>r.addColorStop(i/(colors.length-1),v));return r
 }
 function local(x,y,angle,sx,sy,fn){
  g.save();g.translate(x,y);if(angle)g.rotate(angle);g.scale(sx,sy);fn();g.restore()
 }
 function inside(p,fn){g.save();g.clip(p);fn();g.restore()}
 return {g,path,line,light,oval,ramp,local,inside}
}
function palette(a){
 const skin=a.wardrobeFace7090?'#dca482':skinTones[a.skin],hair=hairTones[a.hair],shoe=a.shoeColor||shoeTones[a.shoe]
 const female=!!a.sex
 const top=a.topColor||(a.jacket?'#29798b':a.dress?'#e0435e':null)||['#e9dfed','#ff7047','#1b365f','#303555'][a.outfit]
 const pants=a.pantsColor||['#365987','#1d727f','#1d2948','#323555'][a.outfit]
 return {skin,hair,shoe,top,pants,female,blush:['#e77b62','#df6045','#cc5943','#ab5143','#ad5350'][a.skin],
  shade:a.wardrobeFace7090?'#aa7053':['#f5a078','#e58355','#aa5538','#733b32','#4e2930'][a.skin],hairDark:tint(hair,-.47),
  shine:tint(hair,.24),topShade:tint(top,-.28),pantsShade:tint(pants,-.38)}
}
function hairBack(p,a,col){
 const {path,light,line,ramp}=p,{hair,hairDark,shine}=col
 if(a.style===2){
  path('M-29 30C-54 8-32-14-12-11C4-18 25-6 28 8Q33 21 18 32Z',ramp(0,-14,5,17,shine,hair,hairDark))
  line('M-26 13Q-32 0-19 -5M-15 9Q-14-2-5-6M-2 14Q14 2 17 10',hairDark,2.4)
  path('M-29 18Q-1 6 22 17L21 23Q-6 16-28 25Z','#ffb844',INK,2)
 }
 if(a.style===3||a.style===5){
  const long=a.style===3
  const d=long?'M-50 47Q-56 77-56 100C-55 126-75 136-63 163L-56 153Q-57 173-42 183C-44 168-23 181-19 156L31 159Q46 178 59 161L52 162Q72 143 59 117C52 100 59 52 43 32Z':
   'M-48 38Q-55 58-54 86Q-56 112-66 116C-56 133-34 134-19 129L26 124Q48 133 63 114Q53 102 53 73Q55 40 31 25Z'
  path(d,ramp(-62,20,45,95,shine,hair,hairDark))
  line('M-48 72Q-44 115-56 125M48 75Q42 105 53 116',hairDark,2.5)
  if(long)line('M-52 112C-50 136-63 140-60 151M48 112Q61 135 50 151',tint(hair,.08),3)
 }
}
function hairFront(p,a,col){
 const {path,line,light,ramp,inside}=p,{hair,hairDark,shine}=col
 const style=a.style
 const cuts=[
 'M-45 75C-45 58-55 57-49 35L-57 39Q-54 23-38 17L-46 12Q-30 3-13 6Q6-6 23 3L18 7Q41 2 52 13L44 16Q57 28 42 39Q53 52 44 74L39 66Q41 42 27 35Q13 43-12 37L-6 32Q-35 33-36 55L-38 73Z',
 'M-43 76Q-60 66-52 51C-65 42-59 30-49 25C-51 9-30 4-23 9C-15-2 5-7 14 2Q35-2 40 13Q62 14 52 35Q63 42 50 54Q53 70 42 75L38 53Q25 51 24 32Q8 54-16 46Q-12 43-10 38Q-23 50-35 48L-38 70Z',
 'M-44 75C-59 57-57 17-28 12Q21-4 42 24Q60 47 44 74L38 66Q41 37 17 31Q-8 39-30 32Q-42 48-38 68Z',
 'M-48 94C-48 68-63 37-41 19Q-20-2 3 8Q25-1 44 22C59 37 56 70 47 93C48 70 37 59 35 42Q28 42 12 25C3 52-28 45-36 67Q-39 85-48 94Z',
 'M-45 70Q-55 43-40 27Q-30 11-2 12Q27 8 42 29Q54 49 45 70L39 62L34 38Q27 31 17 34Q8 39-5 35Q-18 30-29 35L-36 46L-40 66Z',
 'M-48 100Q-70 46-44 20Q-11-8 16 9Q47 11 52 44Q56 74 47 105L39 60Q28 56 18 37L23 52Q1 55-16 41L-12 50L-33 47Q-42 61-48 100Z'
 ]
 const form=path(cuts[style],ramp(-30,4,4,63,shine,hair,hairDark))
 inside(form,()=>{
  const fleck=tint(hair,.36)
  if(style===0){
   light('M-45 27Q-33 14-8 16Q12 1 32 12Q9 11 0 25L0 19Q-18 20-30 28L-25 22Z',shine)
   light('M-17 30C6 32 26 19 41 20Q30 28 15 31L24 27Q6 35-17 30',hairDark)
   line('M-43 47Q-45 34-32 29M-29 12Q-8 15 5 7M-9 24Q5 13 14 13',hairDark,1.8)
  }else if(style===1){
   line('M-45 31C-34 23-26 31-23 21Q-17 10-7 16Q6 3 17 13M25 14Q34 17 34 23',shine,5)
   line('M-50 41Q-38 41-33 35M-20 33Q4 38 11 22M29 36Q32 47 42 46',hairDark,2.8)
  }else if(style===4){
   line('M-34 29Q-17 14 10 18M16 19L23 21',shine,3.8)
  }else{
   light('M-44 42Q-35 12 3 16Q-11 20-16 31L-16 24Q-36 38-41 53Z',shine)
   line('M-39 41Q-30 24-10 20M21 17Q39 23 43 40',tint(hair,.31),2.6)
   line('M-39 55Q-29 40-15 38M27 27Q36 39 42 50',hairDark,2)
  }
  if(a.age>42){
   const grey='rgba(236,232,224,'+clamp((a.age-42)/35)+')'
   light('M-46 83L-50 38L-43 52L-43 44L-34 62L-34 88M36 73L39 50L43 56L48 43L46 77Z',grey)
   line('M-34 29Q-21 17-4 15M-29 32Q-18 22-10 23',grey,2.1)
  }
 })
 if(a.cap){
  path('M-50 46Q-57 3-4 0Q41-3 49 37Z','#f97347')
  path('M-53 40Q-15 28 42 31Q71 36 61 43Q38 50-53 48Z','#f5a14a')
  line('M-1 3Q13 14 10 31','#ae4934')
 }
}

function eye(p,a,col,m,side){
 const {path,light,line,oval,inside,local,ramp}=p
 const f=a.sex,up=m.surprise?3:0
 const open=a.eyes===1?10:a.eyes===2?11:13
 const top=open+up+f-(m.tired?9:0)-(m.angry?5:0),tilt=a.eyes===2?5:0
 const iris=irisTones[a.iris||0]
 local(18*side,71,side*(m.angry?-.23:m.sad?.16:0),side,1,()=>{
  const lid=`M-13 3C-14 ${ -top-5} 7 ${-top-8} 14 ${-3-tilt}C15 9 -5 16-13 3Z`
  light(`M-15 2Q-10 ${-top-17} 17 ${-tilt-5}Q11 ${-top-6} -15 5Z`,SOFT)
  if(m.blink||m.joy&&m.bounce>.45){
   line(m.joy?'M-12 3Q0-8 14 2':'M-12 1Q0 10 14 0',INK,3)
  }else{
   const face=path(lid,'#fffdf5',INK,1.8)
   inside(face,()=>{
    const x=-2+side*m.look,y=m.tired?2:-.6+up*.25
    oval(x,y,8.7+f*.6,10.8+f*.5,ramp(0,-4,0,9,tint(iris,-.45),iris,tint(iris,.37)),INK,1.55)
    oval(x,y-1,5.3,7,'#221b30')
    light(`M-15 -17H17V-2Q4 ${-top-6} -14 3Z`,'#341d4033')
    oval(x-2.8*side,y-5.3,2.85,3,'white')
    oval(x+3.1*side,y+3.5,1.3,1.4,'#fff8e6')
   })
   line(`M-13 1C-12 ${-top-5} 6 ${-top-8} 14 ${-3-tilt}`,INK,2.4+f)
   if(f)light(`M10 ${-9-tilt}L18 ${-12-tilt}L15 ${-7-tilt}L20 ${-8-tilt}L13 ${-1-tilt}Z`,INK)
  }
  const b=a.brows||0,dy=m.surprise?-4:m.angry?5:m.tired?4:m.sad?-2:side===1?-2:1
  local(0,-19+dy,(m.angry?-.13:m.sad?.18:b===2?.13:-.04),1,1,()=>{
   path(b===1?'M-13 1Q0-10 15 0Q5-3-10 4Z':b===2?'M-14-2Q-6-5 10-4L16 2Q4-1-12 4Z':
    f?'M-14 3Q-3-8 10-3L17 2Q7-3-12 5Z':'M-14 0Q-2-8 9-4L16 2Q7-2-12 4Z',col.hairDark,INK,1.1)
  })
  if(a.age>43||m.tired)line('M-6 13Q4 18 11 11',col.shade,1.7)
  if(a.age>56)line('M15 5L19 6M14 8L17 10',col.shade,1.4)
 })
}
function expression(p,a,col,m){
 const {path,line,light,oval,local,inside}=p
 const lips=a.lips||0,w=lips===1?13:lips===2?20:17,h=(m.joy?13:m.talk?m.voice:6)+lips
 local(1,98,m.sad?0:-.055,w/17,1,()=>{
  if(m.surprise){oval(1,3,6,8,'#661e34',INK,2);oval(2,7,3,2,'#ee7772');return}
  if(m.sad||m.angry||m.tired){
   line(m.angry?'M-15 3L-2 0L13 1':m.tired?'M-11 0Q-1 5 10 1':'M-13 6Q-3-3 13 4',SEAM,2.6)
   line('M-3 7L4 7',col.shade)
   return
  }
  if(a.sex||lips===2){
   light(`M-19-3Q-11-3-3-4L0-3Q4-6 8-4L19-5Q3 ${h+12} -11 6Z`,a.sex?'#bd3449':col.blush)
  }
  if(m.calm&&!m.talk)line('M-15-2Q0 6 16-4',SEAM,2.35)
  else{
   const mouth=path(`M-17-2Q-4 1 17-4C12 ${h+1} -6 ${h+5} -17-2Z`,'#722034',SEAM,1.9)
   inside(mouth,()=>{
    oval(4,h+1,9,4,'#ff7782')
    light('M-16-5L18-6L13 1Q1 5-12 2Z','#fffdf7')
   })
   line('M-19 0Q-19-3-15-4M14-6Q18-6 19-3',SEAM,1.5)
  }
  if(!a.sex)line(`M-5 ${h+5}q5 2 10-1`,col.shade,1.6)
 })
}
function head(p,a,col,b,m){
 const {path,line,light,oval,local,inside,ramp,g}=p
 const {skin,shade,blush,hair,hairDark,female}=col
 const jaw=40+b.cheek+(a.face===1?6:a.face===2?-5:0)-a.sex*3
 const chin=119+b.chin-a.sex*2,wide=a.face===1?22:a.face===2?10:17
 const side=jaw+4,edge=47+b.cheek*.3
 for(const sign of [-1,1])local(sign*(edge-2),73,0,sign,1,()=>{
  path('M-5-5C4-18 17-9 12 3Q8 17-2 13Z',skin,INK,2.45)
  light('M0-1Q9-11 9 0L5-2Q3 1 6 3L1 7Z',shade)
  line('M3-3Q8-7 9-1',SEAM,1.4)
 })
 const skull=path(`M${-edge} 61C-49-3 47-3 ${edge} 58C${edge} 74 ${side} 75 ${jaw} 91C${jaw-3} 105 ${wide} ${chin} 3 ${chin}C${-wide} ${chin+1} ${-jaw+3} 105 ${-jaw} 92Q${-edge} 79 ${-edge} 61Z`,
  ramp(-27,28,21,111,tint(skin,.16),skin,skin))
 inside(skull,()=>{
  light(`M-56 4H59V68Q46 100 30 106Q49 73 32 44Q0 53-25 43Q-47 60-29 94Q-19 112 18 ${chin-6}Q-17 ${chin+13} -49 116Z`,shade)
  if(b.fat>.18)line(`M${-18-b.fat*6} 111Q1 ${121+b.fat} ${18+b.fat*6} 109`,tint(shade,-.1),1.6)
  for(const s of [-1,1]){
   const c=g.createRadialGradient(s*29,87,0,s*29,87,12)
   c.addColorStop(0,blush+'88');c.addColorStop(1,blush+'00')
   oval(s*29,87,14,9,c)
   if(a.freckles)for(const [x,y,r]of [[23,86,1.3],[27,89,1],[32,86,1.4],[36,89,.85]])oval(x*s,y,r,r,tint(shade,-.3))
  }
  if(a.age>53)line('M-15 40Q0 43 12 40M-9 44Q0 45 8 44M-20 91Q-25 94-24 100M22 92Q26 94 25 100',shade,1.3)
  if(!female&&a.beard){
   g.save();g.globalAlpha=a.beard===1?.26:1
   light(`M-47 63Q-37 80-30 93L-16 101Q-8 111 2 110Q14 109 18 100L30 92L46 65L56 132H-57Z`,hairDark)
   if(a.beard===2)light('M-30 98L-17 108L-19 104L-7 113L-7 109L4 115L15 108L13 113L25 106Q-1 133-30 98Z',hair)
   g.restore()
  }
 })
 // Eyes, nose and lips move together within the cranium, independent of hair.
 local(m.turn,0,0,1,1,()=>{
  for(const sign of [-1,1])eye(p,a,col,m,sign)
  const nose=a.nose||0
  light(nose===1?'M0 72Q7 77 9 86Q3 94-7 88Z':'M1 76Q6 83 7 86Q4 92-5 88Z',shade)
  line(['M1 78C1 82 11 84 5 87Q3 88 1 88M-4 87L-3 87','M1 73Q3 80 10 84Q12 88 1 89M-6 86Q-7 88-4 88','M-8 86C-8 81-3 85 1 81C4 79 7 84 9 84Q12 89 5 89M-3 89L1 90'][nose],SEAM,1.9)
  oval(2,84,2,1.2,'#fff5ce9e')
  expression(p,a,col,m)
  if(!female&&a.moustache){
   path(a.moustache===1?'M0 92Q10 88 19 96Q6 94 1 96Q-8 94-18 97Q-10 89 0 92Z':'M0 92C13 87 16 99 24 92Q24 103 13 99L0 96Q-23 106-24 93C-15 100-13 87 0 92Z',hairDark,INK,1.35)
  }
  const glasses=a.glasses||(a.extra===1?1:0)
  if(glasses){
   for(const s of [-1,1])local(19*s,70,0,s,1,()=>{
    path(glasses===2?'M-16-2C-16-22 17-22 17-1C17 21-16 21-16-2Z':'M-16-10Q-4-15 18-10L17 1Q15 16-5 12Q-15 11-16-10Z',glasses===3?ramp(0,-12,0,12,'#243553','#405b7a'):'#bbf5ff29',glasses===2?'#704632':INK,3.2)
    line('M-9-6L-5-9M-7 0L1-8','#fff9',1.8)
    line('M18-8L26-5',INK,3.3)
   })
   line('M-3 66Q0 64 3 66',INK,3)
  }
 })
 hairFront(p,a,col)
 if(a.extra===2)for(const s of [-1,1]){
  oval((edge+2)*s,86,3.5,3.5,'#ffdc62',INK,1.5);oval((edge+3)*s,92,3.5,5,'#13c6b0',INK,1.4)
 }
}

function footwear(p,a,col){
 const {path,light,line,ramp,oval}=p
 const formal=a.wardrobe7090?a.shoeStyle==='loafer':a.outfit===3&&!a.shoe,shoe=a.wardrobe7090?col.shoe:formal?'#5c3940':col.shoe
 path('M-14-17Q-7-10 9-17Q17-17 20-9C28-7 38-5 37 6Q35 11-2 10L-15 9Q-19 0-14-17Z',ramp(1,-16,11,8,tint(shoe,.2),shoe,tint(shoe,-.17)))
 path('M-16 2Q5 6 36 2Q39 5 36 10Q23 14-16 10Z',a.wardrobe7090?a.shoeAccent:formal?'#372636':'#fff4dc',INK,2.1)
 if(a.wardrobe7090&&a.shoeStyle==='boot')path('M-15-17V-27H13L17-9Z',shoe,INK,2);
 if(a.wardrobe7090&&a.shoeStyle==='sandal')line('M-10-10L4 3M5-13L18 2',a.shoeAccent,4);
 else if(!formal){
  light('M-14-11L-3-7L10-10L-3 0L-14-4Z',a.wardrobe7090?a.shoeAccent:a.outfit===2?'#22e2c1':col.top)
  line('M6-9L14-13M10-6L18-10M15-4L21-7',tint(shoe,-.52),1.9)
  oval(-8,-8,2,2,'#ffb341')
 }
 line('M24-4Q29-4 32-1','#ffffff8c',2)
}
function legs(p,a,col,b,m){
 const {path,line,light,local,ramp,inside}=p
 const {hip:h,thigh:t,calf:k,leg,fit}=b
 const {pants,pantsShade,skin,shade}=col
 const sport=a.wardrobe7090?a.legsStyle==='track':a.outfit===2,shorts=a.wardrobe7090?a.legsStyle==='shorts':a.outfit===1||a.shorts
 const ankle=410+leg,knee=335+leg*.46
 const x=h*.54+7+fit*3,z=x*.89
 // Continuous pelvic yoke prevents seams when the legs articulate.
 path(`M${-h+6} 232Q${-h-5} 252 ${-h+3} 277L-3 273Q0 270 3 273L${h-3} 277Q${h+4} 253 ${h-6} 232Z`,pantsShade)
 for(const s of [-1,1])local(0,250+(s===1?-3:0),s*m.stride+(s<0?.035:-.012),s,1,()=>{
  p.g.translate(s<0?8:3,-250)
  const foot=x+(s===-1?6:-4),hem=ankle-2,lift=Math.max(0,s*m.step)*11
  const bottom=hem-lift
  const ankleW=shorts?9+b.fat*4:k+1
  const cloth=path(`M1 249Q${h*.6} 230 ${h} 243C${h+t*.24} 264 ${z+t+5} 291 ${z+k} ${knee-2}Q${z+k-1} ${knee+3} ${z+k+1} ${knee+7}Q${foot+k+2} ${knee+23} ${foot+ankleW} ${bottom}L${foot-ankleW} ${bottom}Q${foot-k-3} ${knee+27} ${z-k-1} ${knee+8}L${z-k} ${knee}C${z-t} 304 2 277 0 271Z`,
   shorts?skin:ramp(0,249,z+k,knee,pantsShade,pants,tint(pants,.12)),INK,2.7)
  inside(cloth,()=>{
   light(`M0 248L${h+6} 248L${h} 265Q${z} 255 ${z-t*.58} 276L${z} ${knee-4}L${z-8} ${knee+6}L${z+5} ${knee+2}Q${foot-6} ${knee+6} ${foot-3} ${bottom+3}H-5Z`,shorts?shade:pantsShade)
   if(!shorts){
    line(`M${h-5} 265Q${z+t} 289 ${z+k-4} ${knee}L${foot+k-4} ${bottom}`,sport?(a.legsAccent||'#38cfbf'):'#ffffff53',sport?3.5:1.55)
    line(`M${z+3} ${knee-2}l-9-5M${foot-9} ${bottom-13}l14 5`,pantsShade)
    light(`M${z+3} 279Q${z+12} 276 ${z+10} 287L${z+5} ${knee-5}Z`,'#ffffff14')
   }
  })
  if(shorts&&!a.dress){
   path(`M0 238L${h-4} 236Q${h+5} 255 ${z+t+3} 299Q${z+2} 307 ${Math.max(1,z-t-3)} 302L0 274`,pants)
   line(`M3 296Q${z} 301 ${z+t} 293M${h-4} 253L${z+t-3} 294`,tint(pants,.3),1.8)
   line(`M${z-6} ${knee}q5 4 11 0`,shade)
  }
  local(foot,bottom+11,s===1?.035:0,s===1?.84:1,1,()=>footwear(p,a,col))
  if(!shorts){
   path(`M${foot-ankleW-1} ${bottom-9}q${ankleW} 3 ${2*ankleW+2} -1l1 11q${-ankleW} 5 ${-2*ankleW-4} 1Z`,a.outfit===0?tint(pants,.28):pants,INK,2.1)
  }
 })
 line('M0 254L0 270M5 252L5 264Q5 268 1 268',INK,1.4)
}
function hand(p,a,col,wave){
 const {path,light,line,oval}=p,{skin,shade}=col
 if(wave){
  path('M-8-4Q-15 3-16 11Q-19 22-14 20L-9 12L-9 29Q-8 34-4 31L-3 17L-2 34Q0 39 4 34L4 17L6 32Q8 36 11 31L10 15L13 25Q17 29 18 23Q16 10 9-4',skin,INK,2.25)
  line('M-9 10Q-4 11-3 6M2 7Q5 9 10 7',shade,1.7)
 }else{
  path('M-8-4Q-15 3-13 12Q-12 16-8 11L-7 19Q-7 23-3 22Q1 27 5 23Q10 24 11 18Q15 16 11 1L8-5',skin,INK,2.4)
  light('M-9 2Q-8 14 0 20L8 20Q0 26-6 19Z',shade)
  line('M-8 12L-7 7M-3 21L-4 15M4 23L3 15M10 19L9 14',SEAM,1.45)
 }
 if(a.wardrobe7090&&a.watchItem&&p.g.getTransform().a>0){
  const w=a.watchItem;path('M-10-10H10L10-2L-10-2Z',w.color,INK,1);
  if(['digital','square','rugged'].includes(w.shape)){path('M-6-12H7V0H-6Z',w.accent,w.color,2);line('M-3-7H4M-3-4H3','#24353b',1.3)}else{oval(1,-6,6.6,6.6,w.accent,w.color,2);line('M1-10V-6L4-4','#fff0c7',1.4)}
 }else if(a.watch&&p.g.getTransform().a>0){
  path('M-10-10H10L10-3L-10-2Z',INK)
  oval(2,-7,6,6,'#ffd262',INK,1.7);line('M2-10V-7L5-6',INK,1.2)
 }
 if(a.braceletItem&&p.g.getTransform().a<0){const j=a.braceletItem;path('M-10-8H10V-3H-10Z',j.color,INK,1.2);line('M-8-6H8',j.accent,1.5)}
}
function arm(p,a,col,b,m,s,front=false){
 const {path,line,local,ramp,light,inside}=p
 const {arm:r,shoulder,fit,belly,fat}=b
 const {skin,shade,top,topShade}=col
 const long=a.wardrobe7090?!['tee','polo','linen'].includes(a.topStyle):a.outfit===2||a.outfit===3||a.jacket
 const waving=s===1&&m.wave>0
 const bend=waving?m.wave:0
 const sleeve=long?top:skin,shadow=long?topShade:shade
 const ext=s===1?m.pose:0
 const width=r*.63+3,angle=-.19-fat*.29-s*m.sway-ext*.49-bend*.78
 local((shoulder+1)*s,152+m.breath,angle*s,s,1,()=>{
  // Forearm, palm and sleeve pivot around the elbow.
  if(front){local(0,52,-angle-.03+1.35*ext-bend*2.65+m.waveTilt*bend,1,1,()=>{
   path(`M${-width} -6Q${-r-1} 11 -9 51L9 52Q${r+4} 12 ${width} -5Q0 -15 ${-width} -6Z`,ramp(-width,10,width,5,shadow,sleeve,tint(sleeve,.11)),null)
   line(`M${-width} -3Q${-r-1} 11 -9 51M9 52Q${r+4} 12 ${width} -4`,INK,2.6)
   light(`M${-width+1} -5Q${-width-3} 19-8 48L-4 48Q${-width+1} 8 1 3Z`,shadow)
   local(0,53,.08,1+fat*.07,1+fat*.07,()=>hand(p,a,col,waving))
   if(long)path('M-11 39Q-2 43 11 40L11 49Q0 52-11 49Z',a.outfit===3?'#fff5ea':topShade,INK,2)
  })
  return}
  const edge=r+fit*1.6
  const upper=path(`M${-r} 0Q${-edge-5} 31 ${-width} 54Q-1 60 ${width} 54C${edge+4} 45 ${edge+2*fit} 30 ${r} 4Q1-12 ${-r} 0Z`,sleeve,null)
  inside(upper,()=>{
   light(`M${-r-7} 11H${r+5}V30Q${-r+1} 25 ${-r+7} 56H${-r-7}Z`,shadow)
  })
  line(`M${-r} 1Q${-edge-4} 31 ${-width} 53M${width} 52C${edge+4} 45 ${edge+2*fit} 30 ${r} 4`,INK,2.55)
  if(fit>.4&&!long)line(`M${-r+3} 40Q${-r+8} 48 2 48`,shade,1.9)
  const l=r+4
  path(`M${-l} -12Q${l-3} -26 ${l-1} 2L${l+1} 22Q2 28 ${-l} 24Z`,ramp(-l,22,l,-7,topShade,top,tint(top,.16)))
  if(!long)line(`M${-l} 18Q0 21 ${l} 17`,a.outfit===1?'#fff2c9':tint(top,-.32),2.1)
  if(a.outfit===2)line(`M6-13Q${l-6} -9 ${l-5} 20M${r-4} 26L${width-3} 49`,a.topAccent||'#37d6c6',3)
 })
}

function shirt(p,a,col,b,m){
 const {path,light,line,ramp,inside,local,oval}=p
 const {neck:n,shoulder:s,chest:c,hip:h,waist:w,fit,belly:d,fat}=b
 const {skin,shade,top,topShade}=col
 const f=a.sex,formal=a.outfit===3,sport=a.outfit===2,beach=a.outfit===1
 const hem=245+d*.48,end=h+3+fat*4,mid=w+d*.18
 const neckY=134+m.breath,shoulderY=137+m.breath
 const side=k=>`C${k*(s-2)} 156 ${k*(c+6*f)} 168 ${k*c} 183C${k*(c-f*3)} 195 ${k*(mid+2)} 202 ${k*mid} 216Q${k*(mid+2)} 228 ${k*end} ${hem}`
 const pattern=`M0 ${neckY-9}Q${s-16} ${neckY+2} ${s} ${shoulderY}${side(1)}Q0 ${hem+10+d*.4} ${-end} ${hem}Q${-(mid+2)} 228 ${-mid} 216C${-(mid+2)} 202 ${-(c-f*3)} 195 ${-c} 183C${-(c+6*f)} 168 ${-s+2} 156 ${-s} ${shoulderY}Q${-s+16} ${neckY+2} 0 ${neckY-9}Z`
 const fabric=path(pattern,ramp(-c,157,c,237,tint(top,.16),top,topShade))
 inside(fabric,()=>{
  light(`M${-s-2} 148Q${-c+11} 167 ${-c+9} 179Q${-mid+7} 210 ${-end+15} 234Q-4 ${hem+5} ${end} ${hem-12}L${end+6} 280H${-mid-40}Z`,topShade)
  light(`M${-c+5} 170Q-8 145 ${c-5} 165Q${c-5} 189 8 190Q-15 196 ${-c+5} 170`,'#ffffff14')
  if(f||fit>.32){
   const rise=183+f*3
   light(`M${-c} ${rise-9}Q${-c*.5} ${rise+10} 0 ${rise}Q${c*.7} ${rise+8} ${c} ${rise-9}Q${c*.78} ${rise+16} 0 ${rise+5}Q${-c*.87} ${rise+12} ${-c} ${rise-9}`,'#1015342b')
  }
  if(fat>.1)light(`M${-mid+6} 214Q-8 ${200-d*.25} ${mid-14} 212Q${mid+1} 235 9 239Q-33 244 ${-mid+6} 214Z`,'#ffffff0c')
  line(`M${-end+5} ${hem-6}Q0 ${hem+3+d*.45} ${end-4} ${hem-6}`,'#151c414d',1.8)
  if(formal){
   path(`M${-n-9} 129L5 229L${n+8} 129Z`,'#fff6e8',INK,2)
   for(const k of [-1,1])local(0,0,0,k,1,()=>{
    path(`M${n} 125L${n+13} 144L${n+4} 151L${n+15} 156L0 222Z`,tint(top,.14),INK,1.9)
    line(`M${end-25} 217L${end-7} 214`,INK,2.4)
   })
   if(!f)path('M-7 148L0 143L8 149L4 156L8 194L1 208L-6 194L-3 156Z','#c7384a',SEAM,1.7)
   path(`M${c-25} 177l6-8 5 4 5-6 3 8Z`,'#fff2d6',INK,1.3)
   line(`M0 221L3 ${hem+12}`,INK)
   for(const y of [216,232])oval(3,y,2.3,2.3,'#e4b571',INK,1.4)
  }else if(a.shirt){
   path('M-26 128L0 145L-14 158L-34 134Z',a.wardrobe7090?tint(top,.12):'#fffdf8',topShade,1.8);
   path('M26 128L0 145L14 158L34 134Z',a.wardrobe7090?tint(top,.12):'#fffdf8',topShade,1.8);
   line('M0 146V'+(hem+2),topShade,2.1);
   for(const y of [159,181,203,225,247])if(y<hem)oval(2,y,2,2,'#e1ddc8',topShade,1);
  }else if(a.wardrobe7090&&a.polo){
   path('M-24 128L0 147L-15 157L-28 132Z',topShade,INK,1.6);path('M24 128L0 147L15 157L28 132Z',topShade,INK,1.6);line('M0 148V177',topShade,2);for(let y of [159,171])oval(2,y,2,2,a.topAccent,topShade,1);
  }else if(a.jacket){
   if(!a.wardrobe7090)light('M-112 177L1 200L112 177L112 214H-112Z','#ffba43')
   path('M-27 128L0 166L27 128L21 123L0 138L-22 123Z',topShade)
   line('M0 166V252M-30 230L-16 216M30 230L16 216',INK,2.4)
   line('M-11 149L-14 177M11 149L14 177','#fff4d2',2.4)
  }else if(sport){
   light(`M${-c-7} 149L0 177L${c+6} 149V176L0 197L${-c-5} 174Z`,a.wardrobe7090?tint(top,.06):'#21caba')
   line(`M${-c} 169L0 193L${c} 169`,a.topAccent||'#def5e9',2.8)
   line(`M0 143V${hem+4}`,INK,4);line('M0 150V169','#f7eee2',2)
   line(`M${-end+10} 212l14 12M${end-10} 212l-14 12`,INK,2.6)
  }else if(beach){
   for(let i=0;i<4;i++)for(let j=-3;j<4;j++)local(j*28+14*(i%2),158+i*29,(i+j)*1.6,1,1,()=>{
    light('M0 10Q-12 5-9-3L-2 2L-5-8Q3-6 1 4L6-5Q11 4 0 10Z','#ffe082')
   })
   line('M0 155V253',topShade,2.4);for(let y of [174,195,216,237])oval(1,y,2.5,2.5,'#fff7e2',topShade)
  }else{
   // Embroidered sunset over a wave.
   if(a.topColor) {
    if(a.wardrobe7090){if(a.topStyle==='tee')line('M-22 146Q0 161 22 146',topShade,1.5)}
    else if(a.glasses)for(const y of [187,196,205])line('M-65 '+y+'Q0 '+(y+6)+' 65 '+y,'#ffc4df',3)
    else path('M7 162H31V179L20 185L7 179Z',topShade,INK,1.4)
   }else local(c*.5,168,0,.91,.91,()=>{
    oval(0,0,10,10,'#f9eee0',topShade,1.5)
    light('M-7 0A7 7 0 0 1 7 0Z','#fa8040')
    line('M-7 3Q-4 0 0 3T7 3M-4 6H4','#11657d',1.7)
   })
   line(`M${mid} 209q-6 9-16 11M${-mid} 219l16 7`,topShade,2.2)
  }
 })
 local(0,m.breath,0,1,1,()=>{
  const collar=n+(formal?5:7)
  const dip=formal||beach?144:151+f*4
  path(`M${-collar} 132Q0 ${dip+12} ${collar} 132L${collar-4} 127Q0 118 ${-collar+4} 127Z`,sport?'#1dd4c3':formal?'#fff':topShade,INK,2.2)
  path(`M${-n} 98Q${-n+1} 126 ${-n-4} 129Q0 ${dip+7} ${n+4} 129Q${n-1} 126 ${n} 98Z`,ramp(-n,120,n,140,shade,skin,tint(skin,.15)),INK,1.8)
  light(`M${-n+1} 104L${n-1} 109V125Q1 125 ${-n-2} 130Z`,shade)
  if(beach||formal)for(const k of [-1,1])local(0,0,0,k,1,()=>{
   path(`M${n+1} 124L${n+11} 135L${n+4} 155L0 145Z`,formal?'#fffaf3':tint(top,.23),INK,1.9)
  })
  if(a.chainItem){const j=a.chainItem;line(`M${-n-3} 131Q0 177 ${n+3} 131`,j.color,j.shape==='thick'?4:2.6);line(`M${-n-3} 131Q0 177 ${n+3} 131`,j.accent,.8)}
  if(a.extra===3){
   line(`M${-n-3} 131Q0 178 ${n+3} 131`,'#79522e',4)
   line(`M${-n-3} 131Q0 178 ${n+3} 131`,'#ffde72',2.4)
   oval(0,156,4.6,5,'#ffbd42',INK,1.6)
  }
 })
 if(a.camera){
  line('M-25 135L-12 198H12L25 135',INK,5)
  path('M-20 192H-10L-7 186H5L9 192H20V217H-20Z','#38455b')
  oval(0,204,10,10,'#202039','#7baaca',2.4);oval(-3,201,3,3,'#9bdefb')
 }
 if(a.dress){
  path(`M${-end} ${hem-10}Q0 ${hem+1} ${end} ${hem-10}L${end+18} 315Q-8 329 ${-end-18} 315Z`,ramp(-end,240,end,300,topShade,top,tint(top,.15)))
  line(`M${-end-10} 309Q0 322 ${end+10} 309`,tint(top,.5),2.6)
 }
}
function motion(time,action,still,phase){
 const t=still?0:time,cycle=t%4.8
 const joy=['joy','money','purchase'].includes(action),talk=action==='talk'
 const wave=action==='hello'&&!still?clamp(Math.sin(Math.min(1,t/1.82)*Math.PI)*3):0
 const walk=action==='walk'&&!still?Math.sin(t*7):0
 const bounce=joy&&!still?Math.max(0,Math.sin(t*9)):0
 return {blink:!still&&(cycle>2.75&&cycle<2.9||cycle>4.39&&cycle<4.49),
  look:still?1:Math.sin(t*1.6+phase)*1.6+(t%6>4.4?-2:1),turn:Math.sin(t*.92)*1.1+1,
  voice:5+Math.sin(t*16)*5,angry:action==='angry',tired:action==='tired',sad:['sad','fail'].includes(action),
  joy,talk,surprise:action==='surprise',calm:['neutral','tired'].includes(action),
  breath:-1.9*Math.sin(t*2.7),nod:-.034+Math.sin(t*1.7+phase)*.042+(talk?.035*Math.sin(t*9):0)+(action==='tired'?.11:0),
  pose:(.7+.3*Math.sin(t*1.35))*(1-wave),wave,waveTilt:Math.sin(t*12)*.32,
  sway:Math.sin(t*1.8)*.04+walk*.16,step:walk,stride:walk*.111,bounce}
}
// Transparent illustrated faces registered to the neck joint. Cache colour passes
// by appearance, never by animation frame or time.
const art69={},cache69=new Map()
function face69(p,a,col,b,m){
 const young=a.wardrobeFace7090&&art69['wardrobe7090-face'];
 if(young){
  p.g.save();p.g.translate(0,20);p.g.scale(.85,.85);
  const {path,line,oval}=p;
  p.g.drawImage(young,-59,10,118,118);
  const lens=a.glassesItem;if(lens){const c=lens.color,f=lens.accent;for(const [x,y,rx] of [[10,62,12],[31,60,10]]){if(lens.shape==='round'||lens.shape==='aviator')oval(x,y,rx,8,f+'b5',c,1.6);else path(`M${x-rx} ${y-7}h${rx*2}v12q-10 5-${rx*2} 0Z`,f+'b5',c,1.6)}line('M19 58Q22 54 25 57M-2 57L-20 53',c,1.7)}
  const hat=a.headItem;if(hat){const c=hat.color;
    if(hat.shape==='beanie'){path('M-43 45Q-52 10-19 1Q18-7 35 27L35 44Z',c,INK,1.7);path('M-43 38Q-9 24 35 33V43Q-7 39-43 48Z',tint(c,.12),INK,1.5)}
    else if(hat.shape==='bucket'||hat.shape==='fedora'){path('M-33 42L-31 13Q-5 0 25 12L35 39Z',c,INK,1.7);path('M-50 38Q-7 27 42 37L53 45Q10 51-50 48Z',c,INK,1.5)}
    else{path('M-42 44Q-43 11-11 5Q25 1 36 31L35 42Z',c,INK,1.7);path('M-43 40Q-2 27 38 32Q65 33 53 43Q38 48-43 47Z',tint(c,.12),INK,1.4);line('M-10 7Q5 16 6 31',hat.accent,1.2)}
  }
  p.g.restore();return;
 }
 const guest=a.who!=null,local=a.local!=null
 const style=a.style||0,act=!!a.sex?style===3:style===0&&a.beard!==0
 const key=local?'locals69':guest?(m.sad||m.angry||m.tired?'concern69':'faces69'):act?'moods69':'hair69'
 const tex=art69[key]
 if(!tex)return head(p,a,col,b,m)
 const n=local?5:guest||act?4:6
 const exp=m.sad||m.angry||m.tired?2:m.blink||m.joy?3:m.talk&&m.voice>3?1:0
 const i=local?a.local:guest?['marina','artem','denis','anna','max','kristina','sergey','david'].indexOf(a.who):a.sex*n+(act?exp:style)
 const row=tex.height/2,cell=tex.width/n,id=[key,i,a.skin,a.hair,a.age,a.iris,a.eyes,a.lips,a.nose,a.brows].join('.')
 let canvas=cache69.get(id)
 if(!canvas){
  canvas=document.createElement('canvas')
  canvas.width=canvas.height=400
  const g=canvas.getContext('2d')
  g.drawImage(tex,(i%n)*cell+1,Math.floor(i/n)*row+1,cell-2,row-2,0,0,400,400)
  if(!guest)try{
   const pixels=g.getImageData(0,0,400,400),z=pixels.data
   const rgb=c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)),tone=rgb(col.skin),dye=rgb(col.hair),iris=rgb(irisTones[a.iris])
   const age=clamp((a.age-39)/44),base=[249,179,125]
   for(let j=0;j<z.length;j+=4){
    if(!z[j+3])continue
    const x=j/4%400,y=Math.floor(j/1600),r=z[j],v=z[j+1],u=z[j+2]
    const eyes=y>148&&y<218&&(x>180&&x<223||x>265&&x<308)
    if(eyes&&a.iris&&r<110&&v<80&&r>32){
     for(let k=0;k<3;k++)z[j+k]=iris[k]*r/100
    }else if(r<157&&v<108&&u<103&&(!eyes||y<164)&&(a.hair||age)){
     const light=clamp((r-12)/88)*clamp((158-r)/46)
     for(let k=0;k<3;k++)z[j+k]=z[j+k]*(1-light)+light*((1-age)*dye[k]+age*185)
    }else if(r>112&&r>v*1.14&&v>u*.94){
     const mix=clamp((r-112)/53)
     for(let k=0;k<3;k++)z[j+k]*=1+mix*(tone[k]/base[k]-1)
    }
   }
   g.putImageData(pixels,0,0)
  }catch{} // file: canvas readback can be disabled
  if(cache69.size>36)cache69.delete(cache69.keys().next().value)
  cache69.set(id,canvas)
 }
 const w=(guest?122:119)+b.cheek*1.1+[0,7,-5][a.face],h=120+b.chin*.57+(a.face===2?5:0)
 p.local(0,m.surprise?117:124,m.sad?.055:m.angry?-.08:m.tired?.11:0,(guest?-1:1)*w/100,h/100,()=>{
  const {oval,path,line}=p
  p.g.drawImage(canvas,-50,-100,100,100)
  if(m.angry||m.surprise){const y=m.angry?-60:-68;p.line('M-9 '+y+'l14 '+(m.angry?5:-2),col.hairDark,2.4)}
  if(guest)return
  if((a.beard===2||!act&&a.beard)&&!a.sex)path('M-16 -32Q-9 -16 7 -14Q22 -7 33 -19Q31 -3 15 -3Q-7 -4 -16 -22Z',col.hairDark,null)
  const eyes=a.sex?[[4,-51],[24,-55]]:[[-2,-55],[21,-52]]
  for(const [x,y] of eyes){
   if(a.brows)line('M'+(x-8)+' '+(y-7)+'q6 '+(-a.brows*3)+' 14 -1',col.hairDark,1.3+a.brows*.55)
   if(a.eyes)line('M'+(x-6)+' '+(y+1)+'q6 '+(a.eyes===2?5:-6)+' 11 0','#361b2066',1.25)
   if(a.age>43)line('M'+(x-7)+' '+(y+4)+'q5 3 10 1','#62272155',(a.age-30)/41)
   if(a.freckles)for(let k=0;k<8;k++)oval(x-6+k*1.35,y+7+Math.sin(k*12.3)*2,.48,.54,'#994424bb')
  }
  if(a.nose)line('M13 -49q'+(a.nose*5)+' 7 3 9','#85372388',1.35)
  if(a.lips)line('M3 -28q9 '+(a.lips*4)+' 20 1','#ab341e88',1+a.lips*.6)
  if(a.moustache)path('M-1 -34Q6 -41 14 -37Q21 -40 29 -33Q23 -32 14 -35Q6 -31 -1 -34',col.hairDark,col.hair,a.moustache*1.5)
  const lens=a.glasses||(a.extra===1?1:0)
  if(lens){
   line('M-27 -55L-5 -54L21 -52',INK,2)
   for(const [x,y]of eyes)oval(x,y,10.6,8.5,lens===1?'#8fdaff55':'#16233cec',lens===3?'#dda74b':INK,2)
  }
  if(a.extra===2)oval(-25,-33,2.1,2.8,'#ffc347','#874123',.9)
  if(a.cap)path('M-39 -67Q-36 -103 0 -98Q27 -98 35 -77L49 -69Q16 -74 -39 -67Z','#294567',INK,1.6)
 })
}
function scenery(g,tex,id,w,h){
 const sw=tex.width/3-4,sh=tex.height/2-4,k=Math.max(w/sw,h/sh)
 g.drawImage(tex,id%3*(sw+4)+2,Math.floor(id/3)*(sh+4)+2,sw,sh,(w-sw*k)/2,(h-sh*k)/2,sw*k,sh*k)
}

function figure(p,a,x,feet,scale,time,action,still=false,flip=1,phase=0){
 const b=tailor(a),col=palette(a),m=motion(time,action,still,phase)
 if(action==='fail'){
  m.turn+=Math.sin(time*16)*Math.max(0,1.2-time)*4
  m.nod+=.085
 }
 if(action==='walk')m.pose=.2+m.step*.2
 if(phase){
  m.pose=.14+.12*Math.cos(time*1.6)
  m.nod+=.063
  m.look=1.6+m.look*.42
 }
 if(action==='talk')m.look=2.1+m.look*.21
 p.local(x,feet-(433+b.leg+m.bounce*6)*scale,0,scale*flip,scale,()=>{
  legs(p,a,col,b,m)
  const moveX=m.turn+(m.tired?3:-2),moveY=m.breath+(m.tired?4:0)
  const portrait=fn=>p.local(moveX,moveY+112,m.nod,1,1,()=>p.local(0,-112,0,1,1,fn))
  if(!art69.moods69)portrait(()=>hairBack(p,a,col))
  arm(p,a,col,b,m,-1);arm(p,a,col,b,m,1)
  shirt(p,a,col,b,m)
  arm(p,a,col,b,m,-1,true);arm(p,a,col,b,m,1,true)
  portrait(()=>face69(p,a,col,b,m))
 })
}
const images=new Map(),jobs=new WeakMap(),active=new Set()
function load(key){
 if(!images.has(key))images.set(key,new Promise(resolve=>{
  const img=new Image()
  if(/^https?:$/.test(location.protocol))img.crossOrigin='anonymous'
  img.onload=()=>{art69[key]=img;resolve(img)}
  img.onerror=()=>{images.delete(key);resolve(null)}
  img.src='art/'+key+(key==='wardrobe7090-face'||key.endsWith('69')?'.webp':'682.webp')
 }))
 return images.get(key)
}
function shade(p,x,y,w,h){
 p.local(x,y,0,w,h,()=>{
  const grad=p.g.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,'#39213caf');grad.addColorStop(.67,'#3b21485c');grad.addColorStop(1,'#34204000')
  p.oval(0,0,1,1,grad)
 })
}
function setting(p,w,h,img,home,studio){
 const {g,ramp}=p
 g.fillStyle=ramp(0,0,0,h,'#76dcff','#ffecbc')
 g.fillRect(0,0,w,h)
 if(!img)return
 const cell=img.width/2,sz=cell-6,sw=sz*Math.min(1,w/h),sh=sz*Math.min(1,h/w)
 g.drawImage(img,cell*(home%2)+3+(sz-sw)*.6,cell*Math.floor(home/2)+3+(sz-sh)*.64,sw,sh,0,0,w,h)
 if(studio){g.fillStyle='rgba(255,244,218,.08)';g.fillRect(0,0,w,h)}
}
const vehicles={compact:[0,28,537,369],suv:[541,20,545,379],bike:[0,403,535,394],scooter:[540,402,545,395],
 sedan:[0,816,535,296],business:[540,816,545,296],sport:[0,1153,535,295],executive:[540,1153,545,295]}
function motor(p,img,id,x,y,w){
 if(!img||!vehicles[id])return
 const [sx,sy,sw,sh]=vehicles[id],h=w*sh/sw
 shade(p,x+w*.52,y-h*.09,w*.55,h*.146)
 p.g.drawImage(img,sx,sy,sw,sh,x,y-h,w,h)
}
function hit(zone,key,x,y,w,h){
 const b=zone.querySelector('[data-pick="'+key+'"]')
 if(b)for(const [key,value]of Object.entries({left:x,top:y,width:w,height:h}))b.style.setProperty(key,value+'px','important')
}
function reward(p,x,y,time,action){
 if(time>2.05||!['money','purchase'].includes(action))return
 const {g,local,oval,path}=p
 for(let i=0;i<5;i++){
  const t=(time-i*.14)/1.44
  if(t<=0||t>=1)continue
  const size=Math.sin(t*Math.PI)*(.65+.09*i)
  local(x+(i%2?-1:1)*(45+t*44),y+17*i-84*t,Math.sin(t*5)*.24,size,size,()=>{
   if(action==='money'){
    oval(0,0,13,13,'#ffb535','#79401a',1.8);oval(0,0,10,10,'#ffe97b','#fff5a2',1.6)
    g.font='900 11px system-ui';g.fillStyle='#885019';g.fillText('RC',-8,4)
   }else path('M0-15Q3-2 12 0Q2 3 0 15Q-2 2-12 0Q-2-2 0-15Z','#ffe17b','#fffbdf',2)
  })
 }
}
function paint(c,a,view,images){
 const {mode='profile',home=0,car='',zoom=false,partner,emotion='smile'}=view
 const zone=c.parentNode,w=c.clientWidth,h=c.clientHeight
 if(!w||!h)return
 const d=clamp(window.devicePixelRatio,1.6,2.15)
 c.width=Math.round(w*d);c.height=Math.round(h*d)
 const g=c.getContext('2d',{alpha:!!view.transparent})
 g.scale(c.width/w,c.height/h)
 const p=pen(g),still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const mini=['outfit','car','home','thumb','portrait'].includes(mode)
 const staticLayer=document.createElement('canvas')
 staticLayer.width=c.width;staticLayer.height=c.height
 const back=staticLayer.getContext('2d',{alpha:!!view.transparent})
 back.scale(c.width/w,c.height/h);back.imageSmoothingQuality='high'
 if(mode==='wardrobe7090'){
  if(!view.transparent){back.fillStyle=pen(back).ramp(0,0,w,h,'#f8f2e5','#dce7e5');back.fillRect(0,0,w,h);back.fillStyle='#b9cac866';back.fillRect(0,h*.91,w,h*.09);back.strokeStyle='#ffffff65';back.lineWidth=1;for(let i=1;i<4;i++){back.beginPath();back.moveTo(w*i/4,0);back.lineTo(w*i/4,h*.91);back.stroke()}}
 }else if(mode==='thumb'||mode==='portrait'){
  back.fillStyle=pen(back).ramp(0,0,0,h,'#95e0dc','#fff1d2');back.fillRect(0,0,w,h)
 }else if(view.place!=null&&art69.scenes69)scenery(back,view.place>=6&&art69.places69||art69.scenes69,view.place%6,w,h)
 else setting(pen(back),w,h,images[0],view.mountain&&!home?3:home,mode==='studio')
 if(!zoom&&car&&images[1]){
  const alone=mode==='car',cw=Math.min(w*(alone?.94:partner?.49:.66),h*(alone?1.18:.81))
  const dx=alone||partner?(w-cw)/2:w*.99-cw,dy=h*(partner?.71:.84)
  motor(pen(back),images[1],car,dx,dy,cw)
  hit(zone,'car',dx+cw*.28,dy-cw*.57,cw*(partner?.44:.71),cw*.57)
 }
 const b=tailor(a),extent=Math.max(b.shoulder+b.arm+19,b.waist+10)
 const feet=h*.949
 const scale=zoom?Math.min(h/169,w/144):Math.min(h/(493+b.leg*.48)*(partner?car?.77:.88:1),w/(extent*(partner?4.3:car?3.45:2.28)))
 const x=zoom?.5*w:partner?(car?.205:.25)*w:car?Math.max(.24*w,extent*scale):w*.5
 const y=zoom?Math.max((a.style===2?18:10)*scale,(h-149*scale)*.32)+(433+b.leg)*scale:feet
 const duo=partner?Math.min(h/(car?608:551),w/(car?415:355)):0,friendX=w*(car?.805:.73)
 if(!zoom&&mode!=="cinema"){
  hit(zone,'home',0,h-46,Math.min(w*.43,134),46)
  hit(zone,'hero',Math.max(0,x-extent*scale),Math.max(0,y-(436+b.leg)*scale),extent*2*scale,(444+b.leg)*scale)
  if(partner)hit(zone,'partner',friendX-duo*76,feet-duo*438,duo*152,duo*438)
  if(!['home','car'].includes(mode))shade(pen(back),x,y-4*scale,extent*1.03*scale,15*scale)
  if(partner)shade(pen(back),friendX,feet-6*duo,95*duo,17*duo)
 }
 const start=performance.now()
 function draw(now){
  const sec=(now-start)*.001
  if(view.transparent)g.clearRect(0,0,w,h);g.drawImage(staticLayer,0,0,w,h)
  if(mode==='cinema'){
   const k=Math.min(h/239,w/(partner?303:187)),top=Math.max(h*.116,h-k*236)
   figure(p,a,w*(partner?.256:.48),top+(433+b.leg)*k,k,sec,emotion==='joy'?emotion:sec%6>4.5?'talk':emotion,still)
   if(partner)figure(p,partner,w*.741,top+(443+tailor(partner).leg)*k,k,sec+.39,['sad','angry'].includes(view.partnerEmotion)?view.partnerEmotion:sec%6<3?'talk':view.partnerEmotion||emotion,still,-1,2.8)
  }else if(!['car','home'].includes(mode)){
   const action=view.action&&sec<2.1?view.action:emotion
   if(partner)figure(p,partner,friendX,feet-3,duo,sec+.39,view.speaking&&sec%5<2?'talk':view.partnerEmotion||'smile',still,-1,2.8)
   figure(p,a,x,y,scale,sec,view.speaking&&sec%5>2.65&&sec%5<4.2?'talk':action,mini||still)
   if(!still)reward(p,x,feet-260*scale,sec,action)
   if(c.dataset.emotion!==action)c.dataset.emotion=action
  }
  if(!c.dataset.ready){c.dataset.ready='true';c.dataset.look=[a.sex,a.outfit,home,car].join(':')}
 }
 draw(start)
 if(!mini&&!still){
  const task=jobs.get(c)
  let last=start
  function loop(now){
   if(!c.isConnected||task!==jobs.get(c)||c.closest('[hidden]')){stop(c);return}
   if(!document.hidden&&now-last>=41){
    const box=c.getBoundingClientRect()
    if(box.bottom>0&&box.top<innerHeight&&!document.querySelector('#rw389dialog[open]'))draw(now)
    last=now
   }
   task.frame=requestAnimationFrame(loop)
  }
  task.frame=requestAnimationFrame(loop)
 }
}
function stop(c){
 const job=jobs.get(c)
 if(job){cancelAnimationFrame(job.frame);job.observer?.disconnect()}
 jobs.delete(c);active.delete(c)
}
function partnerArt(v){return v.partner?.local!=null?load("locals69"):load("faces69")}
function show(zone,a,pal,zoom=false,options={}){
 const c=zone.querySelector('canvas'),view={...options,zoom}
 stop(c);delete c.dataset.ready
 const task={}
 delete c.dataset.missing
 jobs.set(c,task)
 const mini=['thumb','portrait'].includes(view.mode)
 const sources=Promise.all([mini?null:load(view.atlas||(view.mountain&&!view.home?'interior':'riviera')),view.car?load('motors'):null,load('moods69'),load('hair69'),partnerArt(a.local!=null?{partner:a}:view),view.place!=null?load('scenes69'):null,view.place>=6?load('places69'):null,view.partner||a.who?load('concern69'):null,a.wardrobeFace7090?load('wardrobe7090-face'):null])
 const render=()=>{
  cancelAnimationFrame(task.frame)
  task.frame=requestAnimationFrame(async()=>{
   const layers=await sources
   if(jobs.get(c)!==task||!c.isConnected)return
   if(!mini&&!layers[0]||view.car&&!layers[1])c.dataset.missing='true'
   paint(c,a,view,layers)
  })
 }
 if(!['outfit','car','home','thumb','portrait'].includes(view.mode)){
  active.add(c)
  let width=0,height=0
  task.observer=new ResizeObserver(()=>{
   if(c.clientWidth!==width||c.clientHeight!==height){
    width=c.clientWidth;height=c.clientHeight
    if(width&&height)render()
   }
  })
  task.observer.observe(c)
 }else render()
}
function hide(){for(const c of active)stop(c)}
return {show,hide,presets,skinTones,hairTones,irisTones,shoeTones}
})()
