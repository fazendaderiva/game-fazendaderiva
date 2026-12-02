"""Prepare the isolated 4x2 verge sheet; offline only (Pillow/NumPy).
Usage: python scripts/prepare-verges.py source.png output.webp
"""
from PIL import Image
import numpy as np
import sys

im=Image.open(sys.argv[1]).convert('RGBA')
w,h=im.size
out=Image.new('RGBA',(256,128))
for j in range(2):
    for i in range(4):
        c=im.crop((round(i*w/4),round(j*h/2),round((i+1)*w/4),round((j+1)*h/2)))
        a=np.array(c)
        al=a[:,:,3].astype(float)
        a[:,:,3]=np.clip((al-38)*255/(246-38),0,255).astype('uint8')
        a[a[:,:,3]==0,:3]=0
        c=Image.fromarray(a)
        c=c.crop(c.getbbox())
        c.thumbnail((60,60),Image.Resampling.LANCZOS)
        a=np.array(c)
        a[:,:,3][a[:,:,3]<24]=0
        a[a[:,:,3]==0,:3]=0
        c=Image.fromarray(a)
        out.alpha_composite(c,(i*64+(64-c.width)//2,j*64+62-c.height))
out.save(sys.argv[2],lossless=True,method=6)
