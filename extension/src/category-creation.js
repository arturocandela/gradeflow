/* Experimental local-only Moodle category writer. No retries after uncertain writes. */
(function(root){
"use strict";
const numeric=s=>/^[1-9]\d{0,14}$/.test(String(s||""));
function identityFingerprint(categories){return JSON.stringify(categories.map(c=>[c.id,c.parent||"",c.title]).sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true})));}
function fingerprint(categories){return JSON.stringify(categories.map(c=>[c.id,c.parent||"",c.title,c.guard||null]).sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true})));}
function client(locationURL,course,inventory,core){
 const grader=new URL(locationURL);
 if(grader.origin!=="http://localhost:8282"||grader.pathname!=="/grade/report/grader/index.php"||grader.searchParams.get("id")!==course||!numeric(course))throw Error("La creación experimental solo está disponible en el laboratorio local.");
 const tree=new URL('/grade/edit/tree/index.php',grader);tree.searchParams.set('id',course);
 const formURL=new URL('/grade/edit/tree/category.php',grader);formURL.searchParams.set('courseid',course);
 async function get(url,expectedParam,expectedValue){
  const response=await fetch(url.href,{credentials:'same-origin',cache:'no-store'}),actual=new URL(response.url);
  if(!response.ok||actual.origin!==url.origin||actual.pathname!==url.pathname||actual.searchParams.get(expectedParam)!==expectedValue)throw Error('Respuesta de Moodle o curso no reconocidos.');
  return new DOMParser().parseFromString(await response.text(),'text/html');
 }
 async function read(){return inventory.parse(await get(tree,'id',course)).categories;}
 function validateForm(doc,parent,categories){
  const forms=Array.from(doc.querySelectorAll('form.mform')).filter(f=>f.querySelector('input[name="courseid"]')?.value===course&&f.querySelector('input[name="id"]')?.value==='0');
  if(forms.length!==1)throw Error('Formulario nuevo de categoría no reconocido.');
  const form=forms[0],field=name=>{const found=Array.from(form.elements).filter(e=>e.name===name);return found.length===1?found[0]:null;};
  const parents=Array.from(form.elements).filter(e=>e.name==='parentcategory');
  if(parents.length>1)throw Error('Selector de categoría padre ambiguo.');
  const action=new URL(form.getAttribute('action')||'',formURL.href),name=field('fullname'),submit=field('submitbutton'),selector=parents[0]||null;
  if(action.origin!==formURL.origin||action.pathname!==formURL.pathname||form.method.toLowerCase()!=='post'||field('id')?.value!=='0'||field('courseid')?.value!==course||field('_qf__edit_category_form')?.value!=='1'||!field('sesskey')?.value||!name||name.disabled||name.value.trim()||!submit||submit.disabled)throw Error('Formulario de categoría no verificable.');
  const root=categories.filter(c=>!c.parent);
  if(selector){
   if(selector.tagName!=='SELECT'||selector.disabled||Array.from(selector.options).filter(o=>o.value===parent&&!o.disabled).length!==1)throw Error('Categoría padre no disponible de forma única.');
  }else if(root.length!==1||categories.length!==1||root[0].id!==parent){
   throw Error('Moodle no permite verificar la categoría padre.');
  }
  return {form,action,submit,selector};
 }
 async function apply(operations,expected,shouldContinue=()=>true,onProgress=()=>{}){
  if(!Array.isArray(operations)||!operations.length||operations.length>200)throw Error('Plan de creación vacío o demasiado largo.');
  let baseline=await read();
  if(fingerprint(baseline)!==fingerprint(expected))throw Error('La estructura ha cambiado. Actualiza el inventario antes de continuar.');
  const created=new Map();let completed=0;
  try{
   for(const op of operations){
    if(!shouldContinue())throw Error('Operación interrumpida.');
    if(op.kind!=='category'||typeof op.name!=='string'||!core.parseLabel(op.name)||core.parseLabel(op.name).code!==op.name)throw Error('Nombre de categoría no reconocido.');
    const parent=op.parent||created.get(op.parentName);
    if(!numeric(parent)||!baseline.some(c=>c.id===parent))throw Error('Categoría padre no verificada.');
    let ancestor=baseline.find(c=>c.id===parent);
    while(ancestor){if(ancestor.title.trim().toLowerCase()==='gradeflow')throw Error('No se puede crear dentro de GradeFlow.');ancestor=baseline.find(c=>c.id===ancestor.parent);}
    if(baseline.some(c=>core.parseLabel(c.title)?.code===op.name))throw Error('Ya existe una categoría con el mismo código.');
    const doc=await get(formURL,'courseid',course),prepared=validateForm(doc,parent,baseline);
    const fresh=await read();
    if(fingerprint(fresh)!==fingerprint(baseline)||!shouldContinue())throw Error('La estructura ha cambiado o la operación se ha interrumpido.');
    const payload=new FormData(prepared.form);
    for(const [,value] of payload)if(typeof value!=='string')throw Error('El formulario contiene campos no admitidos.');
    payload.set('fullname',op.name);payload.set('submitbutton',prepared.submit.value);
    if(prepared.selector)payload.set('parentcategory',parent);
    onProgress(`Creando ${op.name}…`);
    let response;
    try{response=await fetch(prepared.action.href,{method:'POST',body:new URLSearchParams(payload),credentials:'same-origin',cache:'no-store'});}catch{throw Error('Resultado incierto al enviar. Revisa Moodle antes de repetir.');}
    const actual=new URL(response.url);
    if(!response.ok||actual.origin!==tree.origin||actual.pathname!==tree.pathname||actual.searchParams.get('id')!==course)throw Error('Guardado no confirmado. Revisa Moodle antes de repetir.');
    let after;try{after=await read();}catch{throw Error('No se pudo verificar el resultado. Revisa Moodle antes de repetir.');}
    const oldIds=new Set(baseline.map(c=>c.id)),added=after.filter(c=>!oldIds.has(c.id));
    if(added.length!==1||after.length!==baseline.length+1||identityFingerprint(after.filter(c=>oldIds.has(c.id)))!==identityFingerprint(baseline)||added[0].title.trim()!==op.name||added[0].parent!==parent)throw Error('Resultado ambiguo. Revisa Moodle antes de repetir.');
    created.set(op.name,added[0].id);baseline=after;completed++;
   }
   return {completed,categories:baseline};
  }catch(e){throw Error(`${completed} categorías verificadas. ${e.message}`);}
 }
 return {read,apply};
}
const api={client,fingerprint};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GradeFlowCategoryCreation=api;
})(globalThis);
