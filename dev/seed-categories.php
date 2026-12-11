<?php
define('CLI_SCRIPT', true); require('/var/www/html/config.php');
require_once($CFG->dirroot.'/course/lib.php'); require_once($CFG->dirroot.'/user/lib.php'); require_once($CFG->libdir.'/gradelib.php');
if ($CFG->wwwroot !== 'http://localhost:8282' || $CFG->dbhost !== 'db' || $CFG->dbname !== 'gradeflow') throw new RuntimeException('Fuera del laboratorio');
$admin=get_admin(); \core\session\manager::set_user($admin);
$student=$DB->get_record('user',['username'=>'gfvinculosalumno'],'*',MUST_EXIST);
$aggregation=getenv('GRADEFLOW_FIXTURE_AGGREGATION') ?: 'natural';
$realistic=getenv('GRADEFLOW_REALISTIC') === '1';
$direct=getenv('GRADEFLOW_REALISTIC_DIRECT') === '1';
if($direct&&!$realistic)throw new RuntimeException('Las actividades directas requieren la fixture realista.');
if(!in_array($aggregation,['natural','mean-include-empty'],true))throw new RuntimeException('Agregación de fixture no válida.');
$suffix=getenv('GRADEFLOW_FIXTURE_SUFFIX') ?: '';
if(!preg_match('/^\d{0,3}$/', $suffix)) throw new RuntimeException('Sufijo de fixture no válido.');
$label=$suffix ? ' '.$suffix : '';
$fixtures=['GF-CREATE-EMPTY'.$suffix=>'GradeFlow creación vacío'.$label,'GF-CREATE-PARTIAL'.$suffix=>'GradeFlow creación parcial'.$label];
foreach(array_keys($fixtures) as $short) if($DB->record_exists('course',['shortname'=>$short])) throw new RuntimeException('Ya existe '.$short.'; no se modifica ningún curso.');
if($suffix!=='')foreach(['empty','partial'] as $kind)if($DB->record_exists('user',['username'=>'gfedit'.$kind.$suffix]))throw new RuntimeException('Ya existe un docente sintético; no se modifica ningún curso.');
if($suffix!=='' && $DB->record_exists('user',['username'=>'gfviewpartial'.$suffix]))throw new RuntimeException('Ya existe el docente sin edición; no se modifica ningún curso.');
foreach($fixtures as $short=>$name){
 $course=create_course((object)['fullname'=>$name,'shortname'=>$short,'category'=>1]);
 $inst=$DB->get_record('enrol',['courseid'=>$course->id,'enrol'=>'manual'],'*',MUST_EXIST);
 $teacher=$DB->get_record('role',['shortname'=>'editingteacher'],'*',MUST_EXIST);
 $role=$DB->get_record('role',['shortname'=>'student'],'*',MUST_EXIST);
 enrol_get_plugin('manual')->enrol_user($inst,$admin->id,$teacher->id);
 // Each editable test teacher has exactly one synthetic course, and no site role.
 if($suffix !== ''){
  $kind=$short==='GF-CREATE-EMPTY'.$suffix?'empty':'partial';
  $username='gfedit'.$kind.$suffix;
  if($DB->record_exists('user',['username'=>$username]))throw new RuntimeException('Ya existe el docente sintético '.$username.'; no se reutilizará.');
  $userid=user_create_user((object)['username'=>$username,'password'=>'LocalGradeFlow!2026',
   'firstname'=>'Docente','lastname'=>'Prueba '.$kind.' '.$suffix,'email'=>$username.'@example.invalid','confirmed'=>1,'mnethostid'=>1]);
  enrol_get_plugin('manual')->enrol_user($inst,$userid,$teacher->id);
 }

 if($realistic && $short==='GF-CREATE-PARTIAL'.$suffix)$student=$DB->get_record('user',['username'=>'gfvacioalumno'],'*',MUST_EXIST);
 enrol_get_plugin('manual')->enrol_user($inst,$student->id,$role->id);
 if($short==='GF-CREATE-PARTIAL'.$suffix){
  if($aggregation==='mean-include-empty'){
   $root=grade_category::fetch_course_category($course->id);$root->aggregation=GRADE_AGGREGATE_MEAN;$root->aggregateonlygraded=0;$root->update('gradeflow-lab');
  }
  $cat=new grade_category(['courseid'=>$course->id,'fullname'=>'SA1 - Ejemplo sintético'],false);
  if($aggregation==='mean-include-empty'){$cat->aggregation=GRADE_AGGREGATE_MEAN;$cat->aggregateonlygraded=0;}
  $cat->insert();
  $item=new grade_item(['courseid'=>$course->id,'categoryid'=>$cat->id,'itemtype'=>'manual',
   'itemname'=>'Actividad de referencia sintética','gradetype'=>GRADE_TYPE_VALUE,'grademin'=>0,'grademax'=>10],false);
  $item->insert('gradeflow-lab');$item->update_final_grade($student->id,7,'gradeflow-lab');
  $readonlyname=$suffix!==''?'gfviewpartial'.$suffix:'gfdocentesinedicion';
  $readonly=$DB->get_record('user',['username'=>$readonlyname]);
  if($readonly && $readonly->email!==$readonlyname.'@example.invalid')throw new RuntimeException('Usuario sintético ambiguo; no se reutilizará.');
  if(!$readonly){
   $userid=user_create_user((object)['username'=>$readonlyname,'password'=>'LocalGradeFlow!2026',
    'firstname'=>'Docente','lastname'=>'Sintético','email'=>$readonlyname.'@example.invalid','confirmed'=>1,'mnethostid'=>1]);
   $readonly=$DB->get_record('user',['id'=>$userid],'*',MUST_EXIST);
  }
  $teacherrole=$DB->get_record('role',['shortname'=>'teacher'],'*',MUST_EXIST);
  enrol_get_plugin('manual')->enrol_user($inst,$readonly->id,$teacherrole->id);
  if($realistic){
   $sa=new grade_category(['courseid'=>$course->id,'fullname'=>'SA2 - Situación sintética'],false);$sa->insert();
   $instrument=new grade_category(['courseid'=>$course->id,'fullname'=>'PO-Q.2.1.x - Instrumento sintético','parent'=>$sa->id],false);$instrument->insert();
   $users=[];for($i=1;$i<=20;$i++){
    $username='gfvacioalumno'.($i===1?'':sprintf('%02d',$i));
    $user=$DB->get_record('user',['username'=>$username],'*',MUST_EXIST);
    if(!is_enrolled(context_course::instance($course->id),$user->id))enrol_get_plugin('manual')->enrol_user($inst,$user->id,$role->id);$users[]=$user;
   }
   foreach(['Prueba','Actividad','Trabajo'] as $index=>$name){
    $gi=new grade_item(['courseid'=>$course->id,'categoryid'=>$direct?$sa->id:$instrument->id,'itemtype'=>'manual','itemname'=>$name.' sintética','idnumber'=>'GF-REAL-'.$index,'gradetype'=>GRADE_TYPE_VALUE,'grademin'=>0,'grademax'=>10],false);$gi->insert('gradeflow-lab');
    foreach($users as $n=>$user){if(($n+$index*2)%9===8)continue;$gi->update_final_grade($user->id,(($n*13+$index*17)%101)/10,'gradeflow-lab');}
   }
  }
  grade_regrade_final_grades($course->id);
 }
 echo $short.' id '.$course->id."\n";
}
