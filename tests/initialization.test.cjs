const test=require("node:test"),assert=require("node:assert/strict"),{plan}=require("../extension/src/initialization.js");
const rows=[{sa:"SA1",ra:"RA1",instrument:"AA-Q.1.1.x",weight:2000},{sa:"SA2",ra:"RA2",instrument:"AA-Q.1.1.x",weight:3000},{sa:"SA2",ra:"RA1",instrument:"PO-Q.2.1.x",weight:5000}];
const candidates=[{id:"1",code:"AA-Q.1.1.x"},{id:"2",code:"other"}];
test("existing structure is preferred; missing instrument remains pending",()=>{const p=plan(rows,candidates);assert.deepEqual(p.instruments.map(r=>r.action),["link","pending"]);assert.deepEqual(p.unmatched,["2"]);});
test("complete and new are proposals, not mutations",()=>{assert.deepEqual(plan(rows,candidates,"complete").instruments.map(r=>r.action),["link","propose"]);assert.deepEqual(plan(rows,candidates,"new").instruments.map(r=>r.action),["propose","propose"]);});
test("shared instrument retains distinct SA contributions and is counted once",()=>{const p=plan(rows,candidates);assert.equal(p.instruments[0].weight,5000);assert.deepEqual(p.instruments[0].sas,["SA1","SA2"]);assert.deepEqual(p.sas.map(s=>s.weight),[2000,8000]);});
test("ambiguous code is never auto-linked",()=>{assert.equal(plan(rows,[...candidates,{id:"3",code:"AA-Q.1.1.x"}]).instruments[0].action,"review");});
