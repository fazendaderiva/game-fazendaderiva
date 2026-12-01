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
export function mapOverview(farm,s){
  const {W:width,H:height}=farm,tiles=[];
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const terrain=farm.isRoom(s.area)?(farm.blocked(s,x,y)?"wall":"floor"):s.area==="village"?farm.villageTerrain(x,y):farm.terrain(x,y);
    tiles.push({x,y,terrain,blocked:farm.blocked(s,x,y)});
  }
  const markers=farm.portals.filter(p=>p.area===s.area).map(p=>({x:p.x,y:p.y,kind:"exit",name:p.label}));
  if(s.area==="farm")for(const p of Object.values(farm.stations))markers.push({x:p.door,y:p.y+1,kind:"facility",name:p.name});
  if(s.area==="village")for(const p of Object.values(farm.residentPositions(s)))markers.push({x:p.x,y:p.y,kind:"npc",name:p.name});
  markers.push({x:s.x,y:s.y,kind:"player",name:"Você"});
  return {width,height,tiles,markers};
}
export function drawMinimap(canvas,map){
  const ctx=canvas.getContext("2d");if(!ctx)return;
  const scale=Math.min(canvas.width/map.width,canvas.height/map.height),ox=(canvas.width-map.width*scale)/2,oy=(canvas.height-map.height*scale)/2;
  const colors={grass:"#89a76b",field:"#aa8253",path:"#d1b68c",stonepath:"#b9b4a1",building:"#91664a",wall:"#695d4b",floor:"#bc9c74"};
  ctx.fillStyle="#293a32";ctx.fillRect(0,0,canvas.width,canvas.height);
  for(const t of map.tiles){ctx.fillStyle=t.blocked?"#596651":colors[t.terrain]??"#89a76b";ctx.fillRect(ox+t.x*scale,oy+t.y*scale,scale,scale);}
  for(const m of map.markers){ctx.fillStyle={exit:"#ffd77a",npc:"#e99aa4",facility:"#85d7e1",player:"#ffffff"}[m.kind];const size=m.kind==="player"?scale*.85:scale*.65;ctx.fillRect(ox+(m.x+.5)*scale-size/2,oy+(m.y+.5)*scale-size/2,size,size);}
}
