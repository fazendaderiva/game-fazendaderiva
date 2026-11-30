// Relógio e rotinas: domínio puro, sem timers ou dependência de renderização.
export const DAWN=360, LAST_MINUTE=1430, TICK_MS=5000, TICK_MINUTES=10;
export const schedules={
 ze:{morning:[12,6],afternoon:[14,5],evening:[11,7]},
 ana:{morning:[4,9],afternoon:[7,11],evening:[4,12]},
 chico:{morning:[15,12],afternoon:[16,8],evening:[14,11]},
 rosa:{morning:[5,12],afternoon:[8,7],evening:[5,8]}
};
export function period(minute){return minute<720?"morning":minute<1080?"afternoon":"evening";}
export function clockLabel(minute){return String(Math.floor(minute/60)).padStart(2,"0")+":"+String(minute%60).padStart(2,"0");}
export function periodLabel(minute){return minute<720?"Manhã":minute<1080?"Tarde":"Noite";}
export function lightAt(minute,inside=false){
 if(inside)return {night:0,warm:minute>=1080?.10:0};
 const night=minute<420?(420-minute)/120:minute>=1080?Math.min(.50,(minute-1080)/240):0;
 const warm=minute>=960&&minute<1140?.18*Math.sin((minute-960)/180*Math.PI):minute<480?.10*(480-minute)/120:0;
 return {night,warm};
}
export function initialClock(){return {minute:DAWN,npcs:Object.fromEntries(Object.entries(schedules).map(([id,p])=>[id,{x:p.morning[0],y:p.morning[1],face:"down"}]))};}
export function validClock(clock,solid){
 if(!clock||!Number.isInteger(clock.minute)||clock.minute<DAWN||clock.minute>LAST_MINUTE||!clock.npcs||Object.keys(clock.npcs).length!==Object.keys(schedules).length)return false;
 const seen=new Set();
 return Object.keys(schedules).every(id=>{const p=clock.npcs[id];if(!p||!Number.isInteger(p.x)||!Number.isInteger(p.y)||solid(p.x,p.y)||!["up","down","left","right"].includes(p.face)||seen.has(p.x+","+p.y))return false;seen.add(p.x+","+p.y);return true;});
}
const dirs=[[0,-1,"up"],[1,0,"right"],[0,1,"down"],[-1,0,"left"]];
function nextStep(start,goal,blocked){
 if(start.x===goal[0]&&start.y===goal[1])return null;
 const q=[{x:start.x,y:start.y,first:null}],seen=new Set([start.x+","+start.y]);
 for(let i=0;i<q.length;i++){
   const p=q[i];for(const [dx,dy,face] of dirs){const x=p.x+dx,y=p.y+dy,k=x+","+y;if(seen.has(k)||blocked(x,y))continue;
     seen.add(k);const first=p.first??{x,y,face};if(x===goal[0]&&y===goal[1])return first;q.push({x,y,first});
   }
 }return null;
}
export function advanceClock(s,solid){
 if(s.clock.minute>=LAST_MINUTE)return false;
 s.clock.minute=Math.min(LAST_MINUTE,s.clock.minute+TICK_MINUTES);
 const npcs=s.clock.npcs,phase=period(s.clock.minute);
 for(const [id,p] of Object.entries(npcs)){
  const blocked=(x,y)=>solid(x,y)||(s.area==="village"&&s.x===x&&s.y===y)||Object.entries(npcs).some(([other,a])=>other!==id&&a.x===x&&a.y===y);
  const goal=schedules[id][phase],next=nextStep(p,goal,blocked);
  if(next)Object.assign(p,next);
 }
 return true;
}
