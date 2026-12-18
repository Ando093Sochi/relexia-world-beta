"""Non-destructive final pass on the existing skinned GLB guides.
Keep all joints, morphs, face UVs and index topology. Add physical materials and
tailored lower-body folds to the exported build, never overwrite source GLBs.
Requires Pillow (pinned in requirements-graphics.txt).
"""
from pathlib import Path
from math import sin,cos,pi,sqrt,exp,atan2
from PIL import Image,ImageDraw
import struct,json,io,random,sys

W,H=1536,1024
FLAT=(395/W,234/H)

def clamp(a,lo=0,hi=1):return max(lo,min(hi,a))
def make_atlas(src):
    im=Image.open(src).convert('RGB')
    assert im.size==(W,H)
    # Reserve unused left-hand margin; real facial artwork remains in place.
    rough=Image.new('RGB',(W,H),(255,196,0))
    normal=Image.new('RGB',(W,H),(128,128,255))
    # Fabric, brushed fur, leather, and brushed metal. Color factors come
    # from the existing linear-space vertex colors, not baked new identities.
    rng=random.Random(149)
    for region in range(4):
        hmap=[]
        for y in range(128):
            row=[]
            for x in range(128):
                if region==0:
                    val=.42*sin(x*pi/2)*cos(y*pi/2)+.32*sin(x*.32+y*.11)+.16*cos(y*.58-x*.04)
                elif region==1:
                    val=.58*sin(x*.47+.7*sin(y*.075))+.20*sin(x*1.1+y*.31)
                elif region==2:
                    val=.36*sin(x*.9)*sin(y*1.1)+.14*cos(x*.3+y*.17)
                else:
                    val=.37*sin(x*1.8)+.13*cos(y*.3)
                row.append(val+.11*rng.uniform(-1,1))
            hmap.append(row)
        for y in range(128):
            for x in range(128):
                a=hmap[y][x]
                val=round(clamp(242+a*[16,19,10,9][region],0,255))
                im.putpixel((x,y+128*region),(val,val,val))
                rr=round(clamp([222,220,146,115][region]+a*10,0,255))
                rough.putpixel((x,y+128*region),(255,rr,0))
                dx=(hmap[y][(x+1)%128]-hmap[y][(x-1)%128])*[.12,.10,.08,.04][region]
                dy=(hmap[(y+1)%128][x]-hmap[(y-1)%128][x])*[.12,.10,.08,.04][region]
                l=sqrt(dx*dx+dy*dy+1)
                normal.putpixel((x,y+128*region),(round(127.5*(1-dx/l)),round(127.5*(1-dy/l)),round(127.5*(1+1/l))))
    # Subtly varied roughness for the existing painted faces, not a new
    # face projection. Smooth eyes and nose, rough fur; soft elliptical borders.
    for cx,cy,rx,ry,value in [(322,380,34,32,82),(488,380,34,32,82),(405,443,25,15,145),
                              (1078,311,31,29,85),(1207,311,31,29,85),(1149,380,60,35,142)]:
        for y in range(cy-ry,cy+ry+1):
            for x in range(cx-rx,cx+rx+1):
                q=((x-cx)/rx)**2+((y-cy)/ry)**2
                if q<1:
                    f=clamp((1-q)*3)
                    rough.putpixel((x,y),(255,round(196*(1-f)+value*f),0))
    def encode(im,fmt,**kw):
        b=io.BytesIO();im.save(b,fmt,**kw);return b.getvalue()
    return encode(im,'JPEG',quality=96,subsampling=0),encode(normal,'PNG',optimize=True),encode(rough,'PNG',optimize=True)

def finish_glb(src,atlas,normal,rough):
    raw=src.read_bytes()
    assert raw[:4]==b'glTF'
    size=struct.unpack_from('<I',raw,12)[0]
    g=json.loads(raw[20:20+size]);data=raw[28+size:]
    oldviews=g['bufferViews']
    chunks=[bytearray(data[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]) for v in oldviews]
    prim=g['meshes'][0]['primitives'][0];attrs=prim['attributes']
    names=[g['nodes'][i]['name'] for i in g['skins'][0]['joints']]
    assert len(names)==26 and len(prim['targets'])==6
    def attr(name,fmt,dim):
        a=g['accessors'][attrs[name]]
        assert a.get('byteOffset',0)==0 and a['count']*struct.calcsize('<'+fmt*dim)==len(chunks[a['bufferView']])
        return list(struct.iter_unpack('<'+fmt*dim,chunks[a['bufferView']]))
    pos=attr('POSITION','f',3);norm=attr('NORMAL','f',3);uv=attr('TEXCOORD_0','f',2)
    color=attr('COLOR_0','f',3);joint=attr('JOINTS_0','B',4);weight=attr('WEIGHTS_0','f',4)
    flat=[max(abs(u-FLAT[0]),abs(v-FLAT[1]))<1e-5 for u,v in uv]
    changed=folded=0
    cat=src.stem=='lexi'
    # Existing untextured components have no mixed-UV triangles. Classify
    # by the strongest skeletal attachment, not by painted front/back.
    for i,yes in enumerate(flat):
        if not yes:continue
        x,y,z=pos[i];nx,ny,nz=norm[i];c=color[i]
        j=names[joint[i][max(range(4),key=lambda k:weight[i][k])]]
        side=1 if x>=0 else -1
        region=0
        if j.startswith(('Wrist','Tail','Brush','Head')):region=1
        elif j.startswith('Foot'):region=2
        elif j.startswith(('Arm','Elbow')) and c[0]>.25 and c[0]>c[2]*1.8:region=3
        elif j=='Root' and c[0]>.45 and c[2]<.16:region=3
        # A continuous planar/cylindrical mapping inside each material patch.
        # Margin avoids sampling the neighbouring material or reference art.
        if j.startswith(('Leg','Knee','Foot')):
            axis=(.087 if cat else .10)*side
            a=clamp((x-axis)/.22+.5,.04,.96);b=clamp(y/.87,.04,.96)
        elif j.startswith(('Wrist','Elbow','Arm')):
            axis=(.2264 if cat else .289)*side
            a=clamp((x-axis)/.20+.5,.04,.96);b=clamp((y-.67)/.7,.04,.96)
        else:
            a=clamp(x/.78+.5,.04,.96);b=clamp(y/1.9,.04,.96)
        uv[i]=((8+112*a)/W,(128*region+8+112*(1-b))/H)
        # Sculpt very small folds into the trouser/skirt profile. Do not
        # touch face vertices, joints or facial deformation accessors.
        if j.startswith(('Leg','Knee')) and .12<y<.76:
            axis=(.087 if cat else .10)*side
            strength=exp(-((y-.43)/.105)**2)*.0034+exp(-((y-.22)/.10)**2)*.0019
            a0=atan2(z,x-axis)
            displacement=strength*sin(y*92+2.6*cos(a0)+side*.37)
            pos[i]=(x+nx*displacement,y+ny*displacement,z+nz*displacement)
            # Derivative of the fold in the longitudinal direction.
            gy=strength*92*cos(y*92+2.6*cos(a0)+side*.37)
            n=(nx,ny-gy,nz);l=sqrt(sum(k*k for k in n)) or 1
            norm[i]=tuple(k/l for k in n)
            folded+=1
        elif j=='Root' and cat and .59<=y<=.79:
            displacement=.0014*sin(atan2(z,x)*12)*clamp((.81-y)/.22)
            pos[i]=(x+nx*displacement,y,z+nz*displacement)
            folded+=1
        # Baked micro-contact contrast for finger separations and shoe sole.
        if j.startswith('Wrist'):
            shade=.82+.18*clamp((ny+1)/2)+.035*sin(z*110)
            color[i]=tuple(clamp(v*shade) for v in c)
        elif j.startswith('Foot'):
            shade=.76+.24*clamp(y/.09)
            color[i]=tuple(clamp(v*shade) for v in c)
        changed+=1
    assert changed>2200 and folded>140,(changed,folded)
    def write(name,fmt,rows):
        a=g['accessors'][attrs[name]]
        chunks[a['bufferView']]=bytearray().join(struct.pack('<'+fmt*len(r),*r) for r in rows)
        if 'min' in a:a['min']=list(map(min,zip(*rows)))
        if 'max' in a:a['max']=list(map(max,zip(*rows)))
    for k,rows in [('POSITION',pos),('NORMAL',norm),('TEXCOORD_0',uv),('COLOR_0',color)]:write(k,'f',rows)
    chunks[g['images'][0]['bufferView']]=bytearray(atlas)
    def image(bytes_,name):
        idx=len(chunks);chunks.append(bytearray(bytes_));oldviews.append({'buffer':0})
        g['images'].append({'bufferView':idx,'mimeType':'image/png','name':name})
        g['textures'].append({'sampler':0,'source':len(g['images'])-1})
        return len(g['textures'])-1
    mat=g['materials'][0];pbr=mat['pbrMetallicRoughness']
    mat['normalTexture']={'index':image(normal,'Relexia_WovenNormal'),'scale':.48}
    pbr['metallicRoughnessTexture']={'index':image(rough,'Relexia_SurfaceRoughness')}
    pbr['roughnessFactor']=1.0
    mat['extras']={'surfaceRevision':'guide-tailoring-1','remappedVertices':changed,'sculptedVertices':folded}
    buf=bytearray()
    for v,ch in zip(oldviews,chunks):
        v['byteOffset']=len(buf);v['byteLength']=len(ch);buf.extend(ch);buf.extend(b'\0'*(-len(buf)%4))
    g['buffers'][0]['byteLength']=len(buf)
    meta=json.dumps(g,separators=(',',':')).encode();meta+=b' '*(-len(meta)%4)
    src.write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(meta)+len(buf),len(meta),0x4e4f534a)+meta+struct.pack('<II',len(buf),0x004e4942)+buf)
    print(src.name,changed,'new UVs;',folded,'sculpted vertices; 26 joints, 6 expressions preserved')

def refine_guides(out):
    out=Path(out)
    atlas,normal,rough=make_atlas(out/'tailors.jpg')
    for name in ('lexi.glb','relex.glb'):finish_glb(out/name,atlas,normal,rough)
    (out/'tailors.jpg').write_bytes(atlas)

if __name__=='__main__':refine_guides(Path(sys.argv[1]))
