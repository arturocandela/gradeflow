# Decisiones de arquitectura

## Diagnóstico de planes interrumpidos 0.5.35

Antes de cada envío local se conserva la comprobación estricta del inventario y de la operación vigente. Si cambia, se distinguen cambios de identidad o jerarquía y metadatos observables, sin atribuirlos automáticamente a un recálculo. Se muestran las categorías verificadas hasta ese momento. La acción de actualizar vuelve a consultar y reconstruye el plan tras confirmación, sin enviar escrituras ni reintentar un resultado incierto. La comprobación no es atómica ni identifica todos los posibles cambios.

## Explicación de ubicación 0.5.33

La explicación en Adaptación se obtiene de la ubicación seleccionada actualmente, no de la sugerencia inicial. Al cambiar o borrar la ubicación se retira la selección previa del plan y se exige nueva confirmación; una ubicación desconocida se comunica como no disponible. El texto no demuestra ausencia de categorías ni autoriza escritura en Aules.

## Ubicación sugerida en Adaptación 0.5.32

Si existe una única categoría SA reconocida, se ofrece como ubicación inicial; si no hay coincidencia y el instrumento tiene una única SA, se sugiere crear esa SA. No se selecciona ninguna propuesta ni se demuestra la ausencia de categorías. El docente puede consultar la estructura, cambiar la ubicación y confirmar explícitamente cada inclusión; las comprobaciones frescas y la confirmación del plan se mantienen. En caso ambiguo no se sugiere ubicación. No se habilita escritura en Aules.

## Estado y siguiente paso de configuración 0.5.31

La configuración presenta el número de instrumentos con vínculo guardado y disponible en el informe y los pendientes. A partir del inventario nativo informa por separado de instrumentos y SA sin coincidencia por código, sin afirmar que falten realmente. Los vínculos sugeridos o del borrador no cuentan como guardados; los duplicados y los no disponibles requieren revisión. La acción abre Adaptación o Vinculaciones según el estado. Las propuestas se agrupan por sus SA explícitas y siguen siendo temporales, sin selección ni creación automática; una vez creadas, el docente debe guardar el borrador y recargar el calificador antes de revisar los nuevos totales. No cambia la persistencia ni autoriza escritura en Aules.

## Primer guardado y visibilidad 0.5.30

Al guardar un modelo por primera vez, si falta el contenedor interno, solo el laboratorio puede crearlo bajo la raíz mediante el mecanismo local de categorías, con inventario fresco, formulario y ajustes verificables, confirmación explícita de creación y posible recálculo, y verificación posterior antes de crear GF-CONFIG. Si ya existe, se reutiliza sin duplicarlo. El guardado inicial usa una sola confirmación; si una escritura es incierta, se detiene y pide revisar Moodle. No se crean categorías automáticamente en Aules.

En Moodle 5.2 local, `data-hidden` de la fila del árbol es un atributo de filtrado y no demuestra la visibilidad de la categoría. La lectura utiliza una acción nativa inequívoca y validada de ocultar/mostrar; si no está disponible, la visibilidad es desconocida. Antes de crear o actualizar GF-CONFIG se comprueban identidad, ubicación directamente bajo la raíz y visibilidad. Una categoría oculta o anidada sin visibilidad verificable bloquea la escritura: en una prueba sintética Moodle hizo visible la categoría al crear dentro un ítem visible. No se cambia su visibilidad para sortearlo. La marca nativa tampoco acredita visibilidad efectiva del alumnado ni exclusión de la nota; son comprobaciones separadas. Las lecturas y escrituras no son atómicas.

## Comparación visible de SA 0.5.29

La tabla de importación compara cada SA del Excel con nombres de categorías visibles: código y nombre normalizado únicos producen «Nombre coincidente»; un mismo código con nombre distinto o varias coincidencias produce revisión parcial; ningún código visible se presenta como no encontrado en el informe. Para comparar nombres se omite el porcentaje del título, por lo que la coincidencia no verifica pesos ni identidad. Los colores van acompañados de texto y no prueban ausencia real, permisos ni estructura completa. En el siguiente paso se mantiene la agrupación explícita de instrumentos por SA y un solo vínculo por instrumento compartido; un vínculo vacío orienta a revisar Adaptación tras cargar el borrador.

## Vínculos por SA y categorías pendientes 0.5.28

La revisión del Excel presenta cada instrumento bajo las SA explícitas de sus relaciones; no infiere RA ni cambia la jerarquía nativa. Un instrumento presente en varias SA mantiene un único selector y las demás SA lo referencian. Ante una categoría sin coincidencia, se permite dejar el vínculo vacío y se orienta a consultar Adaptación después de cargar el borrador. El acceso directo abre esa pestaña y consulta el inventario; no selecciona propuestas ni escribe en Moodle. La creación continúa restringida al laboratorio y requiere revisión y confirmación separadas.

## Revisión inicial del Excel 0.5.27

La importación conserva las mismas reglas de lectura y vínculos; la revisión presenta primero las SA del Excel y posibles coincidencias en el informe visible, y después los vínculos propuestos a totales nativos. Los diagnósticos detallados se consultan bajo demanda y no exigen decisiones que no cambian ningún estado. Una ausencia visible no prueba que falte una categoría. Cargar sustituye solo el borrador tras confirmación; guardar y cualquier creación local requieren acciones separadas. El resumen del Excel permanece en memoria durante la revisión, sin guardar el archivo ni habilitar reimportación automática o escritura en Aules.

## Comparación local de ítems 0.5.26

El inventario inicial de ítems identificables se conserva únicamente en memoria durante la operación. Tras completar o interrumpir un envío, el docente puede repetir una lectura del inventario y comparar máximos, coeficientes y pesos visibles con ese origen; la acción no envía escrituras. La comparación ignora identidades ambiguas y valores desconocidos, no establece causalidad ni cobertura completa y no verifica una creación incierta. Cerrar la interfaz pierde la referencia inicial. No habilita escritura en Aules.

## ADR-001 — Priorizar los mecanismos nativos de Moodle para editar estados

**Fecha:** 2026-12-04. **Estado:** aceptada.

### Contexto

Las betas 0.4.0-beta.9 y beta.10 exploraron un editor integrado de los estados Hecho / No hecho. En Aules, el formulario de Vista Simple depende del modo de edición y contiene campos adicionales y convenciones internas que pueden cambiar al actualizar Moodle. Las pruebas unitarias no demuestran compatibilidad con el servidor real.

### Decisión

- GradeFlow identifica los controles GF asociados al modelo curricular, facilita la navegación a la Vista Simple y explica el procedimiento.
- El profesor activa la edición, selecciona los estados, revisa el alcance de las operaciones masivas y guarda con la interfaz nativa. GradeFlow no modifica los campos ni envía el formulario de estados, ni activa automáticamente la edición.
- Tras guardar, se recarga el calificador y se interpretan los estados realmente publicados por Moodle.
- La configuración propia GF-CONFIG y el asistente de creación de controles mantienen su alcance previamente autorizado; esta decisión no cambia esos mecanismos.
- Moodle sigue siendo la única fuente persistente y oficial. No almacenar datos de alumnos en el navegador ni enviarlos a servicios externos.

### Consecuencias

Se aceptan algunos clics adicionales a cambio de menor acoplamiento, menor riesgo de escrituras accidentales y mantenimiento más sencillo. La lectura del DOM, las rutas nativas y la configuración propia siguen necesitando pruebas al actualizar Moodle; no se garantiza compatibilidad universal. Ante estructuras desconocidas, fallar de forma segura y ofrecer instrucciones manuales.

### Revisión futura

Reconsiderar la edición integrada solo si existe una interfaz oficial, estable y autorizada para estos estados, con control de permisos y alcance, pruebas de integración en las versiones soportadas y aprobación explícita. No reconstruir formularios internos ni automatizar peticiones privadas por comodidad.

### Aplicación en beta.12

La guía de Vista Simple es informativa: no consulta el formulario de edición para emitir un diagnóstico después de guardar. El docente verifica el ítem y la escala en Moodle. Se documenta la inserción masiva nativa, sin automatizarla ni alterar sus controles. Los valores numéricos 1 y 2 corresponden exclusivamente a la escala No hecho / Hecho observada en Aules; no se generalizan a otras escalas.

## ADR-002 — Inicialización adaptativa y no destructiva

Fecha: 2026-12-04. Estado: aceptada.

Respetar por defecto la jerarquía, nombres, pesos y fórmulas existentes. Ofrecer tres modos de planificación: respetar, completar o proponer una estructura nueva. Las coincidencias ambiguas requieren decisión humana. La ausencia en el informe no demuestra ausencia en Moodle. Los pesos absolutos del modelo RA no son automáticamente pesos de agregación; instrumentos compartidos requieren revisar ubicación. No crear duplicados, mover, renombrar, eliminar ni modificar fórmulas automáticamente. La serie 0.5.x empieza con planificación de solo lectura; cualquier aplicación futura requiere revisión explícita y mecanismo autorizado. No implica certificación de estabilidad.

## Objetivo 1.0 — Unificación de configuración

Un único asistente de configuración debe compartir el modelo curricular guardado, borrador Excel, inventario Moodle, vínculos y controles. Distinguir siempre la fuente y el estado (guardado, borrador, propuesta); detectar divergencias y pedir revisión explícita antes de sustituir. No mantener copias persistentes paralelas. La 0.5.1 inicia esta convergencia con lectura fresca y comparación de solo lectura; los editores todavía son independientes.

0.5.2: primera convergencia de la interfaz. Modelo y vínculos comparten borrador y guardado; los asistentes de inicialización, control, reglas y mantenimiento siguen siendo diálogos especializados accesibles desde las pestañas. Apariencia conserva su guardado separado. No equivale todavía a una transacción global de configuración.


## Hoja de ruta posterior a 0.5.2

0.5.x: consolidar configuración y borrador compartido. 0.6.x: inventario completo y propuesta/creación controlada de categorías ausentes. 0.7.x: revisión y adaptación explícita de jerarquías y agregaciones, evaluando el impacto en notas oficiales. 0.8.x: consolidación; 0.9.x: validación real; 1.0.0: estabilidad. Reutilizar antes de crear; no destruir automáticamente. La revisión de 0.5.3 solo consulta categorías visibles y no acredita ausencia en Moodle.


## ADR-003 — Información progresiva y configuración tolerante

Fecha: 2026-12-04. Estado: aceptada.

La configuración parcial es normal durante el curso. No bloquear vistas ni alterar cálculos por motivos de presentación. Un engranaje permanente durante el uso de GradeFlow permite acceder a configuración. El punto rojo indica atención necesaria (vínculos que afectan a instrumentos finalizados visibles, errores de comprobación o revisión necesaria), no el número de incidencias. La detección se limita al informe disponible. Las celdas afectadas ofrecen una acción común Revisar configuración; la causa y solución concretas se explican en configuración. Mantener detalles técnicos en mantenimiento. Preservar borradores y evitar operaciones destructivas.


0.5.7: inventario nativo de solo lectura, separado de los candidatos visibles hasta verificar la relación categoría-total en Aules. No interpretar nombres de ítems como prueba de su tipo ni deducir agregaciones o pesos.


0.5.8: separar revisión de vínculos, consulta de estructura y adaptación. La comparación por código orienta, no certifica identidad de totales ni autoriza escrituras. Una coincidencia visible única puede seleccionarse explícitamente en el borrador.


0.5.9: plan de adaptación temporal y de solo lectura. Una ausencia de coincidencia por código no demuestra ausencia real: el docente debe confirmar antes de incluir una propuesta. Reutilizar padres existentes; SA nueva opcional solo cuando no hay coincidencia y el instrumento tiene una única SA. No crear bajo GradeFlow. No deducir agregaciones ni ponderaciones. El plan se invalida al actualizar inventario o cambiar el modelo relevante; no forma parte de GF-CONFIG.

## Laboratorio local 0.5.10

Moodle y PostgreSQL se ejecutan aislados en el proyecto Docker `gradeflow-lab`, con web ligada a 127.0.0.1:8282 y sin puerto de base de datos. El seed usa APIs de Moodle y datos sintéticos. La extensión de desarrollo se genera fuera de distribución, con matches localhost y guardas de origen exacto para código y estilos; la distribución conserva sus matches Aules. La creación de categorías del seed prepara exclusivamente el laboratorio y no implementa creación curricular en GradeFlow.


## Comprobación de escala 0.5.11

Antes de crear controles se consulta la lista nativa de escalas del curso y sus opciones, sin escribir. Debe haber una única escala llamada «No hecho / Hecho» con opciones «No hecho, Hecho» en ese orden. Ausencia, duplicados, contenido distinto, falta de permisos o una respuesta no reconocida bloquean la creación y orientan a revisarla en Moodle. La comprobación se repite antes de cada control; no se crea ni modifica automáticamente la escala. La consulta requiere validación adicional en Aules.


## Preparación de creación 0.5.12

El plan temporal se valida contra el inventario suministrado: si aparece una categoría coincidente, cambia la situación de la propuesta o deja de estar disponible el padre, se rechaza la selección. Esta validación es de solo lectura y no certifica que el inventario siga vigente. La implementación futura debe repetirla con una lectura fresca y comprobar permisos, presentar el plan y obtener confirmación antes de cualquier escritura, verificar cada resultado y detenerse ante incertidumbre. No deducir agregaciones ni pesos ni aplicar cambios de estructura automáticamente al guardar GF-CONFIG.


0.5.13: en Moodle local con agregación Natural se ha observado que un control GF contribuye a la nota de curso. La creación por lote exige una revisión expresa de la agregación y advierte que Moodle puede recalcular notas; esa confirmación no certifica exclusión. No se alteran automáticamente agregación, pesos ni visibilidad.


## Creación experimental de categorías 0.5.14

Solo en `http://localhost:8282`, tras selección explícita y confirmación de plan con aviso de posible recálculo. Se coteja inventario con la vista, se revisa el formulario de categoría nativo y se vuelve a leer el inventario inmediatamente antes de cada envío; se verifica la nueva categoría y su padre después de cada escritura. Con un único padre raíz, Moodle 5.2 omite el selector y solo se admite ese caso si el inventario contiene exactamente la raíz. Ante una respuesta incierta se detiene sin reintentar. No se modifican intencionadamente pesos, agregaciones ni notas; Moodle puede recalcularlas. La función no se habilita en distribución para Aules.


0.5.16: una categoría vacía puede alterar la nota oficial: en la prueba local, la media que incluye elementos sin calificar pasó de 70 a 35 sobre 100. La aplicación experimental exige reconocer este riesgo y reinicia el reconocimiento si cambia la selección. Los metadatos nativos de categoría se comparan como valores opacos antes de cada envío; Moodle puede recalcularlos después de crear. No se consideran una comprobación completa de fórmulas, pesos o impacto, ni hacen atómica la lectura y escritura.


## Recomendación de calificaciones 0.5.17

Se recomienda media ponderada de calificaciones (Moodle 5.2: `GRADE_AGGREGATE_WEIGHTED_MEAN`, no la media ponderada simple), rango 0–10 y aprobado 5 en el total del curso y las categorías que agrupan instrumentos reconocidas. La lectura de formularios es de solo consulta; identidad de curso y categoría, datos ausentes, permisos, respuestas no reconocidas o metadatos incoherentes se tratan como no verificados. El punto amarillo indica ajustes diferentes o sin verificar; el rojo de incidencias existentes prevalece. La conformidad de esos campos no prueba que los pesos relativos de Moodle sean correctos ni permite deducirlos de pesos absolutos RA. No se modifican automáticamente notas, rangos, aprobados ni agregaciones. Véase [Grade aggregation de Moodle](https://docs.moodle.org/405/en/Category_aggregation).


## Creación local con ajustes recomendados 0.5.18

La creación experimental autorizada solo para localhost establece en cada categoría nueva del plan la media ponderada nativa de Moodle (valor 10), tipo numérico, mínimo 0, máximo 10 y aprobado 5. No deduce coeficientes o pesos de los pesos absolutos de RA. No envía cambios directos a categorías existentes. Si el formulario no ofrece los campos inequívocos y editables, incluida la opción ponderada, se bloquea antes del envío; tras cada creación se verifican identidad y ajustes y se comprueban de nuevo al terminar. Si falla la lectura posterior, detenerse y revisar Moodle antes de reintentar.

La creación puede causar recálculos nativos en categorías existentes, incluso máximos, pesos y notas; el consentimiento lo advierte y el resultado informa de cambios visibles observados. La lectura posterior no garantiza detectar todos los efectos ni elimina la ventana de concurrencia. No se habilita esta escritura en Aules.

Desde 0.5.22, solo en el laboratorio, la creación compara los totales de curso legibles de la página nativa actual antes y después; comprueba identidad del curso, ítem y alumnos, y mantiene valores únicamente en memoria temporal. No convierte ausencia, errores o celdas ocultas en cero. Si Moodle aún está recalculando o la respuesta no es verificable, lo indica y permite al docente repetir la lectura sin reenviar la creación. Los resultados son observaciones parciales, no una atribución causal ni prueba de que otros alumnos, páginas, notas, pesos o recálculos posteriores estén intactos. Se conservan las comprobaciones y la confirmación previas.

Desde 0.5.23, si el proceso se detiene después de comenzar la aplicación del plan, se ofrece la misma comparación parcial incluso cuando el resultado de un envío sea incierto. Esta lectura no determina si se creó la categoría ni sustituye la revisión del inventario: no reenvía formularios y no reanuda automáticamente el plan. Si no se capturó una referencia inicial verificable, el impacto se indica como desconocido.

Desde 0.5.25, el inventario conserva como dato opaco la ponderación numérica mostrada en la fila de una categoría únicamente si existe un solo campo nativo `weight_<id del total>` reconocible. Se normalizan los separadores decimales; si falta el campo, es ambiguo o no es numérico, queda sin verificar. La ponderación mostrada participa en la comprobación de cambios concurrentes y se compara antes y después para informar de diferencias observadas en categorías existentes. No se deduce de los pesos absolutos RA, no se escribe y no demuestra que todos los pesos, ítems o recálculos estén cubiertos.

La preparación nativa del calificador acepta el parámetro `page` únicamente si es numérico, único y coincide con la página solicitada; en páginas posteriores exige que el enlace lo conserve. Rechaza parámetros inesperados o duplicados y mantiene las comprobaciones de origen, ruta, curso, categoría, sesión y acción. Esto no amplía los permisos ni habilita la creación fuera del laboratorio.


## Experimento local de traducción de pesos

Por petición expresa se ha comprobado en cursos sintéticos nuevos una traducción por SA: sumar por instrumento sus pesos de RA de una misma SA, usar esa suma como coeficiente de su total y sumar los instrumentos para obtener el coeficiente de SA. Con todas las notas del modelo de referencia la media ponderada Moodle coincidió con GradeFlow; al faltar solo una parte de una SA no coincide necesariamente por la normalización jerárquica. La configuración de estados de GradeFlow tampoco altera por sí sola el cálculo de Moodle. Véase [informe](weight-translation-lab.md). Es una investigación acotada, no autorización general ni implementación para inferir o escribir pesos en cursos; el invariante vigente de no deducirlos automáticamente sigue aplicándose a la extensión.


## Fundamentales y relaciones con peso cero 0.5.19

Una relación explícita instrumento–RA puede marcarse fundamental, independientemente de su peso; las relaciones de peso cero no aportan a medias ni se eliminan por ello. Las marcas son editables y se importan de la fila 7 cuando la etiqueta es inequívoca. Las celdas combinadas de instrumento en la fila 3 representan el mismo código en sus columnas; cada RA y peso se lee explícitamente. No se infiere que una fundamental de un RA también lo sea de otro.

Si la fundamental está finalizada y tiene nota 0–10 inferior a 5, el RA se muestra suspenso por fundamental manteniendo la media numérica. Si está pendiente, se señala pendiente; finalizada sin nota comparable exige revisión. Una fundamental aprobada no altera la media. La regla opcional de límite al módulo por RA suspenso incluye un RA completamente evaluado con fundamental suspensa. Estas estimaciones no modifican el total oficial Moodle. Modelo curricular 4 y revisión GF-CONFIG 2 protegen los nuevos datos; se leen las versiones anteriores y se actualizan únicamente mediante guardado o actualización explícitos.

La falta de nota de una fundamental finalizada se comprueba por relación, incluso si otra fundamental está suspensa y aunque su peso sea cero. En ese caso el resultado no se presenta como final y el límite opcional no se aplica por ese RA hasta disponer de todas sus notas fundamentales comparables; otros RA completos se evalúan independientemente.


## Investigación local de presencia en cálculos

Un auxiliar calculado de dependencia única permitió observar presencia de total de categoría y distinguir un cero de ausencia en Moodle 5.2 local. Los controles de escala verificada y un indicador de validez reprodujeron el cálculo orientativo de dos instrumentos en fixtures sintéticas. La media numérica puede seguir presente cuando el indicador es inválido; sobrescrituras pueden volver obsoleta la señal, y forzar un vacío con división por cero bloqueó el recálculo. La exclusión mediante coeficiente cero se comprobó solo en una agregación ponderada concreta. No es una decisión de producto ni autorización para crear o cambiar fórmulas/notas: ver [experimento](native-presence-experiment.md).


## Investigación local con varios RA

En Moodle 5.2 local se comparó un modelo sintético de tres RA, instrumento compartido y fundamentales de peso cero con los cálculos reales de GradeFlow; las 20 combinaciones ensayadas concordaron cuando se aplicó un indicador de validez separado. Esto no resuelve la representación de una nota oficial no calculable ni la integridad de auxiliares sobrescritos o bloqueados. No se ha autorizado ni implementado escritura de fórmulas o notas en la extensión. Ver [informe](multira-formula-experiment.md).


## Integridad de fórmulas: investigación local

Una inspección experimental en servidor, contra un plan esperado de una fixture sintética, detectó cambios de identidad, fórmula, dependencias, escala, rango, ubicación, agregación, coeficientes, recálculo y excepciones. El navegador docente mostró indicadores nativos de bloqueo y sobrescritura en el caso local. No es una comprobación implementada en la extensión, ni un resultado limpio garantiza integridad: acceso a todas las páginas, referencia fiable, permisos, concurrencia y estado no calculable siguen sin resolver. Véase [informe](formula-integrity-lab.md).
