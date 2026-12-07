// Writes only to a dedicated local fixture after an interrupted creation.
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
    const teacher=process.env.GRADEFLOW_TEACHER_MODE==='vacío';
    const teacherSuffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'';
    if(teacher&&!/^[1-9]\d{0,2}$/.test(teacherSuffix))throw Error('Sufijo docente inválido.');
    await page.locator('#username').fill(teacher?'gfeditempty'+teacherSuffix:'admin');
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
    const shortname='GF-CREATE-EMPTY'+suffix,name='GradeFlow creación vacío'+label;
    const id=await getCourse(shortname,name);
    await page.goto(`http://localhost:8282/grade/edit/tree/index.php?id=${id}`);
    const before=await page.locator('tr.category .column-name .rowtitle').allTextContents();
    assert.equal(before.filter(x=>x.trim()==='SA1').length,1);
    assert.equal(before.filter(x=>x.trim()==='AP.1.2').length,0);
    await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
    if(teacher){const skip=page.getByRole('button',{name:'Skip tour'});try{await skip.waitFor({state:'visible',timeout:4000});await skip.click();}catch(e){if(!String(e).includes('Timeout'))throw e;}}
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
    const chosen=await picker.locator('option:checked').innerText();assert.match(chosen,/SA1/);
    await page.getByLabel('Confirmo que falta AP.1.2').check();
    const plan=await page.locator('dialog[open]').innerText();
    assert.match(plan,/Crear AP\.1\.2 dentro de/);assert.doesNotMatch(plan,/Crear SA1 dentro de/);
    await page.getByLabel('He revisado el impacto y acepto que la nota oficial puede cambiar').check();
    await page.getByRole('button',{name:'Crear categorías seleccionadas (laboratorio)'}).click();
    const result=page.getByText(/1 categorías creadas y verificadas|Proceso detenido/);await result.waitFor();
    assert.match(await result.innerText(),/1 categorías creadas y verificadas/);
    await page.goto(`http://localhost:8282/grade/edit/tree/index.php?id=${id}`);
    const after=await page.locator('tr.category .column-name .rowtitle').allTextContents();
    assert.equal(after.filter(x=>x.trim()==='SA1').length,1);
    assert.equal(after.filter(x=>x.trim()==='AP.1.2').length,1);
    console.log('Recuperación verificada: SA1 reutilizada, instrumento creado una vez.');

  } finally {
    if (context) await context.close();
    fs.rmSync(profile,{recursive:true,force:true});
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
