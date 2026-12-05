<?php
// Opt-in synthetic fixture for end-to-end binding tests, only in the local lab.
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');
require_once($CFG->dirroot . '/course/lib.php');
require_once($CFG->dirroot . '/user/lib.php');
require_once($CFG->libdir . '/gradelib.php');
if ($CFG->wwwroot !== 'http://localhost:8282' || $CFG->dbhost !== 'db' || $CFG->dbname !== 'gradeflow') {
    throw new RuntimeException('Este script solo funciona en el laboratorio GradeFlow.');
}
if ($DB->record_exists('course', ['shortname' => 'GF-VINCULOS'])) {
    throw new RuntimeException('GF-VINCULOS ya existe; se conserva sin cambios.');
}
$admin = get_admin();
\core\session\manager::set_user($admin);
$course = create_course((object)['fullname' => 'GradeFlow vínculos sintéticos', 'shortname' => 'GF-VINCULOS', 'category' => 1]);
$instance = $DB->get_record('enrol', ['courseid' => $course->id, 'enrol' => 'manual'], '*', MUST_EXIST);
$teacher = $DB->get_record('role', ['shortname' => 'editingteacher'], '*', MUST_EXIST);
$student = $DB->get_record('role', ['shortname' => 'student'], '*', MUST_EXIST);
$manual = enrol_get_plugin('manual');
$manual->enrol_user($instance, $admin->id, $teacher->id);
$username = 'gfvinculosalumno';
$user = $DB->get_record('user', ['username' => $username]);
if (!$user) {
    $id = user_create_user((object)['username' => $username, 'password' => 'LocalGradeFlow!2026', 'firstname' => 'Alumno',
        'lastname' => 'Vínculo ficticio', 'email' => $username . '@example.invalid', 'confirmed' => 1, 'mnethostid' => 1]);
    $user = $DB->get_record('user', ['id' => $id], '*', MUST_EXIST);
}
$manual->enrol_user($instance, $user->id, $student->id);
$instrument = new grade_category(['courseid' => $course->id, 'fullname' => 'AP-Q.1.2.x - Instrumento sintético'], false);
$instrument->insert();
$item = new grade_item(['courseid' => $course->id, 'categoryid' => $instrument->id, 'itemtype' => 'manual',
    'itemname' => 'Actividad de prueba', 'gradetype' => GRADE_TYPE_VALUE, 'grademin' => 0, 'grademax' => 10], false);
$item->insert('gradeflow-lab');
$item->update_final_grade($user->id, 7, 'gradeflow-lab');
$internal = new grade_category(['courseid' => $course->id, 'fullname' => 'GradeFlow'], false);
$internal->insert();
grade_regrade_final_grades($course->id);
echo "Creado GF-VINCULOS, con un total de categoría y un alumno sintético.\n";
