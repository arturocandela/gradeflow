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
    nativeDisplayAction(href, currentURL, course, category) {
      try {
        const current=new URL(currentURL),url=new URL(href,current),allowed=new Set(["id","target","sesskey","action","page"]);
        if(current.searchParams.getAll("id").length!==1||current.searchParams.get("id")!==course||url.origin!==current.origin||url.pathname!==current.pathname||url.searchParams.get("id")!==course||
          !/^[1-9]\d{0,14}$/.test(category)||url.searchParams.get("target")!=="cg"+category||!url.searchParams.get("sesskey")||
          [...url.searchParams.keys()].some(key=>!allowed.has(key)||url.searchParams.getAll(key).length!==1))return null;
        const page=url.searchParams.get("page"),currentPage=current.searchParams.get("page");
        if(current.searchParams.getAll("page").length>1||currentPage!==null&&!/^\d{1,9}$/.test(currentPage)||
          page!==null&&(!/^\d{1,9}$/.test(page)||page!==(currentPage||"0"))||page===null&&currentPage!==null&&Number(currentPage)!==0)return null;
        const action=url.searchParams.get("action");
        return ["switch_plus","switch_minus","switch_whole"].includes(action)?action:null;
      }catch{return null;}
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
    // Structural ownership for presentation only, not curriculum mapping.
    hierarchy(categories, leaves) {
      const valid = e => Number.isInteger(e.start) && Number.isInteger(e.end) && Number.isInteger(e.row) && e.start < e.end;
      const cats = categories.filter(valid);
      const contains = (a,b) => a.start <= b.start && a.end >= b.end && a.row < b.row;
      const anchors = cats.filter(c => c.label && !c.label.instrument && !c.label.total);
      const rootFor = e => {
        const candidates = anchors.filter(a => a === e || contains(a,e)).sort((a,b)=>a.row-b.row);
        if (!candidates.length) return null;
        const root = candidates[0];
        if (candidates.some(a=>a!==root && !contains(root,a))) return null;
        if (anchors.some(a=>a!==root && a.start<root.end && a.end>root.start && !contains(root,a) && !contains(a,root))) return null;
        return root;
      };
      return [...cats,...leaves.filter(valid)].map(e=>{
        const root=rootFor(e);
        if (!root) return {entry:e,root:null,depth:0,majorTotal:false};
        const depth=cats.filter(c=>c!==root && contains(root,c) && contains(c,e)).length + (e===root?0:1);
        const majorTotal=!!(e.total && e.label?.total && !e.label.instrument &&
          e.label.group===root.label.group && e.end===root.end);
        return {entry:e,root,depth,majorTotal};
      });
    },
    // Only collapse an unambiguous principal category with its own native total.
    collapsibleGroups(model) {
      const result = [];
      for (const item of model) {
        const root = item.root;
        if (!root || item.entry !== root) continue;
        const totals = model.filter(x => x.root === root && x.majorTotal);
        if (totals.length !== 1 || root.end - root.start < 2) continue;
        const total = totals[0].entry;
        if(total.end-total.start !== 1) continue;
        result.push({root,total});
      }
      return result;
    },
    // Call only for a native categoryitem, never for a regular activity.
    nativeCategoryTotalLabel(text) {
      const label = core.parseLabel(text);
      return label ? {...label, total:true} : null;
    },
    // Only a native total with an exact code and structural containment qualifies.
    categoryTotals(categories, totals) {
      return categories.flatMap(category=>{
        if(!category.label?.code||category.label.total)return [];
        const matches=totals.filter(t=>t.label?.total&&t.label.code===category.label.code&&
          t.row>category.row&&t.end-t.start===1&&t.start>=category.start&&t.end===category.end);
        if(matches.length!==1)return [];
        const total=matches[0];
        if(categories.filter(c=>c.label?.code===category.label.code&&!c.label.total&&
          c.row<total.row&&c.start<=total.start&&c.end===total.end).length!==1)return [];
        return [{category,total}];
      });
    },
    emailAddress(text) {
      const address=String(text||"").trim();
      return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address) ? address : null;
    },
    visualPrefs(p) {
      p=p||{};
      const defaults={PO:"#4385c5",AA:"#29986c",AP:"#a16cc9",PI:"#c58e43",AF:"#419eaa",AR:"#b96d91"};
      const subColors=Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,
        typeof p.subColors?.[k]==="string" && /^#[0-9a-f]{6}$/i.test(p.subColors[k]) ? p.subColors[k] : v]));
      return {subMode:p.subMode==="custom"?"custom":"inherit",subColors,title:["short","code","full"].includes(p.title)?p.title:"short",
        color:["column","on","off"].includes(p.color)?p.color:"column",
        total:["compact","redundant","full"].includes(p.total)?p.total:"redundant"};
    },
    // Structural presentation only: include native hidden leaves in the count.
    // Unknown or nested layouts fail open; never hide a SA/RA total.
    singleActivityTotals(heads, groups) {
      const result = [];
      for (const total of heads) {
        const p = total.label;
        if (!p?.total || !p.instrument) continue;
        const matching = groups.filter(g => g.label?.code === p.code &&
          (g.end === total.start || (g.start <= total.start && total.end <= g.end)));
        if (matching.length !== 1) continue;
        const group = matching[0];
        const leaves = heads.filter(h => h !== total && h.start >= group.start && h.end <= group.end);
        if (leaves.length !== 1) continue;
        const q = leaves[0].label;
        if (!q?.instrument || q.total || q.group !== p.group || q.instrument !== p.instrument) continue;
        result.push(total.start);
      }
      return result;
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
    // Visual title case: preserve whitespace, punctuation and accents.
    titleName(text) {
      return String(text).toLocaleLowerCase().replace(/(^|[\s\-‐‑’'])\p{L}/gu, part=>part.toLocaleUpperCase());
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
