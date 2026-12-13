// Writes only to a freshly seeded synthetic localhost course.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX,mode=process.env.GRADEFLOW_FIRST_SAVE_MODE||'new';
const kind=process.env.GRADEFLOW_FIRST_SAVE_COURSE||'partial';
if(!/^[1-9]\d{0,2}$/.test(suffix||'')||!['new','existing','hidden','duplicate','cancel','lost','denied','lostconfig','update','updatehidden','progress'].includes(mode))throw Error('Indica fixture nueva y modo válido.');
if(!['partial','empty'].includes(kind))throw Error('Tipo de curso inválido.');
const executablePath=process.env.GRADEFLOW_CHROMIUM;if(!executablePath)throw Error('Indica GRADEFLOW_CHROMIUM.');
const php=String.raw`define('CLI_SCRIPT',true);require '/var/www/html/config.php';require_once $CFG->libdir.'/gradelib.php';if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new Exception('Fuera del laboratorio');$s=getenv('GRADEFLOW_FIXTURE_SUFFIX');$kind=getenv('GRADEFLOW_FIRST_SAVE_COURSE');if(!preg_match('/^[1-9]\d{0,2}$/',$s)||!in_array($kind,['empty','partial'],true))throw new Exception('Fixture inválida');$c=$DB->get_record('course',['shortname'=>'GF-CREATE-'.strtoupper($kind).$s],'id',MUST_EXIST);$cats=$DB->get_records('grade_categories',['courseid'=>$c->id,'fullname'=>'GradeFlow']);$items=$DB->get_records('grade_items',['courseid'=>$c->id,'itemname'=>'GF-CONFIG']);$out=['categories'=>count($cats),'configs'=>count($items),'hidden'=>null,'valid'=>false,'digest'=>null];if(count($cats)===1){$g=new grade_category(['id'=>reset($cats)->id]);$out['hidden']=(bool)$g->get_hidden();}if(count($items)===1){$i=reset($items);$data=json_decode($i->iteminfo);$out['digest']=hash('sha256',$i->iteminfo);$out['valid']=$i->itemtype==='manual'&&(int)$i->gradetype===3&&count($cats)===1&&(int)$i->categoryid===(int)reset($cats)->id&&isset($data->curriculum->rows)&&count($data->curriculum->rows)===15;}echo json_encode($out);`;
function snapshot(){return JSON.parse(execFileSync('docker',['compose','-p','gradeflow-lab','-f',path.join(__dirname,'compose.yaml'),'exec','-T','-u','www-data','-e','GRADEFLOW_FIXTURE_SUFFIX='+suffix,'-e','GRADEFLOW_FIRST_SAVE_COURSE='+kind,'web','php','-r',php],{encoding:'utf8'}));}
(async()=>{
 const before=snapshot();assert.equal(before.configs,['update','updatehidden','progress'].includes(mode)?1:0);assert.equal(before.categories,mode==='duplicate'?2:['existing','hidden','update','updatehidden','progress'].includes(mode)?1:0);if(['hidden','updatehidden'].includes(mode))assert.equal(before.hidden,true);
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'gradeflow-first-save-'));let context;
 try{
  const extension=path.join(__dirname,'build','extension');
  context=await chromium.launchPersistentContext(profile,{executablePath,headless:true,serviceWorkers:'block',args:[`--disable-extensions-except=${extension}`,`--load-extension=${extension}`,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
  await context.route('**/*',route=>{const u=new URL(route.request().url());return u.origin==='http://localhost:8282'||['data:','blob:','chrome-extension:'].includes(u.protocol)?route.continue():route.abort('blockedbyclient');});
  const page=await context.newPage();page.setDefaultTimeout(25000);let categoryPosts=0,itemPosts=0;
  page.on('request',req=>{if(req.method()!=='POST')return;const p=new URL(req.url()).pathname;if(p==='/grade/edit/tree/category.php')categoryPosts++;if(p==='/grade/edit/tree/item.php')itemPosts++;});
  if(mode==='lost')await page.route('**/grade/edit/tree/category.php*',async route=>{if(route.request().method()!=='POST')return route.continue();const response=await route.fetch();assert.ok(response.ok());return route.abort('failed');});
  if(mode==='denied')await page.route('**/grade/edit/tree/category.php*',route=>route.fulfill({status:403,body:'Acceso denegado'}));
  if(mode==='lostconfig')await page.route('**/grade/edit/tree/item.php*',async route=>{if(route.request().method()!=='POST')return route.continue();const response=await route.fetch();assert.ok(response.ok());return route.abort('failed');});
  await page.goto('http://localhost:8282/login/index.php');await page.locator('#username').fill('gfedit'+kind+suffix);await page.locator('#password').fill('LocalGradeFlow!2026');await page.locator('#loginbtn').click();
  const courseId=await page.evaluate(async ({s,kind})=>{const response=await fetch('/course/search.php?search=GF-CREATE-'+kind.toUpperCase()+s,{credentials:'same-origin'}),doc=new DOMParser().parseFromString(await response.text(),'text/html');const links=[...doc.querySelectorAll('a[href*="/course/view.php?id="]')].filter(a=>a.textContent.includes('GradeFlow creación '+(kind==='empty'?'vacío':'parcial')+' '+s));const ids=[...new Set(links.map(a=>new URL(a.href).searchParams.get('id')))];if(ids.length!==1)throw Error('Curso no único');return ids[0];},{s:suffix,kind});
  await page.goto('http://localhost:8282/grade/report/grader/index.php?id='+courseId);
  const skip=page.getByRole('button',{name:'Skip tour'});try{await skip.waitFor({state:'visible',timeout:4000});await skip.click();}catch(e){if(!String(e).includes('Timeout'))throw e;}
  await page.getByRole('button',{name:'Activar GradeFlow'}).click();await page.getByRole('button',{name:'Configuración de GradeFlow'}).click();await page.getByRole('tab',{name:'Modelo RA'}).click();
  if(mode==='duplicate'){
   await page.getByText('Hay varias categorías GradeFlow.',{exact:false}).first().waitFor();
   assert.equal(await page.getByRole('button',{name:'Guardar modelo y vínculos'}).isDisabled(),true);
   assert.equal(categoryPosts,0);assert.equal(itemPosts,0);console.log(`Fixture sintética ${suffix}: duplicidad comunicada, ninguna escritura.`);return;
  }
  if(mode==='progress'){
   await page.getByText('Modelo guardado en Moodle (GF-CONFIG)').first().waitFor();
   const next=page.locator('.gf-config-progress');await next.getByRole('button',{name:'Revisar categorías pendientes'}).waitFor();
   assert.match(await next.innerText(),/instrumentos con vínculo guardado y disponible/);
   await page.getByRole('tab',{name:'General',exact:true}).click();assert.equal(await next.isVisible(),true);
   await next.getByRole('button',{name:'Revisar categorías pendientes'}).click();
   assert.equal(await page.getByRole('tab',{name:'Adaptación',exact:true}).getAttribute('aria-selected'),'true');
   const card=page.locator('.gf-plan-item').first(),select=card.locator('select'),initial=await select.inputValue();
   assert.ok(initial,'Se esperaba una ubicación inicial inequívoca en la fixture.');
   assert.match(await card.locator('.gf-plan-suggestion').innerText(),/Se usará la categoría existente|Se propone crear/);
   await select.selectOption('');assert.match(await card.locator('.gf-plan-suggestion').innerText(),/Selecciona dónde/);
   assert.equal(await card.locator('input[type=checkbox]').isDisabled(),true);
   await select.selectOption(initial);await card.locator('input[type=checkbox]').check();
   await select.selectOption('');assert.equal(await card.locator('input[type=checkbox]').isChecked(),false);
   assert.match(await card.locator('.gf-plan-suggestion').innerText(),/Selecciona dónde/);
   assert.equal(categoryPosts,0);assert.equal(itemPosts,0);console.log(`Fixture sintética ${suffix}: estado recuperado y navegación sin escrituras.`);return;
  }
  if(['update','updatehidden'].includes(mode)){
   await page.getByText('Modelo guardado en Moodle (GF-CONFIG)').first().waitFor();await page.getByRole('button',{name:'Edición de texto'}).click();
   const editor=page.getByRole('textbox',{name:'Relaciones SA, RA, instrumento y peso'}),lines=(await editor.inputValue()).split('\n'),fields=lines[0].split(';');
   if(fields.length===4)fields.push('SI');else fields[4]=fields[4]==='SI'?'NO':'SI';lines[0]=fields.join(';');await editor.fill(lines.join('\n'));
   let confirmations=0;page.on('dialog',dialog=>{confirmations++;return dialog.accept();});await page.getByRole('button',{name:'Guardar modelo y vínculos'}).click();
   if(mode==='updatehidden'){
    await page.getByText('No se ha podido guardar:',{exact:false}).waitFor();assert.match(await page.locator('.gf-model-state').innerText(),/está oculta/);
    const after=snapshot();assert.equal(after.hidden,true);assert.equal(after.digest,before.digest);assert.equal(confirmations,0);assert.equal(itemPosts,0);
   }else{
    await page.getByText('Modelo guardado en Moodle (GF-CONFIG)').first().waitFor({timeout:45000});
    const after=snapshot();assert.notEqual(after.digest,before.digest);assert.equal(confirmations,1);assert.equal(itemPosts,1);
   }
   assert.equal(categoryPosts,0);console.log(`Fixture sintética ${suffix}: ${mode}, ${itemPosts} envíos de configuración.`);return;
  }
  await page.locator('dialog[open] input[type=file][accept=".xlsx"]').setInputFiles(path.join(__dirname,'local','quadern_professor_60_Servicis_en_xarxa.xlsx'));
  const review=page.locator('.gf-import-review');await review.getByRole('button',{name:'Siguiente: revisar vínculos'}).click();
  page.once('dialog',dialog=>dialog.accept());await review.getByRole('button',{name:'Cargar modelo curricular'}).click();await page.getByText('Borrador importado.',{exact:false}).waitFor();
  let confirms=0,confirmation='',resolveConfirm;const seenConfirm=new Promise(resolve=>{resolveConfirm=resolve;});page.on('dialog',dialog=>{confirms++;confirmation=dialog.message();resolveConfirm();return mode==='cancel'?dialog.dismiss():dialog.accept();});
  await page.getByRole('button',{name:'Guardar modelo y vínculos'}).click();
  if(mode==='hidden'){
   await page.getByText('No se ha podido guardar:',{exact:false}).waitFor();assert.equal(categoryPosts,0);assert.equal(itemPosts,0);
   assert.match(await page.locator('.gf-model-state').innerText(),/está oculta.*no se ha modificado/);
   const after=snapshot();assert.equal(after.categories,1);assert.equal(after.configs,0);assert.equal(after.hidden,true);
  }else if(mode==='cancel'){
   await seenConfirm;await page.waitForTimeout(500);assert.equal(categoryPosts,0);assert.equal(itemPosts,0);assert.equal((await snapshot()).categories,0);
  }else if(mode==='lost'){
   await page.getByText('No se ha podido guardar:',{exact:false}).waitFor();assert.equal(categoryPosts,1);assert.equal(itemPosts,0);
   assert.match(await page.locator('.gf-model-state').innerText(),/Resultado incierto|Revisa Moodle/);
   const after=snapshot();assert.equal(after.categories,1);assert.equal(after.configs,0);
  }else if(mode==='denied'){
   await page.getByText('No se ha podido guardar:',{exact:false}).waitFor();assert.equal(categoryPosts,0);assert.equal(itemPosts,0);
   assert.match(await page.locator('.gf-model-state').innerText(),/permisos/);assert.equal(snapshot().categories,0);
  }else if(mode==='lostconfig'){
   await page.getByText('No se ha podido guardar:',{exact:false}).waitFor();assert.equal(categoryPosts,1);assert.equal(itemPosts,1);
   assert.match(await page.locator('.gf-model-state').innerText(),/Resultado incierto.*GF-CONFIG/);
   const after=snapshot();assert.equal(after.categories,1);assert.equal(after.configs,1);assert.equal(after.valid,true);
  }else{
   await page.getByText(mode==='existing'?'Modelo guardado en la categoría GradeFlow existente.':'Categoría GradeFlow creada y modelo guardado.',{exact:false}).first().waitFor({timeout:45000});
   const after=snapshot();assert.equal(after.categories,1);assert.equal(after.configs,1);assert.equal(after.valid,true);
   assert.equal(categoryPosts,mode==='existing'?0:1);assert.equal(itemPosts,1);
   const next=page.locator('.gf-config-progress');
   await next.getByRole('button',{name:'Revisar categorías pendientes'}).waitFor();
   const nextText=await next.innerText(),counts=/([0-9]+) de 15 instrumentos con vínculo guardado y disponible · ([0-9]+) pendientes/.exec(nextText);
   assert.ok(counts&&Number(counts[1])+Number(counts[2])===15&&Number(counts[2])>0,'El resumen debe distinguir vínculos guardados y pendientes.');
   await next.getByRole('button',{name:'Revisar categorías pendientes'}).click();
   assert.equal(await page.getByRole('tab',{name:'Adaptación',exact:true}).getAttribute('aria-selected'),'true');
   await page.getByText('instrumentos sin coincidencia por código',{exact:false}).first().waitFor();
   assert.ok(await page.locator('.gf-plan-group').count()>0);
   assert.equal(await page.locator('.gf-plan-item input[type=checkbox]:checked').count(),0);
   assert.ok(await page.locator('.gf-plan-suggestion').count()>0);
   await page.getByRole('button',{name:'Consultar categorías existentes'}).click();
   assert.equal(await page.getByRole('tab',{name:'Estructura',exact:true}).getAttribute('aria-selected'),'true');
   await page.getByRole('tab',{name:'Adaptación',exact:true}).click();
   assert.equal(await page.locator('.gf-plan-item input[type=checkbox]:checked').count(),0);
   assert.equal(categoryPosts,mode==='existing'?0:1);
  }
  assert.equal(confirms,mode==='hidden'?0:1,'El guardado debe tener una única confirmación si se va a escribir.');
  if(mode!=='hidden')assert.match(confirmation,mode==='existing'?/categoría GradeFlow existente/:/Moodle podría recalcular/);
  console.log(`Fixture sintética ${suffix}: ${mode}, ${categoryPosts} envíos de categoría y ${itemPosts} de configuración; resultado verificado.`);
 }finally{if(context)await context.close();fs.rmSync(profile,{recursive:true,force:true});}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
