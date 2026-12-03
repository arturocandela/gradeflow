/* Read-only evaluation-control inventory. Never infer scale or aggregation safety from names. */
(function(root){
"use strict";
function inspect(codes,categories,items){
  const found=categories.filter(c=>c.title.trim().toLowerCase()==="gradeflow");
  const category=found.length===1?found[0]:null;
  const rows=[...new Set(codes)].map(code=>{
    const name="GF-"+code;
    const matches=items.filter(i=>i.title.trim().toUpperCase()===name.toUpperCase());
    const inside=category&&category.id?matches.filter(i=>i.parent===category.id):[];
    const item=inside.length===1&&matches.length===1?inside[0]:null;
    const status=!category?"category-pending":matches.length===0?"not-found":!item?"ambiguous":"found";
    return {code,name,status,item,scaleVerified:!!item&&item.scaleVerified===true};
  });
  return {category,categoryStatus:found.length===0?"not-found":found.length>1?"ambiguous":"found",rows};
}
// Interpret only the literal values of the configured scale, never numeric grades.
function readState(text){
 const v=String(text??"").normalize("NFKC").trim().toLowerCase().replace(/\s+/g," ");
 if(v==="hecho")return "done";
 if(v==="no hecho")return "pending";
 return "unknown";
}
function progress(rows,states){
 let done=0,pending=0,unknown=0;
 for(const r of rows){
   const state=states[r.instrument];
   if(state==="done")done+=r.weight;
   else if(state==="pending")pending+=r.weight;
   else unknown+=r.weight;
 }
 return {done,pending,unknown};
}
const api=Object.freeze({inspect,readState,progress});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GradeFlowEvaluation=api;
})(globalThis);
