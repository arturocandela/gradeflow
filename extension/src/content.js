(() => {
  "use strict";
  const core = globalThis.GradeFlowCore;
  if (!core || !core.isGraderPath(location.pathname)) return;
  const tables = document.querySelectorAll("table#user-grades");
  // Unknown layouts must remain untouched.
  if (tables.length !== 1) return;
  const table = tables[0];
  if (!core.isGraderTable(table) || document.getElementById("gradeflow-controls")) return;

  const bar = document.createElement("div");
  bar.id = "gradeflow-controls";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-outline-primary";
  button.textContent = "Activar GradeFlow";
  button.setAttribute("aria-pressed", "false");
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  status.textContent = "Vista original · mejora visual experimental";
  bar.append(button, status);
  // Aules initially hides the table while its own grader initializes.
  // Put the toolbar outside the native scroll container, and never unhide the table ourselves.
  const anchor = table.closest(".gradeparent") || table;
  anchor.parentNode.insertBefore(bar, anchor);

  let active = false;
  const decorated = new Set();
  function clear() {
    table.classList.remove("gf-active");
    for (const cell of decorated) {
      cell.classList.remove("gf-pass", "gf-fail");
    }
    decorated.clear();
  }
  function decorate() {
    clear();
    table.classList.add("gf-active");
    for (const cell of table.querySelectorAll("td.gradepass, td.gradefail")) {
      const state = core.gradeState(cell);
      if (state) {
        cell.classList.add("gf-" + state);
        decorated.add(cell);
      }
    }
  }
  // Moodle's original forms and event handlers remain intact.
  button.addEventListener("click", () => {
    active = !active;
    if (active) decorate(); else clear();
    button.setAttribute("aria-pressed", String(active));
    button.textContent = active ? "Volver a Moodle" : "Activar GradeFlow";
    status.textContent = active
      ? "GradeFlow · solo presentación; controles originales de Moodle"
      : "Vista original · mejora visual experimental";
  });
  // Refresh marks when Moodle updates cells, but do not observe our own classes.
  const observer = new MutationObserver(() => { if (active) decorate(); });
  observer.observe(table, { childList: true, subtree: true });
  window.addEventListener("pagehide", () => observer.disconnect(), { once: true });
})();
