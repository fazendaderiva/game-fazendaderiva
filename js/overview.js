// Projeções de leitura, sem criar outro inventário, diário ou estado do mapa.
const itemIcons={milho:"🌽",feijao:"🫘",tomate:"🍅",abobora:"🎃",mandioca:"🌿",cafe:"☕",racao:"🌾",capim:"🌱",acucar:"◻",ovo:"🥚",leite:"🥛",fuba:"🌽",queijo:"🧀",doce:"🍯",broa:"🍞",wood:"🪵",stone:"🪨",wildFruit:"🍒",riverFish:"🐟"};
export function inventorySlots(farm,s){
  return [
    ...Object.entries(farm.crops).map(([id,c])=>({id:"seed:"+id,item:id,name:id==="cafe"?"Muda de café":"Semente de "+c.name.toLowerCase(),icon:itemIcons[id],qty:s.seeds[id],group:"seed",selected:s.seed===id&&s.tool==="seed"})),
    ...Object.entries(farm.goods).map(([id,g])=>({id:"stock:"+id,item:id,name:g.name,icon:itemIcons[id]??"◻",qty:s.stock[id],group:"stock"})),
    {id:"material:wood",name:"Madeira",icon:itemIcons.wood,qty:s.wood,group:"material"},
    {id:"material:stone",name:"Pedra",icon:itemIcons.stone,qty:s.stone,group:"material"}
  ];
}
export function journalSummary(farm,s){
  return {orders:Object.entries(farm.residents).map(([id,p])=>({id,name:p.name,item:farm.goods[p.order.item].name,qty:p.order.qty,have:s.stock[p.order.item],reward:p.order.reward,status:farm.orderStatus(s,id)})),
    events:[{id:"fair",name:farm.communityArea!=="village"?"Feira dos Lopes":"Feira da vila",inDays:(7-s.day%7)%7},{id:"festival",name:"Festa de São João",inDays:farm.daysToFestival(s.day),complete:s.story.festivalYear===farm.yearOf(s.day)}],
    memories:s.story.memories.length,totalMemories:Object.keys(farm.memories).length};
}
export function overviewTiles(farm,s,{staticOnly=false,maxAxis=96}={}){
  const {width,height}=farm.dimensions(s.area),tiles=[];
  // Amostragem limitada no minimapa de regiões grandes, sem alocar um objeto por tile.
  const stride=Math.max(1,Math.ceil(Math.max(width,height)/maxAxis));
  for(let y=0;y<height;y+=stride)for(let x=0;x<width;x+=stride){
    const terrain=farm.world.terrain(s.area,x,y);
    tiles.push({x,y,w:Math.min(stride,width-x),h:Math.min(stride,height-y),terrain,blocked:staticOnly?farm.world.staticBlocked(s.area,x,y)||(farm.map(s.area).kind==="farm"&&!!s.objects[farm.key(x,y)]):farm.blocked(s,x,y)});
  }
  return tiles;
}
export function mapMarkers(farm,s){
  const markers=farm.portals.filter(p=>p.area===s.area).map(p=>({x:p.x,y:p.y,kind:"exit",name:p.label}));
  if(farm.map(s.area).kind==="farm")for(const p of Object.values(farm.map(s.area).stations??{}))markers.push({x:p.door,y:p.y+p.h,kind:"facility",name:p.name});
  if(s.area===farm.communityArea)for(const p of Object.values(farm.residentPositions(s)))markers.push({x:p.x,y:p.y,kind:"npc",name:p.name});
  for(const p of farm.neighbors?.positions(s)??[])markers.push({x:p.x,y:p.y,kind:"npc",name:p.name});
  if(farm.map(s.area).npcSchedules)for(const [r,name] of [[farm.map(s.area).fair,"Feira"],[farm.map(s.area).festival,"Terreiro de São João"]])markers.push({x:r.x,y:r.y,kind:"facility",name});
  if(farm.nature&&s.area===farm.nature.area)for(const n of farm.nature.nodes)markers.push({x:n.x,y:n.y,kind:"nature",name:n.name,status:farm.nature.status(s,n)});
  if(farm.map(s.area).producerId)for(const p of farm.producers.profiles.filter(p=>p.area===s.area))markers.push({...p.market,kind:"facility",name:"Comércio · "+p.name});
  for(const d of farm.projects?.definitions??[])if(d.area===s.area)markers.push({...d.meeting,kind:"facility",name:(farm.projects.condition(s,d.area,d.buildingId)==="restored"?"Restaurado · ":"Mutirão · ")+d.name});
  markers.push({x:s.x,y:s.y,kind:"player",name:"Você"});
  return markers;
}
export function mapOverview(farm,s){
  return {...farm.dimensions(s.area),tiles:overviewTiles(farm,s),markers:mapMarkers(farm,s)};
}
const terrainColors={forest:"#527953",riparian:"#668e60",pasture:"#b0bb80",hill:"#82966a",ridge:"#697d57",bridge:"#a97c51",plaza:"#c5c2ac",sport:"#89a36b",grass:"#89a76b",field:"#aa8253",path:"#d1b68c",stonepath:"#b9b4a1",building:"#91664a",fence:"#856b47",wall:"#695d4b",floor:"#bc9c74",water:"#78a9ae"};
export const terrainColor=t=>t.terrain==="water"?terrainColors.water:t.blocked?"#596651":terrainColors[t.terrain]??"#89a76b";
function minimapLayout(canvas,map){
  const scale=Math.min(canvas.width/map.width,canvas.height/map.height);return {scale,ox:(canvas.width-map.width*scale)/2,oy:(canvas.height-map.height*scale)/2};
}
function drawMinimapBase(canvas,map){
  const ctx=canvas.getContext("2d");if(!ctx)return;
  const {scale,ox,oy}=minimapLayout(canvas,map);
  ctx.fillStyle="#293a32";ctx.fillRect(0,0,canvas.width,canvas.height);
  for(const t of map.tiles){ctx.fillStyle=terrainColor(t);ctx.fillRect(ox+t.x*scale,oy+t.y*scale,scale*t.w,scale*t.h);}
}
function drawMinimapMarkers(canvas,map){
  const ctx=canvas.getContext("2d");if(!ctx)return;
  const {scale,ox,oy}=minimapLayout(canvas,map);
  for(const m of map.markers){ctx.fillStyle=m.kind==="nature"&&["resting","storm","known"].includes(m.status)?"#9ca38f":{exit:"#ffd77a",npc:"#e99aa4",facility:"#85d7e1",nature:"#d9be74",player:"#ffffff"}[m.kind];const size=Math.max(2,m.kind==="player"?scale*.85:scale*.65);ctx.fillRect(ox+(m.x+.5)*scale-size/2,oy+(m.y+.5)*scale-size/2,size,size);}
}

export function drawMinimap(canvas,map){drawMinimapBase(canvas,map);drawMinimapMarkers(canvas,map);}
// Reutiliza o fundo enquanto as colisões estáticas e os objetos não mudam.
// Moradores e jogador são uma camada dinâmica; não contaminam o fundo.
export function createMinimapRenderer(canvas,farm,{makeCanvas=()=>document.createElement("canvas")}={}){
  let base=null,signature=null,rebuilds=0;
  return {
    draw(s){
      const dims=farm.dimensions(s.area),map={...dims,markers:mapMarkers(farm,s)};
      const next=JSON.stringify([s.area,canvas.width,canvas.height,farm.map(s.area).kind==="farm"?Object.keys(s.objects).sort():[]]);
      if(!base||signature!==next){
        base=makeCanvas();base.width=canvas.width;base.height=canvas.height;
        drawMinimapBase(base,{...dims,tiles:overviewTiles(farm,s,{staticOnly:true})});
        signature=next;rebuilds++;
      }
      const ctx=canvas.getContext("2d");if(ctx){ctx.drawImage(base,0,0);drawMinimapMarkers(canvas,map);}
      return map;
    },
    invalidate(){signature=null;},
    stats:()=>({rebuilds})
  };
}
