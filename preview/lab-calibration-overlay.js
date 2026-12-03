import {isolatedLayout} from "../js/art-pictorial-v3.js?v=0.8.3";
// Pixel coordinates come from the actual renderer camera, not a second camera.
export function drawCalibrationOverlay(canvas,renderer,farm,state,map,zone,flags){
 if(!flags.grid&&!flags.blocked&&!flags.anchors&&!flags.regions?.length)return;
 const ctx=canvas.getContext("2d"),corner=(x,y)=>renderer.anchor(x-.5,y),store=map.buildings.find(b=>b.id==="store");
 const p=corner(zone.x,zone.y),q=corner(zone.x+1,zone.y+1);if(!p||!q)return;
 const w=q.x-p.x,h=q.y-p.y;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.lineWidth=1;ctx.font="12px sans-serif";
 if(flags.grid||flags.blocked)for(let y=zone.y;y<zone.y+zone.h;y++)for(let x=zone.x;x<zone.x+zone.w;x++){
  const a=corner(x,y);if(a.x+w<0||a.y+h<0||a.x>canvas.width||a.y>canvas.height)continue;
  if(flags.blocked&&farm.blocked(state,x,y)){ctx.fillStyle="rgba(210,55,55,.30)";ctx.fillRect(a.x,a.y,w,h);}
  if(flags.grid){ctx.strokeStyle="rgba(255,255,255,.32)";ctx.strokeRect(a.x,a.y,w,h);}
 }
 for(const r of flags.regions??[])if(r.area===map.id){
  for(const [f,color] of [[0,"#ffd479"],[r.feather,"#81dce0"]]){const a=corner(r.x+f,r.y+f),b=corner(r.x+r.w-f,r.y+r.h-f);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash(f?[5,4]:[]);ctx.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y);ctx.setLineDash([]);}
 }
 if(flags.anchors){
  const points=[{x:store.x+store.w/2,y:store.y+store.h,label:"Venda"},...isolatedLayout(store).map(t=>({x:t.footX,y:t.footY,label:t.id==="pink"?"Ipê rosa":"Ipê amarelo"})),{x:state.x+.5,y:state.y+1-2/24,label:"Jogador"},...map.portals.filter(p=>p.destination.area==="store").map(p=>({x:p.x+.5,y:p.y+.5,label:"Portal"}))];
  for(const a of points){const p=corner(a.x,a.y);ctx.strokeStyle="#f9dd71";ctx.fillStyle="#fff3ba";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x-7,p.y);ctx.lineTo(p.x+7,p.y);ctx.moveTo(p.x,p.y-7);ctx.lineTo(p.x,p.y+7);ctx.stroke();ctx.strokeStyle="#25291c";ctx.strokeText(a.label,p.x+9,p.y-6);ctx.fillText(a.label,p.x+9,p.y-6);}
 }
 ctx.restore();
}
