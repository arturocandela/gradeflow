// Read-only recommendation checks using dedicated local fixtures.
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
    if(!/^\d{0,3}$/.test(suffix))throw Error('Sufijo no válido.');
    const label=suffix?' '+suffix:'';
    let categoryPosts=0;
    page.on('request',req=>{if(req.method()==='POST'&&new URL(req.url()).pathname==='/grade/edit/tree/category.php')categoryPosts++;});
    for(const [shortname,name,warning,reason] of [
      ['GF-RECOM-OK'+suffix,'GradeFlow recomendación conforme'+label,false,null],
      ['GF-RECOM-BAD'+suffix,'GradeFlow recomendación revisar'+label,true,/No tiene aprobado 5/],
      ['GF-RECOM-NAT'+suffix,'GradeFlow recomendación natural'+label,true,/No usa media ponderada de calificaciones/]
    ]){
      const id=await getCourse(shortname,name);
      await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
      await page.locator('#user-grades').waitFor({timeout:45000});
      const official=page.locator('#user-grades tr.userrow td.course .gradevalue');
      const before=(await official.innerText()).trim();assert.match(before,/^7[.,]00$/);
      await page.getByRole('button',{name:'Activar GradeFlow'}).click();
      await page.getByRole('button',{name:'Configuración de GradeFlow'}).click();
      const summary=warning?'Hay ajustes diferentes de la recomendación':'Los ajustes reconocidos coinciden con la recomendación';
      await page.getByText(summary,{exact:false}).waitFor({state:'attached',timeout:30000});
      assert.equal(await page.locator('.gf-settings-dot-warning:visible').count(),warning?1:0);
      await page.getByRole('tab',{name:'Moodle',exact:true}).click();
      await page.getByRole('tab',{name:'Estructura',exact:true}).click();
      const dialog=page.locator('dialog[open]');const content=await dialog.innerText();
      if(warning){assert.match(content,reason);assert.match(await page.getByRole('tab',{name:'Moodle',exact:true}).getAttribute('class'),/gf-tab-warning/);}
      if(shortname.startsWith('GF-RECOM-NAT')&&process.env.GRADEFLOW_EXPECT_HIDDEN_WEIGHTED==='1')assert.match(content,/La media ponderada no aparece entre las opciones disponibles/);
      assert.doesNotMatch(content,/AP-Q\.1\.1\.x - Instrumento sintético: No tiene aprobado/);
      assert.match(content,/Las ponderaciones concretas no se han verificado|Revisa también pesos/);
      assert.equal((await official.innerText()).trim(),before);
      console.log(`${shortname}: recomendación ${warning?'advertida':'conforme'}; nota oficial sin cambios.`);
    }
    assert.equal(categoryPosts,0);

  } finally {
    if (context) await context.close();
    fs.rmSync(profile,{recursive:true,force:true});
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
