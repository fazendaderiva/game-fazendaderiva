import {edgeHash} from "./art-pictorial-v2.js?v=0.8.3";
import {lopesRoads} from "./lopes-content.js?v=0.8.3";
// Visual field in world coordinates, independent of collision tiles.
export const MATERIAL_SAMPLES=8;
const types=Object.freeze({grass:0,pasture:0,path:1,plaza:2,building:2});
export const supportsLandscape=t=>Object.hasOwn(types,t);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const mix=(a,b,t)=>a+(b-a)*t;
const mod=(v,n)=>((v%n)+n)%n;
function noise(x,y,k){
 const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b);
 const h=(i,j)=>(edgeHash(i,j,k)&65535)/65535;
 return mix(mix(h(a,b),h(a+1,b),u),mix(h(a,b+1),h(a+1,b+1),u),v);
}
const majorRoads=lopesRoads.filter(r=>(r.width??3)>=3).flatMap(r=>r.nodes.slice(1).map(([x,y],i)=>{
 const [a,b]=r.nodes[i],dx=x-a,dy=y-b;return {id:r.id,x:a+.5,y:b+.5,dx,dy,len2:dx*dx+dy*dy};
})).filter(r=>r.len2>0);
function nearbyRoads(chunk){
 return majorRoads.filter(r=>Math.min(r.x,r.x+r.dx)<chunk.x+chunk.w+3&&Math.max(r.x,r.x+r.dx)>chunk.x-3&&Math.min(r.y,r.y+r.dy)<chunk.y+chunk.h+3&&Math.max(r.y,r.y+r.dy)>chunk.y-3);
}
function ruts(roads,x,y,path){
 if(path<.72||!roads.length)return 0;
 let best=Infinity,other=Infinity,id=null;
 for(const r of roads){
  const t=clamp(((x-r.x)*r.dx+(y-r.y)*r.dy)/r.len2),d=(x-r.x-t*r.dx)**2+(y-r.y-t*r.dy)**2;
  if(d<best){if(id!==r.id)other=best;best=d;id=r.id;}
  else if(id!==r.id)other=Math.min(other,d);
 }
 const d=Math.sqrt(best),junction=smooth((Math.sqrt(other)-.9)/1.1);
 return .12*path*junction*(1-smooth(Math.abs(d-.57)/.19))*(.5+.5*noise(x*.9,y*.9,21));
}
export function createLandscapeField(terrain,chunk,store,entry){
 const padding=3,w=chunk.w+padding*2,h=chunk.h+padding*2,ox=chunk.x-padding,oy=chunk.y-padding,grid=new Int8Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const t=terrain(ox+i,oy+j);grid[j*w+i]=supportsLandscape(t)?types[t]:-1;}
 const get=(x,y)=>x<ox||y<oy||x>=ox+w||y>=oy+h?-1:grid[(y-oy)*w+x-ox];
 const roads=nearbyRoads(chunk);
 function sample(x,y){
  const a=x-.5+(noise(x*.43,y*.43,13)-.5)*.64,b=y-.5+(noise(x*.43,y*.43,17)-.5)*.64;
  const i=Math.floor(a),j=Math.floor(b),u=smooth(a-i),v=smooth(b-j),weights=[0,0,0],local=get(Math.floor(x),Math.floor(y));
  for(const [tx,ty,weight] of [[i,j,(1-u)*(1-v)],[i+1,j,u*(1-v)],[i,j+1,(1-u)*v],[i+1,j+1,u*v]]){
   const type=get(tx,ty);weights[type<0?(local<0?0:local):type]+=weight;
  }
  let grass=weights[0],path=weights[1],yard=weights[2];
  const cx=store.x+store.w*.48,cy=store.y+store.h*.54;
  const d=Math.hypot((x-cx)/4.1,(y-cy)/3.3),irregular=noise(x*.7,y*.7,29);
  const atBuilding=x>=store.x&&x<store.x+store.w&&y>=store.y&&y<store.y+store.h;
  if(!atBuilding&&Math.abs(x-cx)<5.5&&Math.abs(y-cy)<5){
   const edge=smooth((d+.18*(irregular-.5)-.77)/.42),amount=yard*edge*.87;
   yard-=amount;grass+=amount;
  }
  const access=smooth(1-Math.abs(x-(entry.x+.5))/1.12)*smooth((entry.y+1.15-y)/1.1)*smooth((y-(entry.y-.7))/.7);
  const worn=path*access*.84;path-=worn;yard+=worn;
  const patch=smooth((noise(x*.48,y*.48,33)-.69)/.22)*smooth((noise(x*1.7,y*1.7,37)-.30)/.5);
  const bare=grass*patch*.53;grass-=bare;yard+=bare;
  const shade=(noise(x*.29,y*.29,42)-.5)*.19+(noise(x*1.6,y*1.6,47)-.5)*.045-ruts(roads,x,y,path);
  return {grass,path,yard,shade};
 }
 return {sample,covers:(x,y)=>get(x,y)>=0};
}
export function landscapeMasks(terrain,chunk,store,entry,samples=MATERIAL_SAMPLES){
 const field=createLandscapeField(terrain,chunk,store,entry),w=chunk.w*samples+2,h=chunk.h*samples+2;
 const yard=new Uint8ClampedArray(w*h*4),path=new Uint8ClampedArray(w*h*4),shade=new Uint8ClampedArray(w*h*4);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=chunk.x+(i-.5)/samples,y=chunk.y+(j-.5)/samples,p=field.sample(x,y),k=(j*w+i)*4;
  yard[k+3]=Math.round(255*clamp(p.yard/Math.max(.00001,1-p.path)));path[k+3]=Math.round(255*p.path);
  const c=p.shade<0?[47,52,27]:[230,204,135];shade[k]=c[0];shade[k+1]=c[1];shade[k+2]=c[2];shade[k+3]=Math.round(255*clamp(Math.abs(p.shade)));
 }
 return {w,h,yard,path,shade,covers:field.covers};
}
export function textureBlocks(chunk,material,density){
 const list=[];
 for(let y=0;y<chunk.h;){const sy=mod(chunk.y+y,8),h=Math.min(8-sy,chunk.h-y);
  for(let x=0;x<chunk.w;){const sx=mod(chunk.x+x,8),w=Math.min(8-sx,chunk.w-x);
   list.push([(material*8+sx)*density,sy*density,w*density,h*density,x,y,w,h]);x+=w;
  }y+=h;
 }return list;
}
// Curated plant group centers around the venda; only on grass/pasture.
const beds=Object.freeze([[-1.45,1.0,1.5],[-1.8,4.0,1.15],[7.05,2.0,1.0],[6.7,-1.0,1.4],[1.0,-2.0,1.3],[-.4,8.4,1.9],[5.7,8.5,1.65]]);
export function landscapeDetails(terrain,store,entry){
 const result=[];
 for(let y=store.y-4;y<store.y+12;y++)for(let x=store.x-5;x<store.x+11;x++){
  if(!["grass","pasture"].includes(terrain(x,y))||Math.abs(x-entry.x)+Math.abs(y-entry.y)<2)continue;
  let strength=0;
  for(const [a,b,r] of beds)strength=Math.max(strength,1-Math.hypot(x+.5-store.x-a,y+.5-store.y-b)/r);
  const seed=edgeHash(x,y,59),p=(seed&65535)/65535;
  if(p>.08+Math.max(0,strength)*.85)continue;
  const count=strength>.33?2:1;
  for(let i=0;i<count;i++){
   const n=edgeHash(x,y,60+i),px=x+.12+(n%37)/100,py=y+.23+((n>>>8)%34)/100,size=.24+((n>>>16)%24)/100;
   result.push({id:"plant:"+x+":"+y+":"+i,x:px,y:py,size,region:n%4===0?[6,0,2,2]:[8,0,2,2]});
  }
 }return result;
}
