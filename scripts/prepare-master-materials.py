"""Rebuild the 02.2A material atlas and concept reference (offline; Pillow and NumPy).
Usage: python scripts/prepare-master-materials.py original-1512x1040.png output-directory
Original: encruzilhada_da_venda_do_seu_zé.png, generated in the authoring conversation.
"""
from PIL import Image
import numpy as np
from pathlib import Path
import sys
source=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
im=Image.open(source).convert('RGB');assert im.size==(1512,1040)
boxes=[[(109,393,190,438),(286,409,359,444),(400,467,488,509),(21,409,90,445),(215,475,290,510),(470,397,534,444)],[(46,306,159,351),(213,311,315,359),(408,310,516,350),(625,51,678,143),(622,392,660,486)],[(237,224,306,270),(410,225,474,271),(276,245,321,278),(399,248,452,278)]]
def texture(rects,seed):
    rng=np.random.default_rng(seed);n=512;step=32;patch=48;overlap=16
    patches=[]
    for rect in rects:
        p=im.crop(tuple(2*v for v in rect));p=p.resize((round(p.width*.8),round(p.height*.8)),Image.Resampling.LANCZOS);a=np.asarray(p,dtype=np.float32)
        if min(a.shape[:2])>=patch:patches.append(a)
    mean=np.median(np.concatenate([a.reshape(-1,3) for a in patches]),axis=0)
    acc=np.zeros((n,n,3),np.float32);weight=np.zeros((n,n),np.float32)
    w=np.ones(patch,np.float32);r=np.sin(np.linspace(0,np.pi/2,overlap,endpoint=False))**2;w[:overlap]=r;w[-overlap:]=r[::-1];win=w[:,None]*w[None,:]
    for y in range(0,n,step):
        for x in range(0,n,step):
            a=patches[rng.integers(len(patches))];j=rng.integers(a.shape[0]-patch+1);i=rng.integers(a.shape[1]-patch+1);p=a[j:j+patch,i:i+patch].copy();p+=.70*(mean-p.mean(axis=(0,1)))
            yy=(np.arange(patch)+y-overlap//2)%n;xx=(np.arange(patch)+x-overlap//2)%n
            acc[np.ix_(yy,xx)]+=p*win[:,:,None];weight[np.ix_(yy,xx)]+=win
    return Image.fromarray(np.clip(acc/weight[:,:,None],0,255).astype('uint8'))
atlas=Image.new('RGB',(1536,512))
for i,b in enumerate(boxes):atlas.paste(texture(b,223+i*17),(512*i,0))
atlas.save(out/'lopes-materials-master.webp',quality=91,method=6)
im.resize((1024,704),Image.Resampling.LANCZOS).save(out/'venda-scene-master.webp',quality=90,method=6)
