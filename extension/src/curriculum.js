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
      if(!code.test(sa)||!sa.startsWith("SA")||!code.test(ra)||!ra.startsWith("RA")||!instrument.test(item)||!Number.isInteger(weight)||weight<0||weight>10000||r.fundamental!==undefined&&typeof r.fundamental!=="boolean"){
        errors.push("Fila "+(i+1)+": códigos o peso no válidos.");continue;
      }
      const key=item+"|"+ra;
      if(seen.has(key)){errors.push("Fila "+(i+1)+": instrumento y RA duplicados.");continue;}
      seen.add(key);clean.push({sa,ra,instrument:item,weight,...(r.fundamental===true?{fundamental:true}:{})});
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
      return {sa:p[0],ra:p[1],instrument:p.length===4||p.length===5?p[2]:"",weight,...(p.length===5?{fundamental:p[4]==="SI"?true:p[4]==="NO"?false:null}:{})};
    }));
  }
  function serialize(rows){return rows.map(r=>[r.sa,r.ra,r.instrument,(r.weight/100).toFixed(2),...(r.fundamental?["SI"]:[])].join(";")).join("\n");}
  // Bind only explicit Moodle grade-item identifiers; never column positions.
  function bindings(rows, candidates, saved) {
    const codes=[...new Set(rows.map(r=>r.instrument))];
    const valid=candidates.filter(c=>/^[1-9]\d{0,14}$/.test(c.id));
    const unique=valid.filter(c=>valid.filter(d=>d.id===c.id).length===1);
    return codes.map(code=>{
      const id=typeof saved?.[code]==="string"?saved[code]:"";
      const chosen=unique.find(c=>c.id===id);
      return {code,id,available:!!chosen,suggestions:unique.filter(c=>c.code===code).map(c=>c.id)};
    });
  }
  function suggestedBindings(rows,candidates,saved={}) {
    const entries=bindings(rows,candidates,saved);
    const reserved=new Set(entries.map(e=>e.id).filter(Boolean));
    const result=Object.create(null);
    for(const entry of entries){
      if(entry.id){result[entry.code]=entry.id;continue;}
      // Respect explicit saved empty choices; only suggest on new instruments.
      if(Object.hasOwn(saved,entry.code)){result[entry.code]="";continue;}
      if(entry.suggestions.length===1&&!reserved.has(entry.suggestions[0])){
        result[entry.code]=entry.suggestions[0];reserved.add(entry.suggestions[0]);
      }
    }
    return result;
  }
  function cleanBindings(rows, selections, candidates) {
    const out=Object.create(null), used=new Set();
    for(const entry of bindings(rows,candidates,selections)){
      if(!entry.id){if(Object.hasOwn(selections,entry.code))out[entry.code]="";continue;}
      if(!entry.available||used.has(entry.id))return null;
      used.add(entry.id);out[entry.code]=entry.id;
    }
    return out;
  }
  // No inferred scale. Numeric values are comparable only with an explicit 0–10 range.
  function numericGrade(value){
    const text=String(value??"").trim();
    if(!/^\d{1,6}(?:[.,]\d{1,8})?$/.test(text))return null;
    const n=Number(text.replace(",","."));
    return Number.isFinite(n)?n:null;
  }
  function raSummary(rows, values){
    const result=[];
    for(const ra of [...new Set(rows.map(r=>r.ra))].sort((a,b)=>Number(a.slice(2))-Number(b.slice(2)))){
      const members=rows.filter(r=>r.ra===ra);
      const total=members.reduce((n,r)=>n+r.weight,0);
      let weighted=0, known=0;
      const items=members.map(r=>{
        const v=values[r.instrument]||{};
        const n=numericGrade(v.text);
        const comparable=v.min===0&&v.max===10&&n!==null&&n>=0&&n<=10;
        if(comparable){weighted+=n*r.weight;known+=r.weight;}
        return {instrument:r.instrument,weight:r.weight,text:v.text||"—",status:v.status||"unknown",comparable};
      });
      // Only a fully comparable RA receives a calculated estimate.
      result.push({ra,weight:total,estimate:known===total&&total>0?weighted/total:null,known,weighted,items});
    }
    return result;
  }
  // Apply rounding only to the final provisional grade, not intermediate RAs.
  function roundFinal(value){
    if(typeof value!=="number"||!Number.isFinite(value)||value<0||value>10)return null;
    return value>=4&&value<5?Math.trunc(value):Math.round(value);
  }
  const api=Object.freeze({validate,parse,serialize,bindings,suggestedBindings,cleanBindings,numericGrade,raSummary,roundFinal});
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GradeFlowCurriculum=api;
})(globalThis);
