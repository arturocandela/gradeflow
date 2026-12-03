const test=require("node:test"),assert=require("node:assert/strict"),e=require("../extension/src/evaluation.js"),c=require("../extension/src/curriculum.js");
const rows=[{instrument:"A",weight:4000},{instrument:"B",weight:6000}];
const grade=text=>({text,min:0,max:10});
test("only completed instruments count, zero is real",()=>{assert.equal(e.assessedSummary(rows,{A:"done",B:"pending"},{A:grade("0"),B:grade("10")}).estimate,0);assert.equal(e.assessedSummary(rows,{A:"done"},{A:grade("8"),B:grade("10")}).estimate,8);});
test("unknown or pending only produces no mark",()=>{assert.equal(e.assessedSummary(rows,{A:"pending"},{A:grade("8")}).estimate,null);});
test("completed but missing or incompatible blocks calculation",()=>{assert.deepEqual(e.assessedSummary(rows,{A:"done",B:"done"},{A:grade("8")}),{weight:4000,missing:6000,estimate:null});assert.equal(e.assessedSummary(rows,{A:"done"},{A:{text:"8",min:0,max:100}}).estimate,null);});
test("weighted average then rounding",()=>{const v=e.assessedSummary(rows,{A:"done",B:"done"},{A:grade("4"),B:grade("5")});assert.equal(v.estimate,4.6);assert.equal(c.roundFinal(v.estimate),4);});