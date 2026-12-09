<?php
// Only mutate a fresh, explicitly named synthetic lab fixture.
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');
require_once($CFG->libdir.'/gradelib.php');
if ($CFG->wwwroot !== 'http://localhost:8282' || $CFG->dbhost !== 'db' || $CFG->dbname !== 'gradeflow') throw new RuntimeException('Fuera del laboratorio');
$s = getenv('GRADEFLOW_FIXTURE_SUFFIX');
$phase = getenv('GRADEFLOW_PHASE');
if (!preg_match('/^[1-9]\d{0,2}$/', $s) || !in_array($phase, ['prepare', 'resolve'], true)) throw new RuntimeException('Parámetros inválidos');
$course = $DB->get_record('course', ['shortname' => 'GF-CREATE-EMPTY'.$s], '*', MUST_EXIST);
\core\session\manager::set_user(get_admin());
$user = $DB->get_record('user', ['username' => 'gfvacioalumno02'], '*', MUST_EXIST);
if (!is_enrolled(context_course::instance($course->id), $user->id)) throw new RuntimeException('Alumno sintético no matriculado');
if ($phase === 'prepare') {
    if ($DB->record_exists('grade_categories', ['courseid' => $course->id, 'fullname' => 'PI-Q.1.3.x - Prueba'])) throw new RuntimeException('Fixture utilizada');
    $configs = $DB->get_records('grade_items', ['courseid' => $course->id, 'itemname' => 'GF-CONFIG']);
    if (count($configs) !== 1) throw new RuntimeException('Configuración ambigua');
    $config = new grade_item(['id' => reset($configs)->id]);
    $cfg = json_decode($config->iteminfo, true, 512, JSON_THROW_ON_ERROR);
    if (($cfg['curriculum']['version'] ?? null) !== 4 || count($cfg['curriculum']['rows'] ?? []) !== 3) throw new RuntimeException('Modelo inesperado');
    $containers = $DB->get_records('grade_categories', ['courseid' => $course->id, 'fullname' => 'GradeFlow']);
    $scales = $DB->get_records('scale', ['courseid' => $course->id, 'name' => 'No hecho / Hecho']);
    if (count($containers) !== 1 || count($scales) !== 1) throw new RuntimeException('Contenedor o escala ambiguos');
    $category = new grade_category(['courseid' => $course->id, 'fullname' => 'PI-Q.1.3.x - Prueba'], false); $category->insert();
    $total = $category->get_grade_item();
    $activity = new grade_item(['courseid' => $course->id, 'categoryid' => $category->id, 'itemtype' => 'manual', 'itemname' => 'Actividad tercera sintética', 'gradetype' => GRADE_TYPE_VALUE, 'grademin' => 0, 'grademax' => 10], false); $activity->insert('gradeflow-lab');
    $control = new grade_item(['courseid' => $course->id, 'categoryid' => reset($containers)->id, 'itemtype' => 'manual', 'itemname' => 'GF-PI-Q.1.3.x', 'gradetype' => GRADE_TYPE_SCALE, 'scaleid' => reset($scales)->id], false); $control->insert('gradeflow-lab');
    $control->update_final_grade($user->id, 2, 'gradeflow-lab');
    $cfg['curriculum']['rows'][] = ['sa' => 'SA1', 'ra' => 'RA1', 'instrument' => 'PI-Q.1.3.x', 'weight' => 0, 'fundamental' => true];
    $cfg['curriculum']['bindings']['PI-Q.1.3.x'] = (string)$total->id;
    $cfg['evaluation']['capFailedRA'] = true;
    $config->iteminfo = json_encode($cfg, JSON_THROW_ON_ERROR); $config->update('gradeflow-lab');
} else {
    $items = $DB->get_records('grade_items', ['courseid' => $course->id, 'itemname' => 'Actividad tercera sintética']);
    if (count($items) !== 1) throw new RuntimeException('Actividad sintética ambigua');
    $activity = new grade_item(['id' => reset($items)->id]);
    if ($DB->record_exists('grade_grades', ['itemid' => $activity->id, 'userid' => $user->id, 'finalgrade' => 0])) throw new RuntimeException('Fixture ya resuelta');
    $activity->update_final_grade($user->id, 0, 'gradeflow-lab');
}
grade_regrade_final_grades($course->id);
echo "Fixture sintética: $phase completado.\n";
