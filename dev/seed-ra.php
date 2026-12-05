<?php
// Opt-in synthetic RA fixture; never run outside the isolated lab.
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');
require_once($CFG->dirroot . '/user/lib.php');
require_once($CFG->libdir . '/gradelib.php');
if ($CFG->wwwroot !== 'http://localhost:8282' || $CFG->dbhost !== 'db' || $CFG->dbname !== 'gradeflow') {
    throw new RuntimeException('Este script solo funciona en el laboratorio GradeFlow.');
}
$course = $DB->get_record('course', ['shortname' => 'GF-VINCULOS'], '*', MUST_EXIST);
$admin = get_admin();
\core\session\manager::set_user($admin);
$scales = $DB->get_records('scale', ['courseid' => $course->id, 'name' => 'No hecho / Hecho']);
if (!$scales) {
 $scale = new grade_scale(['courseid'=>$course->id,'userid'=>$admin->id,'name'=>'No hecho / Hecho',
  'scale'=>'No hecho,Hecho','description'=>'Escala sintética de laboratorio.','descriptionformat'=>1], false);
 $scale->insert();
} else {
 if (count($scales) !== 1 || trim(reset($scales)->scale) !== 'No hecho,Hecho') throw new RuntimeException('Escala de laboratorio no verificada.');
 $scale = reset($scales);
}
$categories = $DB->get_records('grade_categories', ['courseid' => $course->id, 'fullname' => 'GradeFlow']);
if (count($categories) !== 1) throw new RuntimeException('Contenedor interno ambiguo.');
$container = reset($categories);
$instruments = $DB->get_records('grade_items', ['courseid' => $course->id, 'itemname' => 'Actividad de prueba', 'itemtype' => 'manual']);
if (count($instruments) !== 1) throw new RuntimeException('Ítem numérico ambiguo.');
$instrument = new grade_item(['id' => reset($instruments)->id]);
if ($DB->record_exists('grade_items', ['courseid' => $course->id, 'itemname' => 'GF-AP-Q.1.2.x'])) throw new RuntimeException('El control ya existe; no se modificará.');
$instance = $DB->get_record('enrol', ['courseid' => $course->id, 'enrol' => 'manual'], '*', MUST_EXIST);
$student = $DB->get_record('role', ['shortname' => 'student'], '*', MUST_EXIST);
$plugin = enrol_get_plugin('manual');
$cases = [
 ['gfvinculosalumno', 'Ya existente', 7, 2],
 ['gfraceroficticio', 'Cero', 0, 2],
 ['gfravacioficticio', 'Sin nota', null, 2],
 ['gfrapendienteficticio', 'Pendiente', 5, 1],
];
$users = [];
foreach ($cases as [$username, $name, $value, $state]) {
 $user = $DB->get_record('user', ['username' => $username]);
 if (!$user) {
  $id = user_create_user((object)['username'=>$username,'password'=>'LocalGradeFlow!2026','firstname'=>'Alumno',
   'lastname'=>'RA '.$name,'email'=>$username.'@example.invalid','confirmed'=>1,'mnethostid'=>1]);
  $user = $DB->get_record('user', ['id'=>$id], '*', MUST_EXIST);
 }
 if (!is_enrolled(context_course::instance($course->id), $user->id)) $plugin->enrol_user($instance, $user->id, $student->id);
 if ($username !== 'gfvinculosalumno' && $value !== null) $instrument->update_final_grade($user->id, $value, 'gradeflow-lab');
 $users[] = [$user->id,$state];
}
$control = new grade_item(['courseid'=>$course->id,'categoryid'=>$container->id,'itemtype'=>'manual',
 'itemname'=>'GF-AP-Q.1.2.x','gradetype'=>GRADE_TYPE_SCALE,'scaleid'=>$scale->id], false);
$control->insert('gradeflow-lab');
foreach ($users as [$id,$state]) $control->update_final_grade($id, $state, 'gradeflow-lab');
grade_regrade_final_grades($course->id);
echo "Escenario RA sintético preparado: nota normal, cero, ausencia y pendiente.\n";
