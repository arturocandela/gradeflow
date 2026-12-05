#!/bin/sh
set -eu
cd "$(dirname "$0")"
docker compose -p gradeflow-lab -f compose.yaml exec -T -u www-data web php /opt/gradeflow/seed.php
