import {createPictorialArtV2,materialCell,transitionEdges,edgePoints,edgeHash} from "./art-pictorial-v2.js?v=0.8.3";
import {pictorialRegions} from "./art-pictorial.js?v=0.8.3";
const T=24;
export const isolatedRegions=Object.freeze({store:Object.freeze([0,0,6,4]),pink:Object.freeze([6,0,4,4]),yellow:Object.freeze([0,4,4,4])});
export const treeAnchors=Object.freeze({pink:Object.freeze([.4688,.9844]),yellow:Object.freeze([.4727,.9844])});
const priority=Object.freeze({grass:3,pasture:3,plaza:2,building:2,path:1});
export function isolatedLayout(store){
 const trees=[{id:"pink",footX:store.x+.22,footY:store.y+2.7,size:3.9},{id:"yellow",footX:store.x+store.w-.22,footY:store.y+2.55,size:3.8}];
 return trees.map(t=>({...t,x:t.footX-treeAnchors[t.id][0]*t.size,y:t.footY-treeAnchors[t.id][1]*t.size,w:t.size,h:t.size}));
}
function intersects(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
export function createPictorialArtV3(map,assets,density,{actorShadow=1}={}){
 const base=createPictorialArtV2(map,assets,density),atlas=assets.variant("lopes-isolated-v3",density),materials=assets.variant("lopes-materials-v2",density),actors=assets.variant("lopes-pictorico",density),objects=assets.variant("lopes-objects-v2",density);
 const store=map.buildings.find(b=>b.id==="store"),trees=isolatedLayout(store),zone=base.zone;
 const active=(m,tile)=>m.id===map.id&&tile===T;
 const inside=(x,y)=>x>=zone.x&&x<zone.x+zone.w&&y>=zone.y&&y<zone.y+zone.h;
 function sprite(ctx,image,region,x,y,w,h){const [a,b,c,d]=region;ctx.drawImage(image,a*density,b*density,c*density,d*density,x,y,w,h);}
 function texture(ctx,type,x,y,tile){const c=materialCell(type,x,y);if(!materials||!c)return false;sprite(ctx,materials,[...c,1,1],x*tile,y*tile,tile,tile);return true;}
 function shadow(ctx,x,y,rx,ry,strength=.24){
  ctx.save();for(const [k,a] of [[1,.2],[.8,.3],[.58,.5]]){ctx.fillStyle="rgba(47,38,25,"+(strength*a)+")";ctx.beginPath();ctx.ellipse(x,y,rx*k,ry*k,0,0,Math.PI*2);ctx.fill();}ctx.restore();
 }
 // Three nested translucent margins: long-world-coordinate contour, no new terrain/colisão.
 // Reuses 02.1C samples; endpoints still meet across tiles and chunks.
 function margin(ctx,x,y,side,type,tile){
  const X=x*tile,Y=y*tile,pts=edgePoints(x,y,side,tile);
  const a=side===0?[X,Y]:side===1?[X+tile,Y]:side===2?[X,Y+tile]:[X,Y],b=side===0?[X+tile,Y]:side===1?[X+tile,Y+tile]:side===2?[X+tile,Y+tile]:[X,Y+tile];
  for(const [scale,opacity] of [[2.2,.24],[1.5,.44],[.82,1]]){
   ctx.save();ctx.globalAlpha=opacity;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);
   for(let i=pts.length-1;i>=0;i--){const [u,v]=pts[i],p=side===0?[u,Y+(v-Y)*scale]:side===1?[X+tile-(X+tile-u)*scale,v]:side===2?[u,Y+tile-(Y+tile-v)*scale]:[X+(u-X)*scale,v];ctx.lineTo(...p);}
   ctx.closePath();ctx.clip();texture(ctx,type,x,y,tile);ctx.restore();
  }
 }
 function corners(ctx,terrain,type,x,y,tile){
  for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const higher=t=>Object.hasOwn(priority,t)&&priority[t]>priority[type],other=terrain(x+dx,y+dy);
   if(!higher(other)||higher(terrain(x+dx,y))||higher(terrain(x,y+dy)))continue;
   const X=(x+(dx>0?1:0))*tile,Y=(y+(dy>0?1:0))*tile;
   for(const [r,alpha] of [[.36,.26],[.23,.48],[.13,1]]){const d=tile*r;ctx.save();ctx.globalAlpha=alpha;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-dx*d,Y);ctx.quadraticCurveTo(X-dx*d*.6,Y-dy*d*.6,X,Y-dy*d);ctx.closePath();ctx.clip();texture(ctx,other,x,y,tile);ctx.restore();}
  }
 }
 return Object.freeze({...base,
  drawGround(ctx,m,terrain,x,y,tile){
   if(!active(m,tile)||!materials)return base.drawGround(ctx,m,terrain,x,y,tile);
   const type=terrain(x,y);if(!texture(ctx,type,x,y,tile))return base.drawGround(ctx,m,terrain,x,y,tile);
   if(priority[type]<3){for(const e of transitionEdges(terrain,x,y))margin(ctx,x,y,e.side,e.type,tile);corners(ctx,terrain,type,x,y,tile);}
   else if(objects&&inside(x,y)&&!m.portals?.some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)<2)){
    const h=edgeHash(x,y,7);if(h%41===0||h%59===0){const size=tile*(.34+(h%5)*.055),px=x*tile+((h>>>8)%5)*tile/24,py=y*tile+tile-size;shadow(ctx,px+size*.5,py+size*.86,size*.36,size*.13,.18);sprite(ctx,objects,h%41===0?[6,0,2,2]:[8,0,2,2],px,py,size,size);}
   }return true;
  },
  drawBackdrop(ctx,m,chunk,tile){
   if(!active(m,tile)||!atlas){base.drawBackdrop?.(ctx,m,chunk,tile);return;}
   for(const t of trees)if(intersects({x:t.footX-2,y:t.footY-1,w:5,h:3},chunk)){shadow(ctx,(t.footX+.5)*tile,(t.footY+.25)*tile,1.5*tile,.55*tile,.27);shadow(ctx,t.footX*tile,t.footY*tile,.23*tile,.12*tile,.4);}
   if(intersects({x:store.x-1,y:store.y+2,w:store.w+2,h:3},chunk)){
    shadow(ctx,(store.x+store.w*.5)*tile,(store.y+store.h-.12)*tile,store.w*.49*tile,.3*tile,.33);
    ctx.save();ctx.fillStyle="rgba(52,39,25,.19)";ctx.fillRect((store.x+.14)*tile,(store.y+store.h-.12)*tile,(store.w-.28)*tile,.11*tile);ctx.restore();
   }
  },
  // Store is rendered once in the depth pass, not baked into each intersecting chunk.
  drawBuilding(ctx,m,b,tile){if(active(m,tile)&&atlas&&b.id==="store"&&b.w===6&&b.h===4)return true;return base.drawBuilding(ctx,m,b,tile);},
  depthObjects(ctx,m,view,tile){
   if(!active(m,tile)||!atlas)return [];
   const visible={x:-view.offsetX/view.scale/tile,y:-view.offsetY/view.scale/tile,w:view.width/view.scale/tile,h:view.height/view.scale/tile};
   const result=trees.filter(t=>intersects(t,visible)).map(t=>({id:t.id,y:t.footY*tile,priority:0,draw:()=>sprite(ctx,atlas,isolatedRegions[t.id],t.x*tile,t.y*tile,t.w*tile,t.h*tile)}));
   if(intersects(store,visible))result.push({id:"store",y:(store.y+store.h)*tile,priority:0,draw:()=>sprite(ctx,atlas,isolatedRegions.store,store.x*tile,store.y*tile,store.w*tile,store.h*tile)});
   return result;
  },
  drawOverlay:atlas?undefined:base.drawOverlay,
  drawActor(ctx,m,id,x,y,tile){
   if(!active(m,tile)||!actors||!inside(x/tile,y/tile)||!["ze","player"].includes(id))return base.drawActor(ctx,m,id,x,y,tile);
   shadow(ctx,x+tile*.5,y+tile-2,tile*.27,tile*.11,.27*actorShadow);
   sprite(ctx,actors,pictorialRegions[id],x+5,y-6,14,tile+6);return true;
  },
  actorLabelOffset(m,id,x,y,tile){return active(m,tile)&&actors&&inside(x/tile,y/tile)&&["ze","player"].includes(id)?6:base.actorLabelOffset(m,id,x,y,tile);},
  // Portal semantics remain in domain. No permanent opaque sign covering the new threshold.
  drawPortal(ctx,m,p,tile){return active(m,tile)&&!!atlas&&p.destination?.area==="store";},
  drawTarget(ctx,m,i,x,y,tile){
   if(!active(m,tile)||!atlas||!inside(x,y))return false;
   if(i){const X=(x+.5)*tile,Y=(y+.85)*tile;ctx.save();ctx.strokeStyle="#3a3526";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X,Y,5,2.4,0,0,Math.PI*2);ctx.stroke();ctx.strokeStyle="#f9e8b5";ctx.lineWidth=1;ctx.stroke();ctx.restore();}
   return true;
  },
  drawResidentLabel(ctx,m,{id,p,x,y,tile,offset,interaction,hasNotice,order}){
   if(!active(m,tile)||!atlas||id!=="ze"||!inside(x/tile,y/tile))return false;
   const targeted=interaction?.id===id;if(!targeted&&!hasNotice)return true;
   ctx.save();ctx.font="bold 6px sans-serif";ctx.textAlign="center";ctx.lineWidth=2;ctx.strokeStyle="#3b352b";ctx.fillStyle="#fff0cf";
   const text=targeted?p.name:order==="accepted"?"!":"…",cx=x+tile/2,cy=y-offset-5;
   ctx.strokeText(text,cx,cy);ctx.fillText(text,cx,cy);ctx.restore();return true;
  }
 });
}
