const test=require('node:test'),assert=require('node:assert/strict'),r=require('../extension/src/gradebook-recommendations.js'),core=require('../extension/src/core.js');
function doc(overrides={}){
 const values={id:'2',courseid:'3',_qf__edit_category_form:'1',aggregation:'10',grade_item_gradetype:'1',grade_item_grademin:'0',grade_item_grademax:'10',grade_item_gradepass:'5',...overrides};
 const elements=Object.entries(values).map(([name,value])=>({name,value,tagName:['aggregation','grade_item_gradetype'].includes(name)?'SELECT':'INPUT',disabled:false}));
 const form={elements,querySelector:q=>elements.find(e=>q.includes(`name="${e.name}"`))};return {querySelectorAll:()=>[form]};
}
test('comprueba media ponderada, rango y aprobado sin confundir cero con ausencia',()=>{
 const c={id:'2',guard:{aggregation:'10'}};
 assert.equal(r.inspect(doc(),'3',c).status,'ok');
 assert.equal(r.inspect(doc({aggregation:'13'}),'3',{id:'2',guard:{aggregation:'13'}}).status,'attention');
 assert.equal(r.inspect(doc({grade_item_gradepass:'0'}),'3',c).status,'attention');
 assert.equal(r.inspect(doc({grade_item_grademax:'100'}),'3',c).status,'attention');
 assert.equal(r.inspect(doc({grade_item_gradepass:''}),'3',c).status,'unknown');
 assert.equal(r.inspect(doc(),'4',c).status,'unknown');
 assert.equal(r.inspect(doc(),'3',{id:'2',guard:{aggregation:'13'}}).status,'unknown');
});
test('selecciona solo curso y agrupaciones reconocibles, nunca GradeFlow ni instrumentos',()=>{
 const cats=[{id:'1',parent:null,title:'Curso'},{id:'2',parent:'1',title:'SA1'},{id:'3',parent:'2',title:'AP-Q.1.1.x'},{id:'4',parent:'1',title:'GradeFlow'},{id:'5',parent:'4',title:'SA2'},{id:'6',parent:'1',title:'1ª evaluación'},{id:'7',parent:'3',title:'PO-Q.1.1.x'}];
 assert.deepEqual(r.targets(cats,core.parseLabel).map(x=>x.id),['1','2','6']);
});

test('la lectura incompleta no se presenta como conformidad',()=>{
 const c={id:'2',guard:{aggregation:'10'}};
 const invalid=doc();invalid.querySelectorAll=()=>[];assert.equal(r.inspect(invalid,'3',c).status,'unknown');
 const changed=doc({aggregation:'10'});const form=changed.querySelectorAll()[0];form.elements.push({name:'grade_item_gradepass',value:'5',disabled:false});
 assert.equal(r.inspect(changed,'3',c).status,'unknown');
 const disabled=doc();disabled.querySelectorAll()[0].elements.find(e=>e.name==='grade_item_grademax').disabled=true;
 assert.equal(r.inspect(disabled,'3',c).status,'unknown');
});
test('una escala no numérica o valores distintos requieren revisión',()=>{
 const category={id:'2',guard:{aggregation:'10'}};
 assert.equal(r.inspect(doc({grade_item_gradetype:'2'}),'3',category).status,'attention');
 assert.equal(r.inspect(doc({grade_item_grademin:'1'}),'3',category).status,'attention');
 assert.equal(r.inspect(doc({grade_item_grademax:'10,00',grade_item_gradepass:'5,00'}),'3',category).status,'ok');
});
test('excluye toda la rama interna aunque las categorías lleguen desordenadas',()=>{
 const cats=[{id:'4',parent:'3',title:'SA2'},{id:'3',parent:'1',title:'GradeFlow'},{id:'2',parent:'1',title:'SA1'},{id:'1',parent:null,title:'Curso'}];
 assert.deepEqual(new Set(r.targets(cats,core.parseLabel).map(x=>x.id)),new Set(['1','2']));
});

test('avisa cuando el método recomendado no está disponible en el formulario',()=>{
 const d=doc({aggregation:'13'});d.querySelectorAll()[0].elements.find(e=>e.name==='aggregation').options=[{value:'13'}];
 const result=r.inspect(d,'3',{id:'2',guard:{aggregation:'13'}});
 assert.equal(result.status,'attention');assert.match(result.reasons.join(' '),/no aparece/);
});
