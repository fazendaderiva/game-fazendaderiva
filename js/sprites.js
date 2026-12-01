// Sprites originais em pixels lógicos (24 × 24). Sem estado do jogo ou DOM.
export const appearances=Object.freeze({
  player:{skin:"#d8ab7f",hair:"#614735",shirt:"#b96a43",trim:"#e7b77b",pants:"#4d6573",hat:"straw"},
  ze:{skin:"#b98461",hair:"#645346",shirt:"#b97548",trim:"#f0d5a4",pants:"#66594a",hat:"cap",beard:true},
  ana:{skin:"#c58b68",hair:"#62483d",shirt:"#a95860",trim:"#e8cfa7",pants:"#77554d",hat:"bun",apron:true},
  chico:{skin:"#a86d4d",hair:"#483a31",shirt:"#647d92",trim:"#a2b8b3",pants:"#635d46",hat:"straw"},
  rosa:{skin:"#986347",hair:"#362e2b",shirt:"#8077a0",trim:"#e2c9a2",pants:"#655768",hat:"wrap",apron:true},
  "horta-north":{skin:"#ad7959",hair:"#47362c",shirt:"#64845c",trim:"#ebd6a8",pants:"#65594a",hat:"bun"},
  "dairy-south":{skin:"#bd8d6c",hair:"#59453a",shirt:"#8c755e",trim:"#d9bd8c",pants:"#4e626e",hat:"cap",beard:true},
  "horta-east":{skin:"#996849",hair:"#352b26",shirt:"#ad796c",trim:"#edd7ae",pants:"#526b65",hat:"wrap"},
  "dairy-north":{skin:"#c99b76",hair:"#686052",shirt:"#597f84",trim:"#d7c19a",pants:"#6d5e48",hat:"straw"}
});
export function drawCharacter(ctx,x,y,id="player",{face="down",step=0}={}){
  const p=appearances[id]??appearances.player;
  const r=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x+a),Math.round(y+b),w,h);};
  r(5,21,14,2,"#445b4166");
  r(7,15,4,5+step,p.pants);r(13,15,4,5-step,p.pants);
  r(6,20+step,5,2,"#4e392d");r(13,20-step,5,2,"#4e392d");
  r(6,10,12,8,p.shirt);r(7,11,2,6,p.trim);r(5,11,2,6,p.skin);r(18,11,2,6,p.skin);
  if(p.apron){r(10,12,6,6,p.trim);r(11,12,1,4,p.shirt);}
  r(8,4,10,8,p.skin);r(8,4,10,2,p.hair);r(7,6,2,4,p.hair);
  if(face==="up"){r(8,5,10,6,p.hair);}
  else{
    if(face!=="right")r(10,7,1,2,"#392d26");
    if(face!=="left")r(15,7,1,2,"#392d26");
    r(12,10,3,1,p.beard?p.hair:"#a86d55");
    if(p.beard)r(9,10,8,2,p.hair);
  }
  if(p.hat==="straw"){r(4,4,17,2,"#956d3b");r(8,1,10,3,"#d6b46f");r(8,3,10,1,"#9d673a");}
  if(p.hat==="cap"){r(8,1,10,4,"#596a49");r(7,4,13,2,"#405238");}
  if(p.hat==="bun"){r(8,1,10,4,p.hair);r(15,0,5,4,p.hair);r(14,3,4,1,"#d6a26c");}
  if(p.hat==="wrap"){r(7,1,12,5,"#dec9a5");r(8,4,10,1,"#ac816b");r(17,3,3,5,"#dec9a5");}
}
export function drawPortrait(canvas,id){
  canvas.width=72;canvas.height=72;
  const ctx=canvas.getContext("2d");ctx.imageSmoothingEnabled=false;ctx.fillStyle="#e8d8b7";ctx.fillRect(0,0,72,72);
  ctx.save();ctx.scale(3,3);drawCharacter(ctx,0,0,id);ctx.restore();
}
