// Local Moodle only. Uses a disposable Chromium profile; never accesses Aules.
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
    for (const [shortname, name, categoryCount] of [
      ['GF-VACIO','GradeFlow vacío',1], ['GF-PARCIAL','GradeFlow parcial',4]
    ]) {
      const id = await getCourse(shortname, name);
      await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
      assert.equal(await page.locator('#user-grades tr.userrow').count(), 20);
      await page.getByRole('button',{name:'Activar GradeFlow'}).click();
      await page.getByRole('button',{name:'Configuración de GradeFlow'}).click();
      await page.getByRole('tab',{name:'Moodle',exact:true}).click();
      await page.getByRole('tab',{name:'Estructura',exact:true}).click();
      const dialog=page.locator('dialog[open]');
      await dialog.getByText(new RegExp(`${categoryCount} categorías encontradas`)).waitFor();
      console.log(`${shortname}: extensión activa, 20 alumnos y ${categoryCount} categorías.`);
    }
    const id = await getCourse('GF-VINCULOS','GradeFlow vínculos sintéticos');
    const openBindings = async () => {
      await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
      await page.getByRole('button',{name:'Activar GradeFlow'}).click();
      const nativeIds = await page.locator('#user-grades tr.heading th.categoryitem').evaluateAll(nodes => nodes.filter(n => n.textContent.includes('AP-Q.1.2.x')).map(n => n.getAttribute('data-itemid')));
      assert.equal(nativeIds.length,1);
      await page.getByRole('button',{name:'Configuración de GradeFlow'}).click();
      await page.getByText('Modelo guardado en Moodle (GF-CONFIG)').first().waitFor();
      await page.getByRole('tab',{name:'Moodle',exact:true}).click();
      await page.getByRole('tab',{name:'Vinculaciones',exact:true}).click();
      const select = page.getByLabel('Categoría Moodle para AP-Q.1.2.x');
      if (!await select.isVisible()) await page.getByRole('button',{name:'Ver todos los instrumentos'}).click();
      const choices = await select.locator('option').evaluateAll(nodes => nodes.map(n => ({id:n.value, label:n.textContent})));
      assert.equal(choices.filter(o => o.id===nativeIds[0] && o.label.includes('AP-Q.1.2.x')).length,1);
      return {select, nativeId:nativeIds[0]};
    };
    let {select,nativeId} = await openBindings();
    assert.equal(await select.inputValue(),nativeId, 'El curso de prueba debe empezar con el vínculo guardado.');
    await select.selectOption('');
    await page.getByRole('button',{name:'Guardar modelo y vínculos'}).click();
    await page.getByText('Modelo guardado en Moodle (GF-CONFIG)').first().waitFor();
    ({select,nativeId} = await openBindings());
    assert.equal(await select.inputValue(),'');
    await select.selectOption(nativeId);
    await page.getByRole('button',{name:'Guardar modelo y vínculos'}).click();
    await page.getByText('Modelo guardado en Moodle (GF-CONFIG)').first().waitFor();
    ({select,nativeId} = await openBindings());
    assert.equal(await select.inputValue(),nativeId);
    console.log('GF-VINCULOS: vínculo, desvinculación y restauración verificados mediante el total nativo.');
  } finally {
    if (context) await context.close();
    fs.rmSync(profile,{recursive:true,force:true});
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
