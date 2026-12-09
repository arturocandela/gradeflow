// Read-only browser verification as the synthetic single-course teacher.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'',phase=process.env.GRADEFLOW_PHASE||'';
if(!/^[1-9]\d{0,2}$/.test(suffix)||!['prepare','resolve'].includes(phase)||!process.env.GRADEFLOW_CHROMIUM)throw Error('Parámetros inválidos.');
(async()=>{
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'gradeflow-simultaneous-'));let context;
 try{
  const ext=path.join(__dirname,'build','extension');
  context=await chromium.launchPersistentContext(profile,{executablePath:process.env.GRADEFLOW_CHROMIUM,headless:true,serviceWorkers:'block',args:[`--disable-extensions-except=${ext}`,`--load-extension=${ext}`,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
  await context.route('**/*',route=>{const u=new URL(route.request().url());return u.origin==='http://localhost:8282'||['data:','blob:','chrome-extension:'].includes(u.protocol)?route.continue():route.abort('blockedbyclient');});
  const page=await context.newPage();await page.goto('http://localhost:8282/login/index.php');
  await page.locator('#username').fill('gfeditempty'+suffix);await page.locator('#password').fill('LocalGradeFlow!2026');await page.locator('#loginbtn').click();
  const id=await page.evaluate(async suffix=>{const res=await fetch('/course/search.php?search=GF-CREATE-EMPTY'+suffix);if(!res.ok)throw Error('Búsqueda fallida');const d=new DOMParser().parseFromString(await res.text(),'text/html');const ids=[...new Set([...d.querySelectorAll('a[href*="/course/view.php?id="]')].filter(a=>a.textContent.includes('GradeFlow creación vacío '+suffix)).map(a=>new URL(a.href).searchParams.get('id')))];if(ids.length!==1||!/^\d+$/.test(ids[0]))throw Error('Curso ambiguo');return ids[0];},suffix);
  await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
  const skip=page.getByRole('button',{name:'Skip tour'});try{await skip.waitFor({state:'visible',timeout:4000});await skip.click();}catch(e){if(!String(e).includes('Timeout'))throw e;}
  await page.getByRole('button',{name:'Activar GradeFlow'}).click();await page.getByRole('button',{name:'Vista RA',exact:true}).click();
  const view=page.locator('.gf-ra-view');await view.getByText('Vista por resultados de aprendizaje').waitFor();
  if(!(await view.locator('td[data-ra="RA1"]').count()))throw Error('Vista RA sin datos: '+(await view.innerText()).slice(0,1000));
  const row=view.locator('tr').filter({hasText:'Ficticio 02'}),ra=row.locator('td[data-ra="RA1"]'),mark=row.locator('.gf-ra-provisional');
  assert.match(await ra.innerText(),/Suspenso por fundamental/);
  if(phase==='prepare'){
   assert.match(await ra.innerText(),/Sin nota comparable/);assert.match(await mark.innerText(),/6\s+Orientativa/);assert.doesNotMatch(await mark.innerText(),/Límite por RA|Final calculada/);
  }else{
   assert.doesNotMatch(await ra.innerText(),/Sin nota comparable/);assert.match(await mark.innerText(),/4\s+Final calculada/);assert.match(await mark.innerText(),/Límite por RA/);
  }
  console.log(`Docente local: fundamentales simultáneas, fase ${phase}, verificada.`);
 }finally{if(context)await context.close();fs.rmSync(profile,{recursive:true,force:true});}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
