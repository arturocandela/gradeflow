/* Pure helpers, shared with synthetic tests. */
(function (root) {
  "use strict";
  const core = Object.freeze({
    isGraderPath(path) {
      return /(?:^|\/)grade\/report\/grader\/index\.php$/.test(path);
    },
    isGraderTable(table) {
      return !!(table && table.tBodies.length &&
        (table.tHead || (table.classList.contains("gradereport-grader-table") &&
          table.querySelector("tbody tr.heading") &&
          table.querySelector("tbody tr.userrow"))));
    },
    normalize(text) {
      return String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim();
    },
    matchesName(name, query) {
      const normalized = core.normalize(name);
      return core.normalize(query).split(/\s+/).every(token => normalized.includes(token));
    },
    matchesStatus(states, filter) {
      if (filter === "all") return true;
      if (filter === "fail") return states.includes("fail");
      if (filter === "pass") return states.includes("pass") && !states.includes("fail");
      if (filter === "unknown") return !states.includes("pass") && !states.includes("fail");
      return false;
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
