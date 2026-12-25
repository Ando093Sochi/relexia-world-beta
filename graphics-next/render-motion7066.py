#!/usr/bin/env python3
"""Silent localized motion loops from existing approved artwork. No new artwork,
external renderer, speech synthesis or video service. Normalized anchor coordinates
keep the furnishings and architecture still as subjects gesture and shift posture."""
from pathlib import Path
import math, subprocess
import numpy as np
from scipy.ndimage import map_coordinates
from PIL import Image
ROOT = Path(__file__).resolve().parents[1] / 'play-next/art'
# (cx,cy,rx,ry,dx,dy,frequency,phase); localized displacement in normalized artwork.
SCENES = {
 'motion7066-mentors': ('p70-mentors7040',[(.35,.27,.15,.23,.004,.004,1,0),(.62,.42,.14,.19,.004,.004,1,1.1),(.29,.69,.20,.17,.004,.003,1,.6),(.76,.67,.12,.19,.006,.008,2,.3)]),
 'motion7066-phone': ('p70-phone',[(.42,.26,.18,.17,.004,.004,1,.1),(.39,.55,.23,.25,.003,.004,1,0),(.56,.64,.14,.17,.005,.006,2,.4)]),
 'motion7066-service': ('p70-service',[(.43,.2,.17,.15,.005,.004,1,.1),(.31,.43,.22,.23,.003,.003,1,.2),(.49,.58,.15,.14,.007,.006,2,.5),(.79,.43,.18,.15,.004,.005,1,1.4)]),
 'motion7066-date': ('p70-date',[(.29,.34,.19,.19,.004,.006,1,.2),(.71,.34,.17,.18,.004,.004,1,1.4),(.35,.63,.18,.22,.006,.003,2,1.1),(.72,.60,.16,.18,.004,.006,1,.3)]),
 'motion7066-lidia-talk': ('lid7026-talk',[(.30,.31,.16,.18,.004,.006,1,0),(.72,.33,.13,.18,.005,.004,1,1.4),(.38,.60,.15,.13,.008,.006,2,.6),(.68,.53,.10,.15,.004,.003,1,.3)]),
 'motion7066-lidia-order': ('lid7026-order',[(.30,.32,.16,.18,.004,.005,1,0),(.73,.32,.14,.18,.005,.004,1,.9),(.59,.60,.16,.14,.007,.008,2,.4),(.37,.45,.10,.15,.004,.003,1,.3)]),
 'motion7066-lidia-walk': ('lid7026-walk',[(.34,.19,.12,.12,.004,.006,1,0),(.54,.27,.12,.13,.005,.005,1,1.7),(.31,.56,.16,.32,.004,.003,1,.8),(.55,.59,.13,.29,.004,.003,1,2.4)]),
 'motion7066-marina': ('p70-marina',[(.54,.46,.39,.39,.005,.004,1,0),(.41,.70,.18,.20,.003,.004,1,.6)]),
}
# Existing scenic art: palms, foliage, reflections, no invented characters.
SCENES.update({
 'motion7066-park': ('week7018-park',[(.08,.22,.17,.23,.012,.007,1,0),(.82,.15,.23,.18,.009,.006,1,.6),(.98,.78,.14,.22,.006,.003,2,1.3)]),
 'motion7066-nightsea': ('week7018-nightsea',[(.90,.12,.19,.19,.007,.004,1,0),(.07,.31,.16,.13,.004,.003,2,1.2),(.23,.36,.15,.07,.008,.003,2,.8)]),
 'motion7066-cafe': ('week7018-cafe',[(.05,.17,.09,.18,.007,.004,1,0),(.08,.51,.11,.15,.005,.004,1,1.2),(.52,.38,.07,.12,.002,.003,2,0)]),
 'motion7066-bar': ('week7018-bar',[(.26,.24,.05,.06,.003,.003,1,0),(.52,.14,.05,.05,.003,.002,2,.8),(.74,.37,.09,.12,.003,.004,1,1.2)]),
 'motion7066-room': ('room68',[(.25,.25,.13,.20,.005,.004,1,0),(.71,.70,.11,.18,.003,.005,1,.8),(.89,.46,.12,.21,.007,.004,1,2.4)]),
})

SCENES.update({
 'motion7066-accounts': ('office706-accounts',[(.67,.42,.13,.16,.005,.006,1,0),(.49,.39,.09,.13,.004,.004,1,1.3),(.78,.68,.11,.21,.005,.004,1,.5)]),
 'motion7066-directors': ('office706-directors',[(.48,.41,.13,.16,.005,.005,1,0),(.68,.42,.11,.17,.004,.006,1,1.3),(.87,.41,.10,.18,.004,.004,1,.6)]),
 'motion7066-garden': ('p70-garden',[(.08,.22,.20,.21,.011,.007,1,0),(.82,.14,.20,.17,.009,.006,1,.6),(.88,.70,.16,.18,.006,.003,2,1.3)]),
 'motion7066-coast': ('coast',[(.12,.64,.12,.19,.006,.005,2,0),(.20,.82,.16,.14,.005,.006,2,1.1)]),
 'motion7066-ost': ('ost-overview',[(.41,.63,.11,.14,.004,.003,2,0),(.15,.16,.10,.12,.004,.004,1,1.3),(.82,.81,.10,.12,.004,.003,1,.4)]),
 'motion7066-imperial': ('game-tours/imperial-front',[(.24,.11,.18,.10,.004,.003,1,0),(.08,.81,.09,.11,.006,.003,1,.9),(.87,.82,.10,.10,.004,.003,1,1.4)]),
 'motion7066-housing': ('e702-020',[(.37,.48,.15,.13,.005,.005,1,0),(.40,.66,.16,.15,.005,.004,1,.6),(.89,.38,.09,.20,.005,.003,1,1.2)]),
 'motion7066-arrival': ('p70-arrival',[(.28,.26,.12,.11,.005,.004,1,0),(.26,.46,.13,.17,.004,.006,1,.6),(.61,.32,.13,.12,.005,.003,2,1.2)]),
 'motion7066-interview': ('p70-interview',[(.33,.36,.15,.14,.005,.005,1,0),(.85,.40,.12,.19,.005,.005,1,1.4),(.77,.59,.13,.14,.007,.006,2,.4)]),
})

FPS,SECONDS=16,4
def render(key,src,regions):
    im=Image.open(ROOT/(src+'.webp')).convert('RGB')
    w,h=im.size
    k=min(1,768/max(w,h))
    W,H=max(2,int(w*k)//2*2),max(2,int(h*k)//2*2)
    a=np.asarray(im.resize((W,H),Image.Resampling.LANCZOS),dtype=np.float32)
    y,x=np.mgrid[0:H,0:W].astype(np.float32)
    masks=[(np.maximum(0,1-((x/W-cx)/rx)**2-((y/H-cy)/ry)**2)**2,dx,dy,n,p) for cx,cy,rx,ry,dx,dy,n,p in regions]
    path=ROOT/'live7042'/f'{key}.mp4'
    proc=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',str(path)],stdin=subprocess.PIPE)
    for i in range(FPS*SECONDS):
        t=i/FPS; dx=np.zeros_like(x);dy=np.zeros_like(y)
        for mask,ax,ay,n,p in masks:
            wave=math.sin(2*math.pi*n*t/SECONDS+p)-math.sin(p)
            dx+=mask*ax*W*wave;dy+=mask*ay*H*wave
        coords=np.array([y-dy,x-dx]);frame=np.stack([map_coordinates(a[:,:,ch],coords,order=1,mode='nearest',prefilter=False) for ch in range(3)],axis=-1).clip(0,255).astype(np.uint8)
        proc.stdin.write(frame.tobytes())
    proc.stdin.close();assert proc.wait()==0;print(path.name,path.stat().st_size,flush=True)
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(lambda item:render(item[0],*item[1]),SCENES.items()))
