# Experimento local: fórmulas con varios RA y peso cero

Fecha: 2026-12-08. Prueba reproducible en Moodle 5.2 local, con datos sintéticos. No implementa escrituras de fórmulas o notas en GradeFlow ni cambia la nota oficial de cursos existentes. Complementa [el experimento de presencia](native-presence-experiment.md), incluidas sus limitaciones de sobrescritura, recálculo y resultados no válidos.

## Modelo probado

| Relación | Peso absoluto del módulo | Fundamental para ese RA |
| --- | ---: | --- |
| A → RA1 | 20 % | Sí |
| B → RA1 | 30 % | No |
| A → RA2 | 0 % | Sí |
| C → RA2 | 40 % | No |
| D → RA2 | 0 % | Sí |
| A → RA3 | 10 % | No |

A es un único instrumento con un único control, compartido por tres RA. En el módulo suma 30 %: no se duplica su nota. Las relaciones de peso cero siguen siendo relevantes para sus RA: una fundamental suspensa puede bloquear el aprobado aunque no influya en la media. D tiene peso cero en todo el modelo; se incluyó precisamente para comprobar este caso. Cada instrumento se representó mediante un total de categoría numérica, una actividad sintética dentro de esa categoría y un control con la escala local literal «No hecho, Hecho» en ese orden.

## Qué se comprobó

En un curso local nuevo se generaron fórmulas nativas experimentales para presencia de notas, medias visibles de RA, fundamental suspensa, fundamental finalizada sin nota, fundamental pendiente, media provisional del módulo, indicador de validez, redondeo y límite opcional por RA completamente evaluado. Se prepararon 20 combinaciones con ceros, cinco, diez, notas ausentes, controles desconocidos o pendientes, y valores alrededor de 4,5. Los resultados se compararon alumno a alumno con `raSummary`, `assessedSummary`, `fundamentalStatus`, `moduleMark` y `roundFinal` reales de GradeFlow, con tolerancia de 0,00002 en las medias.

Los 20 casos coincidieron en lo comprobado: 16 provisionales calculables y 4 no calculables, en los que **no se consideró válida** la cifra numérica de Moodle. Se compararon además las medias visibles y marcas de fundamental de los tres RA. Cuando todas las dependencias de una señal estaban vacías, Moodle devolvió vacío; para interpretar el caso pendiente fue necesario tener en cuenta ese vacío, no asumir que es un 0 calculado.

Dos casos de peso cero se validaron explícitamente:

- Con A, B y C a 10, D a 4 y todos finalizados, el RA2 mantuvo media 10 pero quedó suspenso por D. Con la regla opcional activada, la nota calculada del módulo quedó limitada a 4.
- Con A, B y C a 8 y D finalizado sin nota, el RA2 quedó sin nota comparable para su fundamental; no se aplicó por ello el límite opcional y la provisional de instrumentos con peso fue 8. No se debe declarar aprobado el RA2.

El 2026-12-09 se detectó que el prototipo anterior seguía permitiendo el límite cuando una fundamental estaba suspensa y otra fundamental del mismo RA estaba finalizada sin nota. Ese comportamiento discrepaba de GradeFlow 0.5.21, aunque no se había revelado en los casos originales. Se corrigió exclusivamente la fórmula experimental para exigir que no falte ninguna nota fundamental. En un caso nuevo, A tiene 4, C tiene 8, D está finalizado sin nota y RA2 tiene una media de 8: las señales de fundamental suspensa y nota ausente valen ambas 1, pero el límite aislado de RA2 devuelve 8, igual que `moduleMark`. La comparación aislada evita que el suspenso independiente de RA3 oculte el error en la nota del módulo. También se comparó el límite aislado de RA2 en los demás casos calculables. Los 20 casos de esta nueva ejecución siguieron coincidiendo en las comprobaciones indicadas, con 16 provisionales calculables y 4 no calculables.

Un docente sintético con edición en un único curso, sin administración, abrió el formulario nativo de una fórmula existente y la guardó y releyó. La creación inicial del curso, categorías, ítems e identificadores se realizó con la API local; no se ha probado su creación automática desde la extensión ni la configuración de un curso docente ya existente. Los auxiliares y fuentes del curso de prueba tenían coeficiente cero en la raíz: esta prueba **no** implementó ni certificó un total oficial de curso equivalente.

## Límites que siguen abiertos

La fórmula numérica aún puede producir una cifra cuando falta una nota: el indicador de validez debe acompañarla y no existe todavía una forma validada de convertir esa situación en una nota oficial vacía sin bloquear recálculos. El experimento anterior mostró que un auxiliar sobrescrito puede producir un indicador falso y que la división por cero deja recálculos pendientes. No se han validado recuperaciones, bloqueos, dependencias rotas, cambios de escala o permisos específicos de Aules, estados y notas ocultas al alumnado, concurrencia ni cantidades grandes de alumnos e instrumentos. Tampoco se verificó exclusión bajo otras agregaciones ni el efecto de fórmulas sobre el total oficial.

La coincidencia de estos casos no demuestra equivalencia universal: las notas deben ser comparables en 0–10, la escala y las identidades estar verificadas y el recálculo estar actualizado. Antes de plantear cualquier escritura oficial hacen falta una representación inequívoca de lo no calculable, controles de integridad y permisos, un plan revisado con confirmación y lectura posterior, y ensayos adicionales en el laboratorio. Reimportación Excel continúa aplazada.
