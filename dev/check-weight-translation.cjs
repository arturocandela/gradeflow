// Local proof only; translates workbook weights inside dedicated synthetic Moodle courses.
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');const {execFileSync}=require('node:child_process');const {chromium}=require('playwright');
const curriculum=require('../extension/src/curriculum.js');const evaluation=require('../extension/src/evaluation.js');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'';if(!/^[1-9]\d{0,2}$/.test(suffix))throw Error('Indica un sufijo de fixture nuevo.');
if(!process.env.GRADEFLOW_CHROMIUM)throw Error('Indica GRADEFLOW_CHROMIUM.');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.GRADEFLOW_CHROMIUM,headless:true,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});let parsed;
 try{const page=await browser.newPage();await page.route('**/*',r=>r.abort('blockedbyclient'));await page.setContent('<!doctype html><title>GradeFlow test</title>');for(const file of ['curriculum.js','xlsx.js'])await page.addScriptTag({path:path.join(__dirname,'..','extension','src',file)});const bytes=[...fs.readFileSync(path.join(__dirname,'local','quadern_professor_60_Servicis_en_xarxa.xlsx'))];parsed=await page.evaluate(async data=>GradeFlowXlsx.read(Uint8Array.from(data).buffer,GradeFlowCurriculum.validate),bytes);}finally{await browser.close();}
 assert.deepEqual(parsed.errors,[]);assert.equal(parsed.rows.length,15);assert.equal(parsed.rows.reduce((a,r)=>a+r.weight,0),10000);
 const shared=curriculum.parse('SA1;RA1;AP.1.1;20\nSA1;RA2;AP.1.1;10\nSA1;RA1;AP.1.2;30\nSA2;RA2;AP.2.1;40');assert.ok(shared.ok);
 const models={EXCEL:parsed.rows,SHARED:shared.rows};const compose=['compose','-p','gradeflow-lab','-f',path.join(__dirname,'compose.yaml')];const container=execFileSync('docker',[...compose,'ps','-q','web'],{encoding:'utf8'}).trim();if(!container)throw Error('Inicia el laboratorio.');
 execFileSync('docker',['cp',path.join(__dirname,'weight-lab.php'),container+':/tmp/gradeflow-weight-lab.php']);
 const data=JSON.parse(execFileSync('docker',[...compose,'exec','-T','-u','www-data','web','php','/tmp/gradeflow-weight-lab.php'],{input:JSON.stringify({suffix,models}),encoding:'utf8'}));
 for(const [name,rows] of Object.entries(models)){
  const results=data[name];const groups=results.groups;console.log(name+': '+rows.length+' relaciones, '+Object.keys(groups).length+' SA.');
  for(const [sa,weights] of Object.entries(groups))console.log('  '+sa+' '+Object.values(weights).reduce((a,b)=>a+b,0)/100+'%: '+Object.entries(weights).map(([k,v])=>k+' '+(v/100)+'%').join(', '));
  const outcomes=Array.from({length:5},()=>({count:0,equal:0,missing:0,different:0,maxDiff:0}));
  for(const s of results.students){const values=Object.fromEntries(Object.entries(s.values).map(([k,v])=>[k,{text:v===null?'':String(v),min:0,max:10}]));const ref=evaluation.assessedSummary(rows,s.states,values);const o=outcomes[s.scenario];o.count++;if(ref.estimate===null){assert.equal(typeof s.moodle,'number','Se esperaba total Moodle pese a nota faltante.');o.missing++;continue;}assert.equal(typeof s.moodle,'number','Moodle no devolvió nota comparable.');const diff=Math.abs(ref.estimate-s.moodle);if(diff<0.00002)o.equal++;else{o.different++;o.maxDiff=Math.max(o.maxDiff,diff);}}
  assert.equal(outcomes[0].count,4);assert.equal(outcomes[0].equal,4,'No coincide con todas las notas');assert.equal(outcomes[1].missing,5,'Falta evaluada debe bloquear GradeFlow');assert.equal(outcomes[2].equal,5,'No coincide con SA completa pendiente');assert.equal(outcomes[3].different,5,'Se esperaba detectar diferencia con instrumento pendiente');assert.equal(outcomes[4].different,1,'Se esperaba detectar nota pendiente no finalizada');
  console.log('  Escenarios: completo, evaluado sin nota, SA pendiente, instrumento pendiente sin nota y pendiente con nota. '+JSON.stringify(outcomes));
 }
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
