/* Read-only check of the actual options of Moodle scales, not just their names. */
(function(root){
"use strict";
const norm=s=>String(s||"").normalize("NFKC").trim().toLowerCase().replace(/\s*\/\s*/g,"/").replace(/\s+/g," ");
function assess(scales){
 const named=scales.filter(s=>norm(s.name)==="no hecho/hecho");
 if(!named.length)return {status:"missing"};
 if(named.length!==1)return {status:"ambiguous"};
 const values=String(named[0].values||"").split(",").map(norm);
 return {status:values.length===2&&values[0]==="no hecho"&&values[1]==="hecho"?"valid":"incompatible"};
}
function parse(doc){
 if(doc.body?.id!=="page-grade-edit-scale-index")throw Error("Página de escalas no reconocida.");
 const entries=doc.querySelectorAll("table .scale_options");
 if(!entries.length)throw Error("Lista de escalas no verificable.");
 const scales=Array.from(entries,options=>{
  const cell=options.closest("td");if(!cell)throw Error("Escala sin nombre verificable.");
  const clone=cell.cloneNode(true),copy=clone.querySelector(".scale_options");
  if(!copy)throw Error("Opciones de escala no reconocidas.");
  copy.remove();return {name:clone.textContent.trim(),values:options.textContent};
 });
 return assess(scales);
}
const api={assess,parse};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GradeFlowScaleInventory=api;
})(globalThis);
