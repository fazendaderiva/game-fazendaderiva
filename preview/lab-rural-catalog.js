import {RURAL_ASSETS,RURAL_FAMILIES,createRuralPainter} from "../js/rural-art-library.js?v=0.8.3";
export function installRuralCatalog({assets,onLoaded=()=>{},document:doc=document}){
 const $=id=>doc.getElementById(id),panel=$("rural-catalog"),filter=$("rural-family"),container=$("rural-items"),status=$("rural-status");
 for(const [id,label] of Object.entries(RURAL_FAMILIES)){const o=doc.createElement("option");o.value=id;o.textContent=label;filter.append(o);}
 let token=0;
 async function render(){
  const current=++token;if(!panel.open){container.replaceChildren();return;}
  const family=filter.value,items=RURAL_ASSETS.filter(a=>family==="all"||a.family===family),ids=[...new Set(items.map(a=>a.atlas))];
  status.textContent="Carregando "+items.length+" recursos…";
  const settled=await Promise.allSettled(ids.map(id=>assets.load(id).then(()=>onLoaded(id))));
  if(current!==token||!panel.open)return;
  const painter=createRuralPainter(assets,64),nodes=[];
  for(const a of items){
   const card=doc.createElement("article"),c=doc.createElement("canvas"),title=doc.createElement("strong"),info=doc.createElement("small"),id=doc.createElement("code");
   c.width=160;c.height=144;c.setAttribute("aria-label",a.label+" em escala nativa");
   const ctx=c.getContext("2d");ctx.imageSmoothingEnabled=false;ctx.fillStyle=$("rural-bg").value;ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle="#ffffff40";ctx.beginPath();ctx.moveTo(0,119);ctx.lineTo(160,119);ctx.stroke();
   // Baseline at native scale; 64 native pixels = one logical tile in this preview.
   const ok=painter.draw(ctx,a,80/64,119/64,64,{shadow:true});if(!ok){ctx.fillStyle="#fff";ctx.font="12px sans-serif";ctx.fillText("Indisponível",8,20);}
   title.textContent=a.label;id.textContent=a.id;info.textContent=a.size.join(" × ")+" px · "+(a.layer==="depth"?"profundidade":"solo")+" · "+(a.collision?"requer vínculo sólido do domínio":"sem colisão");
   card.append(c,title,id,info);nodes.push(card);
  }
  container.replaceChildren(...nodes);status.textContent=items.length+" de "+RURAL_ASSETS.length+" recursos · escala nativa · "+(settled.some(r=>r.status==="rejected")?"há imagens indisponíveis":"imagens carregadas");
 }
 panel.addEventListener("toggle",render);filter.addEventListener("change",render);$("rural-bg").addEventListener("change",render);
 return {render};
}
