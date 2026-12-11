<?php
// Restore only the intentionally revoked role permission in a dedicated local fixture.
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');
if ($CFG->wwwroot !== 'http://localhost:8282' || $CFG->dbhost !== 'db' || $CFG->dbname !== 'gradeflow') throw new RuntimeException('Fuera del laboratorio');
$s=getenv('GRADEFLOW_FIXTURE_SUFFIX');
if (!preg_match('/^[1-9]\d{0,2}$/', $s)) throw new RuntimeException('Sufijo inválido');
$course=$DB->get_record('course',['shortname'=>'GF-CREATE-EMPTY'.$s],'id',MUST_EXIST);
$user=$DB->get_record('user',['username'=>'gfeditempty'.$s],'*',MUST_EXIST);
$role=$DB->get_record('role',['shortname'=>'editingteacher'],'*',MUST_EXIST);
$ctx=context_course::instance($course->id);
$permission=$DB->get_record('role_capabilities',['contextid'=>$ctx->id,'roleid'=>$role->id,'capability'=>'moodle/grade:manage'],'*',MUST_EXIST);
$categories=$DB->get_records('grade_categories',['courseid'=>$course->id]);
$children=array_filter($categories,fn($category)=>$category->parent!==null);
if ((int)$permission->permission!==CAP_PROHIBIT || is_siteadmin($user->id) || count(enrol_get_users_courses($user->id,true))!==1 || count($categories)!==2 || count($children)!==1 || !preg_match('/^SA[1-9]\d{0,2}$/',reset($children)->fullname)) throw new RuntimeException('Fixture no coincide con la interrupción esperada');
\core\session\manager::set_user(get_admin());
unassign_capability('moodle/grade:manage',$role->id,$ctx->id);
if (!has_capability('moodle/grade:manage',$ctx,$user)) throw new RuntimeException('Permiso no restablecido');
echo "Permiso restablecido exclusivamente en el curso sintético.\n";
