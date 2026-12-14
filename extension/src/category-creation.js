/* Experimental local-only Moodle category writer. No retries after uncertain writes. */
(function(root){
"use strict";
const numeric=s=>/^[1-9]\d{0,14}$/.test(String(s||""));
function identityFingerprint(categories){return JSON.stringify(categories.map(c=>[c.id,c.parent||"",c.title]).sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true})));}
function fingerprint(categories){return JSON.stringify(categories.map(c=>[c.id,c.parent||"",c.title,c.guard||null]).sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true})));}
function describeInventoryChange(before,after){
 if(identityFingerprint(before)!==identityFingerprint(after))return "Ha cambiado la identidad o la jerarquía de categorías.";
 const labels={gradeMax:"máximo",coefficient:"coeficiente",displayedWeight:"ponderación mostrada",aggregation:"agregación",hidden:"estado nativo",status:"estado nativo",total:"total"};
 const changes=[];
 for(const old of before){const current=after.find(c=>c.id===old.id);if(!current)continue;
  for(const key of Object.keys(labels))if((old.guard?.[key]??null)!==(current.guard?.[key]??null))changes.push(old.title+" ("+labels[key]+")");
 }
 return changes.length?"Han cambiado datos observados: "+[...new Set(changes)].join("; ")+". Moodle puede recalcularlos, pero también podrían deberse a otra modificación.":"Han cambiado datos del inventario que no se pueden identificar.";
}
function itemChanges(before,after){
 if(!Array.isArray(before)||!Array.isArray(after))return [];
 const changes=[];
 for(const item of before){
  if(!numeric(item.id)||!numeric(item.parent)||typeof item.title!=='string'||!item.title.trim()||before.filter(x=>x.id===item.id).length!==1)continue;
  const matches=after.filter(x=>x.id===item.id);
  if(matches.length!==1||matches[0].parent!==item.parent||matches[0].title!==item.title)continue;
  for(const [key,label] of [['gradeMax','máximo'],['coefficient','coeficiente'],['displayedWeight','ponderación mostrada']]){
   const old=item.guard?.[key],current=matches[0].guard?.[key];
   if(old!=null&&current!=null&&old!==current)changes.push({title:item.title,field:label,before:old,after:current});
  }
 }
 return changes;
}
function recommendedFields(form){
 const field=name=>{const values=Array.from(form.elements).filter(e=>e.name===name);return values.length===1?values[0]:null;};
 const aggregation=field('aggregation'),type=field('grade_item_gradetype');
 if(!aggregation||aggregation.tagName!=='SELECT'||aggregation.disabled||Array.from(aggregation.options||[]).filter(o=>o.value==='10'&&!o.disabled).length!==1)throw Error('La media ponderada no está disponible en este formulario. Consulta con la administración de Moodle.');
 if(!type||type.tagName!=='SELECT'||type.disabled||Array.from(type.options||[]).filter(o=>o.value==='1'&&!o.disabled).length!==1)throw Error('El tipo de calificación numérica no está disponible.');
 for(const name of ['grade_item_grademin','grade_item_grademax','grade_item_gradepass']){
  const element=field(name);
  if(!element||element.tagName!=='INPUT'||element.disabled||element.readOnly)throw Error('No se puede preparar el rango 0–10 y aprobado 5.');
 }
}
function setRecommended(payload){
 for(const [name,value] of [['aggregation','10'],['grade_item_gradetype','1'],['grade_item_grademin','0'],['grade_item_grademax','10'],['grade_item_gradepass','5']])payload.set(name,value);
}
function client(locationURL,course,inventory,core,recommendations){
 const grader=new URL(locationURL);
 if(grader.origin!=="http://localhost:8282"||grader.pathname!=="/grade/report/grader/index.php"||grader.searchParams.get("id")!==course||!numeric(course))throw Error("La creación experimental solo está disponible en el laboratorio local.");
 const tree=new URL('/grade/edit/tree/index.php',grader);tree.searchParams.set('id',course);
 const formURL=new URL('/grade/edit/tree/category.php',grader);formURL.searchParams.set('courseid',course);
 async function get(url,expectedParam,expectedValue){
  const response=await fetch(url.href,{credentials:'same-origin',cache:'no-store'}),actual=new URL(response.url);
  if(!response.ok||actual.origin!==url.origin||actual.pathname!==url.pathname||actual.searchParams.get(expectedParam)!==expectedValue||(url.pathname===formURL.pathname&&actual.searchParams.get('courseid')!==course))throw Error('Respuesta de Moodle o curso no reconocidos. Comprueba tus permisos y si la sesión sigue activa.');
  return new DOMParser().parseFromString(await response.text(),'text/html');
 }
 async function readInventory(){return inventory.parse(await get(tree,'id',course));}
 async function read(){return (await readInventory()).categories;}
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
 async function checkRecommendation(operations,expected,shouldContinue=()=>true){
  if(!Array.isArray(operations)||!operations.length)throw Error('Plan de creación vacío.');
  const op=operations[0];
  if(!numeric(op.parent))throw Error('No se puede comprobar el formulario para la primera categoría.');
  const current=await read();
  if(fingerprint(current)!==fingerprint(expected)||!shouldContinue())throw Error('La estructura ha cambiado. Actualiza el inventario antes de continuar.');
  const {form}=validateForm(await get(formURL,'courseid',course),op.parent,current);
  recommendedFields(form);
  if(fingerprint(await read())!==fingerprint(current)||!shouldContinue())throw Error('La estructura ha cambiado. Actualiza el inventario antes de continuar.');
 }
 async function verifyRecommended(category){
  try{
   const editURL=new URL(formURL.href);editURL.searchParams.set('id',category.id);
   const edit=await get(editURL,'id',category.id);
   if(!recommendations||recommendations.inspect(edit,course,category).status!=='ok')throw Error('ajustes diferentes');
  }catch{throw Error('Categoría '+category.title+' creada, pero sus ajustes no han podido confirmarse. Revisa Moodle antes de repetir.');}
 }
 async function applyPlan(operations,expected,shouldContinue=()=>true,onProgress=()=>{},internal=false){
  if(!Array.isArray(operations)||!operations.length||operations.length>200)throw Error('Plan de creación vacío o demasiado largo.');
  const initial=await readInventory();let baseline=initial.categories;
  if(fingerprint(baseline)!==fingerprint(expected))throw Error('La estructura ha cambiado. Actualiza el inventario antes de continuar.');
  async function compareItems(){
   const current=await readInventory();
   if(!Array.isArray(initial.items)||!Array.isArray(current.items))throw Error('No se han podido comparar los ítems existentes.');
   return itemChanges(initial.items,current.items);
  }
  const created=new Map(),recommendedIds=[],verifiedNames=[];let completed=0,submitted=false;
  try{
   for(const op of operations){
    if(!shouldContinue())throw Error('Operación interrumpida.');
    if(op.kind!=='category'||typeof op.name!=='string'||(internal?op.name!=='GradeFlow':(!core.parseLabel(op.name)||core.parseLabel(op.name).code!==op.name)))throw Error('Nombre de categoría no reconocido.');
    const parent=op.parent||created.get(op.parentName);
    if(!numeric(parent)||!baseline.some(c=>c.id===parent))throw Error('Categoría padre no verificada.');
    let ancestor=baseline.find(c=>c.id===parent);
    while(ancestor){if(ancestor.title.trim().toLowerCase()==='gradeflow')throw Error('No se puede crear dentro de GradeFlow.');ancestor=baseline.find(c=>c.id===ancestor.parent);}
    if(baseline.some(c=>internal?c.title.trim().toLowerCase()==='gradeflow':core.parseLabel(c.title)?.code===op.name))throw Error('Ya existe una categoría con el mismo nombre o código.');
    const doc=await get(formURL,'courseid',course),prepared=validateForm(doc,parent,baseline);
    if(internal&&prepared.selector&&Array.from(prepared.selector.options||[]).some(option=>option.textContent.replace(/^[\s\-–—]+/u,'').trim().toLowerCase()==='gradeflow'))throw Error('Moodle ya muestra una categoría GradeFlow en el selector. Revisa su identidad antes de continuar.');
    recommendedFields(prepared.form);
    const fresh=await read();
    if(!shouldContinue())throw Error('La operación se ha interrumpido; no se ha enviado la siguiente categoría.');
    if(fingerprint(fresh)!==fingerprint(baseline))throw Error(describeInventoryChange(baseline,fresh)+' No se ha enviado la siguiente categoría.');
    const payload=new FormData(prepared.form);
    for(const [,value] of payload)if(typeof value!=='string')throw Error('El formulario contiene campos no admitidos.');
    payload.set('fullname',op.name);payload.set('submitbutton',prepared.submit.value);
    if(prepared.selector)payload.set('parentcategory',parent);
    setRecommended(payload);
    onProgress(`Creando ${op.name}…`);
    let response;
    try{submitted=true;response=await fetch(prepared.action.href,{method:'POST',body:new URLSearchParams(payload),credentials:'same-origin',cache:'no-store'});}catch{throw Error('Resultado incierto al enviar. Revisa Moodle antes de repetir.');}
    const actual=new URL(response.url);
    if(!response.ok||actual.origin!==tree.origin||actual.pathname!==tree.pathname||actual.searchParams.get('id')!==course)throw Error('Guardado no confirmado. Revisa Moodle antes de repetir.');
    let after;try{after=await read();}catch{throw Error('No se pudo verificar el resultado. Revisa Moodle antes de repetir.');}
    const oldIds=new Set(baseline.map(c=>c.id)),added=after.filter(c=>!oldIds.has(c.id));
    if(added.length!==1||after.length!==baseline.length+1||identityFingerprint(after.filter(c=>oldIds.has(c.id)))!==identityFingerprint(baseline)||added[0].title.trim()!==op.name||added[0].parent!==parent)throw Error('Resultado ambiguo. Revisa Moodle antes de repetir.');
    await verifyRecommended(added[0]);recommendedIds.push(added[0].id);
    created.set(op.name,added[0].id);baseline=after;completed++;verifiedNames.push(op.name);
   }
   // Recheck earlier parents after their children have been created.
   const finalInventory=await readInventory(),final=finalInventory.categories;
   if(identityFingerprint(final)!==identityFingerprint(baseline))throw Error('La estructura cambió tras la creación. Revisa Moodle antes de repetir.');
   for(const id of recommendedIds)await verifyRecommended(final.find(c=>c.id===id));
   const changes=[];
   for(const previous of expected){
    const current=final.find(c=>c.id===previous.id);if(!current)continue;
    for(const [key,label] of [['gradeMax','máximo'],['coefficient','coeficiente'],['displayedWeight','ponderación mostrada'],['aggregation','agregación'],['hidden','visibilidad'],['status','estado']]){
     const before=previous.guard?.[key],after=current.guard?.[key];
     if(before!=null&&after!=null&&before!==after)changes.push({title:previous.title,field:label,before,after});
    }
   }
   changes.push(...itemChanges(initial.items,finalInventory.items));
   return {completed,categories:final,changes,compareItems};
  }catch(e){
   const error=Error(`${completed} categorías verificadas. ${e.message}`);
   error.verifiedNames=verifiedNames.slice();
   if(submitted){
    error.compareItems=compareItems;
    try{error.itemChanges=await compareItems();error.itemComparisonAvailable=true;}
    catch{error.itemComparisonAvailable=false;}
   }
   throw error;
  }
 }
 function apply(operations,expected,shouldContinue,onProgress){return applyPlan(operations,expected,shouldContinue,onProgress,false);}
 function createInternal(expected,shouldContinue,onProgress){
  const roots=expected.filter(category=>!category.parent);
  if(roots.length!==1||!numeric(roots[0].id))throw Error('No se puede identificar la categoría raíz del curso.');
  return applyPlan([{kind:'category',name:'GradeFlow',parent:roots[0].id}],expected,shouldContinue,onProgress,true);
 }
 return {read,checkRecommendation,apply,createInternal};
}
const api={client,fingerprint,describeInventoryChange,recommendedFields,setRecommended,itemChanges};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GradeFlowCategoryCreation=api;
})(globalThis);
