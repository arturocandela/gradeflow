/* Read-only curricular planning. Weights are absolute module contributions. */
(function(root){
"use strict";
function plan(rows,candidates,mode="existing"){
 if(!["existing","complete","new"].includes(mode))throw Error("Modo no válido");
 const unique=candidates.filter(c=>/^[1-9]\d{0,14}$/.test(c.id)&&candidates.filter(d=>d.id===c.id).length===1);
 const instruments=[...new Set(rows.map(r=>r.instrument))].map(code=>{
  const members=rows.filter(r=>r.instrument===code),sas=[...new Set(members.map(r=>r.sa))],matches=unique.filter(c=>c.code===code);
  return {code,sas,weight:members.reduce((n,r)=>n+r.weight,0),matches:matches.map(c=>c.id),action:mode==="new"?"propose":matches.length===1?"link":matches.length>1?"review":mode==="complete"?"propose":"pending"};
 });
 const sas=[...new Set(rows.map(r=>r.sa))].map(sa=>({sa,weight:rows.filter(r=>r.sa===sa).reduce((n,r)=>n+r.weight,0)}));
 return {instruments,sas,unmatched:unique.filter(c=>!instruments.some(r=>r.matches.includes(c.id))).map(c=>c.id)};
}
const api={plan};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GradeFlowInitialization=api;
})(globalThis);
