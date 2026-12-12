const test=require("node:test"),assert=require("node:assert/strict"),{plan}=require("../extension/src/initialization.js");
const rows=[{sa:"SA1",ra:"RA1",instrument:"AA-Q.1.1.x",weight:2000},{sa:"SA2",ra:"RA2",instrument:"AA-Q.1.1.x",weight:3000},{sa:"SA2",ra:"RA1",instrument:"PO-Q.2.1.x",weight:5000}];
const candidates=[{id:"1",code:"AA-Q.1.1.x"},{id:"2",code:"other"}];
test("existing structure is preferred; missing instrument remains pending",()=>{const p=plan(rows,candidates);assert.deepEqual(p.instruments.map(r=>r.action),["link","pending"]);assert.deepEqual(p.unmatched,["2"]);});
test("complete and new are proposals, not mutations",()=>{assert.deepEqual(plan(rows,candidates,"complete").instruments.map(r=>r.action),["link","propose"]);assert.deepEqual(plan(rows,candidates,"new").instruments.map(r=>r.action),["propose","propose"]);});
test("shared instrument retains distinct SA contributions and is counted once",()=>{const p=plan(rows,candidates);assert.equal(p.instruments[0].weight,5000);assert.deepEqual(p.instruments[0].sas,["SA1","SA2"]);assert.deepEqual(p.sas.map(s=>s.weight),[2000,8000]);});
test("ambiguous code is never auto-linked",()=>{assert.equal(plan(rows,[...candidates,{id:"3",code:"AA-Q.1.1.x"}]).instruments[0].action,"review");});
test("visible SA matches distinguish exact names, partial codes, duplicates and no match",()=>{
 const {visibleCategoryMatch}=require("../extension/src/initialization.js"),core=require("../extension/src/core.js");
 const category={code:"SA1",title:"SA1 - Ejemplo (7%)"},match=xs=>visibleCategoryMatch(category,xs.map(title=>({title})),core.parseLabel,core.normalize);
 assert.equal(match(["SA1 - Ejemplo"]).status,"exact");
 assert.equal(match(["SA1 - Otro"]).status,"partial");
 assert.equal(match(["SA1 - Ejemplo","SA1 - Otro"]).status,"partial");
 assert.equal(match(["SA2 - Ejemplo"]).status,"missing");
});
test("import groups keep each SA and show shared instruments with one binding owner",()=>{
 const {importGroups}=require("../extension/src/initialization.js");
 assert.deepEqual(importGroups(rows),[
  {sa:"SA1",items:[{code:"AA-Q.1.1.x",primary:true,sas:["SA1","SA2"]}]},
  {sa:"SA2",items:[{code:"AA-Q.1.1.x",primary:false,sas:["SA1","SA2"]},{code:"PO-Q.2.1.x",primary:true,sas:["SA2"]}]}
 ]);
 assert.deepEqual(importGroups([]),[]);
});

test("comparison detects changed weights, SA and additions or removals without mutating saved model",()=>{
 const {compare}=require("../extension/src/initialization.js"),saved={rows:rows.map(r=>({...r})),bindings:{"AA-Q.1.1.x":"1"}};
 const edited=[{...rows[0],sa:"SA3",weight:2500},{...rows[2],weight:7500}];
 assert.deepEqual(compare(edited,saved).changes.map(c=>c.kind),["changed","changed","removed"]);
 assert.equal(compare([...rows].reverse(),saved).equal,true);
 assert.equal(compare(rows,null).configured,false);
 assert.equal(saved.rows[0].weight,2000);
});
