// Eventos visuais/sonoros independentes do DOM. O estado de jogo não é alterado.
const styles=Object.freeze({
  hoe:{duration:380,color:"#b77b4b",count:7,sound:"hoe"},
  seed:{duration:320,color:"#e4cf83",count:5,sound:"seed"},
  water:{duration:450,color:"#90d3ea",count:8,sound:"water"},
  axe:{duration:420,color:"#e2b77b",count:7,sound:"axe"},
  pick:{duration:420,color:"#bfc9cd",count:8,sound:"pick"},
  hand:{duration:420,color:"#f6dc85",count:6,sound:"harvest"},
  travel:{duration:380,color:"#263b2e",count:0,sound:"travel"}
});
export function effectFor(interaction,{energyBefore,energyAfter,now}){
  if(!interaction||!Number.isFinite(now))return null;
  const type=interaction.kind==="travel"?"travel":["work","nature"].includes(interaction.kind)&&energyAfter<energyBefore?interaction.tool:null;
  if(!type||!Object.hasOwn(styles,type))return null;
  return {type,x:interaction.x,y:interaction.y,start:now,...styles[type]};
}
export function effectProgress(effect,now){return effect?Math.max(0,Math.min(1,(now-effect.start)/effect.duration)):1;}
export function particles(effect,now,tile=24){
  const p=effectProgress(effect,now);if(!effect||p>=1)return [];
  return Array.from({length:effect.count},(_,i)=>{
    const angle=i*Math.PI*2/effect.count,dist=(4+i%3*2)*p;
    return {x:(effect.x+.5)*tile+Math.cos(angle)*dist,y:(effect.y+.5)*tile+Math.sin(angle)*dist-6*Math.sin(p*Math.PI),size:i%3===0?3:2,alpha:1-p,color:effect.color};
  });
}
export function rainDrops(width,height,now,intense=false){
  const phase=now/35;
  return Array.from({length:intense?64:36},(_,i)=>({x:((i*73+17-phase*2)%width+width)%width,y:((i*47+11+phase*9)%height+height)%height}));
}
