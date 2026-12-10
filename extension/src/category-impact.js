/* Local creation impact: compare only readable course totals on the current grader page. */
(function(root){
'use strict';
const id=value=>/^[1-9]\d{0,14}$/.test(String(value||''));
function capture(doc){
 const tables=doc.querySelectorAll('table#user-grades');if(tables.length!==1)return null;
 const rows=[...tables[0].querySelectorAll('tr.userrow')];if(!rows.length)return null;
 const values=new Map();let item=null;
 for(const row of rows){
  const user=row.getAttribute('data-uid'),cells=row.querySelectorAll('td.course[data-itemid]');
  if(!id(user)||values.has(user)||cells.length!==1)return null;
  const cell=cells[0],current=cell.getAttribute('data-itemid');if(!id(current)||item&&item!==current)return null;item=current;
  const nodes=cell.querySelectorAll('.gradevalue');let value=null;
  const hidden=nodes.length===1?nodes[0].closest('[hidden],.d-none,[aria-hidden="true"]'):null;
  if(nodes.length===1&&!row.matches('[hidden],.d-none,[aria-hidden="true"]')&&!cell.querySelector('input,select,textarea,.gradingerror')&&(!hidden||!cell.contains(hidden))){
   const text=nodes[0].textContent.trim();if(/^\d+(?:[.,]\d+)?$/.test(text)){const n=Number(text.replace(',','.'));if(Number.isFinite(n))value=n;}
  }
  values.set(user,value);
 }
 return {item,values};
}
function compare(before,after){
 if(!before||!after||before.item!==after.item||before.values.size!==after.values.size||![...before.values.keys()].every(id=>after.values.has(id)))return {status:'unknown',changed:0,compared:0,unreadable:0};
 let changed=0,compared=0,unreadable=0;
 for(const [id,value] of before.values){const next=after.values.get(id);if(value===null||next===null){unreadable++;continue;}compared++;if(value!==next)changed++;}
 return {status:compared?'compared':'unknown',changed,compared,unreadable};
}
function message(result){
 const notice=' Solo se compara la página actual, no todo el curso; Moodle puede recalcular después. Revisa las notas oficiales, máximos y pesos en Moodle.';
 if(result.status!=='compared')return ' No se han podido comparar los totales del curso en esta página.'+notice;
 const summary=result.changed?' Se han observado cambios en '+result.changed+' de '+result.compared+' totales de curso legibles en esta página.':' No se han observado cambios en los '+result.compared+' totales de curso legibles en esta página.';
 return summary+(result.unreadable?' Hay '+result.unreadable+' totales sin valor comparable.':'')+notice;
}
const api=Object.freeze({capture,compare,message});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GradeFlowCategoryImpact=api;
})(globalThis);
