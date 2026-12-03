# Changelog

## 0.3.0-beta.3.16
- La revisión de escala de un ítem preexistente ya no bloquea la creación de otros. Identificación ampliada mediante controles nativos y enlaces de edición; diagnóstico específico. Los ítems recién creados sin verificación siguen deteniendo el lote.


## 0.3.0-beta.3.15
- Creación secuencial de ítems GF pendientes y verificación de escala en formularios de edición. Detención ante ambigüedad o respuesta no confirmada.


## 0.3.0-beta.3.14
- Creación directa de la categoría GradeFlow desde el asistente, tras pulsar Crear categoría. Verifica ausencia en el formulario nativo, conserva sus valores y comprueba el resultado. No reintenta automáticamente.


## 0.3.0-beta.3.13
- Preparación asistida de formularios nativos de categoría e ítem manual. Escala existente No hecho / Hecho, detectada por nombre. Guardado manual explícito; sin cambios de ponderación.


## 0.3.0-beta.3.12 — desarrollo

- Asistente de diagnóstico de control de evaluación: inventario de categoría GradeFlow e ítems GF por instrumento, identificación de ausencias y ambigüedades.
- No se realizan escrituras; escala y exclusión de agregación deben verificarse antes de habilitar creación o edición.


## 0.3.0-beta.3.11 — desarrollo

- Elimina asteriscos repetidos, separa botón de plegado del nombre RA y renombra progreso a Peso calificado.
- Nota provisional entera: truncamiento de 4 a menos de 5, redondeo en el resto. Media sin redondear disponible en tooltip. No modifica Moodle.


## 0.3.0-beta.3.10 — desarrollo

- Escala 0–10 por defecto sin confirmación previa; opción de desactivarla por curso.
- Conserva la preferencia al editar el modelo y los vínculos. No invalida metadatos explícitos ni admite valores fuera de rango.


## 0.3.0-beta.3.9 — desarrollo

- Vista RA integrada, totales compactos y detalles desplegables por RA.
- Confirmación local explícita y revocable de escala 0–10 cuando faltan metadatos.
- Progreso de peso comparable y estimación provisional ponderada, no oficial.


## 0.3.0-beta.3.8 — desarrollo

- Preselección de coincidencias únicas de código de categoría en importación y editor de vínculos; etiqueta Mismo código en Moodle.
- Revisión de vínculos dentro de la importación, guardado explícito y contador de selecciones frente a vínculos guardados.
- Portabilidad JSON anotada como pendiente.


## 0.3.0-beta.3.7 — desarrollo

- Preparación del informe antes de activar GradeFlow: mostrar calificaciones y totales mediante acciones nativas verificadas y autorizadas.
- Navegación acotada, detección de categorías recién visibles y bloqueo ante estructura desconocida o edición activa. Identificación de totales mediante clase categoryitem.


## 0.3.0-beta.3.6 — desarrollo

- Vínculos exclusivamente con totales de categorías; se excluyen actividades individuales.
- Conserva relaciones y pesos importados; exige confirmar de nuevo los vínculos anteriores. Sin cambios en Moodle.


## 0.3.0-beta.3.5 — desarrollo

- Revisión explicativa de Excel con acciones recomendadas. No exige categorías RA dentro de SA ni crear categorías sin peso. Normaliza puntuación y pesos de títulos. No modifica Moodle.


## 0.3.0-beta.3.4 — desarrollo

- Importación local XLSX de estructura curricular, revisión individual de discrepancias y confirmación de sustitución del borrador.
- Sin escritura de categorías, relaciones, fórmulas o notas en Moodle.


## 0.3.0-beta.3.3 — desarrollo

- Vista de consulta por RA a partir de vínculos explícitos, respetando filtros y filas de la página actual.
- Estimaciones marcadas como locales únicamente para RA completos con escala 0–10 explícita. Sin notas oficiales nuevas ni escritura en Moodle.


## 0.3.0-beta.3.2 — desarrollo

- Editor gráfico de relaciones SA/RA, instrumentos y pesos, con alta y eliminación de filas.
- Validación en directo y modo texto alternativo compatible con el modelo anterior. No modifica calificaciones.


## 0.3.0-beta.3.1 — desarrollo

- Vínculos explícitos entre instrumentos y elementos de calificación Moodle con identificador estable reconocido.
- Sugerencias por código, sin asignación automática; detección de vínculos duplicados o no disponibles. Sin cálculos ni escritura de notas.


## 0.3.0-beta.3.0 — desarrollo

- Configuración explícita del modelo curricular local por curso con validación de pesos absolutos y códigos.
- No se calculan notas, no se vinculan todavía elementos nativos y no se modifica el informe visual existente.


## 0.3.0-beta.2.6 — desarrollo

- Encapsula los títulos de categoría que Moodle presenta como nodos de texto directos para aplicar elipsis real.
- Añade contención de cabeceras cerradas sin recortar menús abiertos; restaura los nodos originales al desactivar.


## 0.3.0-beta.2.5 — desarrollo

- Mejora la identificación del disparador nativo cuando coinciden un contenedor y su control interactivo.
- Reserva espacio para menús no integrados en cabeceras desplegadas y limita el desbordamiento de disparadores integrados.


## 0.3.0-beta.2.4 — desarrollo

- Totales plegados centrados y con fuente un 12% mayor; objetivo de anchura de 3.5 rem.
- Limita títulos de categorías desplegadas según el espacio disponible, sin ocultar disparadores nativos no reconocidos.


## 0.3.0-beta.2.3 — desarrollo

- Las categorías plegadas muestran su código corto y limitan la anchura de las celdas que conservan el total a 4.5 rem.
- Ajusta la posición del botón de plegado sin añadir una fila.


## 0.3.0-beta.2.2 — desarrollo

- Plegado independiente de categorías principales SA/RA con total nativo inequívoco y visible. Conserva el total y los nombres del alumnado.
- Selección temporal y reversible; no disponible en edición. No se pliegan categorías ambiguas ni sin total.


## 0.3.0-beta.2.1 — desarrollo

- Unifica la asignación de colores, límites y totales principales mediante el mapa de contención de categorías.
- Conserva la apariencia nativa de columnas sin propietario inequívoco.
- Extiende el color a huecos intermedios sin inferir relaciones curriculares.


## 0.3.0-beta.2 — desarrollo experimental

- Herencia cromática por contención de categorías SA/RA reconocidas, independientemente de los códigos de actividades descendientes.
- Soporte visual inicial para categorías de evaluación continua y recuperación con varios niveles.
- Fixture sintética y pruebas de jerarquías ambiguas. No se infieren dependencias curriculares ni se modifica el cálculo de notas.


## 0.3.0-beta.1 — primera beta pública experimental

- Interfaz compacta del calificador de Aules, reversible y basada en el DOM nativo.
- Jerarquía visual SA/RA, colores por instrumento, totales destacados y subtotales de una actividad opcionalmente ocultos.
- Resaltado de una fila, nombres formateados visualmente, correo ocultable y copia explícita al portapapeles.
- Navegación y enfoque de categorías, densidad y espacio ampliado; integración del selector de grupos cuando se reconoce.
- Acciones nativas de Moodle desde las notas y cabeceras reconocidas.
- Preferencias visuales locales; sin backend, telemetría ni almacenamiento persistente de calificaciones.
- Permisos de inyección limitados al informe del calificador; precauciones adicionales en edición nativa.
- Paquete de distribución generado únicamente con los archivos de extensión.

### Limitaciones

Beta de presentación, no editor nuevo. No incluye interfaz de alumnado, editor de fórmulas, importación de Excel ni plegado independiente de varias categorías. La ocultación estructural de subtotales puede ocultar un valor diferente de su actividad; recuperar mediante Vista o Volver a Moodle. Compatibilidad con otras versiones, grupos y temas pendiente de pruebas amplias. No usar como sustituto del informe oficial ni sin autorización institucional.

## 0.3.0-beta.3.17
- Inventario desde la configuración nativa del libro y enlaces de edición reales, independiente del estado del calificador. Verifica escala seleccionada y categoría padre en el formulario de edición.

## 0.3.0-beta.3.18
- Inventario basado en la tabla nativa grade_edit_tree_table, atributos data-category, data-parent-category y data-itemid. Deriva la URL de edición sin depender de enlaces generados por JavaScript.

## 0.3.0-beta.3.19
- Corrige nombre de categoría: .rowtitle contiene texto directo. Separa creación de controles y revisión opcional de escalas. Mantiene comprobación de identidad y padre para evitar duplicados.

## 0.3.0-beta.3.20
- Instrucciones del asistente adaptadas a su estado; oculta creación cuando no quedan ítems y actualiza el resumen tras verificar escalas. Indica explícitamente cuándo se puede cerrar y que la gestión de estados aún no está disponible.

## 0.3.0-beta.3.21
- Lectura individual de controles GF visibles y columna Peso evaluado en Vista RA. Estados Hecho, No hecho y desconocido; detalle por instrumento y RA. No modifica notas ni estados. Mantiene el cálculo provisional existente.

## 0.3.0-beta.3.22
- Finalizar evaluación de una categoría desde GradeFlow mediante Vista Simple nativa. Preparación conjunta de estados visibles, opción de conservar estados previos y excepciones individuales antes de guardar. Verifica ítem, padre y escala; no asigna notas reales.

## 0.3.0-beta.3.23
- Acciones Finalizar evaluación y Definir excepciones en el menú nativo de cada categoría vinculada. Indicador discreto del estado de evaluación de los alumnos de la página, sin columnas nuevas. Las excepciones abren la Vista Simple sin acciones conjuntas. Se mantiene el guardado nativo.

## 0.3.0-beta.3.24
- Mantiene visible el botón nativo de tres puntos de las categorías; tanto el título como el botón abren el mismo menú. Reserva espacio para evitar solapamientos.

## 0.3.0-beta.3.25
- Las estimaciones RA y la nota provisional utilizan solo instrumentos con evaluación finalizada. Una nota ausente o incompatible en un instrumento finalizado impide calcular el resultado afectado. Se conserva el redondeo anterior.

## 0.4.0-beta.1
- Vista RA con barra conjunta de progreso (evaluado y calificado pendiente), notas coloreadas por aprobado y suspenso, RA visibles aunque no estén finalizados y nota orientativa ponderada exclusivamente sobre instrumentos finalizados. La etiqueta Final calculada requiere 100% evaluado y notas comparables completas.

## 0.4.0-beta.2
- Primera fase de configuración en Moodle: copia verificable en ítem manual GF-CONFIG de tipo Texto, campo Info ítem. No sobrescribe ni elimina datos locales; comprueba lectura exacta tras crear. Aules no ofrece Ninguno para ítems manuales en el formulario observado.

## 0.4.0-beta.3
- Comprueba visibilidad de GradeFlow y permite ocultarla al alumnado con confirmación mediante acción nativa. Preselecciona ocultación al crear si el formulario lo permite. Lee controles GF ocultos que Moodle entrega al docente. No modifica otras categorías ni ponderaciones. La configuración local sigue activa.

## 0.4.0-beta.4
- GF-CONFIG válido como fuente principal del curso; lectura y guardado de currículo, vínculos, escala y apariencia mediante Moodle. Conserva copia local anterior; solo usa almacenamiento local si se confirma ausencia de GF-CONFIG. Detecta cambios concurrentes antes de guardar y verifica lectura posterior. No elimina GF-CONFIG desde el editor.

## 0.4.0-beta.5
- Regla opcional de nota máxima 4 por RA completamente evaluado y suspenso, configurable desde Vista → Reglas de evaluación y persistida en GF-CONFIG. Configuraciones anteriores conservan el comportamiento previo hasta activar la regla.
