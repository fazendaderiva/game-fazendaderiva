// Projeções de leitura, sem criar outro inventário, diário ou estado do mapa.
const itemIcons={milho:"🌽",feijao:"🫘",tomate:"🍅",abobora:"🎃",mandioca:"🌿",cafe:"☕",racao:"🌾",capim:"🌱",acucar:"◻",ovo:"🥚",leite:"🥛",fuba:"🌽",queijo:"🧀",doce:"🍯",broa:"🍞",wood:"🪵",stone:"🪨"};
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
    events:[{id:"fair",name:"Feira da vila",inDays:(7-s.day%7)%7},{id:"festival",name:"Festa de São João",inDays:farm.daysToFestival(s.day),complete:s.story.festivalYear===farm.yearOf(s.day)}],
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
export function mapOverview(farm,s){
  const {width,height}=farm.dimensions(s.area),tiles=overviewTiles(farm,s);
  const markers=farm.portals.filter(p=>p.area===s.area).map(p=>({x:p.x,y:p.y,kind:"exit",name:p.label}));
  if(farm.map(s.area).kind==="farm")for(const p of Object.values(farm.map(s.area).stations??{}))markers.push({x:p.door,y:p.y+p.h,kind:"facility",name:p.name});
  if(s.area==="village")for(const p of Object.values(farm.residentPositions(s)))markers.push({x:p.x,y:p.y,kind:"npc",name:p.name});
  markers.push({x:s.x,y:s.y,kind:"player",name:"Você"});
  return {width,height,tiles,markers};
}
const terrainColors={forest:"#527953",riparian:"#668e60",pasture:"#b0bb80",hill:"#82966a",ridge:"#697d57",bridge:"#a97c51",plaza:"#c5c2ac",sport:"#89a36b",grass:"#89a76b",field:"#aa8253",path:"#d1b68c",stonepath:"#b9b4a1",building:"#91664a",wall:"#695d4b",floor:"#bc9c74",water:"#78a9ae"};
export const terrainColor=t=>t.terrain==="water"?terrainColors.water:t.blocked?"#596651":terrainColors[t.terrain]??"#89a76b";
export function drawMinimap(canvas,map){
  const ctx=canvas.getContext("2d");if(!ctx)return;
  const scale=Math.min(canvas.width/map.width,canvas.height/map.height),ox=(canvas.width-map.width*scale)/2,oy=(canvas.height-map.height*scale)/2;
  ctx.fillStyle="#293a32";ctx.fillRect(0,0,canvas.width,canvas.height);
  for(const t of map.tiles){ctx.fillStyle=terrainColor(t);ctx.fillRect(ox+t.x*scale,oy+t.y*scale,scale*t.w,scale*t.h);}
  for(const m of map.markers){ctx.fillStyle={exit:"#ffd77a",npc:"#e99aa4",facility:"#85d7e1",player:"#ffffff"}[m.kind];const size=Math.max(2,m.kind==="player"?scale*.85:scale*.65);ctx.fillRect(ox+(m.x+.5)*scale-size/2,oy+(m.y+.5)*scale-size/2,size,size);}
}
