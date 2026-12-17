"""blender -b -t 4 --python graphics-next/meshy/head.py -- Relex-Meshy6Lite.glb"""
import bpy as b,bmesh,sys,math
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(Path(sys.argv[-1]).resolve()))
o=b.context.selected_objects[0];b.context.view_layer.objects.active=o
m=o.data;bm=bmesh.new();bm.from_mesh(m)
bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),plane_co=(0,0,-.112),plane_no=(0,0,1),clear_inner=True)
bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0)
for v in bm.verts:
 x,y,z=v.co
 t=max(0,min(1,(z+.112)/.173));t=t*t*(3-2*t)
 v.co=(x*.515*(.76+.24*t),(y-.20)*.50*(.94+.06*t)-.028,z*.505-.056)
bm.to_mesh(m);bm.free()
mod=o.modifiers.new('Portrait','DECIMATE');mod.ratio=min(1,18200/len(m.polygons));b.ops.object.modifier_apply(modifier=mod.name)
o.name='RelexMeshyHead';m.materials.clear()
mat=b.data.materials.new('Neutral clay');mat.diffuse_color=(1,1,1,1);mat.roughness=.84;m.materials.append(mat)
tree=BVHTree.FromPolygons([v.co for v in m.vertices],[tuple(f.vertices) for f in m.polygons])
col=m.color_attributes.new(name='Clay',type='FLOAT_COLOR',domain='POINT')
rays=[Vector((math.cos(j*2.4)*math.sqrt(1-h*h),math.sin(j*2.4)*math.sqrt(1-h*h),h)) for j in range(42) for h in [(j+.5)/21-1]]
for f in m.polygons:f.use_smooth=True
for v in m.vertices:
 n=v.normal;ao=0
 for ray in rays:
  if ray.dot(n)<.05:continue
  d=tree.ray_cast(v.co+n*.0006,ray,.116)[3]
  if d!=None:ao+=1-d/.116
 a=.61*max(.12,1-.056*ao)**1.85
 col.data[v.index].color=(a,a*.95,a*.89,1)
m.update()
b.ops.export_scene.gltf(filepath=str(Path(__file__).with_name('mesh-head.glb')),export_format='GLB',export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_animations=False,export_copyright='Relex-Meshy6Lite / Meshy AI, CC BY 4.0, adapted for RELEXIA WORLD')
print('faces',len(m.polygons))
