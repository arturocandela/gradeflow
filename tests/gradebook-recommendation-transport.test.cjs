const test=require('node:test'),assert=require('node:assert/strict'),store=require('../extension/src/config-store.js');
const grader='http://localhost:8282/grade/report/grader/index.php?id=3';
function setup(){
 const old={fetch:global.fetch,DOMParser:global.DOMParser,rec:global.GradeFlowGradebookRecommendations,inv:global.GradeFlowMoodleInventory};
 global.DOMParser=class{parseFromString(){return {synthetic:true};}};
 global.GradeFlowGradebookRecommendations={inspect:(doc,course,category)=>({doc,course,category})};
 global.GradeFlowMoodleInventory={parse:doc=>doc};
 return ()=>{global.fetch=old.fetch;global.DOMParser=old.DOMParser;global.GradeFlowGradebookRecommendations=old.rec;global.GradeFlowMoodleInventory=old.inv;};
}
test('la lectura de recomendación usa solo GET del curso y la categoría esperados',async()=>{
 const restore=setup();try{
  let requested;global.fetch=async(url,options)=>{requested={url,options};return {ok:true,url,text:async()=>'<synthetic/>'};};
  const result=await store.client(grader,'3').readCategoryRecommendation({id:'4'});
  assert.equal(result.course,'3');assert.equal(result.category.id,'4');assert.equal(requested.options.method,undefined);
  assert.equal(requested.options.credentials,'same-origin');assert.match(requested.url,/category\.php\?courseid=3&id=4$/);
  await assert.rejects(store.client(grader,'3').readCategoryRecommendation({id:'4x'}));
 }finally{restore();}
});
test('rechaza redirecciones a otra categoría o a otro curso',async()=>{
 const restore=setup();try{
  global.fetch=async()=>({ok:true,url:'http://localhost:8282/grade/edit/tree/category.php?courseid=3&id=5',text:async()=>''});
  await assert.rejects(store.client(grader,'3').readCategoryRecommendation({id:'4'}));
  global.fetch=async()=>({ok:true,url:'http://localhost:8282/grade/edit/tree/index.php?id=4',text:async()=>''});
  await assert.rejects(store.client(grader,'3').readCategories());
 }finally{restore();}
});
