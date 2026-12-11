// Create a reviewed multi-category plan only in a freshly seeded local course.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'',executablePath=process.env.GRADEFLOW_CHROMIUM;
if(!/^[1-9]\d{0,2}$/.test(suffix)||!executablePath)throw Error('Indica sufijo nuevo y GRADEFLOW_CHROMIUM.');
const graded=process.env.GRADEFLOW_TEST_GRADED==='1',pageSize=process.env.GRADEFLOW_TEST_PAGE_SIZE||'';
const concurrent=process.env.GRADEFLOW_TEST_CONCURRENT==='1',revoked=process.env.GRADEFLOW_TEST_REVOKE_PERMISSION==='1',lostResponse=process.env.GRADEFLOW_TEST_LOST_RESPONSE==='1',recoverConcurrent=process.env.GRADEFLOW_TEST_RECOVER_CONCURRENT==='1',recoverPermission=process.env.GRADEFLOW_TEST_RECOVER_PERMISSION==='1',recovery=recoverConcurrent||recoverPermission;
if([concurrent,revoked,lostResponse,recoverConcurrent,recoverPermission].filter(Boolean).length>1)throw Error('Selecciona un solo escenario.');
if(pageSize&&!['5'].includes(pageSize))throw Error('Paginación no válida.');
if(graded&&!lostResponse&&!concurrent&&!revoked&&!recovery)throw Error('La fixture con notas requiere simular una interrupción o cambio concurrente.');
function gradeSnapshot(){
 const php=String.raw`define('CLI_SCRIPT',true);require '/var/www/html/config.php';require_once $CFG->libdir.'/gradelib.php';if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new Exception('Fuera del laboratorio');$s=getenv('GRADEFLOW_FIXTURE_SUFFIX');if(!preg_match('/^[1-9]\d{0,2}$/',$s))throw new Exception('Sufijo inválido');$c=$DB->get_record('course',['shortname'=>'GF-CREATE-EMPTY'.$s],'id',MUST_EXIST);grade_regrade_final_grades($c->id);$ref=$DB->get_record('grade_items',['courseid'=>$c->id,'idnumber'=>'GF-MULTI-REFERENCE'],'id',MUST_EXIST);$course=$DB->get_record('grade_items',['courseid'=>$c->id,'itemtype'=>'course'],'id',MUST_EXIST);$read=function($id)use($DB){$r=$DB->get_records('grade_grades',['itemid'=>$id],'userid','id,userid,finalgrade');return array_reduce($r,function($a,$g){$a[(string)$g->userid]=$g->finalgrade;return $a;},[]);};echo json_encode(['activity'=>$read($ref->id),'course'=>$read($course->id)],JSON_THROW_ON_ERROR);`;
 return JSON.parse(execFileSync('docker',['compose','-p','gradeflow-lab','-f',path.join(__dirname,'compose.yaml'),'exec','-T','-u','www-data','-e','GRADEFLOW_FIXTURE_SUFFIX='+suffix,'web','php','-r',php],{encoding:'utf8'}));
}
(async()=>{
 const baseline=graded?gradeSnapshot():null;if(graded){assert.equal(Object.keys(baseline.activity).length,20);assert.equal(Object.keys(baseline.course).length,20);}
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'gradeflow-multicategories-'));let context;
 try{
  const ext=path.join(__dirname,'build','extension');
  context=await chromium.launchPersistentContext(profile,{executablePath,headless:true,serviceWorkers:'block',args:[`--disable-extensions-except=${ext}`,`--load-extension=${ext}`,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
  await context.route('**/*',route=>{const u=new URL(route.request().url());return u.origin==='http://localhost:8282'||['data:','blob:','chrome-extension:'].includes(u.protocol)?route.continue():route.abort('blockedbyclient');});
  const page=await context.newPage();page.setDefaultTimeout(30000);
  let confirms=0,posts=0;page.on('dialog',dialog=>{if(dialog.message().startsWith('Se crearán estas categorías'))confirms++;dialog.accept();});page.on('request',req=>{if(req.method()==='POST'&&new URL(req.url()).pathname==='/grade/edit/tree/category.php')posts++;});
  await page.goto('http://localhost:8282/login/index.php');await page.locator('#username').fill('gfeditempty'+suffix);await page.locator('#password').fill('LocalGradeFlow!2026');await page.locator('#loginbtn').click();await page.waitForURL(u=>u.pathname!=='/login/index.php');
  const id=await page.evaluate(async s=>{const r=await fetch('/course/search.php?search=GF-CREATE-EMPTY'+s);if(!r.ok)throw Error('Búsqueda fallida');const d=new DOMParser().parseFromString(await r.text(),'text/html');const ids=[...new Set([...d.querySelectorAll('a[href*="/course/view.php?id="]')].filter(a=>a.textContent.includes('GradeFlow creación vacío '+s)).map(a=>new URL(a.href).searchParams.get('id')))];if(ids.length!==1||!/^\d+$/.test(ids[0]))throw Error('Curso ambiguo');return ids[0];},suffix);
  await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`+(pageSize?'&perpage='+pageSize+'&page=1':''));await page.locator('#user-grades').waitFor();
  const visibleUsers=await page.locator('#user-grades tr.userrow').evaluateAll(rows=>rows.map(row=>row.dataset.uid));
  if(pageSize)assert.equal(visibleUsers.length,Number(pageSize),'Paginación no confirmada');
  const skip=page.getByRole('button',{name:'Skip tour'});try{await skip.waitFor({state:'visible',timeout:4000});await skip.click();}catch(e){if(!String(e).includes('Timeout'))throw e;}
  await page.getByRole('button',{name:'Activar GradeFlow'}).click();await page.getByRole('button',{name:'Configuración de GradeFlow'}).click();await page.getByText('Curso sin modelo guardado').first().waitFor();
  await page.getByRole('tab',{name:'Modelo RA'}).click();await page.locator('dialog[open] input[type=file][accept=".xlsx"]').setInputFiles(path.join(__dirname,'local','quadern_professor_60_Servicis_en_xarxa.xlsx'));
  const review=page.locator('.gf-import-review');await review.getByText('Resultado de la importación').waitFor();assert.match(await review.innerText(),/15 relaciones · 8 RA · 100%/);
  const decisions=review.locator('.gf-import-proposals select');for(let i=0;i<await decisions.count();i++)await decisions.nth(i).selectOption('keep');
  await review.getByRole('button',{name:'Cargar modelo curricular'}).click();await page.getByText('Borrador importado.',{exact:false}).waitFor();
  await page.getByRole('tab',{name:'Moodle',exact:true}).click();await page.getByRole('tab',{name:'Estructura',exact:true}).click();await page.getByText(/categorías encontradas/).waitFor();await page.getByRole('tab',{name:'Adaptación',exact:true}).click();
  const picks=page.locator('select[aria-label^="Categoría padre de "]'),selected=[],existingParents=new Set();
  for(let i=0;i<await picks.count();i++){
   const picker=picks.nth(i),code=(await picker.getAttribute('aria-label')).replace('Categoría padre de ','');
   const choices=await picker.locator('option[value^="new:"]').evaluateAll(nodes=>nodes.map(n=>n.value));
   let value,parent;
   if(choices.length===1){value=choices[0];parent=value.slice(4);}
   else if(recovery&&/^\d+$/.test(await picker.inputValue())){
    value=await picker.inputValue();parent=/\b(SA[1-9]\d*)\b/.exec(await picker.locator('option:checked').innerText())?.[1];
    if(!parent)throw Error('SA existente no reconocida');existingParents.add(parent);
   }else continue;
   await picker.selectOption(value);await page.getByLabel('Confirmo que falta '+code,{exact:true}).check();selected.push({code,parent});
  }
  assert.ok(selected.length>=3,'Se esperaban varios instrumentos inequívocos');
  const parents=[...new Set(selected.map(x=>x.parent))];assert.ok(parents.length>=2,'Se esperaban varias SA');
  const total=selected.length+parents.length;
  if(recovery)assert.ok(existingParents.size>0,'Se esperaba reutilizar una SA');
  const interrupted=lostResponse;let attempts=0,lost=false,changed=false;
  if(interrupted)await page.route('**/grade/edit/tree/category.php*',async route=>{
   if(route.request().method()==='POST'&&++attempts===5){const response=await route.fetch();assert.ok(response.ok());lost=true;return route.abort('failed');}
   return route.continue();
  });
  if(concurrent||revoked)await page.route('**/grade/edit/tree/category.php*',async route=>{
   if(route.request().method()!=='POST'||++attempts!==1)return route.continue();
   const response=await route.fetch();assert.ok(response.ok());const finalURL=new URL(response.url());
   assert.equal(finalURL.origin,'http://localhost:8282');assert.equal(finalURL.pathname,'/grade/edit/tree/index.php');assert.equal(finalURL.searchParams.get('id'),id);
   const php=revoked?String.raw`define('CLI_SCRIPT',true);require '/var/www/html/config.php';if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new Exception('Fuera del laboratorio');$s=getenv('GRADEFLOW_FIXTURE_SUFFIX');if(!preg_match('/^[1-9]\d{0,2}$/',$s))throw new Exception('Sufijo inválido');$c=$DB->get_record('course',['shortname'=>'GF-CREATE-EMPTY'.$s],'id',MUST_EXIST);$u=$DB->get_record('user',['username'=>'gfeditempty'.$s],'*',MUST_EXIST);$role=$DB->get_record('role',['shortname'=>'editingteacher'],'*',MUST_EXIST);$ctx=context_course::instance($c->id);if(!has_capability('moodle/grade:manage',$ctx,$u))throw new Exception('Permiso ya revocado');\core\session\manager::set_user(get_admin());assign_capability('moodle/grade:manage',CAP_PROHIBIT,$role->id,$ctx->id,true);if(has_capability('moodle/grade:manage',$ctx,$u))throw new Exception('Permiso no revocado');`:String.raw`define('CLI_SCRIPT',true);require '/var/www/html/config.php';require_once $CFG->libdir.'/gradelib.php';if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new Exception('Fuera del laboratorio');$s=getenv('GRADEFLOW_FIXTURE_SUFFIX');if(!preg_match('/^[1-9]\d{0,2}$/',$s))throw new Exception('Sufijo inválido');$c=$DB->get_record('course',['shortname'=>'GF-CREATE-EMPTY'.$s],'id',MUST_EXIST);if($DB->record_exists('grade_categories',['courseid'=>$c->id,'fullname'=>'SA99 - Cambio concurrente']))throw new Exception('Fixture utilizada');\core\session\manager::set_user(get_admin());$g=new grade_category(['courseid'=>$c->id,'fullname'=>'SA99 - Cambio concurrente'],false);$g->insert();`;
   execFileSync('docker',['compose','-p','gradeflow-lab','-f',path.join(__dirname,'compose.yaml'),'exec','-T','-u','www-data','-e','GRADEFLOW_FIXTURE_SUFFIX='+suffix,'web','php','-r',php],{stdio:'pipe'});
   changed=true;return route.fulfill({status:303,headers:{location:finalURL.pathname+finalURL.search}});
  });
  await page.getByLabel('He revisado el impacto y acepto que la nota oficial puede cambiar').check();
  await page.getByRole('button',{name:'Crear categorías seleccionadas (laboratorio)'}).click();
  const result=page.getByText(/categorías creadas y verificadas|Proceso detenido/);await result.waitFor({timeout:180000});
  if(concurrent||revoked){
   assert.match(await result.innerText(),revoked?/Proceso detenido\. 0 categorías verificadas\..*Guardado no confirmado/:/Proceso detenido\. 0 categorías verificadas\..*Resultado ambiguo/);assert.equal(confirms,1);assert.equal(posts,1);assert.ok(changed);
   let expectedChanges=null;
   if(graded){const partial=gradeSnapshot();assert.deepEqual(partial.activity,baseline.activity,'Cambió la actividad sintética');assert.ok(visibleUsers.every(user=>Object.hasOwn(partial.course,user)&&Object.hasOwn(baseline.course,user)));expectedChanges=visibleUsers.filter(user=>partial.course[user]!==baseline.course[user]).length;assert.ok(expectedChanges>0,'Se esperaban cambios en la página visible');}
   const retry=page.getByRole('button',{name:'Volver a comparar los totales visibles'});await retry.waitFor();
   for(let i=0;i<20;i++){await retry.click();await page.waitForFunction(()=>![...document.querySelectorAll('button')].find(b=>b.textContent==='Volver a comparar los totales visibles')?.disabled);if(!graded||!(await result.innerText()).includes('No se han podido comparar'))break;await page.waitForTimeout(1000);}
   assert.match(await result.innerText(),/Solo se compara la página actual, no todo el curso/);assert.equal(posts,1,'La comparación no debe reenviar categorías');
   if(graded)assert.match(await result.innerText(),new RegExp('Se han observado cambios en '+expectedChanges+' de '+visibleUsers.length+' totales de curso legibles'));
   if(revoked){
    const result=await page.evaluate(async course=>{const url=new URL('/grade/edit/tree/index.php',location.origin);url.searchParams.set('id',course);const r=await fetch(url.href,{credentials:'same-origin',cache:'no-store'});return {ok:r.ok,url:r.url};},id);
    assert.ok(!result.ok||new URL(result.url).pathname!=='/grade/edit/tree/index.php','El docente no debería poder consultar el inventario');
    const php=String.raw`define('CLI_SCRIPT',true);require '/var/www/html/config.php';if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new Exception('Fuera del laboratorio');$s=getenv('GRADEFLOW_FIXTURE_SUFFIX');if(!preg_match('/^[1-9]\d{0,2}$/',$s))throw new Exception('Sufijo inválido');$c=$DB->get_record('course',['shortname'=>'GF-CREATE-EMPTY'.$s],'id',MUST_EXIST);$cats=$DB->get_records('grade_categories',['courseid'=>$c->id],'id','id,fullname');echo json_encode(array_values(array_map(fn($x)=>$x->fullname,$cats)),JSON_THROW_ON_ERROR);`;
    const names=JSON.parse(execFileSync('docker',['compose','-p','gradeflow-lab','-f',path.join(__dirname,'compose.yaml'),'exec','-T','-u','www-data','-e','GRADEFLOW_FIXTURE_SUFFIX='+suffix,'web','php','-r',php],{encoding:'utf8'}));
    assert.equal(names.length,2,'Solo deben existir la raíz y la categoría enviada');assert.equal(names.filter(name=>name===parents[0]).length,1);
   }else{
    const existing=await page.evaluate(async course=>{const url=new URL('/grade/edit/tree/index.php',location.origin);url.searchParams.set('id',course);const r=await fetch(url.href,{credentials:'same-origin',cache:'no-store'});if(!r.ok||new URL(r.url).href!==url.href)throw Error('Inventario no verificable');const d=new DOMParser().parseFromString(await r.text(),'text/html');return [...d.querySelectorAll('#grade_edit_tree_table tr.category')].map(row=>row.querySelector('.column-name .rowtitle')?.textContent.trim());},id);
    assert.equal(existing.length,3,'Se esperaban raíz, categoría enviada y cambio concurrente');assert.equal(existing.filter(name=>name==='SA99 - Cambio concurrente').length,1);assert.equal(existing.filter(name=>name===parents[0]).length,1);
   }
   await page.waitForTimeout(1000);assert.equal(posts,1,'No se debe reintentar después de una respuesta ambigua');
   console.log((revoked?'Docente local: permiso revocado tras el envío; proceso detenido sin reintentos':'Docente local: cambio concurrente tras el envío detectado; proceso detenido sin reintentos')+(graded?' y actividad conservada.':'.'));return;
  }
  if(interrupted){
   assert.match(await result.innerText(),/Proceso detenido\. 4 categorías verificadas\..*Resultado incierto/);assert.equal(confirms,1);assert.equal(posts,5);assert.ok(lost);
   let expectedChanges=null;
   if(graded){const partial=gradeSnapshot();assert.deepEqual(partial.activity,baseline.activity,'Cambió la actividad sintética');const allUsers=Object.keys(baseline.course);assert.ok(allUsers.every(user=>Object.hasOwn(partial.course,user)));assert.ok(allUsers.some(user=>partial.course[user]!==baseline.course[user]),'Se esperaban totales recalculados');assert.ok(visibleUsers.every(user=>Object.hasOwn(partial.course,user)&&Object.hasOwn(baseline.course,user)));expectedChanges=visibleUsers.filter(user=>partial.course[user]!==baseline.course[user]).length;assert.ok(expectedChanges>0,'Se esperaban cambios en la página visible');}
   const retry=page.getByRole('button',{name:'Volver a comparar los totales visibles'});await retry.waitFor();
   for(let i=0;i<20;i++){await retry.click();await page.waitForFunction(()=>![...document.querySelectorAll('button')].find(b=>b.textContent==='Volver a comparar los totales visibles')?.disabled);if(!graded||!(await result.innerText()).includes('No se han podido comparar'))break;await page.waitForTimeout(1000);}
   assert.match(await result.innerText(),/Solo se compara la página actual, no todo el curso/);assert.equal(posts,5,'La comparación no debe reenviar categorías');
   if(graded){assert.match(await result.innerText(),new RegExp('Se han observado cambios en '+expectedChanges+' de '+visibleUsers.length+' totales de curso legibles'));console.log(`Interrupción: ${expectedChanges} totales visibles cambiaron; la actividad conserva sus notas.`);}
   await page.unroute('**/grade/edit/tree/category.php*');
   const existing=await page.evaluate(async course=>{
    const url=new URL('/grade/edit/tree/index.php',location.origin);url.searchParams.set('id',course);const response=await fetch(url.href,{credentials:'same-origin',cache:'no-store'});
    if(!response.ok||new URL(response.url).href!==url.href)throw Error('Inventario no verificable');const doc=new DOMParser().parseFromString(await response.text(),'text/html');
    return [...doc.querySelectorAll('#grade_edit_tree_table tr.category')].map(r=>({id:r.getAttribute('data-category'),name:r.querySelector('.column-name .rowtitle')?.textContent.trim()}));
   },id);
   assert.equal(existing.length,6,'La quinta categoría debe existir aunque su respuesta se perdió');
   await page.getByRole('tab',{name:'Estructura',exact:true}).click();await page.getByRole('button',{name:'Actualizar estructura'}).click();await page.getByText('6 categorías encontradas (incluida la raíz del curso). Solo lectura.').waitFor();
   await page.getByRole('tab',{name:'Adaptación',exact:true}).click();
   let pending=0;
   for(const entry of selected){
    const picker=page.getByLabel('Categoría padre de '+entry.code,{exact:true});if(await picker.count()===0)continue;
    const parent=existing.filter(c=>c.name===entry.parent);assert.ok(parent.length<=1,'SA ambigua');
    const value=parent.length===1?parent[0].id.replace(/^cg/,''):'new:'+entry.parent;
    await picker.selectOption(value);await page.getByLabel('Confirmo que falta '+entry.code,{exact:true}).check();pending++;
   }
   assert.ok(pending>0,'Faltan propuestas para recuperar');
   await page.getByLabel('He revisado el impacto y acepto que la nota oficial puede cambiar').check();
   await page.getByRole('button',{name:'Crear categorías seleccionadas (laboratorio)'}).click();await result.waitFor({timeout:180000});
   assert.match(await result.innerText(),new RegExp('^'+(total-5)+' categorías creadas y verificadas'));assert.equal(confirms,2);assert.equal(posts,total);
  }else{
   const expected=recovery?total-existingParents.size:total;
   assert.match(await result.innerText(),new RegExp('^'+expected+' categorías creadas y verificadas'));assert.equal(confirms,1);assert.equal(posts,expected);
  }
  await page.getByRole('tab',{name:'Estructura',exact:true}).click();await page.getByRole('button',{name:'Actualizar estructura'}).click();await page.getByText(/categorías encontradas/).waitFor();
  await page.getByRole('tab',{name:'Adaptación',exact:true}).click();
  for(const entry of selected)assert.equal(await page.getByLabel('Confirmo que falta '+entry.code,{exact:true}).count(),0,'Se propuso de nuevo una categoría creada');
  await page.goto(`http://localhost:8282/grade/edit/tree/index.php?id=${id}`);await page.locator('#grade_edit_tree_table').waitFor();
  const cats=await page.locator('#grade_edit_tree_table tr.category').evaluateAll(rows=>rows.map(r=>({id:r.getAttribute('data-category'),parent:r.getAttribute('data-parent-category'),name:r.querySelector('.column-name .rowtitle')?.textContent.trim()})));
  if(recoverConcurrent)assert.equal(cats.filter(c=>c.name==='SA99 - Cambio concurrente').length,1,'Se debe conservar el cambio externo');
  if(recoverPermission)assert.equal(cats.filter(c=>c.name==='SA99 - Cambio concurrente').length,0,'No debe existir un cambio concurrente ajeno');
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
  if(graded)assert.deepEqual(gradeSnapshot().activity,baseline.activity,'La actividad sintética cambió durante la recuperación');
  console.log(`Docente local: ${selected.length} instrumentos y ${parents.length} SA verificados, sin propuestas duplicadas${interrupted?'; respuesta perdida y recuperación comprobadas':recoverConcurrent?'; cambio externo conservado y SA reutilizada':recoverPermission?'; permiso restablecido y SA reutilizada':''}.`);
 }finally{if(context)await context.close();fs.rmSync(profile,{recursive:true,force:true});}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
