#!/bin/sh
set -eu
cd "$(dirname "$0")"
docker compose -p gradeflow-lab -f compose.yaml up -d --build
docker compose -p gradeflow-lab -f compose.yaml exec -T -u www-data web php admin/cli/install_database.php --agree-license --fullname='GradeFlow laboratorio' --shortname=GF-LAB --adminuser=admin --adminpass='LocalGradeFlow!2026' --adminemail=admin@example.invalid
