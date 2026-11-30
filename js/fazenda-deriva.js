import { createFarm } from "./farm.js?v=0.5.0";
// Canvas, controles e persistência da Fazenda Deriva.
(function boot(){
  const farm=createFarm(),$=id=>document.getElementById(id),canvas=$("world"),ctx=canvas.getContext("2d");
  const SAVE="fazendaDeriva:v5",PREVIOUS="fazendaDeriva:v4",THIRD="fazendaDeriva:v3",SECOND="fazendaDeriva:v2",OLD="meuStardewSaveV2",T=24;
  canvas.width=farm.W*T;canvas.height=farm.H*T;
  const weatherIcons={sun:"☀️",cloud:"☁️",rain:"🌧️",storm:"⛈️"};
  const icons={hoe:"⛏",seed:"🌱",water:"💧",axe:"🪓",pick:"⛏",hand:"✋"};
  const cropIcons={milho:"🌽",feijao:"🫘",tomate:"🍅",abobora:"🎃",mandioca:"🌿",cafe:"☕"};
  let loadNotice="",storageFailed=false;
  function load(){
    try{const raw=localStorage.getItem(SAVE);if(raw){const s=JSON.parse(raw);if(farm.valid(s))return s;loadNotice="Save incompatível. Uma nova roça foi iniciada.";}
      else {const previous=localStorage.getItem(PREVIOUS),old=previous||localStorage.getItem(THIRD)||localStorage.getItem(SECOND)||localStorage.getItem(OLD);if(old){const migrated=farm.migrate(JSON.parse(old));if(farm.valid(migrated)){loadNotice="Seu progresso anterior foi trazido para a nova fazenda!";return migrated;}}}
    }catch{loadNotice="Não foi possível ler o save. Uma nova roça foi iniciada.";}
    return farm.fresh();
  }
  let s=load(),sleeping=false,frame=0,motion=null;
  function tell(msg){$("message").textContent=msg;}
  function save(){try{localStorage.setItem(SAVE,JSON.stringify(s));storageFailed=false;}catch{if(!storageFailed){storageFailed=true;tell("Não foi possível salvar neste navegador. O progresso pode ser perdido.");}}}
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
  const hash=(x,y,i=0)=>((x*79+y*137+i*43+x*y*13)%97+97)%97;
  function ground(x,y){
    const X=x*T,Y=y*T,k=farm.key(x,y),type=farm.terrain(x,y),p=s.plots[k],has=Object.hasOwn(s.plots,k);
    const dry=farm.calendar(s.day).season==="seca";
    const greens=dry?["#b0a363","#b6aa69","#a49a5d","#b2a568"]:["#83a65d","#8bac61","#80a15a","#87a75f"];
    rect(X,Y,T,T,greens[hash(x,y)%4]);
    if(type==="path"){
      rect(X,Y,T,T,"#bd9363");rect(X+1,Y+1,22,22,"#caa373");
      for(let i=0;i<5;i++)rect(X+hash(x,y,i)%21,Y+hash(y,x,i+4)%21,2,1,i%2?"#b68d60":"#dbb885");
    }else if(has){
      rect(X+1,Y+1,22,22,p?.wet?"#584030":"#98643f");
      rect(X+2,Y+2,20,2,p?.wet?"#795744":"#b27b4d");
      for(let a=5;a<23;a+=5)rect(X+3,Y+a,18,1,p?.wet?"#473326":"#805130");
      if(p)plant(X,Y,p);
    }else if(type!=="building"){
      for(let i=0;i<3;i++){let a=hash(x,y,i)%20,b=hash(y,x,i+5)%20;rect(X+a,Y+b,2,2,dry?"#95864c":"#71964f");}
      if(!dry&&type==="grass"&&hash(x,y,7)%9===0){rect(X+8,Y+10,2,5,"#52874b");rect(X+7,Y+9,4,2,"#eee0aa");}
    }
  }
  function plant(x,y,p){
    const c=farm.crops[p.type],ripe=p.age>=c.days;
    if(p.type==="cafe"&&(p.age>=2||p.established)){
      rect(x+9,y+11,5,10,"#775035");rect(x+3,y+7,18,10,"#315e3c");
      rect(x+6,y+3,12,15,"#447e49");rect(x+4,y+6,7,6,"#6b9d52");rect(x+13,y+8,7,6,"#568a45");
      if(ripe){for(const [a,b] of [[6,9],[11,5],[15,11],[9,14],[17,7]]){rect(x+a,y+b,3,3,"#b93f35");rect(x+a,y+b,1,1,"#f3a06f");}rect(x+19,y+2,3,3,"#ffe39a");}
      else if(p.age===4){rect(x+7,y+8,3,2,"#f3e9c9");rect(x+14,y+5,3,2,"#fff4d6");}
      return;
    }
    rect(x+8,y+17,9,3,"#503d2e");rect(x+11,y+7,2,12,"#37663c");
    rect(x+6,y+11,6,3,"#69944a");rect(x+13,y+8,5,3,"#477b40");
    if(p.age>0){rect(x+5,y+6,6,4,"#3e7542");rect(x+13,y+5,5,4,"#5c944b");}
    if(ripe){
      if(p.type==="milho"){rect(x+10,y+3,5,12,c.color);rect(x+11,y+4,2,9,"#f6d978");}
      else if(p.type==="mandioca"){rect(x+8,y+13,8,4,c.color);rect(x+10,y+17,4,2,"#a77d50");}
      else{rect(x+5,y+10,7,6,c.color);rect(x+13,y+8,6,7,c.color);rect(x+6,y+10,2,2,"#f3d19a");}
      rect(x+19,y+2,3,3,"#ffe39a");
    }
  }
  function house(x,y,shop){
    const X=x*T,Y=y*T,w=96;
    rect(X+3,Y+57,w-1,16,"#69884d");
    rect(X+4,Y+25,88,43,"#786b54");rect(X+6,Y+25,84,40,shop?"#ead2a1":"#f0e2bd");
    rect(X+6,Y+60,84,5,"#9b8467");rect(X+4,Y+25,4,40,"#c7ad86");
    // Telhado de barro: cumeeira e fileiras de telhas.
    rect(X,Y+17,96,13,"#854332");rect(X+5,Y+10,86,17,"#b85c40");rect(X+12,Y+4,72,13,"#cf7852");rect(X+21,Y,54,5,"#e39a68");
    for(let a=8;a<92;a+=8){rect(X+a,Y+18,2,10,"#984a36");if(a>12&&a<84)rect(X+a,Y+9,2,9,"#ab523c");}
    rect(X,Y+27,96,3,"#683e2c");
    if(!shop){rect(X+12,Y-3,11,15,"#9b6b52");rect(X+10,Y-4,15,3,"#754f3e");}
    const door=shop?X+24:X+48;
    rect(door+4,Y+38,16,27,"#6a4934");rect(door+7,Y+40,10,25,"#92704b");rect(door+15,Y+52,2,2,"#e5c075");
    for(const a of [X+10,X+70]){rect(a,Y+36,13,15,shop?"#674d34":"#56746d");rect(a+2,Y+38,9,11,"#abc5ae");rect(a+6,Y+38,1,11,"#e8e0bd");rect(a+2,Y+43,9,1,"#e8e0bd");}
    if(shop){rect(X+28,Y+30,40,8,"#4d6645");ctx.fillStyle="#fff0c8";ctx.font="bold 6px monospace";ctx.textAlign="center";ctx.fillText("VENDA",X+48,Y+36);}
    else{rect(X+10,Y+55,9,8,"#b57947");rect(X+12,Y+49,5,8,"#54844a");}
    rect(door+1,Y+67,22,4,"#d4b88b");
  }
  function ruralStation(kind,b){
    const X=b.x*T,Y=b.y*T;
    if(kind==="kitchen"){house(b.x,b.y,false);rect(X+25,Y+30,44,8,"#7f5238");ctx.fillStyle="#fff0c8";ctx.font="bold 6px monospace";ctx.textAlign="center";ctx.fillText("COZINHA",X+47,Y+36);return;}
    // Cercado com abrigo de madeira e animais visíveis no terreiro.
    rect(X+2,Y+3,92,66,"#ae9460");rect(X+4,Y+5,88,62,"#c9ac72");
    rect(X+4,Y+3,88,22,kind==="hen"?"#9a5e42":"#806045");rect(X+2,Y+3,92,5,"#654b37");rect(X+7,Y+10,82,2,"#c58a5b");rect(X+6,Y+23,84,6,"#6e5038");
    ctx.fillStyle="#fff0c8";ctx.font="bold 7px monospace";ctx.textAlign="center";ctx.fillText(kind==="hen"?"GALINHEIRO":"CURRAL",X+48,Y+19);
    for(let a=2;a<96;a+=13){rect(X+a,Y+31,3,36,"#85603f");}
    rect(X+2,Y+33,92,2,"#b98a54");rect(X+2,Y+62,92,3,"#91663e");
    s.animals[kind].forEach((animal,i)=>{
      const a=X+10+(i%3)*27, y=Y+37+Math.floor(i/3)*13;
      if(kind==="hen"){rect(a,y+3,11,7,"#f4e5c4");rect(a+8,y,5,6,"#fff4d6");rect(a+9,y-2,3,2,"#bd5141");rect(a+13,y+3,3,2,"#e3aa4c");rect(a+4,y+10,2,3,"#976837");rect(a+8,y+10,2,3,"#976837");}
      else{rect(a,y,17,10,"#eee2c7");rect(a+3,y+1,5,5,"#664e3c");rect(a+13,y+2,7,7,"#fff0d7");rect(a+15,y-2,2,3,"#b09572");rect(a+3,y+10,3,5,"#674d39");rect(a+12,y+10,3,5,"#674d39");}
      if(animal.pending)rect(a+2,y-4,3,3,"#ffe39a");
    });
    const door=(b.door-b.x)*T;rect(X+door+2,Y+59,20,11,"#775338");rect(X+door+5,Y+61,14,3,"#d3a66a");
  }
  function object(x,y,type){
    const X=x*T,Y=y*T;rect(X+3,Y+19,19,4,"#6d884c");
    if(type==="tree"){
      rect(X+10,Y+12,5,10,"#785137");rect(X+12,Y+14,2,8,"#9b7246");
      rect(X+4,Y+3,17,13,"#355f3b");rect(X+7,Y,11,18,"#477942");rect(X+2,Y+6,20,10,"#487d45");rect(X+5,Y+3,9,6,"#74a451");rect(X+15,Y+7,5,5,"#5f934d");
      rect(X+7,Y+10,2,2,"#54374a");rect(X+16,Y+13,2,2,"#54374a");rect(X+12,Y+4,2,2,"#6e4057");
    }else{rect(X+4,Y+11,17,9,"#787c73");rect(X+7,Y+7,12,5,"#a4a49a");rect(X+5,Y+11,12,3,"#b9b9ad");rect(X+17,Y+13,4,6,"#63675e");}
  }
  function person(x,y,face,walking,t){
    const X=x*T,Y=y*T,step=walking?Math.round(Math.sin(t/35)*2):0;
    rect(X+5,Y+20,15,3,"#536b40");rect(X+8,Y+15,4,6+step,"#4d6573");rect(X+13,Y+15,4,6-step,"#4d6573");rect(X+8,Y+20+step,4,2,"#4e392d");rect(X+13,Y+20-step,4,2,"#4e392d");
    rect(X+7,Y+10,11,8,"#b96a43");rect(X+5,Y+11,3,6,"#d1a17a");rect(X+18,Y+11,3,6,"#d1a17a");
    rect(X+8,Y+5,10,7,"#d8ab7f");if(face!=="up"){rect(X+(face==="left"?9:face==="right"?15:10),Y+8,2,1,"#49392b");if(face==="down")rect(X+15,Y+8,2,1,"#49392b");}
    rect(X+4,Y+4,18,3,"#956d3b");rect(X+8,Y+1,10,4,"#d6b46f");rect(X+8,Y+4,10,2,"#9d673a");
  }
  function villageGround(x,y){
    const X=x*T,Y=y*T,stone=farm.villageTerrain(x,y)==="stonepath";
    rect(X,Y,T,T,stone?"#a6a096":["#83a65d","#8bac61","#80a15a"][hash(x,y)%3]);
    if(stone){for(let row=0;row<4;row++)for(let col=0;col<3;col++){
      const a=col*8,b=row*6;rect(X+a+1,Y+b+1,7,5,["#b9b1a3","#c6bdae","#99998e"][hash(x+col,y+row)%3]);
    }}else{rect(X+hash(x,y)%20,Y+hash(y,x)%20,3,2,"#6d914b");}
  }
  function sign(x,y,label){ctx.fillStyle="#fff0c8";ctx.font="bold 7px monospace";ctx.textAlign="center";ctx.fillText(label,x,y);}
  function village(){
    for(let y=0;y<farm.H;y++)for(let x=0;x<farm.W;x++)villageGround(x,y);
    for(const b of farm.villageBuildings){
      if(b.type!=="church"){house(b.x,b.y,b.type==="shop");continue;}
      const X=b.x*T,Y=b.y*T;
      rect(X+5,Y+30,86,63,"#a28b72");rect(X+8,Y+26,80,63,"#f3e5ca");
      rect(X+30,Y+9,36,78,"#f0dfc3");rect(X+26,Y+8,44,8,"#ac6244");rect(X+36,Y+1,24,8,"#cb805a");
      rect(X+46,Y-8,3,12,"#76543b");rect(X+42,Y-4,11,3,"#76543b");
      rect(X+40,Y+20,16,17,"#645345");rect(X+44,Y+25,8,8,"#c5a36d");
      rect(X+34,Y+58,28,31,"#78543d");rect(X+38,Y+54,20,6,"#78543d");
      for(const a of [15,72]){rect(X+a,Y+46,10,18,"#61777b");rect(X+a+4,Y+46,2,18,"#ead7b4");}
      rect(X+4,Y+90,88,4,"#bbb0a0");
    }
    const X=9*T,Y=9*T;
    rect(X+2,Y+2,44,44,"#8b887e");rect(X+5,Y+5,38,38,"#c9bfac");rect(X+9,Y+9,30,30,"#78a9ae");rect(X+18,Y+17,12,12,"#bfb5a3");rect(X+22,Y+12,4,11,"#e7e2cd");
    for(let i=0;i<3;i++){const x=(7+i*2)*T,y=13*T;rect(x+2,y+9,44,13,"#866544");rect(x+4,y+3,40,7,farm.fairDay(s.day)?["#c87554","#d7b565","#789474"][i]:"#b6a78b");rect(x+3,y+3,3,20,"#6c5038");rect(x+42,y+3,3,20,"#6c5038");if(farm.fairDay(s.day)){rect(x+10,y+12,8,5,"#87a653");rect(x+25,y+12,9,5,"#c77b46");}}
    sign(10*T,13*T-3,farm.fairDay(s.day)?"FEIRA ABERTA":"FEIRA SEMANAL");
    for(const p of Object.values(farm.residents)){
      const x=p.x*T,y=p.y*T;rect(x+6,y+19,13,3,"#687449");rect(x+8,y+15,4,7,"#536271");rect(x+13,y+15,4,7,"#536271");
      rect(x+6,y+9,13,9,p.color);rect(x+8,y+3,9,8,"#d5a47e");rect(x+7,y+2,11,3,"#71523e");rect(x+10,y+7,2,1,"#49392b");rect(x+14,y+7,2,1,"#49392b");
      ctx.fillStyle="#29362a";ctx.font="bold 7px monospace";ctx.textAlign="center";ctx.fillText(p.name,x+12,y-2);
    }
    rect(0,8*T+3,23,18,"#997a49");sign(11,8*T+15,"←");
  }
  function render(t=performance.now()){
    if(s.area==="village")village();else{
      for(let y=0;y<farm.H;y++)for(let x=0;x<farm.W;x++)ground(x,y);
      house(2,1,false);
      for(const [kind,b] of Object.entries(farm.stations))ruralStation(kind,b);
      for(const [k,type] of Object.entries(s.objects)){const [x,y]=k.split(",").map(Number);object(x,y,type);}
      rect(19*T,4*T,24,24,"#caa373");rect(19*T+1,4*T+3,22,17,"#997a49");sign(19*T+12,4*T+15,"→");
    }
    const [tx,ty]=farm.target(s);if(tx>=0&&tx<farm.W&&ty>=0&&ty<farm.H){ctx.strokeStyle="#fff0aa";ctx.lineWidth=1;ctx.strokeRect(tx*T+1.5,ty*T+1.5,T-3,T-3);}
    let x=s.x,y=s.y,walking=false;
    if(motion){const progress=Math.min(1,(t-motion.start)/115);x=motion.x+(s.x-motion.x)*progress;y=motion.y+(s.y-motion.y)*progress;walking=progress<1;if(!walking)motion=null;}
    person(x,y,s.face,walking,t);
    const weather=farm.weatherFor(s.day);
    if(weather!=="sun"){
      rect(0,0,canvas.width,canvas.height,weather==="storm"?"rgba(30,44,63,.26)":weather==="rain"?"rgba(47,73,81,.15)":"rgba(70,75,77,.10)");
      if(farm.rainy(weather)){
        for(let i=0;i<(weather==="storm"?90:48);i++){const a=(i*73+17)%canvas.width,b=(i*47+11)%canvas.height;rect(a,b,1,5,"rgba(210,235,247,.55)");rect(a+1,b-2,1,3,"rgba(210,235,247,.4)");}
      }
    }
    if(walking)frame=requestAnimationFrame(render);else frame=0;
  }
  function redraw(){if(frame)cancelAnimationFrame(frame);render();}
  function money(n){return "R$ "+n;}
  const toolKeys=Object.keys(farm.tools);
  for(const [i,k] of toolKeys.entries()){
    const b=document.createElement("button");b.type="button";b.dataset.tool=k;b.innerHTML=`<span>${icons[k]}</span>${farm.tools[k]} <kbd>${i+1}</kbd>`;b.addEventListener("click",()=>selectTool(k));$("tools").append(b);
  }
  for(const [k,c] of Object.entries(farm.crops)){
    const b=document.createElement("button");b.type="button";b.dataset.seed=k;b.innerHTML=`<span>${cropIcons[k]} ${c.name}</span><b>0</b>`;b.addEventListener("click",()=>{if(locked())return;s.seed=k;selectTool("seed");});$("seeds").append(b);
  }
  for(const [k,c] of [...Object.entries(farm.crops),["tonic",{name:"Tônico",price:15,days:null,sale:null}]]){
    const row=document.createElement("div");row.className="shop-row";const desc=document.createElement("span");desc.textContent=k==="cafe"?"Muda de café":c.name;const sub=document.createElement("small");sub.textContent=k==="tonic"?"+50% de energia":`${c.days} dias · venda ${money(c.sale)}${c.regrow?` · rebrota em ${c.regrow} dias`:""}`;desc.append(sub);
    const b=document.createElement("button");b.type="button";b.textContent=`Comprar · ${money(c.price)}`;b.addEventListener("click",()=>shopChange(farm.buy(s,k)));row.append(desc,b);$("shop-items").append(row);
  }
  for(const [k,g] of Object.entries(farm.goods))if(g.price!==undefined){
    const row=document.createElement("div");row.className="shop-row";const desc=document.createElement("span");desc.textContent=g.name;
    const b=button("Comprar · "+money(g.price),()=>shopChange(farm.buy(s,k)));row.append(desc,b);$("shop-items").append(row);
  }
  function button(label,action,disabled=false){
    const b=document.createElement("button");b.type="button";b.textContent=label;b.disabled=disabled;b.addEventListener("click",action);return b;
  }
  let stationKind=null,npcId=null;
  function locked(){return sleeping||["shop","station","npc","fair"].some(id=>$(id).open);}
  function stockRows(){
    $("pantry").replaceChildren();
    for(const [k,g] of Object.entries(farm.goods))if(s.stock[k]){
      const row=document.createElement("div");row.className="stock-row";const label=document.createElement("span");label.textContent=g.name;
      const n=document.createElement("b");n.textContent=s.stock[k];row.append(label,n);$("pantry").append(row);
    }
    if(!$("pantry").children.length)$("pantry").textContent="Despensa vazia.";

    $("animal-count").textContent=s.animals.hen.length+" galinha(s) · "+s.animals.cow.length+" vaca(s)";
    const pending=[...s.animals.hen,...s.animals.cow].reduce((sum,a)=>sum+a.pending,0);
    $("pending-count").textContent=pending?pending+" produto(s) para coletar":"Nenhum produto aguardando coleta";
  }
  function sellRows(){
    $("shop-stock").replaceChildren();
    for(const [k,g] of Object.entries(farm.goods))if(g.sale!==undefined&&s.stock[k]>0){
      const row=document.createElement("div");row.className="shop-row";const label=document.createElement("span");label.textContent=g.name+" · "+s.stock[k]+" un.";
      row.append(label,button("Vender 1 · "+money(g.sale),()=>shopChange(farm.sellGood(s,k))));$("shop-stock").append(row);
    }
    if(!$("shop-stock").children.length)$("shop-stock").textContent="Nenhum produto para vender.";
  }
  function stationChange(msg){$("station-message").textContent=msg;tell(msg);sync();save();}
  function renderStation(){
    if(!stationKind)return;
    $("station-title").textContent=farm.stations[stationKind].name;
    const content=$("station-content");content.replaceChildren();
    if(stationKind==="kitchen"){
      $("station-intro").textContent="Prepare alimentos na hora. Os produtos ficam na despensa e podem ser vendidos na Venda do Seu Zé.";
      for(const [k,recipe] of Object.entries(farm.recipes)){
        const row=document.createElement("div");row.className="shop-row";const label=document.createElement("span");label.textContent=farm.goods[k].name;
        const info=document.createElement("small");info.textContent=Object.entries(recipe.ingredients).map(([id,n])=>n+" × "+farm.goods[id].name+" ("+s.stock[id]+" disponível)").join(" + ")+" · "+recipe.energy+"% energia · venda "+money(farm.goods[k].sale);label.append(info);
        const ready=Object.entries(recipe.ingredients).every(([id,n])=>s.stock[id]>=n)&&s.energy>=recipe.energy;
        row.append(label,button("Preparar",()=>stationChange(farm.craft(s,k)),!ready));content.append(row);
      }
      return;
    }
    const kind=stationKind,d=farm.livestock[kind],group=s.animals[kind];
    $("station-intro").textContent="Alimente e cuide diariamente para receber "+farm.goods[d.product].name.toLowerCase()+" na manhã seguinte. Até 3 produtos ficam aguardando coleta por animal.";
    content.append(button("Comprar "+d.name.toLowerCase()+" · "+money(d.price)+" ("+group.length+"/"+d.capacity+")",()=>stationChange(farm.buyAnimal(s,kind)),group.length>=d.capacity||s.money<d.price));
    group.forEach((a,i)=>{
      const row=document.createElement("div");row.className="animal-row";const title=document.createElement("strong");title.textContent=d.name+" "+(i+1);
      const status=document.createElement("p");status.textContent=(a.fed?"Alimentada":"Com fome")+" · "+(a.cared?"Cuidada":"Precisa de cuidado")+" · "+a.pending+" para coletar";
      const actions=document.createElement("div");actions.className="animal-actions";
      actions.append(button(farm.goods[d.feed].name+" ("+s.stock[d.feed]+")",()=>stationChange(farm.animalAction(s,kind,i,"feed")),a.fed||s.stock[d.feed]<1||s.energy<2));
      if(kind==="hen")actions.append(button("Milho ("+s.stock.milho+")",()=>stationChange(farm.animalAction(s,kind,i,"feed","milho")),a.fed||s.stock.milho<1||s.energy<2));
      actions.append(button("Cuidar · 3%",()=>stationChange(farm.animalAction(s,kind,i,"care")),a.cared||s.energy<3),button("Coletar · 2%",()=>stationChange(farm.animalAction(s,kind,i,"collect")),!a.pending||s.energy<2));
      row.append(title,status,actions);content.append(row);
    });
  }
  function socialRows(){
    $("friends").replaceChildren();
    for(const [id,p] of Object.entries(farm.residents)){
      const row=document.createElement("div");row.className="stock-row";const label=document.createElement("span");label.textContent=p.name;const n=document.createElement("b");n.textContent="♥ "+s.friends[id].points;row.append(label,n);$("friends").append(row);
    }
  }
  function renderNpc(){
    if(!npcId)return;
    const p=farm.residents[npcId],f=s.friends[npcId],o=p.order,status=farm.orderStatus(s,npcId);
    $("npc-title").textContent=p.name;$("npc-role").textContent=p.role+" · amizade "+f.points;
    $("npc-order").textContent=o.qty+" × "+farm.goods[o.item].name+" · recompensa "+money(o.reward)+" · na despensa: "+s.stock[o.item];
    const c=$("npc-actions");c.replaceChildren();
    if(status==="available")c.append(button("Aceitar encomenda",()=>npcChange(farm.acceptOrder(s,npcId))));
    else if(status==="accepted")c.append(button("Entregar encomenda",()=>npcChange(farm.deliverOrder(s,npcId)),s.stock[o.item]<o.qty));
    else c.textContent="Encomenda concluída nesta semana. Volte na próxima!";
  }
  function npcChange(msg){$("npc-message").textContent=msg;tell(msg);sync();save();}
  function fairRows(){
    const c=$("fair-stock");c.replaceChildren();
    for(const [k,g] of Object.entries(farm.goods))if(g.sale!==undefined&&s.stock[k]>0){
      const row=document.createElement("div");row.className="shop-row";const label=document.createElement("span");label.textContent=g.name+" · "+s.stock[k]+" un.";
      row.append(label,button("Vender 1 · "+money(farm.fairPrice(k)),()=>{const msg=farm.fairSell(s,k);$("fair-message").textContent=msg;tell(msg);sync();save();}));c.append(row);
    }
    if(!c.children.length)c.textContent="Nenhum produto para vender.";
  }
  function sync(){
    const cal=farm.calendar(s.day),w=farm.weatherFor(s.day),next=farm.weatherFor(s.day+1);
    $("day").textContent=s.day;$("season").textContent=cal.season==="chuvas"?"Tempo das chuvas":"Tempo da seca";
    $("season-date").textContent=`Ano ${cal.year} · ${cal.date}/14`;$("season-progress").value=cal.date;
    $("weather").textContent=weatherIcons[w]+" "+farm.weatherNames[w];$("forecast").textContent=weatherIcons[next]+" "+farm.weatherNames[next];
    $("weather-tip").textContent=farm.rainy(w)?"A chuva rega as plantações automaticamente.":`Rega manual: ${farm.irrigationCost(s)}% de energia por canteiro.`;
    document.body.dataset.season=cal.season;$("energy").textContent=s.energy;$("energy-bar").value=s.energy;$("money").textContent=money(s.money);$("wood").textContent=s.wood;$("stone").textContent=s.stone;$("shop-money").textContent=money(s.money);
    for(const b of $("tools").querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.tool===s.tool));
    for(const b of $("seeds").querySelectorAll("button")){b.setAttribute("aria-pressed",String(b.dataset.seed===s.seed));b.querySelector("b").textContent=s.seeds[b.dataset.seed];}
    $("area-name").textContent=s.area==="farm"?"● Sítio Deriva":"● Vila Deriva";
    $("area-hint").textContent=s.area==="farm"?"Vila → saída leste":"← Fazenda · Venda ao norte · Feira ao sul";
    $("travel-hint").textContent=s.area==="farm"?"Para a vila: siga a estrada de cima até a seta na borda direita.":"Para voltar à fazenda, atravesse a seta na borda esquerda, na rua central.";
    $("fair-day").textContent=farm.fairDay(s.day)?"Feira aberta hoje!":"Próxima feira em "+(7-s.day%7)+" dia(s).";
    stockRows();socialRows();if($("shop").open)sellRows();if($("station").open)renderStation();if($("npc").open)renderNpc();if($("fair").open)fairRows();
    redraw();
  }
  function selectTool(k){if(locked())return;s.tool=k;tell(`Ferramenta: ${farm.tools[k]}.`);sync();save();}
  function move(face){if(locked())return;const old={x:s.x,y:s.y},area=s.area;if(farm.move(s,face)){if(area!==s.area){motion=null;tell(s.area==="village"?"Bem-vindo à Vila Deriva!":"De volta ao sítio.");sync();save();return;}motion={...old,start:performance.now()};}else motion=null;redraw();save();}
  function shopChange(msg){$("shop-message").textContent=msg;tell(msg);sync();save();}
  function act(){
    if(locked())return;
    const r=farm.action(s);
    if(r.kind==="npc"){npcId=r.id;$("npc-message").textContent="";$("npc-dialogue").textContent=farm.talk(s,npcId);renderNpc();$("npc").showModal();sync();save();return;}
    if(r.kind==="fair"){$("fair-message").textContent="";fairRows();$("fair").showModal();return;}
    if(r.kind==="shop"){$("shop-message").textContent="";sellRows();$("shop").showModal();return;}
    if(Object.hasOwn(farm.stations,r.kind)) {stationKind=r.kind;$("station-message").textContent="";renderStation();$("station").showModal();return;}
    if(r.kind==="sleep"){
      sleeping=true;$("sleep").hidden=false;$("reset").disabled=true;motion=null;
      setTimeout(()=>{const msg=farm.sleep(s);sync();tell(msg);save();$("sleep").hidden=true;$("reset").disabled=false;sleeping=false;},650);return;
    }
    tell(r.message);sync();save();
  }
  $("close-station").addEventListener("click",()=>$("station").close());
  $("station").addEventListener("close",()=>{stationKind=null;});
  $("close-npc").addEventListener("click",()=>$("npc").close());
  $("npc").addEventListener("close",()=>{npcId=null;});
  $("close-fair").addEventListener("click",()=>$("fair").close());
  $("close-shop").addEventListener("click",()=>$("shop").close());
  document.querySelectorAll("[data-sell]").forEach(b=>b.addEventListener("click",()=>shopChange(farm.sell(s,b.dataset.sell))));
  document.querySelectorAll("[data-move]").forEach(b=>b.addEventListener("click",()=>move(b.dataset.move)));
  $("act").addEventListener("click",act);
  $("reset").addEventListener("click",()=>{if(locked()||!confirm("Recomeçar a Fazenda Deriva? O progresso desta versão será substituído."))return;s=farm.fresh();motion=null;sync();tell("Uma nova história começa na roça.");save();});
  const dirs={arrowup:"up",w:"up",arrowdown:"down",s:"down",arrowleft:"left",a:"left",arrowright:"right",d:"right"};
  window.addEventListener("keydown",e=>{if(locked()||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(Object.hasOwn(dirs,k)){e.preventDefault();move(dirs[k]);}else if(k===" "){e.preventDefault();if(!e.repeat)act();}else if(/^[1-6]$/.test(k)){e.preventDefault();selectTool(toolKeys[Number(k)-1]);}});
  sync();if(loadNotice)tell(loadNotice);save();
})();
