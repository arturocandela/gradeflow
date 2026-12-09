const test=require("node:test"),assert=require("node:assert/strict"),e=require("../extension/src/evaluation.js");
test("one control per unique instrument; names do not prove scale",()=>{const r=e.inspect(["PO-Q.1.1.x","PO-Q.1.1.x"],[{id:"1",title:"GradeFlow"}],[{title:"GF-PO-Q.1.1.x",parent:"1"}]);assert.equal(r.rows.length,1);assert.equal(r.rows[0].status,"found");assert.equal(r.rows[0].scaleVerified,false);});
test("duplicate categories and misplaced items fail closed",()=>{assert.equal(e.inspect(["A"],[{id:"1",title:"GradeFlow"},{id:"2",title:"GradeFlow"}],[]).categoryStatus,"ambiguous");assert.equal(e.inspect(["A"],[{id:"1",title:"GradeFlow"}],[{title:"GF-A",parent:"2"}]).rows[0].status,"ambiguous");assert.equal(e.inspect(["A"],[{id:null,title:"GradeFlow"}],[{title:"GF-A",parent:null}]).rows[0].status,"ambiguous");});

test("link diagnostics distinguish absent and unavailable category and group shared RAs",()=>{const rows=[{instrument:"A",ra:"RA1"},{instrument:"A",ra:"RA2"},{instrument:"B",ra:"RA2"},{instrument:"C",ra:"RA3"}];assert.deepEqual(e.linkIssues(rows,{A:"",B:"12",C:"13"},new Set(["C"])),[{code:"A",reason:"unlinked",ras:["RA1","RA2"]},{code:"B",reason:"unavailable",ras:["RA2"]}]);});

test("partial configuration only requires attention when an affected instrument is finalized",()=>{const issues=[{code:"A",reason:"unlinked"}];assert.equal(e.needsLinkAttention(issues,new Set(["B"])),false);assert.equal(e.needsLinkAttention(issues,new Set(["A"])),true);assert.equal(e.needsLinkAttention([],new Set(["A"])),false);});

test("a failed fundamental does not hide a missing zero-weight fundamental",()=>{
 const rows=[{instrument:"A",ra:"RA1",weight:10000,fundamental:false},{instrument:"B",ra:"RA1",weight:0,fundamental:true},{instrument:"C",ra:"RA1",weight:0,fundamental:true}];
 const states={A:"done",B:"done",C:"done"},values={A:{text:"8",min:0,max:10},B:{text:"",min:0,max:10},C:{text:"4",min:0,max:10}};
 assert.equal(e.fundamentalStatus(rows,states,values),"failed");
 assert.equal(e.hasMissingFundamental(rows,states,values),true);
 assert.deepEqual(e.moduleMark(rows,states,values,Math.round,{capFailedRA:true}).failed,[]);
 assert.equal(e.moduleMark(rows,states,values,Math.round,{capFailedRA:true}).rounded,8);
 values.B.text="0";
 assert.equal(e.hasMissingFundamental(rows,states,values),false);
 assert.deepEqual(e.moduleMark(rows,states,values,Math.round,{capFailedRA:true}).failed,["RA1"]);
 assert.equal(e.moduleMark(rows,states,values,Math.round,{capFailedRA:true}).rounded,4);
 states.B="pending";values.B.text="";
 assert.equal(e.hasMissingFundamental(rows,states,values),false);
 assert.deepEqual(e.moduleMark(rows,states,values,Math.round,{capFailedRA:true}).failed,[]);
});

test("missing fundamentals remain visible across different RAs",()=>{
 const rows=[{instrument:"A",ra:"RA1",fundamental:true},{instrument:"B",ra:"RA2",fundamental:true}];
 assert.equal(e.hasMissingFundamental(rows,{A:"done",B:"done"},{A:{text:"0",min:0,max:10},B:{text:"",min:0,max:10}}),true);
});
