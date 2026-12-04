/* Read-only native gradebook category inventory. No inferred totals or aggregation weights. */
(function(root){
"use strict";
const idPattern=/^[1-9]\d{0,14}$/;
const categoryId=value=>/^cg([1-9]\d{0,14})$/.exec(value||"")?.[1]||null;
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
  categories.push({id,parent,title});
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
  }else items.push({id,parent,title});
 }
 return {categories:categories.map(c=>({...c,totalId:totals.get(c.id)||null})),items};
}
function hierarchy(categories){
 validate(categories);
 const out=[];
 function walk(parent,depth){for(const c of categories.filter(c=>c.parent===parent)){out.push({...c,depth});walk(c.id,depth+1);}}
 walk(null,0);return out;
}
const api={parse,validate,hierarchy};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GradeFlowMoodleInventory=api;
})(globalThis);
