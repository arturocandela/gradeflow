<?php
// Deliberately introduces, then repairs, a formula error in a NEW synthetic course only.
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');
require_once($CFG->dirroot.'/course/lib.php');
require_once($CFG->dirroot.'/user/lib.php');
require_once($CFG->libdir.'/gradelib.php');
if ($CFG->wwwroot !== 'http://localhost:8282' || $CFG->dbhost !== 'db' || $CFG->dbname !== 'gradeflow') throw new RuntimeException('Fuera del laboratorio');
$s = getenv('GRADEFLOW_FIXTURE_SUFFIX');
if (!preg_match('/^[1-9]\d{0,2}$/', $s)) throw new RuntimeException('Sufijo inválido');
if ($DB->record_exists('course', ['shortname' => 'GF-NULLSTATE-'.$s]) || $DB->record_exists('user', ['username' => 'gfnullteacher'.$s])) throw new RuntimeException('Fixture utilizada');
\core\session\manager::set_user(get_admin());
$course = create_course((object)['fullname' => 'GradeFlow recuperación sintética '.$s, 'shortname' => 'GF-NULLSTATE-'.$s, 'category' => 1]);
$enrol = $DB->get_record('enrol', ['courseid' => $course->id, 'enrol' => 'manual'], '*', MUST_EXIST);
$role = $DB->get_record('role', ['shortname' => 'student'], '*', MUST_EXIST);
$teacherrole = $DB->get_record('role', ['shortname' => 'editingteacher'], '*', MUST_EXIST);
$teachername = 'gfnullteacher'.$s;
$teacherid = user_create_user((object)['username' => $teachername, 'password' => 'LocalGradeFlow!2026', 'firstname' => 'Docente', 'lastname' => 'Recuperación '.$s, 'email' => $teachername.'@example.invalid', 'confirmed' => 1, 'mnethostid' => 1]);
enrol_get_plugin('manual')->enrol_user($enrol, $teacherid, $teacherrole->id);
if (is_siteadmin($teacherid) || !has_capability('moodle/grade:manage', context_course::instance($course->id), $teacherid) || count(enrol_get_users_courses($teacherid, true)) !== 1) throw new RuntimeException('Docente inesperado');
$users = [];
foreach (['gfvacioalumno', 'gfvacioalumno02', 'gfvacioalumno03'] as $name) {
 $user = $DB->get_record('user', ['username' => $name], '*', MUST_EXIST);
 enrol_get_plugin('manual')->enrol_user($enrol, $user->id, $role->id); $users[] = $user;
}
function mkitem($course, $key) {
 $item = new grade_item(['courseid' => $course->id, 'itemtype' => 'manual', 'itemname' => 'Sintético '.$key, 'idnumber' => 'GF-N-'.$key, 'gradetype' => GRADE_TYPE_VALUE, 'grademin' => 0, 'grademax' => 10], false);
 $item->insert('gradeflow-lab'); return $item;
}
$value = mkitem($course, 'V'); $gate = mkitem($course, 'S'); $formula = mkitem($course, 'RESULT');
if (!$formula->set_calculation('=[[GF-N-V]]/(1-[[GF-N-S]])')) throw new RuntimeException('Fórmula no establecida');
foreach ($users as $i => $user) { $value->update_final_grade($user->id, [7,0,8][$i], 'gradeflow-lab'); $gate->update_final_grade($user->id, 0, 'gradeflow-lab'); }
function state($course, $formula, $users) {
 global $DB;
 $grades = [];
 foreach ($users as $user) { $g = $DB->get_record('grade_grades', ['itemid' => $formula->id, 'userid' => $user->id]); $grades[] = !$g || $g->finalgrade === null ? null : (float)$g->finalgrade; }
 $record = $DB->get_record('grade_items', ['id' => $formula->id], '*', MUST_EXIST);
 return ['grades' => $grades, 'item_pending' => (int)$record->needsupdate, 'course_pending' => $DB->count_records('grade_items', ['courseid' => $course->id, 'needsupdate' => 1])];
}
function ensure($condition, $message) { if (!$condition) throw new RuntimeException($message); }
grade_regrade_final_grades($course->id); $before = state($course, $formula, $users);
ensure($before['grades'] === [7.0,0.0,8.0] && !$before['course_pending'], 'Estado inicial inesperado');
$gate = new grade_item(['id' => $gate->id]); $gate->update_final_grade($users[1]->id, 1, 'gradeflow-lab');
grade_regrade_final_grades($course->id); $invalid = state($course, $formula, $users);
ensure($invalid['grades'][1] === null && $invalid['item_pending'] === 1 && $invalid['course_pending'] > 0, 'No se reprodujo error con nota vacía y recálculo pendiente');
if (getenv('GRADEFLOW_LEAVE_ERROR') === '1') { echo json_encode(['initial' => $before, 'invalid' => $invalid], JSON_THROW_ON_ERROR), "\n"; exit; }
$gate = new grade_item(['id' => $gate->id]); $gate->update_final_grade($users[1]->id, 0, 'gradeflow-lab');
grade_regrade_final_grades($course->id); $recovered = state($course, $formula, $users);
ensure($recovered['grades'] === [7.0,0.0,8.0] && !$recovered['course_pending'], 'No se recuperaron notas y recálculo');
echo json_encode(['initial' => $before, 'invalid' => $invalid, 'recovered' => $recovered], JSON_THROW_ON_ERROR), "\n";
