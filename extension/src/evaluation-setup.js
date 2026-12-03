/* Native form preparation: same-origin, no automatic submission or grade writes. */
(function(root){
"use strict";
const normalize=s=>String(s||"").normalize("NFKC").trim().toLowerCase().replace(/\s*\/\s*/g,"/").replace(/\s+/g," ");
const numeric=s=>/^[1-9]\d{0,14}$/.test(String(s));
function selectScale(options){
 const matches=options.filter(o=>numeric(o.value)&&normalize(o.label)==="no hecho/hecho");
 return matches.length===1?matches[0]:null;
}
function prepare(form,kind,course,code){
 const fail=message=>({ok:false,message});
 const field=name=>{const entries=Array.from(form.elements).filter(e=>e.name===name);return entries.length===1?entries[0]:null;};
 const set=(name,value)=>{const e=field(name);if(!e||e.disabled||e.tagName==="SELECT"&&!Array.from(e.options).some(o=>o.value===value&&!o.disabled))return false;e.value=value;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));return e.value===value;};
 const action=new URL(form.action,location.href);
 if(action.origin!==location.origin||action.pathname!==location.pathname||form.method.toLowerCase()!=="post"||field("id")?.value!=="0"||field("courseid")?.value!==course||!field("sesskey")?.value||!field("submitbutton"))return fail("Formulario nuevo no reconocido.");
 const parent=field("parentcategory");
 if(!parent||parent.disabled||parent.tagName!=="SELECT")return fail("No se reconoce la categoría padre.");
 const wrappers=Array.from(parent.options).filter(o=>normalize(o.textContent)==="gradeflow");
 if(kind==="category"){
   if(wrappers.length)return fail("GradeFlow ya aparece en el selector. No se creará otra categoría.");
   const first=parent.options[0];
   if(!first||!numeric(first.value)||parent.value!==first.value)return fail("Comprueba la categoría raíz seleccionada.");
   if(!set("fullname","GradeFlow"))return fail("No se puede preparar el nombre.");
   return {ok:true,message:"Categoría GradeFlow preparada. Revisa la categoría padre y guarda en Moodle. No se modifican ponderaciones ni agregaciones."};
 }
 if(kind!=="item"||field("itemtype")?.value!=="manual"||!code||!/^[-A-Za-z0-9._]+$/.test(code)||wrappers.length!==1||!numeric(wrappers[0].value))return fail("Ítem manual o categoría GradeFlow no identificados de forma única.");
 const scale=field("scaleid");
 if(!scale||scale.tagName!=="SELECT")return fail("Selector de escalas no reconocido.");
 const choice=selectScale(Array.from(scale.options,o=>({value:o.value,label:o.textContent})));
 if(!choice)return fail("No se encuentra una única escala No hecho / Hecho.");
 if(!set("gradetype","2"))return fail("No se puede seleccionar Escala.");
 return {ok:true,finish(){
   if(!set("scaleid",choice.value)||!set("parentcategory",wrappers[0].value)||!set("itemname","GF-"+code)||!set("display","1"))return fail("Moodle no ha habilitado los campos requeridos. Revisa el formulario.");
   return {ok:true,message:"Ítem GF-"+code+" preparado con No hecho / Hecho. Revisa los campos y guarda en Moodle."};
 }};
}
const api={selectScale,prepare};
if(typeof module!=="undefined"&&module.exports){module.exports=api;return;}
root.GradeFlowEvaluationSetup=api;
if(!/\/grade\/edit\/tree\/(?:category|item)\.php$/.test(location.pathname))return;
const hash=new URLSearchParams(location.hash.slice(1));
if(hash.get("gf-setup")!=="1")return;
const course=hash.get("course"),kind=hash.get("kind"),code=hash.get("code");
if(!numeric(course)||!["category","item"].includes(kind)||!location.pathname.endsWith("/"+kind+".php"))return;
const forms=Array.from(document.querySelectorAll("form.mform")).filter(f=>f.querySelector('input[name="courseid"]')?.value===course);
if(forms.length!==1)return;
const form=forms[0],panel=document.createElement("div");
panel.className="alert alert-info";panel.setAttribute("role","status");
const button=document.createElement("button");button.type="button";button.className="btn btn-primary";button.textContent="Preparar formulario GradeFlow";
const msg=document.createElement("p");msg.textContent="GradeFlow solo rellenará este formulario. Moodle guardará los cambios cuando pulses Guardar cambios. Comprueba que la categoría de control no contribuye a la nota oficial.";
panel.append(msg,button);form.before(panel);
button.addEventListener("click",()=>{
 button.disabled=true;
 try{
  const result=prepare(form,kind,course,code);
  if(result.ok&&result.finish){setTimeout(()=>{try{msg.textContent=result.finish().message;}catch{msg.textContent="No se pudo completar el formulario.";}button.disabled=false;},300);}
  else{msg.textContent=result.message;button.disabled=false;}
 }catch{msg.textContent="No se ha podido preparar el formulario.";button.disabled=false;}
});
})(globalThis);
