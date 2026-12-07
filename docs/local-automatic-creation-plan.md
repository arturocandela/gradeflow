# Plan de creación automática en el laboratorio local

Fecha: 2026-12-07. Estado: ejecución parcial; consultar el estado actualizado en `development-status.md`. Referencia funcional inicial: 0.5.18, commit `c5bc016`. Este documento no supone que las tareas estén implementadas ni probadas.

## Objetivo y alcance

El titular autoriza preparar el Moodle local para ofrecer la media ponderada y continuar el flujo que crea, a partir del modelo importado o introducido sin Excel, las categorías que faltan. La habilitación del método es una configuración de todo el sitio **local**, no de un curso. Las pruebas y escrituras serán exclusivamente sobre `http://localhost:8282` y cursos sintéticos. No probar ni escribir en Aules de producción. La reimportación de Excel sigue aplazada y las categorías fundamentales quedan pendientes de definición.

La versión 0.5.18 ya permite crear categorías seleccionadas en el laboratorio: revisa el plan, exige confirmación, reutiliza padres comprobados y verifica identidad y ajustes. El objetivo es completar y comprobar el flujo con la opción disponible, sin dar por hecho que cualquier ausencia de coincidencia prueba que una categoría no existe. No convertir la aceptación de este plan en permiso para omitir la revisión o confirmación de las escrituras curriculares en la interfaz.

## Pasos de la próxima sesión

1. Comprobar que la copia de seguridad ha terminado, leer `AGENTS.md` y el estado, contrastar rama, árbol, versión y estado real del laboratorio. No restaurar ni borrar datos. Comprobar el valor actual de `grade_aggregations_visible` y los métodos ya habilitados.
2. Habilitar la media ponderada nativa de Moodle 5.2 (valor 10) en el sitio local, conservando todas las opciones ya disponibles y sin modificar agregaciones de cursos o categorías existentes. Verificar el formulario real de creación y que el ajuste persiste. Documentar el valor anterior y cómo revertirlo. Ante un valor inesperado o cambio concurrente, inspeccionar antes de modificarlo. Los scripts de pruebas que esperan exclusivamente el valor 13 deberán adaptarse al nuevo estado permanente sin sobrescribir cambios ajenos.
3. Recorrer el flujo completo en Chrome virtual aislado: importar el Excel de referencia como borrador, y también probar el modelo introducido sin Excel; inventariar las categorías; proponer la estructura; permitir revisar y confirmar las ausencias y el plan; crear lo seleccionado en orden y verificar padres, identidad y ajustes en Moodle. Usar cursos sintéticos nuevos y reutilizar estructuras existentes inequívocas. El Excel de referencia no contiene datos personales; no incluir datos reales ni sesiones en pruebas o registros.
4. Resolver los defectos que revele la comprobación con cambios acotados. Mantener las comprobaciones frescas de identidad, permisos y estructura, la confirmación del impacto y la lectura posterior. Detenerse ante ambigüedad, fallo de permisos o resultado incierto, sin reintentar a ciegas; comprobar la recuperación tras una interrupción. Las categorías nuevas usan media ponderada, 0–10 y aprobado 5; no inferir pesos Moodle de los pesos absolutos RA ni asignar vínculos automáticamente.
5. Medir y comunicar el efecto de la creación en cursos sintéticos vacíos y parciales con notas y distintos métodos de agregación. Ya se observó que Moodle puede recalcular máximos existentes y que algunas agregaciones cambian notas al añadir categorías vacías. Revisar pesos, máximos y notas antes y después; no prometer ausencia de cambios ni modificar directamente categorías existentes como parte de esta tarea. Mantener separadas la exclusión de agregación y la ocultación de controles.
6. Ejecutar las pruebas unitarias, sintaxis y pruebas locales de navegador pertinentes, incluidos método disponible y oculto, permisos, concurrencia, cancelación, resultado incierto y recuperación. Documentar qué se ha ejecutado y qué sigue sin verificar. Actualizar estado, instrucciones de pruebas y changelog; incrementar la versión solo si cambia la extensión. Revisar diff y estado, y hacer commits descriptivos y push según la autorización ya dada.

## Criterios de aceptación

- La opción ponderada queda disponible de forma persistente solo en el laboratorio y no se pierden métodos existentes. Puede revertirse con el valor anterior documentado.
- Los flujos con y sin Excel permiten revisar el plan y crear las categorías seleccionadas en cursos sintéticos vacíos y parciales; se reutilizan categorías verificadas, no aparecen duplicados y los ajustes de cada categoría nueva quedan verificados.
- Un fallo, conflicto o resultado incierto detiene el proceso con indicaciones para revisar Moodle. Los efectos observables sobre el libro de calificaciones se comunican al docente.
- Ninguna prueba de escritura se ejecuta en Aules; la reimportación y el tratamiento de categorías fundamentales siguen pendientes.
