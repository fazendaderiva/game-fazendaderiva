// Static cartographic preview of the fictional game grid. No real-world coordinates.
export function installCommunityMap({canvas,map,terrain,plan,zone,onTarget}){
 const scale=12,w=zone.w*scale,h=zone.h*scale;
 canvas.width=w;canvas.height=h;
 const c=canvas.getContext("2d"),base=document.createElement("canvas");base.width=w;base.height=h;
 const g=base.getContext("2d"),colors={grass:"#82905a",pasture:"#9a9c61",path:"#b4794e",plaza:"#c2a477",building:"#8e644e",sport:"#728d63",water:"#628a99",bridge:"#ad926c",forest:"#486c47",field:"#ac915a",riparian:"#698659",hill:"#9b9c72",ridge:"#858a71"};
 for(let y=zone.y;y<zone.y+zone.h;y++)for(let x=zone.x;x<zone.x+zone.w;x++){g.fillStyle=colors[terrain(x,y)]??"#7d8c60";g.fillRect((x-zone.x)*scale,(y-zone.y)*scale,scale,scale);}
 for(const b of map.buildings){g.strokeStyle="#513d2e";g.lineWidth=1;g.strokeRect((b.x-zone.x)*scale,(b.y-zone.y)*scale,b.w*scale,b.h*scale);}
 function draw(s,stats,currentPlan=plan){
  c.drawImage(base,0,0);
  for(const p of currentPlan){const b=p.bounds,x=(b.x-zone.x)*scale,y=(b.y-zone.y)*scale;const loaded=stats.resident.includes(p.assetId);
   c.fillStyle=loaded?"#d4df8450":p.assetId?"#e5ba7440":"#ffffff18";c.fillRect(x,y,b.w*scale,b.h*scale);
   c.strokeStyle=loaded?"#efffa9":p.assetId?"#f4c177":"#eee9d6";c.lineWidth=2;c.setLineDash(p.assetId?[]:[5,4]);c.strokeRect(x+1,y+1,b.w*scale-2,b.h*scale-2);c.setLineDash([]);
   c.font="bold 12px sans-serif";c.lineWidth=3;c.strokeStyle="#3b422d";c.strokeText(p.label,x+5,y+15);c.fillStyle="#fff8e1";c.fillText(p.label,x+5,y+15);
  }
  c.fillStyle="#fff6d0";c.strokeStyle="#213f30";c.lineWidth=2;c.beginPath();c.arc((s.x-zone.x+.5)*scale,(s.y-zone.y+.5)*scale,5,0,Math.PI*2);c.fill();c.stroke();
 }
 canvas.addEventListener("click",e=>{const r=canvas.getBoundingClientRect();onTarget({x:zone.x+Math.floor((e.clientX-r.left)*canvas.width/r.width/scale),y:zone.y+Math.floor((e.clientY-r.top)*canvas.height/r.height/scale)});});
 return {draw};
}
