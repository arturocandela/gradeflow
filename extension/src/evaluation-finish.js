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
const message=el("p","","Instrucciones para el control GF…");panel.append(title,message);
const main=document.querySelector("#region-main");if(!main)return;main.prepend(panel);
(async()=>{
 try{
 message.textContent="Comprueba que Moodle muestra el ítem GF-"+code+" y la escala No hecho / Hecho antes de editar. GradeFlow solo proporciona estas instrucciones; Moodle gestiona el guardado.";
 const instructions=el("ol");
 const steps=["Comprueba el ítem y el grupo seleccionados.","Activa el modo de edición si todavía no está activo."];
 if(exceptions)steps.push("Modifica solo los alumnos que necesiten una excepción.");
 else steps.push("Para cambios individuales, selecciona Hecho o No hecho.","Para muchos alumnos, abre Acciones → Inserción masiva de calificaciones. Selecciona Calificaciones vacías para conservar estados existentes. Todas las calificaciones sustituye también las excepciones.","En la escala No hecho / Hecho de Aules, 2 corresponde a Hecho y 1 a No hecho. Comprueba que la escala coincide antes de introducir el valor. Revisa el alcance de la operación: puede incluir alumnos de otras páginas y descartar cambios individuales sin guardar.");
 steps.push("Guarda mediante el botón nativo de Moodle (en la parte inferior de la página, o en el diálogo de inserción masiva). Comprueba el aviso de confirmación de Moodle.","Regresa al calificador y recarga GradeFlow.");
 for(const step of steps)instructions.append(el("li","",step));
 panel.append(instructions);
 }catch(e){message.textContent=String(e.message||"No se pudieron mostrar las instrucciones. GradeFlow no modifica estados.");}
})();
})();