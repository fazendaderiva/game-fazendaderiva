// Busca compartilhada: mesma malha de colisão para moradores e jogador.
export const directions=[["up",0,-1],["right",1,0],["down",0,1],["left",-1,0]];
export function findPath(start,goal,blocked,limit=10000){
  const nodes=[{x:start.x,y:start.y,parent:-1,face:null}],seen=new Set([start.x+","+start.y]);
  for(let i=0;i<nodes.length;i++){
    const p=nodes[i];
    if(goal(p.x,p.y)){const path=[];let n=p;while(n.parent>=0){path.push({x:n.x,y:n.y,face:n.face});n=nodes[n.parent];}return path.reverse();}
    for(const [face,dx,dy] of directions){
      const x=p.x+dx,y=p.y+dy,k=x+","+y;
      if(seen.has(k)||blocked(x,y)||nodes.length>=limit)continue;
      seen.add(k);nodes.push({x,y,parent:i,face});
    }
  }
  return null;
}
const same=(a,b)=>!!a&&!!b&&a.kind===b.kind&&a.id===b.id&&a.tool===b.tool&&a.x===b.x&&a.y===b.y&&a.direction===b.direction;
export function planClick(farm,s,x,y){
  const {width,height}=farm.dimensions(s.area);
  if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=width||y>=height)return null;
  const limit=Math.min(width*height,65536);
  const blocked=(a,b)=>farm.blocked(s,a,b);
  const candidates=[];
  // Um portal é acionado no quadrado indicado; a posição do alvo usa o mesmo descritor do domínio.
  for(const p of farm.portals)if(p.area===s.area){
    const d=directions.find(([face])=>face===p.face);
    if(p.x===x&&p.y===y||p.x+d[1]===x&&p.y+d[2]===y){
      const pose={x:p.x,y:p.y,face:p.face},interaction=farm.interaction({...s,...pose});
      if(interaction?.kind==="travel")candidates.push({pose,interaction,priority:0});
    }
  }
  for(const [face,dx,dy] of directions){
    const pose={x:x-dx,y:y-dy,face};
    if(blocked(pose.x,pose.y))continue;
    const interaction=farm.interaction({...s,...pose});
    if(interaction&&interaction.x===x&&interaction.y===y&&interaction.kind!=="travel")candidates.push({pose,interaction,priority:1});
  }
  let best=null;
  for(const c of candidates){
    const path=findPath(s,(a,b)=>a===c.pose.x&&b===c.pose.y,blocked,limit);
    if(path!==null&&(!best||c.priority<best.priority||c.priority===best.priority&&path.length<best.path.length))best={...c,path,area:s.area};
  }
  if(best)return best;
  if(candidates.length||blocked(x,y))return null;
  const path=findPath(s,(a,b)=>a===x&&b===y,blocked,limit);
  return path===null?null:{area:s.area,path,pose:null,interaction:null};
}
export function stillMatches(farm,s,plan){
  return plan.area===s.area&&(!plan.interaction||s.x===plan.pose.x&&s.y===plan.pose.y&&s.face===plan.pose.face&&same(farm.interaction(s),plan.interaction));
}
export function tileAt(view,pixelX,pixelY,tile,w,h){
  if(!view||!Number.isFinite(pixelX)||!Number.isFinite(pixelY)||!Number.isFinite(view.scale)||view.scale<=0)return null;
  const x=Math.floor((pixelX-view.offsetX)/view.scale/tile),y=Math.floor((pixelY-view.offsetY)/view.scale/tile);
  return x>=0&&x<w&&y>=0&&y<h?{x,y}:null;
}
