# Diseño de vistas — propuesta pendiente de validación docente

## Principio

Primero hacer comprensible la evaluación; después facilitar su edición. Moodle conserva los datos y cálculos oficiales. La barra principal debe ocupar una sola línea cuando sea posible.

## Vistas propuestas

| Vista | Información principal |
| --- | --- |
| Resumen | Alumnado, resultados oficiales disponibles, total de curso cuando sea visible. |
| Actividades | Evidencias y calificaciones individuales, con agrupaciones de Moodle. |
| Resultados de aprendizaje | Una columna por RA identificado explícitamente, estado oficial y acceso a sus evidencias. |

El grupo nativo de Moodle es transversal a todas las vistas. Las funciones secundarias quedan en un menú. No duplicar el buscador nativo. Revisar la presentación y selección de categorías más adelante, sin introducir ahora otro filtro.

## Modelo de RA

Una categoría puede representar una SA, un RA, una evaluación u otra agrupación. Una actividad puede contribuir a varios RA. Por tanto no inferir automáticamente la relación entre categoría y RA ni aplicar un umbral de 5 universal.

Propuesta: detectar candidatos a RA por identificadores y nombres, exigir confirmación docente de la relación con los elementos oficiales y mostrar valores únicamente cuando Moodle los proporciona. Distinguir sin calificar, no publicado, no superado y superado cuando la información disponible lo permita. No calcular una calificación oficial alternativa.

Las preferencias de vista no contendrán datos de alumnado. Cualquier futuro almacenamiento de configuración deberá revisarse previamente.

## Orden de desarrollo

1. Estabilidad, accesibilidad y diseño compacto.
2. Vistas de consulta y grupos.
3. Identificación y representación de RA, relaciones con evidencias y criterios.
4. Validación con varios modelos de evaluación y datos sintéticos.
5. Edición profesional solo después de consolidar las vistas.

La vista de alumnado y la importación final de fórmulas Excel siguen en la hoja de ruta. Este documento es una propuesta, no una funcionalidad implementada.

## Nomenclatura de referencia (configurable en el futuro)

SA = situación de aprendizaje; RA = resultado de aprendizaje. PO y AA son instrumentos calificables (también con sufijo -Q); AP-Q es práctica calificable y PI-Q proyecto integrador calificable. AF, AR y AP sin -Q son formativas, de refuerzo y de profundización/ampliación, respectivamente, no calificables en este modelo. En PO-Q.3.1.x el primer número identifica la SA, no el RA. La nomenclatura nunca determina por sí sola el estado oficial de una actividad ni la correspondencia SA-RA. Los ítems calculados RA pueden depender de categorías de varias SA; su valor debe leerse directamente de Moodle. No se ocultarán elementos oficiales basándose únicamente en el prefijo.

La primera iteración visual colorea cabeceras y acorta enlaces reconocidos. Se conserva el DOM original, menús y nombres completos. Plegado, reordenación y asignación manual de relaciones quedan pendientes. No se incorpora ninguna programación docente real al repositorio.
