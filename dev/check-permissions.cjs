// Read-only check of denied category management in a dedicated local fixture.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
if(!process.env.GRADEFLOW_CHROMIUM)throw Error('Indica GRADEFLOW_CHROMIUM.');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'';
if(!/^\d{0,3}$/.test(suffix))throw Error('Sufijo no válido.');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.GRADEFLOW_CHROMIUM,headless:true,
  args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
 try{
  const page=await browser.newPage({serviceWorkers:'block'});
  await page.route('**/*',route=>new URL(route.request().url()).origin==='http://localhost:8282'?route.continue():route.abort('blockedbyclient'));
  await page.goto('http://localhost:8282/login/index.php');
  await page.locator('#username').fill(suffix?'gfviewpartial'+suffix:'gfdocentesinedicion');await page.locator('#password').fill('LocalGradeFlow!2026');await page.locator('#loginbtn').click();
  const name='GradeFlow creación parcial'+(suffix?' '+suffix:'');
  await page.goto('http://localhost:8282/course/search.php?search='+encodeURIComponent('GF-CREATE-PARTIAL'+suffix));
  const ids=await page.locator('a[href*="/course/view.php?id="]').evaluateAll((nodes,name)=>[...new Set(nodes.filter(n=>n.textContent.includes(name)).map(n=>new URL(n.href).searchParams.get('id')))],name);
  assert.equal(ids.length,1);assert.match(ids[0],/^\d+$/);const id=ids[0];
  let posts=0;page.on('request',req=>{if(req.method()==='POST'&&new URL(req.url()).pathname==='/grade/edit/tree/category.php')posts++;});
  const form=await page.goto(`http://localhost:8282/grade/edit/tree/category.php?courseid=${id}`);
  assert.ok(!form.ok());assert.equal(await page.locator('form.mform input[name="_qf__edit_category_form"]').count(),0);
  const inventory=await page.goto(`http://localhost:8282/grade/edit/tree/index.php?id=${id}`);
  assert.ok(!inventory.ok());assert.equal(await page.locator('#grade_edit_tree_table').count(),0);
  await page.goto(`http://localhost:8282/grade/report/grader/index.php?id=${id}`);
  for(const file of ['core.js','moodle-inventory.js','category-creation.js'])await page.addScriptTag({path:path.join(__dirname,'..','extension','src',file)});
  const refused=await page.evaluate(async course=>{
   try{await GradeFlowCategoryCreation.client(location.href,course,GradeFlowMoodleInventory,GradeFlowCore).read();return false;}catch{return true;}
  },id);
  assert.equal(refused,true);assert.equal(posts,0);
  console.log('Docente sin permiso: formulario e inventario denegados; el cliente se detuvo sin enviar categorías.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
