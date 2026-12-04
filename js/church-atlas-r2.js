// B.1-R2: native-resolution, deterministic repair of the existing pictorial atlas.
// No external images, no per-frame processing, no change to logical geometry.
export const CHURCH_ATLAS_SIZE=Object.freeze({width:768,height:704});
export const WALL_PATCHES=Object.freeze({
 wall:Object.freeze([512,256,128,48]),
 side:Object.freeze([512,320,18,64])
});
const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
const noise=(x,y,seed)=>((Math.imul(x+17,73856093)^Math.imul(y+31,19349663)^Math.imul(seed+7,83492791))>>>0)%17-8;
function mortar(x,y,vertical){
 // Subtle mineral grain; intact whitewashed masonry rather than mottled ruin.
 const n=noise(x,y,vertical?2:1)*.55+noise(x>>2,y>>2,3)*.28;
 let color;
 if(vertical){
  if(x===0)color=[181,163,139];
  else if(x<=2)color=[249,239,221];
  else if(x>=15)color=[194,176,150];
  else color=[235,224,206];
 }else{
  if(y===0)color=[184,166,141];
  else if(y<=2)color=[250,242,227];
  else if(y<11)color=[239,229,211];
  else if(y===11)color=[196,178,151];
  else if(y===12)color=[222,206,184];
  else if(y<42)color=[239,229,212];
  else if(y<46)color=[219,202,177];
  else color=[187,168,140];
 }
 return color.map(v=>clamp(v+n));
}
export function repairChurchAtlas(data,width,height){
 if(width!==CHURCH_ATLAS_SIZE.width||height!==CHURCH_ATLAS_SIZE.height||data.length!==width*height*4)throw RangeError("Dimensão inválida do atlas B.1");
 // Refine just the outside roof/beiral silhouette. Preserve the central tower,
 // the cross, the facade interior and all the other sprites. Read the original
 // alpha before editing so the treatment cannot grow inward with scan order.
 const roofWidth=512,roofHeight=576,alpha=new Uint8Array(roofWidth*roofHeight);
 for(let y=0;y<roofHeight;y++)for(let x=0;x<roofWidth;x++)alpha[y*roofWidth+x]=data[(y*width+x)*4+3];
 const a=(x,y)=>x<0||y<0||x>=roofWidth||y>=roofHeight?0:alpha[y*roofWidth+x];
 const around=[[1,0],[-1,0],[0,1],[0,-1]];
 for(let y=64;y<416;y++)for(let x=0;x<roofWidth;x++){
  if(x>=192&&x<320)continue;
  const k=(y*width+x)*4,old=a(x,y);
  if(!old||around.every(([dx,dy])=>a(x+dx,y+dy)>=128))continue;
  // Reject a thin matte fringe; soften the remaining edge using an inward
  // opaque neighbour instead of retaining colour from the old background.
  let best=null,bestScore=-Infinity;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   if((!dx&&!dy)||a(x+dx,y+dy)<240)continue;
   const neighbours=around.filter(([u,v])=>a(x+dx+u,y+dy+v)>=240).length;
   if(neighbours<3)continue;
   const score=neighbours*10-dx*dx-dy*dy;
   if(score>bestScore){bestScore=score;best=[x+dx,y+dy];}
  }
  if(old<128||!best){data[k]=data[k+1]=data[k+2]=data[k+3]=0;continue;}
  const j=(best[1]*width+best[0])*4;
  data[k]=data[j];data[k+1]=data[j+1];data[k+2]=data[j+2];data[k+3]=Math.min(old,160);
 }
 // New native pixel material in the same slots: all wall modules are clean,
 // opaque and have uninterrupted caps. No copied vegetation or photo fringe.
 for(const [id,[ox,oy,w,h]] of Object.entries(WALL_PATCHES)){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=((oy+y)*width+ox+x)*4;
   const rgb=mortar(x,y,id==="side");
   data[k]=rgb[0];data[k+1]=rgb[1];data[k+2]=rgb[2];data[k+3]=255;
  }
 }
 return data;
}
// Replace the decoded Image with one prepared canvas of identical dimensions.
// The asset manager owns it and derives all density variants from it.
export function prepareChurchAtlas(image,makeCanvas){
 const {width,height}=CHURCH_ATLAS_SIZE,c=makeCanvas();c.width=width;c.height=height;
 const ctx=c.getContext("2d");ctx.drawImage(image,0,0);
 const pixels=ctx.getImageData(0,0,width,height);
 repairChurchAtlas(pixels.data,width,height);ctx.putImageData(pixels,0,0);
 return c;
}
