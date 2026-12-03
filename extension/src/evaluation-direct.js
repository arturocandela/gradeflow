/* Strict native single-view transport. No writes to numeric grade items. */
(function(root){
"use strict";
const norm=x=>String(x??"").normalize("NFKC").trim().toLowerCase().replace(/\s*\/\s*/g,"/").replace(/\s+/g," ");
const numeric=x=>/^[1-9]\d{0,14}$/.test(String(x??""));
function fieldUser(name,item){
 const m=/^finalgrade_([1-9]\d*)_([1-9]\d*)$/.exec(name||"");
 return m&&m[1]===item?m[2]:null;
}
function plan(rows,choices){
 const result=[];
 for(const row of rows){
   if(!Object.hasOwn(choices,row.user))continue;
   const choice=choices[row.user];
   if(choice!=="hecho"&&choice!=="no hecho")throw Error("Estado no válido.");
   if(!row.editable)throw Error("Estado no editable.");
   if(choice!==row.state)result.push({user:row.user,state:choice});
 }
 if(Object.keys(choices).some(id=>!rows.some(r=>r.user===id)))throw Error("Alumno fuera de la página verificada.");
 return result;
}
function client(graderURL,course,item,code){
 const grader=new URL(graderURL);
 if(!numeric(course)||!numeric(item)||!/^[-A-Za-z0-9._]+$/.test(code)||grader.searchParams.get("id")!==course||!/\/report\/grader\/index\.php$/.test(grader.pathname))throw Error("Contexto no reconocido.");
 const base=grader.pathname.replace(/\/report\/grader\/index\.php$/,"/");
 function url(path,params){const u=new URL(grader.origin+base+path);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);return u;}
 const single=url("report/singleview/index.php",{id:course,item:"grade",itemid:item});
 async function get(u){
  const res=await fetch(u.href,{credentials:"same-origin",cache:"no-store"});
  const actual=new URL(res.url);
  if(!res.ok||actual.origin!==u.origin||actual.pathname!==u.pathname)throw Error("Respuesta de Moodle no reconocida.");
  return new DOMParser().parseFromString(await res.text(),"text/html");
 }
 async function verify(){
  const edit=url("edit/tree/item.php",{id:item,courseid:course,gpr_type:"edit",gpr_plugin:"tree",gpr_courseid:course});
  const doc=await get(edit),forms=Array.from(doc.querySelectorAll("form.mform")).filter(f=>f.querySelector('input[name="courseid"]')?.value===course&&f.querySelector('input[name="id"]')?.value===item);
  if(forms.length!==1)throw Error("Formulario de control no reconocido.");
  const f=forms[0],value=n=>f.elements.namedItem(n)?.value;
  if(norm(value("itemname"))!==norm("GF-"+code)||value("itemtype")!=="manual"||value("gradetype")!=="2"||norm(f.querySelector('select[name="scaleid"]')?.selectedOptions?.[0]?.textContent)!=="no hecho/hecho")throw Error("Nombre, tipo o escala del control no confirmados.");
  const tree=(await get(url("edit/tree/index.php",{id:course}))).querySelector("table#grade_edit_tree_table");
  if(!tree)throw Error("Configuración no reconocida.");
  const wrappers=Array.from(tree.querySelectorAll("tr.category[data-category]")).filter(r=>norm(r.querySelector(".column-name .rowtitle")?.textContent)==="gradeflow");
  const items=Array.from(tree.querySelectorAll("tr.item[data-itemid]")).filter(r=>r.getAttribute("data-itemid")===item);
  if(wrappers.length!==1||items.length!==1||items[0].getAttribute("data-parent-category")!==wrappers[0].getAttribute("data-category"))throw Error("El control no pertenece a GradeFlow.");
 }
 async function read(){
  await verify();
  const doc=await get(single),table=doc.querySelector("#singleview-grades");
  if(!table)throw Error("No se reconoce la Vista Simple. Activa la edición de Moodle o usa la alternativa nativa.");
  const selects=Array.from(table.querySelectorAll("select[name]")).filter(n=>fieldUser(n.name,item));
  if(!selects.length)throw Error("La Vista Simple no ofrece estados editables. Activa la edición de Moodle.");
  const form=selects[0].form;
  if(!form||selects.some(n=>n.form!==form))throw Error("Formulario no reconocido.");
  const action=new URL(form.getAttribute("action")||"",single.href);
  if(action.origin!==single.origin||action.pathname!==single.pathname||form.method.toLowerCase()!=="post")throw Error("Acción de guardado no reconocida.");
  const elements=Array.from(form.elements),field=n=>elements.filter(e=>e.name===n);
  if(field("sesskey").length!==1||!field("sesskey")[0].value)throw Error("Sesión de guardado no confirmada.");
  // Never send a form containing another grade item or any unrecognized editable control.
  for(const n of elements){
   if(!n.name||n.disabled||n.type==="hidden"||n.type==="submit"||n.type==="button"||n.type==="reset")continue;
   if(!selects.includes(n))throw Error("El formulario contiene otros campos editables. Usa la Vista Simple nativa.");
  }
  if(elements.some(n=>/^finalgrade_/.test(n.name||"")&&!selects.includes(n)))throw Error("El formulario contiene calificaciones no reconocidas.");
  const payload=new FormData(form);
  const scope=k=>payload.get(k)??action.searchParams.get(k);
  if(scope("id")!==course||scope("item")!=="grade"||scope("itemid")!==item)throw Error("Destino del guardado no confirmado.");
  for(const [k] of payload)if(/^(?:finalgrade|feedback|override|overridden|exclude|excluded)_/.test(k)&&!fieldUser(k,item))throw Error("Campos de calificación adicionales. Usa la Vista Simple nativa.");
  const submits=elements.filter(n=>n.type==="submit"&&n.name&&!n.disabled);
  if(submits.length!==1)throw Error("Botón de guardado no reconocido.");
  const rows=selects.map(n=>{
   const user=fieldUser(n.name,item),options={};
   for(const label of ["hecho","no hecho"]){
    const matches=Array.from(n.options).filter(o=>norm(o.textContent)===label&&!o.disabled);
    if(matches.length!==1)throw Error("Escala no reconocida.");
    options[label]=matches[0].value;
   }
   const state=norm(n.selectedOptions[0]?.textContent);
   return {user,state:state==="hecho"||state==="no hecho"?state:"unknown",original:n.value,editable:!n.disabled&&!n.closest("[hidden],.d-none"),options,name:n.name};
  });
  if(new Set(rows.map(r=>r.user)).size!==rows.length)throw Error("Alumnos duplicados.");
  return {rows,payload,action,submit:submits[0]};
 }
 async function save(previous,choices){
  const changes=plan(previous.rows,choices);
  if(!changes.length)return {changed:0};
  const fresh=await read();
  if(JSON.stringify(previous.rows)!==JSON.stringify(fresh.rows))throw Error("Los estados o la página han cambiado. Vuelve a abrir el asistente.");
  for(const change of changes){
   const row=fresh.rows.find(r=>r.user===change.user);
   fresh.payload.set(row.name,row.options[change.state]);
  }
  fresh.payload.set(fresh.submit.name,fresh.submit.value);
  const res=await fetch(fresh.action.href,{method:"POST",body:new URLSearchParams(fresh.payload),credentials:"same-origin",cache:"no-store"});
  if(!res.ok||new URL(res.url).origin!==single.origin||new URL(res.url).pathname!==single.pathname)throw Error("Guardado no confirmado. Revisa Moodle antes de repetir.");
  const checked=await read();
  if(changes.some(c=>checked.rows.find(r=>r.user===c.user)?.state!==c.state))throw Error("Moodle no confirma todos los estados. Revisa antes de repetir.");
  return {changed:changes.length};
 }
 return {read,save};
}
const api=Object.freeze({fieldUser,plan,client});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GradeFlowDirect=api;
})(globalThis);
