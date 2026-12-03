import {lopesRoads} from "./lopes-content.js?v=0.8.3";
import {MATERIAL_SAMPLES} from "./landscape-field.js?v=0.8.3";
import {ART_CONTRACT,clamp,smooth} from "./art-contract.js?v=0.8.3";
const segments=lopesRoads.filter(r=>["north-south","west-east"].includes(r.id)).flatMap(r=>r.nodes.slice(1).map(([x,y],i)=>{
 const [a,b]=r.nodes[i];return {x:a+.5,y:b+.5,dx:x-a,dy:y-b,len:(x-a)**2+(y-b)**2};
})).filter(s=>s.len>0);
export function roadDistance(x,y){let d=Infinity;for(const s of segments){const t=clamp(((x-s.x)*s.dx+(y-s.y)*s.dy)/s.len);d=Math.min(d,Math.hypot(x-s.x-t*s.dx,y-s.y-t*s.dy));}return d;}
// Artistic shoulders only: never add road where original path mask is zero.
export function calibratedWeights(x,y,store,entry,path,yard,options){
 const cx=store.x+store.w*.5,cy=store.y+store.h*.5;
 const local=1-smooth((Math.hypot((x-cx)/11,(y-cy)/9)-.65)/.35);
 const access=1-smooth((Math.hypot((x-entry.x-.5)/1.1,(y-entry.y-.5)/1.7)-.4)/.6);
 if(path<=0||local<=0)return {path,yard};
 const d=roadDistance(x,y),half=options.roadWidth/2+.09*Math.sin(x*1.7+y*1.3)+.05*Math.sin(x*4.2-y*3.4);
 const narrow=(1-smooth((d-half+ART_CONTRACT.roadEdge/2)/ART_CONTRACT.roadEdge));
 // Limit to the main axes' shoulders; no effect on separate narrow access routes.
 const apply=local*(1-access)*(1-smooth((d-1.65)/.55));
 const p=path*(1-apply*(1-narrow));
 return {path:p,yard:clamp(yard,0,1-p)};
}
export function calibrateMasks(source,chunk,store,entry,options,skipSample=null){
 const path=source.path.slice(),yard=source.yard.slice(),shade=source.shade.slice(),s=MATERIAL_SAMPLES;
 for(let j=0;j<source.h;j++)for(let i=0;i<source.w;i++){
  const x=chunk.x+(i-.5)/s,y=chunk.y+(j-.5)/s,k=(j*source.w+i)*4;
  if(skipSample?.(chunk,x,y))continue;
  const p=source.path[k+3]/255,a=source.yard[k+3]/255*(1-p),v=calibratedWeights(x,y,store,entry,p,a,options);
  path[k+3]=Math.round(v.path*255);yard[k+3]=Math.round(clamp(v.yard/Math.max(.000001,1-v.path))*255);
  if(options.tone){
   const g=(1-v.path-v.yard),wave=(Math.sin(x*.37+y*.21)+Math.sin(x*.13-y*.49))*.5;
   const old=(shade[k]===47?-1:1)*shade[k+3]/255,delta=g*wave*.075;
   const value=clamp(old+delta,-.35,.35);shade[k]=value<0?47:230;shade[k+1]=value<0?52:204;shade[k+2]=value<0?27:135;shade[k+3]=Math.round(Math.abs(value)*255);
  }
 }
 return {...source,path,yard,shade};
}
