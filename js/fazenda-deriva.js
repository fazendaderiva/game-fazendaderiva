import { createFarm } from "./farm.js?v=0.5.1";
import { createRenderer } from "./renderer.js?v=0.5.1";
import { createControls } from "./controls.js?v=0.5.1";
import { button, money, tradeRow, refreshRegion, createDialogs, createFullscreen } from "./ui.js?v=0.5.1";
// Canvas, controles e persistência da Fazenda Deriva.
(function boot(){
  const farm=createFarm(),$=id=>document.getElementById(id),canvas=$("world");
  const SAVE="fazendaDeriva:v5",PREVIOUS="fazendaDeriva:v4",THIRD="fazendaDeriva:v3",SECOND="fazendaDeriva:v2",OLD="meuStardewSaveV2";
  const renderer=createRenderer({canvas,farm,reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches??false});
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
  function updateContext(){
    const i=farm.interaction(s),bubble=$("world-bubble");
    $("action-hint").textContent=i?i.label:"Explore o cenário";
    $("act").textContent=i?i.label+" · E":"Agir · E";
    if(!i){bubble.hidden=true;return;}
    const anchor=renderer.anchor(i.x,i.y);
    if(!anchor||anchor.x<0||anchor.x>canvas.width||anchor.y<0||anchor.y>canvas.height){bubble.hidden=true;return;}
    bubble.textContent=i.kind==="npc"&&dialogs.active()==="npc"?$("npc-dialogue").textContent:i.label;
    bubble.style.left=Math.max(15,Math.min(85,anchor.x/canvas.width*100))+"%";
    bubble.style.top=Math.max(15,Math.min(96,anchor.y/canvas.height*100))+"%";
    bubble.hidden=false;
  }
  function render(t=performance.now()){
    const walking=renderer.draw(s,motion,t);updateContext();
    if(walking)frame=requestAnimationFrame(render);else{motion=null;frame=0;}
  }
  function redraw(){if(frame)cancelAnimationFrame(frame);render();}
  const toolKeys=Object.keys(farm.tools);
  for(const [i,k] of toolKeys.entries()){
    const b=document.createElement("button");b.type="button";b.dataset.tool=k;b.innerHTML=`<span>${icons[k]}</span>${farm.tools[k]} <kbd>${i+1}</kbd>`;b.addEventListener("click",()=>selectTool(k));$("tools").append(b);
  }
  for(const [k,c] of Object.entries(farm.crops)){
    const b=document.createElement("button");b.type="button";b.dataset.seed=k;b.innerHTML=`<span>${cropIcons[k]} ${c.name}</span><b>0</b>`;b.addEventListener("click",()=>{if(locked())return;s.seed=k;selectTool("seed");});$("seeds").append(b);
  }
  let stationKind=null,npcId=null;
  const dialogs=createDialogs({ids:["shop","station","npc","fair"],onOpen:()=>controls.clear()});
  function locked(){return sleeping||dialogs.locked();}
  function buyRows(){
    refreshRegion($("shop-items"),container=>{
      for(const [k,c] of [...Object.entries(farm.crops),...Object.entries(farm.goods).filter(([,g])=>g.price!==undefined),["tonic",{name:"Tônico",price:15}]]){
        const label=k==="cafe"?"Muda de café":c.name,description=k==="tonic"?"+50% energia":c.days?`${c.days} dias · venda ${money(c.sale)}${c.regrow?` · rebrota ${c.regrow} dias`:""}`:"Insumo";
        container.append(tradeRow({id:"buy:"+k,label,description,unitPrice:farm.purchasePrice(k),max:farm.maxBuy(s,k),verb:"Comprar",quantity:k!=="tonic",run:n=>shopChange(farm.buy(s,k,n))}));
      }
    });
  }
  function marketRows(id,isFair=false){
    refreshRegion($(id),container=>{
      for(const [k,g] of Object.entries(farm.goods))if(g.sale!==undefined&&s.stock[k]>0){
        const unitPrice=isFair?farm.fairPrice(k):g.sale;
        container.append(tradeRow({id:id+":"+k,label:g.name,description:s.stock[k]+" disponíveis · "+money(unitPrice)+"/un.",unitPrice,max:s.stock[k],verb:"Vender",run:n=>{const msg=isFair?farm.fairSell(s,k,n):farm.sellGood(s,k,n);change(isFair?"fair":"shop",msg);}}));
      }
      if(!isFair)for(const [k,label,unitPrice] of [["wood","Madeira",3],["stone","Pedra",4]])if(s[k]>0)container.append(tradeRow({id:id+":"+k,label,description:s[k]+" disponíveis",unitPrice,max:s[k],verb:"Vender",run:n=>shopChange(farm.sell(s,k,n))}));
      if(!container.children.length)container.textContent="Nenhum produto para vender.";
    });
  }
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
  function change(id,msg){$(id+"-message").textContent=msg;tell(msg);sync();save();}
  const shopChange=msg=>change("shop",msg),stationChange=msg=>change("station",msg),npcChange=msg=>change("npc",msg);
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
    stockRows();socialRows();
    const active=dialogs.active();if(active==="shop"){buyRows();marketRows("shop-stock");}if(active==="station")renderStation();if(active==="npc")renderNpc();if(active==="fair")marketRows("fair-stock",true);
    renderer.invalidate();redraw();
  }
  function selectTool(k){if(locked())return;s.tool=k;tell(`Ferramenta: ${farm.tools[k]}.`);sync();save();}
  function move(face){if(locked())return;const old={x:s.x,y:s.y},area=s.area;if(farm.move(s,face)){if(area!==s.area){motion=null;tell(s.area==="village"?"Bem-vindo à Vila Deriva!":"De volta ao sítio.");sync();save();return;}motion={...old,start:performance.now()};}else motion=null;redraw();save();}
  function act(){
    if(locked())return;
    const r=farm.action(s);
    if(r.kind==="travel"){motion=null;tell(s.area==="village"?"Bem-vindo à Vila Deriva!":"De volta ao sítio.");sync();save();return;}
    if(r.kind==="npc"){npcId=r.id;dialogs.open("npc",()=>{$("npc-message").textContent="";$("npc-dialogue").textContent=farm.talk(s,npcId);$("npc-portrait").style.background=farm.residents[npcId].color;renderNpc();});sync();save();return;}
    if(r.kind==="fair"){dialogs.open("fair",()=>{$("fair-message").textContent="";marketRows("fair-stock",true);});return;}
    if(r.kind==="shop"){dialogs.open("shop",()=>{$("shop-message").textContent="";buyRows();marketRows("shop-stock");});return;}
    if(Object.hasOwn(farm.stations,r.kind)){stationKind=r.kind;dialogs.open("station",()=>{$("station-message").textContent="";renderStation();});return;}
    if(r.kind==="sleep"){
      sleeping=true;controls.clear();$("sleep").hidden=false;$("reset").disabled=true;motion=null;
      setTimeout(()=>{const msg=farm.sleep(s);sync();tell(msg);save();$("sleep").hidden=true;$("reset").disabled=false;sleeping=false;},650);return;
    }
    tell(r.message);sync();save();
  }
  $("npc").addEventListener("close",()=>{npcId=null;redraw();});
  $("station").addEventListener("close",()=>{stationKind=null;});
  $("act").addEventListener("click",act);
  $("reset").addEventListener("click",()=>{if(locked()||!confirm("Recomeçar a Fazenda Deriva? O progresso desta versão será substituído."))return;controls.clear();s=farm.fresh();motion=null;sync();tell("Uma nova história começa na roça.");save();});
  function toggleView(){renderer.setMode(renderer.getMode()==="follow"?"overview":"follow");$("view-mode").textContent=renderer.getMode()==="follow"?"Visão geral":"Seguir jogador";$("view-mode").setAttribute("aria-pressed",String(renderer.getMode()==="overview"));redraw();}
  $("view-mode").addEventListener("click",toggleView);
  const fullscreen=createFullscreen($("game-shell"),$("fullscreen"),()=>redraw());
  const controls=createControls({move,act,selectTool:index=>selectTool(toolKeys[index]),locked,onFullscreen:()=>fullscreen.toggle(),onView:toggleView});
  sync();if(loadNotice)tell(loadNotice);save();
})();
