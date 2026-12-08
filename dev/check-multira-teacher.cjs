// Read-only permissions and calculation-form check in a dedicated local course.
const {chromium}=require('playwright');const assert=require('node:assert/strict');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'';if(!/^[1-9]\d{0,2}$/.test(suffix)||!process.env.GRADEFLOW_CHROMIUM)throw Error('Indica sufijo y GRADEFLOW_CHROMIUM.');
(async()=>{const browser=await chromium.launch({executablePath:process.env.GRADEFLOW_CHROMIUM,headless:true,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});try{const page=await browser.newPage({serviceWorkers:'block'});await page.route('**/*',r=>new URL(r.request().url()).origin==='http://localhost:8282'?r.continue():r.abort('blockedbyclient'));await page.goto('http://localhost:8282/login/index.php');await page.locator('#username').fill('gfmteacher'+suffix);await page.locator('#password').fill('LocalGradeFlow!2026');await page.locator('#loginbtn').click();await page.waitForURL(u=>u.pathname!=='/login/index.php',{timeout:15000});
const id=await page.evaluate(async s=>{const r=await fetch('/course/search.php?search=GF-MULTIRA-'+s),d=new DOMParser().parseFromString(await r.text(),'text/html');const ids=[...new Set([...d.querySelectorAll('a[href*="/course/view.php?id="]')].filter(a=>a.textContent.includes('GradeFlow multi RA sintético '+s)).map(a=>new URL(a.href).searchParams.get('id')))];if(ids.length!==1)throw Error('Curso no único');return ids[0];},suffix);
const response=await page.goto(`http://localhost:8282/grade/edit/tree/index.php?id=${id}`);assert.ok(response.ok());const table=page.locator('#grade_edit_tree_table');await table.waitFor();assert.ok((await table.innerText()).includes('Sintético module'));
const row=table.locator('tr.item').filter({hasText:'Sintético module'});assert.equal(await row.count(),1);const calc=row.locator('a[href*="calculation.php"]');assert.equal(await calc.count(),1);const href=await calc.getAttribute('href');const calcResponse=await page.goto(new URL(href,'http://localhost:8282').href);assert.ok(calcResponse.ok());const form=page.locator('form.mform').filter({has:page.locator('textarea[name="calculation"], input[name="calculation"]')});assert.equal(await form.count(),1);
if(process.env.GRADEFLOW_TEST_SAVE==='1'){
 const input=form.locator('textarea[name="calculation"], input[name="calculation"]'),before=await input.inputValue();assert.ok(before.includes('GF-X-'));
 const submit=form.locator('[name="submitbutton"]');assert.equal(await submit.count(),1);await submit.click();await page.waitForLoadState('domcontentloaded');
 const reload=await page.goto(new URL(href,'http://localhost:8282').href);assert.ok(reload.ok());const after=await page.locator('form.mform textarea[name="calculation"], form.mform input[name="calculation"]').inputValue();assert.equal(after,before,'Moodle no conservó la fórmula.');
 console.log('Docente: fórmula existente guardada y releída en la fixture sintética.');
}
console.log('Docente: libro y formulario de fórmula accesibles sin privilegios de administración.');
const result=await page.evaluate(async()=>{const r=await fetch('/admin/search.php');return {url:r.url,status:r.status,body:(await r.text()).includes('Site administration')};});assert.ok(!result.body||!result.url.includes('/admin/search.php')||result.status>=400,'Acceso inesperado a administración');
if(process.env.GRADEFLOW_EXPECT_EXCEPTIONS==='1'){
 await page.goto(`http://localhost:8282/grade/edit/tree/index.php?id=${id}`);
 async function itemId(name){const row=page.locator('#grade_edit_tree_table tr.item').filter({hasText:'Sintético '+name});assert.equal(await row.count(),1);const value=await row.getAttribute('data-itemid');assert.match(value||'',/^[1-9]\d*$/);return value;}
 const pa=await itemId('PA'),pb=await itemId('PB');await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);await page.locator('#user-grades').waitFor();
 assert.ok(await page.locator('#user-grades td.i'+pa+'.overridden').count()>0,'No se observa la sobrescritura del auxiliar correcto');
 const lock=await page.locator('#user-grades td.i'+pb).evaluateAll(cells=>cells.some(cell=>[...cell.querySelectorAll('[title],[aria-label],[alt]')].some(n=>['title','aria-label','alt'].some(a=>/lock|bloquead/i.test(n.getAttribute(a)||'')))));
 console.log('Docente: sobrescritura del auxiliar identificada; señal de bloqueo visible:',lock?'sí':'no');
}


}finally{await browser.close();}})().catch(e=>{console.error(e.message);process.exitCode=1;});
