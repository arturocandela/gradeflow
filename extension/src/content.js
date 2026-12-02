(() => {
  "use strict";
  const core = globalThis.GradeFlowCore;
  if (!core || !core.isGraderPath(location.pathname)) return;
  const tables = document.querySelectorAll("table#user-grades");
  if (tables.length !== 1) return;
  const table = tables[0];
  if (!core.isGraderTable(table) || document.getElementById("gradeflow-controls")) return;

  const create = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const makeButton = (text, cls = "btn btn-outline-secondary") => {
    const node = create("button", cls, text);
    node.type = "button";
    return node;
  };
  const bar = create("div");
  bar.id = "gradeflow-controls";
  const button = makeButton("Activar GradeFlow", "btn btn-outline-primary");
  button.setAttribute("aria-pressed", "false");
  const status = create("span", "gf-status", ""); status.hidden = true;
  const tools = create("div", "gf-tools");
  tools.hidden = true;
  const label = create("strong", "gf-brand", "GradeFlow"); label.title = "GradeFlow 0.3.0-beta.2";
  const density = makeButton("Vista cómoda");
  density.setAttribute("aria-pressed", "true");
  const count = create("span", "gf-count");
  count.setAttribute("role", "status");
  const search = create("input", "form-control gf-search");
  search.type = "search";
  search.placeholder = "Buscar alumnado";
  search.autocomplete = "off";
  search.setAttribute("aria-label", "Buscar por nombre del alumnado");
  const filter = create("select", "form-select gf-select");
  filter.setAttribute("aria-label", "Filtrar por indicadores visibles de Moodle");
  for (const [value, text] of [
    ["all", "Todas las filas"],
    ["fail", "Con algún indicador de suspenso"],
    ["pass", "Con aprobado y sin suspensos marcados"],
    ["unknown", "Sin indicadores de aprobado/suspenso"]
  ]) {
    const option = create("option", "", text);
    option.value = value;
    filter.append(option);
  }
  const reset = makeButton("Limpiar filtros");
  const category = create("select", "form-select gf-select");
  category.setAttribute("aria-label", "Ir a una categoría");
  const jump = makeButton("Ir a categoría");
  const nav = create("div", "gf-nav");
  const focus = makeButton("Enfocar");
  focus.setAttribute("aria-pressed", "false");
  nav.append(category, jump, focus);
  const filters = create("details", "gf-advanced");
  const summary = create("summary", "", "Filtros");
  const panel = create("div", "gf-filters");
  panel.append(search, filter, reset);
  filters.append(summary, panel);
  const groupSlot = create("div", "gf-group");
  groupSlot.hidden = true;
  const email = makeButton("Ocultar correo");
  email.setAttribute("aria-pressed", "false");
  const expand = makeButton("Ampliar");
  expand.setAttribute("aria-pressed", "false");
  const appearance = create("details", "gf-advanced gf-appearance");
  const appearanceSummary = create("summary", "", "Vista");
  const appearancePanel = create("div", "gf-filters");
  const titleMode = create("select", "form-select gf-select");
  titleMode.setAttribute("aria-label", "Longitud de los encabezados");
  for (const [value, text] of [["short","Encabezados compactos"],["code","Solo códigos"],["full","Nombres originales"]]) {
    const option = create("option", "", text); option.value = value; titleMode.append(option);
  }
  const colorMode = create("select", "form-select gf-select");
  colorMode.setAttribute("aria-label", "Colores de los encabezados");
  for (const [value, text] of [["column","Colores en toda la columna"],["on","Solo cabeceras"],["off","Sin colores"]]) {
    const option = create("option", "", text); option.value = value; colorMode.append(option);
  }
  const totalMode = create("select", "form-select gf-select");
  totalMode.setAttribute("aria-label", "Presentación de totales");
  for (const [value,text] of [["compact","Totales compactos"],["redundant","Ocultar subtotales de una actividad"],["full","Totales originales"]]) {
    const option = create("option","",text); option.value=value; totalMode.append(option);
  }
  const subColors = create("select","form-select gf-select");
  subColors.setAttribute("aria-label","Color de subcategorías");
  for (const [value,text] of [["inherit","Subcategorías: mismo color suave"],["custom","Subcategorías: colores personalizados"]]) {
    const option=create("option","",text); option.value=value; subColors.append(option);
  }
  const colorPanel=create("div","gf-subcolors");
  const colorInputs=new Map();
  for (const [key,labelText,hex] of [["PO","Pruebas objetivas","#4385c5"],["AA","Actividades de aula","#29986c"],["AP","Actividades prácticas","#a16cc9"],["PI","Proyectos","#c58e43"],["AF","Actividades formativas","#419eaa"],["AR","Refuerzo","#b96d91"]]) {
    const wrapper=create("label","gf-color-option");
    const input=create("input"); input.type="color"; input.value=hex;
    wrapper.append(create("span","",labelText),input); colorPanel.append(wrapper); colorInputs.set(key,input);
    input.addEventListener("change",()=>{if(active) decorate();});
  }
  function paletteValues(){return Object.fromEntries(Array.from(colorInputs,([key,input])=>[key,input.value]));}
  function updateColorPanel(){colorPanel.hidden=subColors.value!=="custom";}
  subColors.addEventListener("change",()=>{updateColorPanel(); if(active) decorate();});
  updateColorPanel();
  const save = makeButton("Guardar vista");
  const savedStatus = create("span","gf-save-status");
  savedStatus.setAttribute("role","status");
  appearancePanel.append(titleMode, colorMode, totalMode, subColors, colorPanel, save, savedStatus);
  const prefsKey = "gradeflow.visual.v1";
  async function loadPrefs() {
    try {
      const result=await chrome.storage.local.get(prefsKey);
      const p=core.visualPrefs(result[prefsKey]);
      titleMode.value=p.title; colorMode.value=p.color; totalMode.value=p.total;
      subColors.value=p.subMode; for(const [key,input] of colorInputs) input.value=p.subColors[key]; updateColorPanel();
      if(active) decorate();
    } catch {}
  }
  save.addEventListener("click", async () => {
    try {
      await chrome.storage.local.set({[prefsKey]:core.visualPrefs({title:titleMode.value,color:colorMode.value,total:totalMode.value,subMode:subColors.value,subColors:paletteValues()})});
      savedStatus.textContent="Vista guardada";
    } catch { savedStatus.textContent="No se ha podido guardar"; }
  });
  appearance.append(appearanceSummary, appearancePanel);
  tools.append(label, groupSlot, nav, count, density, email, expand, appearance, filters);
  bar.append(button, status, tools);
  const anchor = table.closest(".gradeparent") || table;
  const tertiary = document.querySelector("#region-main .tertiary-navigation > .d-flex");
  const inlineHost = tertiary && !tertiary.closest("form") ? tertiary : null;
  (inlineHost || anchor.parentNode).insertBefore(bar, inlineHost ? null : anchor);
  if (inlineHost) bar.classList.add("gf-inline");

  // Move only a recognized native group form, never clone or synthesize group IDs.
  // Leave unsupported selectors in their original location.
  let groupForm = null, groupMarker = null;
  function mountGroup() {
    const candidates = Array.from(document.querySelectorAll("form")).filter(form => {
      const select = form.querySelector('select[name="group"]');
      if (!select || form.contains(table) || form.contains(bar) || form.closest("[hidden], .d-none")) return false;
      const action = new URL(form.getAttribute("action") || location.href, location.href);
      return action.origin === location.origin && core.isGraderPath(action.pathname) &&
        form.querySelectorAll("select").length === 1 &&
        !form.querySelector('input:not([type="hidden"]):not([type="submit"]), textarea');
    });
    if (candidates.length !== 1 || groupSlot.closest("form")) return;
    groupForm = candidates[0];
    groupMarker = document.createComment("GradeFlow native group form");
    groupForm.before(groupMarker);
    groupSlot.append(groupForm);
    groupSlot.hidden = false;
  }
  function restoreGroup() {
    if (groupForm && groupMarker && groupMarker.isConnected) groupMarker.replaceWith(groupForm);
    groupForm = null; groupMarker = null; groupSlot.hidden = true;
  }
  let active = false;
  let compact = true;
  let categories = [];
  let hideEmail = true, focusCell = null, expanded = false;
  const changed = new Map();
  function nativeGrid() {
    return table.tBodies.length===1 && !table.tHead && !table.tFoot && !table.querySelector("colgroup")
      ? core.grid(Array.from(table.tBodies[0].rows)) : null;
  }
  function visibleCell(cell) {
    return !cell.closest("[hidden], .d-none") && getComputedStyle(cell).display!=="none" &&
      getComputedStyle(cell).visibility!=="hidden" && !cell.matches(".hidden,.dimmed_text") &&
      !cell.querySelector(".hidden,.dimmed_text");
  }
  function headerLabel(cell) {
    return (cell.querySelector(".gradeitemheader,.categoryname")?.textContent || cell.textContent).replace(/^x̄\s*/,"").trim();
  }
  function redundantColumns(grid) {
    const result = new Set();
    if (!grid || totalMode.value !== "redundant") return result;
    const heads = grid.entries.filter(e => e.cell.parentElement.classList.contains("heading") && e.end-e.start === 1);
    const groups = grid.entries.filter(e => e.cell.matches("th.category"));
    // In editing mode preserve every native grade control.
    if (table.querySelector("tr.userrow input,tr.userrow select,tr.userrow textarea")) return result;
    const describe = e => ({start:e.start,end:e.end,label:core.parseLabel(headerLabel(e.cell))});
    for (const column of core.singleActivityTotals(heads.map(describe),groups.map(describe))) result.add(column);
    return result;
  }
  function restoreColumns() {
    for (const [cell, original] of changed) {
      cell.classList.remove("gf-column-hidden");
      if (original === null) cell.removeAttribute("colspan");
      else cell.setAttribute("colspan", original);
    }
    changed.clear();
  }
  function applyColumns() {
    restoreColumns();
    // Reject split/irregular layouts instead of guessing column alignment.
    const grid = nativeGrid();
    const heading = grid && grid.entries.filter(e => e.cell.parentElement.classList.contains("heading"));
    const mail = heading && heading.filter(e => e.cell.classList.contains("useremail"));
    const identity = heading && heading.filter(e => e.cell.classList.contains("userfield") ||
      e.cell.classList.contains("c0") || e.cell.classList.contains("user"));
    const target = grid && grid.entries.find(e => e.cell === focusCell);
    email.disabled = !grid || !mail.length;
    focus.disabled = !grid || !category.value || !identity.length;
    // Keep the preference even if the native table is temporarily unavailable.
    if (!target || !identity.length) focusCell = null;
    email.textContent = hideEmail && !email.disabled ? "Mostrar correo" : "Ocultar correo";
    email.setAttribute("aria-pressed", String(hideEmail));
    focus.textContent = focusCell ? "Ver todo" : "Enfocar";
    focus.setAttribute("aria-pressed", String(!!focusCell));
    syncEmailButtons(grid, mail);
    if (!grid || table.querySelector("tr.userrow input,tr.userrow select,tr.userrow textarea")) return;
    const redundant = redundantColumns(grid);
    if (!hideEmail && !focusCell && !redundant.size) return;
    const keep = Array.from({length:grid.width}, (_, i) =>
      (!focusCell || (i >= target.start && i < target.end) ||
        identity.some(e => i >= e.start && i < e.end)) &&
      (!hideEmail || !mail.some(e => i >= e.start && i < e.end)) && !redundant.has(i));
    for (const {cell,start,end} of grid.entries) {
      const n = keep.slice(start,end).filter(Boolean).length;
      if (n === end-start) continue;
      changed.set(cell, cell.getAttribute("colspan"));
      if (!n) cell.classList.add("gf-column-hidden");
      else cell.colSpan = n;
    }
  }
  // Keep only DOM references, never a separate address cache. Copy on explicit click.
  const emailButtons = new Map();
  function removeEmailButtons() {
    for (const button of emailButtons.values()) button.remove();
    emailButtons.clear();
  }
  function readEmail(cell) {
    if (!cell || !cell.isConnected || cell.hidden || cell.matches(".hidden,.dimmed_text,.d-none") ||
        cell.querySelector(".hidden,.dimmed_text,[hidden],.d-none")) return null;
    return core.emailAddress(cell.textContent);
  }
  function syncEmailButtons(grid, mail) {
    const wanted=new Map();
    if (active && grid && mail.length===1 && mail[0].end-mail[0].start===1 && visibleCell(mail[0].cell)) {
      for (const row of table.querySelectorAll("tbody tr.userrow")) {
        const name=row.querySelector("th.user,td.user");
        const entry=grid.entries.find(e=>e.cell.parentElement===row && e.start===mail[0].start && e.end-e.start===1);
        if(name && entry && visibleCell(entry.cell) && readEmail(entry.cell)) wanted.set(name,entry.cell);
      }
    }
    for (const [name,btn] of emailButtons) {
      if (!wanted.has(name)) {btn.remove();emailButtons.delete(name);}
    }
    for (const [name,cell] of wanted) {
      let btn=emailButtons.get(name);
      if(!btn) {
        btn=makeButton("✉","gf-copy-email");
        btn.setAttribute("aria-label","Copiar correo electrónico");
        btn.title="Copiar correo electrónico";
        name.append(btn);
        emailButtons.set(name,btn);
      }
      btn.onclick=async event=>{
        event.preventDefault();event.stopPropagation();
        const address=active && readEmail(cell);
        if(!address) return;
        try {
          await navigator.clipboard.writeText(address);
          status.hidden=false;status.textContent="Correo copiado";
        } catch {
          status.hidden=false;status.textContent="No se ha podido copiar; muestra la columna de correo.";
        }
      };
    }
  }
  function setExpanded(value) {
    expanded = value;
    anchor.classList.toggle("gf-expanded", value);
    bar.classList.toggle("gf-expanded-bar", value);
    expand.textContent = value ? "Reducir" : "Ampliar";
    expand.setAttribute("aria-pressed", String(value));
  }
  const decorated = new Set();
  const filtered = new Set();
  const rows = () => Array.from(table.querySelectorAll("tbody tr.userrow"));
  const nativeVisible = row => !row.hidden && !row.classList.contains("d-none") && row.style.display !== "none";
  // Keep the original menu triggers in their original DOM context.
  const integratedMenus = new Map();
  const upperTotals = new Map();
  function restoreMenus() {
    for (const [cell, item] of integratedMenus) {
      item.target.removeEventListener("click",item.open);
      item.target.removeEventListener("keydown",item.key);
      item.trigger.classList.remove("gf-native-menu-hidden");
      item.target.classList.remove("gf-menu-target","gf-major-menu-integrated");
      for(const [name,value] of item.attrs) {
        if(value===null) item.target.removeAttribute(name); else item.target.setAttribute(name,value);
      }
    }
    integratedMenus.clear();
  }
  function integrateMenus() {
    // Don't interfere with native quick grading or editable controls.
    if(table.querySelector("tr.userrow input,tr.userrow select,tr.userrow textarea")) return;
    for(const cell of table.querySelectorAll("th.category, tr.heading th, tr.userrow td.grade, tr.userrow td.gradecell")) {
      if(cell.matches(".user,.userfield,.topleft,.c0")) continue;
      if(cell.matches(".gf-total-header") && !cell.matches(".gf-total-compact")) continue;
      const isGrade=cell.parentElement.classList.contains("userrow");
      const triggers=Array.from(cell.querySelectorAll('button.cellmenubtn, [data-bs-toggle="dropdown"], [data-toggle="dropdown"], a[data-action="toggle"], button[data-action="toggle"], [role="button"][aria-haspopup="true"], [aria-haspopup="menu"][data-action]')).filter(t=>!t.closest(".dropdown-menu") && t.closest("td,th")===cell);
      if(triggers.length!==1) continue;
      const trigger=triggers[0];
      const upper=upperTotals.get(cell);
      if(upper && cell.matches(".gf-total-compact")) {
        const marker=cell.querySelector(":scope > .gf-total-symbol");
        if(marker) upper.append(marker);
      }
      const target=cell.matches(".gf-total-compact") ? (upper?.querySelector(".gf-total-symbol") || cell.querySelector(".gf-total-symbol")) : isGrade ? cell.querySelector(".gradevalue") : cell.querySelector(".gradeitemheader,.categoryname,.gradeitemname") || (cell.matches("th.category") ? cell : null);
      if(!target || target===trigger || target.contains(trigger) && target!==cell || trigger.contains(target) || !target.textContent.trim()) continue;
      // Preserve actual activity links: click the header background for its menu.
      const majorCategory=cell.matches("th.category.gf-major-header:not(.gf-total-header)");
      const surface=majorCategory || target.closest("a[href]") ? cell : target;
      const attrs=new Map(["tabindex","role","aria-haspopup","title","aria-hidden","aria-label"].map(name=>[name,surface.getAttribute(name)]));
      const open=event=>{
        if(!active || !trigger.isConnected || trigger.disabled) return;
        if(event.target!==surface && event.target.closest("a,button,input,select,textarea,[role=menuitem],.dropdown-menu")) return;
        event.preventDefault(); event.stopPropagation();
        trigger.click();
      };
      const key=event=>{if(event.target===surface && (event.key==="Enter" || event.key===" ")) open(event);};
      surface.classList.add("gf-menu-target");
      if(!surface.matches("button,a[href]")) {surface.setAttribute("tabindex","0"); if(!surface.matches("th,td")) surface.setAttribute("role","button");}
      surface.setAttribute("aria-haspopup","menu");
      if(surface.matches(".gf-total-symbol")) {surface.removeAttribute("aria-hidden"); surface.setAttribute("aria-label","Acciones del total de Moodle");}
      if(!surface.hasAttribute("title")) surface.title="Abrir acciones de Moodle";
      surface.addEventListener("click",open);
      surface.addEventListener("keydown",key);
      trigger.classList.add("gf-native-menu-hidden");
      if(majorCategory) cell.classList.add("gf-major-menu-integrated");
      integratedMenus.set(cell,{target:surface,trigger,attrs,open,key});
    }
  }
  const styledHeaders = new Set();
  function restoreHeaders() {
    restoreMenus();
    for (const cell of styledHeaders) {
      cell.classList.remove("gf-title-short","gf-title-code","gf-header-color","gf-ra-header","gf-total-header","gf-major-total","gf-sub-header","gf-gap-tint","gf-major-header","gf-any-title","gf-block-end","gf-total-band","gf-total-upper","gf-header-end","gf-hierarchy-depth");
      for (let i=0;i<8;i++) cell.classList.remove("gf-palette-"+i);
      cell.removeAttribute("data-gf-label");
      cell.style.removeProperty("--gf-custom-accent");
      cell.style.removeProperty("--gf-depth-tint");
      cell.classList.remove("gf-column-color","gf-total-compact");
      for (const marker of cell.querySelectorAll(":scope > .gf-total-symbol")) marker.remove();
    }
    styledHeaders.clear();
    upperTotals.clear();
  }
  function applyHeaders() {
    restoreHeaders();
    // Do not alter native links, menus, or original text nodes.
    for (const cell of table.querySelectorAll("tr.heading th")) {
      if(titleMode.value!=="full" && !cell.matches(".user,.userfield,.c0")) {styledHeaders.add(cell); cell.classList.add("gf-any-title");}
    }
    for (const cell of table.querySelectorAll("th.category, tr.heading th.item, tr.heading th.grade_type_value")) {
      const parsed = core.parseLabel(headerLabel(cell));
      if (!parsed) continue;
      styledHeaders.add(cell);
      if (colorMode.value !== "off") {
        cell.classList.add("gf-header-color","gf-palette-"+((parsed.number-1+8)%8));
        if (parsed.kind==="RA") cell.classList.add("gf-ra-header");
        if (parsed.instrument) cell.classList.add("gf-sub-header");
        else cell.classList.add("gf-major-header");
        if (parsed.instrument && subColors.value==="custom") {
          const input=colorInputs.get(parsed.instrument.replace(/-Q$/,""));
          if(input) cell.style.setProperty("--gf-custom-accent",input.value);
        }
      }
      if (parsed.total) cell.classList.add("gf-total-header");
      if (parsed.total && cell.closest("tr.heading") && totalMode.value !== "full") {
        const title=cell.querySelector("a.gradeitemheader,.gradeitemheader,.gradeitemname,.categoryname");
        if(title && !title.querySelector("button,input,select")) {
          cell.classList.add("gf-total-compact");
          const marker=create("span","gf-total-symbol","x̄");
          marker.title=parsed.full+" (total de Moodle; no necesariamente media aritmética)";
          marker.setAttribute("aria-hidden","true");
          cell.prepend(marker);
        }
      }
      if (titleMode.value !== "full") {
        cell.classList.add(titleMode.value==="code"?"gf-title-code":"gf-title-short");
        cell.setAttribute("data-gf-label",(parsed.total?"Total ":"")+parsed.code);
      }
    }
    {
      restoreColumns();
      const grid=nativeGrid();
      if(grid) {
        const headers=grid.entries.filter(e=>e.cell.parentElement.classList.contains("heading") && e.end-e.start===1);
        const map=new Map();
        for(const e of headers) {const p=core.parseLabel(headerLabel(e.cell)); if(p) map.set(e.start,p);}
        // Extend the separator to each header ending at the major total column.
        // Never paint a cell spanning into the next major category.
        if(colorMode.value!=="off") {
          const boundary=new Map(headers.filter(h=>{const p=map.get(h.start);return p?.total && !p.instrument;}).map(h=>[h.end,map.get(h.start)]));
          const firstHeaderRow=grid.entries.filter(e=>e.cell.matches("th.category") && e.cell.classList.contains("gf-major-header") && !e.cell.classList.contains("gf-total-header"));
          for(const e of grid.entries) {
            const p=boundary.get(e.end);
            if(!p || e.cell.closest("tr.userrow") || !firstHeaderRow.some(h=>h.row<=e.row && h.start<=e.start && h.end===e.end && core.parseLabel(headerLabel(h.cell))?.group===p.group)) continue;
            styledHeaders.add(e.cell);
            e.cell.classList.add("gf-header-end","gf-palette-"+((p.number-1+8)%8));
          }
        }
        // Map each major total to the empty cell immediately above it, without
        // moving the native trigger or changing the table geometry.
        for(const h of headers) {
          const p=map.get(h.start);
          if(!p?.total || p.instrument || !h.cell.classList.contains("gf-total-compact")) continue;
          styledHeaders.add(h.cell);
          h.cell.classList.add("gf-total-band");
          const upper=grid.entries.filter(e=>e.end-e.start===1 && e.start===h.start &&
            e.row<h.row && !e.cell.textContent.trim() && !e.cell.querySelector("a,button,input,select,img") &&
            !e.cell.matches(".topleft,.user,.userfield"));
          const gap=upper.sort((a,b)=>b.row-a.row)[0];
          if(gap && gap.row===h.row-1) {
            styledHeaders.add(gap.cell); gap.cell.classList.add("gf-total-upper");
            h.cell.classList.add("gf-total-upper");
            upperTotals.set(h.cell,gap.cell);
            if(colorMode.value!=="off") gap.cell.classList.add("gf-gap-tint","gf-palette-"+((p.number-1+8)%8));
          }
        }
        // Fill empty header cells only when all their logical columns belong to one major unit.
        // This avoids painting the student-identity spacer or crossing SA boundaries.
        if(colorMode.value!=="off") {
          for(const e of grid.entries) {
            if(!e.cell.matches("th,td") || e.cell.closest("tr.userrow,tr.heading") ||
               e.cell.textContent.trim() || e.cell.querySelector("a,button,input,select,img") ||
               e.cell.matches(".topleft,.user,.userfield")) continue;
            const labels=Array.from({length:e.end-e.start},(_,i)=>map.get(e.start+i));
            if(!labels.length || labels.some(p=>!p || p.group!==labels[0].group)) continue;
            styledHeaders.add(e.cell);
            e.cell.classList.add("gf-gap-tint","gf-palette-"+((labels[0].number-1+8)%8));
          }
        }
        for(const e of grid.entries) {
          if(e.end-e.start!==1 || !e.cell.matches("tr.userrow td.grade,tr.userrow td.gradecell")) continue;
          const p=map.get(e.start);
          if(!p) continue;
          styledHeaders.add(e.cell);
          if (p.total && !p.instrument) e.cell.classList.add("gf-major-total","gf-block-end");
          if(p.instrument && subColors.value==="custom" && colorMode.value==="column") {
            const input=colorInputs.get(p.instrument.replace(/-Q$/,"")); if(input) e.cell.style.setProperty("--gf-custom-accent",input.value);
          }
          if (colorMode.value==="column") e.cell.classList.add("gf-column-color","gf-palette-"+((p.number-1+8)%8));
        }
      }
      // Inherit color from actual header containment, not descendant codes.
      if(grid && colorMode.value!=="off") {
        const catEntries=grid.entries.filter(e=>e.cell.matches("th.category")).map(e=>({...e,label:core.parseLabel(headerLabel(e.cell))}));
        const leafEntries=grid.entries.filter(e=>e.cell.parentElement.classList.contains("heading") && e.end-e.start===1 &&
          !e.cell.matches(".user,.userfield,.c0,.topleft")).map(e=>({...e,label:core.parseLabel(headerLabel(e.cell)),total:/^Total\b/i.test(headerLabel(e.cell))}));
        const model=core.hierarchy(catEntries,leafEntries);
        const leafOwners=new Map();
        const recolor=(cell,owner)=>{
          styledHeaders.add(cell);
          for(let i=0;i<8;i++) cell.classList.remove("gf-palette-"+i);
          cell.classList.add("gf-palette-"+((owner.label.number-1+8)%8));
        };
        for(const item of model) {
          const {entry,root,depth,majorTotal}=item;
          if(!root) continue;
          const cell=entry.cell;
          recolor(cell,root);
          if(catEntries.includes(entry)) {
            cell.classList.add("gf-header-color");
            if(entry!==root) {
              cell.classList.remove("gf-major-header");
              cell.classList.add("gf-sub-header","gf-hierarchy-depth");
              cell.style.setProperty("--gf-depth-tint",Math.max(5,14-depth*3)+"%");
            }
          } else {
            leafOwners.set(entry.start,item);
            cell.classList.add("gf-header-color");
            if(!majorTotal) {
              cell.classList.remove("gf-major-header");
              cell.classList.add("gf-sub-header");
            }
          }
        }
        for(const e of grid.entries) {
          if(e.end-e.start!==1 || !e.cell.matches("tr.userrow td.grade,tr.userrow td.gradecell")) continue;
          const item=leafOwners.get(e.start);
          if(!item || colorMode.value!=="column") continue;
          recolor(e.cell,item.root);
          e.cell.classList.add("gf-column-color");
          e.cell.classList.toggle("gf-major-total",item.majorTotal);
          e.cell.classList.toggle("gf-block-end",item.majorTotal);
        }
      }
      applyColumns();
    }
  }
  titleMode.addEventListener("change", decorate);
  colorMode.addEventListener("change", decorate);
  totalMode.addEventListener("change", decorate);
  // Single-row focus, local to the current DOM. No identifiers or grades stored.
  const rowFocusButtons = new Map();
  let selectedRow = null;
  function selectRow(row) {
    selectedRow = row;
    for (const [candidate, control] of rowFocusButtons) {
      const selected = candidate === selectedRow;
      candidate.classList.toggle("gf-row-selected", selected);
      control.button.setAttribute("aria-pressed", String(selected));
      control.button.title = selected ? "Quitar resaltado de fila" : "Resaltar fila";
    }
  }
  function syncRowFocus() {
    const wanted = new Map();
    for (const row of rows()) {
      const cell = row.querySelector("th.user,td.user");
      if (cell) wanted.set(row, cell);
    }
    for (const [row, control] of rowFocusButtons) {
      if (wanted.get(row) !== control.cell || !control.button.isConnected) {
        control.button.remove();
        row.classList.remove("gf-row-selected");
        rowFocusButtons.delete(row);
        if (selectedRow === row) selectedRow = null;
      }
    }
    for (const [row, cell] of wanted) {
      if (rowFocusButtons.has(row)) continue;
      const button = makeButton("", "gf-row-focus");
      button.setAttribute("aria-label", "Resaltar fila del alumno");
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        if (active) selectRow(selectedRow === row ? null : row);
      });
      cell.prepend(button);
      rowFocusButtons.set(row, {cell, button});
    }
    selectRow(selectedRow);
  }
  function restoreRowFocus() {
    selectRow(null);
    for (const control of rowFocusButtons.values()) control.button.remove();
    rowFocusButtons.clear();
  }
  const nameTextNodes = new Map();
  function restoreNames() {
    for(const [node,original] of nameTextNodes) {
      if(node.nodeValue===original.formatted) node.nodeValue=original.value;
    }
    nameTextNodes.clear();
  }
  function formatNames() {
    for(const row of rows()) {
      const cell=row.querySelector("th.user,td.user");
      if(!cell) continue;
      const link=cell.querySelector('a[href*="/user/view.php"],a[href*="/user/profile.php"]');
      const root=link || cell;
      const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
      while(walker.nextNode()) {
        const node=walker.currentNode;
        if(!node.parentElement || node.parentElement.closest('button,.dropdown-menu,.accesshide,.sr-only,.visually-hidden,.gf-copy-email,script,style,[aria-hidden="true"]')) continue;
        if(!link && node.parentElement!==cell) continue;
        if(!/\p{L}/u.test(node.nodeValue)) continue;
        const previous=nameTextNodes.get(node);
        if(previous && node.nodeValue===previous.formatted) continue;
        const value=node.nodeValue, formatted=core.titleName(value);
        if(value!==formatted) {nameTextNodes.set(node,{value,formatted});node.nodeValue=formatted;}
      }
    }
  }
  function clear() {
    restoreHeaders();
    restoreColumns();
    table.classList.remove("gf-active", "gf-compact", "gf-clean-grades");
    for (const cell of decorated) cell.classList.remove("gf-pass", "gf-fail");
    for (const row of filtered) row.classList.remove("gf-filtered");
    decorated.clear();
    filtered.clear();
  }
  function applyFilters() {
    for (const row of filtered) row.classList.remove("gf-filtered");
    filtered.clear();
    if (!active) return;
    let visible = 0, total = 0;
    for (const row of rows()) {
      if (!nativeVisible(row)) continue;
      total++;
      const name = row.querySelector("th.user, td.user, th[scope='row']");
      const states = Array.from(row.querySelectorAll("td.gradepass, td.gradefail"), cell => core.gradeState(cell));
      // Unknown name layout: fail open rather than hide a potentially relevant student.
      const match = (!name || core.matchesName(name.textContent, search.value)) && core.matchesStatus(states, filter.value);
      if (match) visible++;
      else { row.classList.add("gf-filtered"); filtered.add(row); }
    }
    count.textContent = visible === total ? total + " alumnos" : visible + "/" + total + " alumnos"; count.title = "Filas de alumnado en esta página";
  }
  // Keep the native select and its options stable during unrelated DOM updates.
  let categoryLabels = [];
  function updateCategories() {
    const next = Array.from(table.querySelectorAll("th.category")).filter(cell =>
      cell.textContent.trim() && !cell.hidden && !cell.classList.contains("d-none") && !cell.closest("[hidden], .d-none"));
    const labels = next.map(cell => cell.textContent.trim().replace(/\s+/g, " ").slice(0, 160));
    if (core.sameOptions(categoryLabels, labels) &&
        next.length === categories.length && next.every((cell, i) => cell === categories[i]) &&
        category.options.length === next.length + 1) return;
    // Do not change options while the browser's native picker has focus.
    if (document.activeElement === category) return;
    const previousCell = categories[Number(category.value)-1];
    categories = next;
    categoryLabels = labels;
    const placeholder = create("option", "", "Seleccionar categoría");
    placeholder.value = "";
    const options = labels.map((label, index) => {
      const option = create("option", "", label);
      option.value = String(index + 1);
      return option;
    });
    category.replaceChildren(placeholder, ...options);
    const index = next.indexOf(previousCell);
    category.value = index < 0 ? "" : String(index + 1);
    nav.hidden = !next.length;
    jump.disabled = !category.value;
  }
  bar.addEventListener("focusout", () => { if (active) scheduleRefresh(); });
  function decorate() {
    clear();
    table.classList.add("gf-active");
    table.classList.toggle("gf-compact", compact);
    if (!table.querySelector("tr.userrow input,tr.userrow select,tr.userrow textarea")) table.classList.add("gf-clean-grades");
    for (const cell of table.querySelectorAll("td.gradepass, td.gradefail")) {
      const state = core.gradeState(cell);
      if (state) { cell.classList.add("gf-" + state); decorated.add(cell); }
    }
    applyFilters();
    updateCategories();
    applyColumns();
    applyHeaders();
    integrateMenus();
    formatNames();
    syncRowFocus();
  }
  density.addEventListener("click", () => {
    compact = !compact;
    table.classList.toggle("gf-compact", compact);
    density.textContent = compact ? "Vista cómoda" : "Vista compacta";
    density.setAttribute("aria-pressed", String(compact));
  });
  search.addEventListener("input", applyFilters);
  filter.addEventListener("change", applyFilters);
  reset.addEventListener("click", () => {
    search.value = ""; filter.value = "all"; applyFilters(); search.focus();
  });
  category.addEventListener("change", () => {
    jump.disabled = !category.value;
    if (focusCell) { focusCell = categories[Number(category.value)-1] || null; }
    applyColumns();
  });
  email.addEventListener("click", () => { hideEmail = !hideEmail; applyColumns(); });
  focus.addEventListener("click", () => {
    focusCell = focusCell ? null : categories[Number(category.value)-1] || null;
    applyColumns();
  });
  expand.addEventListener("click", () => setExpanded(!expanded));
  document.addEventListener("keydown", event => {
    if (expanded && event.key === "Escape") setExpanded(false);
  });
  jump.addEventListener("click", () => {
    const cell = categories[Number(category.value) - 1];
    if (active && cell && cell.isConnected) cell.scrollIntoView({block:"nearest", inline:"center", behavior:"auto"});
  });
  button.addEventListener("click", () => {
    active = !active;
    tools.hidden = !active;
    if (active) { mountGroup(); decorate(); }
    else {
      restoreGroup(); filters.open = false; appearance.open = false;
      restoreNames();
      restoreRowFocus();
      removeEmailButtons(); status.hidden=true; status.textContent="";
      setExpanded(false); hideEmail = true; focusCell = null;
      clear(); search.value = ""; filter.value = "all";
      categories = []; categoryLabels = []; category.replaceChildren(); count.textContent = "";
    }
    button.setAttribute("aria-pressed", String(active));
    button.textContent = active ? "Volver a Moodle" : "Activar GradeFlow";
    bar.classList.toggle("gf-enabled", active);
  });
  // Moodle and Dark Reader may make frequent DOM changes. Coalesce them and
  // never rebuild the picker while it is being used.
  let refreshPending = false;
  function scheduleRefresh() {
    if (!active || refreshPending) return;
    refreshPending = true;
    requestAnimationFrame(() => {
      refreshPending = false;
      if (active && !bar.contains(document.activeElement) && !document.activeElement?.classList.contains("gf-copy-email") && !document.activeElement?.closest(".dropdown-menu,.gf-menu-target") && !table.querySelector(".dropdown-menu.show")) decorate();
    });
  }
  const observer = new MutationObserver(records => {
    if(records.some(r=>(r.type==="characterData" && nameTextNodes.get(r.target)?.formatted!==r.target.nodeValue) || [...r.addedNodes,...r.removedNodes].some(n=>!(n.nodeType===1 && (n.classList.contains("gf-total-symbol") || n.classList.contains("gf-copy-email") || n.classList.contains("gf-row-focus")))))) scheduleRefresh();
  });
  observer.observe(table, {childList:true, subtree:true, characterData:true});
  const classes = new MutationObserver(records => {
    if (!active) return;
    const native = value => String(value || "").split(/\s+/).filter(c => c && !c.startsWith("gf-")).sort().join(" ");
    if (records.some(r => native(r.oldValue) !== native(r.target.getAttribute("class")))) scheduleRefresh();
  });
  classes.observe(table, {attributes:true, attributeFilter:["class"], attributeOldValue:true, subtree:true});
  loadPrefs();
  window.addEventListener("pagehide", event => {
    if (!event.persisted) { observer.disconnect(); classes.disconnect(); }
  });
})();
