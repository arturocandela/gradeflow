const test=require('node:test'),assert=require('node:assert/strict');
const writer=require('../extension/src/category-creation.js'),core=require('../extension/src/core.js');
const root={id:'1',parent:null,title:'Curso'};
const op={kind:'category',name:'SA1',parent:'1'};
function harness(mode='success'){
 let categories=[root],posts=0,reads=0;
 const old={fetch:global.fetch,DOMParser:global.DOMParser,FormData:global.FormData};
 const inputs=[{name:'courseid',value:'2'},{name:'id',value:'0'},{name:'_qf__edit_category_form',value:'1'},
  {name:'sesskey',value:'synthetic'},{name:'fullname',value:'',disabled:false},{name:'submitbutton',value:'Guardar',disabled:false}];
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
   categories=[...categories,{id:'2',parent:mode==='wrongparent'?'9':'1',title:'SA1'}];
   return {ok:true,url:'http://localhost:8282/grade/edit/tree/index.php?id=2'};
  }
  if(u.pathname.endsWith('category.php'))return {ok:true,url:u.href,text:async()=> 'FORM'};
  reads++;
  const value=mode==='changed'||(mode==='midchanged'&&reads>1)?[root,{id:'5',parent:'1',title:'Otra'}]:categories;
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
