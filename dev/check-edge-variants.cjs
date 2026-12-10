// Load both variants in isolated Edge profiles against synthetic localhost only.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'',executablePath=process.env.GRADEFLOW_EDGE;
if(!/^[1-9]\d{0,2}$/.test(suffix)||!executablePath)throw Error('Indica sufijo de una fixture docente y GRADEFLOW_EDGE.');
(async()=>{
 for(const [name,extension,expected] of [['local',path.join(__dirname,'build','extension'),true],['distribución',path.join(__dirname,'..','extension'),false]]){
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'gradeflow-edge-'));let context;
  try{
   context=await chromium.launchPersistentContext(profile,{executablePath,headless:true,serviceWorkers:'block',args:[`--disable-extensions-except=${extension}`,`--load-extension=${extension}`,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
   await context.route('**/*',route=>{const url=new URL(route.request().url());return url.origin==='http://localhost:8282'||['data:','blob:','chrome-extension:'].includes(url.protocol)?route.continue():route.abort('blockedbyclient');});
   const page=await context.newPage();await page.goto('http://localhost:8282/login/index.php');
   await page.locator('#username').fill('gfeditempty'+suffix);await page.locator('#password').fill('LocalGradeFlow!2026');await page.locator('#loginbtn').click();await page.waitForURL(u=>u.pathname!=='/login/index.php');
   const id=await page.evaluate(async s=>{const r=await fetch('/course/search.php?search=GF-CREATE-EMPTY'+s);if(!r.ok)throw Error('No se pudo consultar el curso');const d=new DOMParser().parseFromString(await r.text(),'text/html');const ids=[...new Set([...d.querySelectorAll('a[href*="/course/view.php?id="]')].filter(a=>a.textContent.includes('GradeFlow creación vacío '+s)).map(a=>new URL(a.href).searchParams.get('id')))];if(ids.length!==1||!/^\d+$/.test(ids[0]))throw Error('Curso sintético ambiguo');return ids[0];},suffix);
   await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);await page.locator('#user-grades').waitFor();
   if(expected){await page.getByRole('button',{name:'Activar GradeFlow'}).waitFor();assert.equal(await page.locator('#gradeflow-controls').count(),1);await page.getByRole('button',{name:'Activar GradeFlow'}).click();assert.equal(await page.getByRole('button',{name:'Volver a Moodle'}).count(),1);}
   else{await page.waitForLoadState('networkidle');assert.equal(await page.locator('#gradeflow-controls').count(),0,'La variante de distribución no debe actuar en localhost');}
   console.log(`Edge: variante ${name} comprobada en localhost.`);
  }finally{if(context)await context.close();fs.rmSync(profile,{recursive:true,force:true});}
 }
})().catch(error=>{console.error(error.message);process.exitCode=1;});
