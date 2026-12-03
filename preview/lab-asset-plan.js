// Dependencies of the historical renderers, including their fallback chains.
const A=["venda-lab"],G=[...A,"lopes-solo"],P=[...G,"lopes-pictorico"],C=[...P,"lopes-materials-v2","lopes-objects-v2"],D=[...C,"lopes-isolated-v3"],F=[...D,"lopes-verges"],H=[...F,"lopes-materials-h","lopes-verges-h"],M=[...F,"lopes-verges-h","lopes-materials-master"];
const plans={base:[],procedural:[],asset:A,ground:G,pictorial:P,"pictorial-v2":C,"pictorial-v3":D,"pictorial-v4":D,"pictorial-v5":F,"pictorial-g1":F,"pictorial-g2":F,"pictorial-h":H,"pictorial-master":M,"pictorial-calibrated":M,"pictorial-rural":[...M,"lopes-rural-ground"],"pictorial-landscape":[...M,"venda-ground-d","venda-fence-d"]};
export function styleAssets(style){return [...(plans[style]??[])];}
export function needsBinary(style){return ["pictorial-g1","pictorial-g2","pictorial-h","pictorial-master","pictorial-calibrated","pictorial-rural","pictorial-landscape"].includes(style);}
