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
// Only explicitly completed instruments participate in the provisional mark.
// A missing comparable grade on a completed instrument is inconsistent, not zero.
function assessedSummary(rows,states,values){
 let weight=0,weighted=0,missing=0;
 for(const r of rows){
   if(states[r.instrument]!=="done")continue;
   const v=values[r.instrument]||{},text=String(v.text??"").trim();
   const n=/^\d{1,6}(?:[.,]\d{1,8})?$/.test(text)?Number(text.replace(",",".")):NaN;
   if(v.min!==0||v.max!==10||!Number.isFinite(n)||n<0||n>10){missing+=r.weight;continue;}
   weight+=r.weight;weighted+=n*r.weight;
 }
 return {weight,missing,estimate:weight>0&&missing===0?weighted/weight:null};
}
function progressSegments(rows,states,values){
 let assessed=0,gradedOnly=0,missing=0;
 for(const r of rows){
   const comparable=assessedSummary([r],{[r.instrument]:"done"},values).weight===r.weight;
   if(states[r.instrument]==="done"){assessed+=r.weight;if(!comparable)missing+=r.weight;}
   else if(comparable)gradedOnly+=r.weight;
 }
 return {assessed,gradedOnly,missing};
}
// Fundamental status is per RA relation, independent of its contribution weight.
function fundamentalStatus(rows,states,values){
 let failed=false,missing=false,pending=false;
 for(const r of rows.filter(r=>r.fundamental===true)){
  if(states[r.instrument]!=="done"){pending=true;continue;}
  const v=values[r.instrument]||{},text=String(v.text??"").trim();
  const n=/^\d{1,6}(?:[.,]\d{1,8})?$/.test(text)?Number(text.replace(",",".")):NaN;
  if(v.min!==0||v.max!==10||!Number.isFinite(n)||n<0||n>10)missing=true;
  else if(n<5)failed=true;
 }
 return failed?"failed":missing?"missing":pending?"pending":"ok";
}
// A failed fundamental must not hide another finalized fundamental without a grade.
function hasMissingFundamental(rows,states,values){
 return rows.some(r=>r.fundamental===true&&fundamentalStatus([r],states,values)==="missing");
}
// An incomplete or unreadable RA cannot trigger the failed-RA rule.
function moduleMark(rows,states,values,roundFinal,rules){
 const summary=assessedSummary(rows,states,values),rounded=roundFinal(summary.estimate);
 const failed=[];
 for(const ra of new Set(rows.map(r=>r.ra))){
   const members=rows.filter(r=>r.ra===ra);
   if(!members.every(r=>states[r.instrument]==="done"))continue;
   const result=assessedSummary(members,states,values),fundamental=fundamentalStatus(members,states,values);
   if(!hasMissingFundamental(members,states,values)&&result.estimate!==null&&(result.estimate<5||fundamental==="failed"))failed.push(ra);
 }
 const capped=rules?.capFailedRA===true&&rounded!==null&&rounded>4&&failed.length>0;
 return {raw:summary.estimate,rounded:capped?4:rounded,capped,failed};
}
// Configuration diagnostics never change calculations.
function linkIssues(rows,bindings,available){
 return [...new Set(rows.map(r=>r.instrument))].flatMap(code=>{
   const id=bindings?.[code],reason=!id?"unlinked":!available.has(code)?"unavailable":null;
   return reason?[{code,reason,ras:[...new Set(rows.filter(r=>r.instrument===code).map(r=>r.ra))]}]:[];
 });
}
// Incomplete setup is normal; attention is needed when a finalized instrument lacks a link.
function needsLinkAttention(issues,finalized){
 return issues.some(i=>finalized.has(i.code));
}
const api=Object.freeze({inspect,readState,progress,assessedSummary,progressSegments,fundamentalStatus,hasMissingFundamental,moduleMark,linkIssues,needsLinkAttention});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GradeFlowEvaluation=api;
})(globalThis);
