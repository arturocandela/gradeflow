/* Read-only recommendations; no inference of Moodle weights from RA model weights. */
(function(root){
"use strict";
function targets(categories,parseLabel){
 const excluded=new Set(),out=[];
 for(const c of categories){
  let node=c,guard=0;
  while(node&&guard++<=categories.length){
   if(node.title.trim().toLowerCase()==='gradeflow'){excluded.add(c.id);break;}
   node=categories.find(p=>p.id===node.parent);
  }
 }
 for(const c of categories){
  if(excluded.has(c.id))continue;
  const parsed=parseLabel(c.title),group=parsed&&!parsed.instrument&&/^(SA|RA)\d+$/.test(parsed.code||'');
  const evaluation=/(?:^|\s)(?:\d+[ªº.]?\s*)?(?:evaluaci[oó]n|avaluaci[oó]|evaluation|eval\.)/i.test(c.title);
  const directInstrument=categories.some(child=>child.parent===c.id&&!excluded.has(child.id)&&!!parseLabel(child.title)?.instrument);
  if(!c.parent||!parsed?.instrument&&(group||evaluation||directInstrument))out.push(c);
 }
 return out;
}
const decimal=value=>/^\d+(?:[.,]\d+)?$/.test(String(value||'').trim())?Number(String(value).trim().replace(',','.')):null;
function inspect(doc,course,category){
 const forms=Array.from(doc.querySelectorAll('form.mform')).filter(f=>f.querySelector('input[name="courseid"]')?.value===course&&f.querySelector('input[name="id"]')?.value===category.id);
 if(forms.length!==1)return {status:'unknown',reasons:['Formulario no reconocido']};
 const form=forms[0],field=name=>{const es=Array.from(form.elements).filter(e=>e.name===name);return es.length===1?es[0]:null;};
 if(field('courseid')?.value!==course||field('id')?.value!==category.id||field('_qf__edit_category_form')?.value!=='1')return {status:'unknown',reasons:['Identidad de categoría no verificada']};
 const reasons=[],unknown=[];
 const aggregation=field('aggregation');
 if(!aggregation||aggregation.tagName!=='SELECT'||aggregation.disabled||!/^\d+$/.test(aggregation.value)||category.guard?.aggregation!=null&&category.guard.aggregation!==aggregation.value)unknown.push('Agregación no verificable');
 else if(aggregation.value!=='10'){
  reasons.push('No usa media ponderada de calificaciones');
  if(aggregation.options&&!Array.from(aggregation.options).some(o=>o.value==='10'))reasons.push('La media ponderada no aparece entre las opciones disponibles; consulta con la administración');
 }
 const type=field('grade_item_gradetype');
 if(!type||type.tagName!=='SELECT'||type.disabled||!/^\d+$/.test(type.value))unknown.push('Tipo de calificación no verificable');
 else if(type.value!=='1')reasons.push('El total no usa una calificación numérica');
 for(const [name,want,label] of [['grade_item_grademin',0,'mínimo 0'],['grade_item_grademax',10,'máximo 10'],['grade_item_gradepass',5,'aprobado 5']]){
  const element=field(name),n=element&&!element.disabled?decimal(element.value):null;
  if(n===null)unknown.push(label+' no verificable');else if(n!==want)reasons.push('No tiene '+label);
 }
 return {status:reasons.length?'attention':unknown.length?'unknown':'ok',reasons:[...reasons,...unknown]};
}
const api={targets,inspect};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GradeFlowGradebookRecommendations=api;
})(globalThis);
