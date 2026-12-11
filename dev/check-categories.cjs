// Writes to dedicated synthetic local courses. Use only on freshly seeded fixtures.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const executablePath = process.env.GRADEFLOW_CHROMIUM;
if (!executablePath) throw Error('Indica GRADEFLOW_CHROMIUM con la ruta de Chromium.');
(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'gradeflow-chromium-'));
  const extension = path.join(__dirname, 'build', 'extension');
  let context;
  try {
    context = await chromium.launchPersistentContext(profile, {
      executablePath, headless: true, serviceWorkers: 'block',
      args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`,
        '--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']
    });
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === 'http://localhost:8282' || ['data:', 'blob:', 'chrome-extension:'].includes(url.protocol)) return route.continue();
      return route.abort('blockedbyclient');
    });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    page.on('dialog', dialog => dialog.accept());
    await page.goto('http://localhost:8282/login/index.php');
    const teacherMode=process.env.GRADEFLOW_TEACHER_MODE||'';
    if(teacherMode&&!['vacío','parcial'].includes(teacherMode))throw Error('Modo docente no válido.');
    const fixtureSuffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'';
    if(teacherMode&&!/^[1-9]\d{0,2}$/.test(fixtureSuffix))throw Error('Se requiere un sufijo de docente válido.');
    await page.locator('#username').fill(teacherMode ? 'gfedit'+(teacherMode==='vacío'?'empty':'partial')+fixtureSuffix : 'admin');
    await page.locator('#password').fill('LocalGradeFlow!2026');
    await page.locator('#loginbtn').click();
    const getCourse = async (shortname, name) => page.evaluate(async ({shortname, name}) => {
      const response = await fetch('/course/search.php?search=' + encodeURIComponent(shortname), {credentials:'same-origin'});
      if (!response.ok) throw Error('No se pudo consultar la lista de cursos.');
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      const links = [...doc.querySelectorAll('a[href*="/course/view.php?id="]')].filter(a => a.textContent.includes(name));
      const ids = [...new Set(links.map(a => new URL(a.href).searchParams.get('id')))];
      if (ids.length !== 1 || !/^\d+$/.test(ids[0])) throw Error('No se identifica un curso único: ' + shortname);
      return ids[0];
    }, {shortname, name});
    let categoryPosts=0;
    page.on('request',req=>{if(req.method()==='POST'&&new URL(req.url()).pathname==='/grade/edit/tree/category.php')categoryPosts++;});
    const unavailable=process.env.GRADEFLOW_EXPECT_UNAVAILABLE==='1';
    const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'';
    if(!/^\d{0,3}$/.test(suffix))throw Error('Sufijo no válido.');
    if(process.env.GRADEFLOW_TEST_ASYNC_REGRADE==='1'&&(process.env.GRADEFLOW_TEST_DELAYED_ITEM!=='1'||process.env.GRADEFLOW_TEST_CONCURRENT_ITEM==='1'))throw Error('El recálculo asíncrono requiere la fixture diferida.');
    function injectItem(){
      const php=String.raw`define('CLI_SCRIPT',true);require '/var/www/html/config.php';require_once $CFG->libdir.'/gradelib.php';if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new Exception('Fuera del laboratorio');$s=getenv('GRADEFLOW_FIXTURE_SUFFIX');if(!preg_match('/^[1-9]\d{0,2}$/',$s))throw new Exception('Sufijo inválido');$c=$DB->get_record('course',['shortname'=>'GF-CREATE-PARTIAL'.$s],'id',MUST_EXIST);$sa=$DB->get_record('grade_categories',['courseid'=>$c->id,'fullname'=>'SA2 - Situación sintética'],'*',MUST_EXIST);if($DB->record_exists('grade_items',['courseid'=>$c->id,'idnumber'=>'GF-CONCURRENT-ITEM']))throw new Exception('Fixture ya utilizada');\core\session\manager::set_user(get_admin());$item=new grade_item(['courseid'=>$c->id,'categoryid'=>$sa->id,'itemtype'=>'manual','itemname'=>'Actividad concurrente sintética','idnumber'=>'GF-CONCURRENT-ITEM','gradetype'=>GRADE_TYPE_VALUE,'grademin'=>0,'grademax'=>10],false);$item->insert('gradeflow-lab');if(getenv('GRADEFLOW_TEST_ASYNC_REGRADE')==='1'){if(!grade_needs_regrade_final_grades($c->id))throw new Exception('Recálculo no marcado');grade_regrade_final_grades($c->id,async:true);$tasks=$DB->get_records('task_adhoc',['classname'=>'\\core_course\\task\\regrade_final_grades']);$ids=[];foreach($tasks as $task){$data=json_decode($task->customdata);if(($data->courseid??null)==$c->id)$ids[]=$task->id;}if(count($ids)!==1)throw new Exception('Tarea de recálculo no identificada');echo $ids[0];}else{grade_regrade_final_grades($c->id);}`;
      return execFileSync('docker',['compose','-p','gradeflow-lab','-f',path.join(__dirname,'compose.yaml'),'exec','-T','-u','www-data','-e','GRADEFLOW_FIXTURE_SUFFIX='+suffix,'-e','GRADEFLOW_TEST_ASYNC_REGRADE','web','php','-r',php],{encoding:'utf8'}).trim();
    }
    async function waitForAdhoc(taskid){
      if(!/^[1-9]\d*$/.test(taskid))throw Error('Tarea de recálculo inválida.');
      const php=String.raw`define('CLI_SCRIPT',true);require '/var/www/html/config.php';require_once $CFG->libdir.'/gradelib.php';if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new Exception('Fuera del laboratorio');$s=getenv('GRADEFLOW_FIXTURE_SUFFIX');$id=getenv('GRADEFLOW_TEST_TASK_ID');if(!preg_match('/^[1-9]\d{0,2}$/',$s)||!preg_match('/^[1-9]\d*$/',$id))throw new Exception('Fixture no válida');$c=$DB->get_record('course',['shortname'=>'GF-CREATE-PARTIAL'.$s],'id',MUST_EXIST);echo json_encode(['queued'=>$DB->record_exists('task_adhoc',['id'=>$id]),'pending'=>grade_needs_regrade_final_grades($c->id)]);`;
      for(let i=0;i<45;i++){
        const state=JSON.parse(execFileSync('docker',['compose','-p','gradeflow-lab','-f',path.join(__dirname,'compose.yaml'),'exec','-T','-u','www-data','-e','GRADEFLOW_FIXTURE_SUFFIX='+suffix,'-e','GRADEFLOW_TEST_TASK_ID='+taskid,'web','php','-r',php],{encoding:'utf8'}));
        if(!state.queued&&Number(state.pending)===0){console.log('La tarea adhoc local terminó y el curso ya no figura pendiente.');return;}
        await new Promise(resolve=>setTimeout(resolve,1000));
      }
      throw Error('La tarea adhoc local no terminó a tiempo.');
    }
    if(process.env.GRADEFLOW_TEST_CONCURRENT_ITEM==='1'||process.env.GRADEFLOW_TEST_LOST_ITEM_RESPONSE==='1'){
      if(teacherMode!=='parcial'||!/^[1-9]\d{0,2}$/.test(suffix)||process.env.GRADEFLOW_EXPECT_ITEM_WEIGHT_CHANGE!=='1')throw Error('El cambio concurrente requiere docente parcial, sufijo y comprobación de pesos.');
      let injected=false;
      await page.route('**/grade/edit/tree/category.php*',async route=>{
        if(route.request().method()!=='POST'||injected)return route.continue();
        const response=await route.fetch();assert.ok(response.ok());const finalURL=new URL(response.url());
        if(finalURL.origin!=='http://localhost:8282'||finalURL.pathname!=='/grade/edit/tree/index.php')throw Error('Respuesta local no reconocida.');
        if(process.env.GRADEFLOW_TEST_CONCURRENT_ITEM==='1')injectItem();
        injected=true;
        if(process.env.GRADEFLOW_TEST_LOST_ITEM_RESPONSE==='1')return route.abort('failed');
        return route.fulfill({status:303,headers:{location:finalURL.pathname+finalURL.search}});
      });
    }
    const label=suffix?' '+suffix:'';
    for (const [shortname,name,mode] of [
      ['GF-CREATE-EMPTY'+suffix,'GradeFlow creación vacío'+label,'vacío'],
      ['GF-CREATE-PARTIAL'+suffix,'GradeFlow creación parcial'+label,'parcial']
    ]) {
      if(teacherMode&&teacherMode!==mode)continue;
      const id=await getCourse(shortname,name),beforePosts=categoryPosts;
      if(teacherMode){
        const limits=await page.evaluate(async () => {
          const admin=await fetch('/admin/search.php',{credentials:'same-origin',redirect:'follow'});
          return {url:admin.url,status:admin.status,body:(await admin.text()).includes('Administración del sitio')};
        });
        assert.ok(!limits.body || !limits.url.includes('/admin/search.php') || limits.status>=400,'El docente ha accedido a administración del sitio.');
      }
      await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
      await page.locator('#user-grades').waitFor({timeout:45000});
      if(teacherMode){
        const skip=page.getByRole('button',{name:'Skip tour'});
        try{await skip.waitFor({state:'visible',timeout:4000});await skip.click();}catch(e){if(!String(e).includes('Timeout'))throw e;}
      }
      const before=mode==='parcial'?await page.locator('#user-grades tr.userrow td.course .gradevalue').first().innerText():null;
      if(mode==='parcial')assert.match(before.trim(),/^\d+[.,]\d+$/);
      async function visibleWeights(items){
        return page.evaluate(async ({course,items})=>{
          const url=new URL('/grade/edit/tree/index.php',location.origin);url.searchParams.set('id',course);
          const r=await fetch(url.href,{credentials:'same-origin',cache:'no-store'});if(!r.ok||r.url!==url.href)throw Error('Inventario no verificable');
          const d=new DOMParser().parseFromString(await r.text(),'text/html');
          const selector=items?'#grade_edit_tree_table tr.item:not(.categoryitem):not(.courseitem)':'#grade_edit_tree_table tr.category';
          return [...d.querySelectorAll(selector)].flatMap(row=>{
            const id=row.getAttribute('data-itemid'),name=row.querySelector(items?'.column-name .rowtitle .gradeitemheader':'.column-name .rowtitle')?.textContent.trim();
            const inputs=[...row.querySelectorAll('td.column-weight input')].filter(input=>input.name==='weight_'+id&&input.type==='text');
            if(!/^\d+$/.test(id||'')||!name||inputs.length!==1||!/^\d+(?:[.,]\d+)?$/.test(inputs[0].value.trim()))return [];
            return [{id,name,value:Number(inputs[0].value.replace(',','.'))}];
          });
        },{course:id,items});
      }
      const itemWeights=process.env.GRADEFLOW_EXPECT_ITEM_WEIGHT_CHANGE==='1';
      const weightsBefore=process.env.GRADEFLOW_EXPECT_WEIGHT_CHANGE==='1'||itemWeights?await visibleWeights(itemWeights):null;
      await page.getByRole('button',{name:'Activar GradeFlow'}).click();
      await page.getByRole('button',{name:'Configuración de GradeFlow'}).click();
      await page.getByText('Curso sin modelo guardado').first().waitFor();
      await page.getByRole('tab',{name:'Modelo RA'}).click();
      const excel=process.env.GRADEFLOW_TEST_EXCEL==='1';
      if(excel){
        await page.locator('dialog[open] input[type=file][accept=".xlsx"]').setInputFiles(path.join(__dirname,'local','quadern_professor_60_Servicis_en_xarxa.xlsx'));
        const review=page.locator('.gf-import-review');await review.getByText('Resultado de la importación').waitFor();
        assert.match(await review.innerText(),/15 relaciones · 8 RA · 100%/);
        const decisions=review.locator('.gf-import-proposals select');for(let i=0;i<await decisions.count();i++)await decisions.nth(i).selectOption('keep');
        await review.getByRole('button',{name:'Cargar modelo curricular'}).click();await page.getByText('Borrador importado.',{exact:false}).waitFor();
      }else{
        await page.getByRole('button',{name:'Edición de texto'}).click();
        await page.getByRole('textbox',{name:'Relaciones SA, RA, instrumento y peso'}).fill('SA1;RA1;AP.1.1;50\nSA1;RA1;AP.1.2;50');
      }
      await page.getByRole('tab',{name:'Moodle',exact:true}).click();
      await page.getByRole('tab',{name:'Estructura',exact:true}).click();
      await page.getByText(/categorías encontradas/).waitFor();
      await page.getByRole('tab',{name:'Adaptación',exact:true}).click();
      let code='AP.1.2',picker=page.getByLabel('Categoría padre de AP.1.2');
      if(excel){
        const picks=page.locator('select[aria-label^="Categoría padre de "]');
        let found=false;for(let i=0;i<await picks.count();i++){const p=picks.nth(i);const candidates=mode==='vacío'?p.locator('option[value^="new:"]'):p.locator('option').filter({hasText:'SA2 - Situación sintética'});if(await candidates.count()){picker=p;code=(await p.getAttribute('aria-label')).replace('Categoría padre de ','');found=true;break;}}
        if(!found)throw Error('No hay instrumento del Excel con SA nueva verificable.');
      }
      const options=await picker.locator('option').evaluateAll(ns=>ns.map(n=>({value:n.value,text:n.textContent})));
      const choice=mode==='vacío'?options.find(o=>excel?o.value.startsWith('new:'):o.value==='new:SA1'):options.find(o=>o.text.includes(excel?'SA2 - Situación sintética':'SA1 - Ejemplo sintético'));
      if(!choice)throw Error('No se encuentra el padre esperado para '+mode);
      await picker.selectOption(choice.value);await page.getByLabel('Confirmo que falta '+code).check();
      const text=await page.locator('dialog[open]').innerText();
      assert.ok(text.includes('Crear '+code+' dentro de'));
      if(mode==='vacío')assert.ok(text.includes('Crear '+choice.value.slice(4)+' dentro de'));
      const createButton=page.getByRole('button',{name:'Crear categorías seleccionadas (laboratorio)'});
      if(await createButton.count()===0)throw Error('No aparece el botón: '+(await page.locator('dialog[open]').innerText()));
      assert.equal(await createButton.isDisabled(),true);
      const impact=page.getByLabel('He revisado el impacto y acepto que la nota oficial puede cambiar');
      await impact.check();assert.equal(await createButton.isEnabled(),true);
      const selection=page.getByLabel('Confirmo que falta '+code);
      await selection.uncheck();assert.equal(await impact.isChecked(),false);assert.equal(await createButton.isDisabled(),true);
      await selection.check();await impact.check();
      await createButton.click();
      const message=page.getByText(/categorías creadas y verificadas|Proceso detenido/);
      await message.waitFor({timeout:30000});
      let result=await message.innerText();
      if(unavailable){
        assert.match(result,/media ponderada no está disponible/);assert.equal(categoryPosts,beforePosts);
        await page.goto(`http://localhost:8282/grade/edit/tree/index.php?id=${id}`);
        const names=await page.locator('tr.category .column-name .rowtitle').allTextContents();
        assert.equal(names.filter(n=>n.trim()==='AP.1.2').length,0);
        if(mode==='vacío')assert.equal(names.filter(n=>n.trim()==='SA1').length,0);
        console.log(`${shortname}: media ponderada no disponible; ninguna categoría enviada.`);continue;
      }
      if(process.env.GRADEFLOW_TEST_LOST_ITEM_RESPONSE==='1'){
        assert.match(result,/Proceso detenido.*Resultado incierto al enviar/);
        assert.equal(categoryPosts-beforePosts,1,'No se debe reenviar la escritura incierta');
      }else{
        assert.match(result,mode==='vacío'?/2 categorías creadas y verificadas/:/1 categorías creadas y verificadas/);
        assert.match(result,/media ponderada, rango 0–10 y aprobado 5/);
      }
      if(weightsBefore){
        if(process.env.GRADEFLOW_TEST_DELAYED_ITEM==='1'){
          if(teacherMode!=='parcial'||!itemWeights||process.env.GRADEFLOW_TEST_CONCURRENT_ITEM==='1')throw Error('Escenario diferido inválido.');
          const taskid=injectItem();
          if(process.env.GRADEFLOW_TEST_ASYNC_REGRADE==='1')await waitForAdhoc(taskid);
          const retry=page.getByRole('button',{name:'Volver a comparar los ítems existentes'});
          await retry.click();await page.getByText('La comparación es parcial y no verifica la creación ni cambios posteriores.',{exact:false}).waitFor();
          assert.equal(categoryPosts-beforePosts,1,'La comparación no debe reenviar categorías');
          result+=' '+await retry.locator('xpath=following-sibling::p[1]').innerText();
        }
        const afterWeights=await visibleWeights(itemWeights),changed=weightsBefore.filter(before=>afterWeights.some(after=>after.id===before.id&&after.value!==before.value));
        assert.ok(changed.length,`Se esperaba un cambio de ponderación visible en Moodle (elementos legibles antes: ${weightsBefore.length}, después: ${afterWeights.length}; valores antes: ${weightsBefore.map(x=>x.value).join(',')}; después: ${afterWeights.map(x=>x.value).join(',')})`);
        for(const weight of changed){
          const current=afterWeights.find(after=>after.id===weight.id);
          assert.ok(result.includes(`${weight.name} (ponderación mostrada: ${weight.value} → ${current.value})`),'No se informó el cambio exacto de una ponderación observada');
        }
      }
      if(process.env.GRADEFLOW_EXPECT_IMPACT){
        const retry=page.getByRole('button',{name:'Volver a comparar los totales visibles'});
        for(let i=0;i<20&&result.includes('No se han podido comparar');i++){
          await page.waitForTimeout(1000);await retry.click();await page.waitForFunction(()=>![...document.querySelectorAll('button')].find(b=>b.textContent==='Volver a comparar los totales visibles')?.disabled);result=await message.innerText();
        }
      }
      if(process.env.GRADEFLOW_EXPECT_IMPACT==='changed')assert.match(result,/Se han observado cambios en \d+ de \d+ totales de curso legibles en esta página/);
      if(process.env.GRADEFLOW_EXPECT_IMPACT==='unchanged')assert.match(result,/No se han observado cambios en los \d+ totales de curso legibles en esta página/);
      if(process.env.GRADEFLOW_EXPECT_IMPACT)assert.match(result,/Solo se compara la página actual, no todo el curso/);
      if(mode==='parcial'){
        await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
        await page.locator('#user-grades').waitFor({timeout:45000});
        const after=await page.locator('#user-grades tr.userrow td.course .gradevalue').first().innerText();
        if(process.env.GRADEFLOW_ALLOW_GRADE_CHANGE==='1'){
          console.log('Impacto permitido: revisar también la comparación completa del libro.');
        }else if(process.env.GRADEFLOW_EXPECT_GRADE_CHANGE==='1'){
          assert.notEqual(after.trim(),before.trim(),'Se esperaba observar un cambio en el total del curso.');
        }else{
          assert.equal(after.trim(),before.trim(),'La nota del curso ha cambiado tras crear la categoría vacía.');
        }
        console.log(`${shortname}: total del curso ${before.trim()} → ${after.trim()}.`);
      }
      console.log(`${shortname}: ${result}`);
    }

  } finally {
    if (context) await context.close();
    fs.rmSync(profile,{recursive:true,force:true});
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
