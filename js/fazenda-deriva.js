import { LEGACY_SAVE,LOPES_SAVE,territoryFromQuery,loadLopesRelease,loadLegacyRelease } from "./release-state.js?v=0.8.3";
import { destinations,planDestination,nearbyPlace,ambientAt,paceMs,walkPaces } from "./territory-guide.js?v=0.8.3";
import { createFarm } from "./farm.js?v=0.8.3";
import { createNeighborsFarm,parseNeighborsImport } from "./neighbors-world.js?v=0.8.3";
import { createRenderer } from "./renderer.js?v=0.8.3";
import { createControls } from "./controls.js?v=0.8.3";
import { button, money, tradeRow, refreshRegion, createDialogs, createFullscreen } from "./ui.js?v=0.8.3";
import { createAudio } from "./audio.js?v=0.8.3";
import { effectFor, effectProgress } from "./effects.js?v=0.8.3";
import { drawPortrait } from "./sprites.js?v=0.8.3";
import { TICK_MS } from "./clock.js?v=0.8.3";
import { createTypewriter } from "./dialogue.js?v=0.8.3";
import { planClick, stillMatches } from "./navigation.js?v=0.8.3";
import { inventorySlots, journalSummary, createMinimapRenderer } from "./overview.js?v=0.8.3";
import { exportSave, parseSave, commitImport, readPreference, writePreference, MAX_BACKUP_BYTES } from "./persistence.js?v=0.8.3";
// Orquestração, controles e persistência da Fazenda Deriva.
(function boot(){
  const isLopes=territoryFromQuery(window.location.search)==="lopes";
  const farm=isLopes?createNeighborsFarm():createFarm(),$=id=>document.getElementById(id),canvas=$("world");
  $("lopes-notice").hidden=!isLopes;$("legacy-notice").hidden=isLopes;$("copy-legacy").hidden=!isLopes;
  if(!isLopes){$("game-version").textContent=" / modo legado";$("game-subtitle").textContent="Fundamentos do território · mapa 0.6.3";document.title="Fazenda Deriva — modo legado";$("schema-note").textContent="Save legado v7, separado dos Lopes. Importa apenas v7 válido.";}else $("schema-note").textContent="Save v13. Importa v13 e converte cópias validadas de v12/v11/v10/v9/v8/v7. O progresso legado não é alterado."
  const SAVE=isLopes?LOPES_SAVE:LEGACY_SAVE;
  const reducedMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches??false;
  const renderer=createRenderer({canvas,farm,reducedMotion});
  const AUDIO_PREF="fazendaDeriva:audio",TEXT_PREF="fazendaDeriva:instantText",VIEW_PREF="fazendaDeriva:camera",BACKUP=SAVE+":before-import";
  let soundEnabled=false;try{soundEnabled=localStorage.getItem(AUDIO_PREF)==="on";}catch{}
  const PACE_PREF="fazendaDeriva:walkPace";let pace=readPreference(localStorage,PACE_PREF,"normal",Object.keys(walkPaces));
  const audio=createAudio({enabled:soundEnabled});
  function audioButton(){const b=$("audio-toggle");b.disabled=!audio.supported();b.textContent=!audio.supported()?"Áudio indisponível":audio.isEnabled()?"Som: ligado":"Som: desligado";b.setAttribute("aria-pressed",String(audio.isEnabled()));}
  function syncAudio(){const ambient=ambientAt(farm,s);audio.setEnvironment({rainy:ambient==="rain",water:isLopes&&ambient==="water",visible:!document.hidden});}
  function sound(id){audio.play(id);}

  const weatherIcons={sun:"☀️",cloud:"☁️",rain:"🌧️",storm:"⛈️"};
  const icons={hoe:"⛏",seed:"🌱",water:"💧",axe:"🪓",pick:"⛏",hand:"✋"};
  const cropIcons={milho:"🌽",feijao:"🫘",tomate:"🍅",abobora:"🎃",mandioca:"🌿",cafe:"☕"};
  let loadNotice="",storageFailed=false,saveBlocked=false;
  function load(){
    try{const result=isLopes?loadLopesRelease(localStorage,farm):loadLegacyRelease(localStorage,farm);loadNotice=result.notice;saveBlocked=result.blocked;return result.state;}
    catch{saveBlocked=true;loadNotice="Armazenamento indisponível. Gravação automática suspensa.";return farm.fresh();}
  }
  let s=load(),sleeping=false,frame=0,motion=null,effect=null,lastFrame=-Infinity,contextText=null;
  let feedbackTimer=0;
  function hideFeedback(){$("feedback")?.classList.remove("is-visible");}
  function tell(msg){$("message").textContent=msg;const box=$("feedback");if(box){box.classList.add("is-visible");clearTimeout(feedbackTimer);feedbackTimer=setTimeout(hideFeedback,4200);}}
  feedbackTimer=setTimeout(hideFeedback,4200);
  function save(){if(saveBlocked)return;try{localStorage.setItem(SAVE,JSON.stringify(s));storageFailed=false;}catch{if(!storageFailed){storageFailed=true;tell("Não foi possível salvar neste navegador. O progresso pode ser perdido.");}}}
  function updateContext(){
    const i=farm.interaction(s),bubble=$("world-bubble");
    const label=i?i.label:"Explore o cenário";
    if(label!==contextText){$("action-hint").textContent=label;$("act").textContent=i?i.label+" · E":"Agir · E";contextText=label;}
    if(!i){bubble.hidden=true;return;}
    const anchor=renderer.anchor(i.x,i.y);
    if(!anchor||anchor.x<0||anchor.x>canvas.width||anchor.y<0||anchor.y>canvas.height){bubble.hidden=true;return;}
    const speech=i.kind==="npc"&&dialogs.active()==="npc"?$("npc-dialogue").textContent:i.label;
    if(bubble.textContent!==speech)bubble.textContent=speech;
    bubble.style.left=Math.max(15,Math.min(85,anchor.x/canvas.width*100))+"%";
    bubble.style.top=Math.max(15,Math.min(96,anchor.y/canvas.height*100))+"%";
    bubble.hidden=false;
  }
  function schedule(){if(!frame&&!document.hidden&&!reducedMotion)frame=requestAnimationFrame(t=>{frame=0;render(t,false);});}
  function render(t=performance.now(),force=true){
    if(document.hidden)return;
    if(!force&&!motion&&!effect&&t-lastFrame<66){schedule();return;}
    if(effect&&effectProgress(effect,t)>=1)effect=null;
    const walking=renderer.draw(s,motion,t,effect);lastFrame=t;updateContext();
    if(!walking)motion=null;
    schedule();
  }
  function redraw(){if(frame)cancelAnimationFrame(frame);frame=0;render();}
  function startEffect(interaction,energyBefore){
    effect=effectFor(interaction,{energyBefore,energyAfter:s.energy,now:performance.now()});
    if(effect)sound(effect.sound);
  }
  function arrived(){cancelRoute();controls.clear();motion=null;startEffect({kind:"travel"},s.energy);tell("Você chegou: "+areaName()+".");sync();save();}

  const toolKeys=Object.keys(farm.tools);
  for(const [i,k] of toolKeys.entries()){
    const b=document.createElement("button");b.type="button";b.dataset.tool=k;b.innerHTML=`<span>${icons[k]}</span>${farm.tools[k]} <kbd>${i+1}</kbd>`;b.addEventListener("click",()=>selectTool(k));$("tools").append(b);
  }
  for(const [k,c] of Object.entries(farm.crops)){
    const b=document.createElement("button");b.type="button";b.dataset.seed=k;b.innerHTML=`<span>${cropIcons[k]} ${c.name}</span><b>0</b>`;b.addEventListener("click",()=>{if(locked())return;s.seed=k;selectTool("seed");});$("seeds").append(b);
  }
  let stationKind=null,npcId=null,conversation=null;
  const typewriter=createTypewriter({instant:reducedMotion,write:text=>{$("npc-dialogue").textContent=text;updateContext();}});
  const dialogs=createDialogs({ids:["shop","station","npc","fair","journal","festival","inventory","settings","producer","project","help"],onOpen:()=>{cancelRoute();controls.clear();}});
  function locked(){return sleeping||dialogs.locked();}
  let producerId=null,projectId=null;
  function projectRows(){
    const q=farm.projects?.status(s,projectId);if(!q)return;
    $("project-title").textContent=q.name;$("project-intro").textContent=q.description;
    $("project-status").textContent=q.complete?"Restaurado no dia "+q.completedDay:"Etapa "+(q.index+1)+" de "+q.rows.length+" · "+q.phase+(q.awaitingDay?" · Metas reunidas. A próxima etapa começa após a virada do dia"+(q.minimumRemaining>1?" (mínimo "+q.minimumRemaining+" dias)":"")+".":" · O mutirão continua mesmo sem sua ajuda.");
    const rows=$("project-rows");rows.replaceChildren();
    for(const phase of q.rows){const section=document.createElement("section"),h=document.createElement("h3");h.textContent=phase.name+(phase.completedDay?" · concluída no dia "+phase.completedDay:"");section.append(h);
      for(const r of phase.resources){const p=document.createElement("p"),bar=document.createElement("progress");p.textContent=r.label+": "+r.total+"/"+r.goal+" · comunidade "+r.community+" · você "+r.player;bar.max=r.goal;bar.value=r.total;bar.setAttribute("aria-label",phase.name+" — "+r.label);section.append(p,bar);}rows.append(section);}
    const c=$("project-actions");
    refreshRegion(c,container=>{if(!q.complete){for(const a of q.actions){
      const row=document.createElement("div"),info=document.createElement("small"),b=button(a.id==="labor"?"Trabalhar · "+a.cost+"% energia":a.id==="money"?"Contribuir · "+money(a.cost):"Compartilhar "+a.amount+" "+a.label.toLowerCase(),()=>perform("project",()=>farm.projects.contribute(s,q.id,a.id)),!a.available);
      b.dataset.focus="project:"+a.id;info.textContent=a.reason||("Disponível: "+a.have+(a.id==="labor"?"% energia":""));row.append(b,info);container.append(row);
    }}else container.textContent="A obra foi concluída. O mural guarda o registro coletivo.";});
    const people=$("project-people");people.replaceChildren();
    for(const p of q.participants){const row=document.createElement("p");row.textContent=p.name+" · "+(p.resources.length?p.resources.map(r=>r.label+": "+r.total).join(" · "):"participação prevista");people.append(row);}
  }
  $("project").addEventListener("close",()=>{projectId=null;});
  function producerRows(){
    const p=farm.producers?.profiles.find(p=>p.id===producerId);if(!p)return;
    const f=s.producers.farms[p.id];$("producer-title").textContent=p.name;
    $("producer-intro").textContent=p.role+" · estoque próprio · caixa "+money(f.cash)+" · seu saldo "+money(s.money);
    $("producer-report").textContent="Último ciclo: "+f.last.produced+" produzidos · "+f.last.received+" insumos recebidos de vizinhos · "+f.last.wholesale+" vendidos à demanda regional.";
    refreshRegion($("producer-items"),c=>{if(!farm.producers.atMarket(s,p.id)){c.textContent="Para negociar produtos, visite o balcão na propriedade.";return;}for(const q of farm.producers.quotes(s,p.id)){
      c.append(tradeRow({id:p.id+":"+q.side+":"+q.item,label:farm.goods[q.item].name,description:q.side==="buy"?q.available+" disponíveis":"Recebe até "+q.available+" no depósito",unitPrice:q.price,max:q.max,verb:q.side==="buy"?"Comprar":"Vender",run:n=>perform("producer",()=>farm.producers.trade(s,p.id,q.side,q.item,n))}));
    }});
    const social=$("producer-social");social.replaceChildren();social.hidden=!farm.neighbors;
    if(farm.neighbors){
      const c=farm.neighbors.context(s,p.id),h=document.createElement("h3"),status=document.createElement("p");h.textContent="Prosa e partilha · "+c.position.name;status.textContent="Vínculo: "+c.points+" · "+farm.map(c.position.area).name+(c.local?" · Aqui agora":" · Encontre o vizinho neste local");social.append(h,status);
      if(c.local){
        const line=document.createElement("p");line.textContent=c.line;social.append(line,button("Prosear",()=>perform("producer",()=>farm.neighbors.talk(s,p.id)),!c.canTalk));
        for(const item of c.gifts)social.append(button("Compartilhar 1 "+farm.goods[item].name,()=>perform("producer",()=>farm.neighbors.gift(s,p.id,item))));
        const share=document.createElement("p");share.className="small-note";share.textContent=c.shareReason;social.append(share);
        if(c.canShare)social.append(button("Aceitar excedente · "+farm.goods[c.shareItem].name,()=>perform("producer",()=>farm.neighbors.receive(s,p.id))));
      }
    }
  }
  $("producer").addEventListener("close",()=>{producerId=null;});
  function buyRows(){
    refreshRegion($("shop-items"),container=>{
      for(const [k,c] of [...Object.entries(farm.crops),...Object.entries(farm.goods).filter(([,g])=>g.price!==undefined),["tonic",{name:"Tônico",price:15}]]){
        const label=k==="cafe"?"Muda de café":c.name,description=k==="tonic"?"+50% energia":c.days?`${c.days} dias · venda ${money(c.sale)}${c.regrow?` · rebrota ${c.regrow} dias`:""}`:"Insumo";
        container.append(tradeRow({id:"buy:"+k,label,description,unitPrice:farm.purchasePrice(k),max:farm.maxBuy(s,k),verb:"Comprar",quantity:k!=="tonic",run:n=>perform("shop",()=>farm.buy(s,k,n))}));
      }
    });
  }
  function marketRows(id,isFair=false){
    refreshRegion($(id),container=>{
      for(const [k,g] of Object.entries(farm.goods))if(g.sale!==undefined&&s.stock[k]>0){
        const unitPrice=isFair?farm.fairPrice(k):g.sale;
        container.append(tradeRow({id:id+":"+k,label:g.name,description:s.stock[k]+" disponíveis · "+money(unitPrice)+"/un.",unitPrice,max:s.stock[k],verb:"Vender",run:n=>perform(isFair?"fair":"shop",()=>isFair?farm.fairSell(s,k,n):farm.sellGood(s,k,n))}));
      }
      if(!isFair)for(const [k,label,unitPrice] of [["wood","Madeira",3],["stone","Pedra",4]])if(s[k]>0)container.append(tradeRow({id:id+":"+k,label,description:s[k]+" disponíveis",unitPrice,max:s[k],verb:"Vender",run:n=>perform("shop",()=>farm.sell(s,k,n))}));
      if(!container.children.length)container.textContent="Nenhum produto para vender.";
    });
  }
  function inventoryRows(){
    refreshRegion($("inventory-slots"),c=>{
      for(const [group,title] of [["seed","Sementes e mudas"],["stock","Despensa"],["material","Materiais"]]){
        const heading=document.createElement("h3");heading.textContent=title;c.append(heading);
        const grid=document.createElement("div");grid.className="inventory-grid";
        for(const slot of inventorySlots(farm,s).filter(x=>x.group===group)){
          const el=document.createElement(group==="seed"?"button":"div");el.className="inventory-slot";
          if(!slot.qty)el.classList.add("empty-slot");
          const icon=document.createElement("span");icon.className="item-icon";icon.textContent=slot.icon;icon.setAttribute("aria-hidden","true");
          const name=document.createElement("span");name.textContent=slot.name;
          const n=document.createElement("b");n.textContent=slot.qty;
          el.append(icon,name,n);
          if(group==="seed"){el.type="button";el.dataset.focus=slot.id;el.setAttribute("aria-pressed",String(slot.selected));el.setAttribute("aria-label",slot.name+": "+slot.qty+"; selecionar");el.addEventListener("click",()=>{s.seed=slot.item;s.tool="seed";tell("Semente selecionada: "+slot.name);sync();save();});}
          grid.append(el);
        }
        c.append(grid);
      }
    });
  }
  const minimapRenderer=createMinimapRenderer($("minimap"),farm);
  let guideArea=null,lastNearby=null;
  function updateGuide(){
    const section=$("territory-guide"),select=$("guide-destination");section.hidden=!isLopes;
    if(!isLopes)return;
    const place=nearbyPlace(farm,s),label=farm.isRoom(s.area)?"Você está em "+areaName():place?"Próximo de: "+place.name:"Explorando "+areaName();if(label!==lastNearby){$("nearby-place").textContent=label;lastNearby=label;}
    if(guideArea!==s.area){guideArea=s.area;select.replaceChildren();const groups=new Map();for(const d of destinations(farm,s)){if(!groups.has(d.group)){const g=document.createElement("optgroup");g.label=d.group;groups.set(d.group,g);select.append(g);}const o=document.createElement("option");o.value=d.id;o.textContent=d.name;groups.get(d.group).append(o);}select.disabled=!select.options.length;$("guide-go").disabled=select.disabled;}
  }
  function updateMinimap(){
    const m=minimapRenderer.draw(s);updateGuide();
    $("minimap-position").textContent=areaName()+" · "+s.x+", "+s.y;
    $("minimap").setAttribute("aria-label","Minimapa de "+areaName()+". Você em "+s.x+", "+s.y+". "+m.markers.filter(p=>p.kind!=="player").map(p=>p.name+" ("+p.x+", "+p.y+")").join("; "));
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
  function perform(id,operation){const before=JSON.stringify(s),msg=operation();if(JSON.stringify(s)!==before)sound("confirm");change(id,msg);}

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
        row.append(label,button("Preparar",()=>perform("station",()=>farm.craft(s,k)),!ready));content.append(row);
      }
      return;
    }
    const kind=stationKind,d=farm.livestock[kind],group=s.animals[kind];
    $("station-intro").textContent="Alimente e cuide diariamente para receber "+farm.goods[d.product].name.toLowerCase()+" na manhã seguinte. Até 3 produtos ficam aguardando coleta por animal.";
    content.append(button("Comprar "+d.name.toLowerCase()+" · "+money(d.price)+" ("+group.length+"/"+d.capacity+")",()=>perform("station",()=>farm.buyAnimal(s,kind)),group.length>=d.capacity||s.money<d.price));
    group.forEach((a,i)=>{
      const row=document.createElement("div");row.className="animal-row";const title=document.createElement("strong");title.textContent=d.name+" "+(i+1);
      const status=document.createElement("p");status.textContent=(a.fed?"Alimentada":"Com fome")+" · "+(a.cared?"Cuidada":"Precisa de cuidado")+" · "+a.pending+" para coletar";
      const actions=document.createElement("div");actions.className="animal-actions";
      actions.append(button(farm.goods[d.feed].name+" ("+s.stock[d.feed]+")",()=>perform("station",()=>farm.animalAction(s,kind,i,"feed")),a.fed||s.stock[d.feed]<1||s.energy<2));
      if(kind==="hen")actions.append(button("Milho ("+s.stock.milho+")",()=>perform("station",()=>farm.animalAction(s,kind,i,"feed","milho")),a.fed||s.stock.milho<1||s.energy<2));
      actions.append(button("Cuidar · 3%",()=>perform("station",()=>farm.animalAction(s,kind,i,"care")),a.cared||s.energy<3),button("Coletar · 2%",()=>perform("station",()=>farm.animalAction(s,kind,i,"collect")),!a.pending||s.energy<2));
      row.append(title,status,actions);content.append(row);
    });
  }
  function socialRows(){
    $("friends").replaceChildren();
    for(const [id,p] of Object.entries(farm.residents)){
      const row=document.createElement("div");row.className="stock-row";const label=document.createElement("span");label.textContent=p.name;const n=document.createElement("b");n.textContent="♥ "+s.friends[id].points;row.append(label,n);$("friends").append(row);
    }
  }
  function areaName(){return farm.map(s.area).name;}
  function journalRows(){
    const summary=journalSummary(farm,s);
    const tasks=$("journal-orders");tasks.replaceChildren();
    for(const o of summary.orders){
      const p=document.createElement("p");p.textContent=o.name+" · "+o.qty+" × "+o.item+" · "+({available:"Disponível",accepted:o.have>=o.qty?"Pronta para entregar":"Em andamento ("+o.have+"/"+o.qty+")",done:"Concluída"}[o.status])+" · "+money(o.reward);tasks.append(p);
    }
    const events=$("journal-events");events.replaceChildren();
    for(const e of summary.events){const p=document.createElement("p");p.textContent=e.name+" · "+(e.inDays===0?"Hoje":"Em "+e.inDays+" dia(s)")+(e.complete?" · participação registrada":"");events.append(p);}
    const natureList=$("journal-nature");natureList.replaceChildren();natureList.hidden=!farm.nature;
    if(farm.nature){const h=document.createElement("h3");h.textContent="Caderno de campo · "+s.nature.seen.length+"/"+farm.nature.nodes.filter(n=>n.kind==="observe").length+" descobertas";natureList.append(h);for(const n of farm.nature.nodes.filter(n=>n.kind==="observe")){const p=document.createElement("p");p.textContent=s.nature.seen.includes(n.id)?n.name+" — "+n.text:"Descoberta por registrar · "+n.name;natureList.append(p);}const p=document.createElement("p");p.textContent="Use Mãos para coletar ou pescar. Respeite os dias de renovação; a pesca pausa durante temporais.";natureList.append(p);}
    const network=$("journal-producers");network.replaceChildren();network.hidden=!farm.producers;
    if(farm.producers){const h=document.createElement("h3");h.textContent="Rede de vizinhos";network.append(h);for(const p of farm.producers.profiles){const f=s.producers.farms[p.id],row=document.createElement("p");row.textContent=p.name+" · "+Object.entries(f.stock).map(([k,n])=>farm.goods[k].name+": "+n).join(" · ")+" · último ciclo: "+f.last.produced+" produzidos";network.append(row);}
      if(farm.neighbors){const title=document.createElement("h3");title.textContent="Prosa e ajuda entre vizinhos";network.append(title);for(const d of farm.neighbors.definitions){const pos=farm.neighbors.position(s,d.id),r=s.neighbors.people[d.id],row=document.createElement("p");row.textContent=d.name+" · "+farm.map(pos.area).name+" · vínculo "+r.points+" · encontros à tarde nos dias "+d.visit.days.join(", ")+" do ciclo semanal";network.append(row);if(d.aid){const a=s.neighbors.aid[d.id],aid=document.createElement("p");aid.textContent="Ajuda de "+d.name+" a "+farm.neighbors.position(s,d.aid.to).name+": "+a.total+" "+farm.goods[d.aid.item].name+(a.lastDay?" · última partilha no dia "+a.lastDay:" · ainda sem partilha");network.append(aid);}}}
    }
    const projects=$("journal-projects");projects.replaceChildren();projects.hidden=!farm.projects;
    if(farm.projects){const h=document.createElement("h3");h.textContent="Mutirões e projetos comunitários";projects.append(h);for(const d of farm.projects.definitions){const q=farm.projects.status(s,d.id),p=document.createElement("p");const phase=q.rows[q.index];p.textContent=q.name+" · "+q.phase+(q.complete?" no dia "+q.completedDay:" · "+farm.map(q.area).name+" · "+phase.resources.filter(r=>r.total===r.goal).length+"/"+phase.resources.length+" metas atendidas"+(q.awaitingDay?" · aguarde a virada do dia":" · procure o mural"));projects.append(p);}}
    const list=$("journal-content");list.replaceChildren();
    $("journal-progress").textContent=s.story.memories.length+" de "+Object.keys(farm.memories).length+" memórias descobertas";
    for(const [id,m] of Object.entries(farm.memories)){
      const article=document.createElement("article");article.className="memory-entry";
      const title=document.createElement("h3"),p=document.createElement("p");const known=s.story.memories.includes(id);
      title.textContent=known?m.title:"Memória por descobrir";p.textContent=known?m.text:id==="letter"?"Explore a casa do sítio.":id==="chapel"?"Visite a igreja.":id==="festa"?"Participe da festa de São João.":"Cultive suas amizades na vila.";
      article.append(title,p);list.append(article);
    }
  }
  function openJournal(){dialogs.open("journal",journalRows);}
  function festivalRows(){
    $("festival-status").textContent=s.story.festivalYear===farm.yearOf(s.day)?"Você já contribuiu com a festa deste ano.":"Traga milho ou broa para compartilhar. A feira continua aberta hoje.";
    const c=$("festival-actions");c.replaceChildren();
    for(const id of ["milho","broa"])c.append(button("Compartilhar "+farm.goods[id].name+" ("+s.stock[id]+")",()=>perform("festival",()=>farm.celebrate(s,id)),s.story.festivalYear===farm.yearOf(s.day)||s.stock[id]<1));
  }
  function renderGifts(){
    const c=$("npc-gifts");c.replaceChildren();
    if(s.story.lastGift[npcId]===s.day){c.textContent="Presente de hoje já entregue.";return;}
    const select=document.createElement("select");select.setAttribute("aria-label","Escolher presente");
    for(const [id,g] of Object.entries(farm.goods))if(g.sale!==undefined&&s.stock[id]>0){const opt=document.createElement("option");opt.value=id;opt.textContent=g.name+" ("+s.stock[id]+")";select.append(opt);}
    if(!select.children.length){c.textContent="Nenhum produto disponível para presentear.";return;}
    c.append(select,button("Presentear",()=>perform("npc",()=>farm.gift(s,npcId,select.value))));
  }
  function showSpeech(text,animate=true){typewriter.show(text,animate&&!$("npc-instant").checked);}
  function conversationRows(){
    const c=$("npc-choices");c.replaceChildren();
    if(!conversation)return;
    const node=conversation.node();
    node.choices.forEach((choice,i)=>c.append(button(choice.label,()=>{if(conversation.choose(i)){showSpeech(conversation.node().text);conversationRows();sound("talk");save();}})));
  }
  function startConversation(id){conversation=farm.openConversation(s,id);showSpeech(conversation.node().text);conversationRows();}
  function renderClock(){ $("clock").textContent=farm.clockLabel(s.clock.minute);$("day-period").textContent=farm.periodLabel(s.clock.minute); }
  function renderNpc(){
    if(!npcId)return;
    const p=farm.residents[npcId],f=s.friends[npcId],o=p.order,status=farm.orderStatus(s,npcId);
    $("npc-title").textContent=p.name;$("npc-role").textContent=p.role+" · amizade "+f.points;
    $("npc-order").textContent=o.qty+" × "+farm.goods[o.item].name+" · recompensa "+money(o.reward)+" · na despensa: "+s.stock[o.item];
    const c=$("npc-actions");c.replaceChildren();
    if(status==="available")c.append(button("Aceitar encomenda",()=>perform("npc",()=>farm.acceptOrder(s,npcId))));
    else if(status==="accepted")c.append(button("Entregar encomenda",()=>perform("npc",()=>farm.deliverOrder(s,npcId)),s.stock[o.item]<o.qty));
    else c.textContent="Encomenda concluída nesta semana. Volte na próxima!";
    renderGifts();const story=$("npc-story");story.replaceChildren();
    if(farm.canHear(s,npcId))story.append(button(s.story.memories.includes(npcId)?"Relembrar história":"Ouvir história",()=>{const msg=farm.hear(s,npcId);conversation=null;conversationRows();showSpeech(msg);change("npc","História registrada no caderno.");}));
    else story.textContent="História disponível a partir de "+farm.storyThreshold+" pontos de amizade.";
  }
  function sync(){
    renderClock();
    const cal=farm.calendar(s.day),w=farm.weatherFor(s.day),next=farm.weatherFor(s.day+1);
    $("day").textContent=s.day;$("season").textContent=cal.season==="chuvas"?"Tempo das chuvas":"Tempo da seca";
    $("season-date").textContent=`Ano ${cal.year} · ${cal.date}/14`;$("season-progress").value=cal.date;
    $("weather").textContent=weatherIcons[w]+" "+farm.weatherNames[w];$("forecast").textContent=weatherIcons[next]+" "+farm.weatherNames[next];
    $("weather-tip").textContent=farm.rainy(w)?"A chuva rega as plantações automaticamente.":`Rega manual: ${farm.irrigationCost(s)}% de energia por canteiro.`;
    document.body.dataset.season=cal.season;$("energy").textContent=s.energy;$("energy-bar").value=s.energy;$("money").textContent=money(s.money);$("wood").textContent=s.wood;$("stone").textContent=s.stone;$("shop-money").textContent=money(s.money);
    for(const b of $("tools").querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.tool===s.tool));
    for(const b of $("seeds").querySelectorAll("button")){b.setAttribute("aria-pressed",String(b.dataset.seed===s.seed));b.querySelector("b").textContent=s.seeds[b.dataset.seed];}
    $("area-name").textContent="● "+areaName();
    $("area-hint").textContent=farm.isRoom(s.area)?"Saída ao sul":s.area==="farm"?"Vila → saída leste":"← Fazenda · Venda ao norte · Feira ao sul";
    $("travel-hint").textContent=farm.isRoom(s.area)?"Explore os móveis com E. Saia pela porta ao sul.":s.area==="farm"?"Para a vila: siga a estrada de cima até a seta na borda direita.":"Para voltar à fazenda, atravesse a seta na borda esquerda, na rua central.";
    $("fair-day").textContent=farm.fairDay(s.day)?"Feira aberta hoje!":"Próxima feira em "+(7-s.day%7)+" dia(s).";
    $("memory-count").textContent=s.story.memories.length+"/"+Object.keys(farm.memories).length;
    $("festival-day").textContent=farm.festivalDay(s.day)?"Festa de São João hoje! Visite a fonte da praça.":"São João em "+farm.daysToFestival(s.day)+" dia(s).";
    if(isLopes){if(farm.festivalDay(s.day))$("festival-day").textContent="Festa de São João hoje! Visite o terreiro da igreja.";if(s.area==="farm"){$("area-hint").textContent="Fazenda Deriva · porteira a nordeste";$("travel-hint").textContent="Cultive e cuide dos animais. Siga o caminho até a porteira no lado leste, mais ao norte, e use E olhando para a direita.";}else if(farm.map(s.area).producerId){$("area-hint").textContent="Propriedade de vizinho · comércio e produção";$("travel-hint").textContent="Visite o balcão de comércio. Use E na porteira para voltar aos Lopes. Os canteiros e pastos pertencem ao produtor.";}else if(!farm.isRoom(s.area)){$("area-hint").textContent="Porteira da Fazenda a oeste · núcleo comunitário ao centro";$("travel-hint").textContent="Converse com os moradores. Feira perto do Centro Social; São João no terreiro. Pontos dourados no minimapa: exploração com Mãos. Cinza: conhecido, em renovação ou suspenso. Use E na porteira, olhando para a esquerda, para entrar na Fazenda Deriva.";}else $("travel-hint").textContent="Explore os móveis com E. Saia pela porta ao sul.";}
    stockRows();socialRows();updateMinimap();
    const active=dialogs.active();if(active==="shop"){buyRows();marketRows("shop-stock");}if(active==="station")renderStation();if(active==="npc")renderNpc();if(active==="fair")marketRows("fair-stock",true);if(active==="journal")journalRows();if(active==="inventory")inventoryRows();if(active==="festival")festivalRows();if(active==="producer")producerRows();if(active==="project")projectRows();
    syncAudio();redraw();
  }
  function selectTool(k){if(locked()||!Object.hasOwn(farm.tools,k))return;cancelRoute();s.tool=k;tell(`Ferramenta: ${farm.tools[k]}.`);sync();save();}
  function move(face){if(locked())return;const old={x:s.x,y:s.y},area=s.area,oldFace=s.face;if(farm.move(s,face)){if(area!==s.area){arrived();return;}sound("step");motion={...old,start:performance.now(),duration:Math.min(130,paceMs(pace)-10)};syncAudio();redraw();updateMinimap();save();}else{motion=null;if(oldFace!==s.face){redraw();save();}}}
  let routeTimer=null,route=null;
  function cancelRoute(){if(routeTimer!==null)clearInterval(routeTimer);routeTimer=null;route=null;$("cancel-route").disabled=true;$("route-progress").textContent="";}
  function routeStep(){
    if(!route||locked()||document.hidden||s.area!==route.area){cancelRoute();return;}
    const step=route.path[0];
    if(step){
      if(farm.blocked(s,step.x,step.y)){cancelRoute();tell("Caminho interrompido. Clique novamente.");return;}
      route.path.shift();move(step.face);
      if(route?.destination)$("route-progress").textContent=route.destination+" · "+route.path.length+" passos restantes";
      if(!route)return;
      if(s.x!==step.x||s.y!==step.y){cancelRoute();tell("Caminho interrompido.");}
      return;
    }
    const finished=route;cancelRoute();
    if(!finished.interaction){if(finished.destination)tell("Você chegou perto de "+finished.destination+". Explore e interaja quando quiser.");return;}
    s.face=finished.pose.face;redraw();save();
    if(!stillMatches(farm,s,finished)){tell("O alvo mudou. Clique novamente.");return;}
    if(finished.interaction.kind==="work"&&finished.interaction.tool!==s.tool){tell("Selecione "+farm.tools[finished.interaction.tool]+" para agir.");return;}
    act();
  }
  canvas.addEventListener("click",e=>{
    if(locked()||document.hidden)return;
    const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
    const tile=renderer.tileAt((e.clientX-rect.left)*canvas.width/rect.width,(e.clientY-rect.top)*canvas.height/rect.height);
    cancelRoute();controls.clear();
    if(!tile)return;
    route=planClick(farm,s,tile.x,tile.y);
    if(!route){tell("Não há caminho até esse ponto.");return;}
    $("cancel-route").disabled=false;
    routeStep();if(route)routeTimer=setInterval(routeStep,paceMs(pace));
  });
  $("guide-go").addEventListener("click",()=>{if(locked()||document.hidden)return;cancelRoute();controls.clear();route=planDestination(farm,s,$("guide-destination").value);if(!route){tell("Não há caminho disponível até esse destino.");return;}$("cancel-route").disabled=false;$("route-progress").textContent=route.destination+" · "+route.path.length+" passos restantes";routeStep();if(route)routeTimer=setInterval(routeStep,paceMs(pace));});
  $("cancel-route").addEventListener("click",()=>{cancelRoute();tell("Caminhada cancelada.");});
  function manualMove(face){cancelRoute();move(face);}
  function act(){
    cancelRoute();
    if(locked())return;
    const interaction=farm.interaction(s),energyBefore=s.energy,r=farm.action(s);
    if(r.kind==="travel"){arrived();return;}
    startEffect(interaction,energyBefore);
    if(r.kind==="npc"){npcId=r.id;dialogs.open("npc",()=>{$("npc-message").textContent="";startConversation(npcId);drawPortrait($("npc-portrait"),npcId);renderNpc();sound("talk");});sync();save();return;}
    if(r.kind==="memory"){const msg=farm.remember(s,r.id);tell(msg);openJournal();sync();save();sound("talk");return;}
    if(r.kind==="festival"){dialogs.open("festival",()=>{$("festival-message").textContent="";festivalRows();});return;}
    if(r.kind==="fair"){dialogs.open("fair",()=>{$("fair-message").textContent="";marketRows("fair-stock",true);});return;}
    if(r.kind==="project"){projectId=r.id;dialogs.open("project",()=>{$("project-message").textContent="";projectRows();});return;}
    if(r.kind==="producer"){producerId=r.id;dialogs.open("producer",()=>{$("producer-message").textContent="";producerRows();});return;}
    if(r.kind==="shop"){dialogs.open("shop",()=>{$("shop-message").textContent="";buyRows();marketRows("shop-stock");});return;}
    if(Object.hasOwn(farm.stations,r.kind)){stationKind=r.kind;dialogs.open("station",()=>{$("station-message").textContent="";renderStation();});return;}
    if(r.kind==="sleep"){
      sleeping=true;controls.clear();sound("sleep");$("sleep").hidden=false;$("reset").disabled=true;motion=null;
      setTimeout(()=>{const msg=farm.sleep(s);sync();tell(msg);save();$("sleep").hidden=true;$("reset").disabled=false;sleeping=false;},650);return;
    }
    tell(r.message);sync();save();
  }
  $("npc").addEventListener("close",()=>{typewriter.stop();conversation=null;npcId=null;redraw();});
  $("npc-skip").addEventListener("click",()=>typewriter.finish());
  try{$("npc-instant").checked=localStorage.getItem("fazendaDeriva:instantText")==="on"||reducedMotion;}catch{$("npc-instant").checked=reducedMotion;}
  function setInstant(value){$("npc-instant").checked=value;$("settings-text").checked=value;if(value)typewriter.finish();writePreference(localStorage,TEXT_PREF,value?"on":"off");}
  $("npc-instant").addEventListener("change",()=>setInstant($("npc-instant").checked));
  $("station").addEventListener("close",()=>{stationKind=null;});
  $("act").addEventListener("click",act);
  $("inventory-open").addEventListener("click",()=>{if(!locked())dialogs.open("inventory",inventoryRows);});
  $("help-open").addEventListener("click",()=>{if(!locked())dialogs.open("help");});
  document.querySelectorAll("[data-side-tab]").forEach(btn=>btn.addEventListener("click",()=>{
    const target=btn.dataset.sideTab;
    document.querySelectorAll("[data-side-tab]").forEach(b=>b.setAttribute("aria-selected",String(b===btn)));
    document.querySelectorAll("[data-side-panel]").forEach(p=>{p.hidden=p.dataset.sidePanel!==target;});
  }));
  $("journal-open").addEventListener("click",()=>{if(!locked())openJournal();});
  $("reset").addEventListener("click",()=>{if(locked()||!confirm("Recomeçar a Fazenda Deriva? O progresso desta versão será substituído."))return;if(saveBlocked&&!protectInvalid())return;saveBlocked=false;cancelRoute();controls.clear();s=farm.fresh();motion=null;effect=null;sync();tell("Uma nova história começa na roça.");save();});
  function setView(mode,persist=true){renderer.setMode(mode);$("view-mode").textContent=mode==="follow"?"Visão geral":"Seguir jogador";$("view-mode").setAttribute("aria-pressed",String(mode==="overview"));$("settings-camera").value=mode;if(persist)writePreference(localStorage,VIEW_PREF,mode);redraw();}
  function toggleView(){setView(renderer.getMode()==="follow"?"overview":"follow");}
  $("view-mode").addEventListener("click",toggleView);
  const fullscreen=createFullscreen($("game-shell"),$("fullscreen"),()=>redraw());
  const controls=createControls({move:manualMove,act,selectTool:index=>selectTool(toolKeys[index]),locked,onFullscreen:()=>fullscreen.toggle(),onView:toggleView,stepMs:paceMs(pace)});
  async function setSound(value){audio.setEnabled(value);writePreference(localStorage,AUDIO_PREF,audio.isEnabled()?"on":"off");audioButton();$("settings-sound").checked=audio.isEnabled();syncAudio();if(audio.isEnabled()&&await audio.unlock())sound("confirm");}
  $("audio-toggle").addEventListener("click",()=>void setSound(!audio.isEnabled()));
  function settingsNotice(text){$("settings-message").textContent=text;}
  function settingsRows(){
    $("settings-sound").checked=audio.isEnabled();$("settings-sound").disabled=!audio.supported();
    $("settings-text").checked=$("npc-instant").checked;$("settings-camera").value=renderer.getMode();$("settings-pace").value=pace;
    $("save-file").value="";$("export-protected").hidden=!saveBlocked;settingsNotice(saveBlocked?"Gravação suspensa. Exporte o original protegido antes de importar ou reiniciar.":"");
  }
  $("settings-open").addEventListener("click",()=>{if(!locked())dialogs.open("settings",settingsRows);});
  $("settings-sound").addEventListener("change",()=>void setSound($("settings-sound").checked));
  $("settings-text").addEventListener("change",()=>setInstant($("settings-text").checked));
  $("settings-camera").addEventListener("change",()=>setView($("settings-camera").value));
  $("settings-pace").addEventListener("change",()=>{const value=$("settings-pace").value;if(!Object.hasOwn(walkPaces,value))return;cancelRoute();pace=value;controls.setStepMs(paceMs(pace));writePreference(localStorage,PACE_PREF,pace);});
  function downloadBackup(content,name){
    const url=URL.createObjectURL(new Blob([content],{type:"application/json"}));const link=document.createElement("a");link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $("export-protected").addEventListener("click",()=>{try{const raw=localStorage.getItem(SAVE);if(raw===null){settingsNotice("Nenhum save original encontrado.");return;}downloadBackup(raw,"fazenda-deriva-original-protegido.json");settingsNotice("Cópia original preparada para download.");}catch{settingsNotice("Não foi possível acessar o save original.");}});
  $("export-save").addEventListener("click",()=>{downloadBackup(exportSave(s),"fazenda-deriva-"+(isLopes?"lopes":"legado")+"-dia-"+s.day+".json");settingsNotice("Backup preparado para download.");});
  $("export-previous").addEventListener("click",()=>{try{const prior=localStorage.getItem(BACKUP);if(!prior){settingsNotice("Ainda não há backup anterior à importação.");return;}downloadBackup(prior,"fazenda-deriva-antes-da-importacao.json");}catch{settingsNotice("Não foi possível acessar o backup anterior.");}});
  function protectInvalid(){try{const raw=localStorage.getItem(SAVE);if(raw)localStorage.setItem(SAVE+":invalid",raw);return true;}catch{settingsNotice("Não foi possível proteger o save anterior.");return false;}}
  function applyImported(result){
    if(saveBlocked&&!protectInvalid())return false;
    if(!commitImport(localStorage,SAVE,BACKUP,s,result.state)){settingsNotice("Não foi possível gravar o backup e o save. Seu jogo atual não foi substituído.");return false;}
    saveBlocked=false;cancelRoute();controls.clear();s=result.state;motion=null;effect=null;sync();tell("Save importado com sucesso.");settingsNotice("Save importado. Backup anterior disponível.");return true;
  }
  $("copy-legacy").addEventListener("click",()=>{if(!isLopes)return;try{const raw=localStorage.getItem(LEGACY_SAVE);if(!raw){settingsNotice("Nenhum save v7 encontrado neste navegador. Você também pode importar um JSON exportado.");return;}const result=parseNeighborsImport(raw,farm);if(!result.ok){settingsNotice(result.error);return;}if(!confirm("Copiar o progresso v7 para os Lopes? A fazenda legada permanecerá intacta; o progresso atual nos Lopes será substituído após backup."))return;applyImported(result);}catch{settingsNotice("Não foi possível ler a fazenda estável.");}});
  let importRequest=0;
  $("settings").addEventListener("close",()=>{importRequest++;});
  $("save-file").addEventListener("change",async()=>{
    const request=++importRequest,file=$("save-file").files?.[0];if(!file)return;
    if(file.size>MAX_BACKUP_BYTES){settingsNotice("Arquivo excede 1 MB.");return;}
    let result;try{const raw=await file.text();result=isLopes?parseNeighborsImport(raw,farm):parseSave(raw,farm);}catch{result={ok:false,error:"Não foi possível ler o arquivo."};}
    if(request!==importRequest||dialogs.active()!=="settings")return;
    $("save-file").value="";
    if(!result.ok){settingsNotice(result.error+" O progresso atual foi preservado.");return;}
    if(!confirm("Importar a fazenda do dia "+result.state.day+"? Um backup do progresso atual será guardado neste navegador.")){settingsNotice("Importação cancelada.");return;}
    applyImported(result);
  });
  for(const event of ["pointerdown","keydown"])document.addEventListener(event,()=>{if(audio.isEnabled())void audio.unlock();},{capture:true});
  window.addEventListener("blur",cancelRoute);
  document.addEventListener("visibilitychange",()=>{syncAudio();if(document.hidden){cancelRoute();if(frame)cancelAnimationFrame(frame);frame=0;motion=null;effect=null;}else redraw();});
  audioButton();setView(readPreference(localStorage,VIEW_PREF,"follow",["follow","overview"]),false);sync();if(loadNotice)tell(loadNotice);save();
  setInterval(()=>{if(document.hidden||locked())return;if(farm.tick(s)){renderClock();redraw();updateMinimap();save();}},TICK_MS);
})();
