import {createPictorialArt,pictorialRegions} from "./art-pictorial.js?v=0.8.3";
// Lab 02.1C: materials are periodic, not mirrored one-tile motifs. Logical geometry is unchanged.
const N=8, T=24;
const columns=Object.freeze({grass:0,pasture:0,path:1,plaza:2,building:2});
const priority=Object.freeze({grass:3,pasture:3,plaza:2,building:2,path:1});
const mod=(x,n)=>((x%n)+n)%n;
export function materialCell(type,x,y){
 if(!Object.hasOwn(columns,type))return null;
 return [columns[type]*N+mod(x,N),mod(y,N)];
}
export function edgeHash(x,y,k=0){let n=Math.imul(x+151,374761393)^Math.imul(y+101,668265263)^Math.imul(k+1,1442695041);n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;}
// Each boundary uses world-coordinate samples, so consecutive tile edges meet.
const depth=(u,v,axis,tile)=>tile*(2+(edgeHash(u,v,axis)%7)*.5)/24;
export function transitionEdges(terrain,x,y){
 const type=terrain(x,y);if(!Object.hasOwn(priority,type)||priority[type]===3)return [];
 return [[0,-1],[1,0],[0,1],[-1,0]].flatMap(([dx,dy],side)=>{
  const other=terrain(x+dx,y+dy);return Object.hasOwn(priority,other)&&priority[other]>priority[type]? [{side,type:other}]:[];
 });
}
export function edgePoints(x,y,side,tile=T){
 const X=x*tile,Y=y*tile,axis=side%2;const points=[];
 for(let i=0;i<=8;i++){
  const u=i*tile/8;
  // horizontal edges indexed left to right, vertical top to bottom
  const a=axis===0?x*8+i:(x+(side===1?1:0))*8;
  const b=axis===0?(y+(side===2?1:0))*8:y*8+i;
  const d=depth(a,b,axis,tile);
  points.push(side===0?[X+u,Y+d]:side===1?[X+tile-d,Y+u]:side===2?[X+u,Y+tile-d]:[X+d,Y+u]);
 }
 return points;
}
const rects=Object.freeze({pinkCanopy:[0,0,3,4],yellowCanopy:[3,0,3,4],pinkTrunk:[0,4,3,4],yellowTrunk:[3,4,3,4],bush:[6,0,2,2],flower:[8,0,2,2]});
function boxIntersects(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
export function treeLayout(store){
 // Decorative trees rooted on the store's existing solid footprint, not new obstacles.
 // Anchor offsets measured on the extracted 192x256 artwork; left tree is reflected as a whole object.
 return [
  {key:"pink",footX:store.x+.14,footY:store.y+2.35,w:3.35,h:4.47,ax:40/192,ay:255/256,flip:true},
  {key:"yellow",footX:store.x+store.w-.12,footY:store.y+2.2,w:4.0,h:16/3,ax:65/192,ay:252/256,flip:false}
 ].map(t=>({...t,x:t.footX-(t.flip?1-t.ax:t.ax)*t.w,y:t.footY-t.ay*t.h}));
}
export function createPictorialArtV2(map,assets,density){
 const base=createPictorialArt(map,assets,density),materials=assets.variant("lopes-materials-v2",density),objects=assets.variant("lopes-objects-v2",density),actors=assets.variant("lopes-pictorico",density);
 const store=map.buildings.find(b=>b.id==="store"),trees=treeLayout(store),zone=base.zone;
 const active=m=>m.id===map.id;
 const inside=(x,y)=>x>=zone.x&&x<zone.x+zone.w&&y>=zone.y&&y<zone.y+zone.h;
 const ready=!!(materials&&objects);
 function texture(ctx,type,x,y,tile){const c=materialCell(type,x,y);if(!materials||!c)return false;ctx.drawImage(materials,c[0]*density,c[1]*density,density,density,x*tile,y*tile,tile,tile);return true;}
 function prop(ctx,id,x,y,w,h){const [a,b,c,d]=rects[id];ctx.drawImage(objects,a*density,b*density,c*density,d*density,x,y,w,h);}
 function tree(ctx,t,part,tile){ctx.save();if(t.flip){ctx.translate((t.x+t.w)*tile,t.y*tile);ctx.scale(-1,1);prop(ctx,t.key+part,0,0,t.w*tile,t.h*tile);}else prop(ctx,t.key+part,t.x*tile,t.y*tile,t.w*tile,t.h*tile);ctx.restore();}
 function shadow(ctx,x,y,rx,ry){ctx.save();for(const [k,a] of [[1,.07],[.75,.09],[.5,.10]]){ctx.fillStyle="rgba(55,46,29,"+a+")";ctx.beginPath();ctx.ellipse(x,y,rx*k,ry*k,-.15,0,Math.PI*2);ctx.fill();}ctx.restore();}
 function clippedEdge(ctx,x,y,side,type,tile){const X=x*tile,Y=y*tile,pts=edgePoints(x,y,side,tile);const a=side===0?[X,Y]:side===1?[X+tile,Y]:side===2?[X,Y+tile]:[X,Y];const b=side===0?[X+tile,Y]:side===1?[X+tile,Y+tile]:side===2?[X+tile,Y+tile]:[X,Y+tile];ctx.save();ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);for(let i=pts.length-1;i>=0;i--)ctx.lineTo(...pts[i]);ctx.closePath();ctx.clip();texture(ctx,type,x,y,tile);ctx.restore();}
 function corner(ctx,terrain,type,x,y,tile){
  // Round isolated diagonal joins without changing the passable tile type.
  for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const other=terrain(x+dx,y+dy);if(!Object.hasOwn(priority,other)||priority[other]<=priority[type])continue;
   const higher=t=>Object.hasOwn(priority,t)&&priority[t]>priority[type];
   if(higher(terrain(x+dx,y))||higher(terrain(x,y+dy)))continue;
   const X=(x+(dx>0?1:0))*tile,Y=(y+(dy>0?1:0))*tile,d=tile*(3+(edgeHash(x,y,dx+2*dy)%3))/24;
   ctx.save();ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-dx*d,Y);ctx.quadraticCurveTo(X-dx*d*.55,Y-dy*d*.55,X,Y-dy*d);ctx.closePath();ctx.clip();texture(ctx,other,x,y,tile);ctx.restore();
  }
 }
 return Object.freeze({...base,
  drawGround(ctx,m,terrain,x,y,tile){
   // Same materials across Lopes in this opt-in style, avoiding the rectangular Lab boundary.
   if(!active(m)||tile!==T)return base.drawGround(ctx,m,terrain,x,y,tile);
   const type=terrain(x,y);if(!texture(ctx,type,x,y,tile))return base.drawGround(ctx,m,terrain,x,y,tile);
   if(priority[type]<3){for(const e of transitionEdges(terrain,x,y))clippedEdge(ctx,x,y,e.side,e.type,tile);corner(ctx,terrain,type,x,y,tile);}
   else if(objects&&inside(x,y)&&!m.portals?.some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)<2)){
    const h=edgeHash(x,y,7);if(h%31===0||h%43===0){const size=tile*(.47+(h%5)*.065),px=x*tile+((h>>>8)%5)*tile/24,py=y*tile+tile-size-((h>>>13)%3);shadow(ctx,px+size*.5,py+size*.86,size*.4,size*.16);prop(ctx,h%31===0?"bush":"flower",px,py,size,size);}
   }
   return true;
  },
  drawBackdrop(ctx,m,chunk,tile){
   if(!active(m)||tile!==T||!ready){base.drawBackdrop?.(ctx,m,chunk,tile);return;}
   // Same deterministic shadows and trunks on both sides of chunk boundaries.
   for(const t of trees){const influence={x:t.x-1,y:t.y-1,w:t.w+4,h:t.h+4};if(!boxIntersects(influence,chunk))continue;
    shadow(ctx,(t.footX+.62)*tile,(t.footY+.27)*tile,t.w*.39*tile,t.w*.18*tile);tree(ctx,t,"Trunk",tile);}
   if(boxIntersects({x:store.x-1,y:store.y-1,w:store.w+3,h:store.h+3},chunk))shadow(ctx,(store.x+store.w*.53)*tile,(store.y+store.h-.2)*tile,store.w*.49*tile,tile*.51);
  },
  drawActor(ctx,m,id,x,y,tile){
   if(!active(m)||tile!==T||!actors||!inside(x/tile,y/tile)||!["ze","player"].includes(id))return base.drawActor(ctx,m,id,x,y,tile);
   const [a,b,c,d]=pictorialRegions[id];shadow(ctx,x+tile*.5,y+tile-2,tile*.29,tile*.115);
   ctx.drawImage(actors,a*density,b*density,c*density,d*density,x+4,y-8,16,tile+8);return true;
  },
  drawOverlay(ctx,m,view,tile){
   if(!active(m)||tile!==T||!ready)return;
   // Limited canopy occlusion: all canopies are above actors, not a generalized Y-sort.
   const visible={x:-view.offsetX/view.scale/tile,y:-view.offsetY/view.scale/tile,w:view.width/view.scale/tile,h:view.height/view.scale/tile};
   for(const t of trees)if(boxIntersects(t,visible))tree(ctx,t,"Canopy",tile);
  }
 });
}
