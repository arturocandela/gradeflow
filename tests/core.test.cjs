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
