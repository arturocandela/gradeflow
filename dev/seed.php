<?php
// This file is installed only in the isolated lab image.
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');
require_once($CFG->dirroot . '/course/lib.php');
require_once($CFG->dirroot . '/user/lib.php');
require_once($CFG->libdir . '/gradelib.php');
if ($CFG->wwwroot !== 'http://localhost:8282' || $CFG->dbhost !== 'db' || $CFG->dbname !== 'gradeflow') {
    throw new RuntimeException('Este script solo funciona en el laboratorio GradeFlow.');
}
$admin = get_admin();
\core\session\manager::set_user($admin);
foreach (['GF-VACIO' => 'GradeFlow vacío', 'GF-PARCIAL' => 'GradeFlow parcial'] as $short => $name) {
    $course = $DB->get_record('course', ['shortname' => $short]);
    $created = !$course;
    if ($created) {
        $course = create_course((object)['fullname' => $name, 'shortname' => $short, 'category' => 1]);
    }
    $instance = $DB->get_record('enrol', ['courseid' => $course->id, 'enrol' => 'manual'], '*', MUST_EXIST);
    $teacher = $DB->get_record('role', ['shortname' => 'editingteacher'], '*', MUST_EXIST);
    $student = $DB->get_record('role', ['shortname' => 'student'], '*', MUST_EXIST);
    $context = context_course::instance($course->id);
    $manual = enrol_get_plugin('manual');
    if (!is_enrolled($context, $admin->id)) {
        $manual->enrol_user($instance, $admin->id, $teacher->id);
    } else if (!user_has_role_assignment($admin->id, $teacher->id, $context->id)) {
        role_assign($teacher->id, $admin->id, $context->id);
    }
    $users = [];
    for ($i = 1; $i <= 20; $i++) {
        // Reuse the original seed user as number 1 in an existing lab.
        $username = strtolower(str_replace('-', '', $short)) . 'alumno' . ($i === 1 ? '' : sprintf('%02d', $i));
        $user = $DB->get_record('user', ['username' => $username]);
        if (!$user) {
            $id = user_create_user((object)['username' => $username, 'password' => 'LocalGradeFlow!2026',
                'firstname' => 'Alumno', 'lastname' => sprintf('Ficticio %02d', $i),
                'email' => $username . '@example.invalid', 'confirmed' => 1, 'mnethostid' => 1]);
            $user = $DB->get_record('user', ['id' => $id], '*', MUST_EXIST);
        }
        if (!is_enrolled($context, $user->id)) {
            $manual->enrol_user($instance, $user->id, $student->id);
        }
        $users[] = $user;
    }
    if ($created && $short === 'GF-PARCIAL') {
        $category = new grade_category(['courseid' => $course->id, 'fullname' => 'SA1 - Situación sintética'], false);
        $category->insert();
        $instrument = new grade_category(['courseid' => $course->id, 'fullname' => 'AP.1.1 - Instrumento sintético', 'parent' => $category->id], false);
        $instrument->insert();
    }
    if ($short === 'GF-PARCIAL') {
        // Never guess a parent if a teacher has changed or duplicated the laboratory structure.
        $matches = $DB->get_records('grade_categories', ['courseid' => $course->id, 'fullname' => 'AP.1.1 - Instrumento sintético']);
        if (count($matches) !== 1) {
            throw new RuntimeException('No se identifica una categoría AP.1.1 única; no se crean ítems.');
        }
        $instrument = reset($matches);
        foreach (['Prueba escrita', 'Actividad práctica', 'Trabajo de clase'] as $index => $label) {
            $idnumber = 'GF-LAB-AP11-' . ($index + 1);
            $existing = $DB->get_records('grade_items', ['courseid' => $course->id, 'idnumber' => $idnumber]);
            if (count($existing) > 1) {
                throw new RuntimeException("Identificador de ítem duplicado: $idnumber");
            }
            if ($existing) {
                continue; // Preserve existing items and any grades edited in Moodle.
            }
            $item = new grade_item(['courseid' => $course->id, 'categoryid' => $instrument->id,
                'itemtype' => 'manual', 'itemname' => $label . ' (ficticio)', 'idnumber' => $idnumber,
                'gradetype' => GRADE_TYPE_VALUE, 'grademin' => 0, 'grademax' => 10], false);
            $item->insert('gradeflow-lab');
            foreach ($users as $i => $user) {
                // Include zeros and ungraded cells as well as a range of marks.
                if (($i + $index * 2) % 9 === 8) {
                    continue;
                }
                $grade = (($i * 13 + $index * 17) % 101) / 10;
                $item->update_final_grade($user->id, $grade, 'gradeflow-lab');
            }
        }
        grade_regrade_final_grades($course->id);
    }
    echo "$short: 20 alumnos ficticios matriculados; contenido existente conservado.\n";
}
