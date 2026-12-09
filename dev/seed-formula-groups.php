<?php
// Fresh synthetic multi-RA lab course only: one exception in an inaccessible group.
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');
require_once($CFG->dirroot.'/course/lib.php');
require_once($CFG->dirroot.'/group/lib.php');
if ($CFG->wwwroot !== 'http://localhost:8282' || $CFG->dbhost !== 'db' || $CFG->dbname !== 'gradeflow') throw new RuntimeException('Fuera del laboratorio');
$s = getenv('GRADEFLOW_FIXTURE_SUFFIX');
if (!preg_match('/^[1-9]\d{0,2}$/', $s)) throw new RuntimeException('Sufijo inválido');
$course = $DB->get_record('course', ['shortname' => 'GF-MULTIRA-'.$s], '*', MUST_EXIST);
$teacher = $DB->get_record('user', ['username' => 'gfmteacher'.$s], '*', MUST_EXIST);
$affected = $DB->get_record('user', ['username' => 'gfvacioalumno'], '*', MUST_EXIST);
$items = $DB->get_records('grade_items', ['courseid' => $course->id, 'idnumber' => 'GF-X-PA']);
if (count($items) !== 1 || !$DB->record_exists_select('grade_grades', 'itemid = ? AND userid = ? AND overridden <> 0', [reset($items)->id, $affected->id]) || $DB->count_records_select('grade_grades', 'itemid = ? AND overridden <> 0', [reset($items)->id]) !== 1) throw new RuntimeException('Falta la sobrescritura sintética única esperada');
if ($DB->record_exists('groups', ['courseid' => $course->id])) throw new RuntimeException('Fixture ya utilizada');
$ctx = context_course::instance($course->id);
$students = array_filter(get_enrolled_users($ctx), fn($user) => preg_match('/^gfvacioalumno(?:\d{2})?$/', $user->username));
if (count($students) !== 20 || !isset($students[$affected->id])) throw new RuntimeException('Alumnado sintético inesperado');
\core\session\manager::set_user(get_admin());
$a = groups_create_group((object)['courseid' => $course->id, 'name' => 'Grupo sintético A']);
$b = groups_create_group((object)['courseid' => $course->id, 'name' => 'Grupo sintético B']);
if (!$a || !$b || !groups_add_member($a, $teacher->id)) throw new RuntimeException('No se pudieron crear grupos');
foreach ($students as $student) if (!groups_add_member($student->id == $affected->id ? $b : $a, $student->id)) throw new RuntimeException('No se pudo añadir alumno sintético');
update_course((object)['id' => $course->id, 'groupmode' => SEPARATEGROUPS, 'groupmodeforce' => 1]);
$role = $DB->get_record('role', ['shortname' => 'editingteacher'], '*', MUST_EXIST);
assign_capability('moodle/site:accessallgroups', CAP_PROHIBIT, $role->id, $ctx->id, true);
if (has_capability('moodle/site:accessallgroups', $ctx, $teacher) || !has_capability('moodle/grade:manage', $ctx, $teacher)) throw new RuntimeException('Permisos docentes inesperados');
echo "Grupos sintéticos preparados: 19 visibles, 1 en otro grupo con sobrescritura.\n";
