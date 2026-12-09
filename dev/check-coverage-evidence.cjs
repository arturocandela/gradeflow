// Inspect native pages only; no grades, names or identifiers are logged.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'',phase=process.env.GRADEFLOW_PHASE||'';
if(!/^[1-9]\d{0,2}$/.test(suffix)||!['restricted','allowed'].includes(phase)||!process.env.GRADEFLOW_CHROMIUM)throw Error('Indica sufijo, fase y GRADEFLOW_CHROMIUM.');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.GRADEFLOW_CHROMIUM,headless:true,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
 try{
  const page=await browser.newPage({serviceWorkers:'block'});
  await page.route('**/*',r=>new URL(r.request().url()).origin==='http://localhost:8282'?r.continue():r.abort('blockedbyclient'));
  await page.goto('http://localhost:8282/login/index.php');
  await page.locator('#username').fill('gfmteacher'+suffix);await page.locator('#password').fill('LocalGradeFlow!2026');await page.locator('#loginbtn').click();
  await page.waitForURL(u=>u.pathname!=='/login/index.php');
  const id=await page.evaluate(async s=>{const r=await fetch('/course/search.php?search=GF-MULTIRA-'+s);if(!r.ok)throw Error('Búsqueda fallida');const d=new DOMParser().parseFromString(await r.text(),'text/html');const ids=[...new Set([...d.querySelectorAll('a[href*="/course/view.php?id="]')].filter(a=>a.textContent.includes('GradeFlow multi RA sintético '+s)).map(a=>new URL(a.href).searchParams.get('id')))];if(ids.length!==1||!/^\d+$/.test(ids[0]))throw Error('Curso ambiguo');return ids[0];},suffix);
  let response=await page.goto(`http://localhost:8282/course/edit.php?id=${id}`);assert.ok(response.ok());
  const form=page.locator('form.mform').filter({has:page.locator('[name="groupmode"]')});assert.equal(await form.count(),1);
  assert.equal(await form.locator('[name="groupmode"]').inputValue(),'1');assert.equal(await form.locator('[name="groupmodeforce"]').inputValue(),'1');
  response=await page.goto(`http://localhost:8282/grade/edit/tree/index.php?id=${id}`);assert.ok(response.ok());
  const row=page.locator('#grade_edit_tree_table tr.item').filter({hasText:'Sintético PA'});assert.equal(await row.count(),1);
  const item=await row.getAttribute('data-itemid');assert.match(item||'',/^[1-9]\d*$/);
  response=await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}&perpage=0&group=0`);assert.ok(response.ok());
  await page.locator('#user-grades').waitFor();
  const ids=await page.locator('#user-grades tr.userrow').evaluateAll(rows=>rows.map(row=>row.dataset.uid));
  const expected=phase==='restricted'?19:20;
  assert.equal(ids.length,expected);assert.equal(new Set(ids).size,expected);assert.ok(ids.every(id=>/^[1-9]\d*$/.test(id||'')));
  assert.equal(await page.locator('#user-grades td.i'+item+'.overridden').count(),phase==='restricted'?0:1);
  console.log(`Docente local: ajustes de grupos idénticos; fase ${phase}, cobertura ${expected}/20 y marcas ${phase==='restricted'?0:1}.`);
 }finally{await browser.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
