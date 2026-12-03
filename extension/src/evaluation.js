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
const api=Object.freeze({inspect});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GradeFlowEvaluation=api;
})(globalThis);
