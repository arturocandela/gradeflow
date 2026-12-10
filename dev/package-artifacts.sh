#!/bin/sh
# Build two isolated artifacts. Run from a clean checkout after the test suite.
set -eu
cd "$(dirname "$0")/.."
if [ "$#" -ne 1 ]; then echo 'Uso: dev/package-artifacts.sh DIRECTORIO_SALIDA' >&2; exit 1; fi
case "$1" in /*) out=$1 ;; *) out="$PWD/$1" ;; esac
if [ -n "$(git status --porcelain --untracked-files=all -- extension)" ]; then
  echo 'La extensión debe coincidir con el commit antes de empaquetar.' >&2; exit 1
fi
version=$(node -p "require('./extension/manifest.json').version")
case "$version" in *[!0-9.]*|'') echo 'Versión no válida' >&2; exit 1 ;; esac
mkdir -p "$out/aules" "$out/local"
aules="gradeflow-aules-$version.zip"
local="gradeflow-local-$version.zip"
if [ -e "$out/aules/$aules" ] || [ -e "$out/local/$local" ]; then
  echo 'Los paquetes ya existen; usa un directorio de salida nuevo.' >&2; exit 1
fi
git archive --format=zip --output="$out/aules/$aules" HEAD:extension
node dev/build-dev.cjs
(cd dev/build/extension && zip -qr "$out/local/$local" manifest.json src local-style.js)
unzip -tq "$out/aules/$aules"
unzip -tq "$out/local/$local"
for variant in aules local; do
  case "$variant" in aules) archive=$aules ;; local) archive=$local ;; esac
  unzip -p "$out/$variant/$archive" manifest.json | node -e '
    let input=""; process.stdin.on("data", chunk => input += chunk);
    process.stdin.on("end", () => {
      const manifest=JSON.parse(input), expected=process.argv[1], variant=process.argv[2];
      if (manifest.version!==expected || manifest.version_name!==expected) throw Error("Versión incorrecta");
      const allowed=variant==="local"?"http://localhost/":"https://aules.edu.gva.es/";
      if (!manifest.content_scripts.length || !manifest.content_scripts.every(s=>s.matches.length && s.matches.every(p=>p.startsWith(allowed)))) throw Error("Origen inesperado");
    });' "$version" "$variant"
  (cd "$out/$variant" && sha256sum "$archive" > "$archive.sha256")
done
printf 'Paquetes generados: %s\n' "$out"
