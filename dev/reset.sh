#!/bin/sh
set -eu
cd "$(dirname "$0")"
[ "${1:-}" = '--delete-gradeflow-lab' ] || { echo 'Uso: ./reset.sh --delete-gradeflow-lab (elimina los volúmenes del laboratorio)' >&2; exit 1; }
docker compose -p gradeflow-lab -f compose.yaml down --volumes --remove-orphans
