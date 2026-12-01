// Áudio original sintetizado via Web Audio, sem arquivos externos.
const cues={
  step:[[135,.045,"triangle"]],hoe:[[105,.11,"triangle"],[78,.08,"triangle"]],
  seed:[[440,.055,"sine"],[660,.08,"sine"]],water:[[680,.055,"sine"],[460,.09,"sine"]],
  axe:[[155,.075,"triangle"],[92,.11,"triangle"]],pick:[[740,.045,"triangle"],[340,.10,"triangle"]],
  harvest:[[523,.065,"sine"],[659,.08,"sine"]],travel:[[392,.07,"sine"],[523,.10,"sine"]],
  talk:[[330,.055,"sine"],[440,.075,"sine"]],confirm:[[494,.06,"sine"],[659,.10,"sine"]],
  sleep:[[392,.10,"sine"],[262,.15,"sine"]]
};
export function createAudio({Context=globalThis.AudioContext??globalThis.webkitAudioContext,enabled=false}={}){
  let ctx=null,master=null,rain=null,rainGain=null,wantedRain=false,wantedWater=false,loopKind=null,visible=true,lastStep=-Infinity,active=!!enabled;
  const buffers=new Map();
  function stopRain(){if(rain){try{rain.stop();}catch{}rain.disconnect();rainGain?.disconnect();rain=null;rainGain=null;loopKind=null;}}
  function updateRain(){
    if(!active||!visible||(!wantedRain&&!wantedWater)||!ctx||ctx.state!=="running"){stopRain();return;}
    const kind=wantedRain?"rain":"water";if(rain&&loopKind===kind)return;stopRain();
    let buffer=buffers.get(kind);if(!buffer){buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const data=buffer.getChannelData(0);
    let value=0;for(let i=0;i<data.length;i++){value=(value+.04*(Math.random()*2-1))/.1e1;value*=kind==="water"?.985:.96;data[i]=kind==="water"?value*(.75+.25*Math.sin(i/ctx.sampleRate*Math.PI*2)):value;}
    buffers.set(kind,buffer);}
    rain=ctx.createBufferSource();rain.buffer=buffer;rain.loop=true;rainGain=ctx.createGain();rainGain.gain.value=kind==="water"?.10:.19;loopKind=kind;rain.connect(rainGain);rainGain.connect(master);rain.start();
  }
  async function unlock(){
    if(!active||!Context||!visible)return false;
    try{if(!ctx){ctx=new Context();master=ctx.createGain();master.gain.value=.22;master.connect(ctx.destination);}
      if(ctx.state!=="running")await ctx.resume();updateRain();return ctx.state==="running";
    }catch{return false;}
  }
  function play(id){
    if(!active||!visible||!ctx||ctx.state!=="running"||!Object.hasOwn(cues,id))return false;
    if(id==="step"&&ctx.currentTime-lastStep<.095)return false;
    if(id==="step")lastStep=ctx.currentTime;
    let t=ctx.currentTime;
    for(const [hz,duration,type] of cues[id]){
      const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz;
      g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(id==="step"?.12:.32,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+duration);
      o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.015);o.onended=()=>{o.disconnect();g.disconnect();};t+=duration*.8;
    }
    return true;
  }
  function setEnabled(v){active=!!v;if(!active){stopRain();if(master)master.gain.value=0;}else if(master)master.gain.value=.22;return active;}
  function setEnvironment({rainy,water=false,visible:shown=true}){wantedRain=!!rainy;wantedWater=!!water;visible=!!shown;if(master)master.gain.value=active&&visible?.22:0;updateRain();}
  return {unlock,play,setEnabled,setEnvironment,isEnabled:()=>active,supported:()=>!!Context};
}
