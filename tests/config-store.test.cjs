const test=require("node:test"),assert=require("node:assert/strict"),store=require("../extension/src/config-store.js"),c=require("../extension/src/curriculum.js"),core=require("../extension/src/core.js");
const model={version:3,rows:[{sa:"SA1",ra:"RA1",instrument:"PO-Q.1.1.x",weight:10000}],bindings:{"PO-Q.1.1.x":"123"},students:["not saved"]};
test("config round trip and excludes unrelated fields",()=>{const raw=store.encode(model,false,undefined,c,core);const parsed=store.decode(raw,c,core);assert.deepEqual(parsed.curriculum.rows,model.rows);assert.equal(parsed.evaluation.assumeScale010,false);assert.equal(parsed.curriculum.bindings["PO-Q.1.1.x"],"123");assert.equal(raw.includes("students"),false);});
test("reject malformed config and unknown schema",()=>{assert.throws(()=>store.decode("broken",c,core));assert.throws(()=>store.decode('{"schema":99}',c,core));});
test('revision migration preserves legacy model and version 4 protects new fundamental metadata',()=>{const legacy=JSON.parse(store.encode(model,true,undefined,c,core));legacy.curriculum.version=3;legacy.metadata={revision:1,createdWith:'0.5.18',updatedWith:'0.5.18',updatedAt:'2026-12-01T00:00:00Z'};const inspected=store.inspectConfig(JSON.stringify(legacy),null,c,core);assert.equal(inspected.needsUpdate,true);assert.deepEqual(inspected.decoded.curriculum.rows,model.rows);const modern=JSON.parse(store.encode({rows:[{...model.rows[0],fundamental:true}],bindings:{}},true,undefined,c,core));assert.equal(modern.curriculum.version,4);assert.equal(modern.curriculum.rows[0].fundamental,true);assert.equal(store.REVISION,2);});
test('category visibility uses one validated native hide/show action, not data-hidden',()=>{
 const tree=new URL('http://localhost:8282/grade/edit/tree/index.php?id=2'),base='/grade/edit/tree/';
 const row=hrefs=>({getAttribute:()=> 'false',querySelectorAll:()=>hrefs.map(href=>({getAttribute:()=>href}))});
 const link=action=>`/grade/edit/tree/action.php?id=2&eid=cg6&action=${action}&sesskey=synthetic`;
 assert.equal(store.categoryVisibility(row([link('show')]),tree,base,'2','6').hidden,true);
 assert.equal(store.categoryVisibility(row([link('hide')]),tree,base,'2','6').hidden,false);
 assert.throws(()=>store.categoryVisibility(row([link('hide'),link('show')]),tree,base,'2','6'));
 assert.throws(()=>store.categoryVisibility(row([link('show').replace('cg6','cg7')]),tree,base,'2','6'));
 assert.throws(()=>store.categoryVisibility(row([link('hide')+'&id=3']),tree,base,'2','6'));
 assert.throws(()=>store.categoryVisibility(row([]),tree,base,'2','6'));
});
