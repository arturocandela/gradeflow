const test=require("node:test"),assert=require("node:assert/strict"),inventory=require("../extension/src/moodle-inventory.js");
function row(attrs,title,category=true){return {id:attrs.id,getAttribute:n=>attrs[n]??null,querySelector:()=>({textContent:title})};}
function doc(categories,items=[]){return {querySelectorAll:()=>[{querySelectorAll:s=>s==="tr.category"?categories:items}]};}
test("native inventory keeps nested categories and explicit total IDs separate",()=>{const result=inventory.parse(doc([row({"data-category":"cg1"},"Curso"),row({"data-category":"cg2","data-parent-category":"cg1"},"SA1"),row({"data-category":"cg3","data-parent-category":"cg2"},"PO")],[row({id:"grade-item-ig10","data-itemid":"10","data-parent-category":"cg3","data-itemtype":"category"},"Total PO"),row({id:"grade-item-ig11","data-itemid":"11","data-parent-category":"cg3"},"Actividad")]));assert.deepEqual(inventory.hierarchy(result.categories).map(c=>c.depth),[0,1,2]);assert.equal(result.categories[2].totalId,"10");assert.equal(result.items[0].id,"11");});
test("inventory never infers total from item name",()=>{const result=inventory.parse(doc([row({"data-category":"cg1"},"Curso")],[row({id:"grade-item-ig10","data-itemid":"10","data-parent-category":"cg1"},"Total curso")]));assert.equal(result.categories[0].totalId,null);});
test("inventory rejects duplicate category, missing parent and cycle",()=>{assert.throws(()=>inventory.validate([{id:"1",title:"A",parent:null},{id:"1",title:"B",parent:null}]));assert.throws(()=>inventory.validate([{id:"1",title:"A",parent:"2"}]));assert.throws(()=>inventory.validate([{id:"1",title:"A",parent:"2"},{id:"2",title:"B",parent:"1"}]));});

test("comparison separates existing category from absent link and avoids claiming missing by name",()=>{const rows=[{instrument:"A",ra:"RA1"},{instrument:"B",ra:"RA2"},{instrument:"C",ra:"RA3"}];const cats=[{id:"1",parent:null,title:"Curso"},{id:"2",parent:"1",title:"A"},{id:"3",parent:"1",title:"B"}];const report=inventory.compare(rows,cats,[{id:"10",code:"A"}],{},title=>({code:title}));assert.deepEqual(report.map(r=>r.status),["exists","exists","not-found"]);assert.equal(report[0].suggested,"10");assert.equal(report[1].suggested,null);});

const core=require("../extension/src/core.js");
const planRows=[{instrument:"PO-Q.1.1.x",sa:"SA1",ra:"RA1"},{instrument:"AA-Q.1.2.x",sa:"SA1",ra:"RA2"}],root={id:"1",parent:null,title:"Curso"};
test("adaptation never proposes an existing category or a visible matching total",()=>{const p=inventory.adaptationPlan(planRows,[root,{id:"2",parent:"1",title:"PO-Q.1.1.x"}],[{id:"12",code:"AA-Q.1.2.x"}],{},core.parseLabel);assert.deepEqual(p.entries.map(r=>r.status),["reuse","reuse"]);});
test("adaptation does not propose replacements for unverifiable or duplicated bindings",()=>{const p=inventory.adaptationPlan(planRows,[root],[{id:"12",code:"OTHER"}],{"PO-Q.1.1.x":"12","AA-Q.1.2.x":"12"},core.parseLabel);assert.deepEqual(p.entries.map(r=>r.status),["review-binding","review-binding"]);});
test('progress counts only saved unique bindings and distinguishes proposals from existing categories',()=>{
 const cats=[root,{id:'2',parent:'1',title:'PO-Q.1.1.x'}],candidates=[{id:'12',code:'PO-Q.1.1.x'}];
 assert.deepEqual(inventory.progress(planRows,cats,candidates,{}, {},core.parseLabel),{total:2,confirmed:0,pending:2,proposals:1,saProposals:1,review:1});
 assert.deepEqual(inventory.progress(planRows,cats,candidates,{'PO-Q.1.1.x':'12'}, {},core.parseLabel),{total:2,confirmed:0,pending:2,proposals:1,saProposals:1,review:0});
 assert.deepEqual(inventory.progress(planRows,cats,candidates,{'PO-Q.1.1.x':'12'},{'PO-Q.1.1.x':'12'},core.parseLabel),{total:2,confirmed:1,pending:1,proposals:1,saProposals:1,review:0});
 assert.equal(inventory.progress(planRows,cats,candidates,{'PO-Q.1.1.x':'12','AA-Q.1.2.x':'12'},{'PO-Q.1.1.x':'12','AA-Q.1.2.x':'12'},core.parseLabel).confirmed,0);
});
test("selected plan creates a proposed SA only once and before its instruments",()=>{const p=inventory.adaptationPlan(planRows,[root],[],{},core.parseLabel);const choices=Object.fromEntries(p.entries.map(r=>[r.code,{selected:true,parent:"new:SA1"}]));assert.deepEqual(inventory.selectedOperations(p,choices),[{kind:"category",name:"SA1",parent:"1"},{kind:"category",name:"PO-Q.1.1.x",parentName:"SA1"},{kind:"category",name:"AA-Q.1.2.x",parentName:"SA1"}]);assert.deepEqual(inventory.selectedOperations(p,{}),[]);});
test("plan suggests unique SA parent and excludes GradeFlow descendants",()=>{const p=inventory.adaptationPlan(planRows,[root,{id:"2",parent:"1",title:"SA1"},{id:"3",parent:"1",title:"GradeFlow"},{id:"4",parent:"3",title:"Auxiliar"}],[],{},core.parseLabel);assert.equal(p.entries[0].defaultParent,"2");assert.deepEqual(p.parents.map(c=>c.id),["1","2"]);assert.deepEqual(inventory.selectedOperations(p,{"PO-Q.1.1.x":{selected:true,parent:"4"}}),[]);});
test("suggested locations never select or create a category",()=>{
 const existing=inventory.adaptationPlan(planRows,[root,{id:"2",parent:"1",title:"SA1"}],[],{},core.parseLabel),missing=inventory.adaptationPlan(planRows,[root],[],{},core.parseLabel);
 assert.equal(inventory.suggestedParent(existing.entries[0]),"2");assert.equal(inventory.suggestedParent(missing.entries[0]),"new:SA1");
 const ambiguous=inventory.adaptationPlan(planRows,[root,{id:"2",parent:"1",title:"SA1"},{id:"3",parent:"1",title:"SA1"}],[],{},core.parseLabel);
 assert.equal(inventory.suggestedParent(ambiguous.entries[0]),"");assert.deepEqual(inventory.selectedOperations(missing,{}),[]);
});
test("location description follows actual selection, including clearing or changing it",()=>{
 const parents=[{id:"2",title:"SA1 existente"},{id:"3",title:"Otra ubicación"}],entry={code:"AA-Q.1.1.x",defaultParent:"2",newParent:"SA1"};
 assert.match(inventory.locationDescription(entry,"2",parents),/crear la categoría «AA-Q.1.1.x» dentro de «SA1 existente»/);
 assert.match(inventory.locationDescription(entry,"3",parents),/Otra ubicación/);
 assert.match(inventory.locationDescription(entry,"new:SA1",parents),/crear la categoría «SA1» en el curso y «AA-Q.1.1.x» dentro/);
 assert.match(inventory.locationDescription(entry,"",parents),/Selecciona/);
 assert.match(inventory.locationDescription(entry,"999",parents),/ya no está disponible/);
});

test("preflight fails safely if a category appears or its parent changes",()=>{
 const choices={"PO-Q.1.1.x":{selected:true,parent:"new:SA1"}};
 const good=inventory.preflight(planRows,[root],[],{},choices,core.parseLabel);
 assert.equal(good.ok,true);assert.equal(good.operations.length,2);
 const appeared=inventory.preflight(planRows,[root,{id:"2",parent:"1",title:"PO-Q.1.1.x"}],[],{},choices,core.parseLabel);
 assert.equal(appeared.ok,false);assert.deepEqual(appeared.operations,[]);
 const parentAppeared=inventory.preflight(planRows,[root,{id:"3",parent:"1",title:"SA1"}],[],{},choices,core.parseLabel);
 assert.equal(parentAppeared.ok,false);assert.deepEqual(parentAppeared.operations,[]);
});
test("preflight rejects unverified parent and stale selected decisions",()=>{
 const choices={"PO-Q.1.1.x":{selected:true,parent:"999"}};
 assert.equal(inventory.preflight(planRows,[root],[],{},choices,core.parseLabel).ok,false);
 assert.equal(inventory.preflight(planRows,[root],[],{},{"EXTRA":{selected:true,parent:"1"}},core.parseLabel).ok,false);
 assert.equal(inventory.preflight(planRows,[root],[{id:"2",code:"PO-Q.1.1.x"}],{},choices,core.parseLabel).ok,false);
});
test('retains native category metadata only as an opaque change guard',()=>{
 const attrs={'data-category':'cg1','data-aggregation':'13','data-grademax':'10.00000','data-aggregationcoef':'0','data-hidden':'false','data-itemid':'20'};
 const category={getAttribute:n=>attrs[n]??null,querySelector:s=>s==='.column-status'?{textContent:'Natural  Exclude empty grades'}:{textContent:'Curso'}};
 const result=inventory.parse(doc([category]));
 assert.deepEqual(result.categories[0].guard,{aggregation:'13',gradeMax:'10.00000',coefficient:'0',hidden:'false',total:'20',displayedWeight:null,status:'Natural Exclude empty grades'});
});
test('reads only an unambiguous native displayed weight for the category total',()=>{
 const input=(name,value,type='text')=>({name,value,type});
 const row=inputs=>({querySelectorAll:()=>inputs});
 assert.equal(inventory.displayedWeight(row([input('weight_20','20,000')]),'20'),'20');
 assert.equal(inventory.displayedWeight(row([input('weight_20','0')]),'20'),'0');
 for(const inputs of [[],[input('weight_21','20')],[input('weight_20','20'),input('weight_20','30')],[input('weight_20','')],[input('weight_20','1e2')],[input('weight_20','20','hidden')]])assert.equal(inventory.displayedWeight(row(inputs),'20'),null);
 assert.equal(inventory.displayedWeight(row([input('weight_20','20')]),'cg20'),null);
});
test('reads item metadata without treating native category totals as activities',()=>{
 const itemAttrs={id:'grade-item-ig11','data-itemid':'11','data-parent-category':'cg1','data-grademax':'10','data-aggregationcoef':'0'};
 const item={id:itemAttrs.id,getAttribute:n=>itemAttrs[n]??null,querySelector:()=>({textContent:'Actividad sintética'}),querySelectorAll:()=>[{name:'weight_11',type:'text',value:'33,333'}],classList:{contains:()=>false}};
 const total={...item,id:'grade-item-ig12',getAttribute:n=>n==='data-itemid'?'12':itemAttrs[n]??null,classList:{contains:name=>name==='categoryitem'}};
 const result=inventory.parse(doc([row({'data-category':'cg1'},'Curso')],[item,total]));
 assert.deepEqual(result.items,[{id:'11',parent:'1',title:'Actividad sintética',guard:{gradeMax:'10',coefficient:'0',displayedWeight:'33.333'}}]);
});
