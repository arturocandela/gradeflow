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
    // Naming is a presentation hint, never a source of official grades or RA mappings.
    parseLabel(text) {
      const full = String(text || "").trim();
      const group = /^(?:(?:Total|Total de|Total del)\s+)?(SA|RA)\s*\.?\s*(\d+)(?!\d|[.,]\d)(?=$|\s|[.:—–-])/i.exec(full);
      if (group) {
        const kind = group[1].toUpperCase(), number = Number(group[2]);
        return {code:kind+number, group:kind+number, kind, number, total:/^Total\b/i.test(full), full};
      }
      const item = /^(?:(?:Total|Total de|Total del)\s+)?(PO-Q|AA-Q|AP-Q|PI-Q|PO|AA|AF|AR|AP)\s*\.?\s*(\d+)\.(\d+)(?:\.(\d+|x))?(?=$|\s|[.:—–-])/i.exec(full);
      if (!item) return null;
      const prefix = item[1].toUpperCase(), number = Number(item[2]);
      return {code:prefix+"."+item[2]+"."+item[3]+(item[4]?"."+item[4].toLowerCase():""),
        group:"SA"+number, kind:"SA", number, instrument:prefix,
        qualifyingHint:/^(PO|AA)(-Q)?$|^(AP|PI)-Q$/.test(prefix),
        total:/^Total\b/i.test(full), full};
    },
    emailAddress(text) {
      const address=String(text||"").trim();
      return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address) ? address : null;
    },
    visualPrefs(p) {
      p=p||{};
      return {title:["short","code","full"].includes(p.title)?p.title:"short",
        color:["column","on","off"].includes(p.color)?p.color:"column",
        total:["compact","redundant","full"].includes(p.total)?p.total:"redundant"};
    },
    equalDisplayedGrades(pairs) {
      if(!pairs.length || pairs.some(p=>!p)) return false;
      const numeric=/^[+-]?\d+(?:[.,]\d+)?$/;
      return pairs.some(p=>numeric.test(p[0])) && pairs.every(([a,b,x,y])=>
        a===b && x===y && (numeric.test(a)||a==="-"||a==="—"));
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
