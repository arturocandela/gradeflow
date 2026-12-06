#!/bin/sh
set -eu
cd "$(dirname "$0")"
container=$(docker compose -p gradeflow-lab -f compose.yaml ps -q web)
[ -n "$container" ] || { echo 'Inicia primero el laboratorio.' >&2; exit 1; }
docker cp seed-recommendations.php "$container:/tmp/gradeflow-seed-recommendations.php"
docker compose -p gradeflow-lab -f compose.yaml exec -T -u www-data -e GRADEFLOW_FIXTURE_SUFFIX="${GRADEFLOW_FIXTURE_SUFFIX:-}" web php /tmp/gradeflow-seed-recommendations.php
