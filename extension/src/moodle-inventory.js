/* Read-only native gradebook category inventory. No inferred totals or aggregation weights. */
(function(root){
"use strict";
const idPattern=/^[1-9]\d{0,14}$/;
const categoryId=value=>/^cg([1-9]\d{0,14})$/.exec(value||"")?.[1]||null;
// Moodle may show a calculated weight even when its internal coefficient is zero.
function displayedWeight(row,totalId){
 if(!idPattern.test(totalId||""))return null;
 const inputs=Array.from(row.querySelectorAll?.('td.column-weight input')||[]).filter(input=>input.name==='weight_'+totalId&&input.type==='text');
 if(inputs.length!==1)return null;
 const text=String(inputs[0].value||'').trim();
 if(!/^\d+(?:[.,]\d+)?$/.test(text))return null;
 const value=Number(text.replace(',','.'));
 return Number.isFinite(value)?String(value):null;
}
function validate(categories){
 const ids=new Map();
 for(const c of categories){
  if(!idPattern.test(c.id||"")||!c.title?.trim()||ids.has(c.id))throw Error("Categoría sin identidad única.");
  ids.set(c.id,c);
 }
 for(const c of categories){
  const seen=new Set([c.id]);let parent=c.parent;
  while(parent){
   if(seen.has(parent)||!ids.has(parent))throw Error("Jerarquía de categorías no verificable.");
   seen.add(parent);parent=ids.get(parent).parent;
  }
 }
 return categories;
}
function parse(doc){
 const tables=doc.querySelectorAll("table#grade_edit_tree_table");
 if(tables.length!==1)throw Error("No se reconoce la tabla de configuración de Moodle.");
 const tree=tables[0],categories=[];
 for(const row of tree.querySelectorAll("tr.category")){
  const id=categoryId(row.getAttribute("data-category"));
  const raw=row.getAttribute("data-parent-category"),parent=categoryId(raw);
  if(raw&&raw!=="cg0"&&raw!=="0"&&!parent)throw Error("Categoría padre no reconocida.");
  const title=row.querySelector(".column-name .rowtitle")?.textContent.trim();
  // Opaque native metadata is retained only to notice changes, never to infer weights.
  const total=row.getAttribute("data-itemid");
  const guard={aggregation:row.getAttribute("data-aggregation"),gradeMax:row.getAttribute("data-grademax"),
   coefficient:row.getAttribute("data-aggregationcoef"),hidden:row.getAttribute("data-hidden"),
   total,displayedWeight:displayedWeight(row,total),status:row.querySelector(".column-status")?.textContent.replace(/\s+/g," ").trim()||""};
  categories.push({id,parent,title,guard});
 }
 if(!categories.length)throw Error("No se ha podido identificar la categoría raíz del curso.");
 validate(categories);
 if(categories.filter(c=>!c.parent).length!==1)throw Error("No se ha podido verificar una raíz única.");
 const totals=new Map(),items=[];
 for(const row of tree.querySelectorAll("tr.item")){
  const id=row.getAttribute("data-itemid"),parent=categoryId(row.getAttribute("data-parent-category"));
  const title=row.querySelector(".column-name .rowtitle .gradeitemheader")?.textContent.trim();
  if(!idPattern.test(id||"")||!parent||!title||row.id!=="grade-item-ig"+id)continue;
  // Only an explicit native total marker establishes the item type.
  const type=row.getAttribute("data-itemtype");
  if(type==="category"||type==="course"){
   if(totals.has(parent))totals.set(parent,null);else totals.set(parent,id);
  }else if(!row.classList?.contains('categoryitem')&&!row.classList?.contains('courseitem')){
   items.push({id,parent,title,guard:{gradeMax:row.getAttribute('data-grademax'),coefficient:row.getAttribute('data-aggregationcoef'),displayedWeight:displayedWeight(row,id)}});
  }
 }
 return {categories:categories.map(c=>({...c,totalId:totals.get(c.id)||null})),items};
}
function hierarchy(categories){
 validate(categories);
 const out=[];
 function walk(parent,depth){for(const c of categories.filter(c=>c.parent===parent)){out.push({...c,depth});walk(c.id,depth+1);}}
 walk(null,0);return out;
}
// Match names conservatively; a matching name is not proof of a usable grade total.
function compare(rows,categories,candidates,bindings,parseLabel){
 const codes=[...new Set(rows.map(r=>r.instrument))];
 return codes.map(code=>{
  const matches=categories.filter(c=>c.parent&&parseLabel(c.title)?.code===code);
  const visible=candidates.filter(c=>c.code===code);
  const bound=candidates.find(c=>c.id===bindings?.[code]);
  return {code,ras:[...new Set(rows.filter(r=>r.instrument===code).map(r=>r.ra))],matches:matches.map(c=>c.id),suggested:visible.length===1?visible[0].id:null,status:bound?"linked":matches.length===1?"exists":matches.length>1?"ambiguous":"not-found"};
 });
}
// A plan is advisory: an absent code is not proof of an absent category.
function adaptationPlan(rows,categories,candidates,bindings,parseLabel){
 const tree=hierarchy(categories),root=tree.find(c=>!c.parent);
 if(!root||tree.length!==categories.length)throw Error("Raíz del curso no verificable.");
 const excluded=new Set();
 for(const c of tree)if(c.title.trim().toLowerCase()==="gradeflow"||excluded.has(c.parent))excluded.add(c.id);
 const parents=tree.filter(c=>!excluded.has(c.id)).map(c=>({id:c.id,title:c.title,depth:c.depth}));
 const unique=[...new Set(rows.map(r=>r.instrument))];
 const entries=unique.map(code=>{
  const members=rows.filter(r=>r.instrument===code),sas=[...new Set(members.map(r=>r.sa))],ras=[...new Set(members.map(r=>r.ra))];
  const matches=tree.filter(c=>c.parent&&parseLabel(c.title)?.code===code);
  const visible=candidates.filter(c=>c.code===code),id=bindings?.[code];
  const bound=id&&candidates.filter(c=>c.id===id).length===1&&unique.filter(k=>bindings?.[k]===id).length===1;
  let status=bound?"linked":id?"review-binding":matches.length>1||visible.length>1?"ambiguous":matches.length||visible.length?"reuse":"propose";
  const saMatches=sas.length===1?tree.filter(c=>!excluded.has(c.id)&&c.parent&&parseLabel(c.title)?.code===sas[0]):[];
  const defaultParent=saMatches.length===1?saMatches[0].id:"";
  const newParent=sas.length===1&&!saMatches.length&&!tree.some(c=>parseLabel(c.title)?.code===sas[0])?sas[0]:null;
  return {code,sas,ras,status,matches:matches.map(c=>c.title),defaultParent,newParent};
 });
 return {root:root.id,parents,entries};
}
function progress(rows,categories,candidates,draft,saved,parseLabel){
 const plan=adaptationPlan(rows,categories,candidates,draft,parseLabel);
 const confirmed=plan.entries.filter(entry=>entry.status==='linked'&&saved?.[entry.code]&&saved[entry.code]===draft?.[entry.code]).length;
 const proposed=plan.entries.filter(entry=>entry.status==='propose');
 return {total:plan.entries.length,confirmed,pending:plan.entries.length-confirmed,proposals:proposed.length,saProposals:new Set(proposed.map(entry=>entry.newParent).filter(Boolean)).size,review:plan.entries.filter(entry=>['reuse','ambiguous','review-binding'].includes(entry.status)).length};
}
function selectedOperations(plan,choices){
 const ops=[],newParents=new Set();
 for(const r of plan.entries){
  const choice=choices?.[r.code];if(r.status!=="propose"||!choice?.selected)continue;
  const parent=choice.parent;
  if(plan.parents.some(p=>p.id===parent))ops.push({kind:"category",name:r.code,parent});
  else if(r.newParent&&parent==="new:"+r.newParent){
   if(!newParents.has(r.newParent)){newParents.add(r.newParent);ops.push({kind:"category",name:r.newParent,parent:plan.root});}
   ops.push({kind:"category",name:r.code,parentName:r.newParent});
  }
 }
 return ops;
}
function suggestedParent(entry){return entry?.defaultParent||(entry?.newParent?"new:"+entry.newParent:"");}
function locationDescription(entry,parent,parents){
 if(!parent)return "Selecciona dónde quieres colocar este instrumento.";
 if(entry?.newParent&&parent==="new:"+entry.newParent)return "Si la incluyes en el plan, se propondrá crear la categoría «"+entry.newParent+"» en el curso y «"+entry.code+"» dentro. Aún no se ha creado ninguna.";
 const matches=parents.filter(item=>item.id===parent);
 return matches.length===1?"Si la incluyes en el plan, se propondrá crear la categoría «"+entry.code+"» dentro de «"+matches[0].title+"». Aún no se ha creado.":"La ubicación seleccionada ya no está disponible; actualiza la estructura.";
}
// Prepare a reviewable proposal against a freshly supplied inventory; never writes.
function preflight(rows,categories,candidates,bindings,choices,parseLabel){
 const plan=adaptationPlan(rows,categories,candidates,bindings,parseLabel),errors=[];
 const selected=Object.entries(choices||{}).filter(([,choice])=>choice?.selected);
 for(const [code,choice] of selected){
  const entry=plan.entries.find(e=>e.code===code);
  if(!entry||entry.status!=="propose"){errors.push(code+": ya no es una propuesta inequívoca.");continue;}
  if(!plan.parents.some(p=>p.id===choice.parent)&&!(entry.newParent&&choice.parent==="new:"+entry.newParent))errors.push(code+": categoría padre no verificable.");
 }
 const operations=errors.length?[]:selectedOperations(plan,choices);
 if(!errors.length&&operations.filter(op=>plan.entries.some(e=>e.code===op.name)).length!==selected.length)errors.push("El plan no contiene todas las selecciones.");
 return {ok:errors.length===0,errors,operations:errors.length?[]:operations};
}
const api={parse,validate,hierarchy,compare,adaptationPlan,progress,selectedOperations,suggestedParent,locationDescription,preflight,displayedWeight};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GradeFlowMoodleInventory=api;
})(globalThis);
