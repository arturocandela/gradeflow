<?php
// Repairs the intentional invalid gate in a dedicated local synthetic fixture only.
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');require_once($CFG->libdir.'/gradelib.php');
if ($CFG->wwwroot !== 'http://localhost:8282' || $CFG->dbhost !== 'db' || $CFG->dbname !== 'gradeflow') throw new RuntimeException('Fuera del laboratorio');
$s=getenv('GRADEFLOW_FIXTURE_SUFFIX');if (!preg_match('/^[1-9]\d{0,2}$/', $s)) throw new RuntimeException('Sufijo inválido');
$course=$DB->get_record('course',['shortname'=>'GF-NULLSTATE-'.$s],'*',MUST_EXIST);
$record=$DB->get_record('grade_items',['courseid'=>$course->id,'idnumber'=>'GF-N-S'],'*',MUST_EXIST);
$result=$DB->get_record('grade_items',['courseid'=>$course->id,'idnumber'=>'GF-N-RESULT'],'*',MUST_EXIST);
$user=$DB->get_record('user',['username'=>'gfvacioalumno02'],'*',MUST_EXIST);
$grade=$DB->get_record('grade_grades',['itemid'=>$record->id,'userid'=>$user->id],'*',MUST_EXIST);
if ((float)$grade->finalgrade !== 1.0 || !$result->needsupdate) throw new RuntimeException('La fixture no contiene el error esperado');
\core\session\manager::set_user(get_admin());$item=new grade_item(['id'=>$record->id]);$item->update_final_grade($user->id,0,'gradeflow-lab');grade_regrade_final_grades($course->id);
$result=$DB->get_record('grade_items',['id'=>$result->id],'*',MUST_EXIST);$value=$DB->get_record('grade_grades',['itemid'=>$result->id,'userid'=>$user->id],'*',MUST_EXIST);
if ($value->finalgrade===null || (float)$value->finalgrade!==0.0 || $result->needsupdate || $DB->count_records('grade_items',['courseid'=>$course->id,'needsupdate'=>1])) throw new RuntimeException('La fixture no se recuperó');
echo "Nota cero y recálculo recuperados en la fixture sintética.\n";
