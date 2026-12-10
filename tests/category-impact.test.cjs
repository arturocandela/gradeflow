const test=require('node:test'),assert=require('node:assert/strict'),impact=require('../extension/src/category-impact.js');
function doc(rows){
 const table={querySelectorAll:()=>rows.map(r=>({getAttribute:()=>r.user,matches:()=>!!r.rowHidden,querySelectorAll:()=>r.noCell?[]:[{
  getAttribute:()=>r.item,querySelector:()=>r.error?{}:null,contains:()=>true,
  querySelectorAll:()=>r.value===null?[]:[{textContent:r.value,closest:()=>r.hidden?{}:null}]
 }]}))};
 return {querySelectorAll:()=>[table]};
}
const rows=(a,b)=>[{user:'1',item:'10',value:a},{user:'2',item:'10',value:b}];
test('compares only readable course totals and preserves real zero',()=>{
 const result=impact.compare(impact.capture(doc(rows('0,00','8.00'))),impact.capture(doc(rows('0.00','6,00'))));
 assert.deepEqual(result,{status:'compared',changed:1,compared:2,unreadable:0});
 assert.match(impact.message(result),/1 de 2 totales/);assert.match(impact.message(result),/página actual, no todo el curso/);
});
test('absence, hidden grades and errors never become zero',()=>{
 const a=impact.capture(doc([{user:'1',item:'10',value:null},{user:'2',item:'10',value:'7',hidden:true},{user:'3',item:'10',value:'8',error:true},{user:'4',item:'10',value:'0'}]));
 const b=impact.capture(doc([{user:'1',item:'10',value:'0'},{user:'2',item:'10',value:'7'},{user:'3',item:'10',value:'8'},{user:'4',item:'10',value:'2'}]));
 assert.deepEqual(impact.compare(a,b),{status:'compared',changed:1,compared:1,unreadable:3});
 assert.match(impact.message(impact.compare(a,b)),/3 totales sin valor comparable/);
});
test('changed roster, item identity, duplicate students or unreadable tables are unknown',()=>{
 const a=impact.capture(doc(rows('1','2')));
 for(const b of [null,impact.capture(doc([{user:'1',item:'11',value:'1'},{user:'2',item:'11',value:'2'}])),impact.capture(doc([{user:'1',item:'10',value:'1'},{user:'3',item:'10',value:'2'}]))])assert.equal(impact.compare(a,b).status,'unknown');
 assert.equal(impact.capture(doc([{user:'1',item:'10',value:'1'},{user:'1',item:'10',value:'2'}])),null);
 assert.equal(impact.capture(doc([{user:'1',item:'10',value:'1',noCell:true}])),null);
 assert.match(impact.message(impact.compare(a,null)),/No se han podido comparar/);
});
test('hidden rows and non-finite numbers stay unverified',()=>{
 const a=impact.capture(doc([{user:'1',item:'10',value:'7',rowHidden:true},{user:'2',item:'10',value:'9'.repeat(400)}]));
 assert.deepEqual([...a.values.values()],[null,null]);
 assert.equal(impact.compare(a,a).status,'unknown');
});
