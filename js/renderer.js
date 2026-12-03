import {paintDepth} from "./render-depth.js?v=0.8.3";
import {rasterProfile,LOGICAL_WIDTH,LOGICAL_HEIGHT} from "./raster-profile.js?v=0.8.3";
import { gatePixels } from "./property-map.js?v=0.8.3";
import { drawTerrainTile } from "./terrain-render.js?v=0.8.3";
import { drawBuilding } from "./buildings.js?v=0.8.3";
import { overviewTiles, terrainColor } from "./overview.js?v=0.8.3";
import { visibleChunks, createChunkCache } from "./chunks.js?v=0.8.3";
import { overlaps } from "./world.js?v=0.8.3";
import { tileAt } from "./navigation.js?v=0.8.3";
import { cameraView, project, motionPosition } from "./camera.js?v=0.8.3";
import { drawCharacter } from "./sprites.js?v=0.8.3";
import { effectProgress, particles, rainDrops } from "./effects.js?v=0.8.3";
// Chunks estáticos sob demanda, cache LRU limitado. Coordenadas de gameplay não mudam.
export function createRenderer({canvas,farm,tile=24,reducedMotion=false,art=null,graphicTile=tile,profileChunks=false}){
  const T=tile;let raster=rasterProfile(T,graphicTile),cache=createChunkCache(raster.maxChunks),chunkTimings=[];
  const screen=canvas.getContext("2d");let ctx=screen,s,dirty=true,mode="follow",view=null,cameraFrame=null,worldWidth,worldHeight,map,overviewBuffer=null;
  const intersects=(b,c,pad=1)=>overlaps({x:b.x-pad,y:b.y-pad,w:(b.w??1)+pad*2,h:(b.h??1)+pad*2},c);
  canvas.width=raster.width;canvas.height=raster.height;
  screen.imageSmoothingEnabled=false;
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
  const hash=(x,y,i=0)=>((x*79+y*137+i*43+x*y*13)%97+97)%97;
  function ground(x,y,covered=false){
    const X=x*T,Y=y*T,k=farm.key(x,y),type=farm.world.terrain(s.area,x,y),p=map.kind==="farm"?s.plots[k]:null,has=map.kind==="farm"&&Object.hasOwn(s.plots,k);
    if(map.layout){const terrain=(a,b)=>farm.world.terrain(s.area,a,b);if(!covered&&!art?.drawGround?.(ctx,map,terrain,x,y,T))drawTerrainTile(ctx,map,terrain,x,y,T);if(!has)return;}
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
  function villageGround(x,y){
    const X=x*T,Y=y*T,stone=farm.villageTerrain(x,y)==="stonepath";
    rect(X,Y,T,T,stone?"#a6a096":["#83a65d","#8bac61","#80a15a"][hash(x,y)%3]);
    if(stone){for(let row=0;row<4;row++)for(let col=0;col<3;col++){
      const a=col*8,b=row*6;rect(X+a+1,Y+b+1,7,5,["#b9b1a3","#c6bdae","#99998e"][hash(x+col,y+row)%3]);
    }}else{rect(X+hash(x,y)%20,Y+hash(y,x)%20,3,2,"#6d914b");}
  }
  function sign(x,y,label){ctx.fillStyle="#fff0c8";ctx.font="bold 7px monospace";ctx.textAlign="center";ctx.fillText(label,x,y);}
  function village(chunk){
    for(let y=chunk.y;y<chunk.y+chunk.h;y++)for(let x=chunk.x;x<chunk.x+chunk.w;x++)villageGround(x,y);
    for(const b of map.buildings??[]){if(!intersects(b,chunk))continue;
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
    const X=map.fountain.x*T,Y=map.fountain.y*T;
    rect(X+2,Y+2,44,44,"#8b887e");rect(X+5,Y+5,38,38,"#c9bfac");rect(X+9,Y+9,30,30,"#78a9ae");rect(X+18,Y+17,12,12,"#bfb5a3");rect(X+22,Y+12,4,11,"#e7e2cd");
    for(let i=0;i<3;i++){const x=(map.fair.x+i*2)*T,y=map.fair.y*T;rect(x+2,y+9,44,13,"#866544");rect(x+4,y+3,40,7,farm.fairDay(s.day)?["#c87554","#d7b565","#789474"][i]:"#b6a78b");rect(x+3,y+3,3,20,"#6c5038");rect(x+42,y+3,3,20,"#6c5038");if(farm.fairDay(s.day)){rect(x+10,y+12,8,5,"#87a653");rect(x+25,y+12,9,5,"#c77b46");}}
    sign(10*T,13*T-3,farm.fairDay(s.day)?"FEIRA ABERTA":"FEIRA SEMANAL");
    rect(0,8*T+3,23,18,"#997a49");sign(11,8*T+15,"←");
    if(farm.festivalDay(s.day)){
      for(let j=0;j<3;j++){const y=(6+j*2)*T;rect(6*T,y,8*T,1,"#6d5941");
        for(let k=0;k<16;k++){const x=6*T+k*12;rect(x,y+1,7,5,["#ca6253","#e8bd61","#6689a4","#7e9b5e"][k%4]);rect(x+2,y+6,3,2,["#ca6253","#e8bd61","#6689a4","#7e9b5e"][k%4]);}}
      sign(10*T,9*T-5,"FESTA DE SÃO JOÃO");
    }
  }

  // Decoração de piso e paredes não adiciona obstáculos ao mapa.
  function interior(){
    const {left,right,top,bottom}=map.bounds;
    rect(0,0,worldWidth,worldHeight,"#293a32");
    for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
      const X=x*T,Y=y*T,wall=x===left||x===right||y===top||y===bottom;
      rect(X,Y,T,T,wall?"#ac9675":s.area==="chapel"?"#c1b5a0":"#b68960");
      if(!wall){rect(X,Y+T-1,T,1,"#937659");rect(X+((y%2)*12),Y,1,T,"#a17e59");}
      else{rect(X+2,Y+2,T-4,3,"#dfc7a2");}
    }
    const theme=s.area==="chapel"?["#b6a58a","#796954"]:s.area==="store"?["#aa8255","#6c5338"]:["#b36e54","#7d4e3d"];
    for(const x of [6,9,12]){rect(x*T+3,5*T+5,18,13,"#654c3a");rect(x*T+5,5*T+6,14,10,"#90b9b7");rect(x*T+11,5*T+6,2,10,"#e6d9be");rect(x*T+5,5*T+11,14,1,"#e6d9be");}
    for(let y=9;y<=11;y++){rect(9*T,y*T,2*T,T,theme[0]);rect(9*T+3,y*T,2*T-6,T,theme[1]);rect(9*T+6,y*T,2*T-12,T,theme[0]);}
    for(const x of [6,13]){rect(x*T+2,5*T+19,8,3,"#e0ba70");}
    rect(10*T+2,13*T,20,12,"#654a35");sign(10*T+12,13*T+9,"SAÍDA");
    for(const f of map.fixtures){
      const x=f.x*T,y=f.y*T;
      rect(x+2,y+3,20,19,"#694b37");
      if(f.type==="bed"){rect(x+4,y+4,16,16,"#9c6555");rect(x+5,y+4,14,6,"#f1e6d3");rect(x+5,y+11,14,7,"#a86d65");}
      else if(f.type==="chest"){rect(x+3,y+6,18,13,"#b17b47");rect(x+10,y+11,4,3,"#e5c17c");}
      else if(f.type==="book"){rect(x+4,y+4,16,10,"#eee2bb");rect(x+11,y+4,1,10,"#987454");rect(x+5,y+7,5,1,"#987454");rect(x+13,y+7,5,1,"#987454");}
      else if(f.type==="shelf"){for(let j=0;j<3;j++){rect(x+4+j*5,y+5,4,8,["#c49b5c","#a5a66b","#d6c6a1"][j]);}rect(x+3,y+14,18,3,"#bd986b");}
      else {rect(x+3,y+4,18,9,"#c49867");rect(x+5,y+15,3,5,"#805635");rect(x+16,y+15,3,5,"#805635");
        if(f.type==="table"){rect(x+7,y+5,10,6,"#e6d6b3");rect(x+10,y+5,5,4,"#8c6247");rect(x+15,y+6,2,2,"#8c6247");}
        if(f.type==="counter"){rect(x+5,y+5,7,4,"#e0c795");rect(x+15,y+5,4,4,"#697b59");}
        if(f.type==="bench"){rect(x+4,y+4,16,2,"#e0b580");}
      }
    }
  }
  function drawChunk(chunk){
    const started=profileChunks?performance.now():0;let groundMs=0;
    const buffer=document.createElement("canvas");
    buffer.width=chunk.w*raster.graphicTile;buffer.height=chunk.h*raster.graphicTile;
    ctx=buffer.getContext("2d");ctx.imageSmoothingEnabled=false;if(raster.ratio!==1)ctx.scale(raster.ratio,raster.ratio);ctx.translate(-chunk.x*T,-chunk.y*T);
    if(map.kind==="interior")interior();
    else if(map.kind==="village")village(chunk);
    else{
      const groundStarted=profileChunks?performance.now():0;
      const covered=art?.drawGroundChunk?.(ctx,map,(x,y)=>farm.world.terrain(s.area,x,y),chunk,T);
      for(let y=chunk.y;y<chunk.y+chunk.h;y++)for(let x=chunk.x;x<chunk.x+chunk.w;x++)ground(x,y,!!covered?.(x,y));
      if(profileChunks)groundMs=performance.now()-groundStarted;
      art?.drawBackdrop?.(ctx,map,chunk,T);
      if(map.kind==="farm"||map.layout){
        for(const b of map.buildings??[])if(intersects(b,chunk)){
          if(map.layout&&!Object.hasOwn(map.stations??{},b.type)){if(!art?.drawBuilding?.(ctx,map,b,T))drawBuilding(ctx,b,{tile:T,condition:farm.projects?.condition(s,s.area,b.id)});}
          else if(b.type==="home")house(b.x,b.y,false);else ruralStation(b.type,b);
        }
        if(map.kind==="farm")for(const [k,type] of Object.entries(s.objects)){const [x,y]=k.split(",").map(Number);if(intersects({x,y},chunk))object(x,y,type);}
      }
      for(const d of farm.projects?.definitions??[])if(d.area===s.area&&intersects(d.site,chunk)){const x=d.site.x*T,y=d.site.y*T;rect(x+2,y+3,T-4,17,"#70513d");rect(x+4,y+5,T-8,11,"#f1dfb6");sign(x+12,y+13,farm.projects.condition(s,d.area,d.buildingId)==="restored"?"M":"!");}
      if(map.producerId){const market=farm.producers.profiles.find(p=>p.id===map.producerId).market;if(intersects(market,chunk)){const x=market.x*T,y=market.y*T;rect(x+2,y+4,T-4,12,"#76583b");rect(x+3,y+3,T-6,4,"#ddc39a");rect(x+6,y+8,4,4,"#a3b56d");rect(x+13,y+8,4,4,"#c98c57");sign(x+12,y+18,"$");}}
      for(const p of map.portals??[])if((!p.actionOnly||map.layout)&&intersects(p,chunk)){
        if(art?.drawPortal?.(ctx,map,p,T))continue;
        if(p.gate||p.id==="enter-player-farm"||p.id==="exit-player-farm"){
          for(const r of gatePixels(p.face))rect(p.x*T+r.x*T/24,p.y*T+r.y*T/24,r.w*T/24,r.h*T/24,r.color);
        }else{rect(p.x*T,p.y*T,T,T,"#caa373");rect(p.x*T+1,p.y*T+3,T-2,17,"#997a49");sign(p.x*T+12,p.y*T+15,{right:"→",left:"←",up:"↑",down:"↓"}[p.face]);}
      }
    }
    if(profileChunks)chunkTimings.push({key:chunk.key,tiles:chunk.w*chunk.h,totalMs:performance.now()-started,groundMs});
    return buffer;
  }
  function residentLabel(id,p,xPos,yPos,labelOffset,i){
    if(art?.drawResidentLabel){
      const order=s.friends[id]?farm.orderStatus(s,id):null,hasNotice=!!s.friends[id]&&(s.friends[id].lastTalk!==s.day||order==="accepted"||i?.id===id);
      if(art.drawResidentLabel(ctx,map,{id,p,x:xPos*T,y:yPos*T,tile:T,offset:labelOffset,interaction:i,hasNotice,order}))return;
    }
    ctx.fillStyle="#29362a";ctx.font="bold 7px monospace";ctx.textAlign="center";ctx.fillText(p.name,xPos*T+12,yPos*T-2-labelOffset);
    if(!s.friends[id])return;
    if(s.friends[id].lastTalk===s.day&&farm.orderStatus(s,id)!=="accepted"&&i?.id!==id)return;
    const x=xPos*T+12,y=yPos*T-12-labelOffset;
    rect(x-7,y-7,14,9,"#fff0d0");rect(x-2,y+2,4,3,"#fff0d0");
    ctx.fillStyle="#4e573a";ctx.font="bold 8px monospace";ctx.textAlign="center";ctx.fillText(farm.orderStatus(s,id)==="accepted"?"!":"…",x,y);
  }
  function neighborLabel(p){ctx.fillStyle="#29362a";ctx.font="bold 7px monospace";ctx.textAlign="center";ctx.fillText(p.name,p.x*T+12,p.y*T-5);}
  let lastArea=null,npcFrames={},staticSignature=null;
  // Opt-in H: equivalent temporary states reuse static chunks.
  function syncStatic(state){
    if(lastArea!==state.area||s!==state){npcFrames={};lastArea=state.area;}
    if((s!==state&&!art?.retainStaticOnStateCopy)||s?.area!==state.area||map?.id!==state.area)dirty=true;
    s=state;map=farm.map(s.area);worldWidth=map.width*T;worldHeight=map.height*T;
    // Apenas mudanças que afetam a arte estática invalidam os chunks.
    const nextSignature=JSON.stringify([s.area,farm.calendar(s.day).season,map.kind==="farm"?s.plots:null,map.kind==="farm"?s.objects:null,map.kind==="farm"?s.animals:null,map.kind==="village"?farm.fairDay(s.day):null,map.kind==="village"?farm.festivalDay(s.day):null,farm.projects?.signature(s,s.area)??[]]);
    if(nextSignature!==staticSignature){dirty=true;staticSignature=nextSignature;}
    if(dirty){cache.clear();overviewBuffer=null;dirty=false;}
  }
  function prepareChunks(state,chunks){
    if(!art?.retainStaticOnStateCopy)throw Error("Preparação explícita indisponível neste estilo");
    if(profileChunks)chunkTimings=[];
    syncStatic(state);
    try{for(const chunk of chunks)cache.get(chunk.key,()=>drawChunk(chunk));}
    finally{ctx=screen;}
    return chunkTimings.map(t=>({...t}));
  }
  function draw(state,motion,now,effect=null){
    if(profileChunks)chunkTimings=[];
    syncStatic(state);
    const pos=motionPosition(s,reducedMotion?null:motion,now);
    view=cameraView({worldWidth,worldHeight,width:LOGICAL_WIDTH,height:LOGICAL_HEIGHT,x:cameraFrame?.x??(pos.x+.5)*T,y:cameraFrame?.y??(pos.y+.5)*T,zoom:cameraFrame?.scale??1,mode});
    ctx=screen;ctx.setTransform(raster.ratio,0,0,raster.ratio,0,0);rect(0,0,LOGICAL_WIDTH,LOGICAL_HEIGHT,"#263b2e");
    ctx.save();ctx.translate(view.offsetX,view.offsetY);ctx.scale(view.scale,view.scale);ctx.imageSmoothingEnabled=false;
    if(mode==="overview"&&view.scale<.25){
      // Panorama distante: resolução limitada ao viewport, sem preencher o cache
      // de chunks com um mundo inteiro. Marcadores/personagens seguem dinâmicos.
      if(!overviewBuffer){
        const image=document.createElement("canvas"),scale=Math.min(LOGICAL_WIDTH/map.width,LOGICAL_HEIGHT/map.height,1);
        image.width=Math.max(1,Math.ceil(map.width*scale));image.height=Math.max(1,Math.ceil(map.height*scale));
        const c=image.getContext("2d");
        for(const t of overviewTiles(farm,s,{staticOnly:true,maxAxis:192})){
          c.fillStyle=terrainColor(t);c.fillRect(t.x*image.width/map.width,t.y*image.height/map.height,t.w*image.width/map.width,t.h*image.height/map.height);
        }
        overviewBuffer=image;
      }
      ctx.drawImage(overviewBuffer,0,0,worldWidth,worldHeight);
    }else for(const chunk of visibleChunks(map,view,T)){
      const buffer=cache.get(chunk.key,()=>drawChunk(chunk));ctx=screen;ctx.drawImage(buffer,chunk.x*T,chunk.y*T,chunk.w*T,chunk.h*T);
    }
    const i=farm.interaction(s),[tx,ty]=farm.target(s);
    if(tx>=0&&tx<map.width&&ty>=0&&ty<map.height&&!art?.drawTarget?.(ctx,map,i,tx,ty,T)){
      ctx.strokeStyle=i?"#fff0aa":"#ffffff66";ctx.lineWidth=1/view.scale;ctx.strokeRect(tx*T+1.5,ty*T+1.5,T-3,T-3);
    }
    // Áreas de convivência são marcadores de chão, sem bloqueios ou cache novo.
    if(map.npcSchedules){
      for(const [r,label,active,color] of [[map.fair,"FEIRA",farm.fairDay(s.day),"#bb7853"],[map.festival,"SÃO JOÃO",farm.festivalDay(s.day),"#b88753"]]){
        if(!r||art?.hideCommunityMarker?.(map,label,active))continue;
        if(view.scale<.25){rect(r.x*T,r.y*T,r.w*T,r.h*T,active?color:"#c8b58c");continue;}
        const p=project(view,r.x*T,r.y*T);
        if(p.x>LOGICAL_WIDTH||p.y>LOGICAL_HEIGHT||p.x+r.w*T*view.scale<0||p.y+r.h*T*view.scale<0)continue;
        rect(r.x*T+2,r.y*T+2,r.w*T-4,r.h*T-4,active?"#e7c39388":"#bcae8e66");
        for(let j=0;j<r.w;j++){const x=(r.x+j)*T+4,y=r.y*T+4;rect(x,y,16,3,active?["#c87554","#d7b565","#789474"][j%3]:"#a99b80");}
        ctx.fillStyle="#493f2f";ctx.font="bold 8px monospace";ctx.textAlign="center";ctx.fillText(label+(active?" ABERTA":" · FECHADA"),(r.x+r.w/2)*T,(r.y+.9)*T);
      }
    }
    // Recursos e descobertas são uma camada dinâmica: renovar não invalida chunks.
    if(farm.nature&&s.area===farm.nature.area)for(const n of farm.nature.nodes){
      const p=project(view,(n.x+.5)*T,(n.y+.5)*T);
      if(p.x<-20||p.x>LOGICAL_WIDTH+20||p.y<-20||p.y>LOGICAL_HEIGHT+20)continue;
      const status=farm.nature.status(s,n),x=n.x*T,y=n.y*T;
      if(view.scale<.25){rect(x,y,Math.max(T,2/view.scale),Math.max(T,2/view.scale),status==="ready"?"#e3d082":"#a4ac94");continue;}
      if(n.kind==="observe"){rect(x+10,y+5,4,14,"#6c6045");rect(x+5,y+4,14,8,status==="known"?"#9da98b":"#e7d5a0");rect(x+7,y+6,10,2,"#806749");}
      else if(n.kind==="fish"){rect(x+5,y+10,14,2,status==="ready"?"#c4e2db":"#80aeb1");rect(x+8,y+14,8,1,"#a0ced0");if(status==="ready"){rect(x+10,y+9,5,3,"#456c70");rect(x+15,y+8,2,5,"#456c70");}}
      else if(status==="ready"){
        if(n.kind==="branch"){rect(x+4,y+14,16,3,"#78553c");rect(x+10,y+9,3,7,"#966c48");rect(x+5,y+12,3,3,"#a47b56");}
        if(n.kind==="stone"){rect(x+5,y+12,13,8,"#8d9285");rect(x+8,y+9,8,5,"#c1c4b0");rect(x+13,y+16,7,4,"#6f796f");}
        if(n.kind==="fruit"){rect(x+3,y+8,18,13,"#466d46");rect(x+6,y+5,13,12,"#78a45d");for(const [a,b] of [[8,9],[15,8],[12,15]])rect(x+a,y+b,3,3,"#c18c55");}
      }else{rect(x+8,y+17,8,2,"#9a9d78");}
    }
    const depthEntries=art?.depthObjects&&mode!=="overview"?art.depthObjects(ctx,map,view,T):null;
    const paintActor=(id,x,y,face,step,legacyY=y)=>{
      const draw=()=>{if(!art?.drawActor?.(ctx,map,id,x,y,T))drawCharacter(ctx,x,legacyY,id,{face,step});};
      if(depthEntries)depthEntries.push({id,y:y+T-2,priority:1,draw});else draw();
    };
    paintActor("player",pos.x*T,pos.y*T,s.face,pos.walking?Math.round(Math.sin(now/35)*2):0);
    const phase=reducedMotion?0:now/400;
    // Pequenos detalhes ambientais, sem alterar colisões ou estado persistido.
    if(s.area==="village"){
      const x=(map.fountain.x+1)*T,y=(map.fountain.y+1)*T;
      for(let j=0;j<3;j++){const p=(phase+j/3)%1;rect(x-1-j*2,y-2-p*12,2,2,"#d6eef0");rect(x+2+j*2,y-2-p*12,2,2,"#d6eef0");}
    }else if(s.area==="farm"&&!map.layout&&!farm.rainy(farm.weatherFor(s.day))){
      for(let j=0;j<3;j++){const x=(2+j*7)*T+10+Math.sin(phase+j)*7,y=(5+j*2)*T+Math.cos(phase*1.7+j)*4;rect(x-2,y,2,2,"#f1d783");rect(x+1,y,2,2,"#f8e7b5");}
    }
    if(effect&&!reducedMotion&&effect.type!=="travel"){
      const p=effectProgress(effect,now);
      if(p<1){
        const x=(effect.x+.5)*T,y=(effect.y+.5)*T,lift=Math.sin(p*Math.PI)*8;
        ctx.save();ctx.globalAlpha=1-p*.6;
        if(effect.type==="water"){rect(x-7,y-8-lift,9,6,"#668b9c");rect(x+1,y-8-lift,6,2,"#98c4d2");rect(x-9,y-7-lift,2,4,"#b2d4df");}
        else if(["hoe","axe","pick"].includes(effect.type)){
          ctx.translate(x,y-lift);ctx.rotate(-.8+1.7*p);rect(-1,-12,2,13,"#9b6d43");rect(-5,-13,10,3,effect.type==="axe"?"#d0d0bd":"#aeb9b9");if(effect.type==="axe")rect(1,-13,5,6,"#d0d0bd");
        }else{rect(x-3,y-4-lift,6,5,effect.color);}
        ctx.restore();
        for(const q of particles(effect,now,T)){ctx.globalAlpha=q.alpha;rect(q.x,q.y,q.size,q.size,q.color);}ctx.globalAlpha=1;
      }
    }
    const overlayLabels=(art?.drawOverlay||depthEntries)&&mode!=="overview"?[]:null;
    {
      for(const [id,p] of Object.entries(farm.residentPositions(s,s.area))){
        let track=npcFrames[id];if(!track)track=npcFrames[id]={x:p.x,y:p.y,fromX:p.x,fromY:p.y,start:now-300};
        if(track.x!==p.x||track.y!==p.y){track.fromX=track.x;track.fromY=track.y;track.x=p.x;track.y=p.y;track.start=now;}
        const blend=reducedMotion?1:Math.min(1,Math.max(0,(now-track.start)/300)),xPos=track.fromX+(p.x-track.fromX)*blend,yPos=track.fromY+(p.y-track.fromY)*blend;
        const point=project(view,(xPos+.5)*T,(yPos+.5)*T);
        if(point.x<-32||point.x>LOGICAL_WIDTH+32||point.y<-32||point.y>LOGICAL_HEIGHT+32)continue;
        if(view.scale<.25){rect(xPos*T,yPos*T,Math.max(T,3/view.scale),Math.max(T,3/view.scale),"#e99aa4");continue;}
        paintActor(id,xPos*T,yPos*T,p.face,blend<1?Math.round(Math.sin(now/35)*2):0);
        const labelOffset=art?.actorLabelOffset?.(map,id,xPos*T,yPos*T,T)??0;
        if(overlayLabels)overlayLabels.push({id,p,xPos,yPos,labelOffset});else residentLabel(id,p,xPos,yPos,labelOffset,i);
      }
    }
    for(const p of farm.neighbors?.positions(s)??[]){
      const point=project(view,(p.x+.5)*T,(p.y+.5)*T);
      if(point.x<-32||point.x>LOGICAL_WIDTH+32||point.y<-32||point.y>LOGICAL_HEIGHT+32)continue;
      if(view.scale<.25){rect(p.x*T,p.y*T,Math.max(T,3/view.scale),Math.max(T,3/view.scale),"#e99aa4");continue;}
      // Encontro agregado: sem bloqueio dinâmico nem interpolação entre mapas.
      if(p.x!==s.x||p.y!==s.y){if(depthEntries)paintActor(p.id,p.x*T,p.y*T,"down",0,p.y*T-(p.visiting?0:5));else drawCharacter(ctx,p.x*T,p.y*T-(p.visiting?0:5),p.id,{face:"down"});}
      if(overlayLabels)overlayLabels.push({p});else neighborLabel(p);
    }
    if(depthEntries)paintDepth(depthEntries);
    if(overlayLabels){art.drawOverlay?.(ctx,map,view,T);for(const l of overlayLabels){if(l.id===undefined)neighborLabel(l.p);else residentLabel(l.id,l.p,l.xPos,l.yPos,l.labelOffset,i);}}
    ctx.restore();
    const weather=farm.isRoom(s.area)?"sun":farm.weatherFor(s.day);
    if(weather!=="sun"){
      rect(0,0,LOGICAL_WIDTH,LOGICAL_HEIGHT,weather==="storm"?"rgba(30,44,63,.26)":weather==="rain"?"rgba(47,73,81,.15)":"rgba(70,75,77,.10)");
      if(farm.rainy(weather)){
        for(const {x,y} of rainDrops(LOGICAL_WIDTH,LOGICAL_HEIGHT,reducedMotion?0:now,weather==="storm")){rect(x,y,1,5,"rgba(210,235,247,.55)");rect(x+1,y-2,1,3,"rgba(210,235,247,.4)");}
      }
    }
    const light=farm.lightAt(s.clock.minute,farm.isRoom(s.area));
    if(light.warm>0)rect(0,0,LOGICAL_WIDTH,LOGICAL_HEIGHT,`rgba(237,154,77,${light.warm})`);
    if(light.night>0)rect(0,0,LOGICAL_WIDTH,LOGICAL_HEIGHT,`rgba(25,38,72,${light.night})`);
    if(effect?.type==="travel"&&!reducedMotion){const p=effectProgress(effect,now);if(p<1)rect(0,0,LOGICAL_WIDTH,LOGICAL_HEIGHT,`rgba(28,45,34,${1-p})`);}
    return pos.walking;
  }
  return {draw,prepareChunks,hasChunk:key=>cache.has(key),invalidateChunks(keys){for(const key of keys)cache.delete(key);},invalidate(){dirty=true;},setGraphicTile(value){const next=rasterProfile(T,value);if(next.graphicTile!==raster.graphicTile){cache.clear();raster=next;cache=createChunkCache(raster.maxChunks);canvas.width=raster.width;canvas.height=raster.height;screen.imageSmoothingEnabled=false;view=null;dirty=true;}},rasterStats(){return {...raster,cacheBytesUpper:cache.stats().size*raster.chunkBytes};},setArt(value){if(art!==value){art=value;dirty=true;}},setCameraFrame(value){cameraFrame=value;},setMode(value){mode=value;},getMode(){return mode;},
    anchor(x,y){if(!view)return null;const p=project(view,(x+.5)*T,y*T);return {x:p.x*raster.ratio,y:p.y*raster.ratio};},tileAt(x,y){return map?tileAt(view,x/raster.ratio,y/raster.ratio,T,map.width,map.height):null;},chunkTimings:()=>chunkTimings.map(t=>({...t})),cacheStats:()=>cache.stats()};
}
