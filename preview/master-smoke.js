// Executed only by the Chromium smoke runner; opens the real lab page.
export async function checkMasterLab(){
 const $=id=>document.getElementById(id),wait=async(fn,label)=>{for(let i=0;i<200;i++){if(fn())return;await new Promise(r=>setTimeout(r,100));}throw Error("Timeout: "+label);};
 await wait(()=>$("metrics")?.textContent.includes("Arte 02.2C: WebP + SVG"),"assets");
 if($("style").value!=="pictorial-rural"||$("density").value!=="64")throw Error("Estilo inicial incorreto");
 const canvas=$("world"),initial=canvas.toDataURL("image/png");
 if(canvas.width!==1024||canvas.height!==704)throw Error("Canvas inválido");
 if(! $("metrics").textContent.includes("10 imagens carregadas"))throw Error("Carregamento inicial não seletivo: "+$("metrics").textContent);
 $("road-width").value="1.8";$("road-width").dispatchEvent(new Event("change"));if(canvas.toDataURL("image/png")===initial)throw Error("Calibração não alterou o Canvas");
 $("reset-calibration").click();
 $("rural-catalog").open=true;await wait(()=>$("rural-items").children.length===54&&$("rural-status").textContent.includes("imagens carregadas"),"catálogo");
 $("rural-family").value="fence";$("rural-family").dispatchEvent(new Event("change"));await wait(()=>$("rural-items").children.length===8,"cercas");
 $("rural-catalog").open=false;await wait(()=>$("rural-items").children.length===0,"liberação de previews");
 $("show-grid").checked=true;$("show-grid").dispatchEvent(new Event("change"));if(canvas.toDataURL("image/png")===initial)throw Error("Grade não foi desenhada");
 $("show-grid").checked=false;$("show-grid").dispatchEvent(new Event("change"));
 $("compare-master").click();if($("master-panel").hidden||!$("fixed-frame").checked)throw Error("Comparação não abriu com câmera fixa");
 const ref=$("master-panel").querySelector("img");await ref.decode();if(ref.naturalWidth!==1024||ref.naturalHeight!==704)throw Error("Referência inválida");
 $("compare-master").click();if(!$("master-panel").hidden||$("fixed-frame").checked)throw Error("Comparação não fechou");
 $("style").value="pictorial-h";$("style").dispatchEvent(new Event("change"));await wait(()=>$("metrics").textContent.includes("Arte pictorial-h: WebP"),"H sob demanda");
 if(!$("metrics").textContent.includes("12 imagens carregadas"))throw Error("Atlas histórico não carregado");
 $("style").value="pictorial-calibrated";$("style").dispatchEvent(new Event("change"));await wait(()=>$("metrics").textContent.includes("Arte 02.2B: WebP"),"comparação B");
 if(canvas.toDataURL("image/png")===initial)throw Error("Biblioteca não alterou o cenário");
 $("style").value="pictorial-rural";$("style").dispatchEvent(new Event("change"));await wait(()=>$("metrics").textContent.includes("Arte 02.2C: WebP + SVG"),"retorno C");
 document.querySelector('[data-move="down"]').click();const moved=canvas.toDataURL("image/png");if(moved===initial)throw Error("Movimento não alterou cena");
 $("reset").click();$("prepare-raster").click();
 await wait(()=>$("raster-status").textContent.startsWith("02.2C:")&&!$("prepare-raster").disabled,"preparação");
 const preparation=$("raster-status").textContent;
 $("benchmark-walk").click();await wait(()=>$("benchmark-result").textContent.includes("Caminhada automática:"),"caminhada");
 const benchmark=$("benchmark-result").textContent;
 if(!benchmark.includes("pictorial-rural")||benchmark.includes("(fallback")||!benchmark.includes("draw inicial preparado")||!benchmark.includes("Superfícies G2 retidas: 0.00 MiB"))throw Error("Benchmark incorreto: "+benchmark);
 return {preparation,benchmark,initial:initial.split(",")[1],moved:moved.split(",")[1]};
}
