"""Prepare isolated AI art sheet into a 64 px/tile atlas. Pillow + numpy only offline.
Usage: python prepare-isolated-assets.py source.png output.webp
"""
from PIL import Image
import numpy as np, sys

def extract(im,box,size):
    crop=im.crop(box).convert('RGBA'); a=np.array(crop)
    al=a[:,:,3].astype(float); a[:,:,3]=np.clip((al-24)*255/(245-24),0,255).astype('uint8')
    a[a[:,:,3]==0,:3]=0
    crop=Image.fromarray(a,'RGBA'); crop=crop.crop(crop.getbbox())
    crop.thumbnail((size[0]-8,size[1]-8),Image.Resampling.LANCZOS)
    a=np.array(crop); a[:,:,3][a[:,:,3]<12]=0; a[a[:,:,3]==0,:3]=0
    crop=Image.fromarray(a,'RGBA')
    result=Image.new('RGBA',size); result.alpha_composite(crop,((size[0]-crop.width)//2,size[1]-4-crop.height)); return result

def build(source):
    im=Image.open(source).convert('RGBA'); assert im.size==(1536,1024)
    atlas=Image.new('RGBA',(640,512))
    for name,box,size,pos in [('store',(300,0,1220,460),(384,256),(0,0)),('pink',(20,465,750,1024),(256,256),(384,0)),('yellow',(800,465,1515,1024),(256,256),(0,256))]:
        asset=extract(im,box,size); atlas.alpha_composite(asset,pos)
        a=np.array(asset); ys,xs=np.where(a[:,:,3]>128); foot=xs[ys>=ys.max()-3]; print(name,'bounds',asset.getbbox(),'anchor',round(float(np.median(foot))/size[0],4),round((ys.max()+1)/size[1],4))
    return atlas
if __name__=='__main__':
    build(sys.argv[1]).save(sys.argv[2],format='WEBP',lossless=True,method=6)
