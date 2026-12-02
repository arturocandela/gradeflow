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
    sameOptions(previous, next) {
      return previous.length === next.length && previous.every((label, i) => label === next[i]);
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
    // Build logical column coordinates, accounting for both kinds of spans.
    grid(rows) {
      const occupied = [], entries = [];
      let width = 0;
      for (let r = 0; r < rows.length; r++) {
        occupied[r] ||= [];
        let col = 0;
        for (const cell of rows[r].cells) {
          while (occupied[r][col]) col++;
          const span = cell.colSpan || 1;
          const height = cell.rowSpan || (cell.rowSpan === 0 ? rows.length - r : 1);
          if (col + span > 4096 || r + height > rows.length) return null;
          for (let y = r; y < r + height; y++) {
            occupied[y] ||= [];
            for (let x = col; x < col + span; x++) {
              if (occupied[y][x]) return null;
              occupied[y][x] = true;
            }
          }
          entries.push({cell, start:col, end:col+span, row:r});
          col += span;
          width = Math.max(width, col);
        }
      }
      if (!occupied.every(row => row.length === width && row.filter(Boolean).length === width)) return null;
      return {entries,width};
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
