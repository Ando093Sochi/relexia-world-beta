"""RELEXIA WORLD | Original staff models. Run with Python 3, no dependencies.
Authoring space in cm, right-handed, Y up. Export one skinned mesh per GLB.
The joint origins below are in model space. They become local at export.
"""
from math import sin,cos,pi,sqrt,tau,exp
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
 if type(c)==tuple and len(c)==2:
  u,v=c
  tex.append((u/1536,v/1024));c='ffffff'
 else:tex.append((395/1536,234/1024))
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
 attrs=dict(TEXCOORD_0=attr(tex,"f","VEC2"),POSITION=attr(positions,'f','VEC3',bounds=True),NORMAL=attr([unit(n) for n in normals],'f','VEC3'),COLOR_0=attr(colors,'B','VEC4',True),JOINTS_0=attr(joints,'B','VEC4'),WEIGHTS_0=attr(weights,'B','VEC4',True))
 assert len(positions)<65535
 ix=attr([[i] for i in indices],'H','SCALAR')
 ib=attr([[1,0,0,0,0,1,0,0,0,0,1,0,-x*.01,-y*.01,-z*.01,1] for x,y,z in pivots.values()],'f','MAT4')
 g=dict(asset={'version':'2.0','generator':'Relexia World / duo.py'},scene=0,scenes=[{'nodes':[0,len(bones)]}],nodes=bones+[dict(name=file.stem,mesh=0,skin=0)],skins=[dict(skeleton=0,joints=list(range(len(bones))),inverseBindMatrices=ib)],meshes=[dict(primitives=[dict(attributes=attrs,indices=ix,material=0)])],materials=[dict(name='Satin',doubleSided=True,pbrMetallicRoughness={'metallicFactor':0,'roughnessFactor':.77})],buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=access)
 # Embed the texture so an artist can import the complete rig in Blender.
 atlas=Path(__file__).with_name('tailors.jpg').read_bytes()
 g['images']=[dict(mimeType='image/jpeg',bufferView=len(views))]
 g['textures']=[dict(source=0)]
 g['materials'][0]['pbrMetallicRoughness']['baseColorTexture']=dict(index=0)
 views.append(dict(buffer=0,byteOffset=len(data),byteLength=len(atlas)))
 data.extend(atlas);data.extend(bytes(-len(data)%4))
 g['buffers'][0]['byteLength']=len(data)
 h=json.dumps(g,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
 file.write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(h)+len(data),len(h),0x4e4f534a)+h+struct.pack('<II',len(data),0x004e4942)+data)
 print(file.name,len(bones),'joints',len(positions),'vertices',len(indices)//3,'triangles')
def create(out,cat):
 global tex,positions,normals,colors,joints,weights,indices,pivots,bones
 tex=[]
 positions,normals,colors,joints,weights,indices,pivots,bones=[],[],[],[],[],[],{},[]
 gold='e5ae58';shine='ffe7a4';ink='191828';coal='242031';blue='1c466a';teal='17536a'
 white='fff9ed';cream='f6e5d4';fur='fcf5f0' if cat else 'c47c41'
 coat='f5eadd' if cat else '222736';pants='dbc7b2' if cat else '202434'
 cuff='254066' if cat else '161c2c';edge='b89471' if cat else '4a5368'
 Y=157.8 if cat else 166.7
 root=joint('Root',(0,84,0));spine=joint('Chest',(0,100,0),root)
 head=joint('Head',(0,Y-17,0),spine)
 jaw=joint('Jaw',(0,Y-7,9),head)
 def F(x,y,z):return (x,Y+y,z)
 def tube(j,path,c,n=9):sweep(j,[(x,Y+y,z,*d) for x,y,z,*d in path],c,n)
 def bodySkin(p):return root,spine,smooth((p[1]-88)/18)
 # Tail follows the line of the spine, with a second joint through its arc.
 tail=joint('Tail',(0,79,-10),root);tip=joint('Brush',(10,66,-33),tail)
 tailpath=[(0,79,-9,3),(1,74,-18,4),(4,69,-26,4),(10,66,-33,3.8),(19,66,-38,3.7),(27,70,-40,3.6),(31,77,-40,3.5),(31,84,-39,3),(30,87,-38,.05)] if cat else [(0,80,-6,4),(1,74,-17,6),(3,69,-22,8),(10,61,-30,9),(16,55,-36,8.5),(20,51,-42,6.8),(23,49,-49,4.6),(26,50,-55,.05)]
 sweep(lambda p:(tail,tip,smooth((-p[2]-22)/19)),tailpath,lambda p,i,u,v: tint(fur if cat else mix('573631','efb874',smooth(i/6)),.87+.13*u),14)
 # Tailored silhouette and neck.
 U=406 if cat else 1145
 sy=388 if cat else 316
 pitch=10.6 if cat else 10.1
 loft(spine,[(128,6,6),(136,6 if cat else 9,6 if cat else 8),(141,5.7 if cat else 11.6,6 if cat else 10),(147,6.6 if cat else 12,7 if cat else 11),(Y-8,12 if cat else 17,11 if cat else 13)],lambda x,y,z,u,v,i:(U+u*(44 if cat else 100),549+(y-143)*1.8 if cat else 565+(y-145)*1.62),32)
 if cat:
  loft(root,[(59,.1,.1),(59,16,12),(61,16.3,12.2),(79,17.4,13.2),(90,15,11),(94,12,10)],lambda x,y,z,u,v,i: tint(pants if i!=1 else edge,.92+.08*v),26,power=.87)
  body=[(79,.1,.1),(79.5,17.9,13.9),(82,18.3,13.9),(90,15.2,11.3),(97,13.5,10.6),(105,14,11),(114,16.3,13,0,1),(119,17.4,13.6,0,1.3),(126,18.3,11.7,0,.4),(131,18.8,10),(134,14,9),(136,7,6)]
 else:
  body=[(78,.1,.1),(78,20,14),(83,20.5,14.4),(100,18,12.8),(110,19.7,13.9),(122,23,15.8),(130,25,15.2),(134,25,13.1),(137,20,11),(140,9,8)]
 # Individually tailored shoulder, neck opening, shirt front, neckwear and seams.
 def lerp(rows,y):
  if y<=rows[0][0]:return rows[0][1:]
  for a,b in zip(rows,rows[1:]):
   if y<=b[0]:
    f=(y-a[0])/(b[0]-a[0])
    return [x+(z-x)*f for x,z in zip(a[1:],b[1:])]
  return rows[-1][1:]
 def bell(x,y,s,t):return exp(-((x/s)**2+(y/t)**2))
 seam=[(79,996,125),(94,988,122),(102,921,130),(117,768,175),(125,687,184),(129,652,126),(135,608,83),(139,579,65)] if cat else [(78,994,170),(94,989,176),(104,904,185),(122,752,243),(130,683,253),(135,635,196),(138,596,157),(141,573,147)]
 if not cat:body=[(y,w*1.08,d) for y,w,d in body]+[(141,11,9.5)]
 else:body+= [(139,6.7,6.2)]
 rows=[]
 for y in [79+i*(body[-1][0]-79)/37 for i in range(38)]:
  w,d,x,z=lerp([(list(r)+[0,0])[:5] for r in body],y)
  v,cut=lerp(seam,y)
  row=[]
  for k in range(42):
   a=tau*k/42;u=cos(a);f=sin(a)
   xx=u*abs(u or 1)**(-.10);px=xx*cut
   depth=z+d*f*abs(f or 1)**(-.10)
   if f>0:
    if cat:depth+=2.6*bell(px,v-625,42,37)+1.55*bell(abs(px)-48,v-696,43,60)
    else:depth+=1.1*bell(px,v-674,34,36)+1.2*bell(px,v-761,29,100)
    depth+=.91*bell(abs(px)-(896-v)*.81,v-771,12,105)+.42*bell(px-(110 if cat else 139),v-(781 if cat else 799),43,14)
    uv=(U+px,v)
   else:uv=(U+u*(74 if cat else 102),966-23*f)
   row.append(((xx*w,y,depth),uv))
  rows.append(row)
 rings(rows,42,bodySkin)
 for s in [-1,1]:
  for h,dep in ([(92,11.6),(85,13.2)] if cat else [(94,13.6),(85,14.3)]):
   if s>0:oval(bodySkin,(1.25,h,dep),(.93,.92,.58),gold,10,5)
  sweep(root,[(5*s,88,13 if cat else 14,.27),(15*s,91,8 if cat else 10,.39)],edge)
  
 for s in [-1,1]:
  k=str(s);ax=17.64 if cat else 23.9;ay=127 if cat else 130;lx=8.7 if cat else 10
  arm=joint('Arm'+k,(s*ax,ay,0),spine)
  elbow=joint('Elbow'+k,(s*(ax+4),ay-25,-1),arm)
  hand=joint('Wrist'+k,(s*(ax+5),ay-48,2),elbow)
  def sleeve(p):return arm,elbow,smooth((ay-p[1]-20)/10)
  def A(a,b,z,r):return (s*(ax+a),ay-b,z,r*(1 if cat else 1.2))
  def sleeveTex(x,y,z,u,v,i):
   gap=ay-y
   px=U+s*((201 if cat else 271)+u*s*(23 if cat else 36))
   return (px,max(739,min(996,733+8.9*gap))) if cat or gap<23 else (U+s*(252+35*u*s),984)
  curve=[(-3.5,-6.2,0,.03),(-2.2,-5.7,0,3.54),(-1.3,-4.58,0,4.84),(-.83,-3.3,0,5.81),(-.41,-1.7,0,6.49),(.1,1,0,6.73),(1.2,6,-.15,6.44),(2,12,-.4,6),(4,17,-1,5.7),(4,19,-1,6.12),(4,22,-1,6),(4,22.3,-1,5.35),(4,25,-1,5.04),(4.5,31,-.5,5.32),(5,44,1.6,4.3),(5,46,2,4.36),(5,46,2,.1)]
  loft(sleeve,[(y,r,r*1.13,x,z) for x,y,z,r in (A(*v) for v in curve[::-1])],sleeveTex,20)
  for b,r,c in ([(42,4.74,cuff),(44.5,4.53,gold),(46.2,4.17,white)] if cat else [(19,6.24,'292734')]):
   sweep(elbow if cat else arm,[A(5 if cat else 4,b,1.4 if cat else -1,r),A(5 if cat else 4,b+(2.6 if c==cuff or not cat else 1.45),1.7 if cat else -1,r-.11)],c,18)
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
 # Ring topology follows the cranium, zygomatic arch and mandible.
 # Values in the first two columns are image landmarks along the half silhouette.
 # Depth (cm) is modelled independently. The rear hemisphere samples fur only.
 contour=[(221,2,1,1),(226,55,7,1),(240,101,12,1),(260,132,15,1),(291,161,17.4,1),(324,177,18.3,.5),(349,188,18.6,0),(370,204,18.82,0),(385,221,18.9,0),(402,237,19,0),(422,241,18.8,0),(440,242,18.3,0),(461,237,17.5,0),(486,221,16.3,0),(505,197,15.2,1),(525,155,13.7,1),(547,94,10,2),(557,48,7,3),(562,1,.2,3)] if cat else [(181,2,.6,1),(187,51,9,1),(200,95,13,1),(220,126,15.3,1),(250,160,17.1,1),(291,178,18.2,0),(321,184,19.1,0),(353,201,19.7,0),(377,220,19.9,0),(405,232,19.6,0),(437,226,18.9,0),(473,205,17.7,0),(497,177,16.8,1),(520,151,15,2),(543,126,14,2),(560,87,12,2),(582,51,9,2),(598,1,1,2)]
 def modelY(v):return Y+(sy-v)/pitch
 for sign in (-1,1):
  k=str(sign)
  ear=joint('Ear'+k,F(13*sign,9,0),head)
  # A separate folded pinna. Round rim with a recessed centre.
  curve=[(133,180,2,.55),(141,178,15,1.3),(157,173,27,2.4),(191,158,44,3.8),(225,145,60,5.1),(274,144,65,6.1),(318,145,57,6.2),(355,151,34,5),(370,148,1,.2)] if cat else [(22,151,2,.31),(27,150,15,1.6),(44,148,30,3.35),(89,142,54,4.5),(130,136,68,5.41),(180,129,76,6.6),(230,133,77,7.2),(270,137,67,6.7),(316,141,37,5.4),(340,135,1,.8)]
  rows=[]
  for i in range(21):
   v=curve[-1][0]+(curve[0][0]-curve[-1][0])*i/20
   x,w,d=lerp(curve,v)
   row=[]
   for n in range(24):
    a=tau*n/24;u=cos(a);f=sin(a)
    h=sign*x+w*u
    z=1+f*d+u*sign*2.7*min(1,w/24)
    if f>0:z-=f**4*d*.68
    texX=(sign*x+.93*w*u if f>=0 else sign*(x+w*(.77+.06*f)))
    row.append(((h/pitch,modelY(v),z),(U+texX,v)))
   rows.append(row)
  rings(rows,24,ear)
  eye=joint('Eye'+k,F(sign*(7.6 if cat else 6.46),.32,17),head)
  pupil=joint('Iris'+k,pivots[eye],eye)
  brow=joint('Brow'+k,F(8*sign,8.35,16.5),head)
 # Weighted regions control speech and eyelid closure without moving the skull.
 def bind(p):
  x,y,z=p;side=str(1 if x>0 else -1);a=abs(x)*pitch;v=sy+(Y-y)*pitch
  if z<5:return head
  if cat:
   ey=384-(a-76)*.355;ex=81;w=52;h=33
   low=456;wide=52;eyb=297
  else:
   ey=309;ex=69;w=37;h=28
   low=438;wide=100;eyb=235
  r=sqrt(((a-ex)/w)**2+((v-ey)/h)**2)
  if r<1.78:
   moving=smooth((1.78-r)/.72)
   if r<1:
    return 'Eye'+side,'Iris'+side,.75*smooth((1-r)/.53)
   return head,'Eye'+side,moving
  if abs(v-eyb)<49 and a<144:
   return head,'Brow'+side,.86*bell(a-79,v-eyb,59,32)
  if v>low-16:return head,jaw,smooth((v-low+16)/53)*smooth((wide+47-a)/62)*smooth((z-5)/10)
  return head
 def relief(x,v):
  a=abs(x)
  if cat:
   return (1.66*bell(a-79,v-384,55,38)+1.87*bell(a-111,v-429,69,32)
           +4.32*bell(a-25,v-449,49,32)+2.36*bell(x,v-441,21,14)
           +1.4*bell(a-84,v-295,72,33)+1.34*bell(x,v-505,79,31))
  return (1.94*bell(a-69,v-311,37,32)+2.1*bell(a-114,v-359,72,35)
          +2.04*bell(a-83,v-229,78,40)+4.8*bell(x,v-364,50,73)
          +9.4*bell(x,v-400,102,57)+2.39*bell(a-55,v-408,43,42)
          +4.1*bell(x,v-379,49,37)+7.3*bell(x,v-491,71,55)
          +7.65*bell(x,v-525,65,30)-1.44*bell(a-101,v-406,22,44))
 rows=[]
 for i in range(66):
  v=contour[-1][0]+(contour[0][0]-contour[-1][0])*i/65
  w,d,z0=lerp(contour,v)
  row=[]
  for k in range(82):
   a=pi*k/64 if k<=64 else pi+pi*(k-64)/18;u=cos(a);f=sin(a)
   px=u*w
   cheek=bell(abs(u)-1,v-(434 if cat else 416),.135,64)
   X=(px+u*cheek*(1.7*sin(i*1.86)+2*cos(i*3.3)))/pitch
   z=z0+d*f
   if k<=64:
    z+=relief(px,v)*smooth(f/.49)
    uv=(U+px*.989,v)
   else:
    # Avoid projecting a second face on the nape.
    uv=(U+(1 if u>0 else -1)*w*(.958+f*.145),v)
    if abs(u)<.999:
     uv=(U+u*26,242+24*(1-abs(u))) if cat else (1146+u*24,189+4*(1-abs(u)))
   row.append(((X,modelY(v),z),uv))
  rows.append(row)
 # Split UV seam on the rear meridian. A jump across the atlas would smear the eyes.
 def strip(arr):
  start=len(positions);n=len(arr[0])
  for i,row in enumerate(arr):
   for pt,c in row:vertex(pt,c,bind)
   if i:
    for k in range(n-1):
     a=start+(i-1)*n+k;tri(a,a+n,a+1);tri(a+1,a+n,a+1+n)
 strip([r[:65] for r in rows])
 back=[]
 for row in rows:
  chain=row[64:]+row[:1]
  path=[]
  for i,(pt,c) in enumerate(chain):
   x,y,z=pt;v=sy+(Y-y)*pitch;u=cos(pi*i/18)
   if cat:uv=(407+u*34,241+30*(v-220)/346)
   elif v<325:uv=(1145+u*14,188+6*(1-abs(u)))
   else:uv=(1001+u*17,416+(v-399)*.46)
   path.append((pt,uv))
  back.append(path)
 # Separate the tan and dark patches at the natural coat boundary.
 if cat:strip(back)
 else:
  j=next(i for i,row in enumerate(back) if row[0][1][0]>1070)
  strip(back[:j]+[[(pt,back[j-1][k][1]) for k,(pt,_) in enumerate(back[j])]])
  strip(back[j:])
 # Feathery locks taper into the outline. Their roots stay inside the cheeks.
 for s in [-1,1]:
  for i in range(33):
   v=(376 if cat else 343)+i*4.02
   w,d,z0=lerp(contour,v)
   xx=w/pitch;yy=modelY(v);z=1.91+1.6*sin(i*1.34)
   lift=1.23-i*.088+.63*sin(i*9)
   tube(head,[(s*(xx-3),yy-Y,z,.47),(s*(xx-.7),yy-Y+lift*.36,z+.16,.26),(s*(xx+.42+.52*sin(i*7)),yy-Y+lift,z-.35,.012)],(U+s*(w-19),v),4)
 if cat:
  for s in [-1,1]:
   for i in range(3):
    tube(head,[(s*5.2,-6-i*.56,21.5,.066),(s*13,-5.11-i*1.34,21,.075),(s*21,-4.58-i*2.1,18,.034)],'fff1e0',5)
 save(out/('lexi.glb' if cat else 'relex.glb'))
if __name__=='__main__':
 for cat in (True,False):create(Path(sys.argv[1]),cat)
