const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../extension/src/core.js");
test("recognizes grader reports only", () => {
  for (const p of ["/grade/report/grader/index.php", "/fp/grade/report/grader/index.php"]) assert.equal(core.isGraderPath(p), true);
  for (const p of ["/grade/report/user/index.php", "/grade/edit/tree/index.php", "/login/index.php", "/grade/report/grader/index.php/other"]) assert.equal(core.isGraderPath(p), false);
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
