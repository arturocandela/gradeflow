// Inspect only native grader pages in the dedicated synthetic course.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'';
if(!/^[1-9]\d{0,2}$/.test(suffix)||!process.env.GRADEFLOW_CHROMIUM)throw Error('Indica sufijo y GRADEFLOW_CHROMIUM.');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.GRADEFLOW_CHROMIUM,headless:true,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
 try{
  const page=await browser.newPage({serviceWorkers:'block'});
  await page.route('**/*',r=>new URL(r.request().url()).origin==='http://localhost:8282'?r.continue():r.abort('blockedbyclient'));
  await page.goto('http://localhost:8282/login/index.php');
  await page.locator('#username').fill('gfmteacher'+suffix);await page.locator('#password').fill('LocalGradeFlow!2026');await page.locator('#loginbtn').click();
  await page.waitForURL(u=>u.pathname!=='/login/index.php');
  const id=await page.evaluate(async s=>{const r=await fetch('/course/search.php?search=GF-MULTIRA-'+s);if(!r.ok)throw Error('Búsqueda fallida');const d=new DOMParser().parseFromString(await r.text(),'text/html');const ids=[...new Set([...d.querySelectorAll('a[href*="/course/view.php?id="]')].filter(a=>a.textContent.includes('GradeFlow multi RA sintético '+s)).map(a=>new URL(a.href).searchParams.get('id')))];if(ids.length!==1||!/^\d+$/.test(ids[0]))throw Error('Curso ambiguo');return ids[0];},suffix);
  await page.goto(`http://localhost:8282/grade/edit/tree/index.php?id=${id}`);
  const row=page.locator('#grade_edit_tree_table tr.item').filter({hasText:'Sintético PA'});assert.equal(await row.count(),1);
  const item=await row.getAttribute('data-itemid');assert.match(item||'',/^[1-9]\d*$/);
  const results=[],seen=new Set();
  for(let n=0;n<4;n++){
   const response=await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}&perpage=5&page=${n}`);assert.ok(response.ok());
   await page.locator('#user-grades').waitFor();
   const count=await page.locator('#user-grades tr.userrow').count();
   const ids=await page.locator('#user-grades tr.userrow').evaluateAll(rows=>rows.map(row=>row.dataset.uid));
   assert.ok(ids.every(id=>/^[1-9]\d*$/.test(id||'')&&!seen.has(id)),'Alumnos no identificables o repetidos entre páginas');
   ids.forEach(id=>seen.add(id));
   const overridden=await page.locator('#user-grades td.i'+item+'.overridden').count();
   results.push({count,overridden});
  }
  assert.deepEqual(results.map(x=>x.count),[5,5,5,4],'La paginación no corresponde a la fixture');
  assert.equal(seen.size,19,'Cobertura inesperada del grupo');
  assert.equal(results.reduce((n,x)=>n+x.overridden,0),0,'La excepción del otro grupo no debería aparecer');

  // Even the native "all students" page and group=0 cannot grant access to the other group.
  const all=await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}&perpage=0&group=0`);assert.ok(all.ok());
  await page.locator('#user-grades').waitFor();
  const allIds=await page.locator('#user-grades tr.userrow').evaluateAll(rows=>rows.map(row=>row.dataset.uid));
  assert.equal(allIds.length,19);assert.equal(new Set(allIds).size,19);
  assert.ok(allIds.every(id=>seen.has(id)),'La página completa no coincide con el grupo visible');
  assert.equal(await page.locator('#user-grades td.i'+item+'.overridden').count(),0);
  console.log('Docente local: 19 alumnos visibles y ninguna sobrescritura en su grupo.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
