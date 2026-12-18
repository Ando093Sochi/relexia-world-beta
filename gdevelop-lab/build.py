#!/usr/bin/env python3
"""Independent native GDevelop test; no original game code modified."""
import json, pathlib, shutil, struct, uuid, zlib, random, sys
from copy import deepcopy
P=pathlib.Path
source=P(sys.argv[1]);out=P(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
shutil.copytree(source/'assets',out/'assets',dirs_exist_ok=True)
p=json.loads((source/'starting-first-person-haunted-house.json').read_text())
p['properties'].update(name='RELEXIA — GDevelop lobby test',description='Isolated rendering and controls test, not the complete hotel game',packageName='org.relexia.gdeveloplab',projectUuid=str(uuid.uuid4()),templateSlug='')
l=p['layouts'][0];l['title']='RELEXIA | Lobby test'
obj={o['name']:o for o in l['objects']}
inst={i['name']:i for i in l['instances']}
uid=lambda:str(uuid.uuid4())
# Retain the proven starter's controls and player behavior, remove the horror logic.
l['events']=[e for e in l['events'] if e.get('name') not in ('Flickering light','Jumpscare')]
l['events'][0]['actions']=[a for a in l['events'][0]['actions'] if a['type']['value']!='EnableLayerEffect']
layer=l['layers'][0]
layer['effects']=[e for e in layer['effects'] if e['effectType']=='Scene3D::HemisphereLight']
layer['effects'][0]['doubleParameters']['intensity']=0.95
layer['effects'][0]['stringParameters']['groundColor']='170;154;133'
l['instances']=[deepcopy(inst[n]) for n in ('MovementJoystick','JumpButton','Player','ControlsToggle')]
l['instances'][2].update(x=615,y=860,angle=270)
# Separate material images (small, stylized neutral finishes, not photographic claims).
def tex(name,base,wood=False):
    rng=random.Random(44);w=h=128;data=bytearray()
    for y in range(h):
        data.append(0)
        for x in range(w):
            shade=rng.randrange(-3,4)+(int((x%24)/8)-1 if wood else 0)
            if wood and (y%32==0 or (x+(y//32)*17)%57==0): shade-=17
            data.extend(max(0,min(255,c+shade)) for c in base)
    def chunk(t,d):return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    f='assets/'+name+'.png';(out/f).write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>2I5B',w,h,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(data))+chunk(b'IEND',b''))
    res=deepcopy(next(r for r in p['resources']['resources'] if r['kind']=='image'));res.update(file=f,name=f,userAdded=True);p['resources']['resources'].append(res);return f
wall=tex('rw_wall',(218,209,193));floor=tex('rw_floor',(129,100,78),True);ceil=tex('rw_ceiling',(239,235,224));wood=tex('rw_desk',(111,77,53),True)
for n,f in [('Wall',wall),('Floor',floor),('Ceiling',ceil),('Furniture',wood)]:
    o=obj[n]
    for k in o['content']:
        if k.endswith('FaceResourceName'):o['content'][k]=f
# Create actual GDevelop instances using schema of its own starter.
def box(n,x,y,z,w,h,d):
    v=deepcopy(inst[n]);v.update(persistentUuid=uid(),name=n,x=x,y=y,z=z,width=w,height=h,depth=d,customSize=True,locked=False,keepRatio=False,angle=0)
    l['instances'].append(v);return v
box('Floor',320,-160,-32,640,1152,32)
box('Ceiling',320,-160,256,640,1152,24)
for x,y,w,h in [(320,-160,24,1152),(936,-160,24,1152),(344,-160,592,24),(344,968,592,24)]:
    box('Wall',x,y,0,w,h,256)
# Small side wall separates sitting nook; open circulation lane in the center.
box('Wall',344,300,0,170,24,256)
# Physical obstacles at the seats, matching visible model footprint approximately.
# Use native static Physics3D; no hidden trigger from old template.
modelTemplate=obj['MonsterPopup'];resourceTemplate=next(r for r in p['resources']['resources'] if r['kind']=='model3D')
def glb_single(src,name,dest):
    b=src.read_bytes();size,kind=struct.unpack_from('<II',b,12);assert kind==0x4e4f534a
    j=json.loads(b[20:20+size]);idx=next(i for i,n in enumerate(j['nodes']) if n.get('name')==name and 'mesh' in n)
    j['scenes']=[{'nodes':[idx]}];j['scene']=0;j['nodes'][idx].pop('translation',None)
    raw=json.dumps(j,separators=(',',':')).encode();raw+=b' '*(-len(raw)%4)
    remaining=b[20+size:];dest.write_bytes(struct.pack('<III',0x46546c67,2,20+len(raw)+len(remaining))+struct.pack('<II',len(raw),kind)+raw+remaining)
def model(n,src,x,y,w,h,d,angle=0,node=None,solid=False):
    f='assets/'+n+'.glb';dst=out/f
    if node:glb_single(P(src),node,dst)
    else:shutil.copyfile(src,dst)
    r=deepcopy(resourceTemplate);r.update(name=f,file=f,userAdded=True);p['resources']['resources'].append(r)
    o=deepcopy(modelTemplate);o.update(name=n,persistentUuid=uid(),behaviors=deepcopy(obj['Wall']['behaviors']) if solid else [])
    o['content'].update(modelResourceName=f,keepAspectRatio=False,width=w,height=h,depth=d,rotationX=0,rotationY=0,rotationZ=0,animations=[])
    l['objects'].append(o);l['objectsFolderStructure']['children'].append({'objectName':n})
    v=deepcopy(inst['MonsterPopup']);v.update(name=n,persistentUuid=uid(),x=x,y=y,z=0,width=w,height=h,depth=d,angle=angle,rotationY=0,customSize=True,keepRatio=False,hidden=False)
    l['instances'].append(v)
a=P('graphics-next/assets')
model('Sofa',a/'lounge.glb',365,80,155,72,78,90,'sofa_02',True)
model('CoffeeTable',a/'lounge.glb',540,115,72,72,42,0,'coffee_table_round_01',True)
model('Armchair',a/'lounge.glb',365,200,75,74,85,90,'modern_arm_chair_01',True)
model('ReceptionDesk',a/'hotelkit.glb',765,55,132,75,85,180,'desk',True)
model('Plant',a/'hotelkit.glb',870,205,44,44,110,0,'potted_plant',True)
model('Lexi',a/'lexi.glb',785,-70,70,65,136,180)
model('Relex',a/'relex.glb',710,-70,70,65,148,180)
for x,y in [(640,680),(640,150),(640,-60)]:
    v=deepcopy(inst['CeilingLight']);v.update(persistentUuid=uid(),x=x,y=y,z=250);l['instances'].append(v)
obj['CeilingLight']['content'].update(Intensity=3,ConeAngle=92,ConeLength=700)
# Validate only structure here, not gameplay.
assert len([i for i in l['instances'] if i['name']=='Player'])==1
assert all(i['name'] in {o['name'] for o in l['objects']} for i in l['instances'])
assert not any(e.get('name') in ('Flickering light','Jumpscare') for e in l['events'])
for r in p['resources']['resources']:
    assert (out/r['file']).is_file(),r['file']
assert len({i['persistentUuid'] for i in l['instances']})==len(l['instances'])
for n in ('Sofa','CoffeeTable','Armchair','ReceptionDesk','Plant','Lexi','Relex'):
    assert (out/'assets'/f'{n}.glb').read_bytes()[:4]==b'glTF'
(out/'project.json').write_text(json.dumps(p,ensure_ascii=False))
(out/'README.txt').write_text('RELEXIA GDevelop lab. Independent technical test, not real Ritsa layout or finished game. Base: official GDevelop MIT example starting-first-person-haunted-house; removed horror events. Existing RELEXIA GLB models reused. Open project.json in GDevelop. Keyboard/mouse or template mobile controls. No production changes.\n')
print('PASS native project structure:',len(l['instances']),'instances, 7 existing GLB models, native controls retained')
