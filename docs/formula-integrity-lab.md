# Comprobación experimental de integridad de fórmulas

Fecha: 2026-12-08. La comprobación de `dev/formula-integrity.php` es un prototipo **de lectura** para las fixtures del laboratorio. No forma parte de la extensión, no verifica automáticamente cursos docentes y no autoriza el uso de una nota oficial. La prueba que la acompaña sí provoca cambios controlados y recuperaciones en un curso sintético nuevo; nunca debe ejecutarse en Aules ni en un curso existente.

## Qué se comprobó

En un curso local con tres RA, instrumentos compartidos y fórmulas calculadas se preparó un plan esperado en memoria con IDs, fórmulas y dependencias de la propia fixture. La inspección detectó, en ensayos independientes:

- Un recálculo pendiente en el total del curso. Un cambio normal de nota se recalculó de forma síncrona en el caso observado; para ensayar el estado pendiente se solicitó explícitamente un recálculo. Esto no garantiza que otros cambios se recalculen inmediatamente.
- Sobrescritura, bloqueo y exclusión individual de notas auxiliares, y bloqueo de un ítem auxiliar completo.
- Sustitución de una dependencia y modificación de una fórmula conservando las mismas dependencias. Comprobar solo la lista de dependencias no detectaría el segundo caso.
- Cambio del orden de la escala, rango incompatible del total origen, cambio de agregación o de tratamiento de vacíos, coeficiente no cero y movimiento de un auxiliar a otra categoría.
- Un ID ausente o cambiado y un idnumber duplicado. El duplicado se creó y eliminó en la fixture; no se borra nada de cursos existentes.

Tras cada mutación se restauraron los metadatos de la fixture y se releyeron. La prueba cambia además una nota sintética de origen, que no restaura. En una segunda fixture dejó deliberadamente una sobrescritura y un bloqueo para inspeccionarlos en el calificador: un docente sin administración los vio en sus columnas nativas. Solo se observó la página y el idioma del laboratorio; no se ha probado que todas las versiones, páginas, grupos o alumnos expongan los mismos indicadores.

El 2026-12-09 se repitió con 20 alumnos sintéticos, un docente matriculado solo en ese curso y cuatro páginas de cinco alumnos. Una sobrescritura de un auxiliar aparecía en una página; las otras tres no contenían ninguna marca de esa excepción. El navegador recorrió las cuatro páginas y comprobó los 20 registros. La preferencia de cinco alumnos por página quedó establecida para ese docente sintético. Esto confirma en ese entorno que una página sin marcas no acredita la integridad del curso; no se han probado otros idiomas o versiones. La prueba deja deliberadamente una sobrescritura y un bloqueo en el curso sintético y no escribe en cursos reales.

En otra fixture se activaron grupos separados y se prohibió expresamente al rol docente `moodle/site:accessallgroups` solo en ese curso; conservó el permiso de gestión de calificaciones y estaba matriculado en un solo curso. Se distribuyeron 19 alumnos en su grupo y el alumno con la única sobrescritura de PA en otro. Chromium recorrió las cuatro páginas del grupo y después seleccionó todos los alumnos disponibles: vio los mismos 19 y ninguna sobrescritura. Una inspección previa del servidor confirmó la excepción fuera de su grupo. Así, incluso recorrer todo lo accesible al docente puede dejar parte del curso sin verificar; no se ha probado que esta configuración de permisos sea la predeterminada en otros entornos ni que la extensión pueda identificarla siempre.

## Alcance y límites

El prototipo compara identidades inequívocas, fórmula normalizada exacta y dependencias con un plan esperado; examina recálculo pendiente, rango 0–10 de los totales origen, escala literal local, agregación ponderada de la raíz, ubicación y coeficientes cero, y marcas de bloqueo, sobrescritura o exclusión de auxiliares. Un plan vacío se rechaza. La inspección consulta explícitamente la raíz y su total sin usar los accesores Moodle que pueden crear registros ausentes; se probó una raíz inexistente sin generar categorías. Los controles de escala son comprobados, pero no se considera anómalo que el docente edite sus estados: esa es su función.

**Un resultado sin incidencias no certifica que el cálculo sea seguro.** El plan de esta prueba se capturó en memoria desde una fixture recién creada: aún no existe un mecanismo de GradeFlow que construya o guarde una referencia fiable para cursos reales. La comprobación usa acceso de API de Moodle en el servidor local y revisa marcas de notas de todo el curso; la extensión del navegador no dispone automáticamente de ese acceso ni de todas las páginas del calificador. Faltan, entre otras cosas, comprobación de opciones forzadas del sitio, integridad de toda la estructura y de cada resultado, calificaciones ocultas, eventos concurrentes, permisos reales, estados de recuperación, rangos heterogéneos y cómo representar un resultado no calculable. La exclusión depende de la agregación y de cada coeficiente, no de ocultar una categoría.

La iteración 0.5.20 añade solo una aclaración visual independiente: al desplegar un RA, el instrumento aparece identificado como «Fundamental» si lo es **para ese RA**. No cambia notas ni fórmulas. En una prueba con docente, el mismo instrumento se identificó como fundamental en RA1 y no en RA2.
