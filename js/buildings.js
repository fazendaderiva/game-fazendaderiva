// Arquitetura modular autoral em pixels lógicos. Sem DOM, save ou regras de negócio.
// A geometria visual não altera as colisões: todos os pixels ficam no footprint.
const palette=(wall,shade,roof,roofLight,roofDark,trim)=>({wall,shade,roof,roofLight,roofDark,trim});
const palettes={
 cream:palette("#f0dfbc","#bdb294","#ad6246","#c77b55","#784a3c","#647e78"),
 white:palette("#f3ecd8","#c0c4b1","#b76d4e","#d08a61","#824e3d","#79929a"),
 ochre:palette("#d9bc83","#ae946c","#a65e45","#c27b53","#764737","#59756c"),
 mint:palette("#b8c7ac","#8fa086","#a96b4e","#c78761","#774b3b","#526c60"),
 blue:palette("#c7d0cb","#9faeaa","#777e83","#a1aaac","#4b5b62","#526f85"),
 wood:palette("#bc966e","#8f7055","#a76a4d","#c4875d","#764e39","#74543d"),
 brick:palette("#bb8062","#94634f","#8e8170","#b1a18a","#605c50","#73583f")
};
export const conservationStates=Object.freeze(["closed","repair","restored"]);
export const buildingProfiles=Object.freeze({
 "farm-house":{style:"house",palette:"cream"},
 church:{style:"church",palette:"white"},
 court:{style:"court",palette:"blue"},
 "social-center":{style:"center",palette:"mint",condition:"closed"},
 store:{style:"shop",palette:"ochre"},
 school:{style:"school",palette:"cream",condition:"closed"},
 "horta-north":{style:"shed",palette:"wood",entry:"north"},
 "ranch-north":{style:"stable",palette:"wood",entry:"west"},
 "dairy-north":{style:"dairy",palette:"white"},
 livestock:{style:"barn",palette:"brick"},
 "horta-east":{style:"shed",palette:"mint",entry:"north"},
 "ranch-east":{style:"stable",palette:"wood",entry:"north"},
 "dairy-south":{style:"dairy",palette:"cream"}
});
export function profileFor(b){
 return buildingProfiles[b.id]??{style:({home:"house",church:"church",court:"court",closed:"center",shop:"shop",barn:"barn"})[b.type]??"house",palette:"cream"};
}
export function conditionFor(b,override){const p=profileFor(b);return p.condition?(conservationStates.includes(override)?override:p.condition):"restored";}
// Comandos independentes do renderer: Canvas e prancha SVG consomem a mesma arte.
export function buildingPixels(b,{tile=24,condition}={}){
 const profile=profileFor(b),p=palettes[profile.palette]??palettes.cream;
 const state=conditionFor(b,condition),W=b.w*24,H=b.h*24,commands=[],scale=tile/24;
 const r=(x,y,w,h,color)=>{
  const x0=Math.max(0,Math.round(x)),y0=Math.max(0,Math.round(y)),x1=Math.min(W,Math.round(x+w)),y1=Math.min(H,Math.round(y+h));
  if(x1>x0&&y1>y0)commands.push({x:(b.x*24+x0)*scale,y:(b.y*24+y0)*scale,w:(x1-x0)*scale,h:(y1-y0)*scale,color});
 };
 const x=5,y=4,w=W-10,h=H-10,front=H-6,mid=Math.floor(W/2),wallY=Math.round(H*.60);
 const dark="#504538",glass="#547276",wood="#70513d";
 const window=(a,b,ww=13,hh=15,boarded=false)=>{
  r(a-2,b-2,ww+4,hh+4,p.trim);r(a,b,ww,hh,boarded?"#866e51":glass);
  if(boarded){for(let j=0;j<hh;j+=5)r(a,b+j,ww,2,"#b39772");}
  else{r(a+2,b+2,ww-4,3,"#a8bdba");r(a+ww/2-1,b,2,hh,p.trim);r(a,b+hh/2-1,ww,2,p.trim);}
  r(a-3,b+hh,ww+6,3,p.shade);
 };
 const door=(a,b,ww,hh,closed=false)=>{
  r(a-3,b-3,ww+6,hh+3,p.trim);r(a,b,ww,hh,closed?"#81725a":dark);
  r(a+2,b+2,ww-4,hh-2,closed?"#a18b68":wood);
  for(let j=5;j<ww-2;j+=5)r(a+j,b+2,1,hh-2,"#8e6c4c");
  r(a+ww-5,b+hh/2,2,2,"#d6b36d");r(a-4,b+hh,ww+8,3,"#a99b80");
 };
 const roof=(a,b,ww,hh,metal=false)=>{
  r(a,b+3,ww,hh,p.roofDark);r(a,b,ww,hh-3,p.roof);
  const ridge=b+Math.round(hh*.45);
  r(a,b,ww,Math.max(2,ridge-b),p.roofLight);r(a,ridge-2,ww,3,p.roofDark);
  for(let i=5;i<ww;i+=metal?12:9)r(a+i,b+2,1,hh-6,p.roofDark);
  if(!metal)for(let j=7;j<hh-3;j+=7)r(a,b+j,ww,1,p.roofDark);
  r(a,b+hh-4,ww,3,p.roofDark);r(a,b,ww,2,p.roofLight);
 };
 // Base e fachada. Telhado recuado e sombra interna, sem invadir o terreiro.
 r(4,7,W-5,H-8,"#394b394d");
 r(x+3,wallY,w-6,front-wallY,p.wall);r(x+3,front-5,w-6,5,p.shade);
 r(x+3,wallY,3,front-wallY,p.shade);
 const closed=state==="closed",repair=state==="repair";
 if(profile.style==="court"){
  // Galpão esportivo coberto, frente aberta: leitura distinta da igreja.
  roof(x,y,w,Math.round(H*.66),true);
  const top=Math.round(H*.66);r(x+4,top,w-8,front-top,"#4e716c");
  r(x+9,top+4,w-18,front-top-8,"#71958b");
  r(mid-1,top+4,2,front-top-8,"#dddac1");
  for(const a of [x+4,mid-3,W-x-9])r(a,top,5,front-top,p.trim);
  r(x,front-2,w,3,p.shade);
 }else if(profile.style==="church"){
  roof(x+5,14,w-10,wallY-9);
  r(mid-22,3,44,wallY+3,p.wall);r(mid-22,3,5,wallY+3,p.shade);
  // Torre central e cruz contidas no lote.
  for(let j=0;j<7;j++)r(mid-24+j*3,18-j*2,48-j*6,3,p.roof);
  r(mid-2,0,4,14,dark);r(mid-7,5,14,3,dark);
  window(mid-7,23,14,17);r(mid-4,29,8,8,"#b99759");
  door(mid-13,front-26,26,26);
  window(22,wallY+7,14,16);window(W-36,wallY+7,14,16);
  r(mid-20,front-1,40,4,"#b4ab94");
 }else{
  roof(x,y,w,wallY-y+4,["shed","stable","barn","dairy"].includes(profile.style));
  const doorWidth=profile.style==="stable"||profile.style==="barn"?30:profile.style==="dairy"?25:19;
  const doorH=Math.min(26,front-wallY-4),doorY=front-doorH;
  door(mid-doorWidth/2,doorY,doorWidth,doorH,closed);
  const winY=wallY+7,winH=Math.max(9,Math.min(16,front-winY-5));
  for(let a=18;a<W-26;a+=30)if(Math.abs(a+7-mid)>doorWidth/2+10)window(a,winY,14,winH,closed);
  if(profile.style==="house"){
   // Varanda frontal, pilares e banco dentro do footprint.
   r(x+6,wallY+2,w-12,9,p.roofDark);r(x+6,wallY,w-12,7,p.roofLight);
   for(const a of [x+12,mid-27,mid+24,W-x-16])r(a,wallY+8,4,front-wallY-8,p.trim);
   r(x+20,front-8,19,5,wood);
  }
  if(profile.style==="shop"){
   r(mid-24,wallY-5,48,11,"#f1dfaf");r(mid-20,wallY-2,40,2,p.trim);
   for(let i=0;i<7;i++)r(mid-24+i*7,wallY+6,7,8,i%2?"#f0dfbc":"#a75e44");
   r(mid-24,wallY+13,48,2,p.roofDark);
  }
  if(["school","center"].includes(profile.style)){
   r(mid-23,wallY-4,46,10,state==="closed"?"#a49b82":"#eee6cd");
   for(let a=mid-17;a<mid+18;a+=7)r(a,wallY-1,4,2,p.trim);
   if(closed||repair){
    for(let i=0;i<5;i++){
     const a=12+i*31%(W-25),b=wallY+7+i*9%Math.max(10,front-wallY-10);
     r(a,b,4,2,p.shade);r(a+3,b+2,2,5,"#93816e");
    }
    if(closed){r(mid-11,doorY+5,22,3,"#b59b73");r(mid-11,doorY+15,22,3,"#b59b73");r(10,front-4,20,3,"#647d55");r(W-31,front-4,21,3,"#647d55");}
    if(repair){for(let a=12;a<W-12;a+=26)r(a,wallY+1,2,front-wallY-1,"#ad8455");for(let b=wallY+6;b<front;b+=12)r(10,b,W-20,2,"#ad8455");}
   }
  }
  if(profile.style==="stable"||profile.style==="barn"){
   r(mid-doorWidth/2+2,doorY+5,doorWidth-4,doorH-5,"#514535");
   r(mid-2,doorY+4,4,doorH-4,"#a68663");
  }
  if(profile.style==="dairy"){r(W-26,front-15,11,13,"#bdc6c1");r(W-28,front-15,15,3,"#e5e5d6");r(W-24,front-18,7,3,"#899b98");}
  if(profile.style==="shed"){for(let a=13;a<W-13;a+=16){r(a,front-10,10,8,"#8b6c45");r(a+1,front-11,8,3,"#77935a");}}
  // Entradas laterais/superiores correspondem ao acesso do POI; sem portal nesta prévia.
  if(profile.entry==="north"){r(mid-11,0,22,5,p.trim);r(mid-8,1,16,3,dark);}
  if(profile.entry==="west"){r(0,Math.round(H*.42),5,24,p.trim);r(1,Math.round(H*.42)+3,3,18,dark);}
 }
 return commands;
}
export function drawBuilding(ctx,b,options){for(const p of buildingPixels(b,options)){ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.w,p.h);}}
