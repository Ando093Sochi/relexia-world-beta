"""RELEXIA WORLD | Original staff models. Run with Python 3, no dependencies.
Authoring space in cm, right-handed, Y up. Export one skinned mesh per GLB.
The joint origins below are in model space. They become local at export.
"""
from math import sin,cos,pi,sqrt,tau
import struct,json,sys
from pathlib import Path
def sub(a,b):return tuple(x-y for x,y in zip(a,b))
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def cross(a,b):return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def unit(a):
 l=sqrt(dot(a,a)) or 1
 return tuple(x/l for x in a)
def rgb(c):return bytes.fromhex(c) if isinstance(c,str) else c
def mix(a,b,t):return [x*(1-t)+y*t for x,y in zip(rgb(a),rgb(b))]
def tint(c,f):return [min(255,max(0,k*f)) for k in rgb(c)]
def smooth(x):x=max(0,min(1,x));return x*x*(3-2*x)
def joint(name,p,parent=None):
 assert name not in pivots
 pivots[name]=p
 node={'name':name,'translation':[x/100 for x in sub(p,pivots[parent] if parent else (0,0,0))]}
 if parent:bones[list(pivots).index(parent)].setdefault('children',[]).append(len(bones))
 bones.append(node)
 return name
def vertex(p,c,j):
 positions.append([v*.01 for v in p])
 colors.append([round(255*(v/255)**2.2) for v in rgb(c)]+[255])
 normals.append([0.,0.,0.])
 k=j(p) if callable(j) else j
 a,b,w=k if type(k)==tuple else (k,k,0)
 joints.append([list(pivots).index(a),list(pivots).index(b),0,0])
 w=round(w*255);weights.append([255-w,w,0,0])
def tri(a,b,c):
 n=unit(cross(sub(positions[b],positions[a]),sub(positions[c],positions[a])))
 for i in [a,b,c]:
  for k in range(3):normals[i][k]+=n[k]
 indices.extend((a,b,c))
def rings(rows,n,j,rev=False):
 start=len(positions)
 for i,row in enumerate(rows):
  for p,c in row:vertex(p,c,j)
  if i:
   for k in range(n):
    a=start+(i-1)*n+k;b=start+(i-1)*n+(k+1)%n
    if rev:tri(a,b,a+n);tri(b,b+n,a+n)
    else:tri(a,a+n,b);tri(b,a+n,b+n)
def loft(j,profile,col,n=20,offset=(0,0,0),power=1):
 # Sections from bottom to top. (height, half width, depth, X, Z)
 rows=[]
 for i,s in enumerate(profile):
  y,w,d,x,z=(list(s)+[0,0])[:5];row=[]
  for k in range(n):
   a=tau*k/n;u=cos(a);v=sin(a)
   X=x+w*u*abs(u or 1)**(power-1);Z=z+d*v*abs(v or 1)**(power-1)
   c=col(X,y,Z,u,v,i) if callable(col) else col
   row.append(((X+offset[0],y+offset[1],Z+offset[2]),c))
  rows.append(row)
 rings(rows,n,j)
def oval(j,p,size,c,n=12,h=7,angle=0):
 x,y,z=p;w,d,l=size
 def line(i):
  a=(i/h-.5)*pi*.999;r=cos(a);row=[]
  for k in range(n):
   u=r*cos(tau*k/n);v=sin(a);m=r*sin(tau*k/n)
   row.append(((x+w*u*cos(angle)-d*v*sin(angle),y+w*u*sin(angle)+d*v*cos(angle),z+l*m),c(u,v,m) if callable(c) else c))
  return row
 rings([line(i) for i in range(h+1)],n,j)
def sweep(j,path,col,n=9):
 # Parallel-transport frame for the cross-sections of piping, lips and limbs.
 rows=[];basis=None
 for i,r in enumerate(path):
  a=unit(sub(path[min(i+1,len(path)-1)][:3],path[max(0,i-1)][:3]))
  if not basis:basis=(1,0,0) if abs(a[0])<.91 else (0,0,1)
  b=unit(cross(a,basis));basis=unit(cross(b,a));row=[]
  for k in range(n):
   u=cos(tau*k/n);v=sin(tau*k/n)
   p=tuple(r[t]+r[3]*u*basis[t]+(r[4] if len(r)>4 else r[3])*v*b[t] for t in range(3))
   row.append((p,col(p,i,u,v) if callable(col) else col))
  rows.append(row)
 rings(rows,n,j,True)
def fabric(j,points,c):
 # Narrow folded panel, paired edge points in front view.
 start=len(positions)
 for i,(l,r) in enumerate(points):
  for p in (l,r):vertex(p,c,j)
  if i:
   a=start+2*i-2
   tri(a,a+2,a+1);tri(a+1,a+2,a+3)
def save(file):
 data=bytearray();views=[];access=[]
 def attr(rows,fmt,typ,normalize=False,bounds=False):
  offset=len(data);size=len(rows[0]);f=struct.Struct('<'+fmt*size)
  for row in rows:data.extend(f.pack(*row))
  views.append(dict(buffer=0,byteOffset=offset,byteLength=len(data)-offset))
  data.extend(bytes(-len(data)%4))
  a=dict(bufferView=len(views)-1,componentType={'f':5126,'H':5123,'B':5121}[fmt],count=len(rows),type=typ)
  if bounds:a.update(min=list(map(min,zip(*rows))),max=list(map(max,zip(*rows))))
  if normalize:a['normalized']=True
  access.append(a);return len(access)-1
 attrs=dict(POSITION=attr(positions,'f','VEC3',bounds=True),NORMAL=attr([unit(n) for n in normals],'f','VEC3'),COLOR_0=attr(colors,'B','VEC4',True),JOINTS_0=attr(joints,'B','VEC4'),WEIGHTS_0=attr(weights,'B','VEC4',True))
 assert len(positions)<65535
 ix=attr([[i] for i in indices],'H','SCALAR')
 ib=attr([[1,0,0,0,0,1,0,0,0,0,1,0,-x*.01,-y*.01,-z*.01,1] for x,y,z in pivots.values()],'f','MAT4')
 g=dict(asset={'version':'2.0','generator':'Relexia World / duo.py'},scene=0,scenes=[{'nodes':[0,len(bones)]}],nodes=bones+[dict(name=file.stem,mesh=0,skin=0)],skins=[dict(skeleton=0,joints=list(range(len(bones))),inverseBindMatrices=ib)],meshes=[dict(primitives=[dict(attributes=attrs,indices=ix,material=0)])],materials=[dict(name='Satin',doubleSided=True,pbrMetallicRoughness={'metallicFactor':0,'roughnessFactor':.77})],buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=access)
 h=json.dumps(g,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
 file.write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(h)+len(data),len(h),0x4e4f534a)+h+struct.pack('<II',len(data),0x004e4942)+data)
 print(file.name,len(bones),'joints',len(positions),'vertices',len(indices)//3,'triangles')
def create(out,cat):
 global positions,normals,colors,joints,weights,indices,pivots,bones
 positions,normals,colors,joints,weights,indices,pivots,bones=[],[],[],[],[],[],{},[]
 gold='e5ae58';shine='ffe7a4';ink='191828';coal='242031';blue='1c466a';teal='17536a'
 white='fff9ed';cream='f6e5d4';fur='fcf5f0' if cat else 'c47c41'
 coat='f5eadd' if cat else '222736';pants='dbc7b2' if cat else '202434'
 cuff='254066' if cat else '161c2c';edge='b89471' if cat else '4a5368'
 Y=158 if cat else 165
 root=joint('Root',(0,84,0));spine=joint('Chest',(0,100,0),root)
 head=joint('Head',(0,Y-17,0),spine)
 jaw=joint('Jaw',(0,Y-9,11),head)
 def F(x,y,z):return (x,Y+y,z)
 def tube(j,path,c,n=9):sweep(j,[(x,Y+y,z,*d) for x,y,z,*d in path],c,n)
 def bodySkin(p):return root,spine,smooth((p[1]-88)/18)
 # Tail follows the line of the spine, with a second joint through its arc.
 tail=joint('Tail',(0,79,-10),root);tip=joint('Brush',(10,66,-33),tail)
 tailpath=[(0,79,-9,3),(1,74,-18,4),(4,69,-26,4),(10,66,-33,3.8),(19,66,-38,3.7),(27,70,-40,3.6),(31,77,-40,3.5),(31,84,-39,3),(30,87,-38,.05)] if cat else [(0,80,-6,4),(1,74,-17,6),(3,69,-22,8),(10,61,-30,9),(16,55,-36,8.5),(20,51,-42,6.8),(23,49,-49,4.6),(26,50,-55,.05)]
 sweep(lambda p:(tail,tip,smooth((-p[2]-22)/19)),tailpath,lambda p,i,u,v: tint(fur if cat else mix('573631','efb874',smooth(i/6)),.87+.13*u),14)
 # Tailored silhouette and neck.
 loft(spine,[(128,8,7),(136,7,6),(144,8,7),(Y-8,13,11)],fur)
 if cat:
  loft(root,[(59,.1,.1),(59,16,12),(61,16.3,12.2),(79,17.4,13.2),(90,15,11),(94,12,10)],lambda x,y,z,u,v,i: tint(pants if i!=1 else edge,.92+.08*v),26,power=.87)
  body=[(79,.1,.1),(79.5,17.9,13.9),(82,18.3,13.9),(90,15.2,11.3),(97,13.5,10.6),(105,14,11),(114,16.3,13,0,1),(119,17.4,13.6,0,1.3),(126,18.3,11.7,0,.4),(131,18.8,10),(134,14,9),(136,7,6)]
 else:
  body=[(78,.1,.1),(78,20,14),(83,20.5,14.4),(100,18,12.8),(110,19.7,13.9),(122,23,15.8),(130,25,15.2),(134,25,13.1),(137,20,11),(140,9,8)]
 loft(bodySkin,body,lambda x,y,z,u,v,i:tint(coat,.85+.15*max(0,v)-.06*cos(13*u)*(1 if y<95 else 0)),28,power=.9)
 H=134 if cat else 138
 collar='faf8ec' if not cat else blue
 loft(spine,[(H-4,9,8),(H,9.7,8.8),(H+3,9,8),(H+3.4,8,7)],collar)
 # The shirt front follows the chest and disappears into the crossing lapels.
 D=15.4 if cat else 16.65
 fabric(spine,[((-5.4,H,11.44),(5.4,H,11.44)),((-5.7,127,D+.1),(5.7,127,D+.1)),((-4,119,D),(4,119,D)),((-.6,109,14.6),(.6,109,14.6))],white)
 for s in [-1,1]:
  def mirror(p):return (s*p[0],*p[1:])
  def panel(j,pts,c):fabric(j,[(mirror(a),mirror(b)) if s>0 else (mirror(b),mirror(a)) for a,b in pts],c)
  lapel='fff9ec' if cat else '353c50'
  pts=[((4.2,H,11.9),(9,H,9)),((4.7,128,D+.5),(15,128,D-2.36)),((5.1,125,D+.3),(11,125,D+.15)),((4.8,123,D+.35),(14.6,122,D-1.6)),((2,113,D+.2),(7.5,114,D-.2)),((0,105,D-2.6),(.3,105,D-2.6))]
  panel(spine,pts,lapel)
  sweep(spine,[(*mirror(b),.26) for a,b in pts],edge if cat else 'b7874e',6)
  panel(spine,[((1,H,12.5),(8,H+1,9.5)),((3,130,D+.91),(9,131,15.4)),((5,125,D+.65),(5.4,125,D+.65))],blue if cat else 'e6d9cd')
  for h,dep in ([(101,10.8),(93,11.6),(85,13.2)] if cat else [(105,13.3),(95,13.6),(85,14.3)]):
   oval(bodySkin,mirror((4,h,dep)),(.89,.92,.58),gold,10,5)
  sweep(root,[(*mirror((5,89,13 if cat else 14)),.36),(*mirror((15,92,8 if cat else 10)),.52)],edge)
  if not cat:
   sweep(spine,[(*mirror((13,137,8)),.52),(*mirror((22,135,8)),.58)],gold)
 if cat:
  for s in [-1,1]:
   sweep(spine,[(0,131,15,1),(3*s,129,16,2.7),(8*s,126 if s==1 else 131,16.4,3.6),(12*s,124 if s==1 else 131,15.4,.15)],blue)
  fabric(spine,[((-1,130,16),(2,130,16)),((-6,122,17.3),(0,122,17.3)),((-9,113,16.1),(-6,116,16.4))],blue)
  sweep(spine,[(-6.3,121,17.6,.5),(-1,119,17.5,.5)],gold)
  sweep(spine,[(-6.3,127,17.1,.39),(-7,129,19.5,.45),(-7,131,20.2,.44),(-7.3,133.7,18.4,.26)],gold,7)
  oval(spine,(0,130,17),(2.42,2.41,1.46),gold)
 else:
  fabric(spine,[((-1,132,17.4),(1,132,17.4)),((-2.9,119,17.4),(2.9,119,17.4)),((-.3,109,15.7),(.3,109,15.7))],'182032')
  oval(spine,(0,132,17.1),(2.78,3.21,1.55),ink)
 # Brass name badge, inset band and pin.
 bx=12 if cat else 15;by=116 if cat else 119;bz=13.07 if cat else 13.49
 for y,r,c in [(0,1.42,gold),(.67,.2,shine),(-.32,.19,ink)]:
  fabric(spine,[((bx-3.36,by+y+r,bz+1.5+(r<1)*.12),(bx+3.36,by+y+r,bz-1.5+(r<1)*.12)),((bx-3.36,by+y-r,bz+1.5+(r<1)*.12),(bx+3.36,by+y-r,bz-1.5+(r<1)*.12))],c)
 for s in [-1,1]:
  k=str(s);ax=17.64 if cat else 22.95;ay=127 if cat else 131;lx=8.7 if cat else 10
  arm=joint('Arm'+k,(s*ax,ay,0),spine)
  elbow=joint('Elbow'+k,(s*(ax+4),ay-25,-1),arm)
  hand=joint('Wrist'+k,(s*(ax+5),ay-48,2),elbow)
  def sleeve(p):return arm,elbow,smooth((ay-p[1]-20)/10)
  def A(a,b,z,r):return (s*(ax+a),ay-b,z,r*(1 if cat else 1.2))
  sweep(sleeve,[A(-4.2,-6.2,0,1.66),A(-2.2,-5.22,0,4.35),A(-.57,-3.3,0,5.92),A(.03,-1,0,6.49),A(1,3,0,6.73),A(2,12,-.4,5.75),A(4,22,-1,4.87),A(4,24,-1.2,5.26),A(4,26,-1,5.47),A(4,28,-1,5.07),A(4.5,31,-.5,5.3),A(5,44,1.6,4.3),A(5,46,2,4.36),A(5,46,2,.1)],coat,14)
  for b,r,c in [(42,4.74,cuff),(44.5,4.53,gold),(46.2,4.17,white)]:
   sweep(elbow,[A(5,b,1.4,r),A(5,b+(2.6 if c==cuff else 1.45),1.7,r-.11)],c,14)
  hx=s*(ax+5);hy=ay-48
  oval(hand,(hx,hy-3,2),(3.8,6,4.8),fur)
  for i in [-1,0,1]:oval(hand,(hx-s*.7,hy-7.3,2+2.7*i),(2.87,3.8-.67*abs(i),1.93),fur,8,6)
  oval(hand,(hx-s*2.35,hy-3,5.78),(2,3.8,1.93),fur,10,6,-s*.2)
  if s==1:
   sweep(elbow,[A(5,46,2,4.38),A(5,48.45,2,4.36)],gold if cat else '57332b',12)
   oval(elbow,(hx,hy+.89,6.9),(1.85,1.95,.6),gold)
   oval(elbow,(hx,hy+.89,7.36),(1.5,1.5,.4),blue)
  leg=joint('Leg'+k,(s*lx,79,0),root)
  knee=joint('Knee'+k,(s*lx,43,1),leg)
  foot=joint('Foot'+k,(s*lx,10,0),knee)
  def trouser(p):return knee,leg,smooth((p[1]-37)/11)
  lw=.78 if cat else 1
  loft(trouser,[(y,w*lw,d*lw,lx*s,z) for y,w,d,z in [(7,4.7,5.3,0),(11,6.6,7,0),(14,7.3,7.7,.3),(16,6.8,7.7,0),(31,7.4,8,-.4),(41,7.3,7.6,1),(45,7.4,8,1),(56,8.5,9,.6),(72,9.6,10,0),(81,9,10,0),(85,6,7,0)]], '48424b' if cat else pants,16)
  for y,w,d,z,c in [(1.74,7.24,13.3,4,'181522'),(5.04,7.13,13.05,4,cuff),(8,6.3,8.53,.1,cuff)]:
   oval(foot,(lx*s,y,z),(w*lw,1.8 if y<2 else 4.12,d*lw),c,16,7)
  sweep(foot,[(lx*s-4*lw,8,8,.35),(lx*s,9.21,8.8,.4),(lx*s+4*lw,8,8,.35)],gold if cat else '505364')
 # Shaped skull. The shepherd's dark saddle tapers into the nose bridge.
 def color(x,y,z,u,v,i):
  if cat:return mix('e0caba','fff9f5',smooth(.39+v*.45+y*.018))
  a=abs(x);m=smooth((y-14+abs(x)*.10)/4)
  m=max(m,smooth((2.1+.018*y*y-a)/2)*smooth((y+6)/6))
  m=max(m,smooth((-v-.08)*2.5),smooth((a-17.5)/4)*smooth((y+10)/9))
  return mix(mix('ffd18b','bb6935',smooth((y+13)/20)),'3b2b30',m)
 profile=[(-17,.1,.1,0,3),(-16,7,8,0,3),(-14,12,13,0,2),(-11,17,16,0,1),(-7,21.5,18.3,0,0),(-4,22.4,19),(-1,21.2,19.5),(3,20.8,19.3),(7,20.2,18.5),(11,18,16.3),(14,15,14.4),(17,11,11),(18.7,6,6),(19.3,.1,.1)]
 loft(head,profile,color,40,F(0,0,0))
 for s in [-1,1]:
  k=str(s);ear=joint('Ear'+k,F(13*s,10,0),head)
  # Outer rim, inner concha and the fold at its base.
  extra=0 if cat else 7
  def earshape(inner):
   pts=[(5,13,7.1,5.6),(10,13,9.5,6.4),(15,15,8.63,5.8),(21+extra*.45,17.4,6,4.7),(26+extra*.84,19.5,3.16,3.14),(28.4+extra,20.18,1.73,2.1),(29.2+extra,20.52,.05,.05)]
   return [(y-(2 if inner and i>1 else 0),w*(.68 if inner else 1),d*(.43 if inner else 1),s*x,1+(d*.72 if inner else 0)) for i,(y,x,w,d) in enumerate(pts)]
  loft(ear,earshape(False),fur if cat else '342630',16,F(0,0,0))
  loft(ear,earshape(True),lambda x,y,z,u,v,i:mix('d78280' if cat else '794337','ffc1af' if cat else 'cf8862',smooth((y-10)/22)),16,F(0,0,0))
  for i in range(3):
   tube(ear,[(s*(12+i*2),9,7,2.7),(s*(13+i*2),13,7,2.1),(s*(16+i*1.6),16+i*.9,6,.06)],cream if cat else 'df995e')
  for i in range(3):
   tube(head,[(s*14,-4-i*2.5,4,5.8),(s*19,-4-i*2.6,3,4.43),(s*(25.8-i*1.9),-1.6-i*4.4,1,.04)],('fff8f1' if cat else ['d08a50','e9a963','f8ca87'][i]),11)
 # Eyes have separate orbital pivots, iris rings, corneal glints, lids and brows.
 eyeY=2.61 if cat else 4.13
 for s in [-1,1]:
  k=str(s);x=s*8.7;z=16.42
  eye=joint('Eye'+k,F(x,eyeY,z),head)
  pupil=joint('Iris'+k,F(x,eyeY,z),eye)
  brow=joint('Brow'+k,F(x,eyeY+8,15.2),head)
  a=s*(.24 if cat else .14)
  if not cat:
   oval(head,F(x,4,14.79),(7.24,7.36,4.81),'9e5633',18,12,a)
   oval(head,F(x,4,15.02),(6.31,6.42,4.68),'502c2a',18,12,a)
  W=7.39 if cat else 6.66;H=5.24 if cat else 6.02
  oval(eye,F(x,eyeY,z),(W,H,5.07),lambda u,v,m:mix('fff8eb','b8a5ba',smooth(v*.95+.05)),28,16,a)
  X=x-1.08*s;Z=z+4.41
  for r,d,c in [(4.64,0,'171325'),(4.24,.31,lambda u,v,m:mix('39d9ed' if cat else 'ffb53d','102949' if cat else '59261d',smooth(.5+.53*v))),(3.29,.7,'111022')]:
   oval(pupil,F(X,eyeY+.51,Z+d),(r,r*1.02,1.62),c,22,12)
  for dx,dy,r in [(-1.6,2.03,1.23),(1.9,.51,.51),(-1.39,-2,.34)]:
   oval(pupil,F(X+dx,eyeY+dy+.34,Z+2.14),(r,r,.36),'fffdf9',10,6)
  for side in [1,-1]:
   path=[]
   for i in range(13):
    t=pi*i/12;u=-cos(t);v=sin(t)*side
    path.append((x+s*(u*W*cos(a)-v*H*sin(abs(a))),eyeY+v*H*cos(a)+u*W*sin(abs(a)),z+1.65-u*2.03,(.29 if side<0 else .9)*(.22+.78*sin(t*.84))))
   if side>0 and cat:path.extend([(s*17.53,eyeY+3.46,13.9,.59),(s*18.6,eyeY+5.1,12.85,.02)])
   tube(eye,path,ink,8)
  if cat:
   for q in range(3):
    tube(eye,[(s*(12.5+q),eyeY+5.5-q*.95,16,.68),(s*(14.6+q),eyeY+6.6-q*.92,15.2,.59),(s*(15.7+q*1.5),eyeY+8.05-q*1.1,14.2,.02)],ink,7)
  tube(brow,[(s*3.1,eyeY+6.78,17.64,.13),(s*5.7,eyeY+8.37,17.24,1 if cat else 1.49),(s*9,eyeY+9.34,15.48,1.09 if cat else 1.84),(s*12,eyeY+9.32,13.1,.76 if cat else 1.48),(s*16,eyeY+7.42,10,.05)],'795047' if cat else '34252a',10)
 # Lower muzzle, mouth cavity and tongue move independently of the upper lip.
 front=23.85 if cat else 31
 oval(jaw,F(0,-12.1,front-6.3),(9.05,4.44,6.85),white if cat else 'f6c587',22,11)
 oval(jaw,F(0,-9.31,front-4.44),(8.76,3.51,5.48),'411f2b',24,12)
 oval(jaw,F(0,-11.28,front-1.6),(4.21,.96,1.51),'f07b81',18,9)
 if not cat:
  for s in [-1,1]:
   tube(head,[(s*5,-14,2,4.3),(s*10,-16,3,4.32),(s*13,-20,3,.1)],'d08b53')
  oval(head,F(0,-4,20),(9.38,6.86,10),'553833',22,11)
 for s in [-1,1]:
  zz=front-4.1
  oval(head,F(s*4.32,-6.8,zz),(7.51 if cat else 8.61,5,6.18),lambda u,v,m:mix('edd9c4' if cat else '39292c','fffaf1' if cat else '66423a',smooth(.5+v*.63)),22,12,s*.18)
  tube(head,[(0,-9.6,front+.81,.38),(s*2.8,-10.85,front+1.45,.49),(s*5.3,-10.92,front+1.2,.48),(s*8.1,-10.06,front+.36,.49),(s*10.8,-8.19,front-1.16,.47),(s*12.2,-7.76,front-3,.07)],'50252d',8)
  for xx,yy in [(6,-7.03),(7.94,-6.4),(7.47,-8.24)]:
   oval(head,F(xx*s,yy,front+1.98-(xx-6)*.18),(.22,.225,.21),'d59287' if cat else '241e24',7,4)
  if cat:
   for q in range(2):
    tube(head,[(s*8,-7.3-q,front+1,.16),(s*16,-6.7-q*2,22,.12),(s*24,-5.7-q*3,19,.028)],'cab0a5',5)
 w=3.02 if cat else 6.23
 loft(head,[(-6.3,.2,.3,0,front+1),(-5.4,w*.54,1.9,0,front+1.2),(-3.1,w,3.2,0,front+1.26),(-1.7,w*.93,2.98,0,front+1.15),(-.98,w*.51,1.88,0,front+1.09),(-.85,.1,.1,0,front)],lambda x,y,z,u,v,i:mix('c85e6d' if cat else '15101a','ffafb0' if cat else '493842',smooth((y+6)/5)),18,F(0,0,0),.84)
 if cat:
  tube(head,[(0,-5.28,front+1.62,.24),(0,-7.95,front+1.16,.22),(0,-9.6,front+.81,.35)],'986361',7)
 else:
  for s in (-1,1):oval(head,F(s*3.9,-3.9,front+3.71),(1.47,.76,.53),'110f17',12,6,s*.4)
 # Scale each orbit about its socket, keeping the eyelash and iris pivots coincident.
 for i,(p,ids) in enumerate(zip(positions,joints)):
  name=bones[ids[0]]['name']
  if name.startswith(('Eye','Iris')):
   origin=pivots['Eye'+name[4 if name.startswith('Iris') else 3:]]
   sx,sy=(.89,.792) if cat else (.787,.765)
   p[0]=origin[0]*.01+(p[0]-origin[0]*.01)*sx
   p[1]=origin[1]*.01+(p[1]-origin[1]*.01)*sy
   normals[i][0]/=sx;normals[i][1]/=sy
  if name.startswith('Brow'):p[1]-=.007
  if name in ['Root','Chest'] or name.startswith(('Wrist','Arm','Elbow')):
   p[0]*=1+(.054 if cat else .14)*smooth((p[1]-.78)/.38)
  if name=='Head' and cat:
   p[0]*=1+.046*smooth((Y-p[1]*100)/9)
 if not cat:
  for i in [-1,1]:
   tube(head,[(0,-11.15,front-.32,.45),(4*i,-11.56,front-.08,.49),(7*i,-10.97,front-.92,.31),(10*i,-9,front-2,.05)],'fff1cb',8)
  oval(jaw,F(0,-11.01,front-.24),(5.64,1.29,1.45),'f4867b',16,8)
 save(out/('lexi.glb' if cat else 'relex.glb'))
if __name__=='__main__':
 for cat in (True,False):create(Path(sys.argv[1]),cat)
