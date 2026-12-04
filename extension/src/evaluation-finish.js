/* Read-only contextual guidance. Native Moodle handles all state edits. */
(()=>{
"use strict";
const params=new URLSearchParams(location.search),hash=new URLSearchParams(location.hash.slice(1));
// The native edit-mode toggle may drop the URL fragment. Retain only the
// explicitly opened control context for this tab, never pupil data.
const key="gradeflow.singleview.context.v1";
if(hash.get("gf-evaluation")!=="1"&&params.get("item")==="grade"){
 try{
  const saved=JSON.parse(sessionStorage.getItem(key)||"null");
  if(saved&&saved.path===location.pathname&&saved.course===params.get("id")&&saved.item===params.get("itemid")&&Date.now()-saved.at>=0&&Date.now()-saved.at<600000){
   for(const [k,v] of Object.entries(saved.hash))hash.set(k,v);
  }else sessionStorage.removeItem(key);
 }catch{}
}
const course=hash.get("course"),item=hash.get("item"),code=hash.get("code");
if(hash.get("gf-evaluation")!=="1"||!/^[-A-Za-z0-9._]+$/.test(code||"")||! /^[1-9]\d{0,14}$/.test(item||"")||! /^[1-9]\d{0,14}$/.test(course||"")||params.get("id")!==course||params.get("itemid")!==item||params.get("item")!=="grade")return;
try{sessionStorage.setItem(key,JSON.stringify({path:location.pathname,course,item,at:Date.now(),hash:{"gf-evaluation":"1",course,item,code,mode:hash.get("mode")||"finish"}}));}catch{}
const norm=x=>String(x||"").normalize("NFKC").trim().toLowerCase().replace(/\s*\/\s*/g,"/").replace(/\s+/g," ");
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n;};
const exceptions=hash.get("mode")==="exceptions";
const panel=el("section","alert alert-info");const title=el("h3","",(exceptions?"Definir excepciones · ":"Finalizar evaluación de la categoría ")+code);
const message=el("p","","Verificando el ítem de control…");panel.append(title,message);
const main=document.querySelector("#region-main");if(!main)return;main.prepend(panel);
(async()=>{
 try{
 const edit=new URL(location.href);edit.pathname=edit.pathname.replace(/\/report\/singleview\/index\.php$/,"/edit/tree/item.php");edit.search="";edit.hash="";
 for(const [k,v] of Object.entries({id:item,courseid:course,gpr_type:"edit",gpr_plugin:"tree",gpr_courseid:course}))edit.searchParams.set(k,v);
 const res=await fetch(edit.href,{credentials:"same-origin",cache:"no-store"});
 if(!res.ok||new URL(res.url).origin!==edit.origin||new URL(res.url).pathname!==edit.pathname)throw Error("No se pudo verificar el ítem.");
 const doc=new DOMParser().parseFromString(await res.text(),"text/html");
 const forms=Array.from(doc.querySelectorAll("form.mform")).filter(f=>f.querySelector('input[name="courseid"]')?.value===course&&f.querySelector('input[name="id"]')?.value===item);
 if(forms.length!==1)throw Error("Formulario de edición no reconocido.");
 const f=forms[0],value=n=>f.elements.namedItem(n)?.value;
 if(norm(value("itemname"))!==norm("GF-"+code)||value("gradetype")!=="2"||norm(f.querySelector('select[name="scaleid"]')?.selectedOptions?.[0]?.textContent)!=="no hecho/hecho")throw Error("Nombre o escala del control no confirmados.");
 const treeURL=new URL(edit.href);treeURL.pathname=treeURL.pathname.replace(/item\.php$/,"index.php");treeURL.search="";treeURL.searchParams.set("id",course);
 const tr=await fetch(treeURL.href,{credentials:"same-origin",cache:"no-store"});
 if(!tr.ok||new URL(tr.url).origin!==treeURL.origin||new URL(tr.url).pathname!==treeURL.pathname)throw Error("No se pudo verificar la categoría.");
 const td=new DOMParser().parseFromString(await tr.text(),"text/html"),tree=td.querySelector("table#grade_edit_tree_table");
 if(!tree)throw Error("Configuración no reconocida.");
 const wrappers=Array.from(tree.querySelectorAll("tr.category[data-category]")).filter(r=>norm(r.querySelector(".column-name .rowtitle")?.textContent)==="gradeflow");
 const rows=Array.from(tree.querySelectorAll("tr.item[data-itemid]")).filter(r=>r.getAttribute("data-itemid")===item);
 if(wrappers.length!==1||rows.length!==1||rows[0].getAttribute("data-parent-category")!==wrappers[0].getAttribute("data-category"))throw Error("El ítem no pertenece a GradeFlow.");
 message.textContent="Control GF verificado. Utiliza exclusivamente los controles de Moodle para modificar y guardar los estados.";
 const instructions=el("ol");
 for(const step of ["Comprueba el ítem y el grupo seleccionados.","Activa el modo de edición si todavía no está activo.",exceptions?"Modifica solo los alumnos que necesiten una excepción.":"Establece Hecho o No hecho. Si usas la inserción masiva nativa, comprueba a qué alumnos afecta.","Guarda mediante el botón nativo de Moodle.","Regresa al calificador y recarga GradeFlow."])instructions.append(el("li","",step));
 panel.append(instructions);
 }catch(e){message.textContent=String(e.message||"No se pudo verificar el formulario. No se han cambiado estados.");}
})();
})();