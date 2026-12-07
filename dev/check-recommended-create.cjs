// Temporarily enables a Moodle aggregation option in the local lab, then restores it.
// This test creates categories in fresh, dedicated synthetic courses only.
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const mode=process.argv[2]||'categories';
const scripts={categories:'check-categories.cjs',interruptions:'check-interruptions.cjs',recovery:'check-recovery.cjs',settingfailure:'check-setting-failure.cjs'};
if(!Object.hasOwn(scripts,mode))throw Error('Modo no reconocido.');
const suffix=process.env.GRADEFLOW_FIXTURE_SUFFIX||'';
if(mode!=='interruptions'&&!/^[1-9]\d{0,2}$/.test(suffix))throw Error('Usa un sufijo numérico de fixture explícito.');
const compose=['compose','-p','gradeflow-lab','-f',path.join(__dirname,'compose.yaml'),'exec','-T','-u','www-data','web','php','-r'];
const guard="define('CLI_SCRIPT',true); require '/var/www/html/config.php'; if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new Exception('Fuera del laboratorio'); ";
function php(code){return execFileSync('docker',[...compose,guard+code],{encoding:'utf8'}).trim();}
const original=php("echo get_config(null,'grade_aggregations_visible');");
if(!['13','13,10'].includes(original))throw Error('La configuración local no coincide con la fixture esperada; no se cambiará.');
let changed=false;
try{
 if(original==='13'){php("if(get_config(null,'grade_aggregations_visible')!=='13')throw new Exception('Configuración concurrente'); set_config('grade_aggregations_visible','13,10');");changed=true;}
 execFileSync(process.execPath,[path.join(__dirname,scripts[mode])],{stdio:'inherit',env:{...process.env,GRADEFLOW_EXPECT_UNAVAILABLE:'0'}});
 if(mode==='categories'){
 const verify=String.raw`require_once $CFG->libdir.'/gradelib.php'; $s=getenv('GRADEFLOW_FIXTURE_SUFFIX'); if(!preg_match('/^[1-9]\d{0,2}$/',$s))throw new Exception('Sufijo inválido'); foreach(['GF-CREATE-EMPTY'.$s=>['SA1','AP.1.2'],'GF-CREATE-PARTIAL'.$s=>['AP.1.2']] as $short=>$names){$c=$DB->get_record('course',['shortname'=>$short],'id',MUST_EXIST);foreach($names as $name){$records=$DB->get_records('grade_categories',['courseid'=>$c->id,'fullname'=>$name]);if(count($records)!==1)throw new Exception('Categoría ambigua');$record=reset($records);$cat=new grade_category(['id'=>$record->id]);$item=$cat->get_grade_item();if((int)$cat->aggregation!==10||(int)$item->gradetype!==1||(float)$item->grademin!==0.0||(float)$item->grademax!==10.0||(float)$item->gradepass!==5.0)throw new Exception('Ajustes no coinciden');}} echo 'Ajustes recomendados verificados en Moodle.';`;
 const args=['compose','-p','gradeflow-lab','-f',path.join(__dirname,'compose.yaml'),'exec','-T','-u','www-data','-e','GRADEFLOW_FIXTURE_SUFFIX='+suffix,'web','php','-r',guard+verify];
 console.log(execFileSync('docker',args,{encoding:'utf8'}).trim());
 }
}finally{
 if(changed){
  const current=php("echo get_config(null,'grade_aggregations_visible');");
  if(current==='13,10'){
   php("if(get_config(null,'grade_aggregations_visible')!=='13,10')throw new Exception('Configuración concurrente'); set_config('grade_aggregations_visible','13');");
   console.log('Configuración local de agregaciones restaurada.');
  }else{
   console.error('La configuración del sitio cambió durante la prueba; no se ha sobrescrito. Revísala en Moodle.');
   process.exitCode=1;
  }
 }
}
