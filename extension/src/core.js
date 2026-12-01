/* Pure helpers, shared with synthetic tests. */
(function (root) {
  "use strict";
  const core = Object.freeze({
    isGraderPath(path) {
      return /(?:^|\/)grade\/report\/grader\/index\.php$/.test(path);
    },
    gradeState(cell) {
      // Only trust explicit Moodle semantics, never assume a passing threshold.
      const pass = cell.classList.contains("gradepass");
      const fail = cell.classList.contains("gradefail");
      return pass === fail ? "" : pass ? "pass" : "fail";
    }
  });
  if (typeof module !== "undefined" && module.exports) module.exports = core;
  else root.GradeFlowCore = core;
})(globalThis);
