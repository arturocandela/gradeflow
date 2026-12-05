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
  await page.locator('#username').fill('admin');await page.locator('#password').fill('LocalGradeFlow!2026');await page.locator('#loginbtn').click();
  const id=await page.evaluate(async()=>{
   const response=await fetch('/course/search.php?search=GF-VINCULOS');if(!response.ok)throw Error('No se pudo consultar el curso.');
   const doc=new DOMParser().parseFromString(await response.text(),'text/html');
   const ids=[...new Set([...doc.querySelectorAll('a[href*="/course/view.php?id="]')].filter(a=>a.textContent.includes('GradeFlow vínculos sintéticos')).map(a=>new URL(a.href).searchParams.get('id')))];
   if(ids.length!==1||!/^\d+$/.test(ids[0]))throw Error('Curso sintético no identificado.');return ids[0];
  });
  await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
  await page.getByRole('button',{name:'Activar GradeFlow'}).click();await page.getByRole('button',{name:'Vista RA',exact:true}).click();
  const view=page.locator('.gf-ra-view');await view.getByText('Vista por resultados de aprendizaje').waitFor();
  const row=async name=>view.locator('tr').filter({hasText:name}).innerText();
  const zero=await row('RA Cero'),missing=await row('RA Sin Nota'),pending=await row('RA Pendiente'),normal=await row('Vínculo Ficticio');
  assert.match(zero,/0,00/);assert.match(zero,/Orientativa/);
  assert.match(missing,/Sin nota comparable/);assert.match(missing,/No calculable/);
  assert.match(pending,/5,00/);assert.match(pending,/No calculable/);
  assert.match(normal,/7,00/);assert.match(normal,/Orientativa/);
  console.log('Vista RA: cero, nota ausente, instrumento pendiente y nota orientativa verificados.');
 }finally{if(context)await context.close();fs.rmSync(profile,{recursive:true,force:true});}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
