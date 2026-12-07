# Laboratorio local GradeFlow 0.5.10

Solo para datos sintéticos, nunca para datos reales ni Aules. Moodle 5.2.0 (commit `c197f31fd89bf5dd5ba41661b06660167e419099`), PHP 8.3.22 y PostgreSQL 16.9; Apache escucha exclusivamente en `127.0.0.1:8282`, sin puerto de base de datos publicado. Las etiquetas de imágenes y paquetes del sistema pueden cambiar: no son imágenes fijadas por digest ni garantizan compilaciones idénticas. Los requisitos oficiales están en las [notas de Moodle 5.2](https://moodledev.io/general/releases/5.2).

Requiere Docker, Compose y Node. Desde la raíz:

```sh
./dev/install.sh
./dev/seed.sh
node dev/build-dev.cjs
```

La primera instalación descarga y compila imágenes y puede tardar varios minutos. Abrir http://localhost:8282 e iniciar sesión con `admin` / `LocalGradeFlow!2026` (credenciales públicas, exclusivamente locales). El script crea los cursos GF-VACIO y GF-PARCIAL y 20 alumnos ficticios y el administrador matriculados en cada uno; el administrador tiene el rol de docente con edición. GF-VACIO no tiene instrumentos ni ítems; GF-PARCIAL tiene dos categorías anidadas y tres ítems manuales con notas sintéticas, ceros y celdas vacías. No usar estos datos ni credenciales fuera del laboratorio. Ejecutar seed otra vez conserva el contenido de los cursos existentes y asegura las matrículas de alumnos y administrador; no sobrescribe los ítems ni las notas ya existentes; para volver al estado inicial hay que reiniciar el laboratorio.

En Chrome/Edge activar modo desarrollador y cargar descomprimida `dev/build/extension`. Desactivar la extensión de distribución durante las pruebas. El manifest local solo coincide con localhost; como Chrome no permite expresar puertos en match patterns, el código y los estilos generados comprueban `http://localhost:8282` antes de actuar. El manifest de distribución sigue limitado a Aules. Regenerar tras cambiar código; no distribuir `dev/build`.

Para detener sin borrar: `docker compose -f dev/compose.yaml stop`. Para volver a iniciar: `docker compose -f dev/compose.yaml up -d`. Para borrar exclusivamente los volúmenes del proyecto `gradeflow-lab`, ejecutar `./dev/reset.sh --delete-gradeflow-lab`; se pierden todos los datos del laboratorio. Después repetir instalación y seed. No cambiar el nombre del proyecto ni apuntar estos scripts a otra instalación. `install.sh` es para instalación inicial, no para actualizar una base existente.

Las imágenes y la configuración son de desarrollo, sin endurecimiento para acceso de red. El acceso es por `localhost`, no `127.0.0.1`, porque Moodle fija su URL canónica. La prueba opcional con navegador se describe en `docs/testing.md`.

El servicio `regrader` ejecuta automáticamente cada 15 segundos las tareas adhoc de recálculo; no ejecuta otras tareas programadas de Moodle. Para preparar el curso independiente de pruebas de vínculos, ejecutar una vez `./dev/seed-bindings.sh`; si ya existe, el script se detiene sin modificarlo. Ver `docs/testing.md` para diagnóstico.

Para el escenario RA, después de preparar GF-VINCULOS, guardar en él el modelo y el vínculo descritos en el estado de desarrollo y ejecutar una vez `./dev/seed-ra.sh`. Prepara una escala del curso y estados y notas sintéticos; si el control ya existe, se detiene. `dev/check-ra.cjs` comprueba la vista con Chromium y Playwright, usando las mismas variables de `docs/testing.md`.

Para crear cursos sintéticos dedicados a la prueba experimental de categorías, preparar primero `./dev/seed-bindings.sh` y ejecutar una vez `./dev/seed-categories.sh`; se detiene si alguno ya existe. Desde el borrador RA y Moodle → Adaptación se seleccionan ubicaciones, se confirma la ausencia y después el plan. La creación está limitada al laboratorio; puede afectar a los totales según la agregación de Moodle.

`dev/check-permissions.cjs` comprueba acceso denegado con el docente sintético sin edición de la fixture parcial. `dev/check-interruptions.cjs` utiliza dos pares de fixtures nuevas con sufijos consecutivos: crea una categoría concurrente e interrumpe deliberadamente un envío. Ver detalles y precauciones en `docs/testing.md`.

La creación experimental requiere reconocer que incluso una categoría vacía puede alterar la nota oficial; cambiar el plan reinicia esa confirmación. Para ensayar la recuperación, `dev/check-recovery.cjs` usa el curso vacío dejado por `dev/check-interruptions.cjs`. Las opciones de fixtures para media y cambio concurrente se describen en `docs/testing.md`.

Para comprobar la recomendación de agregación, `./dev/seed-recommendations.sh` prepara tres cursos sintéticos; `dev/check-recommendations.cjs` los revisa sin escribir y `dev/check-recommendation-refresh.cjs` modifica deliberadamente uno para comprobar la desaparición del aviso. Consultar requisitos y sufijos en `docs/testing.md`.


Desde 0.5.18, la creación local requiere que el sitio ofrezca media ponderada. Para probar su ausencia, usar `GRADEFLOW_EXPECT_UNAVAILABLE=1` con `check-categories.cjs`. Para probarla disponible, `check-recommended-create.cjs` utiliza la opción si ya está disponible o la habilita temporalmente **en este laboratorio** y restaura el valor inicial solo si nadie lo ha cambiado; una interrupción brusca puede requerir restauración manual. Admite también los modos `interruptions`, `recovery` y `settingfailure`. Utilizar fixtures nuevas y consultar `docs/testing.md` antes de ejecutar escrituras. Moodle puede recalcular máximos y notas de categorías existentes aunque no se envíen cambios directos a ellas.


El sitio local mantiene habilitadas Natural y media ponderada (`grade_aggregations_visible=13,10`, antes `13`); el cambio es de administración del laboratorio, no una operación que pueda realizar un docente de curso. `seed-categories.sh` con sufijo nuevo prepara además dos docentes sintéticos separados con acceso de edición a un solo curso cada uno. Ver comandos y precauciones en `docs/testing.md`.


`GRADEFLOW_REALISTIC=1` prepara en el curso parcial nuevo 20 alumnos sintéticos, notas y estructura parcialmente coincidente con el Excel. `dev/check-realistic.cjs` ejecuta la prueba docente y compara todas las notas y metadatos del libro; puede observar recálculos aunque no aparezcan detallados en la interfaz. Ver comandos completos en `docs/testing.md`.
