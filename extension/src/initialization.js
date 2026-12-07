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
function compare(rows,saved){
 const key=r=>r.instrument+"|"+r.ra;
 const incoming=new Map(rows.map(r=>[key(r),r])),current=new Map((saved?.rows||[]).map(r=>[key(r),r]));
 const changes=[];
 for(const [k,r] of incoming){
  const old=current.get(k);
  if(!old)changes.push({kind:"added",incoming:r,current:null});
  else if(old.sa!==r.sa||old.weight!==r.weight||!!old.fundamental!==!!r.fundamental)changes.push({kind:"changed",incoming:r,current:old});
 }
 for(const [k,r] of current)if(!incoming.has(k))changes.push({kind:"removed",incoming:null,current:r});
 return {configured:!!saved,changes,equal:!!saved&&changes.length===0};
}
const api={plan,compare};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GradeFlowInitialization=api;
})(globalThis);
