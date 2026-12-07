// Optional read-only browser smoke test. Requires Playwright and a Chromium build with extensions.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const workbook = path.join(__dirname, 'local', 'quadern_professor_60_Servicis_en_xarxa.xlsx');
const executablePath = process.env.GRADEFLOW_CHROMIUM;
if (!executablePath) throw Error('Indica GRADEFLOW_CHROMIUM con la ruta de Chromium.');
(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'gradeflow-lab-'));
  const extension = path.join(__dirname, 'build', 'extension');
  let context;
  try {
    context = await chromium.launchPersistentContext(profile, {executablePath, headless: true,
      args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`]});
    await context.route('**/*', route => { const url=new URL(route.request().url()); return url.origin==='http://localhost:8282'||['data:','blob:','chrome-extension:'].includes(url.protocol)?route.continue():route.abort('blockedbyclient'); });
    const page = await context.newPage();
    await page.goto('http://localhost:8282/login/index.php');
    const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'';
    const teacher=process.env.GRADEFLOW_TEACHER_MODE||'';
    if(teacher&&!['vacío','parcial'].includes(teacher))throw Error('Modo docente no válido.');
    if(teacher&&!/^[1-9]\d{0,2}$/.test(suffix))throw Error('Se requiere sufijo de docente válido.');
    await page.locator('#username').fill(teacher?'gfedit'+(teacher==='vacío'?'empty':'partial')+suffix:'admin');
    await page.locator('#password').fill('LocalGradeFlow!2026');
    await page.locator('#loginbtn').click();
    if(teacher&&process.env.GRADEFLOW_OTHER_COURSE_ID){
      const other=process.env.GRADEFLOW_OTHER_COURSE_ID;if(!/^[1-9]\d*$/.test(other))throw Error('Curso ajeno inválido.');
      const access=await page.evaluate(async id=>{const r=await fetch('/grade/report/grader/index.php?id='+id,{credentials:'same-origin'});const d=new DOMParser().parseFromString(await r.text(),'text/html');return {status:r.status,grader:!!d.querySelector('#user-grades')};},other);
      assert.equal(access.grader,false,'El docente ha accedido al calificador de otro curso.');
      console.log('Acceso al calificador de otro curso denegado.');
    }

    for (const shortname of teacher?['GF-CREATE-'+(teacher==='vacío'?'EMPTY':'PARTIAL')+suffix]:['GF-VACIO', 'GF-PARCIAL']) {
      // Resolve course IDs from Moodle, not from assumptions about a fresh installation.
      const courseId = await page.evaluate(async shortname => {
        const response = await fetch('/course/search.php?search=' + encodeURIComponent(shortname), {credentials: 'same-origin'});
        if (!response.ok) throw Error('No se pudo consultar la lista de cursos.');
        const html = await response.text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const links = [...doc.querySelectorAll('a[href*="/course/view.php?id="]')];
        const candidates = links.filter(a => { const expected=shortname.startsWith('GF-CREATE-EMPTY')?'GradeFlow creación vacío '+shortname.slice(15):shortname.startsWith('GF-CREATE-PARTIAL')?'GradeFlow creación parcial '+shortname.slice(17):shortname === 'GF-VACIO' ? 'GradeFlow vacío' : 'GradeFlow parcial'; return a.textContent.includes(expected); });
        const ids = [...new Set(candidates.map(a => new URL(a.href).searchParams.get('id')))];
        if (ids.length !== 1 || !/^\d+$/.test(ids[0])) throw Error('No se identifica un curso único: ' + shortname);
        return ids[0];
      }, shortname);
      await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${courseId}`);
      if(teacher){ const skip=page.getByRole('button',{name:'Skip tour'}); try{await skip.waitFor({state:'visible',timeout:4000});await skip.click();}catch(e){if(!String(e).includes('Timeout'))throw e;} }
      await page.getByRole('button', {name:'Activar GradeFlow'}).click();
      await page.getByRole('button', {name:'Configuración de GradeFlow'}).click();
      await page.getByRole('tab', {name:'Modelo RA'}).click();
      await page.locator('dialog[open] input[type=file][accept=".xlsx"]').setInputFiles(workbook);
      const review = page.locator('.gf-import-review');
      await review.getByText('Resultado de la importación').waitFor();
      const summary = await review.innerText();
      assert.match(summary, /15 relaciones · 8 RA · 100%/);
      const decisions = review.locator('.gf-import-proposals select');
      const count = await decisions.count();
      for (let i=0; i<count; i++) await decisions.nth(i).selectOption('keep');
      page.once('dialog', dialog => dialog.accept());
      await review.getByRole('button', {name:'Cargar modelo curricular'}).click();
      await page.getByText('Borrador importado.', {exact:false}).waitFor();
      await page.getByRole('tab', {name:'Moodle', exact:true}).click();
      await page.getByRole('tab', {name:'Estructura', exact:true}).click();
      const dialog = page.locator('dialog[open]');
      await dialog.getByText(/categorías encontradas/).waitFor();
      const structure = await dialog.innerText();
      await page.getByRole('tab', {name:'Adaptación', exact:true}).click();
      const adaptation = await dialog.innerText();
      assert.match(adaptation, /Revisa las categorías sin coincidencia/);
      assert.equal(await dialog.locator('input[type=checkbox]:checked').count(), 0);
      console.log(`${shortname}: 15 relaciones, 8 RA, 100%; ${count} decisiones; ${structure.match(/\d+ categorías encontradas/)[0]}; plan sin selecciones.`);
    }
  } finally {
    if (context) await context.close();
    fs.rmSync(profile, {recursive:true, force:true});
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
