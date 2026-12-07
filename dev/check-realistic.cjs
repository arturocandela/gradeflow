// Compares all synthetic grades and metadata before and after the teacher's local Excel flow.
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const assert=require('node:assert/strict');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'';
if(!/^[1-9]\d{0,2}$/.test(suffix))throw Error('Indica un sufijo de fixture nuevo.');
const php=String.raw`define('CLI_SCRIPT',true);require '/var/www/html/config.php';require_once $CFG->libdir.'/gradelib.php';if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new Exception('Fuera del laboratorio');$s=getenv('GRADEFLOW_FIXTURE_SUFFIX');if(!preg_match('/^[1-9]\d{0,2}$/',$s))throw new Exception('Sufijo inválido');$c=$DB->get_record('course',['shortname'=>'GF-CREATE-PARTIAL'.$s],'id',MUST_EXIST);grade_regrade_final_grades($c->id);$items=$DB->get_records('grade_items',['courseid'=>$c->id],'id','id,itemname,idnumber,itemtype,grademax,aggregationcoef,aggregationcoef2');$out=[];foreach($items as $item){$grades=$DB->get_records('grade_grades',['itemid'=>$item->id],'userid','userid,finalgrade');$out[$item->id]=['name'=>$item->itemname,'idnumber'=>$item->idnumber,'type'=>$item->itemtype,'max'=>$item->grademax,'coef'=>$item->aggregationcoef,'coef2'=>$item->aggregationcoef2,'grades'=>array_map(fn($g)=>$g->finalgrade,$grades)];}$cats=[];foreach($DB->get_records('grade_categories',['courseid'=>$c->id],'id','id,fullname,parent,aggregation') as $cat){$g=new grade_category(['id'=>$cat->id]);$gi=$g->get_grade_item();$cats[$cat->id]=['name'=>$cat->fullname,'parent'=>$cat->parent,'aggregation'=>$cat->aggregation,'type'=>$gi->gradetype,'min'=>$gi->grademin,'max'=>$gi->grademax,'pass'=>$gi->gradepass];}echo json_encode(['items'=>$out,'categories'=>$cats]);`;
function snapshot(){return JSON.parse(execFileSync('docker',['compose','-p','gradeflow-lab','-f',path.join(__dirname,'compose.yaml'),'exec','-T','-u','www-data','-e','GRADEFLOW_FIXTURE_SUFFIX='+suffix,'web','php','-r',php],{encoding:'utf8'}));}
const before=snapshot();
const manual=Object.values(before.items).filter(x=>x.type==='manual'&&x.idnumber?.startsWith('GF-REAL-'));
assert.equal(manual.length,3);assert.ok(manual.every(x=>Object.keys(x.grades).length>=17));
const course=Object.values(before.items).filter(x=>x.type==='course');assert.equal(course.length,1);assert.equal(Object.keys(course[0].grades).length,20,'Se esperan 20 alumnos sintéticos en el total.');
execFileSync(process.execPath,[path.join(__dirname,'check-categories.cjs')],{stdio:'inherit',env:{...process.env,GRADEFLOW_TEACHER_MODE:'parcial',GRADEFLOW_TEST_EXCEL:'1',GRADEFLOW_ALLOW_GRADE_CHANGE:'1'}});
const after=snapshot();
const added=Object.entries(after.categories).filter(([id])=>!before.categories[id]);
assert.equal(added.length,1,'Se esperaba exactamente una categoría nueva.');
const created=added[0][1],parent=before.categories[created.parent];
assert.equal(parent?.name,'SA2 - Situación sintética','No se reutilizó la SA existente.');
assert.equal(Number(created.aggregation),10);assert.equal(Number(created.type),1);
assert.equal(Number(created.min),0);assert.equal(Number(created.max),10);assert.equal(Number(created.pass),5);
console.log(`Moodle verifica ${created.name} dentro de la SA existente, media ponderada 0–10 y aprobado 5.`);
let changes=0,gradeChanges=0,maxChanges=0,weightChanges=0;
for(const [id,item] of Object.entries(before.items)){
 const now=after.items[id];assert.ok(now,'Desapareció un ítem existente.');
 const oldKeys=new Set([...Object.keys(item.grades),...Object.keys(now.grades)]);
 const count=[...oldKeys].filter(k=>(item.grades[k]??null)!==(now.grades[k]??null)).length;
 if(item.type==='manual')assert.equal(count,0,'Cambió una nota de actividad existente.');
 if(count){gradeChanges+=count;changes++;}if(item.max!==now.max)maxChanges++;
 if(item.coef!==now.coef||item.coef2!==now.coef2)weightChanges++;
}
console.log(`Comparación completa: 3 actividades conservan sus notas; ${changes} totales existentes con ${gradeChanges} notas recalculadas; ${maxChanges} máximos y ${weightChanges} coeficientes modificados por Moodle.`);
