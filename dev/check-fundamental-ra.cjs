// Read-only RA checks against the isolated synthetic Moodle fixture.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
if(!process.env.GRADEFLOW_CHROMIUM)throw Error('Indica GRADEFLOW_CHROMIUM.');
(async()=>{
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'gradeflow-ra-'));
 let context;
 try{
  const ext=path.join(__dirname,'build','extension');
  context=await chromium.launchPersistentContext(profile,{executablePath:process.env.GRADEFLOW_CHROMIUM,headless:true,serviceWorkers:'block',
   args:[`--disable-extensions-except=${ext}`,`--load-extension=${ext}`,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
  await context.route('**/*',route=>{const u=new URL(route.request().url());return u.origin==='http://localhost:8282'||['data:','blob:','chrome-extension:'].includes(u.protocol)?route.continue():route.abort('blockedbyclient');});
  const page=await context.newPage();
  await page.goto('http://localhost:8282/login/index.php');
  await page.locator('#username').fill('gfeditempty'+(process.env.GRADEFLOW_FIXTURE_SUFFIX||''));await page.locator('#password').fill('LocalGradeFlow!2026');await page.locator('#loginbtn').click();
  const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'';if(!/^[1-9]\d{0,2}$/.test(suffix))throw Error('Sufijo inválido.');
  const id=await page.evaluate(async(suffix)=>{
   const response=await fetch('/course/search.php?search=GF-CREATE-EMPTY'+suffix);if(!response.ok)throw Error('No se pudo consultar el curso.');
   const doc=new DOMParser().parseFromString(await response.text(),'text/html');
   const ids=[...new Set([...doc.querySelectorAll('a[href*="/course/view.php?id="]')].filter(a=>a.textContent.includes('GradeFlow creación vacío '+suffix)).map(a=>new URL(a.href).searchParams.get('id')))];
   if(ids.length!==1||!/^\d+$/.test(ids[0]))throw Error('Curso sintético no identificado.');return ids[0];
  },suffix);
  await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
  const skip=page.getByRole('button',{name:'Skip tour'});try{await skip.waitFor({state:'visible',timeout:4000});await skip.click();}catch(e){if(!String(e).includes('Timeout'))throw e;}
  await page.getByRole('button',{name:'Activar GradeFlow'}).click();await page.getByRole('button',{name:'Vista RA',exact:true}).click();
  const view=page.locator('.gf-ra-view');await view.getByText('Vista por resultados de aprendizaje').waitFor();
  const row=async name=>view.locator('tr').filter({hasText:name}).innerText();
  const zero=await row('RA Cero'),missing=await row('RA Sin Nota'),pending=await row('RA Pendiente'),normal=await row('Vínculo Ficticio'),higher=await row('Ficticio 02');
  assert.match(zero,/4,00/);assert.match(zero,/Suspenso por fundamental/);
  assert.match(missing,/Sin nota comparable/);assert.match(missing,/No calculable/);
  assert.match(pending,/6,50/);assert.match(pending,/Fundamental pendiente/);
  assert.match(normal,/7,50/);assert.match(normal,/Aprobado/);assert.match(normal,/Final calculada/);
  assert.match(higher,/6,00/);assert.match(higher,/Suspenso por fundamental/);
  await view.getByRole('button',{name:'Mostrar u ocultar las categorías de RA1'}).click();
  const sample=view.locator('tr').filter({hasText:'Ficticio 02'}),ra1=sample.locator('td[data-ra="RA1"]'),fundamental=ra1.locator('.gf-ra-item').filter({hasText:'AP-Q.1.2.x'}),ordinary=ra1.locator('.gf-ra-item').filter({hasText:'AA-Q.1.1.x'});
  assert.match(await fundamental.innerText(),/Fundamental/);assert.doesNotMatch(await ordinary.innerText(),/Fundamental/);
  await view.getByRole('button',{name:'Mostrar u ocultar las categorías de RA2'}).click();const shared=sample.locator('td[data-ra="RA2"] .gf-ra-item').filter({hasText:'AP-Q.1.2.x'});assert.doesNotMatch(await shared.innerText(),/Fundamental/);
  console.log('Docente: fundamental identificada por relación; suspensa, aprobada, pendiente y ausencia verificadas.');
 }finally{if(context)await context.close();fs.rmSync(profile,{recursive:true,force:true});}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
