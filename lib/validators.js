export const UNITS=["kg","g","pcs","packet","litre","ml","dozen"];
export function cleanText(v,max=160){return String(v??"").trim().slice(0,max)}
export function validPhone(v){return !v || /^[+0-9 ()-]{7,18}$/.test(v)}
export function round2(v){return Math.round((Number(v)+Number.EPSILON)*100)/100}
