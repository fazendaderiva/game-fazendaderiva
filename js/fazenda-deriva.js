import { createFarm } from "./farm.js";
// Canvas, controles e persistência da Fazenda Deriva.
(function boot(){
  const farm=createFarm(),$=id=>document.getElementById(id),canvas=$("world"),ctx=canvas.getContext("2d");
  const SAVE="fazendaDeriva:v3",PREVIOUS="fazendaDeriva:v2",OLD="meuStardewSaveV2",T=24;
  const weatherIcons={sun:"☀️",cloud:"☁️",rain:"🌧️",storm:"⛈️"};
  const icons={hoe:"⛏",seed:"🌱",water:"💧",axe:"🪓",pick:"⛏",hand:"✋"};
  const cropIcons={milho:"🌽",feijao:"🫘",tomate:"🍅",abobora:"🎃",mandioca:"🌿",cafe:"☕"};
  let loadNotice="",storageFailed=false;
  function load(){
    try{const raw=localStorage.getItem(SAVE);if(raw){const s=JSON.parse(raw);if(farm.valid(s))return s;loadNotice="Save incompatível. Uma nova roça foi iniciada.";}
      else {const previous=localStorage.getItem(PREVIOUS),old=previous||localStorage.getItem(OLD);if(old){const migrated=farm.migrate(JSON.parse(old));if(farm.valid(migrated)){loadNotice=previous?"Seu progresso da v0.2 foi preservado. Começa uma nova estação!":"Seu progresso da v0.1 foi trazido para Minas!";return migrated;}}}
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
  function render(t=performance.now()){
    for(let y=0;y<farm.H;y++)for(let x=0;x<farm.W;x++)ground(x,y);
    house(2,1,false);house(14,1,true);
    for(const [k,type] of Object.entries(s.objects)){const [x,y]=k.split(",").map(Number);object(x,y,type);}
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
  function locked(){return sleeping||$("shop").open;}
  function sync(){
    const cal=farm.calendar(s.day),w=farm.weatherFor(s.day),next=farm.weatherFor(s.day+1);
    $("day").textContent=s.day;$("season").textContent=cal.season==="chuvas"?"Tempo das chuvas":"Tempo da seca";
    $("season-date").textContent=`Ano ${cal.year} · ${cal.date}/14`;$("season-progress").value=cal.date;
    $("weather").textContent=weatherIcons[w]+" "+farm.weatherNames[w];$("forecast").textContent=weatherIcons[next]+" "+farm.weatherNames[next];
    $("weather-tip").textContent=farm.rainy(w)?"A chuva rega as plantações automaticamente.":`Rega manual: ${farm.irrigationCost(s)}% de energia por canteiro.`;
    document.body.dataset.season=cal.season;$("energy").textContent=s.energy;$("energy-bar").value=s.energy;$("money").textContent=money(s.money);$("wood").textContent=s.wood;$("stone").textContent=s.stone;$("shop-money").textContent=money(s.money);
    for(const b of $("tools").querySelectorAll("button"))b.setAttribute("aria-pressed",String(b.dataset.tool===s.tool));
    for(const b of $("seeds").querySelectorAll("button")){b.setAttribute("aria-pressed",String(b.dataset.seed===s.seed));b.querySelector("b").textContent=s.seeds[b.dataset.seed];}
    redraw();
  }
  function selectTool(k){if(locked())return;s.tool=k;tell(`Ferramenta: ${farm.tools[k]}.`);sync();save();}
  function move(face){if(locked())return;const old={x:s.x,y:s.y};if(farm.move(s,face)){motion={...old,start:performance.now()};}else motion=null;redraw();save();}
  function shopChange(msg){$("shop-message").textContent=msg;tell(msg);sync();save();}
  function act(){
    if(locked())return;
    const r=farm.action(s);
    if(r.kind==="shop"){$("shop-message").textContent="";$("shop").showModal();return;}
    if(r.kind==="sleep"){
      sleeping=true;$("sleep").hidden=false;$("reset").disabled=true;motion=null;
      setTimeout(()=>{const msg=farm.sleep(s);sync();tell(msg);save();$("sleep").hidden=true;$("reset").disabled=false;sleeping=false;},650);return;
    }
    tell(r.message);sync();save();
  }
  $("close-shop").addEventListener("click",()=>$("shop").close());
  document.querySelectorAll("[data-sell]").forEach(b=>b.addEventListener("click",()=>shopChange(farm.sell(s,b.dataset.sell))));
  document.querySelectorAll("[data-move]").forEach(b=>b.addEventListener("click",()=>move(b.dataset.move)));
  $("act").addEventListener("click",act);
  $("reset").addEventListener("click",()=>{if(locked()||!confirm("Recomeçar a Fazenda Deriva? O progresso desta versão será substituído."))return;s=farm.fresh();motion=null;sync();tell("Uma nova história começa na roça.");save();});
  const dirs={arrowup:"up",w:"up",arrowdown:"down",s:"down",arrowleft:"left",a:"left",arrowright:"right",d:"right"};
  window.addEventListener("keydown",e=>{if(locked()||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(Object.hasOwn(dirs,k)){e.preventDefault();move(dirs[k]);}else if(k===" "){e.preventDefault();if(!e.repeat)act();}else if(/^[1-6]$/.test(k)){e.preventDefault();selectTool(toolKeys[Number(k)-1]);}});
  sync();if(loadNotice)tell(loadNotice);save();
})();
