// Create a reviewed multi-category plan only in a freshly seeded local course.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'',executablePath=process.env.GRADEFLOW_CHROMIUM;
if(!/^[1-9]\d{0,2}$/.test(suffix)||!executablePath)throw Error('Indica sufijo nuevo y GRADEFLOW_CHROMIUM.');
(async()=>{
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'gradeflow-multicategories-'));let context;
 try{
  const ext=path.join(__dirname,'build','extension');
  context=await chromium.launchPersistentContext(profile,{executablePath,headless:true,serviceWorkers:'block',args:[`--disable-extensions-except=${ext}`,`--load-extension=${ext}`,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
  await context.route('**/*',route=>{const u=new URL(route.request().url());return u.origin==='http://localhost:8282'||['data:','blob:','chrome-extension:'].includes(u.protocol)?route.continue():route.abort('blockedbyclient');});
  const page=await context.newPage();page.setDefaultTimeout(30000);
  let confirms=0,posts=0;page.on('dialog',dialog=>{if(dialog.message().startsWith('Se crearán estas categorías'))confirms++;dialog.accept();});page.on('request',req=>{if(req.method()==='POST'&&new URL(req.url()).pathname==='/grade/edit/tree/category.php')posts++;});
  await page.goto('http://localhost:8282/login/index.php');await page.locator('#username').fill('gfeditempty'+suffix);await page.locator('#password').fill('LocalGradeFlow!2026');await page.locator('#loginbtn').click();await page.waitForURL(u=>u.pathname!=='/login/index.php');
  const id=await page.evaluate(async s=>{const r=await fetch('/course/search.php?search=GF-CREATE-EMPTY'+s);if(!r.ok)throw Error('Búsqueda fallida');const d=new DOMParser().parseFromString(await r.text(),'text/html');const ids=[...new Set([...d.querySelectorAll('a[href*="/course/view.php?id="]')].filter(a=>a.textContent.includes('GradeFlow creación vacío '+s)).map(a=>new URL(a.href).searchParams.get('id')))];if(ids.length!==1||!/^\d+$/.test(ids[0]))throw Error('Curso ambiguo');return ids[0];},suffix);
  await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);await page.locator('#user-grades').waitFor();
  const skip=page.getByRole('button',{name:'Skip tour'});try{await skip.waitFor({state:'visible',timeout:4000});await skip.click();}catch(e){if(!String(e).includes('Timeout'))throw e;}
  await page.getByRole('button',{name:'Activar GradeFlow'}).click();await page.getByRole('button',{name:'Configuración de GradeFlow'}).click();await page.getByText('Curso sin modelo guardado').first().waitFor();
  await page.getByRole('tab',{name:'Modelo RA'}).click();await page.locator('dialog[open] input[type=file][accept=".xlsx"]').setInputFiles(path.join(__dirname,'local','quadern_professor_60_Servicis_en_xarxa.xlsx'));
  const review=page.locator('.gf-import-review');await review.getByText('Resultado de la importación').waitFor();assert.match(await review.innerText(),/15 relaciones · 8 RA · 100%/);
  const decisions=review.locator('.gf-import-proposals select');for(let i=0;i<await decisions.count();i++)await decisions.nth(i).selectOption('keep');
  await review.getByRole('button',{name:'Cargar modelo curricular'}).click();await page.getByText('Borrador importado.',{exact:false}).waitFor();
  await page.getByRole('tab',{name:'Moodle',exact:true}).click();await page.getByRole('tab',{name:'Estructura',exact:true}).click();await page.getByText(/categorías encontradas/).waitFor();await page.getByRole('tab',{name:'Adaptación',exact:true}).click();
  const picks=page.locator('select[aria-label^="Categoría padre de "]'),selected=[];
  for(let i=0;i<await picks.count();i++){
   const picker=picks.nth(i),code=(await picker.getAttribute('aria-label')).replace('Categoría padre de ','');
   const choices=await picker.locator('option[value^="new:"]').evaluateAll(nodes=>nodes.map(n=>n.value));
   if(choices.length!==1)continue;
   await picker.selectOption(choices[0]);await page.getByLabel('Confirmo que falta '+code,{exact:true}).check();selected.push({code,parent:choices[0].slice(4)});
  }
  assert.ok(selected.length>=3,'Se esperaban varios instrumentos inequívocos');
  const parents=[...new Set(selected.map(x=>x.parent))];assert.ok(parents.length>=2,'Se esperaban varias SA');
  const total=selected.length+parents.length;
  await page.getByLabel('He revisado el impacto y acepto que la nota oficial puede cambiar').check();
  await page.getByRole('button',{name:'Crear categorías seleccionadas (laboratorio)'}).click();
  const result=page.getByText(/categorías creadas y verificadas|Proceso detenido/);await result.waitFor({timeout:180000});
  assert.match(await result.innerText(),new RegExp('^'+total+' categorías creadas y verificadas'));assert.equal(confirms,1);assert.equal(posts,total);
  await page.getByRole('tab',{name:'Estructura',exact:true}).click();await page.getByRole('button',{name:'Actualizar estructura'}).click();await page.getByText(/categorías encontradas/).waitFor();
  await page.getByRole('tab',{name:'Adaptación',exact:true}).click();
  for(const entry of selected)assert.equal(await page.getByLabel('Confirmo que falta '+entry.code,{exact:true}).count(),0,'Se propuso de nuevo una categoría creada');
  await page.goto(`http://localhost:8282/grade/edit/tree/index.php?id=${id}`);await page.locator('#grade_edit_tree_table').waitFor();
  const cats=await page.locator('#grade_edit_tree_table tr.category').evaluateAll(rows=>rows.map(r=>({id:r.getAttribute('data-category'),parent:r.getAttribute('data-parent-category'),name:r.querySelector('.column-name .rowtitle')?.textContent.trim()})));
  for(const parent of parents)assert.equal(cats.filter(c=>c.name===parent).length,1,'SA duplicada o ausente');
  for(const entry of selected){const child=cats.filter(c=>c.name===entry.code),parent=cats.filter(c=>c.name===entry.parent);assert.equal(child.length,1,'Instrumento duplicado o ausente');assert.equal(child[0].parent,parent[0].id,'Categoría en una SA incorrecta');}
  const expectedNames=new Set([...parents,...selected.map(x=>x.code)]),created=cats.filter(c=>expectedNames.has(c.name));
  assert.equal(created.length,total);
  const verified=await page.evaluate(async({course,categories})=>{
   let count=0;
   for(const category of categories){
    const categoryId=/^cg([1-9]\d*)$/.exec(category.id||'')?.[1];if(!categoryId)throw Error('Identidad no verificada');
    const url=new URL('/grade/edit/tree/category.php',location.origin);url.searchParams.set('courseid',course);url.searchParams.set('id',categoryId);
    const r=await fetch(url.href,{credentials:'same-origin',cache:'no-store'}),actual=new URL(r.url);
    if(!r.ok||actual.origin!==location.origin||actual.pathname!==url.pathname||actual.searchParams.get('id')!==categoryId||actual.searchParams.get('courseid')!==course)throw Error('Formulario no disponible');
    const doc=new DOMParser().parseFromString(await r.text(),'text/html');
    const forms=[...doc.querySelectorAll('form.mform')].filter(f=>f.querySelector('input[name="courseid"]')?.value===course&&f.querySelector('input[name="id"]')?.value===categoryId);
    if(forms.length!==1)throw Error('Formulario ambiguo');
    const form=forms[0],value=name=>{const fields=[...form.elements].filter(e=>e.name===name);if(fields.length!==1)throw Error('Campo ambiguo');return fields[0].value;};
    const number=name=>{const v=value(name).trim();if(!/^\d+(?:[.,]\d+)?$/.test(v))throw Error('Número no verificable');return Number(v.replace(',','.'));};
    if(value('aggregation')!=='10'||value('grade_item_gradetype')!=='1'||number('grade_item_grademin')!==0||number('grade_item_grademax')!==10||number('grade_item_gradepass')!==5)throw Error('Ajustes de categoría incorrectos');
    count++;
   }
   return count;
  },{course:id,categories:created});
  assert.equal(verified,total,'No se verificaron los ajustes de todas las categorías');
  console.log(`Docente local: ${selected.length} instrumentos y ${parents.length} SA creados y verificados, sin propuestas duplicadas.`);
 }finally{if(context)await context.close();fs.rmSync(profile,{recursive:true,force:true});}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
