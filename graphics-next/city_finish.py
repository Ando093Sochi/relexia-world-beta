"""Art-direction pass on generic skyline meshes only; no real hotel geometry is modified."""
from pathlib import Path
import math,struct,json
PALETTES=[(1.25,1.08,.84),(1.19,.96,.80),(1.08,1.10,1.05),(1.20,1.07,.91),
          (1.13,.91,.77),(1.04,1.11,1.13),(1.23,1.07,.87),(1.16,1.07,.96)]
def grade(c,p,n,idx,h):
    r,g,b=c;x,y,z=p;nx,ny,nz=n
    lum=.2126*r+.7152*g+.0722*b
    # Deep blue glazing retains its original shade variation; brighten only
    # the blue-green reflection, not the structural window recess.
    if b>r*1.22 and lum<.30:
        fade=.92+.10*max(0,min(1,y/h))
        return tuple(max(0,min(1,k)) for k in (r*.77*fade,g*1.12*fade,b*1.20*fade))
    # Preserve pre-baked architectural shading, then add material/height
    # variation. Distinct plaster tones and a darker stone plinth.
    pal=PALETTES[idx%len(PALETTES)]
    t=max(0,min(1,y/.16))
    plinth=.73+.27*t*t*(3-2*t)
    weather=.98+.025*math.sin(37*x+19*z)+.018*math.cos(28*y+15*z)
    # Light-colored vertical surfaces have a subtle warm plaster finish;
    # horizontal sills keep their existing contrast.
    mix=max(0,min(1,(lum-.08)/.22))*(1-.45*abs(ny))
    return tuple(max(0,min(1,k*(1+mix*(s-1))*plinth*weather*.94)) for k,s in zip(c,pal))
def refine_skyline(out):
    f=Path(out)/'skyline.glb';raw=f.read_bytes();n=struct.unpack_from('<I',raw,12)[0]
    meta=json.loads(raw[20:20+n]);data=bytearray(raw[28+n:]);changed=0
    def rows(aid):
        a=meta['accessors'][aid];v=meta['bufferViews'][a['bufferView']]
        assert a['componentType']==5126 and a['type']=='VEC3' and v.get('byteStride',12)==12
        pos=v.get('byteOffset',0)+a.get('byteOffset',0)
        return a,pos,list(struct.iter_unpack('<fff',data[pos:pos+12*a['count']]))
    for idx,mesh in enumerate(meta['meshes']):
        if not mesh.get('name','').startswith('building_'):continue
        for prim in mesh['primitives']:
            a=prim['attributes'];p,_,pos=rows(a['POSITION']);_,_,norm=rows(a['NORMAL']);_,offset,col=rows(a['COLOR_0'])
            h=max(k[1] for k in pos)
            for i,(c,v,no) in enumerate(zip(col,pos,norm)):
                c2=grade(c,v,no,idx,h)
                struct.pack_into('<fff',data,offset+i*12,*c2)
                changed+=sum(abs(k-l) for k,l in zip(c,c2))>.001
    assert changed>20000,changed
    # JSON stays byte-identical: all positions, indices, normals and metadata unchanged.
    f.write_bytes(raw[:28+n]+data)
    print('Skyline:',changed,'graded facade vertices; original geometry preserved')
if __name__=='__main__':
    import sys
    refine_skyline(sys.argv[1])
