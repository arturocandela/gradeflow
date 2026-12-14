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
  const label = create("strong", "gf-brand", "GradeFlow"); label.title = "GradeFlow 0.5.35";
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
      const result=await courseConfigGet(prefsKey);
      const p=core.visualPrefs(result[prefsKey]);
      titleMode.value=p.title; colorMode.value=p.color; totalMode.value=p.total;
      subColors.value=p.subMode; for(const [key,input] of colorInputs) input.value=p.subColors[key]; updateColorPanel();
      if(active) decorate();
    } catch { savedStatus.textContent="No se ha podido leer la configuración de Moodle. Recarga para reintentar."; }
  }
  save.addEventListener("click", async () => {
    try {
      await courseConfigSet({[prefsKey]:core.visualPrefs({title:titleMode.value,color:colorMode.value,total:totalMode.value,subMode:subColors.value,subColors:paletteValues()})});
      savedStatus.textContent="Vista guardada";
    } catch { savedStatus.textContent="No se ha podido guardar. Configura primero el modelo RA si el curso es nuevo."; }
  });
  // Course configuration persists exclusively in Moodle.
  const curriculum=globalThis.GradeFlowCurriculum;
  const courseId=new URL(location.href).searchParams.get("id");
  const curriculumKey=curriculum && /^[1-9]\d{0,11}$/.test(courseId||"") ?
    "gradeflow.curriculum.v1:"+location.origin+location.pathname+":"+courseId : null;
  const curriculumButton=makeButton("Modelo RA");
  curriculumButton.disabled=!curriculumKey;
  const curriculumDialog=create("dialog","gf-curriculum-dialog");
  const curriculumTitle=create("h2","","Configuración de GradeFlow");
  const curriculumHelp=create("p","","Modelo curricular del curso. Cada relación asigna un peso absoluto de un instrumento a un RA. La suma debe ser 100%. Marca las relaciones fundamentales; se admite peso cero.");
  const curriculumInput=create("textarea","form-control");
  curriculumInput.rows=12;curriculumInput.maxLength=16000;
  curriculumInput.setAttribute("aria-label","Relaciones SA, RA, instrumento y peso");
  curriculumInput.placeholder="SA1;RA2;PO-Q.1.1.x;60;SI\nSA1;RA2;AA-Q.1.2.x;40;NO";
  const editorToolbar=create("div","gf-editor-toolbar");
  const addInstrument=makeButton("Añadir instrumento");
  const textMode=makeButton("Edición avanzada de texto");
  const editorTable=create("table","gf-editor-table");
  const editorHead=create("thead"), editorBody=create("tbody");
  const editorHeader=create("tr");
  for(const name of ["SA","RA","Instrumento","Peso (%)","Fundamental",""]) {
    const th=create("th","",name);th.scope="col";editorHeader.append(th);
  }
  editorHead.append(editorHeader);editorTable.append(editorHead,editorBody);
  const editorWrap=create("div","gf-editor-wrap");editorWrap.append(editorTable);
  const importButton=makeButton("Importar o comparar Excel");
  const importFile=create("input");importFile.type="file";importFile.accept=".xlsx";importFile.hidden=true;
  // Both entry points consult the same authoritative course configuration.
  async function readCurrentModel(){
    await configWriteQueue;
    const store=globalThis.GradeFlowConfigStore,client=store.client(location.href,courseId),found=await client.read();
    return found.exists?store.inspectConfig(found.raw,null,curriculum,core).decoded.curriculum:null;
  }
  function disclosure(title,open=false){
    const details=create("details","gf-import-proposal");details.open=open;details.append(create("summary","",title));return details;
  }
  function modelComparison(rows,saved){
    const report=globalThis.GradeFlowInitialization.compare(rows,saved);
    const section=disclosure("Comparación: Excel ↔ Modelo RA guardado en Moodle (GF-CONFIG)",report.changes.length>0&&report.configured);
    section.append(create("p","",!report.configured?"No existe un Modelo RA guardado en Moodle.":report.equal?"El Excel coincide con el modelo curricular guardado.":"El Excel difiere del modelo guardado: "+report.changes.length+" relaciones añadidas, eliminadas o modificadas. No se sobrescribirá automáticamente."));
    if(report.configured&&report.changes.length){
      const t=create("table","gf-editor-table"),head=create("tr");
      for(const label of ["Cambio","Excel importado","Modelo RA guardado (Moodle)"])head.append(create("th","",label));
      const th=create("thead");th.append(head);t.append(th);const body=create("tbody");
      const describe=r=>r?r.instrument+" · "+r.sa+" → "+r.ra+" · "+r.weight/100+"%":"—";
      for(const change of report.changes){const tr=create("tr");tr.append(create("td","",({added:"Solo en Excel",removed:"Solo en modelo guardado",changed:"Diferente"})[change.kind]),create("td","",describe(change.incoming)),create("td","",describe(change.current)));body.append(tr);}
      t.append(body);section.append(t);
    }
    return section;
  }
  const importReview=create("section","gf-import-review");importReview.hidden=true;
  let importToken=0, pendingImportBindings=null;
  importButton.addEventListener("click",()=>importFile.click());
  importFile.addEventListener("change",async()=>{
    const file=importFile.files?.[0];importFile.value="";if(!file)return;
    const token=++importToken;importReview.hidden=false;importReview.replaceChildren(create("p","","Leyendo estructura curricular local…"));
    try{
      const data=await globalThis.GradeFlowXlsx.read(await file.arrayBuffer(),curriculum.validate);
      if(token!==importToken||!curriculumDialog.open)return;
      const current=await readCurrentModel();if(token!==importToken||!curriculumDialog.open)return;
      const total=data.rows.reduce((sum,r)=>sum+r.weight,0)/100;
      importReview.replaceChildren(create("h3","","Resultado de la importación"),create("p","",data.rows.length+" relaciones · "+new Set(data.rows.map(r=>r.ra)).size+" RA · "+total+"% del módulo."));
      importReview.append(create("p","",current?"Hay un modelo guardado en Moodle. Compara los cambios antes de sustituir el borrador.":"No hemos encontrado un modelo RA guardado en Moodle; parece la primera importación de este curso."),create("p","","Estás revisando el Excel. Todavía no se ha guardado el modelo ni se ha cambiado Moodle. Puedes volver a seleccionar el Excel en cualquier momento."),modelComparison(data.rows,current));
      const excelSummary=disclosure("Ver resumen del Excel");
      const excelList=create("ul");
      for(const row of data.rows)excelList.append(create("li","",row.sa+" · "+row.instrument+" → "+row.ra+" · "+row.weight/100+"%"+(row.fundamental?" · Fundamental":"")));
      excelSummary.append(create("p","","Relaciones del archivo seleccionado durante esta revisión:"),excelList);importReview.append(excelSummary);
      for(const error of data.errors)importReview.append(create("p","gf-import-error",error));
      const fundamentals=data.rows.filter(r=>r.fundamental).length;
      if(fundamentals)importReview.append(create("p","",fundamentals+" relaciones fundamentales importadas; revísalas en el modelo."));
      for(const note of data.notes)importReview.append(create("p","",note));
      const proposals=create("div","gf-import-proposals");
      const progress=create("p","gf-import-progress");progress.setAttribute("role","status");
      const native=Array.from(table.querySelectorAll("th.category")).map(cell=>({cell,title:headerLabel(cell)}));
      const norm=t=>core.normalize(t).replace(/\(\s*\d+(?:[.,]\d+)?\s*%\s*\)/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
      let correct=0,info=0;
      function check(code,kind,current,expected,reason,action,optional=false){
        const line=disclosure(code+" — "+kind);
        for(const [label,value] of [["Categoría de Moodle (informe)",current],["Modelo curricular de Excel",expected],["Qué significa",reason],["Qué hacer",action]]){
          const p=create("p");p.append(create("b","",label+": "),document.createTextNode(value));line.append(p);
        }
        if(optional){info++;line.classList.add("gf-import-info");}
        proposals.append(line);
      }
      for(const cat of data.categories){
        const matches=native.filter(n=>core.parseLabel(n.title)?.code===cat.code);
        const weight=data.rows.filter(r=>r.sa===cat.code).reduce((sum,r)=>sum+r.weight,0);
        if(matches.length>1)check(cat.code,"Identificar categoría",matches.map(m=>m.title).join(" / "),cat.title,"Hay varias categorías con el mismo código.","Comprueba cuál corresponde en Configuración del libro de calificaciones. No borres ni muevas ninguna automáticamente.");
        else if(!matches.length&&!weight)check(cat.code,"Sin peso numérico","Sin coincidencia en este informe.",cat.title,"No aporta peso al modelo numérico importado.","No necesitas crearla para este cálculo. Revisa por separado los requisitos de formación en empresa.",true);
        else if(!matches.length)check(cat.code,"Categoría no encontrada","Sin coincidencia en este informe.",cat.title,"Puede existir con otro nombre, estar oculta o faltar.","Comprueba primero la configuración del libro. Si realmente falta y organizas por SA, crea una categoría con el nombre indicado. Si organizas por RA, puedes mantener tu estructura.");
        else if(norm(matches[0].title)!==norm(cat.title))check(cat.code,"Nombre diferente",matches[0].title,cat.title,"El código coincide. Un nombre más corto no implica un error en las notas.","Puedes mantener el nombre actual o renombrar manualmente para que coincida con Excel. No cambies pesos ni fórmulas por esta diferencia.");
        else correct++;
      }
      const grid=raLogicalGrid(),candidates=gradeItemCandidates();
      const headings=Array.from(table.querySelectorAll("th.category")).map(cell=>({cell,title:headerLabel(cell),parsed:core.parseLabel(headerLabel(cell))}));
      for(const code of [...new Set(data.rows.map(r=>r.instrument))]){
        const relations=data.rows.filter(r=>r.instrument===code),expected=[...new Set(relations.map(r=>r.sa))];
        const description=relations.map(r=>r.sa+" → "+r.ra+" ("+r.weight/100+"% del módulo)").join("; ");
        const matches=candidates.filter(c=>c.code===code),textual=headings.filter(h=>h.parsed?.code===code);
        if(matches.length!==1){
          check(code,matches.length||textual.length>1?"Identificar instrumento":textual.length?"Vínculo técnico pendiente":"Categoría de instrumento no encontrada",textual.map(h=>h.title).join(" / ")||"Sin coincidencia exacta en este informe.",description,textual.length?"La categoría existe, pero no se ha identificado su total nativo de forma inequívoca.":"Puede estar oculto, usar otro código o no existir.","Comprueba la categoría y su total en Configuración del libro de calificaciones. Si realmente falta, considera crear una categoría para este instrumento. No crees actividades ni muevas elementos sin revisar las fórmulas existentes.");
          continue;
        }
        const leaf=grid?.entries.find(e=>e.cell===matches[0].cell);
        const owners=leaf?grid.entries.filter(e=>e.cell.matches("th.category")&&e.row<leaf.row&&e.start<=leaf.start&&e.end>=leaf.end).map(e=>core.parseLabel(headerLabel(e.cell))?.code).filter(Boolean):[];
        const saOwners=owners.filter(o=>/^SA\d+$/.test(o));
        if(saOwners.length&&expected.some(sa=>!saOwners.includes(sa)))check(code,"Ubicación didáctica diferente",owners.join(" / "),description,"La categoría está en otra SA. La ubicación no determina el RA.","Comprueba si la ubicación es intencionada. Solo si es incorrecta, considera moverla manualmente; revisa antes los totales y fórmulas afectados.");
        else if(!leaf||!saOwners.length)check(code,"Ubicación no verificable",owners.join(" / ")||matches[0].title,description,"La estructura no permite confirmar la SA o está organizada por RA.","Puedes conservar la jerarquía y vincular el instrumento explícitamente. No es necesario crear categorías RA.",true);
        else correct++;
      }
      const structure=create("section","gf-import-step");
      structure.append(create("h4","","Paso 1 de 2 · Comparar SA con Moodle"),create("p","","Primero comparamos las SA del Excel con las categorías visibles de Moodle. Una ausencia aquí no demuestra que falten en Moodle."));
      const categoryWrap=create("div","gf-import-table-wrap"),categoryTable=create("table","gf-import-category-table"),categoryHead=create("thead"),categoryHeadRow=create("tr"),categoryBody=create("tbody");
      for(const heading of ["SA del Excel","Categoría visible en Moodle","Comparación"]){const th=create("th","",heading);th.scope="col";categoryHeadRow.append(th);}
      categoryHead.append(categoryHeadRow);categoryTable.append(categoryHead,categoryBody);categoryWrap.append(categoryTable);
      const categoryMatches=new Map();
      for(const cat of data.categories){
        const match=globalThis.GradeFlowInitialization.visibleCategoryMatch(cat,native,core.parseLabel,core.normalize);categoryMatches.set(cat.code,match);
        const row=create("tr","gf-import-match-"+match.status);
        const label=match.status==="exact"?"Nombre coincidente":match.status==="partial"?(match.matches.length>1?"Varias coincidencias":"Mismo código; nombre distinto"):"Sin coincidencia visible";
        row.append(create("td","",cat.title),create("td","",match.matches.map(m=>m.title).join(" / ")||"—"),create("td","",label));categoryBody.append(row);
      }
      structure.append(categoryWrap,create("p","","Si no encuentras una categoría, sigue al paso 2 y deja su instrumento sin vincular. Después carga el borrador y abre Moodle → Adaptación para consultar la estructura y revisar qué categorías podrían faltar."),create("p","",location.origin==="http://localhost:8282"?"En el laboratorio podrás seleccionar las categorías que realmente faltan, revisar el plan y confirmar su creación. Moodle puede recalcular notas; antes verás un aviso. Hasta entonces no se crea ni modifica nada.":"En Moodle → Adaptación podrás revisar las propuestas. Para crear una categoría, usa la configuración nativa de Moodle y vuelve a actualizar la estructura. Esta revisión no crea ni modifica categorías."));
      const diagnostics=disclosure("Ver detalles de categorías e instrumentos ("+proposals.children.length+")");
      diagnostics.append(create("p","",correct+" comprobaciones sin incidencias · "+info+" avisos informativos."),proposals);structure.append(diagnostics);importReview.append(structure);
      const importLinks=create("div","gf-binding-rows");
      importLinks.append(create("p","","Cada SA agrupa los instrumentos indicados por el Excel. Para cada uno, selecciona el total de categoría de Moodle que contiene su nota. Las coincidencias son propuestas, no cambios en Moodle."));
      const importSelections=new Map();
      const model=curriculum.validate(data.rows);
      const initial=curriculum.suggestedBindings(model.rows,candidates,current?.bindings||{});
      const entries=new Map(curriculum.bindings(model.rows,candidates,{}).map(entry=>[entry.code,entry]));
      for(const group of globalThis.GradeFlowInitialization.importGroups(model.rows)){
       const section=create("section","gf-import-sa");
       const title=data.categories.find(cat=>cat.code===group.sa)?.title||group.sa;
       const saMatch=categoryMatches.get(group.sa),saInfo=saMatch?.status==="exact"?"Nombre coincidente":saMatch?.status==="partial"?"Posible coincidencia: "+saMatch.matches.map(m=>m.title).join(" / "):"Sin coincidencia visible en Moodle";
       section.append(create("h5","","SA del Excel: "+title),create("p","gf-import-sa-match","Categoría de Moodle: "+saInfo),create("p","","Instrumentos de "+group.sa+":"));
       for(const item of group.items){
        const entry=entries.get(item.code);if(!entry)continue;
        if(!item.primary){section.append(create("p","gf-import-shared",item.code+" · Instrumento compartido: usa el mismo vínculo seleccionado en "+item.sas[0]+"."));continue;}
        const line=create("label","gf-binding-line"),select=create("select","form-select");
        select.setAttribute("aria-label","Total de categoría para "+entry.code);
        const empty=create("option","","Sin vincular");empty.value="";select.append(empty);
        for(const candidate of candidates){
          const option=create("option","",candidate.title+(candidate.code===entry.code?" — Mismo código en Moodle":""));
          option.value=candidate.id;select.append(option);
        }
        select.value=initial[entry.code]||"";
        importSelections.set(entry.code,select);
        const detail=model.rows.filter(r=>r.instrument===entry.code).map(r=>r.sa+" → "+r.ra+" · "+r.weight/100+"%").join(" / ");
        line.append(create("span","",entry.code+" ("+detail+")"),select);section.append(line);
        const guidance=create("p","gf-import-binding-guidance");
        function updateGuidance(){guidance.textContent=select.value?"Vínculo seleccionado; revisa que sea el total correcto.":"Sin vincular: comprueba si la categoría existe. Podrás revisar su creación después de cargar el borrador.";}
        select.addEventListener("change",updateGuidance);updateGuidance();section.append(guidance);
        if(item.sas.length>1)section.append(create("p","gf-import-shared","Instrumento compartido por "+item.sas.join(", ")+": se selecciona una sola categoría de Moodle."));
       }
       importLinks.append(section);
      }
      const linksSection=create("section","gf-import-step");linksSection.hidden=true;
      linksSection.append(create("h4","","Paso 2 de 2 · Revisar vínculos"),create("p","","Si no encuentras una categoría, selecciona «Sin vincular». Podrás cargar el borrador y revisar o preparar las categorías pendientes en Moodle → Adaptación; después vuelve a Moodle → Vinculaciones para asociarlas."),importLinks);importReview.append(linksSection);
      const apply=makeButton("Cargar modelo curricular","btn btn-primary");
      const cancelImport=makeButton("Cancelar importación");
      const back=makeButton("Anterior"),next=makeButton("Siguiente: revisar vínculos","btn btn-primary");
      cancelImport.addEventListener("click",()=>{importToken++;importReview.hidden=true;importReview.replaceChildren();});
      function step(second){structure.hidden=second;linksSection.hidden=!second;back.hidden=!second;next.hidden=second;apply.hidden=!second;progress.textContent=second?"Revisa los vínculos propuestos antes de cargar el borrador.":"Revisa las categorías visibles y continúa cuando quieras.";}
      back.addEventListener("click",()=>step(false));next.addEventListener("click",()=>step(true));
      const navigation=create("div","gf-import-navigation"),navigationButtons=create("div","gf-import-navigation-buttons");
      apply.disabled=!!data.errors.length;navigationButtons.append(cancelImport,back,next,apply);navigation.append(progress,navigationButtons);importReview.append(navigation);
      apply.addEventListener("click",()=>{
        if(apply.disabled||!confirm("¿Sustituir únicamente el borrador curricular del editor? Moodle no cambiará. Debes guardar el modelo por separado."))return;
        const chosen=curriculum.cleanBindings(model.rows,Object.fromEntries([...importSelections].map(([code,select])=>[code,select.value])),gradeItemCandidates());
        if(!chosen){progress.textContent="Revisa los vínculos duplicados o no disponibles.";return;}
        pendingImportBindings=Object.fromEntries([...importSelections].map(([code,select])=>[code,chosen[code]||""]));
        curriculumInput.value=curriculum.serialize(data.rows);
        graphical=false;setEditorMode(true);refreshDraftBindings();
        const goAdaptation=makeButton("Revisar categorías pendientes","btn btn-primary");
        goAdaptation.addEventListener("click",()=>{selectConfigTab("Moodle");selectMoodleView("Adaptación");});
        importReview.replaceChildren(create("p","","Borrador importado. Las categorías de Moodle no han cambiado. Revisa las categorías pendientes y, cuando termines, vuelve a Vinculaciones; guarda el modelo cuando esté listo."),goAdaptation,excelSummary);
      });
      step(false);
      importReview.scrollIntoView({block:"start",behavior:"instant"});
    }catch(e){if(token===importToken&&curriculumDialog.open){
      const error=create("div","gf-import-error-box");error.setAttribute("role","alert");
      error.append(create("strong","","No se ha podido importar el Excel"),create("p","",String(e.message||"Archivo no válido.")),create("p","","Comprueba que has seleccionado el cuaderno correcto en formato .xlsx y vuelve a intentarlo. No se ha modificado Moodle."));
      const retry=makeButton("Seleccionar otro Excel");retry.addEventListener("click",()=>importFile.click());error.append(retry);importReview.replaceChildren(error);importReview.scrollIntoView({block:"start",behavior:"instant"});
    }}
  });
  editorToolbar.append(importButton,addInstrument,textMode,importFile);
  let graphical=true;
  const editorRows=()=>Array.from(editorBody.rows).filter(row=>!row.classList.contains("gf-model-group")).map(row=>Array.from(row.querySelectorAll("input")).map(input=>input.type==="checkbox"?(input.checked?"SI":"NO"):input.value));
  function syncEditorText(){curriculumInput.value=editorRows().map(r=>r.join(";")).join("\n");}
  function editorChanged(){syncEditorText();showCurriculum();}
  function appendEditorRow(values=["","","",""]){
    if(editorRows().length>=200)return;
    const row=create("tr");
    ["SA","RA","Instrumento","Peso porcentual"].forEach((name,index)=>{
      const td=create("td"), input=create("input","form-control");
      input.type="text";input.maxLength=index===2?40:12;input.autocomplete="off";
      input.setAttribute("aria-label",name);input.value=values[index]||"";
      if(index===3)input.inputMode="decimal";
      input.addEventListener("input",editorChanged);
      td.append(input);row.append(td);
    });
    const fundamentalCell=create("td"),fundamental=create("input");fundamental.type="checkbox";fundamental.checked=values[4]==="SI";fundamental.setAttribute("aria-label","Fundamental");fundamental.addEventListener("change",editorChanged);fundamentalCell.append(fundamental);row.append(fundamentalCell);
    const td=create("td"), remove=makeButton("×","gf-remove-instrument");
    remove.setAttribute("aria-label","Eliminar instrumento");
    remove.addEventListener("click",()=>{row.remove();editorChanged();groupEditor();});
    td.append(remove);row.append(td);editorBody.append(row);
    return row;
  }
  function loadEditorText(){
    editorBody.replaceChildren();
    const lines=curriculumInput.value.trim().split(/\r?\n/).filter(l=>l.trim());
    if(lines.length>200 || lines.some(l=>![4,5].includes(l.split(";").length)))return false;
    for(const line of lines)appendEditorRow(line.split(";").map(v=>v.trim()));
    if(!lines.length)appendEditorRow();
    return true;
  }
  function setEditorMode(graph){
    if(graph&&!loadEditorText()){curriculumSummary.textContent="Revisa el formato: cuatro campos y un indicador fundamental opcional por línea y un máximo de 200 filas.";return;}
    if(!graph&&graphical)syncEditorText();
    graphical=graph;editorWrap.hidden=!graph;addInstrument.hidden=!graph;
    curriculumInput.hidden=graph;textMode.textContent=graph?"Edición de texto":"Editor gráfico";
    showCurriculum();if(graph)groupEditor();
  }
  addInstrument.addEventListener("click",()=>{const row=appendEditorRow();if(row){editorChanged();row.querySelector("input").focus();}});
  textMode.addEventListener("click",()=>setEditorMode(!graphical));
  const curriculumSummary=create("div","gf-curriculum-summary");
  curriculumSummary.setAttribute("role","status");
  const curriculumSave=makeButton("Guardar modelo y vínculos","btn btn-primary");
  const curriculumClose=makeButton("Cerrar");
  const bindingPanel=create("section","gf-binding-panel");
  const bindingHelp=create("p","","Selecciona el total de categoría de Moodle para cada instrumento. Sin vincular conserva tu decisión. Guarda para aplicar los vínculos.");
  const bindingRows=create("div","gf-binding-rows");
  const bindingStatus=create("p","gf-binding-status");
  bindingStatus.setAttribute("role","status");
  const bindingSave=makeButton("Guardar vínculos");
  const bindingRefresh=makeButton("Actualizar vinculaciones");
  const bindingShowAll=makeButton("Ver todos los instrumentos");let showAllBindings=false;
  bindingPanel.append(create("h3","","Vinculaciones"),bindingStatus,bindingHelp,bindingShowAll,bindingRows,bindingRefresh);
  bindingShowAll.addEventListener("click",()=>{showAllBindings=!showAllBindings;updateBindingStatus();});
  bindingPanel.hidden=true;
  let storedModel=null, savedBindings={}, candidateSnapshot=[], bindingInputs=new Map();
  function gradeItemCandidates(){
    // Category-only: no activity or individual grade item can be selected.
    const grid=raLogicalGrid();if(!grid)return [];
    const categories=grid.entries.filter(e=>e.cell.matches("th.category")).map(e=>({...e,label:core.parseLabel(headerLabel(e.cell))}));
    const totals=grid.entries.filter(e=>e.cell.matches("tr.heading th.categoryitem")).map(e=>{
      // Moodle 5.2 usa también «código ... total»; la clase nativa identifica el tipo.
      return {...e,label:core.nativeCategoryTotalLabel(headerLabel(e.cell))};
    });
    const candidates=[];
    for(const {category,total} of core.categoryTotals(categories,totals)){
      const cell=total.cell,ids=new Set();
      for(const attr of ["data-itemid","data-gradeitemid","data-grade-item-id"]){
        const id=cell.getAttribute(attr);if(id&&/^[1-9]\d{0,14}$/.test(id))ids.add(id);
      }
      const match=/^grade-item-([1-9]\d{0,14})$/.exec(cell.id);
      if(match)ids.add(match[1]);
      if(ids.size!==1)continue;
      candidates.push({id:[...ids][0],title:headerLabel(category.cell)+" — Total",code:category.label.code,cell,category:category.cell});
    }
    return candidates.filter(c=>candidates.filter(d=>d.id===c.id).length===1);
  }
  function draftBindings(){
    return Object.fromEntries([...bindingInputs].map(([code,select])=>[code,select.value]));
  }
  function renderBindings(model=curriculum.parse(curriculumInput.value),draft=pendingImportBindings||savedBindings){
    bindingRows.replaceChildren();bindingInputs=new Map();
    bindingPanel.hidden=activeMoodleView!=="Vinculaciones";
    if(!model.ok){bindingStatus.textContent="Completa un modelo curricular válido antes de elegir categorías.";return;}
    candidateSnapshot=gradeItemCandidates();
    const entries=curriculum.bindings(model.rows,candidateSnapshot,draft);
    const suggested=curriculum.suggestedBindings(model.rows,candidateSnapshot,draft);
    for(const entry of entries){
      const line=create("label","gf-binding-line"),title=create("span","",entry.code),select=create("select","form-select");
      select.setAttribute("aria-label","Categoría Moodle para "+entry.code);
      const empty=create("option","","Sin vincular");empty.value="";select.append(empty);
      for(const item of candidateSnapshot){
        const option=create("option","",item.title);option.title="ID "+item.id;
        option.value=item.id;select.append(option);
      }
      if(entry.id&&!entry.available){const missing=create("option","","Vínculo no disponible — ID "+entry.id);missing.value=entry.id;select.append(missing);}
      select.value=suggested[entry.code]||"";
      bindingInputs.set(entry.code,select);line.dataset.code=entry.code;line.append(title,select);bindingRows.append(line);
      select.addEventListener("change",()=>{pendingImportBindings={...(pendingImportBindings||savedBindings),[entry.code]:select.value};updateBindingStatus();showCurriculum();});
    }
    updateBindingStatus();
  }
  function refreshDraftBindings(){
    const model=curriculum.parse(curriculumInput.value);
    const draft=pendingImportBindings||savedBindings;
    renderBindings(model,draft);
  }
  function updateBindingStatus(){
    const available=new Set(candidateSnapshot.map(c=>c.id)),selected=[...bindingInputs.values()].filter(s=>available.has(s.value)).length;
    const confirmed=[...bindingInputs].filter(([code,s])=>available.has(s.value)&&savedBindings[code]===s.value).length;
    bindingStatus.textContent=selected+" de "+bindingInputs.size+" instrumentos vinculados"+(selected!==confirmed?" · Cambios o propuestas sin guardar":"")+".";
    bindingShowAll.textContent=showAllBindings?"Mostrar solo pendientes":"Ver todos los instrumentos";
    for(const line of bindingRows.children){
      const select=bindingInputs.get(line.dataset.code);
      if(!select)continue;
      const correct=available.has(select.value)&&savedBindings[line.dataset.code]===select.value;
      line.hidden=!showAllBindings&&correct;
      const old=line.querySelector(".gf-binding-suggestion");if(old)old.remove();
      const matches=candidateSnapshot.filter(c=>c.code===line.dataset.code);
      if(!select.value&&matches.length===1&&![...bindingInputs.values()].some(s=>s!==select&&s.value===matches[0].id)){
        const action=makeButton("Vincular categoría coincidente","gf-binding-suggestion btn btn-outline-secondary btn-sm");
        action.addEventListener("click",()=>{select.value=matches[0].id;select.dispatchEvent(new Event("change"));});
        line.append(action);
      }
    }
  }
  bindingRefresh.addEventListener("click",()=>{const draft=pendingImportBindings||savedBindings;renderBindings(curriculum.parse(curriculumInput.value),draft);showCurriculum();});
  const curriculumDelete=makeButton("Borrar modelo");
  const curriculumActions=create("div","gf-curriculum-actions");
  curriculumActions.append(curriculumSave,curriculumClose);
  const configTabs=create("div","gf-config-tabs"),configOverview=create("section","gf-config-section"),modelSection=create("section","gf-config-section"),moodleSection=create("section","gf-config-section"),evaluationSection=create("section","gf-config-section"),appearanceSection=create("section","gf-config-section"),maintenanceSection=create("section","gf-config-section");
  const configPanels=new Map([["General",configOverview],["Modelo RA",modelSection],["Moodle",moodleSection],["Evaluación",evaluationSection],["Apariencia",appearanceSection],["Mantenimiento",maintenanceSection]]);
  const groupMode=create("select","form-select");groupMode.setAttribute("aria-label","Organización del modelo curricular");
  for(const [v,t] of [["ra","Agrupar por RA"],["sa","Agrupar por SA"],["instrument","Agrupar por instrumento"],["flat","Tabla completa"]]){const opt=create("option","",t);opt.value=v;groupMode.append(opt);}
  const modelState=create("p","gf-model-state");
  const configProgress=create("section","gf-config-progress");configProgress.hidden=true;configProgress.setAttribute("aria-label","Siguiente paso de configuración");
  let activeConfigTab="Modelo RA",modelReady=false,modelBusy=false,modelOpenToken=0;
  let savedModelText="",savedBindingText="",openedGroups=new Set();
  const canonicalBindings=b=>JSON.stringify(Object.entries(b||{}).sort(([a],[b])=>a.localeCompare(b)));
  function groupEditor(){
    for(const row of editorBody.querySelectorAll(".gf-model-group"))row.remove();
    const rows=[...editorBody.rows];rows.forEach(r=>r.hidden=false);
    const mode=groupMode.value;if(mode==="flat")return;
    const index={ra:1,sa:0,instrument:2}[mode],groups=new Map();
    for(const row of rows){const inputs=[...row.querySelectorAll("input")],key=inputs[index]?.value.trim()||"Sin asignar";if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row);}
    for(const [key,members] of [...groups].sort(([a],[b])=>a.localeCompare(b,undefined,{numeric:true}))){
      const head=create("tr","gf-model-group"),cell=create("td");cell.colSpan=6;
      const weight=members.reduce((n,r)=>{const v=Number(r.querySelectorAll("input")[3]?.value.replace(",","."));return n+(Number.isFinite(v)?v:0);},0);
      const id=mode+"|"+key,expanded=openedGroups.has(id)||key==="Sin asignar";
      const toggle=makeButton((expanded?"− ":"+ ")+key+" · "+members.length+" relaciones · "+Number(weight.toFixed(2))+"%","gf-model-toggle");
      toggle.setAttribute("aria-expanded",String(expanded));cell.append(toggle);head.append(cell);editorBody.append(head);
      for(const row of members){row.hidden=!expanded;editorBody.append(row);}
      toggle.addEventListener("click",()=>{if(openedGroups.has(id))openedGroups.delete(id);else openedGroups.add(id);groupEditor();});
    }
  }
  groupMode.addEventListener("change",()=>{openedGroups.clear();groupEditor();});
  const overviewStatus=create("div","");
  configOverview.append(create("h3","","Estado del curso"),overviewStatus);
  modelSection.append(curriculumHelp,editorToolbar,importReview,groupMode,editorWrap,curriculumInput,curriculumSummary);
  const structureSummary=create("section","gf-binding-panel");
  const nativeInventory=create("section","gf-binding-panel");nativeInventory.append(create("h3","","Estructura del libro de calificaciones"));
  const inventoryStatus=create("p","","Consulta la estructura nativa del libro, incluidas las categorías que no aparecen en el calificador.");
  const inventoryRefresh=makeButton("Actualizar estructura");
  const inventoryResults=create("div","");
  const recommendationPanel=create("section","gf-binding-panel"),recommendationStatus=create("p","","La recomendación se comprobará al consultar la estructura."),recommendationResults=create("div","");
  const recommendationLink=create("a","btn btn-outline-primary btn-sm","Abrir configuración del libro de calificaciones");
  const recommendationURL=new URL(location.href);recommendationURL.pathname=recommendationURL.pathname.replace(/\/report\/grader\/index\.php$/, "/edit/tree/index.php");recommendationURL.search="";recommendationURL.hash="";recommendationURL.searchParams.set("id",courseId);
  recommendationLink.href=recommendationURL.href;recommendationLink.target="_blank";recommendationLink.rel="noopener noreferrer";
  recommendationStatus.setAttribute("role","status");
  recommendationPanel.append(create("h3","","Recomendación de calificaciones"),recommendationStatus,recommendationResults,recommendationLink);
  nativeInventory.append(inventoryStatus,inventoryRefresh,inventoryResults,recommendationPanel);
  const adaptationPanel=create("section","gf-binding-panel"),adaptationResult=create("div","");
  adaptationPanel.append(create("h3","","Adaptación de la estructura"),adaptationResult);
  const moodleTabs=create("div","gf-config-tabs gf-moodle-tabs"),moodleViews=new Map([["Vinculaciones",bindingPanel],["Estructura",nativeInventory],["Adaptación",adaptationPanel]]),moodleButtons=new Map();
  let activeMoodleView="Vinculaciones",inventoryToken=0,nativeData=null,adaptationChoices=Object.create(null),adaptationSignature="",categoryCreationBusy=false;
  async function readVisibleCourseTotals(){
    try{
      const url=new URL(location.href);
      if(url.origin!=="http://localhost:8282"||url.pathname!=="/grade/report/grader/index.php"||url.searchParams.get("id")!==courseId)return null;
      const response=await fetch(url.href,{credentials:"same-origin",cache:"no-store"}),actual=new URL(response.url);
      if(!response.ok||actual.origin!==url.origin||actual.pathname!==url.pathname||actual.search!==url.search)return null;
      return globalThis.GradeFlowCategoryImpact.capture(new DOMParser().parseFromString(await response.text(),"text/html"));
    }catch{return null;}
  }
  function selectMoodleView(name){
    activeMoodleView=name;
    for(const [key,panel] of moodleViews){panel.hidden=key!==name;moodleButtons.get(key).setAttribute("aria-selected",String(key===name));}
    configBody.scrollTop=0;
    if(name==="Adaptación")renderAdaptation(curriculum.parse(curriculumInput.value));
  }
  for(const [name,panel] of moodleViews){const b=makeButton(name,"gf-config-tab");b.setAttribute("role","tab");b.addEventListener("click",()=>selectMoodleView(name));moodleButtons.set(name,b);moodleTabs.append(b);}
  moodleTabs.setAttribute("role","tablist");
  moodleSection.append(moodleTabs,structureSummary,...moodleViews.values());
  function renderAdaptation(model){
    adaptationResult.replaceChildren();
    if(!model.ok){adaptationResult.append(create("p","","Completa primero el modelo RA."));return;}
    if(!nativeData){adaptationResult.append(create("p","","La estructura de Moodle todavía no está verificada."));return;}
    const candidates=gradeItemCandidates(),draft=pendingImportBindings||savedBindings;
    const api=globalThis.GradeFlowMoodleInventory,plan=api.adaptationPlan(model.rows,nativeData.categories,candidates,draft,core.parseLabel);
    const signature=JSON.stringify(plan);
    if(signature!==adaptationSignature){adaptationSignature=signature;adaptationChoices=Object.create(null);}
    const proposals=plan.entries.filter(r=>r.status==="propose"),review=plan.entries.filter(r=>!["linked","propose"].includes(r.status));
    adaptationResult.append(create("p","",proposals.length?proposals.length+" instrumentos sin coincidencia por código en la estructura consultada. Comprueba en Moodle si faltan antes de seleccionarlos.":"No hay instrumentos sin coincidencia por código en la estructura consultada."));
    if(proposals.length){
      adaptationResult.append(create("p","","1. Consulta las categorías existentes. 2. Para cada instrumento que falte, revisa la ubicación sugerida y márcalo. 3. Revisa el plan y confirma su creación. Después, recarga el calificador para vincular los totales nuevos."));
      const inspect=makeButton("Consultar categorías existentes","btn btn-outline-secondary btn-sm");inspect.addEventListener("click",()=>selectMoodleView("Estructura"));adaptationResult.append(inspect);
    }
    if(review.length){
      const section=disclosure("Vinculaciones por revisar ("+review.length+")",true);
      for(const r of review)section.append(create("p","",r.code+" ("+r.ras.join(", ")+"): "+({reuse:"Existe una categoría coincidente",ambiguous:"Hay varias coincidencias", "review-binding":"El vínculo guardado no se puede verificar"})[r.status]+(r.matches.length?" — "+r.matches.join(" / "):"")));
      const b=makeButton("Revisar vinculaciones");b.addEventListener("click",()=>selectMoodleView("Vinculaciones"));section.append(b);adaptationResult.append(section);
    }
    const summary=create("p","gf-binding-status"),preview=create("div","gf-plan-preview"),planActions=create("div","gf-plan-actions");planActions.append(summary,preview);
    if(proposals.length){const jump=makeButton("Ir al resumen y acciones del plan","btn btn-outline-secondary btn-sm");jump.addEventListener("click",()=>planActions.scrollIntoView({block:"start",behavior:"smooth"}));adaptationResult.append(jump);}
    const applyLocal=location.origin==="http://localhost:8282"?makeButton("Crear categorías seleccionadas (laboratorio)","btn btn-primary"):null;
    const impactAcknowledged=create("input");impactAcknowledged.type="checkbox";impactAcknowledged.setAttribute("aria-label","He revisado el impacto y acepto que la nota oficial puede cambiar");
    const impactLabel=create("label","gf-plan-confirm");impactLabel.append(impactAcknowledged,document.createTextNode(" He revisado la agregación y acepto que Moodle puede recalcular máximos, pesos y notas oficiales, incluso si las categorías están vacías."));
    const applyStatus=create("p","");let applying=false,creationFailed=false;
    function updatePreview(){
      if(!nativeData){if(applyLocal)applyLocal.disabled=true;return;}
      const check=api.preflight(model.rows,nativeData.categories,candidates,draft,adaptationChoices,core.parseLabel);
      const operations=check.operations;
      summary.textContent=!check.ok?"El plan requiere revisión: "+check.errors.join(" "):operations.length?operations.length+" categorías en el plan temporal.":"Ninguna categoría seleccionada para crear.";
      preview.replaceChildren();
      for(const op of operations)preview.append(create("p","","Crear "+op.name+" dentro de "+(op.parentName||plan.parents.find(p=>p.id===op.parent)?.title||"categoría no verificada")));
      if(applyLocal)applyLocal.disabled=applying||creationFailed||!check.ok||!operations.length||!impactAcknowledged.checked;
    }
    if(proposals.length){
      adaptationResult.append(create("p","","Marca solo las categorías cuya ausencia hayas comprobado. Puedes conservar tu organización actual."));
      const groups=new Map();
      for(const r of proposals){
        const groupName=r.sas.join(" / ")||"Sin SA";
        if(!groups.has(groupName)){const group=create("section","gf-plan-group");group.append(create("h4","",groupName));groups.set(groupName,group);adaptationResult.append(group);}
        const line=create("div","gf-plan-item"),title=create("strong","",r.code),info=create("p","",r.sas.join(", ")+" · "+r.ras.join(", ")),select=create("select","form-select"),check=create("input");check.type="checkbox";
        const key=r.code,choice=adaptationChoices[key]||(adaptationChoices[key]={selected:false,parent:api.suggestedParent(r)});
        const empty=create("option","","Seleccionar ubicación…");empty.value="";select.append(empty);
        for(const p of plan.parents){const o=create("option","","— ".repeat(Math.min(p.depth,8))+p.title);o.value=p.id;select.append(o);}
        if(r.newParent){const o=create("option","","Proponer nueva categoría "+r.newParent+" en la raíz");o.value="new:"+r.newParent;select.append(o);}
        select.value=choice.parent;select.setAttribute("aria-label","Categoría padre de "+key);
        check.checked=choice.selected;check.disabled=!select.value;check.setAttribute("aria-label","Confirmo que falta "+key);
        const suggestion=create("p","gf-plan-suggestion");
        function describeLocation(){suggestion.textContent=api.locationDescription(r,select.value,plan.parents);}
        const confirmLine=create("label","gf-plan-confirm");confirmLine.append(check,document.createTextNode(" He revisado que no existe; incluir en el plan"));
        select.addEventListener("change",()=>{choice.parent=select.value;choice.selected=false;check.checked=false;impactAcknowledged.checked=false;check.disabled=!select.value;describeLocation();updatePreview();});
        check.addEventListener("change",()=>{choice.selected=check.checked;impactAcknowledged.checked=false;updatePreview();});
        describeLocation();line.append(title,info,suggestion,select,confirmLine);groups.get(groupName).append(line);
      }
      if(applyLocal){
        planActions.append(impactLabel,applyLocal,applyStatus);
        impactAcknowledged.addEventListener("change",updatePreview);
        applyLocal.addEventListener("click",async()=>{
          if(applyLocal.disabled||applying||!active||!curriculumDialog.open)return;
          applying=true;categoryCreationBusy=true;const wasSaveDisabled=curriculumSave.disabled;curriculumSave.disabled=true;updatePreview();inventoryRefresh.disabled=true;
          const token=inventoryToken,modelText=curriculum.serialize(model.rows),choicesText=JSON.stringify(adaptationChoices);
          const continueSafe=()=>active&&curriculumDialog.open&&impactAcknowledged.checked&&token===inventoryToken&&curriculum.serialize(curriculum.parse(curriculumInput.value).rows)===modelText&&JSON.stringify(adaptationChoices)===choicesText;
          let impactBefore=null,applyStarted=false;
          const observedChanges=changes=>changes.length?" Se han observado cambios en datos del libro: "+changes.map(c=>c.title+" ("+c.field+": "+c.before+" → "+c.after+")").join("; ")+".":"";
          function offerItemComparison(compareItems){
            if(typeof compareItems!=="function")return;
            const retry=makeButton("Volver a comparar los ítems existentes","btn btn-outline-secondary"),status=create("p");
            retry.addEventListener("click",async()=>{retry.disabled=true;try{
              const changes=await compareItems();
              status.textContent=(changes.length?observedChanges(changes):" No se han observado cambios comparables en los ítems existentes.")+" La comparación es parcial y no verifica la creación ni cambios posteriores. Revisa Moodle.";
            }catch{status.textContent="No se han podido comparar los datos de los ítems existentes. Revisa Moodle.";}finally{retry.disabled=false;}});
            adaptationResult.append(retry,status);
          }
          function presentImpact(prefix,after){
            const showImpact=snapshot=>{applyStatus.textContent=prefix+globalThis.GradeFlowCategoryImpact.message(globalThis.GradeFlowCategoryImpact.compare(impactBefore,snapshot));};
            showImpact(after);
            if(impactBefore){
              const retry=makeButton("Volver a comparar los totales visibles","btn btn-outline-secondary");
              retry.addEventListener("click",async()=>{retry.disabled=true;try{showImpact(await readVisibleCourseTotals());}finally{retry.disabled=false;}});
              adaptationResult.append(retry);
            }
          }
          try{
            const client=globalThis.GradeFlowCategoryCreation.client(location.href,courseId,api,core,globalThis.GradeFlowGradebookRecommendations);
            const fresh=await client.read();
            if(globalThis.GradeFlowCategoryCreation.fingerprint(fresh)!==globalThis.GradeFlowCategoryCreation.fingerprint(nativeData.categories)||!continueSafe())throw Error("La estructura o el borrador han cambiado. Actualiza el inventario.");
            const choices=JSON.parse(choicesText),check=api.preflight(model.rows,fresh,candidates,draft,choices,core.parseLabel);
            if(!check.ok||!check.operations.length)throw Error("El plan ya no es válido. Actualiza el inventario.");
            const operations=check.operations;
            await client.checkRecommendation(operations,fresh,continueSafe);
            const lines=operations.map(op=>"• "+op.name+" → "+(op.parentName||plan.parents.find(p=>p.id===op.parent)?.title||"padre no verificado")).join("\n");
            if(!confirm("Se crearán estas categorías en el Moodle local con media ponderada, rango 0–10 y aprobado 5:\n\n"+lines+"\n\nNo se asignan pesos a los elementos: revísalos en Moodle. Moodle puede recalcular máximos, pesos y notas oficiales de categorías existentes incluso si las nuevas están vacías. Revisa el libro antes y después. ¿Continuar?"))return;
            impactBefore=await readVisibleCourseTotals();applyStarted=true;
            const result=await client.apply(operations,fresh,continueSafe,text=>{applyStatus.textContent=text;});
            const impactAfter=await readVisibleCourseTotals();
            const changes=observedChanges(result.changes);
            const prefix=result.completed+" categorías creadas y verificadas con media ponderada, rango 0–10 y aprobado 5."+changes;
            presentImpact(prefix,impactAfter);
            offerItemComparison(result.compareItems);
            creationFailed=true;nativeData=null;inventoryStatus.textContent="Actualiza la estructura para comprobar el resultado.";
          }catch(e){
            creationFailed=true;nativeData=null;inventoryStatus.textContent="Actualiza la estructura después de revisar Moodle.";
            const itemImpact=e.itemComparisonAvailable===false?" No se han podido comparar los datos de los ítems existentes.":observedChanges(e.itemChanges||[]);
            const verified=e.verifiedNames?.length?" Categorías verificadas antes de detenerse: "+e.verifiedNames.join(", ")+".":"";
            const prefix="Proceso detenido. "+String(e.message||"Error no reconocido")+verified+" Revisa Moodle y actualiza la estructura antes de volver a intentarlo."+itemImpact;
            applyStatus.textContent=prefix;
            if(applyStarted)presentImpact(prefix,await readVisibleCourseTotals());
            offerItemComparison(e.compareItems);
            const refresh=makeButton("Actualizar estructura y revisar pendientes","btn btn-outline-primary");
            refresh.addEventListener("click",async()=>{if(!confirm("Se descartarán las selecciones del plan anterior y se consultará Moodle. No se creará ninguna categoría. ¿Continuar?"))return;refresh.disabled=true;await loadNativeInventory();selectMoodleView("Adaptación");});
            adaptationResult.append(refresh);
          }
          finally{applying=false;categoryCreationBusy=false;curriculumSave.disabled=wasSaveDisabled;inventoryRefresh.disabled=false;updatePreview();renderConfigProgress(curriculum.parse(curriculumInput.value));}
        });
      }
    }
    adaptationResult.append(planActions);
    adaptationResult.append(create("p","",applyLocal?"Plan temporal. La creación experimental solo está disponible en el laboratorio; guardar el modelo no aplica el plan.":"Plan de solo lectura y temporal. Guardar modelo y vínculos no aplica ni guarda estas propuestas. No se modifican categorías, ponderaciones ni calificaciones."));
    updatePreview();
  }
  function showRecommendationAttention(required){
    tabs.get("Moodle")?.classList.toggle("gf-tab-warning",required);
    moodleButtons.get("Estructura")?.classList.toggle("gf-tab-warning",required);
    setRecommendationAttention(required);
  }
  async function checkGradebookRecommendation(data,token){
    const api=globalThis.GradeFlowGradebookRecommendations,targets=api.targets(data.categories,core.parseLabel);
    const client=globalThis.GradeFlowConfigStore.client(location.href,courseId),limit=30,results=[];let failures=0;
    recommendationStatus.textContent="Comprobando las categorías de evaluación reconocidas…";recommendationResults.replaceChildren();
    for(const category of targets.slice(0,limit)){
      if(token!==inventoryToken||!curriculumDialog.open)return;
      try{results.push({category,...await client.readCategoryRecommendation(category)});}
      catch{results.push({category,status:"unknown",reasons:["No se pudo leer la configuración nativa"]});if(++failures>=3)break;}
    }
    if(token!==inventoryToken||!curriculumDialog.open)return;
    const fresh=await client.readCategories();
    if(token!==inventoryToken||!curriculumDialog.open)return;
    if(globalThis.GradeFlowCategoryCreation.fingerprint(fresh.categories)!==globalThis.GradeFlowCategoryCreation.fingerprint(data.categories))throw Error("La estructura ha cambiado durante la comprobación.");
    const issues=results.filter(r=>r.status!=="ok"),remaining=Math.max(0,targets.length-results.length),attention=issues.length>0||remaining>0;
    showRecommendationAttention(attention);
    recommendationStatus.textContent=attention?"Hay ajustes diferentes de la recomendación o sin verificar. La ponderación oficial puede no coincidir con el modelo; revisa Moodle.":"Los ajustes reconocidos coinciden con la recomendación. Las ponderaciones concretas no se han verificado.";
    recommendationResults.replaceChildren();
    for(const r of issues)recommendationResults.append(create("p","",r.category.title+": "+r.reasons.join("; ")+"."));
    if(remaining)recommendationResults.append(create("p","",remaining+" categorías no comprobadas; revisa la configuración nativa."));
    recommendationResults.append(create("p","","Recomendación: media ponderada de calificaciones, mínimo 0, máximo 10 y aprobado 5 en el curso y las categorías que agrupan instrumentos. Revisa también pesos, fórmulas, exclusiones y categorías no reconocidas; no se modifican automáticamente."));
  }
  async function loadNativeInventory(){
    const token=++inventoryToken;nativeData=null;adaptationChoices=Object.create(null);adaptationSignature="";inventoryRefresh.disabled=true;inventoryResults.replaceChildren();renderAdaptation(curriculum.parse(curriculumInput.value));inventoryStatus.textContent="Leyendo configuración del libro de calificaciones…";
    try{
      const data=await globalThis.GradeFlowConfigStore.client(location.href,courseId).readCategories();
      if(token!==inventoryToken||!curriculumDialog.open)return;
      nativeData=data;const hierarchy=globalThis.GradeFlowMoodleInventory.hierarchy(data.categories);
      inventoryStatus.textContent=hierarchy.length+" categorías encontradas (incluida la raíz del curso). Solo lectura.";
      const details=disclosure("Ver identificadores técnicos");
      const list=create("div","gf-inventory-tree"),technical=create("table","gf-editor-table");
      function branch(parent,host){for(const c of hierarchy.filter(c=>c.parent===parent)){const children=hierarchy.some(x=>x.parent===c.id);if(children){const node=disclosure(c.title,c.depth===0);const nested=create("div","gf-inventory-branch");branch(c.id,nested);node.append(nested);host.append(node);}else host.append(create("p","",c.title));}}
      branch(null,list);
      for(const c of hierarchy){
        const tr=create("tr");tr.append(create("td","",c.title),create("td","","Categoría "+c.id),create("td","",c.totalId?"Total "+c.totalId:"Total no verificado"));technical.append(tr);
      }
      details.append(technical,create("p","","Los totales nativos y pesos aún no están verificados."));inventoryResults.append(list,details);renderAdaptation(curriculum.parse(curriculumInput.value));
      checkGradebookRecommendation(data,token).catch(()=>{if(token===inventoryToken&&curriculumDialog.open){recommendationStatus.textContent="No se ha podido comprobar la recomendación. Revisa la configuración nativa.";showRecommendationAttention(true);}});
    }catch(e){if(token===inventoryToken){inventoryStatus.textContent="No se ha podido verificar el inventario: "+String(e.message||"respuesta no reconocida")+". Abre la configuración nativa de Moodle para revisar la estructura.";recommendationStatus.textContent="No se ha podido comprobar la recomendación. Revisa la configuración nativa.";recommendationResults.replaceChildren();showRecommendationAttention(true);renderAdaptation(curriculum.parse(curriculumInput.value));}}
    finally{if(token===inventoryToken){inventoryRefresh.disabled=false;renderConfigProgress(curriculum.parse(curriculumInput.value));}}
  }
  inventoryRefresh.addEventListener("click",loadNativeInventory);
  const linkIssueLabel=issue=>issue.reason==="unlinked"?"Sin vínculo Moodle":"Categoría no disponible en el informe";
  function explainLinkIssues(issues){return issues.map(i=>i.code+" ("+i.ras.join(", ")+"): "+linkIssueLabel(i)).join("; ");}
  function draftLinkIssues(model){
    const candidates=gradeItemCandidates(),draft=curriculum.suggestedBindings(model.rows,candidates,pendingImportBindings||savedBindings);
    const available=new Set(curriculum.bindings(model.rows,candidates,draft).filter(e=>e.available&&Object.values(draft).filter(id=>id===e.id).length===1).map(e=>e.code));
    return globalThis.GradeFlowEvaluation.linkIssues(model.rows,draft,available);
  }
  function showStructureSummary(model){
    structureSummary.replaceChildren();structureSummary.hidden=true;
    if(!model.ok){renderAdaptation(model);return;}
    const candidates=gradeItemCandidates(),draft=curriculum.suggestedBindings(model.rows,candidates,pendingImportBindings||savedBindings),entries=curriculum.bindings(model.rows,candidates,draft);
    const linked=entries.filter(e=>e.available).length;
    structureSummary.append(create("p","",linked+" de "+entries.length+" instrumentos con categoría disponible."),create("p","",linked===entries.length?"Todos los instrumentos tienen una categoría seleccionada. No se propone crear categorías.":"Revisa los instrumentos pendientes antes de proponer nuevas categorías. Una categoría no visible puede existir en Moodle."));
    const issues=draftLinkIssues(model);tabs.get("Moodle").classList.toggle("gf-tab-attention",issues.length>0);renderAdaptation(model);
    const native=create("a","btn btn-outline-primary btn-sm","Abrir libro de calificaciones");const url=new URL(location.href);url.pathname=url.pathname.replace(/\/report\/grader\/index\.php$/,"/edit/tree/index.php");url.search="";url.hash="";url.searchParams.set("id",courseId);native.href=url.href;native.target="_blank";native.rel="noopener noreferrer";structureSummary.append(native);if(!nativeInventory.querySelector("a"))nativeInventory.append(native);
  }
  const tabs=new Map();
  function selectConfigTab(name){
    activeConfigTab=name;
    configBody.scrollTop=0;
    for(const [key,panel] of configPanels){panel.hidden=key!==name;tabs.get(key).setAttribute("aria-selected",String(key===name));}
    if(name==="Moodle"&&modelReady){if(graphical)syncEditorText();refreshDraftBindings();showStructureSummary(curriculum.parse(curriculumInput.value));selectMoodleView(activeMoodleView);if(!nativeData&&!inventoryRefresh.disabled)loadNativeInventory();}
    if(name==="General")showCurriculum();
  }
  function renderConfigProgress(model){
    configProgress.replaceChildren();configProgress.hidden=!modelReady||!model.ok;
    if(configProgress.hidden)return;
    const draft=pendingImportBindings||savedBindings;
    if(!nativeData){
      configProgress.append(create("p","",inventoryRefresh.disabled?"Comprobando la estructura de Moodle…":"Estructura sin verificar: consulta Moodle para saber qué falta."));
      if(!inventoryRefresh.disabled){const button=makeButton("Consultar estructura","btn btn-outline-primary btn-sm");button.addEventListener("click",()=>{selectConfigTab("Moodle");selectMoodleView("Estructura");if(!inventoryRefresh.disabled)loadNativeInventory();});configProgress.append(button);}
      return;
    }
    try{
      const report=globalThis.GradeFlowMoodleInventory.progress(model.rows,nativeData.categories,gradeItemCandidates(),draft,savedBindings,core.parseLabel);
      configProgress.append(create("p","",report.confirmed+" de "+report.total+" instrumentos con vínculo guardado y disponible · "+report.pending+" pendientes."));
      if(report.proposals){
        configProgress.append(create("p","",report.proposals+" instrumentos"+(report.saProposals?" y "+report.saProposals+" SA":"")+" sin coincidencia por código en la estructura consultada; comprueba si faltan antes de crear."));
        const button=makeButton("Revisar categorías pendientes","btn btn-primary btn-sm");button.addEventListener("click",()=>{selectConfigTab("Moodle");selectMoodleView("Adaptación");});configProgress.append(button);
      }else if(report.pending){
        configProgress.append(create("p","","Hay vínculos sin guardar o categorías que requieren revisión. Si acabas de crear categorías, guarda el borrador y recarga el calificador para ver sus totales."));
        const button=makeButton("Revisar vinculaciones","btn btn-primary btn-sm");button.addEventListener("click",()=>{selectConfigTab("Moodle");selectMoodleView("Vinculaciones");});configProgress.append(button);
      }else configProgress.append(create("p","","Todos los vínculos guardados están disponibles en este informe."));
    }catch{configProgress.append(create("p","","No se ha podido resumir la estructura. Actualízala y revisa Moodle."));}
  }
  for(const [name,panel] of configPanels){
    const button=makeButton(name,"gf-config-tab");button.setAttribute("role","tab");button.setAttribute("aria-selected","false");button.addEventListener("click",()=>selectConfigTab(name));tabs.set(name,button);configTabs.append(button);panel.setAttribute("role","tabpanel");
  }
  configTabs.setAttribute("role","tablist");
  curriculumDialog.classList.add("gf-config-dialog");
  const configBody=create("div","gf-config-body");configBody.append(...configPanels.values());
  curriculumDialog.append(curriculumTitle,modelState,configTabs,configProgress,configBody,curriculumActions);
  document.body.append(curriculumDialog);
  function showCurriculum(){
    const result=curriculum.parse(curriculumInput.value),weight=result.rows.reduce((sum,r)=>sum+r.weight,0)/100;
    const dirty=result.ok?curriculum.serialize(result.rows)!==savedModelText:!!curriculumInput.value.trim();
    const bindingDirty=canonicalBindings(pendingImportBindings||savedBindings)!==savedBindingText;
    if(activeConfigTab==="Moodle"&&modelReady)showStructureSummary(result);
    curriculumSave.disabled=!modelReady||modelBusy||!result.ok||(!dirty&&!bindingDirty);
    modelState.textContent=!modelReady?"Leyendo configuración de Moodle…":dirty||bindingDirty?"Borrador con cambios sin guardar":savedModelText?"Modelo guardado en Moodle (GF-CONFIG)":"Curso sin modelo guardado";
    renderConfigProgress(result);
    curriculumSummary.textContent=result.ok?"Peso curricular total: "+weight+"% / 100%.":"Peso curricular: "+weight+"% / 100%. "+result.errors.join(" ");
    overviewStatus.replaceChildren(create("p","",modelState.textContent),create("p","",result.totals.length+" RA · "+new Set(result.rows.map(r=>r.instrument)).size+" instrumentos · "+weight+"% del módulo"),create("p","","Fuente persistente: Moodle. Las categorías y fórmulas oficiales no se modifican desde este editor."));
    if(modelReady&&result.ok){const issues=draftLinkIssues(result);tabs.get("Moodle").classList.toggle("gf-tab-attention",issues.length>0);overviewStatus.append(create("p","",issues.length?explainLinkIssues(issues)+". Revisa la pestaña Moodle.":"Todos los instrumentos tienen una categoría disponible en el informe."));}
    return result;
  }
  curriculumInput.addEventListener("input",showCurriculum);
  async function openCurriculum(tab="Modelo RA"){
    if(!curriculumKey||curriculumDialog.open||!active)return;
    const token=++modelOpenToken;modelReady=false;modelBusy=false;curriculumSave.disabled=true;
    curriculumInput.value="";storedModel=null;savedBindings={};pendingImportBindings=null;savedModelText="";savedBindingText="[]";bindingInputs=new Map();openedGroups.clear();
    curriculumDialog.showModal();selectConfigTab(tab);showCurriculum();
    try{
      const data=await readCurrentModel();if(token!==modelOpenToken||!curriculumDialog.open)return;
      const existing=curriculum.validate(data?.rows);
      if(existing.ok){curriculumInput.value=curriculum.serialize(existing.rows);storedModel=existing;savedBindings=data.bindings||{};}
      savedModelText=curriculumInput.value;savedBindingText=canonicalBindings(savedBindings);modelReady=true;
      // Refresh the operational snapshot on entry; writes still use optimistic verification.
      configSnapshotPromise=null;
      setEditorMode(true);renderBindings();selectConfigTab(activeConfigTab);showCurriculum();
      if(!nativeData&&!inventoryRefresh.disabled)loadNativeInventory();
    }catch(e){if(token===modelOpenToken){modelState.textContent="No se ha podido leer la configuración: "+String(e.message||"error de Moodle")+" Revisa Moodle antes de continuar.";curriculumSave.disabled=true;}}
  }
  curriculumButton.addEventListener("click",()=>openCurriculum());
  curriculumSave.addEventListener("click",async()=>{
    if(!modelReady||modelBusy||categoryCreationBusy||!curriculumDialog.open)return;
    if(graphical)syncEditorText();const result=showCurriculum();if(!result.ok||!curriculumKey)return;
    const source=pendingImportBindings||savedBindings;
    const candidates=gradeItemCandidates(),draft=curriculum.suggestedBindings(result.rows,candidates,source);
    const next=curriculum.cleanBindings(result.rows,draft,candidates);
    if(!next){modelState.textContent="Revisa los vínculos duplicados o no disponibles en la pestaña Moodle.";return;}
    modelBusy=true;curriculumSave.disabled=true;
    let createdContainer=false,firstSave=false,visibilityMessage="";
    try{
      const current=await readCurrentModel();
      if((current?curriculum.serialize(current.rows):"")!==savedModelText||canonicalBindings(current?.bindings)!==savedBindingText)throw Error("El modelo de Moodle ha cambiado. Cierra y vuelve a abrir antes de guardar.");
      const storeClient=globalThis.GradeFlowConfigStore.client(location.href,courseId),found=await storeClient.read();
      firstSave=!found.exists;
      if(!found.parent&&location.origin!=="http://localhost:8282")throw Error("No se ha encontrado la categoría GradeFlow en la configuración. Comprueba en Moodle si existe, incluso oculta; si falta, créala desde la configuración nativa.");
      if(found.parent)await storeClient.checkConfigWriteAllowed(found.parent);
      const message=!found.parent?"No se ha encontrado la categoría GradeFlow. Se creará en la raíz y después se guardará el modelo en GF-CONFIG. Moodle podría recalcular pesos y notas oficiales incluso con una categoría vacía. La visibilidad y la exclusión de la nota deben revisarse por separado. ¿Continuar?":!found.exists?"Se creará GF-CONFIG en la categoría GradeFlow existente y se guardará el modelo y sus vínculos. Comprueba la visibilidad y exclusión de la nota oficial. ¿Continuar?":"¿Guardar el modelo curricular y los vínculos en GF-CONFIG?";
      if(!confirm(message))return;
      if(!found.parent){
        const writer=globalThis.GradeFlowCategoryCreation.client(location.href,courseId,globalThis.GradeFlowMoodleInventory,core,globalThis.GradeFlowGradebookRecommendations),categories=await writer.read();
        const fresh=await storeClient.read();
        if(fresh.exists||fresh.parent)throw Error("La configuración ha cambiado. Revisa Moodle y vuelve a intentar el guardado.");
        modelState.textContent="Creando y verificando la categoría GradeFlow…";
        const created=await writer.createInternal(categories,()=>active&&curriculumDialog.open,text=>{modelState.textContent=text;});
        createdContainer=true;
        const category=created.categories.filter(c=>c.title.trim().toLowerCase()==="gradeflow");
        const verified=await storeClient.read();
        if(category.length!==1||verified.parent!==category[0].id||verified.exists)throw Error("No se ha podido confirmar la categoría o apareció GF-CONFIG. Revisa Moodle antes de continuar.");
      }
      if(firstSave){
        try{const container=await storeClient.read(),visibility=await storeClient.visibility(container.parent);visibilityMessage=visibility.hidden?"Moodle marca la categoría como oculta.":"Moodle no marca la categoría como oculta; revisa la visibilidad para el alumnado.";}
        catch{visibilityMessage="No se ha podido comprobar si la categoría está visible al alumnado.";}
      }
      await courseConfigSet({[curriculumKey]:{version:4,rows:result.rows,bindings:next}},{confirmedFirstSave:true});
      pendingImportBindings=null;storedModel=result;savedBindings=next;savedModelText=curriculum.serialize(result.rows);savedBindingText=canonicalBindings(next);
      if(!importReview.hidden&&importReview.textContent.startsWith("Borrador importado."))importReview.replaceChildren(create("p","","Modelo y vínculos guardados en Moodle."));
      renderBindings();if(!raDialog.hidden)renderRA();
    }catch(e){modelState.textContent="No se ha podido guardar: "+(createdContainer?"La categoría GradeFlow se ha creado; comprueba GF-CONFIG en Moodle antes de repetir. ":"")+String(e.message||"error");}
    finally{modelBusy=false;curriculumSave.disabled=!result.ok;}
    if(modelState.textContent.startsWith("No se ha podido"))return;showCurriculum();
    if(firstSave)modelState.textContent=(createdContainer?"Categoría GradeFlow creada y modelo guardado. ":"Modelo guardado en la categoría GradeFlow existente. ")+visibilityMessage+" Comprueba la exclusión de la nota oficial y revisa los totales en Moodle.";
  });
  curriculumDelete.hidden=true;
  function canCloseModel(){
    if(modelBusy||categoryCreationBusy)return false;
    if(!modelReady)return true;
    if(graphical)syncEditorText();
    const result=curriculum.parse(curriculumInput.value);
    const changed=(result.ok?curriculum.serialize(result.rows):curriculumInput.value.trim())!==savedModelText||canonicalBindings(pendingImportBindings||savedBindings)!==savedBindingText;
    return !changed||confirm("¿Cerrar y descartar los cambios curriculares que no se han guardado?");
  }
  curriculumClose.addEventListener("click",()=>{if(canCloseModel())curriculumDialog.close();});
  curriculumDialog.addEventListener("cancel",e=>{if(!canCloseModel())e.preventDefault();});
  curriculumDialog.addEventListener("close",()=>{inventoryToken++;inventoryRefresh.disabled=false;inventoryResults.replaceChildren();inventoryStatus.textContent="Consulta la estructura nativa del libro, incluidas las categorías que no aparecen en el calificador.";nativeData=null;adaptationChoices=Object.create(null);adaptationSignature="";activeMoodleView="Vinculaciones";showAllBindings=false;modelOpenToken++;modelReady=false;pendingImportBindings=null;importToken++;importReview.replaceChildren();importReview.hidden=true;});
  const raViewButton=makeButton("Vista por RA");
  raViewButton.disabled=!curriculumKey;
  const raDialog=create("section","gf-ra-view");raDialog.hidden=true;
  const raExpanded=new Set();
  const scaleKey=curriculumKey?curriculumKey+":scale-confirmed":null;
  const rulesKey=curriculumKey?curriculumKey+":rules":null;
  // A single in-memory snapshot per page. Never silently fall back on remote errors.
  let configSnapshotPromise=null,configWriteQueue=Promise.resolve();
  function courseConfigSnapshot(){
    if(!configSnapshotPromise){
      configSnapshotPromise=(async()=>{
        if(!curriculumKey)return {remote:false};
        const store=globalThis.GradeFlowConfigStore,client=store.client(location.href,courseId),found=await client.read();
        if(!found.exists)return {remote:false,client};
        return {remote:true,raw:found.raw,decoded:store.inspectConfig(found.raw,null,curriculum,core).decoded,client};
      })();
    }
    return configSnapshotPromise;
  }
  async function courseConfigGet(keys){
    const snapshot=await courseConfigSnapshot();
    if(!snapshot.remote)return {};
    const all={[curriculumKey]:snapshot.decoded.curriculum,[scaleKey]:snapshot.decoded.evaluation.assumeScale010,[prefsKey]:snapshot.decoded.appearance,[rulesKey]:{capFailedRA:snapshot.decoded.evaluation.capFailedRA===true}};
    const requested=Array.isArray(keys)?keys:[keys];
    return Object.fromEntries(requested.map(k=>[k,all[k]]));
  }
  function courseConfigSet(patch,options={}){
    const job=configWriteQueue.then(async()=>{
      const snapshot=await courseConfigSnapshot();
      if(!snapshot.remote&&!patch[curriculumKey])throw Error("Guarda primero un modelo RA válido en Moodle.");
      if(!snapshot.client)throw Error("Curso no reconocido.");
      const d=snapshot.decoded||{curriculum:null,evaluation:{assumeScale010:true,capFailedRA:false},appearance:core.visualPrefs(undefined)},store=globalThis.GradeFlowConfigStore;
      const raw=store.stamp(store.encode(patch[curriculumKey]??d.curriculum,patch[scaleKey]??d.evaluation.assumeScale010,patch[prefsKey]??d.appearance,curriculum,core,patch[rulesKey]??d.evaluation),snapshot.raw,curriculum,core);
      try{
        if(snapshot.remote)await snapshot.client.update(raw,snapshot.raw);
        else{
          if(!options.confirmedFirstSave&&!confirm("¿Crear GF-CONFIG en la categoría GradeFlow y guardar el modelo curricular en Moodle?"))throw Error("Creación cancelada.");
          await snapshot.client.create(raw);
        }
        snapshot.remote=true;snapshot.raw=raw;snapshot.decoded=store.decode(raw,curriculum,core);
        checkConfig("check",true);
      }catch(e){configSnapshotPromise=null;throw e;}
    });
    configWriteQueue=job.catch(()=>{});
    return job;
  }
  let confirmedScale=true;
  const raNotice=create("p","gf-ra-notice");
  raNotice.setAttribute("role","status");
  const raGrid=create("div","gf-ra-grid");
  const raClose=makeButton("Volver a vista SA");
  const raScale=makeButton("Escala 0–10 por defecto: activada");
  const raRefresh=makeButton("Actualizar vista");
  const raActions=create("div","gf-curriculum-actions");
  raActions.append(raRefresh,raScale,raClose);
  raDialog.append(create("h2","","Vista por resultados de aprendizaje"),raNotice,raActions,raGrid);
  table.before(raDialog);
  // Reconstruct original logical spans without touching the displayed Moodle table.
  function raLogicalGrid(){
    if(table.tBodies.length!==1||table.tHead||table.tFoot||table.querySelector("colgroup"))return null;
    const rows=Array.from(table.tBodies[0].rows);
    const proxies=rows.map(row=>({cells:Array.from(row.cells,cell=>({
      cell,colSpan:changed.has(cell)?Number(changed.get(cell)||1):cell.colSpan,rowSpan:cell.rowSpan
    }))}));
    const grid=core.grid(proxies);
    return grid&&{entries:grid.entries.map(e=>({...e,cell:e.cell.cell})),width:grid.width};
  }
  function nativeReadable(cell){
    // Ignore GradeFlow-only column hiding, but respect native hidden metadata.
    return !!cell&&!cell.closest("[hidden],.d-none,.hidden,.dimmed_text,[aria-hidden=true]")&&
      !cell.querySelector(".hidden,.dimmed_text")&&
      cell.style.display!=="none"&&cell.style.visibility!=="hidden";
  }
  function readOfficialValue(cell,head){
    if(!nativeReadable(cell)||!nativeReadable(head)||!cell.matches("td.grade,td.gradecell")||
      cell.querySelector("input,select,textarea"))return {status:"unknown"};
    const values=cell.querySelectorAll(".gradevalue");
    if(values.length!==1||!nativeReadable(values[0]))return {status:"unknown"};
    const text=values[0].textContent.trim();
    if(!text||text.length>40||!/^\d+(?:[.,]\d+)?$/.test(text))return {status:"unknown"};
    const min=head.getAttribute("data-grademin"),max=head.getAttribute("data-grademax");
    return {text,status:core.gradeState(cell)||"unknown",min:min===null?(confirmedScale?0:null):curriculum.numericGrade(min),max:max===null?(confirmedScale?10:null):curriculum.numericGrade(max)};
  }
  function evaluationColumns(grid,rows){
    const categories=grid.entries.filter(e=>e.cell.matches("th.category")).map(e=>({...e,id:categoryNativeId(e.cell),title:headerLabel(e.cell)}));
    const items=grid.entries.filter(e=>e.cell.matches("tr.heading th.item")&&e.end-e.start===1).map(e=>{
      const owners=categories.filter(c=>c.row<e.row&&c.start<=e.start&&c.end>=e.end).sort((a,b)=>b.row-a.row);
      return {entry:e,title:headerLabel(e.cell),parent:owners.length&&(!owners[1]||owners[0].row!==owners[1].row)?owners[0].id:null};
    });
    const report=globalThis.GradeFlowEvaluation.inspect(rows.map(r=>r.instrument),categories,items);
    const columns=new Map();
    for(const row of report.rows)if(row.status==="found")columns.set(row.code,row.item.entry);
    return columns;
  }
  function evaluationCellState(cell,head){
    // Only called for uniquely matched GF controls inside the GradeFlow category.
    // Hidden grades remain readable to authorized teachers when Moodle supplies them.
    const readable=n=>!!n&&!n.closest("[hidden],.d-none,[aria-hidden=true]")&&n.style.display!=="none"&&n.style.visibility!=="hidden";
    if(!readable(cell)||!readable(head)||!cell.matches("td.grade,td.gradecell")||cell.querySelector("input,select,textarea"))return "unknown";
    const nodes=cell.querySelectorAll(".gradevalue");
    if(nodes.length!==1||!readable(nodes[0]))return "unknown";
    return globalThis.GradeFlowEvaluation.readState(nodes[0].textContent);
  }
  function reviewConfigLink(){
    const link=makeButton("Revisar configuración","gf-review-config");
    link.addEventListener("click",()=>openCurriculum("Moodle"));
    return link;
  }
  let raRenderToken=0;
  async function renderRA(){
    const token=++raRenderToken;
    raGrid.replaceChildren();raNotice.textContent="Leyendo configuración del curso…";
    try{
      const data=await courseConfigGet([curriculumKey,scaleKey,rulesKey]);
      if(token!==raRenderToken||!active||raDialog.hidden)return;
      confirmedScale=data[scaleKey]!==false;raScale.textContent=confirmedScale?"Escala 0–10 por defecto: activada":"Escala 0–10 por defecto: desactivada";
      const saved=data[curriculumKey],model=curriculum.validate(saved?.rows);
      if(!model.ok){raNotice.textContent="Guarda primero un modelo válido en Vista → Modelo RA.";return;}
      if(table.querySelector("tr.userrow input,tr.userrow select,tr.userrow textarea")){
        raNotice.textContent="Desactiva la edición de calificaciones de Moodle antes de abrir esta vista.";return;
      }
      const grid=raLogicalGrid();
      if(!grid){raNotice.textContent="La estructura de este informe no permite alinear las columnas con seguridad.";return;}
      const candidates=gradeItemCandidates().filter(c=>nativeReadable(c.cell));
      const links=curriculum.bindings(model.rows,candidates,[3,4].includes(saved?.version)?saved.bindings:{});
      const linked=new Map();
      for(const b of links){
        if(!b.available||links.filter(x=>x.id===b.id).length!==1)continue;
        const candidate=candidates.find(c=>c.id===b.id);
        const entry=grid.entries.find(e=>e.cell===candidate.cell&&e.end-e.start===1);
        if(entry)linked.set(b.code,entry);
      }
      const issues=globalThis.GradeFlowEvaluation.linkIssues(model.rows,saved?.bindings,new Set(linked.keys()));
      const issueByCode=new Map(issues.map(i=>[i.code,i]));
      const controls=evaluationColumns(grid,model.rows);
      const out=create("table","gf-ra-table");
      const thead=create("thead"),tr=create("tr");
      const first=create("th","","Alumnado");first.scope="col";tr.append(first);
      const colors=["#4385c5","#29986c","#c58e43","#419eaa","#b96d91","#a16cc9","#87964e","#788897"];
      const paint=(cell,ra)=>{cell.style.setProperty("--gf-ra-accent",colors[(Number(ra.slice(2))-1)%colors.length]);cell.dataset.ra=ra;};
      for(const r of model.totals){
        const th=create("th","gf-ra-heading");th.scope="col";paint(th,r.ra);
        const fold=makeButton(raExpanded.has(r.ra)?"−":"+","gf-ra-toggle");
        fold.title="Mostrar u ocultar las categorías de "+r.ra;
        fold.setAttribute("aria-label","Mostrar u ocultar las categorías de "+r.ra);
        fold.setAttribute("aria-expanded",String(raExpanded.has(r.ra)));
        fold.addEventListener("click",()=>{const open=!raExpanded.has(r.ra);if(open)raExpanded.add(r.ra);else raExpanded.delete(r.ra);fold.textContent=open?"−":"+";fold.setAttribute("aria-expanded",String(open));for(const cell of out.querySelectorAll("td[data-ra]"))if(cell.dataset.ra===r.ra)cell.classList.toggle("gf-ra-expanded",open);});
        const heading=create("div","gf-ra-heading-label");heading.append(fold,create("span","",r.ra));th.append(heading,create("small","",r.weight/100+"%"));tr.append(th);
      }
      for(const label of ["Progreso de evaluación","Nota"]){const th=create("th","",label);th.scope="col";tr.append(th);}
      thead.append(tr);out.append(thead);
      const tbody=create("tbody");let count=0;
      const byRow=new Map();
      for(const e of grid.entries){if(!byRow.has(e.row))byRow.set(e.row,[]);byRow.get(e.row).push(e);}
      for(const [index,entries] of byRow){
        const row=entries[0]?.cell.parentElement;
        if(!row?.matches("tr.userrow")||!nativeVisible(row)||row.classList.contains("gf-filtered"))continue;
        const name=row.querySelector("th.user,td.user");
        if(!nativeReadable(name))continue;
        const nameClone=name.cloneNode(true);
        nameClone.querySelectorAll("button,.dropdown-menu,.accesshide,.sr-only,.visually-hidden,[aria-hidden=true],img").forEach(n=>n.remove());
        const displayName=nameClone.textContent.trim();
        if(!displayName)continue;
        const values=Object.create(null);
        for(const [code,head] of linked){
          const entry=entries.find(e=>e.start===head.start&&e.end===head.end);
          values[code]=readOfficialValue(entry?.cell,head.cell);
        }
        const states=Object.create(null);
        for(const [code,head] of controls){
          const entry=entries.find(e=>e.start===head.start&&e.end===head.end);
          states[code]=evaluationCellState(entry?.cell,head.cell);
        }
        const rowOut=create("tr"),identity=create("th","",displayName);identity.scope="row";rowOut.append(identity);
        for(const ra of curriculum.raSummary(model.rows,values)){
          const td=create("td","gf-ra-cell"+(raExpanded.has(ra.ra)?" gf-ra-expanded":""));paint(td,ra.ra);
          const raRows=model.rows.filter(r=>r.ra===ra.ra);
          const assessed=globalThis.GradeFlowEvaluation.assessedSummary(raRows,states,values);
          const fundamentalState=globalThis.GradeFlowEvaluation.fundamentalStatus(raRows,states,values);
          // Display available RA grades for consultation, independently of finalization.
          const visibleMark=ra.estimate!==null?ra.estimate:ra.known?ra.weighted/ra.known:null;
          if(visibleMark!==null){
            const mark=create("strong","gf-ra-estimate "+(visibleMark<5||fundamentalState==="failed"?"gf-ra-fail":"gf-ra-pass"),visibleMark.toFixed(2).replace(".",","));
            mark.title="Media de las notas disponibles; solo los instrumentos finalizados cuentan para la nota del módulo."+ (ra.known<ra.weight?" RA con calificaciones incompletas.":"");
            td.append(mark);
          }else td.append(create("strong","gf-ra-estimate gf-ra-unknown","—"));
          const raProgress=globalThis.GradeFlowEvaluation.progress(raRows,states);
          const raTotal=raProgress.done+raProgress.pending+raProgress.unknown;
          const state=raProgress.done===raTotal&&raTotal>0?"done":raProgress.unknown===raTotal?"unknown":"pending";
          const raIssues=issues.filter(i=>i.ras.includes(ra.ra));
          const missingFundamental=globalThis.GradeFlowEvaluation.hasMissingFundamental(raRows,states,values);
          const stateLabel=raIssues.length?"Revisar configuración":fundamentalState==="failed"?(missingFundamental?"Suspenso por fundamental · Sin nota comparable":"Suspenso por fundamental"):missingFundamental||assessed.missing?"Sin nota comparable":fundamentalState==="pending"?"Fundamental pendiente":state==="done"?(visibleMark===null?"Sin nota comparable":visibleMark<5?"Suspenso":"Aprobado"):state==="pending"?"Evaluación pendiente":"Sin estado registrado";
          const stateNode=create("small","gf-ra-eval gf-ra-eval-"+(fundamentalState==="failed"?"failed":assessed.missing||raIssues.length?"pending":state),stateLabel);
          stateNode.title="Peso evaluado en este RA: "+(raProgress.done/100)+"% del módulo; pendiente "+(raProgress.pending/100)+"%; sin estado "+(raProgress.unknown/100)+"%.";
          if(raIssues.length){stateNode.replaceChildren(reviewConfigLink());stateNode.title="Las notas visibles son parciales.";}
          td.append(stateNode);
          const details=create("div","gf-ra-details");
          for(const item of ra.items){
            const line=create("div","gf-ra-item"),fundamental=raRows.some(r=>r.instrument===item.instrument&&r.fundamental===true);
            line.append(create("span","",item.instrument+(fundamental?" · Fundamental":"")),create("span","gf-ra-value"+(item.status==="pass"?" gf-ra-pass":item.status==="fail"?" gf-ra-fail":""),item.text));
            const state=states[item.instrument]||"unknown";
            line.append(create("span","gf-ra-eval gf-ra-eval-"+state,state==="done"?"Hecho":state==="pending"?"No hecho":"—"));
            const issue=issueByCode.get(item.instrument);
            line.title=issue?linkIssueLabel(issue):item.weight/100+"% del módulo";
            details.append(line);
          }
          td.append(details);rowOut.append(td);
        }
        const assessedTotal=globalThis.GradeFlowEvaluation.assessedSummary(model.rows,states,values);
        const segments=globalThis.GradeFlowEvaluation.progressSegments(model.rows,states,values);
        const pct=n=>(n/100).toLocaleString("es-ES",{maximumFractionDigits:2})+"%";
        const progress=create("td","gf-ra-progress gf-ra-progress-combined");
        const labels=create("div","gf-ra-progress-labels");
        labels.append(create("span","gf-ra-progress-assessed-label",pct(segments.assessed)),create("span","gf-ra-progress-graded-label",pct(segments.gradedOnly)));
        const bar=create("div","gf-ra-progress-track");
        const doneBar=create("span","gf-ra-progress-assessed"),gradedBar=create("span","gf-ra-progress-graded");
        doneBar.style.width=(segments.assessed/100)+"%";gradedBar.style.width=(segments.gradedOnly/100)+"%";
        bar.append(doneBar,gradedBar);progress.append(labels,bar);
        progress.title="Evaluado: "+pct(segments.assessed)+" · Calificado pero no finalizado: "+pct(segments.gradedOnly)+" · Resto: "+pct(10000-segments.assessed-segments.gradedOnly)+(segments.missing?" · Atención: "+pct(segments.missing)+" finalizado sin nota comparable.":"");
        bar.setAttribute("role","img");bar.setAttribute("aria-label",progress.title);
        const blockingLinks=issues.filter(i=>states[i.code]==="done");
        if(segments.missing){const warning=create("small","gf-ra-eval gf-ra-eval-pending",blockingLinks.length?"Revisar configuración":"Sin nota comparable");warning.title=blockingLinks.length?"Revisar configuración":"Hay instrumentos finalizados sin una nota numérica comparable.";if(blockingLinks.length)warning.replaceChildren(reviewConfigLink());progress.append(warning);}
        const mark=globalThis.GradeFlowEvaluation.moduleMark(model.rows,states,values,curriculum.roundFinal,data[rulesKey]);
        const raw=mark.raw,rounded=mark.rounded;
        const provisional=create("td","gf-ra-provisional");
        const number=create("strong",rounded===null?"gf-ra-unknown":rounded<5?"gf-ra-fail":"gf-ra-pass",rounded===null?"—":String(rounded));
        const final=segments.assessed===10000&&rounded!==null&&model.rows.every(r=>states[r.instrument]==="done")&&!globalThis.GradeFlowEvaluation.hasMissingFundamental(model.rows,states,values);
        provisional.append(number,create("small","gf-ra-eval gf-ra-eval-unknown",final?"Final calculada":rounded===null?"No calculable":"Orientativa"));
        provisional.title=assessedTotal.missing?"Hay instrumentos finalizados sin nota comparable ("+pct(assessedTotal.missing)+").":raw===null?"No hay instrumentos finalizados con nota comparable.":"Media ponderada de instrumentos finalizados: "+raw.toFixed(4).replace(".",",")+"; peso "+pct(assessedTotal.weight)+". Entre 4 y menos de 5 se trunca; en los demás casos se redondea. No es una nota oficial de Moodle.";
        if(blockingLinks.length&&rounded===null){provisional.lastElementChild.replaceChildren(reviewConfigLink());provisional.title="No se puede calcular la nota con los instrumentos finalizados.";}
        if(mark.capped){provisional.append(create("small","gf-ra-eval gf-ra-eval-pending","Límite por RA"));provisional.title+=" Límite a 4 por RA completamente evaluado y suspenso: "+mark.failed.join(", ")+ ".";}
        rowOut.append(progress,provisional);
        tbody.append(rowOut);count++;
      }
      out.append(tbody);raGrid.append(out);
      raNotice.textContent=count+" filas visibles · "+linked.size+"/"+links.length+" instrumentos vinculados · "+controls.size+"/"+links.length+" controles visibles. La nota del módulo solo incluye instrumentos finalizados. Los RA muestran las notas disponibles. Escala: "+(confirmedScale?"0–10 por defecto":"solo escalas explícitas 0–10")+". Resultados calculados, no oficiales.";
      if(globalThis.GradeFlowEvaluation.needsLinkAttention(issues,finalizedVisibleCodes(model)))setSettingsAttention(true);
      const legend=create("div","gf-ra-progress-legend");
      for(const [cls,label] of [["gf-ra-progress-assessed","Evaluado"],["gf-ra-progress-graded","Calificado pendiente de finalizar"]]){
        const entry=create("span","");entry.append(create("i",cls),document.createTextNode(label));legend.append(entry);
      }
      raGrid.prepend(legend);
    }catch{if(token===raRenderToken)raNotice.textContent="No se ha podido generar la vista de forma segura.";}
  }
  function closeRA(){
    raRenderToken++;raGrid.replaceChildren();raNotice.textContent="";
    raDialog.hidden=true;table.classList.remove("gf-ra-source-hidden");raViewButton.textContent="Vista RA";
  }
  raViewButton.textContent="Vista RA";
  raViewButton.addEventListener("click",()=>{
    if(!active||!curriculumKey)return;
    if(!raDialog.hidden){closeRA();return;}
    appearance.open=false;raDialog.hidden=false;table.classList.add("gf-ra-source-hidden");raViewButton.textContent="Vista SA";renderRA();
  });
  raRefresh.addEventListener("click",renderRA);
  raClose.addEventListener("click",closeRA);
  raScale.addEventListener("click",async()=>{
    if(!scaleKey||raDialog.hidden)return;
    const next=!confirmedScale;
    
    try{await courseConfigSet({[scaleKey]:next});renderRA();}
    catch{raNotice.textContent="No se ha podido guardar la confirmación de escala.";}
  });
  // Evaluation control wizard, stage one: inventory only. No native writes.
  const initButton=makeButton("Planificación avanzada");
  const initDialog=create("dialog","gf-curriculum-dialog");
  const initFile=create("input");initFile.type="file";initFile.accept=".xlsx";
  const initMode=create("select","form-select");
  for(const [value,label] of [["existing","Respetar estructura existente"],["complete","Completar estructura existente"],["new","Proponer estructura nueva"]]){
    const option=create("option","",label);option.value=value;initMode.append(option);
  }
  initMode.setAttribute("aria-label","Modo de planificación");
  const initResult=create("div","");
  const initClose=makeButton("Cerrar");
  const initOpenModel=makeButton("Abrir Modelo RA");
  const initNative=create("a","btn btn-outline-primary btn-sm","Configuración del libro de calificaciones");
  const initURL=new URL(location.href);initURL.pathname=initURL.pathname.replace(/\/report\/grader\/index\.php$/,"/edit/tree/index.php");initURL.search="";initURL.hash="";initURL.searchParams.set("id",courseId);initNative.href=initURL.href;initNative.target="_blank";initNative.rel="noopener noreferrer";
  initDialog.append(create("h2","","Inicializar GradeFlow"),create("p","","Planificación de solo lectura. Importa el Excel para comparar el modelo con las categorías visibles del informe. No se crean categorías ni se cambian pesos o fórmulas."),initFile,initMode,initResult,initNative,initOpenModel,initClose);
  document.body.append(initDialog);
  let initData=null,initCurrent=null,initToken=0,initReadError=false;
  function renderInit(){
    if(initReadError)return;
    const source=initData?.rows||initCurrent?.rows;
    if(!source){initResult.replaceChildren(create("p","","No hay Modelo RA guardado. Importa un Excel para empezar."));return;}
    const valid=curriculum.validate(source);
    initResult.replaceChildren();
    if(!valid.ok||initData?.errors?.length){for(const error of [...new Set([...(initData?.errors||[]),...valid.errors])])initResult.append(create("p","",error));return;}
    if(initData)initResult.append(modelComparison(valid.rows,initCurrent));
    else initResult.append(create("p","","Origen: Modelo RA guardado en Moodle (GF-CONFIG). Importa un Excel si deseas compararlo."));
    const candidates=gradeItemCandidates(),report=globalThis.GradeFlowInitialization.plan(valid.rows,candidates,initMode.value);
    initResult.append(create("p","",report.instruments.length+" instrumentos · "+report.sas.length+" SA · "+valid.totals.length+" RA. Las coincidencias se refieren al informe actual, no a un inventario completo."));
    const tablePlan=create("table","gf-editor-table"),head=create("tr");
    for(const label of ["Instrumento / SA (modelo "+(initData?"Excel":"RA guardado")+")","Peso curricular absoluto","Categoría Moodle / propuesta"])head.append(create("th","",label));
    const thead=create("thead");thead.append(head);tablePlan.append(thead);const body=create("tbody");
    for(const row of report.instruments){
      const tr=create("tr");tr.append(create("td","",row.code+" · "+row.sas.join(", ")),create("td","",row.weight/100+"%"));
      const details=row.matches.map(id=>candidates.find(c=>c.id===id)?.title+" (ID "+id+")").join(" / ");
      const cell=create("td"),select=create("select","form-select");select.setAttribute("aria-label","Categoría Moodle para "+row.code);
      const empty=create("option","","Sin vincular / pendiente");empty.value="";select.append(empty);
      for(const c of candidates){const opt=create("option","",c.title+" (ID "+c.id+")");opt.value=c.id;select.append(opt);}
      const saved=initCurrent?.bindings?.[row.code];const available=candidates.some(c=>c.id===saved);
      select.value=available?saved:row.action==="link"?row.matches[0]:"";select.disabled=true;
      cell.append(create("p","",available?"Vínculo guardado en GF-CONFIG":({link:"Coincidencia propuesta",review:"Revisar coincidencias",propose:row.matches.length?"Ya existe una coincidencia: evitar duplicados":"Proponer categoría",pending:"Pendiente de localizar"})[row.action]),select);
      if(saved&&!available)cell.append(create("p","","Vínculo guardado no visible en el informe: ID "+saved));
      if(row.sas.length>1)cell.append(create("p","","Revisar ubicación: varias SA"));tr.append(cell);body.append(tr);
    }
    tablePlan.append(body);const categoriesSection=disclosure("Instrumentos del modelo ↔ categorías Moodle",true);categoriesSection.append(create("p","","Desplegables de consulta: para cambiar vínculos utiliza Modelo RA."),tablePlan);initResult.append(categoriesSection);
    const weightsSection=disclosure("Contribución curricular por SA (modelo "+(initData?"Excel":"RA guardado")+")");for(const sa of report.sas)weightsSection.append(create("p","",sa.sa+" · "+sa.weight/100+"% del módulo"));initResult.append(weightsSection);
    initResult.append(create("p","","No son ponderaciones de agregación de Moodle. No se deducen automáticamente pesos relativos, fórmulas o ubicaciones de instrumentos compartidos."));
    initResult.append(create("p","",report.unmatched.length+" totales de categoría sin coincidencia exacta: se conservan; pueden vincularse manualmente en Modelo RA."));
    initResult.append(create("p","","Comprueba las categorías ausentes en la configuración nativa. El plan es temporal; para modificar el modelo o los vínculos utiliza Modelo RA. El Excel no sustituye al modelo guardado hasta que confirmes y guardes."));
  }
  async function refreshInit(){const token=++initToken;initReadError=false;initResult.replaceChildren(create("p","","Leyendo Modelo RA guardado en Moodle…"));try{const current=await readCurrentModel();if(token!==initToken||!initDialog.open)return;initCurrent=current;renderInit();}catch(e){if(token===initToken){initReadError=true;initResult.replaceChildren(create("p","","No se pudo verificar el modelo guardado en Moodle. "+String(e.message||"")));}}}
  const initRefresh=makeButton("Volver a comprobar Modelo RA");initDialog.insertBefore(initRefresh,initClose);initRefresh.addEventListener("click",refreshInit);
  initButton.addEventListener("click",()=>{if(!active||!curriculumKey||initDialog.open)return;appearance.open=false;initDialog.showModal();refreshInit();});
  initClose.addEventListener("click",()=>initDialog.close());
  initDialog.addEventListener("close",()=>{initToken++;initData=null;initCurrent=null;initReadError=false;initFile.value="";initResult.replaceChildren();});
  initOpenModel.addEventListener("click",()=>{initDialog.close();curriculumButton.click();});
  initMode.addEventListener("change",renderInit);
  initFile.addEventListener("change",async()=>{
    const file=initFile.files?.[0],token=++initToken;initData=null;initResult.replaceChildren();
    if(!file)return;
    initResult.append(create("p","","Leyendo Excel…"));
    try{const data=await globalThis.GradeFlowXlsx.read(await file.arrayBuffer(),curriculum.validate),current=await readCurrentModel();if(token!==initToken||!initDialog.open)return;initData=data;initCurrent=current;initReadError=false;renderInit();}
    catch(e){if(token===initToken)initResult.replaceChildren(create("p","",String(e.message||"Excel no válido.")));}
  });
  const evaluationButton=makeButton("Control de evaluación");
  const evaluationDialog=create("dialog","gf-curriculum-dialog gf-evaluation-dialog");
  const evaluationResult=create("div","gf-evaluation-result");
  evaluationResult.setAttribute("role","status");
  const evaluationRefresh=makeButton("Volver a comprobar");
  const evaluationClose=makeButton("Cerrar");
  const evaluationActions=create("div","gf-curriculum-actions");
  evaluationActions.append(evaluationRefresh,evaluationClose);
  evaluationDialog.append(create("h2","","Asistente de control de evaluación"),create("p","","Comprueba la estructura y prepara los formularios nativos de Moodle. Se utiliza un ítem GF por instrumento con la escala No hecho / Hecho."),evaluationActions,evaluationResult);
  document.body.append(evaluationDialog);
  let evaluationToken=0;
  function categoryNativeId(cell){
    const controls=cell.querySelectorAll('button[data-type="category"][data-id]');
    if(controls.length!==1)return null;
    const id=controls[0].getAttribute("data-id");
    return /^[1-9]\d{0,14}$/.test(id||"")?id:null;
  }
  async function renderEvaluation(){
    const token=++evaluationToken;
    evaluationResult.replaceChildren(create("p","","Comprobando…"));
    try{
      const data=await courseConfigGet(curriculumKey);
      if(token!==evaluationToken||!active||!evaluationDialog.open)return;
      const model=curriculum.validate(data[curriculumKey]?.rows);
      if(!model.ok){evaluationResult.replaceChildren(create("p","","Importa y guarda primero un modelo curricular válido en Vista → Modelo RA."));return;}
      const grid=raLogicalGrid();
      if(!grid){evaluationResult.replaceChildren(create("p","","No se puede verificar la estructura del informe. Vuelve a activar GradeFlow con todas las columnas disponibles."));return;}
      const cats=grid.entries.filter(e=>e.cell.matches("th.category")).map(e=>({...e,id:categoryNativeId(e.cell),title:headerLabel(e.cell)}));
      const items=grid.entries.filter(e=>e.cell.matches("tr.heading th.item")).map(e=>{
        const owners=cats.filter(c=>c.row<e.row&&c.start<=e.start&&c.end>=e.end).sort((a,b)=>b.row-a.row);
        const parent=owners.length&&(!owners[1]||owners[0].row!==owners[1].row)?owners[0]:null;
        return {title:headerLabel(e.cell),parent:parent?.id||null,scaleVerified:false};
      });
      const report=globalThis.GradeFlowEvaluation.inspect(model.rows.map(r=>r.instrument),cats,items);
      evaluationResult.replaceChildren();
      function section(title,detail){
        const el=create("section","gf-evaluation-section");el.append(create("h3","",title),create("p","",detail));evaluationResult.append(el);return el;
      }
      const root=report.category;
      const cat=section("1. Categoría GradeFlow",report.categoryStatus==="not-found"?"No aparece en el informe. Comprueba Configuración del libro de calificaciones; si no existe, habrá que crearla al final del curso.":report.categoryStatus==="ambiguous"?"Hay varias categorías con este nombre. No se seleccionará ninguna automáticamente.":root.id?"Categoría encontrada.":"Categoría encontrada, pero su identificador no se puede verificar.");
      if(root&&root.id){
        const later=cats.some(c=>c.row===root.row&&c.start>=root.end);
        cat.append(create("p","",later?"Hay otras categorías después de GradeFlow. No se moverá automáticamente.":"No se observan otras categorías del mismo nivel después de GradeFlow."));
      }
      if(root&&root.id){
        const visibility=create("p","","Comprobando visibilidad para el alumnado…");
        const hide=makeButton("Ocultar GradeFlow al alumnado","btn btn-outline-primary btn-sm");hide.hidden=true;
        cat.append(visibility,hide);
        const client=globalThis.GradeFlowConfigStore.client(location.href,courseId);
        async function refreshVisibility(){
          const v=await client.visibility(root.id);
          if(token!==evaluationToken||!evaluationDialog.open)return;
          visibility.textContent=v.hidden?"Moodle marca GradeFlow como oculta. Comprueba también la visibilidad efectiva para el alumnado.":"Moodle no marca GradeFlow como oculta. Revisa la visibilidad para el alumnado.";
          hide.hidden=v.hidden;hide.disabled=false;
        }
        hide.addEventListener("click",async()=>{
          if(hide.disabled||!active||!evaluationDialog.open)return;
          if(!confirm("¿Ocultar la categoría GradeFlow al alumnado? No se ocultará ninguna otra categoría ni se cambiarán las notas o ponderaciones."))return;
          hide.disabled=true;
          try{await client.hide(root.id);await refreshVisibility();}
          catch(e){visibility.textContent=String(e.message||"No se pudo confirmar la ocultación.")+" Comprueba la configuración de Moodle antes de repetir.";}
        });
        refreshVisibility().catch(()=>{if(token===evaluationToken)visibility.textContent="No se ha podido confirmar la visibilidad. Revisa la categoría en Moodle.";});
      }
      const scaleSection=section("2. Escala No hecho / Hecho","Comprobando las opciones reales de la escala en Moodle…");
      const scaleStatus=scaleSection.querySelector("p");
      const scaleLink=create("a","btn btn-outline-primary btn-sm","Abrir escalas de Moodle");
      const scaleIndex=new URL(location.href);scaleIndex.pathname=scaleIndex.pathname.replace(/\/report\/grader\/index\.php$/, "/edit/scale/index.php");
      scaleIndex.search="";scaleIndex.hash="";scaleIndex.searchParams.set("id",courseId);
      scaleLink.href=scaleIndex.href;scaleLink.target="_blank";scaleLink.rel="noopener noreferrer";scaleSection.append(scaleLink);
      section("3. Exclusión de la nota del curso","Los controles pueden cambiar los pesos y las notas oficiales según la agregación de Moodle. Comprueba la exclusión antes y después de crearlos; una categoría contenedora o su ocultación no garantizan la exclusión.");
      function nativeFormLink(kind,code,label){
        const url=new URL(location.href);
        url.pathname=url.pathname.replace(/\/report\/grader\/index\.php$/,"/edit/tree/"+kind+".php");
        url.search="";url.searchParams.set("courseid",courseId);
        const fragment=new URLSearchParams({"gf-setup":"1",course:courseId,kind});
        if(code)fragment.set("code",code);
        url.hash=fragment.toString();
        const link=create("a","btn btn-outline-primary btn-sm",label);link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";return link;
      }
      if(report.categoryStatus==="not-found"){
        const createCategory=makeButton("Crear categoría GradeFlow","btn btn-primary btn-sm");
        const message=create("p","","Se creará solo la categoría contenedora, con los valores predeterminados de Moodle. No se modificarán otras categorías.");
        cat.append(message,createCategory);
        createCategory.addEventListener("click",async()=>{
          if(createCategory.disabled||!active||!evaluationDialog.open)return;
          createCategory.disabled=true;message.textContent="Comprobando el formulario nativo…";
          let submitted=false;
          try{
            const url=new URL(location.href);
            url.pathname=url.pathname.replace(/\/report\/grader\/index\.php$/,"/edit/tree/category.php");
            url.search="";url.hash="";url.searchParams.set("courseid",courseId);
            const response=await fetch(url.href,{credentials:"same-origin",cache:"no-store"});
            const responseURL=new URL(response.url);
            if(!response.ok||responseURL.origin!==url.origin||responseURL.pathname!==url.pathname)throw Error("No se pudo abrir el formulario de categoría.");
            const doc=new DOMParser().parseFromString(await response.text(),"text/html");
            const forms=Array.from(doc.querySelectorAll("form.mform")).filter(f=>f.querySelector('input[name="courseid"]')?.value===courseId);
            if(forms.length!==1)throw Error("Formulario no reconocido.");
            const form=forms[0];
            const action=new URL(form.getAttribute("action")||"",url.href);
            const field=name=>{const found=Array.from(form.elements).filter(e=>e.name===name);return found.length===1?found[0]:null;};
            if(action.origin!==url.origin||action.pathname!==url.pathname||form.method.toLowerCase()!=="post"||field("id")?.value!=="0"||field("courseid")?.value!==courseId||!field("sesskey")?.value||field("_qf__edit_category_form")?.value!=="1")throw Error("Formulario nuevo no reconocido.");
            const parent=field("parentcategory"),name=field("fullname"),submit=field("submitbutton");
            if(!parent||parent.disabled||parent.tagName!=="SELECT"||!name||name.disabled||name.value.trim()||!submit||submit.disabled)throw Error("Campos de categoría no reconocidos.");
            const existing=Array.from(parent.options).filter(o=>o.textContent.trim().toLowerCase()==="gradeflow");
            if(existing.length){message.textContent="GradeFlow ya existe. No se ha creado otra categoría. Recarga el calificador.";return;}
            if(!parent.options.length||parent.value!==parent.options[0].value||!/^[1-9]\d{0,14}$/.test(parent.value))throw Error("No se ha podido confirmar la categoría raíz.");
            if(!active||!evaluationDialog.open||token!==evaluationToken)return;
            name.value="GradeFlow";
            const payload=new FormData(form);
            payload.set("submitbutton",submit.value);
            const hidden=field("grade_item_hidden");
            if(hidden&&!hidden.disabled&&hidden.type==="checkbox")payload.set("grade_item_hidden","1");
            // Preserve all successful native form fields and send only to the same Moodle installation.
            submitted=true;message.textContent="Creando la categoría en Moodle…";
            const saved=await fetch(action.href,{method:"POST",body:new URLSearchParams(payload),credentials:"same-origin",cache:"no-store"});
            const savedURL=new URL(saved.url);
            const expected=url.pathname.replace(/category\.php$/,"index.php");
            if(!saved.ok||savedURL.origin!==url.origin||savedURL.pathname!==expected||savedURL.searchParams.get("id")!==courseId)throw Error("No se ha confirmado el guardado.");
            // Re-read the fresh creation form: the parent selector must now contain GradeFlow.
            const check=await fetch(url.href,{credentials:"same-origin",cache:"no-store"});
            const checkURL=new URL(check.url);
            if(!check.ok||checkURL.origin!==url.origin||checkURL.pathname!==url.pathname)throw Error("No se ha podido verificar la categoría.");
            const fresh=new DOMParser().parseFromString(await check.text(),"text/html");
            const parents=Array.from(fresh.querySelectorAll('form.mform select[name="parentcategory"]'));
            const found=parents.length===1?Array.from(parents[0].options).filter(o=>o.textContent.trim().toLowerCase()==="gradeflow"):[];
            if(found.length!==1)throw Error("No se ha podido verificar una categoría GradeFlow única.");
            message.textContent="Categoría GradeFlow creada y verificada. Recarga el calificador para comprobar su visibilidad y continuar con los ítems.";
            const reload=makeButton("Recargar calificador","btn btn-outline-primary btn-sm");reload.addEventListener("click",()=>location.reload());cat.append(reload);
          }catch{
            message.textContent=submitted?"No se ha podido confirmar el resultado. Recarga Moodle y comprueba si GradeFlow existe antes de repetir.":"No se ha podido preparar la creación automática. Puedes usar el formulario nativo.";
            if(!submitted)cat.append(nativeFormLink("category",null,"Abrir formulario nativo"));
          }
        });
      }
      const canPrepare=root&&root.id&&report.categoryStatus==="found";
      const pending=report.rows.filter(r=>r.status==="not-found");
      const ambiguous=report.rows.some(r=>r.status==="ambiguous");
      const rowMessages=new Map();
      const itemURL=new URL(location.href);
      itemURL.pathname=itemURL.pathname.replace(/\/report\/grader\/index\.php$/,"/edit/tree/item.php");
      itemURL.search="";itemURL.hash="";itemURL.searchParams.set("courseid",courseId);
      const norm=x=>String(x||"").normalize("NFKC").trim().toLowerCase().replace(/\s*\/\s*/g,"/").replace(/\s+/g," ");
      async function getNative(url){
        const res=await fetch(url.href,{credentials:"same-origin",cache:"no-store"});
        const actual=new URL(res.url);
        if(!res.ok||actual.origin!==url.origin||actual.pathname!==url.pathname)throw Error("Página nativa no reconocida.");
        return new DOMParser().parseFromString(await res.text(),"text/html");
      }
      async function inspectScale(){
        const response=await fetch(scaleIndex.href,{credentials:"same-origin",cache:"no-store"});
        const actual=new URL(response.url);
        if(!response.ok||actual.origin!==scaleIndex.origin||actual.pathname!==scaleIndex.pathname||actual.searchParams.get("id")!==courseId)throw Error("Página de escalas no reconocida.");
        return globalThis.GradeFlowScaleInventory.parse(new DOMParser().parseFromString(await response.text(),"text/html"));
      }
      let scaleState="checking";
      function scaleMessage(status){
        if(status==="valid")return "Escala No hecho / Hecho encontrada con las opciones correctas y en el orden esperado.";
        if(status==="missing")return "No se encuentra la escala No hecho / Hecho. Abre las escalas de Moodle y crea una escala del curso con las opciones No hecho, Hecho, en ese orden.";
        if(status==="ambiguous")return "Hay varias escalas llamadas No hecho / Hecho. Revisa las escalas en Moodle antes de crear controles.";
        if(status==="incompatible")return "La escala No hecho / Hecho no tiene exactamente las opciones No hecho, Hecho en ese orden. Revísala en Moodle.";
        return "No se ha podido comprobar la escala. Abre las escalas de Moodle y revisa permisos y opciones antes de crear controles.";
      }
      const scaleCheck=inspectScale().then(result=>result.status).catch(()=>"error").then(status=>{
        scaleState=status;if(token===evaluationToken&&evaluationDialog.open)scaleStatus.textContent=scaleMessage(status);return status;
      });
      const setupURL=new URL(itemURL.href);
      setupURL.pathname=setupURL.pathname.replace(/item\.php$/,"index.php");
      setupURL.search="";setupURL.searchParams.set("id",courseId);
      async function freshInventory(targetCode){
        const doc=await getNative(setupURL);
        const tables=doc.querySelectorAll("table#grade_edit_tree_table");
        if(tables.length!==1)throw Error("No se reconoce la tabla grade_edit_tree_table.");
        const tree=tables[0];
        const categoryName=row=>{
          const header=row.querySelector(".column-name .rowtitle");
          return norm(header?.textContent);
        };
        const wrappers=Array.from(tree.querySelectorAll("tr.category[data-category]")).filter(r=>categoryName(r)==="gradeflow");
        if(wrappers.length!==1||wrappers[0].getAttribute("data-category")!=="cg"+root.id)throw Error("Categoría GradeFlow no confirmada en configuración.");
        const target=report.rows.find(r=>r.code===targetCode);
        if(!target)throw Error("Instrumento no reconocido.");
        const items=[],seen=new Set();
        for(const row of tree.querySelectorAll("tr.item[data-parent-category]")){
          const header=row.querySelector(".column-name .rowtitle .gradeitemheader");
          if(!header)throw Error("Nombre de ítem no reconocido en configuración.");
          const name=header.getAttribute("title")||header.textContent;
          if(norm(name)!==norm(target.name))continue;
          const id=row.getAttribute("data-itemid"),parentRaw=row.getAttribute("data-parent-category");
          const parent=/^cg([1-9]\d{0,14})$/.exec(parentRaw||"")?.[1];
          if(!/^[1-9]\d{0,14}$/.test(id||"")||row.id!=="grade-item-ig"+id||!parent||seen.has(id))throw Error("Identificador o padre ambiguo: "+target.name);
          seen.add(id);
          const url=new URL(itemURL.href);
          url.searchParams.set("id",id);url.searchParams.set("gpr_type","edit");url.searchParams.set("gpr_plugin","tree");url.searchParams.set("gpr_courseid",courseId);
          items.push({title:target.name,id,url,parent});
        }
        // Inventory alone never requests item edit forms.
        return {items};
      }
      async function verifyItem(item){
        const fail=reason=>({ok:false,parent:item.parent,reason});
        if(item.parent!==root.id)return fail("categoría padre no confirmada");
        let doc;
        try{doc=await getNative(item.url);}catch{return fail("no se pudo abrir el formulario de edición");}
        const forms=Array.from(doc.querySelectorAll("form.mform")).filter(f=>f.querySelector('input[name="courseid"]')?.value===courseId&&f.querySelector('input[name="id"]')?.value===item.id);
        if(forms.length!==1)return fail("formulario de edición no reconocido");
        const f=forms[0],value=n=>f.elements.namedItem(n)?.value;
        const scale=f.querySelector('select[name="scaleid"]');
        const explicit=value("parentcategory");
        if(explicit&&/^[1-9]\d{0,14}$/.test(explicit)&&explicit!==root.id)return fail("categoría padre del formulario no coincide");
        if(value("gradetype")!=="2")return fail("tipo Escala no confirmado");
        if(norm(value("itemname"))!==norm(item.title))return fail("nombre no coincide");
        const selected=scale?.selectedOptions?.[0];
        if(!selected||norm(selected.textContent)!=="no hecho/hecho"||await scaleCheck!=="valid")return fail("escala No hecho / Hecho no confirmada");
        return {ok:true,parent:item.parent};
      }
      async function createControl(row){
        if((await inspectScale()).status!=="valid")throw Error("Escala No hecho / Hecho no verificada; comprueba las escalas antes de continuar.");
        const doc=await getNative(itemURL);
        const forms=Array.from(doc.querySelectorAll("form.mform")).filter(f=>f.querySelector('input[name="courseid"]')?.value===courseId);
        if(forms.length!==1)throw Error("Formulario de ítem no reconocido.");
        const f=forms[0],field=n=>{const es=Array.from(f.elements).filter(e=>e.name===n);return es.length===1?es[0]:null;};
        const action=new URL(f.getAttribute("action")||"",itemURL.href);
        if(action.origin!==itemURL.origin||action.pathname!==itemURL.pathname||f.method.toLowerCase()!=="post"||field("id")?.value!=="0"||field("itemtype")?.value!=="manual"||field("_qf__edit_item_form")?.value!=="1"||!field("sesskey")?.value)throw Error("No es un formulario de ítem manual nuevo.");
        const name=field("itemname"),type=field("gradetype"),scale=field("scaleid"),parent=field("parentcategory"),display=field("display"),submit=field("submitbutton");
        if(!name||name.disabled||name.value.trim()||!type||type.disabled||!scale||!parent||parent.disabled||!display||display.disabled||!submit||submit.disabled||!/^[-A-Za-z0-9._]+$/.test(row.code))throw Error("Campos de ítem no reconocidos.");
        const opts=Array.from(scale.options).filter(o=>norm(o.textContent)==="no hecho/hecho"&&/^[1-9]\d{0,14}$/.test(o.value));
        const parents=Array.from(parent.options).filter(o=>norm(o.textContent)==="gradeflow");
        if(opts.length!==1||parents.length!==1||parents[0].value!==root.id||!Array.from(type.options).some(o=>o.value==="2")||!Array.from(display.options).some(o=>o.value==="1"))throw Error("Escala o categoría padre no verificadas.");
        const payload=new FormData(f);
        payload.set("itemname",row.name);payload.set("gradetype","2");payload.set("scaleid",opts[0].value);payload.set("parentcategory",root.id);payload.set("display","1");payload.set("submitbutton",submit.value);
        payload.delete("grademax");payload.delete("grademin");
        if(token!==evaluationToken||!active||!evaluationDialog.open)throw Error("Operación cancelada.");
        const res=await fetch(action.href,{method:"POST",body:new URLSearchParams(payload),credentials:"same-origin",cache:"no-store"});
        const actual=new URL(res.url);
        if(!res.ok||actual.origin!==itemURL.origin||actual.pathname!==itemURL.pathname.replace(/item\.php$/,"index.php")||actual.searchParams.get("id")!==courseId)throw Error("Guardado no confirmado; recarga antes de repetir.");
      }

      const list=section("4. Ítems de control",report.rows.filter(r=>r.status==="found").length+" de "+report.rows.length+" encontrados por nombre y ubicación. La escala todavía no está verificada.");
      for(const row of report.rows){
        const line=create("div","gf-evaluation-item");
        const detail=row.status==="found"?"Encontrado · escala pendiente":row.status==="category-pending"?"Primero identifica la categoría GradeFlow":row.status==="ambiguous"?"Coincidencia ambigua o fuera de GradeFlow · revisar":"No aparece en el informe · comprobar antes de crear";
        const rowStatus=create("span","",detail);rowMessages.set(row.code,rowStatus);line.append(create("strong","",row.name),rowStatus);if(canPrepare&&row.status==="not-found")line.append(nativeFormLink("item",row.code,"Preparar ítem"));list.append(line);
      }
      if(canPrepare&&!ambiguous){
        const progress=create("p","","");
        const bulk=makeButton("Crear los "+pending.length+" ítems pendientes","btn btn-primary");bulk.disabled=true;bulk.hidden=!pending.length;
        const reviewAggregation=create("input");reviewAggregation.type="checkbox";reviewAggregation.setAttribute("aria-label","He revisado la agregación y comprobaré las notas oficiales después");
        const reviewLabel=create("label","gf-plan-confirm");reviewLabel.append(reviewAggregation,document.createTextNode(" He revisado la agregación en Moodle y comprobaré las notas oficiales después de crear los controles."));
        if(pending.length)list.append(reviewLabel);
        let checkingControls=false;
        function syncBulk(){bulk.disabled=checkingControls||!pending.length||scaleState!=="valid"||!reviewAggregation.checked;}
        reviewAggregation.addEventListener("change",syncBulk);
        scaleCheck.then(()=>{if(token===evaluationToken&&evaluationDialog.open)syncBulk();});
        const verify=makeButton("Verificar escalas (opcional)");list.insertBefore(verify,list.children[2]||null);
        list.insertBefore(bulk,list.children[2]||null);bulk.after(progress);
        verify.addEventListener("click",async()=>{
          if(verify.disabled||!active||!evaluationDialog.open)return;
          verify.disabled=true;checkingControls=true;syncBulk();evaluationRefresh.disabled=true;
          let count=0;
          try{
            for(const row of report.rows){
              if(token!==evaluationToken||!active||!evaluationDialog.open)break;
              const inventory=await freshInventory(row.code);
              if(inventory.items.length!==1||inventory.items[0].parent!==root.id){rowMessages.get(row.code).textContent="No encontrado o ambiguo";continue;}
              const check=await verifyItem(inventory.items[0]);
              rowMessages.get(row.code).textContent=check.ok?"Encontrado · escala verificada":"Encontrado · revisar: "+check.reason;
              if(check.ok)count++;
            }
            progress.textContent=count+"/"+report.rows.length+" escalas verificadas.";
            if(count===report.rows.length){list.querySelector("p").textContent=report.rows.length+" de "+report.rows.length+" ítems encontrados. Todas las escalas verificadas.";nextStep("Configuración completada. Ya puedes cerrar el asistente. Consulta los estados individuales en Vista RA. La edición desde GradeFlow aún no está disponible.");}
          }catch(e){progress.textContent="Verificación detenida: "+String(e.message||"error");}
          finally{verify.disabled=false;checkingControls=false;syncBulk();evaluationRefresh.disabled=false;}
        });
        bulk.addEventListener("click",async()=>{
          if(bulk.disabled||!active||!evaluationDialog.open||scaleState!=="valid"||!reviewAggregation.checked)return;
          checkingControls=true;syncBulk();
          try{scaleState=(await inspectScale()).status;}catch{scaleState="error";}
          scaleStatus.textContent=scaleMessage(scaleState);
          if(scaleState!=="valid"||!active||!evaluationDialog.open||token!==evaluationToken||!reviewAggregation.checked){checkingControls=false;syncBulk();return;}
          if(pending.length&&!confirm("Se crearán hasta "+pending.length+" ítems GF con la escala No hecho / Hecho. Moodle puede recalcular pesos y notas oficiales. Comprueba el resultado después. ¿Continuar?")){checkingControls=false;syncBulk();return;}
          bulk.disabled=true;verify.disabled=true;evaluationRefresh.disabled=true;
          let created=0,foundCount=0;
          try{
            for(const row of report.rows){
              if(token!==evaluationToken||!active||!evaluationDialog.open)break;
              const status=rowMessages.get(row.code);
              progress.textContent="Comprobando "+row.name+"…";
              let inventory=await freshInventory(row.code);
              let matches=inventory.items.filter(i=>norm(i.title)===norm(row.name));
              if(matches.length>1||matches.length===1&&matches[0].parent!==root.id)throw Error("Coincidencia ambigua: "+row.name);
              
              if(!matches.length){
                if(row.status!=="not-found")throw Error("Un ítem existente ya no está visible: "+row.name);
                status.textContent="Creando…";
                await createControl(row);
                inventory=await freshInventory(row.code);
                matches=inventory.items.filter(i=>norm(i.title)===norm(row.name));
                if(matches.length!==1||matches[0].parent!==root.id)throw Error("Creación no verificada: "+row.name);
                created++;
              }
              foundCount++;
              status.textContent="Encontrado · escala no revisada";
              progress.textContent=created+" creados · "+foundCount+"/"+report.rows.length+" encontrados.";
            }
            if(token===evaluationToken&&evaluationDialog.open){progress.textContent=created+" creados · "+foundCount+"/"+report.rows.length+" encontrados. Recarga el calificador.";if(foundCount===report.rows.length){bulk.hidden=true;list.querySelector("p").textContent=foundCount+" de "+report.rows.length+" ítems encontrados. Escalas pendientes de revisión.";nextStep("Todos los ítems están creados. Recarga el calificador para actualizar la vista o verifica las escalas si lo deseas.");}}
          }catch(e){progress.textContent=created+" creados · "+foundCount+" encontrados. Proceso detenido: "+String(e.message||"error")+". Recarga antes de repetir.";}
          finally{evaluationRefresh.disabled=false;verify.disabled=false;const reload=makeButton("Recargar calificador");reload.addEventListener("click",()=>location.reload());progress.after(reload);}
        });
      }
      const navs=Array.from(document.querySelectorAll('a[href]')).filter(a=>{
        try{const u=new URL(a.href,location.href);return u.origin===location.origin&&u.pathname===location.pathname.replace(/\/report\/grader\/index\.php$/,"/edit/tree/index.php")&&u.searchParams.get("id")===courseId&&[...u.searchParams.keys()].every(k=>k==="id");}catch{return false;}
      });
      const setup=section("5. Siguiente paso","");
      function nextStep(text){setup.querySelector("p").textContent=text;}
      if(report.categoryStatus==="not-found")nextStep("Pulsa Crear categoría GradeFlow. Después recarga el calificador para crear los ítems.");
      else if(!canPrepare||ambiguous)nextStep("Revisa las coincidencias ambiguas o la categoría en la configuración de calificaciones. No se crearán duplicados.");
      else if(pending.length)nextStep("Pulsa Crear los "+pending.length+" ítems pendientes. Cuando termine, recarga el calificador y verifica las escalas si lo deseas.");
      else nextStep("Todos los ítems están creados. Puedes verificar las escalas o cerrar el asistente. Consulta los estados individuales en Vista RA. La edición desde GradeFlow aún no está disponible.");
      const doneButton=makeButton("Cerrar asistente");doneButton.addEventListener("click",()=>evaluationDialog.close());if(canPrepare&&!ambiguous&&!pending.length)setup.append(doneButton);
      if(navs.length){const link=create("a","btn btn-outline-secondary","Abrir configuración de calificaciones");link.href=navs[0].href;link.target="_blank";link.rel="noopener noreferrer";setup.append(link);}
    }catch{if(token===evaluationToken)evaluationResult.replaceChildren(create("p","","No se ha podido comprobar el control de evaluación de forma segura."));}
  }
  evaluationButton.addEventListener("click",()=>{if(active&&curriculumKey&&!evaluationDialog.open){appearance.open=false;evaluationDialog.showModal();renderEvaluation();}});
  evaluationRefresh.addEventListener("click",renderEvaluation);
  evaluationClose.addEventListener("click",()=>evaluationDialog.close());
  evaluationDialog.addEventListener("close",()=>{evaluationToken++;evaluationResult.replaceChildren();});
  const finishEvaluation=makeButton("Finalizar evaluación");
  const finishDialog=create("dialog","gf-curriculum-dialog");
  const finishBody=create("div","");
  const finishClose=makeButton("Cerrar");
  finishDialog.append(create("h2","","Finalizar evaluación de una categoría"),create("p","","Abre el ítem de control GF correspondiente. Los estados se editan y guardan exclusivamente mediante Moodle."),finishBody,finishClose);
  document.body.append(finishDialog);
  finishClose.addEventListener("click",()=>finishDialog.close());
  async function openFinishEvaluation(onlyCode=null,mode="finish"){
    if(!active||!curriculumKey||finishDialog.open)return;
    appearance.open=false;finishDialog.querySelector("h2").textContent=mode==="exceptions"?"Definir excepciones"+(onlyCode?" · "+onlyCode:""):"Finalizar evaluación"+(onlyCode?" · "+onlyCode:"");finishBody.replaceChildren(create("p","","Comprobando categorías…"));finishDialog.showModal();
    try{
      const data=await courseConfigGet(curriculumKey);
      if(!finishDialog.open||!active)return;
      const model=curriculum.validate(data[curriculumKey]?.rows);
      const grid=raLogicalGrid();
      if(!model.ok||!grid)throw Error("Guarda primero el modelo curricular y despliega las categorías.");
      const controls=evaluationColumns(grid,model.rows);
      const base=new URL(location.href);
      base.pathname=base.pathname.replace(/\/report\/grader\/index\.php$/,"/edit/tree/index.php");base.search="";base.hash="";base.searchParams.set("id",courseId);
      const response=await fetch(base.href,{credentials:"same-origin",cache:"no-store"});
      if(!response.ok||new URL(response.url).origin!==base.origin||new URL(response.url).pathname!==base.pathname)throw Error("No se pudo consultar la configuración de calificaciones.");
      const doc=new DOMParser().parseFromString(await response.text(),"text/html"),tree=doc.querySelector("table#grade_edit_tree_table");
      if(!tree||doc.querySelectorAll("table#grade_edit_tree_table").length!==1)throw Error("No se reconoce la configuración.");
      const norm=x=>String(x||"").trim().toLowerCase();
      const wrappers=Array.from(tree.querySelectorAll("tr.category[data-category]")).filter(r=>norm(r.querySelector(".column-name .rowtitle")?.textContent)==="gradeflow");
      if(wrappers.length!==1)throw Error("Configura primero una única categoría GradeFlow.");
      const parent=wrappers[0].getAttribute("data-category");
      const items=Array.from(tree.querySelectorAll("tr.item[data-parent-category]"));
      if(!finishDialog.open||!active)return;
      finishBody.replaceChildren();
      for(const code of [...new Set(model.rows.map(r=>r.instrument))].filter(c=>!onlyCode||c===onlyCode)){
        const line=create("div","gf-evaluation-item");
        const matches=items.filter(r=>norm(r.querySelector(".column-name .rowtitle .gradeitemheader")?.textContent)==="gf-"+norm(code));
        line.append(create("strong","",code));
        const item=matches.length===1?matches[0]:null,id=item?.getAttribute("data-itemid");
        if(!item||item.getAttribute("data-parent-category")!==parent||!id||!/^[1-9]\d{0,14}$/.test(id)||item.id!=="grade-item-ig"+id||!controls.has(code)){line.append(create("span","","Control no disponible · revisa el asistente"));finishBody.append(line);continue;}
        const url=new URL(location.href);url.pathname=url.pathname.replace(/\/report\/grader\/index\.php$/,"/report/singleview/index.php");url.search="";url.hash="";
        url.searchParams.set("id",courseId);url.searchParams.set("item","grade");url.searchParams.set("itemid",id);
        const fragment=new URLSearchParams({"gf-evaluation":"1",course:courseId,item:id,code,mode});url.hash=fragment.toString();
        const link=create("a","btn btn-outline-primary btn-sm","Abrir Vista Simple de Moodle");link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";line.append(link);finishBody.append(line);
      }
      const steps=create("ol","");
      for(const instruction of ["Abre la Vista Simple del control GF y comprueba el grupo y el ítem seleccionado.","Activa el modo de edición de Moodle.",...(mode==="exceptions"?["Cambia únicamente los estados de los alumnos que necesiten una excepción."]:["Para cambios individuales, selecciona Hecho o No hecho.","Para muchos alumnos: Acciones → Inserción masiva de calificaciones. Selecciona Calificaciones vacías para conservar los estados existentes; Todas las calificaciones sustituye también las excepciones. En la escala No hecho / Hecho verificada en Aules, introduce 2 para Hecho o 1 para No hecho. Comprueba el ítem, el grupo y el alcance antes de guardar. La inserción masiva puede descartar cambios individuales no guardados."]),"Guarda los cambios con el botón nativo de Moodle.","Vuelve a este calificador y recárgalo para actualizar las vistas SA y RA."])steps.append(create("li","",instruction));
      finishBody.append(steps);
      const reload=makeButton("Recargar calificador");reload.addEventListener("click",()=>location.reload());finishBody.append(reload);
    }catch(e){if(finishDialog.open)finishBody.replaceChildren(create("p","",String(e.message||"No se pudo preparar la evaluación.")));}
  }
  finishEvaluation.addEventListener("click",()=>openFinishEvaluation());
  const rulesButton=makeButton("Reglas de evaluación");
  const rulesDialog=create("dialog","gf-curriculum-dialog");
  const capRA=create("input");capRA.type="checkbox";
  const capLabel=create("label",""," Limitar la nota a 4 si algún RA completamente evaluado está suspenso");
  capLabel.prepend(capRA);
  const rulesStatus=create("p","","");
  const rulesSave=makeButton("Guardar reglas","btn btn-primary");
  const rulesClose=makeButton("Cerrar");
  rulesDialog.append(create("h2","","Reglas de evaluación del curso"),create("p","","La nota se calcula sobre el peso evaluado. Se trunca entre 4 y menos de 5 y se redondea en los demás casos. Estas reglas solo afectan a las estimaciones de GradeFlow."),capLabel,create("p","","Un RA pendiente o sin todas sus notas comparables no activa el límite. La regla es opcional y se guarda en GF-CONFIG."),rulesStatus,rulesSave,rulesClose);
  document.body.append(rulesDialog);
  let rulesBusy=false;
  rulesClose.addEventListener("click",()=>rulesDialog.close());
  rulesButton.addEventListener("click",async()=>{
    if(!active||!curriculumKey||rulesDialog.open||rulesBusy)return;
    appearance.open=false;rulesSave.disabled=true;capRA.disabled=true;rulesStatus.textContent="Leyendo reglas de Moodle…";rulesDialog.showModal();
    try{
      const snapshot=await courseConfigSnapshot();
      if(!rulesDialog.open||!active)return;
      if(!snapshot.remote){rulesStatus.textContent="Guarda primero un modelo RA válido en Moodle.";return;}
      capRA.checked=snapshot.decoded.evaluation.capFailedRA===true;
      capRA.disabled=false;rulesSave.disabled=false;rulesStatus.textContent="Configuración compartida del curso.";
    }catch{rulesStatus.textContent="No se han podido leer las reglas. Recarga el calificador.";}
  });
  rulesSave.addEventListener("click",async()=>{
    if(rulesBusy||rulesSave.disabled||!active||!rulesDialog.open)return;
    rulesBusy=true;rulesSave.disabled=true;capRA.disabled=true;
    try{
      if(!(await courseConfigSnapshot()).remote)throw Error("GF-CONFIG no disponible.");
      await courseConfigSet({[rulesKey]:{capFailedRA:capRA.checked}});
      rulesStatus.textContent="Reglas guardadas y verificadas en Moodle.";
      if(!raDialog.hidden)renderRA();
    }catch(e){rulesStatus.textContent="No se han podido guardar las reglas. "+String(e.message||"");}
    finally{rulesBusy=false;rulesSave.disabled=false;capRA.disabled=false;}
  });
  const configButton=makeButton("Configuración en Moodle");
  const configIndicator=makeButton("⚙","btn btn-outline-secondary gf-settings-button");
  const configDot=create("span","gf-settings-dot");configDot.hidden=true;configDot.setAttribute("aria-hidden","true");configIndicator.append(configDot);
  configIndicator.title="Configuración de GradeFlow";configIndicator.setAttribute("aria-label",configIndicator.title);
  let settingsAttention=false,recommendationAttention=false;
  function refreshSettingsIndicator(){
    configDot.hidden=!settingsAttention&&!recommendationAttention;
    configDot.classList.toggle("gf-settings-dot-warning",!settingsAttention&&recommendationAttention);
    configIndicator.title="Configuración de GradeFlow"+(settingsAttention?" — requiere revisión":recommendationAttention?" — recomendación por revisar":"");
    configIndicator.setAttribute("aria-label",configIndicator.title);
  }
  function setSettingsAttention(required){settingsAttention=required;refreshSettingsIndicator();}
  function setRecommendationAttention(required){recommendationAttention=required;refreshSettingsIndicator();}
  function finalizedVisibleCodes(model){
    const grid=raLogicalGrid(),done=new Set();if(!grid)return done;
    const controls=evaluationColumns(grid,model.rows);
    const rows=new Map();
    for(const entry of grid.entries){if(!entry.cell.parentElement?.matches("tr.userrow"))continue;if(!rows.has(entry.row))rows.set(entry.row,[]);rows.get(entry.row).push(entry);}
    for(const [code,head] of controls)for(const entries of rows.values()){
      const cell=entries.find(e=>e.start===head.start&&e.end===head.end)?.cell;
      if(evaluationCellState(cell,head.cell)==="done"){done.add(code);break;}
    }
    return done;
  }
  const configDialog=create("dialog","gf-curriculum-dialog");
  const configStatus=create("p","","");
  const configDetails=create("div","");
  const configCheck=makeButton("Comprobar configuración");

  const configUpgrade=makeButton("Actualizar formato en Moodle","btn btn-primary");
  const configClose=makeButton("Cerrar");
  const configReload=makeButton("Recargar calificador");configReload.hidden=true;
  configDialog.append(create("h2","","Estado de GradeFlow"),configStatus,configDetails,configCheck,configUpgrade,configReload,configClose);
  document.body.append(configDialog);
  configClose.addEventListener("click",()=>configDialog.close());
  configReload.addEventListener("click",()=>location.reload());
  let configBusy=false,diagnosticToken=0;
  function showConfigState(text){
    if(text==="error de comprobación"||text==="actualización pendiente")setSettingsAttention(true);
    else if(text==="configurado"||text==="sin configurar"||text==="recargar")setSettingsAttention(false);
  }
  async function checkConfig(action="check",background=false){
    if(configBusy||!curriculumKey||(!background&&(!configDialog.open||!active)))return;
    const token=++diagnosticToken;
    configBusy=true;configCheck.disabled=true;configUpgrade.hidden=true;configReload.hidden=true;
    configDetails.replaceChildren();
    showConfigState("comprobando…");
    try{
      const store=globalThis.GradeFlowConfigStore,client=store.client(location.href,courseId);
      const existing=await client.read();
      const line=t=>configDetails.append(create("p","",t));
      line("Extensión instalada: "+store.VERSION+" · Revisión de configuración: "+store.REVISION);
      if(existing.exists){
        const report=store.inspectConfig(existing.raw,null,curriculum,core),d=report.decoded;
        const codes=[...new Set(d.curriculum.rows.map(r=>r.instrument))];
        const candidates=gradeItemCandidates();
        const available=new Set(curriculum.bindings(d.curriculum.rows,candidates,d.curriculum.bindings).filter(b=>b.available).map(b=>b.code));
        const issues=globalThis.GradeFlowEvaluation.linkIssues(d.curriculum.rows,d.curriculum.bindings,available),valid=codes.length-issues.length;
        if(issues.length)line(explainLinkIssues(issues)+". Revisa Configuración de GradeFlow → Moodle.");
        line("Fuente: Moodle (GF-CONFIG). "+d.curriculum.rows.length+" relaciones · "+valid+"/"+codes.length+" vínculos comprobados en el informe actual.");
        line(report.meta?"Último guardado: "+report.meta.updatedWith+" · "+report.meta.updatedAt+" · Revisión "+report.meta.revision:"Configuración anterior sin metadatos de versión.");
        line("Persistencia: exclusivamente Moodle. Esta versión no usa almacenamiento local de la extensión.");
        line("La lectura correcta de GF-CONFIG permite recuperar la configuración en otro navegador con permisos. No certifica los estados individuales ni la visibilidad efectiva del alumnado.");
        configStatus.textContent=report.needsUpdate?"Actualización de formato disponible. Conserva los valores de Moodle.":valid<codes.length?"Configuración compatible; revisa los vínculos pendientes.":"Configuración de Moodle compatible y vínculos reconocidos.";
        setSettingsAttention(report.needsUpdate||globalThis.GradeFlowEvaluation.needsLinkAttention(issues,finalizedVisibleCodes(d.curriculum)));
        configUpgrade.hidden=!report.needsUpdate;
        if(action==="upgrade"){
          if(!report.needsUpdate)return;
          if(!confirm("¿Actualizar únicamente el formato de GF-CONFIG conservando los valores de Moodle?"))return;
          if(!active||!configDialog.open||token!==diagnosticToken)return;
          const raw=store.stamp(existing.raw,existing.raw,curriculum,core);
          const job=configWriteQueue.then(()=>client.update(raw,existing.raw));configWriteQueue=job.catch(()=>{});
          await job;configSnapshotPromise=null;
          configStatus.textContent="Formato actualizado y verificado en Moodle. Recarga para comprobar de nuevo.";configUpgrade.hidden=true;configReload.hidden=false;showConfigState("recargar");
        }
      }else{
        configStatus.textContent="No hay GF-CONFIG. Crea la categoría GradeFlow desde Control de evaluación y guarda un modelo válido desde Modelo RA, o importa una copia JSON. No se guarda configuración en el navegador.";
        showConfigState("sin configurar");
      }
    }catch(e){configStatus.textContent=String(e.message||"No se pudo comprobar GF-CONFIG.")+" No se ha confirmado ningún cambio.";showConfigState("error de comprobación");}
    finally{configBusy=false;configCheck.disabled=false;}
  }
  function openConfig(){if(!active||!curriculumKey||configDialog.open)return;appearance.open=false;configDialog.showModal();checkConfig();}
  configButton.addEventListener("click",openConfig);configIndicator.addEventListener("click",()=>{appearance.open=false;openCurriculum(settingsAttention||recommendationAttention?"Moodle":"General");});
  configCheck.addEventListener("click",()=>checkConfig());
  configUpgrade.addEventListener("click",()=>checkConfig("upgrade"));
  const backupButton=makeButton("Copias JSON");
  const backupDialog=create("dialog","gf-curriculum-dialog");
  const backupStatus=create("p","","");
  const backupExport=makeButton("Exportar configuración JSON");
  const backupImport=makeButton("Seleccionar archivo JSON");
  const backupApply=makeButton("Importar en Moodle","btn btn-primary");backupApply.hidden=true;
  const backupClose=makeButton("Cerrar");
  const backupFile=create("input");backupFile.type="file";backupFile.accept=".json,application/json";backupFile.hidden=true;
  const backupPreview=create("div","");
  backupDialog.append(create("h2","","Copias de configuración JSON"),create("p","","Exporta o reutiliza el modelo curricular, vínculos, reglas y apariencia. No incluye notas ni estados individuales. La importación sustituye únicamente GF-CONFIG tras revisar y confirmar."),backupStatus,backupExport,backupImport,backupFile,backupPreview,backupApply,backupClose);
  document.body.append(backupDialog);
  let backupDraft=null,backupBusy=false,backupToken=0;
  const backupSource=()=>({origin:location.origin,path:location.pathname,course:courseId});
  function resetBackup(){backupToken++;backupDraft=null;backupApply.hidden=true;backupPreview.replaceChildren();backupFile.value="";}
  backupClose.addEventListener("click",()=>backupDialog.close());
  backupDialog.addEventListener("close",resetBackup);
  backupButton.addEventListener("click",()=>{
    if(!active||!curriculumKey||backupDialog.open||backupBusy)return;
    appearance.open=false;resetBackup();backupStatus.textContent="Selecciona una operación.";backupDialog.showModal();
  });
  backupExport.addEventListener("click",async()=>{
    if(backupBusy||!active||!backupDialog.open)return;
    backupBusy=true;backupExport.disabled=true;
    try{
      const store=globalThis.GradeFlowConfigStore,client=store.client(location.href,courseId),found=await client.read();
      if(!found.exists)throw Error("Guarda primero un modelo RA válido en Moodle.");
      const text=store.exportBackup(found.raw,backupSource(),curriculum,core);
      if(!backupDialog.open||!active)return;
      const objectURL=URL.createObjectURL(new Blob([text],{type:"application/json"}));
      const link=create("a");link.href=objectURL;link.download="gradeflow-curso-"+courseId+".json";
      document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(objectURL),1000);
      backupStatus.textContent="Copia JSON preparada desde la configuración actual de Moodle.";
    }catch(e){backupStatus.textContent=String(e.message||"No se pudo exportar.");}
    finally{backupBusy=false;backupExport.disabled=false;}
  });
  backupImport.addEventListener("click",()=>{if(!backupBusy&&active&&backupDialog.open)backupFile.click();});
  backupFile.addEventListener("change",async()=>{
    const file=backupFile.files?.[0];resetBackup();if(!file||backupBusy)return;
    const token=backupToken;
    try{
      if(file.size>262144)throw Error("Archivo demasiado grande (máximo 256 KiB).");
      const store=globalThis.GradeFlowConfigStore;
      const result=store.importBackup(await file.text(),backupSource(),gradeItemCandidates(),curriculum,core);
      if(token!==backupToken||!backupDialog.open||!active)return;
      const client=store.client(location.href,courseId),found=await client.read();
      if(token!==backupToken||!backupDialog.open||!active)return;
      backupDraft={result,found};
      backupPreview.append(create("p","",result.same?"Copia del mismo curso. Se conservan únicamente los vínculos cuyo ID y código coinciden.":"Copia de otro curso. Se descartan los IDs de origen y se proponen coincidencias únicas de código en este curso."),create("p","",result.config.curriculum.rows.length+" relaciones · "+result.linked+"/"+result.total+" instrumentos vinculados · pesos 100%."),create("p","",found.exists?"Se sustituirá la configuración GF-CONFIG existente. Exporta una copia antes si deseas conservarla.":"Se creará GF-CONFIG dentro de la categoría GradeFlow existente."),create("p","","También se importarán las reglas de evaluación y la apariencia. Los controles GF, las notas y las categorías existentes no se modificarán."));
      const missing=[...new Set(result.config.curriculum.rows.map(r=>r.instrument))].filter(code=>!result.config.curriculum.bindings[code]);
      if(missing.length)backupPreview.append(create("p","","Sin vínculo: "+missing.join(", ")+". Revisa Modelo RA después de importar."));
      backupStatus.textContent="Archivo válido. Revisa antes de importar.";backupApply.hidden=false;
    }catch(e){if(token===backupToken)backupStatus.textContent=String(e.message||"No se pudo leer la copia.");}
  });
  backupApply.addEventListener("click",async()=>{
    if(backupBusy||!backupDraft||!backupDialog.open||!active)return;
    if(!confirm("¿Importar el modelo, vínculos, reglas y apariencia en GF-CONFIG? No se modificarán notas ni estados individuales."))return;
    const draft=backupDraft;
    backupBusy=true;backupApply.disabled=true;backupImport.disabled=true;backupExport.disabled=true;
    const job=configWriteQueue.then(async()=>{
      if(!active||!backupDialog.open||draft!==backupDraft)throw Error("Importación cancelada.");
      const store=globalThis.GradeFlowConfigStore,client=store.client(location.href,courseId),d=draft.result.config;
      const raw=store.stamp(store.encode(d.curriculum,d.evaluation.assumeScale010,d.appearance,curriculum,core,d.evaluation),draft.found.raw,curriculum,core);
      if(draft.found.exists)await client.update(raw,draft.found.raw);
      else await client.create(raw);
      configSnapshotPromise=null;
    });
    configWriteQueue=job.catch(()=>{});
    try{
      await job;resetBackup();backupStatus.textContent="Configuración importada y verificada en Moodle. Recarga el calificador y revisa los vínculos y el asistente de evaluación.";
      const reload=makeButton("Recargar calificador");reload.addEventListener("click",()=>location.reload());backupPreview.append(reload);
    }catch(e){configSnapshotPromise=null;backupStatus.textContent=String(e.message||"No se pudo importar.")+" Comprueba Moodle antes de repetir.";resetBackup();}
    finally{backupBusy=false;backupApply.disabled=false;backupImport.disabled=false;backupExport.disabled=false;}
  });
  function specialist(panel,button,description){
    const wrapper=create("div","gf-config-specialist"),launch=makeButton(button.textContent);
    launch.addEventListener("click",()=>{if(!canCloseModel())return;curriculumDialog.close();button.click();});
    wrapper.append(create("p","",description),launch);panel.append(wrapper);
  }
  const reviewStructure=makeButton("Revisar estructura Moodle");
  reviewStructure.addEventListener("click",()=>selectConfigTab("Moodle"));
  configOverview.append(create("p","","Importa Excel desde Modelo RA y revisa las categorías sin salir de la configuración."),reviewStructure);
  const advancedPlanning=disclosure("Planificación avanzada");specialist(advancedPlanning,initButton,"Consulta alternativa del modelo guardado.");adaptationPanel.append(advancedPlanning);
  specialist(evaluationSection,evaluationButton,"Comprobar la categoría GradeFlow y los controles GF.");
  specialist(evaluationSection,rulesButton,"Configurar las reglas de cálculo de las notas orientativas.");
  specialist(maintenanceSection,configButton,"Consultar el estado y la versión de GF-CONFIG.");
  specialist(maintenanceSection,backupButton,"Exportar o importar una copia JSON de configuración.");
  appearanceSection.append(create("h3","","Preferencias visuales"),titleMode,colorMode,totalMode,subColors,colorPanel,save,savedStatus);
  appearancePanel.append(finishEvaluation);

  appearance.append(appearanceSummary, appearancePanel);
  tools.append(label, groupSlot, nav, count, density, email, expand, raViewButton, appearance, filters, configIndicator);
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
  const wrappedCategoryTitles = new Map();
  function wrapCategoryTitle(cell) {
    if(wrappedCategoryTitles.has(cell)) return;
    const wrappers=[];
    for(const node of Array.from(cell.childNodes)) {
      if(node.nodeType!==Node.TEXT_NODE || !node.nodeValue.trim()) continue;
      const span=create("span","gf-direct-category-title");
      node.before(span);span.append(node);wrappers.push(span);
    }
    if(wrappers.length)wrappedCategoryTitles.set(cell,wrappers);
  }
  function unwrapCategoryTitle(cell) {
    for(const span of wrappedCategoryTitles.get(cell)||[]) span.replaceWith(...span.childNodes);
    wrappedCategoryTitles.delete(cell);
  }
  function updateFoldHeaderWidths() {
    for(const [cell,control] of collapseControls) {
      if(cell.classList.contains("gf-folded-root")) continue;
      const style=getComputedStyle(cell);
      const integrated=integratedMenus.get(cell);
      const menu=integrated?.trigger || cell.querySelector(".action-menu,.dropdown-toggle,.cellmenubtn");
      // Reserve space for native fallback controls and inline gaps.
      const menuWidth=menu && (!integrated||cell.matches("th.category")) ? Math.max(24,menu.getBoundingClientRect().width) : 0;
      const available=cell.clientWidth-parseFloat(style.paddingLeft||0)-parseFloat(style.paddingRight||0)-control.offsetWidth-menuWidth-20;
      // Bound the text box independently of the table's intrinsic sizing.
      cell.style.setProperty("--gf-title-available",Math.max(0,available-8)+"px");
    }
  }
  window.addEventListener("resize",()=>{if(active) updateFoldHeaderWidths();});
  const collapsed = new Set();
  const collapseControls = new Map();
  function collapseGroups(grid) {
    if(!grid) return [];
    const cats=grid.entries.filter(e=>e.cell.matches("th.category")).map(e=>({...e,label:core.parseLabel(headerLabel(e.cell))}));
    const leaves=grid.entries.filter(e=>e.cell.parentElement.classList.contains("heading") && e.end-e.start===1 && !e.cell.matches(".user,.userfield,.c0,.topleft")).map(e=>({...e,label:core.parseLabel(headerLabel(e.cell)),total:/^Total\b/i.test(headerLabel(e.cell))}));
    return core.collapsibleGroups(core.hierarchy(cats,leaves)).filter(g=>visibleCell(g.total.cell));
  }
  function syncCollapseControls(groups) {
    const wanted=new Set(groups.map(g=>g.root.cell));
    for(const [cell,control] of collapseControls) {
      if(!wanted.has(cell)) {unwrapCategoryTitle(cell);cell.style.removeProperty("--gf-title-available");control.remove();cell.classList.remove("gf-collapsed-category");collapseControls.delete(cell);collapsed.delete(cell);}
    }
    for(const {root} of groups) {
      const cell=root.cell;
      wrapCategoryTitle(cell);
      let control=collapseControls.get(cell);
      if(!control) {
        control=makeButton("","gf-collapse");
        control.addEventListener("click",event=>{
          event.preventDefault();event.stopPropagation();
          if(!active)return;
          if(collapsed.has(cell)) collapsed.delete(cell);else collapsed.add(cell);
          applyColumns();
        });
        cell.prepend(control);collapseControls.set(cell,control);
      }
      const folded=collapsed.has(cell);
      const caption=folded?"+ "+root.label.code:"−";
      if(control.textContent!==caption)control.textContent=caption;
      control.setAttribute("aria-expanded",String(!folded));
      control.setAttribute("aria-label",folded?"Desplegar categoría":"Plegar categoría");
      control.title=control.getAttribute("aria-label");
      cell.classList.toggle("gf-collapsed-category",folded);
    }
  }
  function restoreCollapseControls() {
    for(const [cell,control] of collapseControls){unwrapCategoryTitle(cell);cell.style.removeProperty("--gf-title-available");control.remove();cell.classList.remove("gf-collapsed-category");}
    collapseControls.clear();collapsed.clear();
  }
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
    const title=cell.querySelector(".gradeitemheader,.categoryname");
    if(title)return title.textContent.replace(/^x̄\s*/,"").trim();
    const clone=cell.cloneNode(true);
    clone.querySelectorAll(".gf-collapse,.gf-total-symbol").forEach(n=>n.remove());
    return clone.textContent.trim();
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
  const foldedStyled=new Set();
  function restoreColumns() {
    for(const cell of collapseControls.keys()) cell.style.removeProperty("--gf-title-available");
    for(const cell of foldedStyled)cell.classList.remove("gf-folded-slot","gf-folded-root");
    foldedStyled.clear();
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
    const editing=!!table.querySelector("tr.userrow input,tr.userrow select,tr.userrow textarea");
    const groups=active && !editing ? collapseGroups(grid) : [];
    syncCollapseControls(groups);
    if (!grid || editing) return;
    const redundant = redundantColumns(grid);
    const folded=groups.filter(g=>collapsed.has(g.root.cell) && (!target || target.cell===g.root.cell || target.end<=g.root.start || target.start>=g.root.end));
    const foldedColumns=new Set();
    const foldedTotals=new Set(folded.map(g=>g.total.start));
    for(const {root,total} of folded) for(let i=root.start;i<root.end;i++) if(i!==total.start) foldedColumns.add(i);
    if (!hideEmail && !focusCell && !redundant.size && !foldedColumns.size) {updateFoldHeaderWidths();return;}
    const keep = Array.from({length:grid.width}, (_, i) =>
      (!focusCell || (i >= target.start && i < target.end) ||
        identity.some(e => i >= e.start && i < e.end)) &&
      (!hideEmail || !mail.some(e => i >= e.start && i < e.end)) && !redundant.has(i) && !foldedColumns.has(i));
    for (const {cell,start,end} of grid.entries) {
      const n = keep.slice(start,end).filter(Boolean).length;
      if(n===1 && keep.slice(start,end).some((v,i)=>v&&foldedTotals.has(start+i))) {
        cell.classList.add("gf-folded-slot");
        if(folded.some(g=>g.root.cell===cell)) cell.classList.add("gf-folded-root");
        foldedStyled.add(cell);
      }
      if (n === end-start) continue;
      changed.set(cell, cell.getAttribute("colspan"));
      if (!n) cell.classList.add("gf-column-hidden");
      else cell.colSpan = n;
    }
    updateFoldHeaderWidths();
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
  // Contextual category controls are local UI only, restored on deactivation.
  let categoryEvaluationRevision=0;
  function clearCategoryEvaluation(){
    categoryEvaluationRevision++;
    for(const node of table.querySelectorAll(".gf-category-evaluation-ui"))node.remove();
  }
  async function decorateCategoryEvaluation(){
    const revision=++categoryEvaluationRevision;
    if(!curriculumKey||!active||table.querySelector("tr.userrow input,tr.userrow select,tr.userrow textarea"))return;
    try{
      const data=await courseConfigGet(curriculumKey);
      if(!active||revision!==categoryEvaluationRevision)return;
      const model=curriculum.validate(data[curriculumKey]?.rows),grid=raLogicalGrid();
      if(!model.ok||!grid)return;
      const controls=evaluationColumns(grid,model.rows),candidates=gradeItemCandidates();
      const links=curriculum.bindings(model.rows,candidates,data[curriculumKey]?.bindings||{});
      for(const binding of links){
        if(!binding.available||!controls.has(binding.code)||links.filter(b=>b.id===binding.id).length!==1)continue;
        const candidate=candidates.find(c=>c.id===binding.id),cell=candidate?.category;
        if(!cell||cell.querySelector(".gf-category-evaluation-ui"))continue;
        const trigger=cell.querySelector('button[data-type="category"][data-id]');
        const menu=trigger?.closest(".dropdown")?.querySelector(":scope > .dropdown-menu");
        if(!menu)continue;
        const head=controls.get(binding.code);
        const divider=create("div","dropdown-divider gf-category-evaluation-ui");menu.append(divider);
        for(const [mode,label] of [["finish","Finalizar evaluación"],["exceptions","Definir excepciones"]]){
          const action=create("button","dropdown-item gf-category-evaluation-ui",label);
          action.type="button";action.setAttribute("role","menuitem");
          action.addEventListener("click",()=>openFinishEvaluation(binding.code,mode));
          menu.append(action);
        }
        let done=0,pending=0,unknown=0;
        for(const row of table.querySelectorAll("tr.userrow")){
          const entry=grid.entries.find(e=>e.cell.parentElement===row&&e.start===head.start&&e.end===head.end);
          const state=evaluationCellState(entry?.cell,head.cell);
          if(state==="done")done++;else if(state==="pending")pending++;else unknown++;
        }
        const total=done+pending+unknown;
        const state=!total||unknown===total?"unknown":done===total?"done":done===0&&unknown===0?"pending":"partial";
        const dot=create("span","gf-category-evaluation-ui gf-eval-dot gf-eval-dot-"+state);
        dot.title=(state==="done"?"Evaluación finalizada":state==="partial"?"Evaluación parcial o con excepciones":state==="pending"?"Evaluación pendiente":"Sin estado de evaluación")+" · Página actual: "+done+" evaluados, "+pending+" pendientes, "+unknown+" sin estado";
        dot.setAttribute("role","img");dot.setAttribute("aria-label",dot.title);
        // Adjacent to the native menu, never inside the title text.
        trigger.parentElement.after(dot);
      }
    }catch{}
  }
  function restoreMenus() {
    clearCategoryEvaluation();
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
      if(cell.matches(".user,.userfield,.topleft,.c0,.gf-folded-root")) continue;
      if(cell.matches(".gf-total-header") && !cell.matches(".gf-total-compact")) continue;
      const isGrade=cell.parentElement.classList.contains("userrow");
      const candidates=Array.from(cell.querySelectorAll('button.cellmenubtn, [data-bs-toggle="dropdown"], [data-toggle="dropdown"], a[data-action="toggle"], button[data-action="toggle"], [role="button"][aria-haspopup="true"], [aria-haspopup="menu"][data-action], .action-menu .dropdown-toggle, .action-menu [data-toggle="dropdown"], .action-menu [data-bs-toggle="dropdown"]')).filter(t=>!t.closest(".dropdown-menu") && t.closest("td,th")===cell && !t.matches(".gf-collapse"));
      // A native action-menu wrapper and its actual interactive trigger may
      // both match. Prefer the actual interactive descendant, not the wrapper.
      const triggers=candidates.filter(t=>!candidates.some(other=>other!==t && t.contains(other) && other.matches("a,button,[role=button]")));
      if(triggers.length!==1) continue;
      const trigger=triggers[0];
      const upper=upperTotals.get(cell);
      if(upper && cell.matches(".gf-total-compact")) {
        const marker=cell.querySelector(":scope > .gf-total-symbol");
        if(marker) upper.append(marker);
      }
      const target=cell.matches(".gf-total-compact") ? (upper?.querySelector(".gf-total-symbol") || cell.querySelector(".gf-total-symbol")) : isGrade ? cell.querySelector(".gradevalue") : cell.querySelector(".gradeitemheader,.categoryname,.gradeitemname,.gf-direct-category-title") || (cell.matches("th.category") ? cell : null);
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
      if(!cell.matches("th.category"))trigger.classList.add("gf-native-menu-hidden");
      if(majorCategory) cell.classList.add("gf-major-menu-integrated");
      integratedMenus.set(cell,{target:surface,trigger,attrs,open,key});
    }
  }
  const styledHeaders = new Set();
  function restoreHeaders() {
    restoreMenus();
    for (const cell of styledHeaders) {
      cell.classList.remove("gf-title-short","gf-title-code","gf-header-color","gf-ra-header","gf-total-header","gf-major-total","gf-sub-header","gf-gap-tint","gf-major-header","gf-any-title","gf-block-end","gf-total-band","gf-total-upper","gf-header-end","gf-hierarchy-depth","gf-hierarchy-gap");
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
        const headers=grid.entries.filter(e=>e.cell.parentElement.classList.contains("heading") && e.end-e.start===1 && !e.cell.matches(".user,.userfield,.c0,.topleft"));
        const cats=grid.entries.filter(e=>e.cell.matches("th.category")).map(e=>({...e,label:core.parseLabel(headerLabel(e.cell))}));
        const leaves=headers.map(e=>({...e,label:core.parseLabel(headerLabel(e.cell)),total:/^Total\b/i.test(headerLabel(e.cell))}));
        const model=core.hierarchy(cats,leaves);
        const owners=new Map(model.filter(x=>leaves.includes(x.entry)).map(x=>[x.entry.start,x]));
        const palette=(cell,root)=>{
          styledHeaders.add(cell);
          for(let i=0;i<8;i++) cell.classList.remove("gf-palette-"+i);
          cell.classList.add("gf-palette-"+((root.label.number-1+8)%8));
        };
        // One owner map drives every color, total and boundary.
        for(const item of model) {
          const {entry,root,depth,majorTotal}=item;
          const cell=entry.cell;
          if(!root) {
            // Unowned or ambiguous columns keep their native appearance.
            cell.classList.remove("gf-header-color","gf-major-header","gf-sub-header","gf-ra-header");
            for(let i=0;i<8;i++) cell.classList.remove("gf-palette-"+i);
            continue;
          }
          if(colorMode.value!=="off") {
            palette(cell,root);
            cell.classList.add("gf-header-color");
            cell.classList.toggle("gf-major-header",entry===root);
            cell.classList.toggle("gf-sub-header",entry!==root);
            if(cats.includes(entry)&&entry!==root) {
              cell.classList.add("gf-hierarchy-depth");
              cell.style.setProperty("--gf-depth-tint",Math.max(5,14-depth*3)+"%");
            }
          }
          if(majorTotal && cell.classList.contains("gf-total-compact")) {
            styledHeaders.add(cell);
            cell.classList.add("gf-total-band");
            const upper=grid.entries.find(e=>e.start===entry.start && e.end===entry.end && e.row===entry.row-1 &&
              !e.cell.textContent.trim() && !e.cell.querySelector("a,button,input,select,img") && !e.cell.matches(".topleft,.user,.userfield"));
            if(upper) {
              styledHeaders.add(upper.cell);upper.cell.classList.add("gf-total-upper");
              cell.classList.add("gf-total-upper");upperTotals.set(cell,upper.cell);
            }
          }
        }
        for(const e of grid.entries) {
          const cell=e.cell;
          if(cell.closest("tr.userrow")) {
            if(e.end-e.start!==1 || !cell.matches("td.grade,td.gradecell")) continue;
            const item=owners.get(e.start);
            if(!item?.root) continue;
            styledHeaders.add(cell);
            cell.classList.toggle("gf-major-total",item.majorTotal);
            cell.classList.toggle("gf-block-end",item.majorTotal);
            if(colorMode.value==="column") {
              palette(cell,item.root);cell.classList.add("gf-column-color");
              const p=item.entry.label;
              if(p?.instrument && subColors.value==="custom") {
                const input=colorInputs.get(p.instrument.replace(/-Q$/,""));
                if(input) cell.style.setProperty("--gf-custom-accent",input.value);
              }
            }
            continue;
          }
          if(colorMode.value==="off" || cell.matches(".topleft,.user,.userfield")) continue;
          const items=Array.from({length:e.end-e.start},(_,i)=>owners.get(e.start+i));
          const root=items[0]?.root;
          if(!root || items.some(item=>item?.root!==root) || e.row<root.row) continue;
          if(!cell.textContent.trim() && !cell.querySelector("a,button,input,select,img") && !cell.closest("tr.heading")) {
            palette(cell,root);
            if(items.every(item=>item.majorTotal)) cell.classList.add("gf-gap-tint");
            else cell.classList.add("gf-hierarchy-gap");
          }
          if(e.end===root.end && items.at(-1)?.majorTotal) {
            palette(cell,root);cell.classList.add("gf-header-end");
          }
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
    const labels = next.map(cell => headerLabel(cell).replace(/\s+/g, " ").slice(0, 160));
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
    decorateCategoryEvaluation();
    updateFoldHeaderWidths();
    formatNames();
    syncRowFocus();
    if(!raDialog.hidden)renderRA();
  }
  density.addEventListener("click", () => {
    compact = !compact;
    table.classList.toggle("gf-compact", compact);
    density.textContent = compact ? "Vista cómoda" : "Vista compacta";
    density.setAttribute("aria-pressed", String(compact));
  });
  search.addEventListener("input",()=>{applyFilters();if(!raDialog.hidden)renderRA();});
  filter.addEventListener("change",()=>{applyFilters();if(!raDialog.hidden)renderRA();});
  reset.addEventListener("click", () => {
    search.value = ""; filter.value = "all"; applyFilters(); if(!raDialog.hidden)renderRA(); search.focus();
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
  // Native report preparation precedes every activation. Only native presentation
  // actions are allowed. Never persist URLs, session keys or student information.
  const prepKey=curriculumKey?"gradeflow.prepare:"+curriculumKey:null;
  function nativeDisplayActions(){
    const actions=[],unknown=[];
    for(const cell of table.querySelectorAll("th.category")){
      const triggers=cell.querySelectorAll('button[data-type="category"][data-id]');
      if(triggers.length!==1){unknown.push(cell);continue;}
      const id=triggers[0].getAttribute("data-id");
      if(!/^[1-9]\d{0,14}$/.test(id)){unknown.push(cell);continue;}
      const links=Array.from(cell.querySelectorAll(".dropdown-menu a[href]")).flatMap(a=>{
        const action=core.nativeDisplayAction(a.href,location.href,courseId,id);
        return action?[{a,action}]:[];
      });
      const current=links.filter(x=>x.a.getAttribute("aria-current")==="true");
      const whole=links.filter(x=>x.action==="switch_whole");
      if(current.length!==1||whole.length!==1){unknown.push(cell);continue;}
      if(current[0].action!=="switch_whole")actions.push({id,link:whole[0].a});
    }
    return {actions,unknown};
  }
  function stopPreparation(){
    if(prepKey)try{sessionStorage.removeItem(prepKey);}catch{}
  }
  function readPreparation(){
    if(!prepKey)return null;
    try{
      const p=JSON.parse(sessionStorage.getItem(prepKey)||"null");
      return p&&Number.isInteger(p.count)&&p.count>=0&&p.count<=200&&typeof p.started==="number"&&Date.now()-p.started>=0&&Date.now()-p.started<300000&&Array.isArray(p.seen)&&p.seen.length===p.count&&p.seen.every(id=>typeof id==="string"&&/^[1-9]\d{0,14}$/.test(id))?p:null;
    }catch{return null;}
  }
  function preparationError(message){
    stopPreparation();status.hidden=false;status.textContent=message;
  }
  function prepareNext(state){
    if(!prepKey){preparationError("No se ha podido identificar el curso.");return;}
    const {actions,unknown}=nativeDisplayActions(),next=actions[0];
    if(!next){
      stopPreparation();
      if(unknown.length){preparationError("No se puede verificar la visualización de "+unknown.length+" categorías. GradeFlow permanece desactivado; muestra calificaciones y totales en Moodle.");return;}
      if(!nativeGrid()){preparationError("La estructura completa del calificador no se puede verificar. GradeFlow permanece desactivado.");return;}
      toggleGradeFlow();
      return;
    }
    if(state.count>=200||state.seen.includes(next.id)){
      preparationError("No se ha podido completar la preparación del informe. GradeFlow permanece desactivado.");return;
    }
    try{sessionStorage.setItem(prepKey,JSON.stringify({started:state.started,count:state.count+1,seen:[...state.seen,next.id]}));}
    catch{preparationError("No se puede continuar la preparación en esta pestaña.");return;}
    status.hidden=false;status.textContent="Preparando el calificador…";
    location.assign(next.link.href);
  }
  button.addEventListener("click",()=>{
    if(active){toggleGradeFlow();return;}
    if(table.querySelector("tr.userrow input,tr.userrow select,tr.userrow textarea")){
      preparationError("Guarda o cancela primero la edición de calificaciones de Moodle.");return;
    }
    const {actions,unknown}=nativeDisplayActions();
    if(actions.length){
      if(!confirm("GradeFlow necesita todas las columnas del informe. Se mostrarán calificaciones y totales de las categorías mediante acciones nativas de Moodle, con las recargas necesarias. Solo cambia la presentación del profesor; no se modifican notas, pesos, fórmulas ni visibilidad para el alumnado. ¿Continuar?"))return;
      prepareNext({started:Date.now(),count:0,seen:[]});
    }else if(unknown.length){
      preparationError("No se puede verificar el modo de visualización de "+unknown.length+" categorías. GradeFlow permanece desactivado.");
    }else if(!nativeGrid()){
      preparationError("No se puede verificar la estructura completa del calificador.");
    }else toggleGradeFlow();
  });
  function toggleGradeFlow() {
    active = !active;
    tools.hidden = !active;
    if (active) { mountGroup(); decorate(); }
    else {
      restoreGroup(); filters.open = false; appearance.open = false;
      if(curriculumDialog.open)curriculumDialog.close();
      if(evaluationDialog.open)evaluationDialog.close();if(finishDialog.open)finishDialog.close();if(configDialog.open)configDialog.close();if(rulesDialog.open)rulesDialog.close();if(backupDialog.open)backupDialog.close();
      closeRA();
      restoreNames();
      restoreRowFocus();
      restoreCollapseControls();
      removeEmailButtons(); status.hidden=true; status.textContent="";
      setExpanded(false); hideEmail = true; focusCell = null;
      clear(); search.value = ""; filter.value = "all";
      categories = []; categoryLabels = []; category.replaceChildren(); count.textContent = "";
    }
    button.setAttribute("aria-pressed", String(active));
    button.textContent = active ? "Volver a Moodle" : "Activar GradeFlow";
    bar.classList.toggle("gf-enabled", active);
    if(active){status.hidden=true;status.textContent="";checkConfig("check",true);}
  }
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
    if(records.some(r=>(r.type==="characterData" && !r.target.parentElement?.closest(".gf-collapse") && nameTextNodes.get(r.target)?.formatted!==r.target.nodeValue) || [...r.addedNodes,...r.removedNodes].some(n=>!(n.nodeType===1 && (n.classList.contains("gf-total-symbol") || n.classList.contains("gf-copy-email") || n.classList.contains("gf-row-focus") || n.classList.contains("gf-collapse") || n.classList.contains("gf-category-evaluation-ui")))))) scheduleRefresh();
  });
  observer.observe(table, {childList:true, subtree:true, characterData:true});
  const classes = new MutationObserver(records => {
    if (!active) return;
    const native = value => String(value || "").split(/\s+/).filter(c => c && !c.startsWith("gf-")).sort().join(" ");
    if (records.some(r => native(r.oldValue) !== native(r.target.getAttribute("class")))) scheduleRefresh();
  });
  classes.observe(table, {attributes:true, attributeFilter:["class"], attributeOldValue:true, subtree:true});
  loadPrefs();
  checkConfig("check",true);
  // Resume only a user-approved preparation on this course and tab.
  if(prepKey){
    const pending=readPreparation();
    if(pending){
      if(table.querySelector("tr.userrow input,tr.userrow select,tr.userrow textarea"))preparationError("Preparación interrumpida: edición de notas activa.");
      else prepareNext(pending);
    }else stopPreparation();
  }
  window.addEventListener("pagehide", event => {
    if (!event.persisted) { observer.disconnect(); classes.disconnect(); }
  });
})();
