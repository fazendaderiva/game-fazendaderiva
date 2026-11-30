// Componentes compartilhados para comércio, diálogos e feedback.
export const money=n=>"R$ "+n;
export function button(label,action,disabled=false){
  const b=document.createElement("button");b.type="button";b.textContent=label;b.disabled=disabled;b.addEventListener("click",action);return b;
}
export function tradeRow({id,label,description="",unitPrice,max,verb,run,quantity=true}){
  const row=document.createElement("div");row.className="shop-row trade-row";row.dataset.row=id;
  const desc=document.createElement("span");desc.textContent=label;
  if(description){const sub=document.createElement("small");sub.textContent=description;desc.append(sub);}
  const actions=document.createElement("div");actions.className="trade-actions";
  let qty=1;const limit=Math.max(0,Math.floor(max));
  const total=button("",()=>run(qty),limit===0);total.dataset.focus=id+":submit";
  const update=()=>{total.textContent=verb+" · "+money(unitPrice*qty);};
  if(quantity){
    const n=document.createElement("input");n.type="number";n.min="1";n.max=String(Math.max(1,limit));n.value="1";n.step="1";n.disabled=limit===0;n.setAttribute("aria-label","Quantidade de "+label);n.dataset.focus=id+":qty";
    n.addEventListener("input",()=>{const value=Number(n.value);const valid=Number.isSafeInteger(value)&&value>=1&&value<=limit;total.disabled=!valid;if(valid){qty=value;update();}else total.textContent="Quantidade inválida";});
    actions.append(n);
    const all=button("Máx.",()=>{qty=limit;n.value=String(qty);total.disabled=false;update();},limit<2);all.dataset.focus=id+":max";actions.append(all);
  }
  update();actions.append(total);row.append(desc,actions);return row;
}
export function refreshRegion(container,render){
  // Recriar só a região mutável, preservando rolagem e foco quando possível.
  const active=document.activeElement,focus=container.contains(active)?active.dataset.focus:null,scroll=container.closest("dialog")?.scrollTop;
  const oldValue=focus&&active.tagName==="INPUT"?active.value:null;
  container.replaceChildren();render(container);
  if(focus){const next=[...container.querySelectorAll("[data-focus]")].find(el=>el.dataset.focus===focus&&!el.disabled);if(next){if(oldValue!==null&&Number(oldValue)>=1&&Number(oldValue)<=Number(next.max)){next.value=oldValue;next.dispatchEvent(new Event("input"));}next.focus({preventScroll:true});}}
  if(scroll!==undefined)container.closest("dialog").scrollTop=scroll;
}
export function createDialogs({ids,onOpen=()=>{}}){
  let current=null,returnFocus=null;
  const entries=Object.fromEntries(ids.map(id=>[id,document.getElementById(id)]));
  for(const [id,dialog] of Object.entries(entries)){
    dialog.addEventListener("close",()=>{if(current===id){current=null;returnFocus?.focus?.({preventScroll:true});returnFocus=null;}});
    dialog.addEventListener("click",e=>{if(e.target.closest?.("[data-close-dialog]"))dialog.close();});
  }
  return {open(id,prepare=()=>{}){if(current||!entries[id])return false;onOpen();returnFocus=document.activeElement;prepare();entries[id].showModal();current=id;return true;},
    active:()=>current,locked:()=>current!==null,close(){if(current)entries[current].close();}};
}
export function createFullscreen(shell,button,onChange=()=>{}){
  const doc=shell.ownerDocument;let fallback=false;
  function active(){return doc.fullscreenElement===shell||fallback;}
  function sync(){button.setAttribute("aria-pressed",String(active()));button.textContent=active()?"Sair da tela cheia":"Tela cheia";onChange(active());}
  function leaveFallback(){fallback=false;shell.classList.remove("immersive");doc.body.classList.remove("immersive-body");sync();}
  async function toggle(){
    if(fallback){leaveFallback();return;}
    if(doc.fullscreenElement===shell){try{await doc.exitFullscreen();}catch{}return;}
    if(doc.fullscreenElement)return;
    try{if(!shell.requestFullscreen)throw Error("Fullscreen indisponível");await shell.requestFullscreen();}
    catch{fallback=true;shell.classList.add("immersive");doc.body.classList.add("immersive-body");sync();}
  }
  doc.addEventListener("fullscreenchange",sync);
  doc.addEventListener("keydown",e=>{if(e.key==="Escape"&&fallback&&!shell.querySelector("dialog[open]")&&!e.defaultPrevented){leaveFallback();}});
  button.addEventListener("click",toggle);sync();return {toggle,active};
}
