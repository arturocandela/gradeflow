// Mutates a dedicated local fixture to simulate a teacher correcting grade pass.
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
    await page.locator('#username').fill('admin');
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
    const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'';
    if(!/^\d{0,3}$/.test(suffix))throw Error('Sufijo no válido.');
    const label=suffix?' '+suffix:'';
    if(!suffix)throw Error('Esta prueba requiere un sufijo de fixture explícito.');
    const id=await getCourse('GF-RECOM-BAD'+suffix,'GradeFlow recomendación revisar'+label);
    await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
    await page.getByRole('button',{name:'Activar GradeFlow'}).click();
    await page.getByRole('button',{name:'Configuración de GradeFlow'}).click();
    await page.getByText('Hay ajustes diferentes de la recomendación',{exact:false}).waitFor({state:'attached'});
    assert.equal(await page.locator('.gf-settings-dot-warning:visible').count(),1);
    await page.getByRole('tab',{name:'Moodle',exact:true}).click();
    await page.getByRole('tab',{name:'Estructura',exact:true}).click();
    const php=String.raw`define('CLI_SCRIPT',true); require '/var/www/html/config.php'; require_once $CFG->libdir.'/gradelib.php'; if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new Exception('Fuera del laboratorio'); $s=getenv('GRADEFLOW_FIXTURE_SUFFIX'); if(!preg_match('/^\d{1,3}$/',$s))throw new Exception('Sufijo inválido'); $c=$DB->get_record('course',['shortname'=>'GF-RECOM-BAD'.$s],'id',MUST_EXIST); $g=grade_item::fetch_course_item($c->id); if((float)$g->gradepass!==0.0)throw new Exception('Fixture ya utilizada'); $g->gradepass=5; $g->update('gradeflow-lab');`;
    execFileSync('docker',['compose','-p','gradeflow-lab','-f',path.join(__dirname,'compose.yaml'),'exec','-T','-u','www-data','-e','GRADEFLOW_FIXTURE_SUFFIX='+suffix,'web','php','-r',php],{stdio:'pipe'});
    await page.getByRole('button',{name:'Actualizar estructura'}).click();
    await page.getByText('Los ajustes reconocidos coinciden con la recomendación',{exact:false}).waitFor({timeout:30000});
    assert.equal(await page.locator('.gf-settings-dot-warning:visible').count(),0);
    assert.doesNotMatch(await page.getByRole('tab',{name:'Moodle',exact:true}).getAttribute('class'),/gf-tab-warning/);
    console.log('La corrección nativa se detectó y el aviso amarillo desapareció.');

  } finally {
    if (context) await context.close();
    fs.rmSync(profile,{recursive:true,force:true});
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
