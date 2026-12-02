"""Offline texture treatment of Fazenda Deriva's generated Lab 02.1B artwork.
Usage: python prepare-materials.py <concept.png> <lab021b-atlas.webp> <output directory>
Requires Pillow, NumPy, OpenCV (offline only). No new game dependency.
"""
import sys, hashlib
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw
source=Image.open(sys.argv[1]).convert('RGB')
old=Image.open(sys.argv[2]).convert('RGBA')
out=Path(sys.argv[3]);out.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(9021)
S=512

def crop(box):
    return source.crop(tuple(round(v*s) for v,s in zip(box,[source.width/744,source.height/512]*2)))

def sample(box,target,scale=1.35):
    im=crop(box); im=im.resize((round((box[2]-box[0])*scale),round((box[3]-box[1])*scale)),Image.Resampling.LANCZOS)
    lab=cv2.cvtColor(np.asarray(im),cv2.COLOR_RGB2LAB).astype(np.float32)
    # Remove large-scale directional illumination, retaining fine material relief.
    low=cv2.GaussianBlur(lab,(0,0),sigmaX=11,sigmaY=11,borderType=cv2.BORDER_REFLECT)
    high=lab-low
    return np.clip(np.array(target,np.float32)+high*np.array([1.0,.72,.72],np.float32),0,255)

def rgb_target(rgb):
    return cv2.cvtColor(np.array([[rgb]],dtype=np.uint8),cv2.COLOR_RGB2LAB)[0,0].astype(np.float32)

def material(boxes,rgb):
    samples=[sample(b,rgb_target(rgb)) for b in boxes]
    # Periodic quilting of photographed/generated texture samples, no mirrored motifs.
    # Overlap-add on a torus gives continuous seams, with modest patch-scale variation.
    patch=40; stride=32
    weight=np.ones(patch,np.float32)
    ramp=np.linspace(.02,1,patch-stride,dtype=np.float32)
    weight[:len(ramp)]=ramp;weight[-len(ramp):]=ramp[::-1]
    weights=weight[:,None]*weight[None,:]
    accum=np.zeros((S,S,3),np.float32);total=np.zeros((S,S),np.float32)
    for y in range(0,S,stride):
      for x in range(0,S,stride):
        src=samples[int(rng.integers(len(samples)))];h,w=src.shape[:2]
        iy=int(rng.integers(h-patch+1));ix=int(rng.integers(w-patch+1))
        p=src[iy:iy+patch,ix:ix+patch].copy()
        # Variation is illumination-neutral; not a new shadow or motif.
        p[:,:,0]+=rng.uniform(-2,2)
        yy=(np.arange(patch)+y)%S;xx=(np.arange(patch)+x)%S
        accum[np.ix_(yy,xx)]+=p*weights[:,:,None];total[np.ix_(yy,xx)]+=weights
    im=(accum/total[:,:,None]).round().clip(0,255).astype(np.uint8)
    return Image.fromarray(cv2.cvtColor(im,cv2.COLOR_LAB2RGB))
# Samples are from road strips away from people and obvious cast shadows; grass samples omit conspicuous blooms.
road=[(161,274,300,318),(393,273,508,317),(209,245,301,282),(397,239,489,274)]
grass=[(202,351,310,391),(258,371,369,411),(386,349,484,388),(329,435,468,478),(81,383,176,420)]
# Use the same clean mineral texture for terreiro, with a separate warmer, lighter material treatment.
atlas=Image.new('RGB',(S*3,S))
for i,(boxes,c) in enumerate([(grass,(128,139,69)),(road,(173,103,65)),(road,(178,143,101))]):atlas.paste(material(boxes,c),(i*S,0))
atlas.save(out/'lopes-materials-v2.webp','WEBP',quality=92,method=6)
# Isolate canopy and trunk from source rather than retaining the old grass wedge.
# Tree footprints are never inferred from these masks. Both parts share one canvas/anchor.
objects=Image.new('RGBA',(768,512))
trees=[
 ((0,0,155,185),
 [(0,31),(10,17),(27,8),(38,4),(51,1),(66,3),(77,8),(95,12),(110,22),(120,29),(134,35),(145,42),(151,55),(154,66),(147,79),(134,85),(124,91),(111,98),(94,98),(83,93),(71,97),(60,95),(50,90),(37,95),(25,91),(13,85),(0,79)],
 [(25,87),(34,89),(43,103),(45,110),(49,99),(53,91),(58,89),(54,105),(51,115),(58,112),(66,101),(73,93),(78,89),(81,93),(73,106),(65,114),(54,122),(48,138),(43,153),(40,166),(37,177),(32,184),(27,182),(31,174),(34,161),(36,146),(40,130),(41,120),(38,113),(31,106),(25,98)],
 (32,184)),
 ((465,0,675,138),
 [(465,14),(481,5),(499,3),(512,5),(529,2),(547,3),(565,1),(586,4),(605,2),(623,4),(637,8),(650,14),(658,22),(665,33),(672,45),(669,57),(661,66),(650,71),(637,76),(624,79),(611,77),(596,83),(584,81),(573,76),(558,80),(545,77),(529,73),(513,75),(499,66),(485,66),(472,54),(465,44)],
 [(505,66),(515,70),(523,78),(529,88),(531,82),(529,68),(532,57),(536,62),(538,76),(539,87),(546,79),(555,70),(563,58),(569,48),(573,53),(568,66),(561,75),(553,84),(546,96),(547,99),(557,91),(568,84),(578,78),(582,81),(571,90),(560,98),(550,108),(544,118),(542,132),(531,135),(529,128),(532,117),(532,103),(528,96),(522,90),(517,83),(509,76)],
 (536,134))]
for i,(box,canopy,trunk,anchor) in enumerate(trees):
    im=crop(box).convert('RGBA');w=192;h=round(w*(box[3]-box[1])/(box[2]-box[0]));top=256-h
    for row,poly in enumerate([canopy,trunk]):
        mask=Image.new('L',im.size);ImageDraw.Draw(mask).polygon([(round((x-box[0])*source.width/744),round((y-box[1])*source.height/512)) for x,y in poly],fill=255)
        part=im.copy();part.putalpha(mask);part=part.resize((w,h),Image.Resampling.LANCZOS)
        objects.paste(part,(i*192,row*256+top))
    print('tree anchor',i,round((anchor[0]-box[0])*w/(box[2]-box[0])),round(top+(anchor[1]-box[1])*h/(box[3]-box[1])))
# Existing low props, but no baked full background.
objects.paste(old.crop((384,256,512,384)),(384,0));objects.paste(old.crop((512,256,640,384)),(512,0))
objects.save(out/'lopes-objects-v2.webp','WEBP',quality=90,method=6,exact=True)
for p in sorted(out.glob('*.webp')):
    print(p.name,Image.open(p).size,p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
