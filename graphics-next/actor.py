"""Blender 4.3: stylized hotel employee. Units in metres. +Z up, -Y front."""
import bpy as b, math, sys, os
from math import sin,cos,pi
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
mats={}; parts=[]
skin='da905f'; hair='38232a'; blue='105955'; gold='e7bb67'; dark='1b2b41'; white='fffbef'; shoe='322634'
def finish(o,c,bone):
 if c not in mats:
  m=b.data.materials.new(c);m.diffuse_color=[(int(c[i:i+2],16)/255)**2.2 for i in [0,2,4]]+[1];m.roughness=.54;m.metallic=.55 if c==gold else 0
  mats[c]=m
 o.data.materials.append(mats[c])
 for p in o.data.polygons:p.use_smooth=True
 g=o.vertex_groups.new(name=bone);g.add([v.index for v in o.data.vertices],1,'REPLACE')
 parts.append(o)
def puff(p,r,c,bone='face',a=0):
 b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=p)
 o=b.context.object;o.scale=r;o.rotation_euler.y=a;finish(o,c,bone)
def loft(bone,c,rows,N=18):
 v=[];f=[]
 for k,(x,y,z,rx,ry) in enumerate(rows):
  for i in range(N):
   a=2*pi*i/N;v.append((x+rx*cos(a),y+ry*sin(a),z))
   if k:
    j=(k-1)*N+i;l=(k-1)*N+(i+1)%N;f.append((j,l,l+N,j+N))
 f.extend([tuple(reversed(range(N))),tuple(range(len(v)-N,len(v)))])
 mesh=b.data.meshes.new(bone);mesh.from_pydata(v,[],f);o=b.data.objects.new(bone,mesh);b.context.collection.objects.link(o);finish(o,c,bone)
def center(bone,c,rows):loft(bone,c,[(0,0,z,x,y) for z,x,y in rows],28)
center('spine',blue,[(.76,.18,.114),(.79,.196,.135),(.87,.175,.136),(1,.159,.114),(1.2,.212,.142),(1.275,.221,.121),(1.316,.12,.084)])
center('spine',dark,[(.866,.18,.139),(.91,.176,.139)])
center('spine',gold,[(.905,.177,.14),(.914,.177,.14)])
center('spine',skin,[(1.26,.084,.085),(1.44,.084,.077)])
center('spine',white,[(1.29,.116,.104),(1.35,.103,.101)])
for i in range(4):puff((0,-[.123,.133,.145,.145][i],.98+i*.078),(.014,.009,.014),gold,'spine')
puff((.107,-.125,1.198),(.054,.009,.019),gold,'spine')
center('face',skin,[(1.346,.055,.091),(1.37,.112,.129),(1.432,.158,.149),(1.522,.17,.158),(1.62,.159,.143),(1.705,.127,.106),(1.74,.043,.04)])
puff((0,-.157,1.468),(.028,.028,.022),'ca7755')
puff((0,-.146,1.418),(.042,.006,.007),'854637')
puff((0,.046,1.608),(.187,.161,.168),hair)
puff((0,.092,1.525),(.156,.1,.132),hair)
for i in range(7):
 x=(i-3)*.041;puff((x,-.097+.04*abs(i-3)/3,1.672+.03*cos(i*.7)),(.056,.076,.081),'4c2b28' if i in (2,3) else hair,'face',-.7)
for side,s in [('L',1),('R',-1)]:
 puff((.163*s,0,1.49),(.033,.033,.052),skin)
 puff((.155*s,-.043,1.565),(.026,.039,.079),hair)
 puff((.071*s,-.14,1.514),(.045,.018,.042),white)
 puff((.068*s,-.157,1.514),(.025,.01,.031),'402933')
 puff((.06*s,-.168,1.529),(.008,.003,.008),white)
 puff((.07*s,-.148,1.58),(.048,.011,.011),hair,'face',.13*s)
 puff((.04*s,-.117,1.28),(.044,.018,.031),'d58b39','spine',-.31*s)
 def limb(n,c,rows):loft(n+side,c,[(s*x,y,z,r,d) for z,x,y,r,d in rows],14)
 limb('thigh',dark,[(.45,.109,0,.068,.07),(.56,.11,0,.084,.086),(.78,.093,0,.098,.119),(.84,.094,0,.088,.09)])
 limb('shin',dark,[(.103,.114,0,.064,.073),(.18,.114,0,.059,.068),(.345,.11,.015,.073,.077),(.48,.108,0,.07,.07),(.505,.107,0,.052,.054)])
 limb('shin',shoe,[(.006,.114,-.042,.078,.147),(.034,.114,-.046,.082,.148),(.077,.114,-.047,.082,.14),(.134,.114,0,.069,.076)])
 limb('upper',blue,[(.987,.266,.008,.057,.06),(1.06,.255,0,.07,.079),(1.225,.211,0,.086,.093),(1.272,.202,0,.071,.065),(1.287,.188,0,.042,.044)])
 limb('lower',blue,[(.775,.282,-.043,.051,.056),(.91,.276,-.004,.065,.068),(1.047,.258,0,.06,.061)])
 limb('lower',gold,[(.797,.281,-.038,.055,.06),(.818,.28,-.034,.056,.061)])
 puff((.282*s,-.06,.73),(.049,.059,.092),skin,'lower'+side)
 puff((.259*s,-.099,.747),(.029,.032,.052),skin,'lower'+side)
 puff((.197*s,0,1.29),(.076,.047,.012),gold,'spine')
b.ops.object.select_all(action='SELECT');b.context.view_layer.objects.active=parts[0];b.ops.object.join();o=b.context.object;o.name='Host'
b.ops.object.transform_apply(location=True,rotation=True,scale=True)
b.ops.object.armature_add(enter_editmode=True);rig=b.context.object;rig.name='Ritsa';bones=rig.data.edit_bones;bones.remove(bones[0])
def joint(n,h,t,p=None):
 a=bones.new(n);a.head=h;a.tail=t
 if p:a.parent=bones[p]
joint('spine',(0,0,.82),(0,0,1.32));joint('face',(0,0,1.32),(0,0,1.7),'spine')
for k,i in [('L',1),('R',-1)]:
 joint('upper'+k,(i*.21,0,1.23),(i*.26,0,1.02),'spine');joint('lower'+k,(i*.26,0,1.02),(i*.28,-.05,.74),'upper'+k)
 joint('thigh'+k,(i*.1,0,.82),(i*.11,0,.47),'spine');joint('shin'+k,(i*.11,0,.47),(i*.11,0,.11),'thigh'+k)
b.ops.object.mode_set(mode='OBJECT');o.parent=rig;o.modifiers.new('Skin','ARMATURE').object=rig
b.ops.export_scene.gltf(filepath=os.path.join(os.getcwd(),'host.glb'),export_format='GLB',export_animations=False)
