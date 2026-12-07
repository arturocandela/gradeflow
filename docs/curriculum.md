# Modelo curricular

La jerarquía técnica de Moodle, las SA y los RA son conceptos independientes. Una relación explícita contiene SA, RA, código de instrumento y peso absoluto respecto al módulo. Los pesos se representan como enteros en centésimas de punto porcentual, evitando errores de suma decimal. Un instrumento puede asignarse a varios RA mediante pesos parciales explícitos. No se presupone SA1 = RA1.

El formato inicial de edición es texto separado por punto y coma: SA;RA;instrumento;porcentaje. Ejemplo sintético:
```
SA1;RA2;PO-Q.1.1.x;60
SA1;RA2;AA-Q.1.2.x;40
```

El editor rechaza duplicados por instrumento y RA, códigos no reconocidos, pesos no positivos y sumas distintas de 100%. No representa todavía instrumentos de peso cero ni formación en empresa, criterios, recuperaciones, escalas o reglas de aprobado. No importa archivos ni guarda texto libre. No se incluye la plantilla real de ningún docente. El vínculo con elementos de Moodle deberá confirmarse expresamente en una fase posterior, y la vista RA usará únicamente calificaciones oficiales accesibles. No se desarrollará un registro paralelo.

La configuración se guarda explícitamente en chrome.storage.local, aislada por origen, ruta e ID de curso. No se sincroniza entre dispositivos. No se modifica la configuración de Moodle. Se puede borrar desde el editor.

## Vínculos (beta 3.1)

Guardar primero el modelo; seleccionar después un elemento Moodle por instrumento y guardar vínculos. Se admiten vínculos parciales. Un instrumento compartido por varios RA usa el mismo vínculo. No se persisten títulos ni posiciones. Solo se reconocen inicialmente atributos explícitos de identificador en cabeceras nativas o ID grade-item-N; otras variantes quedan pendientes de inspección. No se presupone que una coincidencia textual represente el elemento correcto. Un vínculo ausente no se reasigna automáticamente.

## Editor gráfico (beta 3.2)

La tabla permite añadir y eliminar relaciones, editar códigos y porcentajes y comprobar el peso válido acumulado. El botón Edición de texto permite pegar el formato anterior; volver al editor gráfico requiere cuatro campos por línea y hasta 200 filas. Guardar modelo conserva los vínculos de los códigos existentes. Los cambios no guardados no se aplican. El editor todavía no calcula calificaciones ni representa instrumentos de peso cero.

## Vista RA (beta 3.3)

Vista → Vista por RA abre una instantánea temporal, sin alterar el calificador. Se reconstruyen las coordenadas originales sin mutar spans; solo se leen celdas de nota con un gradevalue numérico inequívoco, excluyendo metadatos de ocultación nativa y modo de edición. Un RA muestra una estimación con asterisco solo si todos sus instrumentos tienen valor y atributos explícitos data-grademin=0 y data-grademax=10. En ausencia de esa evidencia se muestran valores originales y no se calcula el RA. No incorpora reglas de recuperación, aprobado ni redondeo oficial. No presupone escala 0–10; las variantes HTML no reconocidas fallan de forma conservadora. La vista solo incluye filas visibles de la página y se borra al cerrar.

## Importación XLSX (beta 3.4)

Plantilla reconocida: Formació en Centre; filas 1 SA (incluidas celdas combinadas), 3 Activitat, 4 RA numérico único, 5 peso absoluto como fracción Excel. Repetir instrumento en distintas columnas permite pesos distintos por RA. No interpreta listas ambiguas de RA, fórmulas en la estructura, criterios, recuperaciones o formación en empresa de peso cero. Se revisan nombres y jerarquía existentes individualmente; las decisiones son orientativas y no escriben en Moodle. Cargar sustituye solo el borrador tras confirmación; Guardar modelo es otra acción explícita. Los vínculos siguen siendo manuales. No se guardan títulos ni decisiones. Requiere navegador compatible con DecompressionStream deflate-raw.

## Categorías exclusivamente (beta 3.6)

Se sustituye la selección de elementos individuales por totales nativos identificados mediante código, estructura y ID inequívoco. Si no se reconoce el total, no se usa una actividad como sustituto. Los modelos v2 conservan sus relaciones pero no reutilizan vínculos anteriores. La confirmación explícita guarda un modelo v3. No se modifican categorías ni notas en Moodle.

Beta 3.8 propone coincidencias únicas por código de categoría sin asignarlas en Moodle. Las selecciones de importación se cargan en borrador y se guardan al pulsar Guardar modelo. Las elecciones vacías explícitas se conservan. Los vínculos antiguos tienen prioridad si existen. Exportar/importar configuración JSON versionada queda pendiente; no se incluirán notas, alumnado ni secretos y se validarán los vínculos para el curso de destino.

Beta 3.9: Vista RA alterna con la tabla nativa. El peso comparable contabiliza valores numéricos de escala verificada o confirmada; no equivale a evaluación finalizada. El provisional usa únicamente pesos comparables. Los RA incompletos no reciben total RA. La confirmación de escala se guarda como booleano local por curso y se invalida al modificar el modelo o los vínculos. Metadatos explícitos incompatibles prevalecen. No se aplican reglas de aprobado, recuperaciones o redondeo oficial.

Beta 3.10 sustituye la confirmación previa por una escala predeterminada 0–10 cuando faltan metadatos. Se puede desactivar por curso. La preferencia se conserva al editar el modelo o los vínculos; borrar el modelo la restablece. Los metadatos explícitos prevalecen y los valores fuera de rango no son comparables. Los resultados siguen siendo estimaciones locales.

Beta 3.11 aplica el redondeo únicamente a la nota provisional: [4,5) se trunca a 4; el resto se redondea al entero más cercano (mitades hacia arriba). Los RA conservan dos decimales. No aplica todavía límites por RA suspenso ni recuperación. El peso calificado sigue midiendo disponibilidad de notas comparables, no finalización de evaluación.

## Control de evaluación (beta 3.12)
La fuente prevista es Moodle: categoría GradeFlow al final del libro, ítems GF-<código> con escala NO,SI y estado vacío desconocido, un ítem por instrumento aunque aporte a varios RA. El asistente actual únicamente comprueba nombres y estructura visible, no verifica escalas, fórmulas ni exclusión de agregación. No crea ni edita nada. No se almacenan estados de alumnos. Siguientes fases: verificación real de formularios, creación individual confirmada, lectura, edición masiva con alcance explícito e individual, progreso por alumno. JSON sigue pendiente.

Beta 3.13 sustituye GF-Avaluat por la escala existente No hecho / Hecho, detectada por nombre exacto sin ID fijo. Prepara la categoría raíz y los ítems GF- mediante formularios nativos nuevos; el docente revisa y guarda cada formulario. No garantiza exclusión de agregación ni ubicación final: verificar en Moodle. La creación masiva automática, detección fiable desde configuración y lectura de estados quedan pendientes.

Beta 3.14: creación directa de la categoría contenedora tras acción explícita del docente. Se utiliza el formulario nuevo de la sesión actual, se comprueba curso, origen, categoría raíz y ausencia de GradeFlow en el selector de padres; se conserva el resto de parámetros. Tras guardar se verifica la existencia única en un formulario nuevo. No se reintenta automáticamente ni se registra el token de sesión. El docente sigue siendo responsable de excluir la categoría de la nota oficial.

Beta 3.15: el asistente consulta el calificador antes de cada creación, conserva ítems existentes, usa el formulario nativo nuevo con escala No hecho / Hecho y verifica el resultado en el formulario de edición. Si falta evidencia, detiene el lote sin reintentar. No guarda datos del alumnado ni asigna estados.

Beta 3.16: un ítem preexistente cuya escala no se puede verificar queda pendiente de revisión sin modificarlo; no bloquea la creación de los demás. Una creación nueva no verificada sí detiene el lote. No se asignan estados a ítems sin escala verificada.

Beta 3.17 consulta grade/edit/tree/index.php y deriva los enlaces de edición del mismo curso, sin IDs fijos. Verifica la escala seleccionada y el padre en el formulario; si no puede confirmar la estructura, detiene el lote. No utiliza el informe del calificador para verificar las nuevas altas.

Beta 3.18: el inventario usa los atributos nativos de la tabla de configuración; el padre se verifica por data-parent-category y la escala por el formulario de edición. No se almacenan HTML, tokens ni identificadores de cursos de prueba en el repositorio.

Beta 3.19: la creación comprueba existencia y pertenencia en el árbol, no consulta las escalas de los ítems existentes. La escala de nuevos ítems se selecciona en el formulario de alta. La revisión de escalas es una acción independiente; antes de utilizar estados individuales se deberá verificar su interpretación.

Beta 3.21: se leen exclusivamente los textos literales Hecho y No hecho de los controles GF de la categoría GradeFlow, alineados por la rejilla lógica del informe. Los valores ausentes, numéricos o ilegibles son desconocidos. Peso evaluado suma los pesos curriculares marcados Hecho, incluyendo cada relación RA de un instrumento. El cálculo provisional no cambia; la edición masiva/individual y el límite por RA suspenso siguen pendientes. No se persisten estados de alumnos.

Beta 3.22: Finalizar evaluación abre la Vista Simple del control GF de la categoría. Verifica nombre, escala y pertenencia a GradeFlow mediante formularios nativos. Los botones preparan Hecho para la página actual, solo estados vacíos, o No hecho. No se activa la inserción masiva nativa ni se cambia el alcance del grupo. El docente guarda mediante Moodle y puede editar excepciones en sus filas. Los bloqueados se omiten. No se persisten datos de alumnos. Pendiente edición directa desde el qualificador y guardado automatizado.

Beta 3.23: menú contextual de categorías vinculadas incluye Finalizar evaluación y Definir excepciones. El punto de estado resume únicamente las filas de la página actual, no todo el curso ni la ponderación. Las excepciones no ofrecen cambios conjuntos. Se conserva el guardado nativo, no se escriben calificaciones reales.

Beta 3.25: las estimaciones parciales RA y del módulo se normalizan sobre el peso de instrumentos con estado Hecho y nota comparable. No hecho y sin estado no participan. Un instrumento finalizado sin nota comparable bloquea la estimación de su RA y la nota provisional global. El peso calificado y el peso evaluado siguen siendo independientes. No se aplica todavía la regla de máximo 4 por RA suspenso ni se escriben calificaciones en Moodle.

0.4.0-beta.1: la barra representa dos segmentos disjuntos: peso finalizado y peso calificado todavía no finalizado; el resto es neutro. Una finalización sin nota comparable se señala como incidencia. Los RA muestran la media de notas disponibles; la nota del módulo utiliza solo instrumentos finalizados, normalizada por su peso y redondeada según la regla anterior. Final calculada exige 100% finalizado y notas comparables completas. No es nota oficial ni aplica aún restricciones por RA suspenso.

0.4.0-beta.2: GF-CONFIG es un ítem manual de tipo Texto (3) dentro de GradeFlow; Info ítem contiene JSON schema 1 con relaciones, vínculos, supuesto 0–10 y preferencias visuales. No se almacenan alumnos ni notas. El formulario observado no ofrece tipo Ninguno; Texto no se agrega numéricamente. Crear requiere confirmación y lectura exacta posterior. No se sobrescribe un ítem existente; la configuración local sigue siendo activa. No se cambia ninguna agregación ni se garantiza que el contenedor GradeFlow esté excluido del total. Migración de lectura y escritura pendiente.

0.4.0-beta.3: GradeFlow se concibe como categoría interna oculta al alumnado. El asistente comprueba data-hidden y ofrece acción nativa de ocultación para la categoría identificada exclusivamente. En altas intenta marcar grade_item_hidden si está disponible. Debe verificarse la visibilidad efectiva de los descendientes desde la vista del estudiante. La ocultación no equivale a exclusión de agregaciones. Lectura de controles GF permite estilos nativos de ocultación cuando Moodle proporciona el valor al docente. GF-CONFIG sigue siendo una copia, no la fuente activa.

0.4.0-beta.4: un GF-CONFIG válido es la fuente principal de relaciones, vínculos, supuesto de escala y apariencia por curso. La lectura se mantiene en memoria de la página. Las escrituras se serializan, comprueban el JSON anterior antes de enviar el formulario de edición y verifican el contenido íntegro después. La comprobación previa no es un bloqueo transaccional de Moodle. La ausencia confirmada permite usar la configuración local antigua; un error o JSON inválido no provoca fallback silencioso. No se borra GF-CONFIG desde el editor ni se elimina la copia local. Recargar para sincronizar cambios de otro navegador.

0.4.0-beta.5: evaluation.capFailedRA es un booleano opcional compatible con schema 1; ausente equivale a false. Si se activa, cualquier RA con todos sus instrumentos Hecho, notas comparables completas y media sin redondear inferior a 5 limita la nota del módulo a 4, sin elevar notas inferiores. La regla también se aplica a la estimación orientativa, y no a RA incompletos. No se modifica la nota oficial.

0.4.0-beta.6: formato gradeflow-backup versión 1 con origen (origin, path, course) y config schema 1. Exporta desde Moodle; importa únicamente GF-CONFIG tras previsualización y confirmación. En otro curso elimina IDs de origen y propone coincidencias únicas por código; en el mismo curso valida ID y código. Los vínculos sin verificar se omiten, no se crean categorías ni controles. Para crear GF-CONFIG debe existir GradeFlow. Las copias no incluyen calificaciones ni estados de alumnos.

0.4.0-beta.7: metadata.revision (1) identifica la revisión de formato, updatedWith la versión que guardó, updatedAt la fecha y createdWith la versión inicial si es conocida (null en migraciones antiguas). Se conservan los valores remotos en la actualización explícita. Las diferencias locales no prueban qué copia es más reciente; la apariencia anterior era global. La lectura válida no certifica el comportamiento en otro navegador ni la visibilidad o los estados individuales.

0.4.0-beta.8: se elimina el acceso a almacenamiento persistente del navegador. La configuración ausente devuelve valores por defecto solo en memoria; guardar un modelo válido crea GF-CONFIG con confirmación y categoría GradeFlow existente. Las demás preferencias requieren GF-CONFIG. La revisión de formato sigue siendo 1. Los cursos antiguos únicamente locales deben migrarse con beta.7 antes de actualizar. No se eliminan físicamente datos históricos locales. No se crean categorías curriculares ni se modifica la agregación.


0.5.19: la plantilla reconoce la marca explícita «Fonamental» de la fila 7 y nombres de instrumento combinados en la fila 3. Las relaciones de peso cero se conservan; no afectan a la media pero pueden ser fundamentales. El modelo curricular 4 y revisión de configuración 2 preservan los nuevos campos. La reimportación y reconciliación de cambios siguen pendientes.
