const test=require("node:test"),assert=require("node:assert/strict"),e=require("../extension/src/evaluation.js"),c=require("../extension/src/curriculum.js");
const rows=[{instrument:"A",weight:700},{instrument:"B",weight:2800},{instrument:"C",weight:6500}];
const grade=text=>({text,min:0,max:10});
test("disjoint progress segments",()=>assert.deepEqual(e.progressSegments(rows,{A:"done"},{A:grade("6.75"),B:grade("9")}),{assessed:700,gradedOnly:2800,missing:0}));
test("finalized without grade is flagged and never double counted",()=>assert.deepEqual(e.progressSegments(rows,{A:"done"},{B:grade("0")}),{assessed:700,gradedOnly:2800,missing:700}));
test("provisional normalized by finalized weight",()=>assert.equal(c.roundFinal(e.assessedSummary(rows,{A:"done"},{A:grade("6.75"),B:grade("9")}).estimate),7));
