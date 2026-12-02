"""Prepare Lab H art sheet offline (Pillow and NumPy).
Usage: python scripts/prepare-terrain-h.py source.png output-directory
"""
from PIL import Image
import numpy as np
import sys
from pathlib import Path
src=Path(sys.argv[1]); out=Path(sys.argv[2]); out.mkdir(parents=True,exist_ok=True)
im=Image.open(src).convert('RGBA'); assert im.size==(1536,1024)
def wrap_axis(a,axis):
    a=np.moveaxis(a,axis,0); n=a.shape[0]-64; b=a[32:32+n].copy()
    for i in range(32):
        t=.5*(1-i/32)**2; b[i]=b[i]*(1-t)+a[i+32+n]*t
        j=n-1-i; b[j]=b[j]*(1-t)+a[j+32-n]*t
    return np.moveaxis(b,0,axis)
mat=Image.new('RGB',(1536,512))
for i in range(3):
    a=np.asarray(im.crop((i*512+3,3,(i+1)*512-3,509)).convert('RGB'),dtype=np.float32)
    a=wrap_axis(wrap_axis(a,1),0)
    tile=Image.fromarray(np.clip(a,0,255).astype('uint8')).resize((512,512),Image.Resampling.LANCZOS)
    mat.paste(tile,(i*512,0))
mat.save(out/'lopes-materials-h.webp',quality=92,method=6)
obj=Image.new('RGBA',(384,128))
for i in range(3):
    a=np.array(im.crop((i*512,555,(i+1)*512,1000))); rgb=a[:,:,:3].astype(float); alpha=a[:,:,3].astype(float)
    sat=rgb.max(2)-rgb.min(2); light=rgb.mean(2)
    alpha=np.clip((alpha-184)*255/62,0,255); alpha[(sat<34)&(light>180)]=0
    a[:,:,3]=alpha.astype('uint8'); a[a[:,:,3]==0,:3]=0
    c=Image.fromarray(a); c=c.crop(c.getbbox()); c.thumbnail((120,120),Image.Resampling.LANCZOS)
    obj.alpha_composite(c,(i*128+(128-c.width)//2,124-c.height))
obj.save(out/'lopes-verges-h.webp',lossless=True,method=6)
