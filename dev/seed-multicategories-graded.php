<?php
// Adds only synthetic grades to a fresh GF-CREATE-EMPTY fixture in the local lab.
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');
require_once($CFG->libdir.'/gradelib.php');
if ($CFG->wwwroot !== 'http://localhost:8282' || $CFG->dbhost !== 'db' || $CFG->dbname !== 'gradeflow') throw new RuntimeException('Fuera del laboratorio');
$s=getenv('GRADEFLOW_FIXTURE_SUFFIX');
if (!preg_match('/^[1-9]\d{0,2}$/', $s)) throw new RuntimeException('Sufijo inválido');
$course=$DB->get_record('course',['shortname'=>'GF-CREATE-EMPTY'.$s],'*',MUST_EXIST);
if ($DB->count_records('grade_categories',['courseid'=>$course->id])>1 || $DB->record_exists_select('grade_items','courseid = ? AND itemtype <> ?',[$course->id,'course'])) throw new RuntimeException('Fixture utilizada');
\core\session\manager::set_user(get_admin());
$category=grade_category::fetch_course_category($course->id);$category->aggregation=GRADE_AGGREGATE_MEAN;$category->aggregateonlygraded=0;$category->update('gradeflow-lab');
$item=new grade_item(['courseid'=>$course->id,'categoryid'=>$category->id,'itemtype'=>'manual','itemname'=>'Actividad sintética de referencia','idnumber'=>'GF-MULTI-REFERENCE','gradetype'=>GRADE_TYPE_VALUE,'grademin'=>0,'grademax'=>10],false);$item->insert('gradeflow-lab');
$enrol=$DB->get_record('enrol',['courseid'=>$course->id,'enrol'=>'manual'],'*',MUST_EXIST);$role=$DB->get_record('role',['shortname'=>'student'],'*',MUST_EXIST);
for($i=1;$i<=20;$i++){
 $username='gfvacioalumno'.($i===1?'':sprintf('%02d',$i));$user=$DB->get_record('user',['username'=>$username],'*',MUST_EXIST);
 if(!is_enrolled(context_course::instance($course->id),$user->id))enrol_get_plugin('manual')->enrol_user($enrol,$user->id,$role->id);
 $item->update_final_grade($user->id,($i%11),'gradeflow-lab');
}
grade_regrade_final_grades($course->id);
echo "Curso sintético preparado con 20 alumnos y notas.\n";
