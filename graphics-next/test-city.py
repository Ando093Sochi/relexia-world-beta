"""Check the real source and generated GLBs, not just a synthetic palette."""
from pathlib import Path
import json,struct,sys,math
root=Path(__file__).resolve().parent
def read(p):
 b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0]
 return json.loads(b[20:20+n]),b[28+n:]
a,x=read(root/'assets'/'skyline.glb');b,y=read(Path(sys.argv[1])/'skyline.glb')
assert a==b,'Geometry topology and metadata must stay identical'
mask=bytearray(len(x));changed=0;count=0
for m in a['meshes']:
 if not m.get('name','').startswith('building_'):continue
 count+=1
 for p in m['primitives']:
  c=a['accessors'][p['attributes']['COLOR_0']];v=a['bufferViews'][c['bufferView']]
  start=v.get('byteOffset',0)+c.get('byteOffset',0);end=start+c['count']*12
  mask[start:end]=b'\1'*(end-start)
  old=list(struct.iter_unpack('<fff',x[start:end]));new=list(struct.iter_unpack('<fff',y[start:end]))
  assert all(math.isfinite(q) and 0<=q<=1 for c in new for q in c)
  delta=sum(sum(abs(k-l) for k,l in zip(o,n))>.001 for o,n in zip(old,new))
  assert delta>c['count']*.6,m['name'];changed+=delta
assert all(u==v or mask[i] for i,(u,v) in enumerate(zip(x,y))),'Only vertex colors may change'
assert count>=12 and changed>20000
print('PASS:',count,'generic city models;',changed,'graded vertices; geometry unchanged')
