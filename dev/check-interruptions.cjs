// Mutates dedicated synthetic courses; simulate concurrency and interrupted writes locally only.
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
    const scenario=process.env.GRADEFLOW_TEACHER_SCENARIO||'';
    const base=process.env.GRADEFLOW_FIXTURE_BASE||'5';
    if(!/^[1-9]\d{0,2}$/.test(base)||Number(base)>=999)throw Error('Sufijo base no válido.');
    const next=String(Number(base)+1);
    if(scenario&&!['concurrent','interrupted'].includes(scenario))throw Error('Escenario docente inválido.');
    await page.goto('http://localhost:8282/login/index.php');
    await page.locator('#username').fill(scenario?(scenario==='concurrent'?'gfeditpartial'+base:'gfeditempty'+next):'admin');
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
    async function prepare(shortname,name,mode){
      const id=await getCourse(shortname,name);
      await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
      if(scenario){const skip=page.getByRole('button',{name:'Skip tour'});try{await skip.waitFor({state:'visible',timeout:4000});await skip.click();}catch(e){if(!String(e).includes('Timeout'))throw e;}}
      await page.getByRole('button',{name:'Activar GradeFlow'}).click();
      await page.getByRole('button',{name:'Configuración de GradeFlow'}).click();
      await page.getByText('Curso sin modelo guardado').first().waitFor();
      await page.getByRole('tab',{name:'Modelo RA'}).click();
      await page.getByRole('button',{name:'Edición de texto'}).click();
      await page.getByRole('textbox',{name:'Relaciones SA, RA, instrumento y peso'}).fill('SA1;RA1;AP.1.1;50\nSA1;RA1;AP.1.2;50');
      await page.getByRole('tab',{name:'Moodle',exact:true}).click();
      await page.getByRole('tab',{name:'Estructura',exact:true}).click();await page.getByText(/categorías encontradas/).waitFor();
      await page.getByRole('tab',{name:'Adaptación',exact:true}).click();
      const picker=page.getByLabel('Categoría padre de AP.1.2');
      const options=await picker.locator('option').evaluateAll(ns=>ns.map(n=>({value:n.value,text:n.textContent})));
      const choice=mode==='vacío'?options.find(o=>o.value==='new:SA1'):options.find(o=>o.text.includes('SA1 - Ejemplo sintético'));
      if(!choice)throw Error('No se encuentra el padre esperado para '+mode);
      await picker.selectOption(choice.value);await page.getByLabel('Confirmo que falta AP.1.2').check();
      return id;
    }
    let posts=0;
    await page.route('**/grade/edit/tree/category.php*',route=>{
      if(route.request().method()==='POST')posts++;
      return route.continue();
    });
    if(scenario!=='interrupted'){
    await prepare('GF-CREATE-PARTIAL'+base,'GradeFlow creación parcial '+base,'parcial');
    page.once('dialog',async dialog=>{
      const php=process.env.GRADEFLOW_AGGREGATION_CHANGE==='1'
        ? String.raw`define('CLI_SCRIPT',true); require '/var/www/html/config.php'; require_once $CFG->libdir.'/gradelib.php'; if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new Exception('Fuera del laboratorio'); $s=getenv('GRADEFLOW_FIXTURE_SUFFIX'); if(!preg_match('/^[1-9]\d{0,2}$/',$s))throw new Exception('Sufijo inválido'); $c=$DB->get_record('course',['shortname'=>'GF-CREATE-PARTIAL'.$s],'id',MUST_EXIST); $g=grade_category::fetch(['courseid'=>$c->id,'fullname'=>'SA1 - Ejemplo sintético']); if(!$g||$g->aggregation!=GRADE_AGGREGATE_SUM)throw new Exception('Fixture ya utilizada'); $g->aggregation=GRADE_AGGREGATE_MEAN; $g->update('gradeflow-lab');`
        : String.raw`define('CLI_SCRIPT',true); require '/var/www/html/config.php'; require_once $CFG->libdir.'/gradelib.php'; if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new Exception('Fuera del laboratorio'); $s=getenv('GRADEFLOW_FIXTURE_SUFFIX'); if(!preg_match('/^[1-9]\d{0,2}$/',$s))throw new Exception('Sufijo inválido'); $c=$DB->get_record('course',['shortname'=>'GF-CREATE-PARTIAL'.$s],'id',MUST_EXIST); if($DB->record_exists('grade_categories',['courseid'=>$c->id,'fullname'=>'SA9 - Cambio concurrente']))throw new Exception('Fixture ya utilizada'); $g=new grade_category(['courseid'=>$c->id,'fullname'=>'SA9 - Cambio concurrente'],false); $g->insert();`;
      try{execFileSync('docker',['compose','-p','gradeflow-lab','-f',path.join(__dirname,'compose.yaml'),'exec','-T','-u','www-data','-e','GRADEFLOW_FIXTURE_SUFFIX='+base,'web','php','-r',php],{stdio:'pipe'});await dialog.accept();}
      catch(error){await dialog.dismiss();throw error;}
    });
    await page.getByLabel('He revisado el impacto y acepto que la nota oficial puede cambiar').check();
    await page.getByRole('button',{name:'Crear categorías seleccionadas (laboratorio)'}).click();
    await page.getByText('La estructura ha cambiado.',{exact:false}).waitFor();assert.equal(posts,0);
    console.log(process.env.GRADEFLOW_AGGREGATION_CHANGE==='1'?'Cambio concurrente de agregación detectado antes del envío.':'Cambio concurrente de estructura detectado antes del envío.');
    }
    await page.unroute('**/grade/edit/tree/category.php*');
    if(scenario!=='concurrent'){
    let attempts=0;
    await page.route('**/grade/edit/tree/category.php*',route=>{
      if(route.request().method()==='POST'&&++attempts===2)return route.abort('failed');
      return route.continue();
    });
    await prepare('GF-CREATE-EMPTY'+next,'GradeFlow creación vacío '+next,'vacío');
    page.once('dialog',d=>d.accept());
    await page.getByLabel('He revisado el impacto y acepto que la nota oficial puede cambiar').check();
    await page.getByRole('button',{name:'Crear categorías seleccionadas (laboratorio)'}).click();
    await page.getByText('1 categorías verificadas.',{exact:false}).waitFor();
    const error=await page.getByText('1 categorías verificadas.',{exact:false}).innerText();
    assert.match(error,/Resultado incierto/);assert.match(error,/Revisa Moodle antes de repetir/);assert.equal(attempts,2);
    await page.waitForTimeout(1000);assert.equal(attempts,2);
    console.log('Interrupción parcial: una categoría verificada, fallo reportado y ningún reintento.');
    }

  } finally {
    if (context) await context.close();
    fs.rmSync(profile,{recursive:true,force:true});
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
