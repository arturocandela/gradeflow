// Changes only native presentation in a dedicated local synthetic course.
const {chromium}=require('playwright');const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'',executablePath=process.env.GRADEFLOW_CHROMIUM;
if(!/^[1-9]\d{0,2}$/.test(suffix)||!executablePath)throw Error('Indica sufijo y GRADEFLOW_CHROMIUM.');
(async()=>{const profile=fs.mkdtempSync(path.join(os.tmpdir(),'gradeflow-page-'));let context;
 try{
  const ext=path.join(__dirname,'build','extension');
  context=await chromium.launchPersistentContext(profile,{executablePath,headless:true,serviceWorkers:'block',args:[`--disable-extensions-except=${ext}`,`--load-extension=${ext}`,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
  await context.route('**/*',route=>{const u=new URL(route.request().url());return u.origin==='http://localhost:8282'||['data:','blob:','chrome-extension:'].includes(u.protocol)?route.continue():route.abort('blockedbyclient');});
  const page=await context.newPage();page.setDefaultTimeout(30000);page.on('dialog',dialog=>dialog.accept());let posts=0;page.on('request',req=>{if(req.method()==='POST'&&new URL(req.url()).pathname==='/grade/edit/tree/category.php')posts++;});
  await page.goto('http://localhost:8282/login/index.php');await page.locator('#username').fill('gfeditempty'+suffix);await page.locator('#password').fill('LocalGradeFlow!2026');await page.locator('#loginbtn').click();
  const id=await page.evaluate(async s=>{const r=await fetch('/course/search.php?search=GF-CREATE-EMPTY'+s);if(!r.ok)throw Error('Búsqueda fallida');const d=new DOMParser().parseFromString(await r.text(),'text/html');const ids=[...new Set([...d.querySelectorAll('a[href*="/course/view.php?id="]')].filter(a=>a.textContent.includes('GradeFlow creación vacío '+s)).map(a=>new URL(a.href).searchParams.get('id')))];if(ids.length!==1||!/^\d+$/.test(ids[0]))throw Error('Curso ambiguo');return ids[0];},suffix);
  await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}&perpage=5&page=1`);await page.locator('#user-grades').waitFor();
  const users=async()=>page.locator('#user-grades tr.userrow').evaluateAll(rows=>rows.map(r=>r.dataset.uid));
  const before=await users();assert.equal(before.length,5);
  const link=page.locator('th.category .dropdown-menu a[href*="action=switch_plus"]').first();assert.equal(await link.count(),1);
  const target=new URL(await link.getAttribute('href'),page.url());assert.equal(target.origin,'http://localhost:8282');assert.equal(target.pathname,'/grade/report/grader/index.php');assert.equal(target.searchParams.get('id'),id);assert.equal(target.searchParams.get('page'),'1');
  await page.goto(target.href);await page.locator('#user-grades').waitFor();assert.deepEqual(await users(),before);
  await page.getByRole('button',{name:'Activar GradeFlow'}).click();await page.getByRole('button',{name:'Volver a Moodle'}).waitFor({timeout:90000});
  assert.equal(new URL(page.url()).searchParams.get('page'),'1');assert.deepEqual(await users(),before);assert.equal(posts,0);
  console.log('Docente local: categoría desplegada y GradeFlow activado sin perder la página ni modificar estructura.');
 }finally{if(context)await context.close();fs.rmSync(profile,{recursive:true,force:true});}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
