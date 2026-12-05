// Read-only control-safety checks on local Moodle with a disposable Chromium profile.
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
    for (const [shortname,name,expected] of [
      ['GF-PARCIAL','GradeFlow parcial','missing'],
      ['GF-VINCULOS','GradeFlow vínculos sintéticos','valid']
    ]) {
      const id=await getCourse(shortname,name);
      await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
      await page.getByRole('button',{name:'Activar GradeFlow'}).click();
      await page.getByRole('button',{name:'Configuración de GradeFlow'}).click();
      await page.getByRole('tab',{name:'Evaluación',exact:true}).click();
      await page.getByRole('button',{name:'Control de evaluación',exact:true}).click();
      const text=expected==='valid'?'Escala No hecho / Hecho encontrada':'No se encuentra la escala No hecho / Hecho.';
      await page.getByText(text,{exact:false}).waitFor();
      const create=page.getByRole('button',{name:/Crear los .* ítems pendientes/});
      assert.equal(await create.isDisabled(),true);
      await page.getByLabel('He revisado la agregación y comprobaré las notas oficiales después').check();
      assert.equal(await create.isEnabled(),expected==='valid');
      console.log(`${shortname}: escala ${expected}; revisión de agregación comprobada, sin crear controles.`);
    }

  } finally {
    if (context) await context.close();
    fs.rmSync(profile,{recursive:true,force:true});
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
