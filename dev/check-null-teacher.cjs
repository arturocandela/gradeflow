// Inspect the intentionally invalid local fixture as its single-course teacher.
const {chromium}=require('playwright');const assert=require('node:assert/strict');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'',phase=process.env.GRADEFLOW_PHASE||'';if(!/^[1-9]\d{0,2}$/.test(suffix)||!['error','recovered'].includes(phase)||!process.env.GRADEFLOW_CHROMIUM)throw Error('Indica sufijo, fase y Chromium.');
(async()=>{const browser=await chromium.launch({executablePath:process.env.GRADEFLOW_CHROMIUM,headless:true,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});try{
 const page=await browser.newPage({serviceWorkers:'block'});await page.route('**/*',r=>new URL(r.request().url()).origin==='http://localhost:8282'?r.continue():r.abort('blockedbyclient'));
 await page.goto('http://localhost:8282/login/index.php');await page.locator('#username').fill('gfnullteacher'+suffix);await page.locator('#password').fill('LocalGradeFlow!2026');await page.locator('#loginbtn').click();await page.waitForURL(u=>u.pathname!=='/login/index.php');
 const id=await page.evaluate(async s=>{const r=await fetch('/course/search.php?search=GF-NULLSTATE-'+s);if(!r.ok)throw Error('Búsqueda fallida');const d=new DOMParser().parseFromString(await r.text(),'text/html');const ids=[...new Set([...d.querySelectorAll('a[href*="/course/view.php?id="]')].filter(a=>a.textContent.includes('GradeFlow recuperación sintética '+s)).map(a=>new URL(a.href).searchParams.get('id')))];if(ids.length!==1||!/^\d+$/.test(ids[0]))throw Error('Curso ambiguo');return ids[0];},suffix);
 let response=await page.goto(`http://localhost:8282/grade/edit/tree/index.php?id=${id}`);assert.ok(response.ok());
 const row=page.locator('#grade_edit_tree_table tr.item').filter({hasText:'Sintético RESULT'});assert.equal(await row.count(),1);const item=await row.getAttribute('data-itemid');assert.match(item||'',/^[1-9]\d*$/);
 response=await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}&perpage=0`);assert.ok(response.ok());await page.locator('#user-grades').waitFor();
 const cells=page.locator('#user-grades tr.userrow td.i'+item);assert.equal(await cells.count(),3);
 const values=await cells.evaluateAll(nodes=>nodes.map(n=>n.querySelector('.gradevalue')?.textContent.trim()||''));
 if(phase==='error'){
  assert.equal(await cells.locator('.gradingerror').count(),3,'Se esperaba un error en todas las celdas del ítem');
  assert.deepEqual(values,['','','']);
 }else{
  assert.equal(await cells.locator('.gradingerror').count(),0);
  assert.ok(values.every(value=>/^\d+(?:[.,]\d+)?$/.test(value)),'Falta una nota numérica visible');
  assert.deepEqual(values.map(v=>Number(v.replace(',','.'))).sort((a,b)=>a-b),[0,7,8]);
 }
 console.log(`Docente local: fase ${phase}, celdas del ítem comprobadas.`);
}finally{await browser.close();}})().catch(e=>{console.error(e.message);process.exitCode=1;});
