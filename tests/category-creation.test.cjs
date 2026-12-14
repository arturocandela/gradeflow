const test=require('node:test'),assert=require('node:assert/strict');
const writer=require('../extension/src/category-creation.js'),core=require('../extension/src/core.js');
const root={id:'1',parent:null,title:'Curso'};
const op={kind:'category',name:'SA1',parent:'1'};
function harness(mode='success'){
 let categories=mode==='existinginternal'?[root,{id:'6',parent:'1',title:'GradeFlow',guard:{hidden:'true'}}]:mode==='recordmax'?[{...root,guard:{gradeMax:'10'}}]:['recordweight','weightchanged'].includes(mode)?[{...root,guard:{displayedWeight:'20'}}]:[root],posts=0,reads=0,posted=null,inspections=0;
 let items=['recorditem','lostitem','lostitemread','delayeditem'].includes(mode)?[{id:'8',parent:'1',title:'Actividad sintética',guard:{displayedWeight:'40'}}]:[],failItemRead=mode==='lostitemread';
 const old={fetch:global.fetch,DOMParser:global.DOMParser,FormData:global.FormData};
 const inputs=[{name:'courseid',value:'2'},{name:'id',value:'0'},{name:'_qf__edit_category_form',value:'1'},
  {name:'sesskey',value:'synthetic'},{name:'fullname',value:'',disabled:false},{name:'submitbutton',value:'Guardar',disabled:false}];
 inputs.push({name:'aggregation',tagName:'SELECT',disabled:false,options:(mode==='unavailable'?['13']:['13','10']).map(value=>({value,disabled:false}))},
  {name:'grade_item_gradetype',tagName:'SELECT',disabled:false,options:[{value:'1',disabled:false}]},
  ...['grade_item_grademin','grade_item_grademax','grade_item_gradepass'].map(name=>({name,tagName:'INPUT',disabled:false,readOnly:false})));
 if(mode==='duplicateparent')inputs.push({name:'parentcategory'},{name:'parentcategory'});
 if(mode==='duplicatecourse')inputs.push({name:'courseid',value:'2'});
 if(mode==='duplicateid')inputs.push({name:'id',value:'0'});
 const form={elements:inputs,method:'post',getAttribute:()=>'/grade/edit/tree/category.php',
  querySelector:q=>q.includes('courseid')?inputs[0]:q.includes('name="id"')?inputs[1]:null};
 global.FormData=class extends URLSearchParams{constructor(){super();this.set('id','0');this.set('courseid','2');}};
 global.DOMParser=class{parseFromString(s){return s==='FORM'?{querySelectorAll:()=>mode==='badform'?[]:[form]}:JSON.parse(s);}};
 global.fetch=async(url,options={})=>{
  const u=new URL(url);
  if(options.method==='POST'){
   posts++;posted=Object.fromEntries(options.body);
   if(mode==='lostitem'||mode==='lostitemread'){items=items.map(item=>({...item,guard:{displayedWeight:'20'}}));throw Error('network');}
   if(mode==='lost')throw Error('network');
   if(mode==='redirect')return {ok:true,url:'http://localhost:8282/login/index.php'};
   if(mode==='metadataafter')categories=categories.map(c=>({...c,guard:{aggregation:'changed-by-recalculation'}}));
   if(mode==='recordmax')categories=categories.map(c=>({...c,guard:{gradeMax:'20'}}));
   if(mode==='recordweight')categories=categories.map(c=>({...c,guard:{displayedWeight:'25'}}));
   if(mode==='recorditem')items=items.map(item=>({...item,guard:{displayedWeight:'20'}}));
   if(mode==='weightappeared')categories=categories.map(c=>({...c,guard:{displayedWeight:'25'}}));
   categories=[...categories,{id:'2',parent:mode==='wrongparent'?'9':'1',title:posted.fullname}];
   return {ok:true,url:'http://localhost:8282/grade/edit/tree/index.php?id=2'};
  }
  if(u.pathname.endsWith('category.php')){if(mode==='forbidden')return {ok:false,url:u.href};if(mode==='expired')return {ok:true,url:'http://localhost:8282/login/index.php'};return {ok:true,url:u.href,text:async()=> 'FORM'};}
  reads++;
  if(failItemRead&&posts)throw Error('read unavailable');
  const value=mode==='changed'||(mode==='midchanged'&&reads>1)?[root,{id:'5',parent:'1',title:'Otra'}]:mode==='aggregationchanged'&&reads>1?[{...root,guard:{aggregation:'changed'}}]:mode==='weightchanged'&&reads>1?[{...root,guard:{displayedWeight:'25'}}]:categories;
  return {ok:true,url:u.href,text:async()=>JSON.stringify({categories:value,items})};
 };
 return {client:writer.client('http://localhost:8282/grade/report/grader/index.php?id=2','2',{parse:x=>x},core,{inspect:()=>({status:mode==='badsettings'||(mode==='settingschange'&&++inspections>1)?'unknown':'ok'})}),
  posts:()=>posts,posted:()=>posted,reads:()=>reads,allowItemRead(){failItemRead=false;},changeItems(){items=items.map(item=>({...item,guard:{displayedWeight:'20'}}));},restore(){Object.assign(global,old);}};
}
test('experimental writer refuses production, wrong course and wrong path',()=>{
 for(const url of ['https://aules.edu.gva.es/grade/report/grader/index.php?id=2','http://localhost:8283/grade/report/grader/index.php?id=2','http://localhost:8282/grade/report/grader/index.php?id=3'])assert.throws(()=>writer.client(url,'2',{},core));
});
test('writer verifies a root category after the Moodle response',async()=>{const h=harness();try{const result=await h.client.apply([op],[root]);assert.equal(result.completed,1);assert.equal(result.categories[1].parent,'1');assert.equal(h.posts(),1);}finally{h.restore();}});
test('local internal category is created under root and verified only once',async()=>{
 const h=harness();try{const result=await h.client.createInternal([root]);assert.equal(result.completed,1);assert.equal(result.categories[1].title,'GradeFlow');assert.equal(result.categories[1].parent,'1');assert.equal(h.posts(),1);}finally{h.restore();}
});
test('existing hidden internal category is not duplicated',async()=>{
 const h=harness('existinginternal'),expected=[root,{id:'6',parent:'1',title:'GradeFlow',guard:{hidden:'true'}}];try{await assert.rejects(h.client.createInternal(expected),/Ya existe/);assert.equal(h.posts(),0);}finally{h.restore();}
});
test('uncertain internal category creation never retries',async()=>{
 for(const mode of ['lost','wrongparent','forbidden']){const h=harness(mode);try{await assert.rejects(h.client.createInternal([root]));assert.equal(h.posts(),mode==='forbidden'?0:1);}finally{h.restore();}}
});
test('changed inventory or ambiguous form never submits',async()=>{for(const mode of ['changed','badform']){const h=harness(mode);try{await assert.rejects(h.client.apply([op],[root]));assert.equal(h.posts(),0);}finally{h.restore();}}});
test('uncertain or redirected writes stop without retry',async()=>{for(const mode of ['lost','redirect']){const h=harness(mode);try{await assert.rejects(h.client.apply([op],[root]),/Revisa Moodle antes de repetir/);assert.equal(h.posts(),1);}finally{h.restore();}}});
test('refuses to create duplicate category codes',async()=>{const h=harness();try{await assert.rejects(h.client.apply([{kind:'category',name:'SA1',parent:'1'},op],[root]));assert.equal(h.posts(),1);}finally{h.restore();}});

test('last inventory check stops concurrent changes and cancellation before sending',async()=>{
 const h=harness('midchanged');try{await assert.rejects(h.client.apply([op],[root]));assert.equal(h.posts(),0);}finally{h.restore();}
 const c=harness();try{await assert.rejects(c.client.apply([op],[root],()=>false));assert.equal(c.posts(),0);}finally{c.restore();}
});
test('unexpected parent after a write is reported and never retried',async()=>{
 const h=harness('wrongparent');try{await assert.rejects(h.client.apply([op],[root]),/Resultado ambiguo/);assert.equal(h.posts(),1);}finally{h.restore();}
});

test('insufficient permissions, expired session and duplicate parent fields never submit',async()=>{
 for(const mode of ['forbidden','expired','duplicateparent','duplicatecourse','duplicateid']){const h=harness(mode);try{await assert.rejects(h.client.apply([op],[root]));assert.equal(h.posts(),0);}finally{h.restore();}}
});
test('cancellation after one verified category stops before the next write',async()=>{
 const h=harness();let checks=0;
 try{await assert.rejects(h.client.apply([op,{kind:'category',name:'AP.1.1',parentName:'SA1'}],[root],()=>++checks<=2),e=>{assert.match(e.message,/1 categorías verificadas/);assert.deepEqual(e.verifiedNames,['SA1']);return true;});assert.equal(h.posts(),1);}finally{h.restore();}
});

test('aggregation metadata changed before the write stops the operation',async()=>{
 const h=harness('aggregationchanged');try{await assert.rejects(h.client.apply([op],[root]));assert.equal(h.posts(),0);}finally{h.restore();}
});
test('diagnoses changed identity or observed metadata without assuming its cause',()=>{
 assert.match(writer.describeInventoryChange([root],[root,{id:'3',parent:'1',title:'Otra'}]),/identidad o la jerarquía/);
 const a={...root,guard:{gradeMax:'10',displayedWeight:'20'}},b={...root,guard:{gradeMax:'20',displayedWeight:'30'}};
 const message=writer.describeInventoryChange([a],[b]);assert.match(message,/Curso \(máximo\)/);assert.match(message,/ponderación mostrada/);assert.match(message,/también podrían deberse a otra modificación/);
});
test('expected Moodle metadata recalculation after creation does not masquerade as an identity change',async()=>{
 const h=harness('metadataafter');try{const result=await h.client.apply([op],[root]);assert.equal(result.completed,1);assert.equal(h.posts(),1);}finally{h.restore();}
});
test('recommended fields require an available weighted mean, numeric type and editable score fields',()=>{
 const select=(name,values)=>({name,tagName:'SELECT',disabled:false,options:values.map(value=>({value,disabled:false}))});
 const input=name=>({name,tagName:'INPUT',disabled:false,readOnly:false});
 const fields=[select('aggregation',['13','10']),select('grade_item_gradetype',['1']),...['grade_item_grademin','grade_item_grademax','grade_item_gradepass'].map(input)];
 assert.doesNotThrow(()=>writer.recommendedFields({elements:fields}));
 assert.throws(()=>writer.recommendedFields({elements:fields.filter(e=>e.name!=='aggregation')}),/media ponderada/);
 const hidden=fields.map(e=>e.name==='aggregation'?select('aggregation',['13']):e);
 assert.throws(()=>writer.recommendedFields({elements:hidden}),/media ponderada/);
 assert.throws(()=>writer.recommendedFields({elements:[...fields,{...fields[0]}]}),/media ponderada/);
 assert.throws(()=>writer.recommendedFields({elements:fields.map(e=>e.name==='grade_item_gradepass'?{...e,readOnly:true}:e)}),/rango/);
});
test('recommended settings do not invent weights or other form settings',()=>{
 const data=new URLSearchParams({fullname:'SA1',parentcategory:'1',aggregationcoef:'unchanged'});
 writer.setRecommended(data);
 assert.deepEqual(Object.fromEntries(data),{fullname:'SA1',parentcategory:'1',aggregationcoef:'unchanged',aggregation:'10',grade_item_gradetype:'1',grade_item_grademin:'0',grade_item_grademax:'10',grade_item_gradepass:'5'});
});

test('no recommended category is sent if weighted aggregation is unavailable',async()=>{
 const h=harness('unavailable'),recommended=op;try{
  await assert.rejects(h.client.checkRecommendation([recommended],[root]),/media ponderada/);
  await assert.rejects(h.client.apply([recommended],[root]),/media ponderada/);
  assert.equal(h.posts(),0);
 }finally{h.restore();}
});
test('recommended creation sends explicit fields and confirms settings after creation',async()=>{
 const h=harness(),recommended=op;try{
  await h.client.checkRecommendation([recommended],[root]);const result=await h.client.apply([recommended],[root]);
  assert.equal(result.completed,1);assert.equal(h.posts(),1);
  assert.deepEqual(Object.fromEntries(['aggregation','grade_item_gradetype','grade_item_grademin','grade_item_grademax','grade_item_gradepass'].map(k=>[k,h.posted()[k]])),
   {aggregation:'10',grade_item_gradetype:'1',grade_item_grademin:'0',grade_item_grademax:'10',grade_item_gradepass:'5'});
 }finally{h.restore();}
});
test('created category with unconfirmed settings stops without retrying',async()=>{
 const h=harness('badsettings');try{
  await assert.rejects(h.client.apply([op],[root]),/creada, pero sus ajustes no han podido confirmarse/);
  assert.equal(h.posts(),1);
 }finally{h.restore();}
});

test('reports Moodle recalculation of an existing category maximum',async()=>{
 const h=harness('recordmax'),before=[{...root,guard:{gradeMax:'10'}}];try{
  const result=await h.client.apply([op],before);assert.deepEqual(result.changes,[{title:'Curso',field:'máximo',before:'10',after:'20'}]);
 }finally{h.restore();}
});
test('reports changes to an explicitly observed category weight',async()=>{
 const h=harness('recordweight'),before=[{...root,guard:{displayedWeight:'20'}}];try{
  const result=await h.client.apply([op],before);assert.deepEqual(result.changes,[{title:'Curso',field:'ponderación mostrada',before:'20',after:'25'}]);
 }finally{h.restore();}
});
test('displayed weight changes participate in the concurrent-change guard',()=>{
 assert.notEqual(writer.fingerprint([{...root,guard:{displayedWeight:'20'}}]),writer.fingerprint([{...root,guard:{displayedWeight:'25'}}]));
});
test('a concurrent displayed weight change stops before submitting',async()=>{
 const h=harness('weightchanged'),before=[{...root,guard:{displayedWeight:'20'}}];try{
  await assert.rejects(h.client.apply([op],before),/ponderación mostrada/);assert.equal(h.posts(),0);
 }finally{h.restore();}
});
test('does not claim a weight change when the original value was unavailable',async()=>{
 const h=harness('weightappeared');try{const result=await h.client.apply([op],[root]);assert.deepEqual(result.changes,[]);}finally{h.restore();}
});
test('compares existing item metadata only with unique stable identity',()=>{
 const before={id:'8',parent:'2',title:'Actividad sintética',guard:{gradeMax:'10',coefficient:'0',displayedWeight:'0'}};
 const after={...before,guard:{gradeMax:'20',coefficient:'0',displayedWeight:'25'}};
 assert.deepEqual(writer.itemChanges([before],[after]),[
  {title:before.title,field:'máximo',before:'10',after:'20'},
  {title:before.title,field:'ponderación mostrada',before:'0',after:'25'}
 ]);
 for(const candidate of [{...after,parent:'3'},{...after,title:'Otro'},{...after,id:'9'}])assert.deepEqual(writer.itemChanges([before],[candidate]),[]);
 assert.deepEqual(writer.itemChanges([before,before],[after]),[]);
 assert.deepEqual(writer.itemChanges([before],[after,after]),[]);
 assert.deepEqual(writer.itemChanges([{...before,guard:{}}],[after]),[]);
 assert.deepEqual(writer.itemChanges(null,[after]),[]);
});
test('reports observed existing item weight changes through the creation client',async()=>{
 const h=harness('recorditem');try{
  const result=await h.client.apply([op],[root]);
  assert.equal(h.posts(),1);
  assert.deepEqual(result.changes,[{title:'Actividad sintética',field:'ponderación mostrada',before:'40',after:'20'}]);
 }finally{h.restore();}
});
test('after an uncertain write reads item changes without retrying the write',async()=>{
 const h=harness('lostitem');try{
  await assert.rejects(h.client.apply([op],[root]),e=>{assert.match(e.message,/Resultado incierto/);assert.equal(e.itemComparisonAvailable,true);assert.deepEqual(e.itemChanges,[{title:'Actividad sintética',field:'ponderación mostrada',before:'40',after:'20'}]);return true;});
  assert.equal(h.posts(),1);
 }finally{h.restore();}
});
test('after an uncertain write reports an unavailable item comparison',async()=>{
 const h=harness('lostitemread');try{
  let failure;
  await assert.rejects(h.client.apply([op],[root]),e=>{failure=e;assert.match(e.message,/Resultado incierto/);assert.equal(e.itemComparisonAvailable,false);return true;});
  await assert.rejects(failure.compareItems(),/read unavailable/);
  h.allowItemRead();
  assert.deepEqual(await failure.compareItems(),[{title:'Actividad sintética',field:'ponderación mostrada',before:'40',after:'20'}]);
  assert.equal(h.posts(),1);
 }finally{h.restore();}
});
test('a later item comparison uses the original baseline and never sends again',async()=>{
 const h=harness('delayeditem');try{
  const result=await h.client.apply([op],[root]);assert.deepEqual(await result.compareItems(),[]);
  h.changeItems();
  assert.deepEqual(await result.compareItems(),[{title:'Actividad sintética',field:'ponderación mostrada',before:'40',after:'20'}]);
  assert.equal(h.posts(),1);
 }finally{h.restore();}
});
test('rechecks recommended settings before reporting complete success',async()=>{
 const h=harness('settingschange');try{
  await assert.rejects(h.client.apply([op],[root]),/ajustes no han podido confirmarse/);assert.equal(h.posts(),1);
 }finally{h.restore();}
});
