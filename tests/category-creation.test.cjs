const test=require('node:test'),assert=require('node:assert/strict');
const writer=require('../extension/src/category-creation.js'),core=require('../extension/src/core.js');
const root={id:'1',parent:null,title:'Curso'};
const op={kind:'category',name:'SA1',parent:'1'};
function harness(mode='success'){
 let categories=[root],posts=0,reads=0;
 const old={fetch:global.fetch,DOMParser:global.DOMParser,FormData:global.FormData};
 const inputs=[{name:'courseid',value:'2'},{name:'id',value:'0'},{name:'_qf__edit_category_form',value:'1'},
  {name:'sesskey',value:'synthetic'},{name:'fullname',value:'',disabled:false},{name:'submitbutton',value:'Guardar',disabled:false}];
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
   posts++;
   if(mode==='lost')throw Error('network');
   if(mode==='redirect')return {ok:true,url:'http://localhost:8282/login/index.php'};
   if(mode==='metadataafter')categories=categories.map(c=>({...c,guard:{aggregation:'changed-by-recalculation'}}));
   categories=[...categories,{id:'2',parent:mode==='wrongparent'?'9':'1',title:'SA1'}];
   return {ok:true,url:'http://localhost:8282/grade/edit/tree/index.php?id=2'};
  }
  if(u.pathname.endsWith('category.php')){if(mode==='forbidden')return {ok:false,url:u.href};if(mode==='expired')return {ok:true,url:'http://localhost:8282/login/index.php'};return {ok:true,url:u.href,text:async()=> 'FORM'};}
  reads++;
  const value=mode==='changed'||(mode==='midchanged'&&reads>1)?[root,{id:'5',parent:'1',title:'Otra'}]:mode==='aggregationchanged'&&reads>1?[{...root,guard:{aggregation:'changed'}}]:categories;
  return {ok:true,url:u.href,text:async()=>JSON.stringify({categories:value})};
 };
 return {client:writer.client('http://localhost:8282/grade/report/grader/index.php?id=2','2',{parse:x=>x},core),
  posts:()=>posts,reads:()=>reads,restore(){Object.assign(global,old);}};
}
test('experimental writer refuses production, wrong course and wrong path',()=>{
 for(const url of ['https://aules.edu.gva.es/grade/report/grader/index.php?id=2','http://localhost:8283/grade/report/grader/index.php?id=2','http://localhost:8282/grade/report/grader/index.php?id=3'])assert.throws(()=>writer.client(url,'2',{},core));
});
test('writer verifies a root category after the Moodle response',async()=>{const h=harness();try{const result=await h.client.apply([op],[root]);assert.equal(result.completed,1);assert.equal(result.categories[1].parent,'1');assert.equal(h.posts(),1);}finally{h.restore();}});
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
 try{await assert.rejects(h.client.apply([op,{kind:'category',name:'AP.1.1',parentName:'SA1'}],[root],()=>++checks<=2),/1 categorías verificadas/);assert.equal(h.posts(),1);}finally{h.restore();}
});

test('aggregation metadata changed before the write stops the operation',async()=>{
 const h=harness('aggregationchanged');try{await assert.rejects(h.client.apply([op],[root]));assert.equal(h.posts(),0);}finally{h.restore();}
});
test('expected Moodle metadata recalculation after creation does not masquerade as an identity change',async()=>{
 const h=harness('metadataafter');try{const result=await h.client.apply([op],[root]);assert.equal(result.completed,1);assert.equal(h.posts(),1);}finally{h.restore();}
});
