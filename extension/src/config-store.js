/* Course configuration transport. Only the dedicated non-numeric manual item is writable. */
(function(root){
"use strict";
const VERSION="0.5.30", REVISION=2;
const NAME="GF-CONFIG", norm=x=>String(x??"").trim().toLowerCase(), numeric=x=>/^[1-9]\d{0,14}$/.test(String(x??""));
function categoryVisibility(row,treeURL,base,course,expected){
 const links=Array.from(row.querySelectorAll("a[href]")).map(a=>{try{return new URL(a.getAttribute("href"),treeURL.href);}catch{return null;}}).filter(u=>u&&u.origin===treeURL.origin&&u.pathname===base+"action.php"&&["id","eid","action","sesskey"].every(key=>u.searchParams.getAll(key).length===1)&&u.searchParams.get("id")===course&&u.searchParams.get("eid")==="cg"+expected&&["hide","show"].includes(u.searchParams.get("action"))&&u.searchParams.get("sesskey"));
 if(links.length!==1)throw Error("Visibilidad no verificable en Moodle.");
 return {hidden:links[0].searchParams.get("action")==="show",link:links[0].searchParams.get("action")==="hide"?links[0]:null};
}
function encode(model,scale,appearance,curriculum,core,rules){
 const valid=curriculum.validate(model?.rows);
 if(!valid.ok)throw Error("El modelo curricular no es válido.");
 const bindings={};for(const code of new Set(valid.rows.map(r=>r.instrument))){
  const id=model.bindings?.[code];if(id!==undefined&&id!==""&&!numeric(id))throw Error("Identificador de vínculo no válido.");
  if(id!==undefined)bindings[code]=String(id);
 }
 const ids=Object.values(bindings).filter(Boolean);if(new Set(ids).size!==ids.length)throw Error("Vínculos duplicados.");
 return JSON.stringify({schema:1,curriculum:{version:4,rows:valid.rows,bindings},evaluation:{assumeScale010:scale!==false,capFailedRA:rules?.capFailedRA===true},appearance:core.visualPrefs(appearance)});
}
function decode(raw,curriculum,core){
 let parsed;try{parsed=JSON.parse(raw);}catch{throw Error("GF-CONFIG no contiene JSON válido.");}
 if(parsed?.metadata?.revision>REVISION)throw Error("Configuración más reciente que esta extensión. Actualiza GradeFlow.");
 if(parsed?.schema!==1||![3,4].includes(parsed.curriculum?.version)||typeof parsed.evaluation?.assumeScale010!=="boolean")throw Error("Versión de configuración no compatible.");
 if(parsed.evaluation.capFailedRA!==undefined&&typeof parsed.evaluation.capFailedRA!=="boolean")throw Error("Regla de evaluación no válida.");
 return JSON.parse(encode(parsed.curriculum,parsed.evaluation.assumeScale010,parsed.appearance,curriculum,core,parsed.evaluation));
}
function client(locationURL,course){
 const grader=new URL(locationURL),base=grader.pathname.replace(/\/report\/grader\/index\.php$/,"/edit/tree/");
 if(base===grader.pathname||!numeric(course)||grader.searchParams.get("id")!==course)throw Error("Curso no reconocido.");
 const url=(page,params)=>{const u=new URL(grader.href);u.pathname=base+page+".php";u.search="";u.hash="";for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);return u;};
 const treeURL=url("index",{id:course});
 async function get(u){
  const res=await fetch(u.href,{credentials:"same-origin",cache:"no-store"});
  const actual=new URL(res.url);
  if(!res.ok||actual.origin!==u.origin||actual.pathname!==u.pathname||(u.pathname===treeURL.pathname&&actual.searchParams.get("id")!==course))throw Error("Respuesta de Moodle no reconocida.");
  return new DOMParser().parseFromString(await res.text(),"text/html");
 }
 async function inventory(){
  const doc=await get(treeURL),tables=doc.querySelectorAll("table#grade_edit_tree_table");
  if(tables.length!==1)throw Error("No se reconoce la configuración de calificaciones.");
  const tree=tables[0],wrappers=Array.from(tree.querySelectorAll("tr.category[data-category]")).filter(r=>norm(r.querySelector(".column-name .rowtitle")?.textContent)==="gradeflow");
  if(wrappers.length===0){if(Array.from(tree.querySelectorAll("tr.item[data-parent-category]")).some(r=>norm(r.querySelector(".column-name .rowtitle .gradeitemheader")?.textContent)===norm(NAME)))throw Error("GF-CONFIG está fuera de GradeFlow.");return {parent:null,id:null};}
  if(wrappers.length!==1)throw Error("Hay varias categorías GradeFlow. Revisa la estructura en Moodle; no se modificará ninguna.");
  const parent=/^cg([1-9]\d{0,14})$/.exec(wrappers[0].getAttribute("data-category")||"")?.[1];
  if(!parent)throw Error("Categoría GradeFlow no reconocida.");
  const matches=Array.from(tree.querySelectorAll("tr.item[data-parent-category]")).filter(r=>norm(r.querySelector(".column-name .rowtitle .gradeitemheader")?.textContent)===norm(NAME));
  if(matches.length>1)throw Error("Hay varios GF-CONFIG. No se modificará ninguno.");
  const row=matches[0];
  if(!row)return {parent,id:null};
  const id=row.getAttribute("data-itemid");
  if(!numeric(id)||row.id!=="grade-item-ig"+id||row.getAttribute("data-parent-category")!=="cg"+parent)throw Error("GF-CONFIG no pertenece a GradeFlow o su ID no es válido.");
  return {parent,id};
 }
 async function formFor(info){
  const u=url("item",{courseid:course,...(info.id?{id:info.id,gpr_type:"edit",gpr_plugin:"tree",gpr_courseid:course}:{})});
  const doc=await get(u);
  const forms=Array.from(doc.querySelectorAll("form.mform")).filter(f=>f.querySelector('input[name="courseid"]')?.value===course&&f.querySelector('input[name="id"]')?.value===(info.id||"0"));
  if(forms.length!==1)throw Error("Formulario GF-CONFIG no reconocido.");
  const f=forms[0],field=n=>{const es=Array.from(f.elements).filter(e=>e.name===n);return es.length===1?es[0]:null;};
  const action=new URL(f.getAttribute("action")||"",u.href);
  if(action.origin!==u.origin||action.pathname!==u.pathname||f.method.toLowerCase()!=="post"||field("itemtype")?.value!=="manual"||field("_qf__edit_item_form")?.value!=="1"||!field("sesskey")?.value)throw Error("Formulario manual no reconocido.");
  const name=field("itemname"),type=field("gradetype"),value=field("iteminfo");
  if(!name||!type||!value)throw Error("Campos de configuración no reconocidos.");
  if(info.id&&(name.value!==NAME||type.value!=="3"))throw Error("GF-CONFIG debe ser un ítem manual de tipo Texto. No se modificará.");
  return {f,field,action,name,type,value};
 }
 async function read(){
  const info=await inventory();if(!info.id)return {exists:false,raw:null,parent:info.parent};
  const form=await formFor(info);return {exists:true,raw:form.value.value,parent:info.parent};
 }
 async function create(raw){
  const info=await inventory();if(!info.parent)throw Error("Configura primero la categoría GradeFlow.");if(info.id)throw Error("GF-CONFIG ya existe. No se sobrescribirá.");
  await checkConfigWriteAllowed(info.parent);
  const {f,field,action,name,type,value}=await formFor(info),parent=field("parentcategory"),submit=field("submitbutton");
  if(name.value.trim()||name.disabled||type.disabled||value.disabled||!Array.from(type.options||[]).some(o=>o.value==="3")||!parent||parent.disabled||!Array.from(parent.options||[]).some(o=>o.value===info.parent)||!submit||submit.disabled)throw Error("No se puede preparar un ítem de tipo Texto.");
  if(value.maxLength>=0&&raw.length>value.maxLength)throw Error("El campo Info ítem no admite esta configuración completa.");
  const payload=new FormData(f);
  payload.set("itemname",NAME);payload.set("gradetype","3");payload.set("iteminfo",raw);payload.set("parentcategory",info.parent);payload.set("submitbutton",submit.value);
  for(const key of ["grademax","grademin","scaleid","gradepass"])payload.delete(key);
  const fresh=await inventory();if(fresh.parent!==info.parent||fresh.id)throw Error("La configuración ha cambiado. Revisa Moodle antes de repetir.");
  await checkConfigWriteAllowed(info.parent);
  let saved;try{saved=await fetch(action.href,{method:"POST",body:new URLSearchParams(payload),credentials:"same-origin",cache:"no-store"});}
  catch{throw Error("Resultado incierto al crear GF-CONFIG. Comprueba Moodle antes de repetir.");}
  const actual=new URL(saved.url);
  if(!saved.ok||actual.origin!==treeURL.origin||actual.pathname!==treeURL.pathname||actual.searchParams.get("id")!==course)throw Error("Guardado no confirmado. Comprueba GF-CONFIG antes de repetir.");
  const result=await read();
  if(!result.exists||result.raw!==raw)throw Error("Moodle no ha devuelto el JSON íntegro. Revisa GF-CONFIG antes de repetir.");
  return result;
 }
 async function update(raw,expectedRaw){
  const info=await inventory();
  if(!info.id)throw Error("GF-CONFIG no existe. No se creará automáticamente.");
  const {f,field,action,value}=await formFor(info),submit=field("submitbutton");
  if(value.value!==expectedRaw)throw Error("Otro cambio ha actualizado GF-CONFIG. Recarga antes de guardar.");
  if(raw===expectedRaw)return {exists:true,raw};
  await checkConfigWriteAllowed(info.parent);
  if(value.disabled||!submit||submit.disabled||value.maxLength>=0&&raw.length>value.maxLength)throw Error("No se puede guardar la configuración completa.");
  const fresh=await inventory();if(fresh.parent!==info.parent||fresh.id!==info.id)throw Error("La configuración ha cambiado. Revisa Moodle antes de guardar.");
  await checkConfigWriteAllowed(info.parent);
  const latest=await formFor(fresh),latestSubmit=latest.field("submitbutton");
  if(latest.value.value!==expectedRaw)throw Error("Otro cambio ha actualizado GF-CONFIG. Recarga antes de guardar.");
  if(latest.value.disabled||!latestSubmit||latestSubmit.disabled||latest.value.maxLength>=0&&raw.length>latest.value.maxLength)throw Error("No se puede guardar la configuración completa.");
  const payload=new FormData(latest.f);
  payload.set("iteminfo",raw);payload.set("submitbutton",latestSubmit.value);
  let saved;try{saved=await fetch(latest.action.href,{method:"POST",body:new URLSearchParams(payload),credentials:"same-origin",cache:"no-store"});}
  catch{throw Error("Resultado incierto al guardar GF-CONFIG. Comprueba Moodle antes de repetir.");}
  const actual=new URL(saved.url);
  if(!saved.ok||actual.origin!==treeURL.origin||actual.pathname!==treeURL.pathname||actual.searchParams.get("id")!==course)throw Error("Guardado no confirmado. Recarga antes de repetir.");
  const result=await read();
  if(!result.exists||result.raw!==raw)throw Error("Moodle no ha devuelto la configuración íntegra. Recarga y comprueba GF-CONFIG.");
  return result;
 }
 async function visibility(expected){
  const doc=await get(treeURL),tables=doc.querySelectorAll("table#grade_edit_tree_table");
  if(tables.length!==1)throw Error("Configuración no reconocida.");
  const wrappers=Array.from(tables[0].querySelectorAll("tr.category[data-category]")).filter(r=>norm(r.querySelector(".column-name .rowtitle")?.textContent)==="gradeflow");
  if(wrappers.length!==1||!numeric(expected)||wrappers[0].getAttribute("data-category")!=="cg"+expected)throw Error("Categoría GradeFlow no confirmada.");
  return categoryVisibility(wrappers[0],treeURL,base,course,expected);
 }
 async function hide(expected){
  const state=await visibility(expected);
  if(state.hidden)return;
  if(!state.link)throw Error("Acción nativa de ocultación no encontrada.");
  const res=await fetch(state.link.href,{credentials:"same-origin",cache:"no-store"});
  if(!res.ok||new URL(res.url).origin!==treeURL.origin)throw Error("Ocultación no confirmada.");
  if(!(await visibility(expected)).hidden)throw Error("Moodle no confirma la ocultación.");
 }
 async function readCategories(){return root.GradeFlowMoodleInventory.parse(await get(treeURL));}
 async function checkConfigWriteAllowed(parent){
  const inventory=await readCategories(),categories=inventory.categories,roots=categories.filter(category=>!category.parent),matches=categories.filter(category=>category.id===parent);
  if(roots.length!==1||matches.length!==1||matches[0].parent!==roots[0].id)throw Error("No se puede verificar la visibilidad de la categoría GradeFlow o sus categorías superiores. Revisa su ubicación y visibilidad en Moodle antes de guardar.");
  const state=await visibility(parent);
  if(state.hidden)throw Error("La categoría GradeFlow está oculta. Guardar GF-CONFIG podría hacerla visible; no se ha modificado. Revisa su visibilidad en Moodle antes de guardar.");
 }
 async function readCategoryRecommendation(category){
  if(!numeric(category?.id))throw Error("Categoría no reconocida.");
  const u=url("category",{courseid:course,id:category.id});
  const response=await fetch(u.href,{credentials:"same-origin",cache:"no-store",signal:AbortSignal.timeout(8000)}),actual=new URL(response.url);
  if(!response.ok||actual.origin!==u.origin||actual.pathname!==u.pathname||actual.searchParams.get("courseid")!==course||actual.searchParams.get("id")!==category.id)throw Error("No se pudo verificar la categoría.");
  return root.GradeFlowGradebookRecommendations.inspect(new DOMParser().parseFromString(await response.text(),"text/html"),course,category);
 }
 return {read,create,update,visibility,hide,readCategories,readCategoryRecommendation,checkConfigWriteAllowed};
}
// Portable backups never include student records or session data.
function exportBackup(raw,source,curriculum,core){
 const config=decode(raw,curriculum,core);
 if(!numeric(source.course)||typeof source.origin!=="string"||typeof source.path!=="string")throw Error("Origen no válido.");
 return JSON.stringify({format:"gradeflow-backup",version:1,source:{origin:source.origin,path:source.path,course:source.course},config},null,2);
}
function importBackup(text,target,candidates,curriculum,core){
 if(typeof text!=="string"||text.length>262144)throw Error("Archivo demasiado grande.");
 let file;try{file=JSON.parse(text);}catch{throw Error("JSON no válido.");}
 if(file?.format!=="gradeflow-backup"||file.version!==1)throw Error("Formato de copia no compatible.");
 const config=decode(JSON.stringify(file.config),curriculum,core);
 const same=file.source?.origin===target.origin&&file.source?.path===target.path&&file.source?.course===target.course;
 const rows=config.curriculum.rows,bindings={},used=new Set();
 const unique=candidates.filter(c=>numeric(c.id)&&candidates.filter(d=>d.id===c.id).length===1);
 for(const code of new Set(rows.map(r=>r.instrument))){
   const saved=config.curriculum.bindings[code];
   if(same&&Object.hasOwn(config.curriculum.bindings,code)&&saved===""){bindings[code]="";continue;}
   // Even same-course IDs must still identify the same instrument code.
   const exact=unique.filter(c=>c.code===code&&!used.has(c.id));
   const chosen=same&&saved?exact.find(c=>c.id===saved):undefined;
   const match=chosen||(!same&&exact.length===1?exact[0]:null);
   if(match){bindings[code]=match.id;used.add(match.id);}
 }
 config.curriculum.bindings=bindings;
 return {config,same,linked:Object.values(bindings).filter(Boolean).length,total:new Set(rows.map(r=>r.instrument)).size};
}
function inspectConfig(raw,local,curriculum,core){
 const decoded=decode(raw,curriculum,core),parsed=JSON.parse(raw),meta=parsed.metadata;
 if(meta!==undefined&&(!meta||!Number.isInteger(meta.revision)||meta.revision<1||typeof meta.updatedWith!=="string"||typeof meta.updatedAt!=="string"||!Number.isFinite(Date.parse(meta.updatedAt))))throw Error("Metadatos de configuración no válidos.");
 if(meta?.revision>REVISION)throw Error("Configuración creada con una revisión más reciente. Actualiza GradeFlow.");
 const needsUpdate=!meta||meta.revision<REVISION||parsed.curriculum.version<4||typeof parsed.evaluation.capFailedRA!=="boolean";
 let comparison="absent",differences=[];
 if(local?.model!==undefined){
   try{
     if(!curriculum.validate(local.model?.rows).ok)throw Error("Modelo local no válido");
     const l=JSON.parse(encode(local.model,local.scale,local.appearance,curriculum,core,local.rules));
     const canonical=v=>JSON.stringify(v,(_k,x)=>x&&typeof x==="object"&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
     const normalizedRows=v=>v.slice().sort((a,b)=>canonical(a).localeCompare(canonical(b)));
     if(canonical(normalizedRows(l.curriculum.rows))!==canonical(normalizedRows(decoded.curriculum.rows)))differences.push("Modelo y pesos");
     if(canonical(l.curriculum.bindings)!==canonical(decoded.curriculum.bindings))differences.push("Vínculos");
     if(local.scale!==undefined&&l.evaluation.assumeScale010!==decoded.evaluation.assumeScale010)differences.push("Escala 0–10");
     if(local.rules!==undefined&&l.evaluation.capFailedRA!==decoded.evaluation.capFailedRA)differences.push("Reglas");
     if(local.appearance!==undefined&&canonical(l.appearance)!==canonical(decoded.appearance))differences.push("Apariencia (preferencia local global)");
     comparison=differences.length?"different":"equal";
   }catch{comparison="invalid";}
 }
 return {decoded,meta:meta||null,needsUpdate,comparison,differences};
}
function stamp(raw,previous,curriculum,core,now=new Date().toISOString()){
 const config=decode(raw,curriculum,core);
 const old=previous?inspectConfig(previous,null,curriculum,core).meta:null;
 return JSON.stringify({...config,metadata:{revision:REVISION,createdWith:old?.createdWith??null,updatedWith:VERSION,updatedAt:now,...(!previous?{createdWith:VERSION}:{})}});
}
const api=Object.freeze({encode,decode,client,exportBackup,importBackup,inspectConfig,stamp,categoryVisibility,VERSION,REVISION});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GradeFlowConfigStore=api;
})(globalThis);
