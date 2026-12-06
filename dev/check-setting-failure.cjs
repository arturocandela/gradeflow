// Simulates a failed post-write read in a fresh dedicated local fixture.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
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
    if(!/^[1-9]\d{0,2}$/.test(suffix))throw Error('Usa un sufijo de fixture explícito.');
    const id=await getCourse('GF-CREATE-EMPTY'+suffix,'GradeFlow creación vacío '+suffix);
    await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
    await page.getByRole('button',{name:'Activar GradeFlow'}).click();
    await page.getByRole('button',{name:'Configuración de GradeFlow'}).click();
    await page.getByText('Curso sin modelo guardado').first().waitFor();
    await page.getByRole('tab',{name:'Modelo RA'}).click();
    await page.getByRole('button',{name:'Edición de texto'}).click();
    await page.getByRole('textbox',{name:'Relaciones SA, RA, instrumento y peso'}).fill('SA1;RA1;AP.1.1;50\nSA1;RA1;AP.1.2;50');
    await page.getByRole('tab',{name:'Moodle',exact:true}).click();
    await page.getByRole('tab',{name:'Estructura',exact:true}).click();await page.getByText(/categorías encontradas/).waitFor();
    await page.getByRole('tab',{name:'Adaptación',exact:true}).click();
    await page.getByLabel('Categoría padre de AP.1.2').selectOption('new:SA1');
    await page.getByLabel('Confirmo que falta AP.1.2').check();
    await page.getByLabel('He revisado el impacto y acepto que la nota oficial puede cambiar').check();
    let posts=0,blocked=0;
    await page.route('**/grade/edit/tree/category.php*',route=>{
      const req=route.request(),url=new URL(req.url());
      if(req.method()==='POST')posts++;
      if(req.method()==='GET'&&url.searchParams.has('id')&&posts>0){blocked++;return route.abort('failed');}
      return route.continue();
    });
    await page.getByRole('button',{name:'Crear categorías seleccionadas (laboratorio)'}).click();
    const status=page.getByText('Categoría SA1 creada, pero sus ajustes no han podido confirmarse.',{exact:false});
    await status.waitFor({timeout:30000});assert.equal(posts,1);assert.ok(blocked>=1);
    await page.waitForTimeout(1000);assert.equal(posts,1);
    await page.goto(`http://localhost:8282/grade/edit/tree/index.php?id=${id}`);
    const names=await page.locator('tr.category .column-name .rowtitle').allTextContents();
    assert.equal(names.filter(n=>n.trim()==='SA1').length,1);assert.equal(names.filter(n=>n.trim()==='AP.1.2').length,0);
    console.log('Lectura posterior interrumpida: categoría creada, configuración no confirmada y ningún reintento.');

  } finally {
    if (context) await context.close();
    fs.rmSync(profile,{recursive:true,force:true});
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
