// Entradas de teclado e toque usam o mesmo ciclo de movimento, sem depender do repeat do SO.
export function createControls({keyboard=window,documentRef=document,move,act,selectTool,locked,onFullscreen,onView,stepMs=140}){
  const keys={arrowup:"up",w:"up",arrowdown:"down",s:"down",arrowleft:"left",a:"left",arrowright:"right",d:"right"};
  const pressed=new Map();let timer=null;
  function tick(){if(locked()){clear();return;}const dirs=[...pressed.values()];if(dirs.length)move(dirs.at(-1));}
  function clear(){pressed.clear();if(timer!==null){clearInterval(timer);timer=null;}}
  function press(id,dir){if(locked()||pressed.has(id))return;pressed.set(id,dir);tick();if(pressed.size&&timer===null)timer=setInterval(tick,stepMs);}
  function release(id){pressed.delete(id);if(!pressed.size&&timer!==null){clearInterval(timer);timer=null;}}
  const editable=e=>!!e.target?.closest?.("input, textarea, select, [contenteditable=true]");
  function down(e){
    if(e.ctrlKey||e.metaKey||e.altKey||editable(e)||locked())return;
    const k=e.key.toLowerCase();
    if(Object.hasOwn(keys,k)){e.preventDefault();if(!e.repeat)press("key:"+k,keys[k]);}
    else if(k===" "||k==="e"){if(k===" "&&e.target?.closest?.("button"))return;e.preventDefault();if(!e.repeat)act();}
    else if(/^[1-6]$/.test(k)){e.preventDefault();if(!e.repeat)selectTool(Number(k)-1);}
    else if(k==="f"){e.preventDefault();if(!e.repeat)onFullscreen();}
    else if(k==="m"){e.preventDefault();if(!e.repeat)onView();}
  }
  keyboard.addEventListener("keydown",down);
  keyboard.addEventListener("keyup",e=>release("key:"+e.key.toLowerCase()));
  keyboard.addEventListener("blur",clear);
  documentRef.addEventListener("visibilitychange",()=>{if(documentRef.hidden)clear();});
  for(const b of documentRef.querySelectorAll("[data-move]")){
    b.addEventListener("pointerdown",e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture?.(e.pointerId);press("pointer:"+e.pointerId,b.dataset.move);});
    for(const event of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(event,e=>release("pointer:"+e.pointerId));
    b.addEventListener("click",e=>{if(e.detail===0&&!locked())move(b.dataset.move);});
  }
  return {clear,setStepMs(value){if(!Number.isFinite(value)||value<80||value>250)return false;stepMs=value;clear();return true;}};
}
