// Executed only by the Chromium smoke runner; opens the real lab page.
export async function checkMasterLab(){
 const $=id=>document.getElementById(id),wait=async(fn,label)=>{for(let i=0;i<200;i++){if(fn())return;await new Promise(r=>setTimeout(r,100));}throw Error("Timeout: "+label);};
 await wait(()=>$("metrics")?.textContent.includes("Arte 02.2A: WebP"),"assets");
 if($("style").value!=="pictorial-master"||$("density").value!=="64")throw Error("Estilo inicial incorreto");
 const canvas=$("world"),initial=canvas.toDataURL("image/png");
 if(canvas.width!==1024||canvas.height!==704)throw Error("Canvas inválido");
 $("compare-master").click();if($("master-panel").hidden)throw Error("Comparação não abriu");
 const ref=$("master-panel").querySelector("img");await ref.decode();if(ref.naturalWidth!==1024||ref.naturalHeight!==704)throw Error("Referência inválida");
 $("compare-master").click();if(!$("master-panel").hidden)throw Error("Comparação não fechou");
 document.querySelector('[data-move="down"]').click();const moved=canvas.toDataURL("image/png");if(moved===initial)throw Error("Movimento não alterou cena");
 $("reset").click();$("prepare-raster").click();
 await wait(()=>$("raster-status").textContent.startsWith("02.2A:")&&!$("prepare-raster").disabled,"preparação");
 const preparation=$("raster-status").textContent;
 $("benchmark-walk").click();await wait(()=>$("benchmark-result").textContent.includes("Caminhada automática:"),"caminhada");
 const benchmark=$("benchmark-result").textContent;
 if(!benchmark.includes("pictorial-master")||benchmark.includes("(fallback")||!benchmark.includes("draw inicial preparado")||!benchmark.includes("Superfícies G2 retidas: 0.00 MiB"))throw Error("Benchmark incorreto: "+benchmark);
 return {preparation,benchmark,initial:initial.split(",")[1],moved:moved.split(",")[1]};
}
