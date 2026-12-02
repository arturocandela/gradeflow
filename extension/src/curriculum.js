/* Pure curricular configuration; no student data, no grade calculations. */
(function(root){
  "use strict";
  const code=/^(?:SA|RA)[1-9][0-9]{0,2}$/;
  const instrument=/^(?:PO|AA|AP|PI|AF|AR)(?:-Q)?\.[1-9]\d{0,2}\.[1-9]\d{0,2}(?:\.(?:[1-9]\d{0,2}|x))?$/;
  function validate(rows){
    const errors=[], clean=[], seen=new Set(), totals=new Map();
    if(!Array.isArray(rows)||!rows.length||rows.length>200)return {ok:false,errors:["Introduce entre 1 y 200 instrumentos."],rows:[],totals:[]};
    for(let i=0;i<rows.length;i++){
      const r=rows[i]||{}, sa=String(r.sa||"").trim().toUpperCase(), ra=String(r.ra||"").trim().toUpperCase();
      const item=String(r.instrument||"").trim().toUpperCase().replace(/\.X$/, ".x");
      const weight=typeof r.weight==="number"?r.weight:NaN;
      if(!code.test(sa)||!sa.startsWith("SA")||!code.test(ra)||!ra.startsWith("RA")||!instrument.test(item)||!Number.isInteger(weight)||weight<=0||weight>10000){
        errors.push("Fila "+(i+1)+": códigos o peso no válidos.");continue;
      }
      const key=item+"|"+ra;
      if(seen.has(key)){errors.push("Fila "+(i+1)+": instrumento y RA duplicados.");continue;}
      seen.add(key);clean.push({sa,ra,instrument:item,weight});
      totals.set(ra,(totals.get(ra)||0)+weight);
    }
    const sum=clean.reduce((n,r)=>n+r.weight,0);
    if(sum!==10000)errors.push("Los pesos del módulo deben sumar 100% (actual: "+sum/100+"%).");
    return {ok:errors.length===0,errors,rows:clean,totals:[...totals].map(([ra,weight])=>({ra,weight})).sort((a,b)=>Number(a.ra.slice(2))-Number(b.ra.slice(2)))};
  }
  function parse(text){
    const lines=String(text||"").trim().split(/\r?\n/).filter(l=>l.trim());
    if(lines.length>200)return validate([]);
    return validate(lines.map(l=>{
      const p=l.split(";").map(s=>s.trim());
      const weight=/^\d{1,3}(?:[.,]\d{1,2})?$/.test(p[3]||"")?Math.round(Number(p[3].replace(",","."))*100):NaN;
      return {sa:p[0],ra:p[1],instrument:p.length===4?p[2]:"",weight};
    }));
  }
  function serialize(rows){return rows.map(r=>[r.sa,r.ra,r.instrument,(r.weight/100).toFixed(2)].join(";")).join("\n");}
  const api=Object.freeze({validate,parse,serialize});
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GradeFlowCurriculum=api;
})(globalThis);
