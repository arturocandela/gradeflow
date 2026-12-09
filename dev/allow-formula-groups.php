<?php
// Change only the dedicated synthetic lab course prepared by seed-formula-groups.php.
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');
if ($CFG->wwwroot !== 'http://localhost:8282' || $CFG->dbhost !== 'db' || $CFG->dbname !== 'gradeflow') throw new RuntimeException('Fuera del laboratorio');
$s = getenv('GRADEFLOW_FIXTURE_SUFFIX');
if (!preg_match('/^[1-9]\d{0,2}$/', $s)) throw new RuntimeException('Sufijo inválido');
$course = $DB->get_record('course', ['shortname' => 'GF-MULTIRA-'.$s], '*', MUST_EXIST);
$teacher = $DB->get_record('user', ['username' => 'gfmteacher'.$s], '*', MUST_EXIST);
$role = $DB->get_record('role', ['shortname' => 'editingteacher'], '*', MUST_EXIST);
$ctx = context_course::instance($course->id);
$cap = $DB->get_record('role_capabilities', ['contextid' => $ctx->id, 'roleid' => $role->id, 'capability' => 'moodle/site:accessallgroups'], '*', MUST_EXIST);
if ((int)$cap->permission !== CAP_PROHIBIT || (int)$course->groupmode !== SEPARATEGROUPS || (int)$course->groupmodeforce !== 1 || $DB->count_records('groups', ['courseid' => $course->id]) !== 2) throw new RuntimeException('Fixture no preparada o ya modificada');
\core\session\manager::set_user(get_admin());
assign_capability('moodle/site:accessallgroups', CAP_ALLOW, $role->id, $ctx->id, true);
if (!has_capability('moodle/site:accessallgroups', $ctx, $teacher) || !has_capability('moodle/grade:manage', $ctx, $teacher)) throw new RuntimeException('Permisos docentes inesperados');
echo "Permiso de acceso a todos los grupos habilitado solo en el curso sintético.\n";
