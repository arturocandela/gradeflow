<?php
define('CLI_SCRIPT', true); require('/var/www/html/config.php');
require_once($CFG->dirroot.'/course/lib.php'); require_once($CFG->libdir.'/gradelib.php');
if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new RuntimeException('Fuera del laboratorio');
$suffix=getenv('GRADEFLOW_FIXTURE_SUFFIX') ?: '';
if(!preg_match('/^\d{0,3}$/',$suffix))throw new RuntimeException('Sufijo no válido');
$fixtures=['GF-RECOM-OK'.$suffix=>'GradeFlow recomendación conforme'.($suffix?' '.$suffix:''),
 'GF-RECOM-BAD'.$suffix=>'GradeFlow recomendación revisar'.($suffix?' '.$suffix:''),
 'GF-RECOM-NAT'.$suffix=>'GradeFlow recomendación natural'.($suffix?' '.$suffix:'')];
foreach(array_keys($fixtures) as $short)if($DB->record_exists('course',['shortname'=>$short]))throw new RuntimeException('Fixture existente: '.$short);
$admin=get_admin(); \core\session\manager::set_user($admin);
foreach($fixtures as $short=>$name){
$course=create_course((object)['fullname'=>$name,'shortname'=>$short,'category'=>1]);
$inst=$DB->get_record('enrol',['courseid'=>$course->id,'enrol'=>'manual'],'*',MUST_EXIST);
$teacher=$DB->get_record('role',['shortname'=>'editingteacher'],'*',MUST_EXIST);$role=$DB->get_record('role',['shortname'=>'student'],'*',MUST_EXIST);
$student=$DB->get_record('user',['username'=>'gfvinculosalumno'],'*',MUST_EXIST);
enrol_get_plugin('manual')->enrol_user($inst,$admin->id,$teacher->id);enrol_get_plugin('manual')->enrol_user($inst,$student->id,$role->id);
$root=grade_category::fetch_course_category($course->id);$root->aggregation=str_starts_with($short,'GF-RECOM-NAT')?GRADE_AGGREGATE_SUM:GRADE_AGGREGATE_WEIGHTED_MEAN;$root->update('gradeflow-lab');
$sa=new grade_category(['courseid'=>$course->id,'fullname'=>'SA1 - Ejemplo sintético','aggregation'=>GRADE_AGGREGATE_WEIGHTED_MEAN],false);$sa->insert();
$instr=new grade_category(['courseid'=>$course->id,'fullname'=>'AP-Q.1.1.x - Instrumento sintético'],false);$instr->insert();$instr->set_parent($sa->id);
foreach([$root,$sa] as $cat){$item=$cat->get_grade_item();$item->gradetype=GRADE_TYPE_VALUE;$item->grademin=0;$item->grademax=10;$item->gradepass=($cat===$root && str_starts_with($short,'GF-RECOM-BAD'))?0:5;$item->update('gradeflow-lab');}
foreach([$sa,$instr] as $cat){if($cat===$sa && str_starts_with($short,'GF-RECOM-NAT'))continue;$item=$cat->get_grade_item();$item->aggregationcoef=1;$item->update('gradeflow-lab');}
$item=new grade_item(['courseid'=>$course->id,'categoryid'=>$instr->id,'itemtype'=>'manual','itemname'=>'Actividad sintética','gradetype'=>GRADE_TYPE_VALUE,'grademin'=>0,'grademax'=>10],false);$item->insert('gradeflow-lab');$item->update_final_grade($student->id,7,'gradeflow-lab');grade_regrade_final_grades($course->id);echo "Fixture $short creada.\n";
}
