// Guardas de domínio compartilhadas: quantidades discretas e representáveis no save.
export const isCount=n=>Number.isSafeInteger(n)&&n>=0;
export const roomFor=(current,amount)=>isCount(current)&&isCount(amount)&&Number.isSafeInteger(current+amount);
export const remainingCapacity=current=>isCount(current)?Number.MAX_SAFE_INTEGER-current:0;
