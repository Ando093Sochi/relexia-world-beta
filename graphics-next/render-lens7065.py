#!/usr/bin/env python3
"""Render the silent RELEXIA lens scene from its approved art, without external services.
Localized displacement fields keep the camera/parked car anchored while the two
characters shift their weight, nod, blink, and move the camera/cleaning cloth.
The artwork is never altered on disk; the first/last video poses coincide.
"""
from pathlib import Path
import math, subprocess
import numpy as np
from scipy.ndimage import map_coordinates
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]/'play-next'
SOURCE=ROOT/'art/p70-lens7065.webp'
TARGET=ROOT/'art/live7042/lens7065.mp4'
W,H,FPS,SECONDS=864,576,20,6
im=np.asarray(Image.open(SOURCE).convert('RGB').resize((W,H),Image.Resampling.LANCZOS),dtype=np.float32)
y,x=np.mgrid[0:H,0:W].astype(np.float32)
# Coordinates are expressed in the 1152x768 approved art, independent of output resolution.
X,Y=x*1152/W,y*768/H

def gain(cx,cy,rx,ry):
    z=((X-cx)/rx)**2+((Y-cy)/ry)**2
    return np.maximum(0,1-z)**2

# Small coherent groups rather than a global zoom. Anchor the parked car and
# most background pixels; the arm/cloth movement is independent of head motion.
left_head=gain(350,146,126,133)
right_head=gain(771,157,117,127)
left_shoulders=gain(329,324,235,154)
right_shoulders=gain(738,327,211,154)
left_cam=gain(320,505,152,112)
left_point=gain(595,560,111,84)
right_cloth=gain(799,497,140,111)
right_reflect=gain(826,577,121,55)
left_reflect=gain(577,621,101,44)
# Brow/eye fields: a brief vertical compression gives a subtle blink while
# avoiding large deformations of glasses or the surrounding face.
eye_fields=[(gain(344,128,24,13),128),(gain(395,143,22,12),143),(gain(743,124,22,12),124),(gain(794,135,21,12),135)]
left_mouth=gain(348,165,44,23)
right_mouth=gain(762,172,46,24)
water=gain(1010,272,151,35)

def pulse(t,center,width):
    return math.exp(-((t-center)/width)**2)

def wave(t,n=1,shift=0):
    return math.sin(2*math.pi*n*t/SECONDS+shift)-math.sin(shift)

def render(t):
    a=wave(t,1);b=wave(t,1,1.1);c=wave(t,2);d=wave(t,2,0.6)
    # Artem nods, shifts the camera and makes a small pointing gesture.
    dx=left_head*(6*a)+left_shoulders*(1.9*b)+left_cam*(4*b)+left_point*(8*c)
    dy=left_head*(3.8*b)+left_shoulders*(1.7*a)+left_cam*(-8*a)+left_point*(-5*c)
    # Denis brings the cleaning cloth slightly across the hood and looks aside.
    dx+=right_head*(5*b)+right_shoulders*(2.5*a)+right_cloth*(13*d)+right_reflect*(8*d)+left_reflect*(4*c)
    dy+=right_head*(-3*a)+right_shoulders*(2*b)+right_cloth*(5*c)+right_reflect*(2*c)
    # Movement is localized; the eyes/mouth remain coupled to the head region.
    blink_a=pulse(t,1.15,.095)+pulse(t,4.0,.10)
    blink_b=pulse(t,2.1,.105)+pulse(t,4.85,.09)
    for i,(mask,cy) in enumerate(eye_fields):
        dy-=(blink_a if i<2 else blink_b)*(Y-cy)*.55*mask
    dy+=left_mouth*(1.6*wave(t,3))+right_mouth*(1.1*wave(t,3,1))
    dx+=water*(1.4*wave(t,3))
    # Inverse sampling, a smooth motion mesh with no cuts or whole-frame pan.
    coords=np.array([y-dy*H/768,x-dx*W/1152])
    frame=np.stack([map_coordinates(im[:,:,ch],coords,order=1,mode='nearest',prefilter=False) for ch in range(3)],axis=-1)
    return np.clip(frame,0,255).astype(np.uint8)

TARGET.parent.mkdir(parents=True,exist_ok=True)
cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','medium','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',str(TARGET)]
proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for i in range(SECONDS*FPS):proc.stdin.write(render(i/FPS).tobytes())
proc.stdin.close();assert proc.wait()==0
print(TARGET, TARGET.stat().st_size)
