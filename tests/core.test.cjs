const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../extension/src/core.js");
test("recognizes grader reports only", () => {
  for (const p of ["/grade/report/grader/index.php", "/fp/grade/report/grader/index.php"]) assert.equal(core.isGraderPath(p), true);
  for (const p of ["/grade/report/user/index.php", "/grade/edit/tree/index.php", "/login/index.php", "/grade/report/grader/index.php/other"]) assert.equal(core.isGraderPath(p), false);
});
test("validates category display links for the current grader page",()=>{
  const current='http://localhost:8282/grade/report/grader/index.php?id=42&perpage=5&page=1';
  const valid='?id=42&page=1&target=cg7&sesskey=synthetic&action=switch_whole';
  assert.equal(core.nativeDisplayAction(valid,current,'42','7'),'switch_whole');
  for(const bad of [
    valid.replace('page=1','page=0'),valid.replace('page=1&',''),valid.replace('page=1','page=1&page=1'),
    valid.replace('page=1','page=invalid'),valid+'&perpage=5',valid.replace('cg7','cg8'),
    valid.replace('id=42','id=43'),valid.replace('sesskey=synthetic','sesskey='),
    'https://example.invalid/grade/report/grader/index.php'+valid,
    '/grade/edit/tree/index.php'+valid,valid.replace('switch_whole','delete')
  ])assert.equal(core.nativeDisplayAction(bad,current,'42','7'),null,bad);
  const first='http://localhost:8282/grade/report/grader/index.php?id=42';
  assert.equal(core.nativeDisplayAction('?id=42&target=cg7&sesskey=x&action=switch_minus',first,'42','7'),'switch_minus');
  assert.equal(core.nativeDisplayAction('?id=42&page=0&target=cg7&sesskey=x&action=switch_plus',first,'42','7'),'switch_plus');
});
test("uses explicit Moodle grade semantics; ambiguous states remain neutral", () => {
  const cell = (...classes) => ({classList: {contains: c => classes.includes(c)}});
  assert.equal(core.gradeState(cell("gradepass")), "pass");
  assert.equal(core.gradeState(cell("gradefail")), "fail");
  assert.equal(core.gradeState(cell()), "");
  assert.equal(core.gradeState(cell("gradepass","gradefail")), "");
});

test("recognizes Aules tbody-only grader and rejects unknown tables", () => {
  const table = (opts = {}) => ({
    tBodies: opts.body === false ? [] : [{}],
    tHead: opts.head ? {} : null,
    classList: {contains: c => !!opts.aules && c === "gradereport-grader-table"},
    querySelector: s => opts.rows && ["tbody tr.heading", "tbody tr.userrow"].includes(s) ? {} : null
  });
  assert.equal(core.isGraderTable(table({head:true})), true);
  assert.equal(core.isGraderTable(table({aules:true,rows:true})), true);
  assert.equal(core.isGraderTable(table({aules:true})), false);
  assert.equal(core.isGraderTable(table({rows:true})), false);
  assert.equal(core.isGraderTable(table({head:true,body:false})), false);
});

test("name search ignores case, accents and word order", () => {
  assert.equal(core.matchesName("Àlex Persona", "persona alex"), true);
  assert.equal(core.matchesName("Àlex Persona", "otro"), false);
  assert.equal(core.matchesName("Àlex Persona", "  "), true);
});
test("status filters use only native explicit indicators", () => {
  assert.equal(core.matchesStatus(["pass","fail"], "fail"), true);
  assert.equal(core.matchesStatus(["pass","fail"], "pass"), false);
  assert.equal(core.matchesStatus(["pass",""], "pass"), true);
  assert.equal(core.matchesStatus([""], "unknown"), true);
  assert.equal(core.matchesStatus([], "all"), true);
  assert.equal(core.matchesStatus(["fail"], "unknown"), false);
});

test("logical grid handles rowspan and colspan", () => {
  const a={rowSpan:2,colSpan:1}, b={rowSpan:1,colSpan:2}, c={rowSpan:1,colSpan:1}, d={rowSpan:1,colSpan:1};
  const g=core.grid([{cells:[a,b]},{cells:[c,d]}]);
  assert.equal(g.width,3); assert.equal(g.entries.find(e=>e.cell===c).start,1);
  assert.equal(g.entries.find(e=>e.cell===d).end,3);
  assert.equal(core.grid([{cells:[a,b]},{cells:[c]}]),null);
});

test("category options remain stable when labels are unchanged", () => {
  assert.equal(core.sameOptions(["SA1","RA1"], ["SA1","RA1"]), true);
  assert.equal(core.sameOptions(["SA1","RA1"], ["RA1","SA1"]), false);
  assert.equal(core.sameOptions(["SA1"], ["SA1","RA1"]), false);
});

test("labels distinguish SA, RA and assessment instruments", () => {
  assert.equal(core.parseLabel("SA 3 — Acceso remoto").group,"SA3");
  assert.equal(core.parseLabel("RA.6 — Acceso remoto").group,"RA6");
  assert.equal(core.parseLabel("Total SA2 — DHCP").total,true);
  assert.equal(core.parseLabel("PO-Q.3.1.x — Prueba").code,"PO-Q.3.1.x");
  assert.equal(core.parseLabel("PO.3.1").qualifyingHint,true);
  assert.equal(core.parseLabel("AA.2.2.1").qualifyingHint,true);
  assert.equal(core.parseLabel("AP-Q.1.2.1").qualifyingHint,true);
  for(const name of ["AF.1.1.x","AR.1.2.x","AP.1.1"]) assert.equal(core.parseLabel(name).qualifyingHint,false);
  assert.equal(core.parseLabel("Actividad sin código"),null);
});

test("visual preferences whitelist only three enumerated values",()=>{
 const p=core.visualPrefs({title:"code",color:"off",total:"full",student:"ignored"});
 assert.equal(p.title,"code"); assert.equal(p.color,"off"); assert.equal(p.total,"full"); assert.equal(p.subMode,"inherit"); assert.equal("student" in p,false);
 assert.equal(core.visualPrefs({color:"invalid"}).color,"column");
});
test("redundancy requires equal displayed grades and at least one number",()=>{
 assert.equal(core.equalDisplayedGrades([["8,5","8,5","pass","pass"],["—","—","",""]]),true);
 assert.equal(core.equalDisplayedGrades([["8","7","pass","pass"]]),false);
 assert.equal(core.equalDisplayedGrades([["—","—","",""]]),false);
 assert.equal(core.equalDisplayedGrades([null]),false);
 assert.equal(core.equalDisplayedGrades([["8","8","pass","fail"]]),false);
});

test("email copying accepts a single address only",()=>{
 assert.equal(core.emailAddress("  alumno@example.org  "),"alumno@example.org");
 for(const value of ["—","", "a@example.org b@example.org","<a@example.org>","a@"]) assert.equal(core.emailAddress(value),null);
});

test("single activity subtotals are structural, not based on displayed values", () => {
  const h=(start,end,text)=>({start,end,label:core.parseLabel(text)});
  const a=h(2,3,"PO-Q.2.1.1"), t=h(3,4,"Total PO-Q.2.1.x"), b=h(4,5,"AA-Q.2.2.1"), u=h(5,6,"Total AA-Q.2.2.x"), sa=h(6,7,"Total SA2");
  const groups=[h(2,4,"PO-Q.2.1.x"),h(4,6,"AA-Q.2.2.x")];
  assert.deepEqual(core.singleActivityTotals([a,t,b,u,sa],groups),[3,5]);
  assert.deepEqual(core.singleActivityTotals([a,t,b,u,sa,h(2,3,"PO-Q.2.1.2")],groups),[5]);
  assert.deepEqual(core.singleActivityTotals([a,t,b,u,sa],[]),[]);
});

test("custom palette accepts only known types and hex colors",()=>{
 const p=core.visualPrefs({subMode:"custom",subColors:{PO:"#123abc",AA:"url(evil)",unknown:"#ffffff"}});
 assert.equal(p.subMode,"custom"); assert.equal(p.subColors.PO,"#123abc"); assert.equal(p.subColors.AA,"#29986c"); assert.equal("unknown" in p.subColors,false);
});

test("visual name title case preserves accents and separators",()=>{
 assert.equal(core.titleName("  ÀLEX  GARCÍA-PÉREZ, MARIA  "),"  Àlex  García-Pérez, Maria  ");
 assert.equal(core.titleName("D'ALBA DE LA FONT"),"D'Alba De La Font");
 assert.equal(core.titleName("JOAN"),"Joan");
});

test("hierarchy uses containment rather than activity code and keeps recovery separate",()=>{
 const c=(start,end,row,name)=>({start,end,row,label:core.parseLabel(name)});
 const ra=c(1,8,1,"RA1"), continuous=c(1,6,2,"Ev. Continua RA1"), ap=c(1,4,3,"AP RA1"), recovery=c(6,7,2,"Rec. RA1"), next=c(8,10,1,"RA2");
 const activity=c(1,2,4,"AP-Q.9.1.1"), subtotal={...c(5,6,4,"Total Ev. Continua RA1"),total:true}, total={...c(7,8,4,"Total RA1"),total:true};
 const model=core.hierarchy([ra,continuous,ap,recovery,next],[activity,subtotal,total]);
 const get=e=>model.find(x=>x.entry===e);
 assert.equal(get(activity).root,ra); assert.equal(get(activity).depth,3);
 assert.equal(get(recovery).root,ra); assert.equal(get(subtotal).majorTotal,false);
 assert.equal(get(total).majorTotal,true); assert.equal(get(next).root,next);
});
test("hierarchy fails open on crossing anchors",()=>{
 const a={start:1,end:5,row:1,label:core.parseLabel("SA1")}, b={start:3,end:7,row:1,label:core.parseLabel("RA2")}, leaf={start:3,end:4,row:2};
 assert.equal(core.hierarchy([a,b],[leaf]).find(x=>x.entry===leaf).root,null);
});

test("folding requires exactly one native principal total",()=>{
 const root={start:1,end:4,row:1,label:core.parseLabel("SA1")};
 const leaf={start:1,end:2,row:2,label:core.parseLabel("PO-Q.1.1.1")};
 const total={start:3,end:4,row:2,label:core.parseLabel("Total SA1"),total:true};
 assert.deepEqual(core.collapsibleGroups(core.hierarchy([root],[leaf,total])),[{root,total}]);
 assert.deepEqual(core.collapsibleGroups(core.hierarchy([root],[leaf])),[]);
});

// Category totals must never resolve to an ordinary activity.
require('node:test')('category-only totals',()=>{const assert=require('node:assert/strict'),c=require('../extension/src/core.js');const cat={start:1,end:3,row:0,label:c.parseLabel('AP-Q.1.2.x')};const activity={start:1,end:2,row:1,label:c.parseLabel('AP-Q.1.2.x')};const total={start:2,end:3,row:1,label:c.parseLabel('Total AP-Q.1.2.x')};assert.equal(c.categoryTotals([cat],[activity]).length,0);assert.equal(c.categoryTotals([cat],[activity,total])[0].total,total);assert.equal(c.categoryTotals([cat],[total,total]).length,0);});

test("native category totals with suffix require matching unique structure",()=>{
 const cat={start:2,end:4,row:1,label:core.parseLabel("AP-Q.1.2.x - Instrumento sintético")};
 const suffix={start:3,end:4,row:2,label:core.nativeCategoryTotalLabel("AP-Q.1.2.x - Instrumento sintético total")};
 assert.equal(core.categoryTotals([cat],[suffix])[0].total,suffix);
 assert.equal(core.categoryTotals([cat],[{...suffix,start:4,end:5}]).length,0);
 assert.equal(core.categoryTotals([cat],[suffix,suffix]).length,0);
 assert.equal(core.nativeCategoryTotalLabel("Actividad sin código"),null);
});
