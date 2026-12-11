#!/bin/sh
set -eu
cd "$(dirname "$0")"
container=$(docker compose -p gradeflow-lab -f compose.yaml ps -q web)
[ -n "$container" ] || { echo 'Inicia primero el laboratorio.' >&2; exit 1; }
docker cp seed-categories.php "$container:/tmp/gradeflow-seed-categories.php"
docker compose -p gradeflow-lab -f compose.yaml exec -T -u www-data -e GRADEFLOW_FIXTURE_SUFFIX="${GRADEFLOW_FIXTURE_SUFFIX:-}" -e GRADEFLOW_REALISTIC="${GRADEFLOW_REALISTIC:-0}" -e GRADEFLOW_REALISTIC_DIRECT="${GRADEFLOW_REALISTIC_DIRECT:-0}" -e GRADEFLOW_FIXTURE_AGGREGATION="${GRADEFLOW_FIXTURE_AGGREGATION:-natural}" web php /tmp/gradeflow-seed-categories.php
