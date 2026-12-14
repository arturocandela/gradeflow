# Changelog

Todos los cambios relevantes de GradeFlow se documentan en este archivo.

El formato se basa en [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/). Las versiones nuevas siguen [Semantic Versioning](https://semver.org/spec/v2.0.0.html); se mantienen los identificadores históricos de las betas. Las fechas corresponden a los commits de cada versión de desarrollo, no necesariamente a publicaciones de paquetes.

## [Unreleased]

### Added

- Prueba local de lectura de pesos después de una tarea de recálculo nativa en segundo plano, con creación completada y respuesta perdida; la tarea se encola explícitamente en una fixture sintética.

- Pruebas locales de recuperación de planes de varias SA tras un cambio concurrente o el restablecimiento de permisos, sin duplicar categorías ni cambiar notas de actividad.

- Pruebas locales de cambios concurrentes de estructura y retirada de permisos después de un envío durante un plan de varias SA, con docente y notas sintéticas.

- Prueba local de creación conjunta de las categorías de un Excel completo con docente de un único curso, revisión posterior de jerarquía, ajustes y duplicados.

- Publicación automática de betas para Aules al incorporar una nueva versión en `main`, con pruebas previas y sin reemplazar etiquetas existentes.

- GitHub Actions genera paquetes descargables independientes para Aules y el laboratorio después de superar las pruebas, con sumas SHA-256 y sin publicar releases automáticamente.

- Prueba local de activación en Microsoft Edge con perfiles aislados y aclaración de las carpetas para Aules y el laboratorio.

- Prueba local de recuperación tras una fórmula inválida: comprueba notas y recálculo antes, durante y después, y visualización docente de todas las celdas del ítem.

- Comparación local del límite de un RA aislado cuando coinciden una fundamental suspensa y otra sin nota.

- Contraste local de cobertura docente con ajustes de grupos idénticos y permisos efectivos diferentes; la cobertura desconocida se documenta como condición para un diagnóstico futuro.

- Prueba local con grupos separados y permisos docentes restringidos que muestra el alcance parcial de las incidencias visibles en el calificador.

- Prueba local reproducible de paginación del calificador docente: una sobrescritura auxiliar visible en una página no aparece en las otras.

- Prueba reproducible en Moodle local y Chromium, con docente de un solo curso, para dos fundamentales simultáneas y transición de nota ausente a cero real.

- Experimento local con tres RA, instrumentos compartidos y fundamentales de peso cero, comparado con los cálculos de GradeFlow y el formulario docente de Moodle. No modifica la extensión ni habilita notas oficiales.

- Experimentos locales reproducibles de fórmulas con indicadores de presencia y validez, comparación con GradeFlow, permisos docentes y efectos de sobrescrituras y recálculo. No modifican la extensión ni habilitan notas oficiales.

### Fixed

- La fórmula experimental multi-RA respeta la regla de 0.5.21: no aplica el límite por un RA con alguna fundamental finalizada sin nota comparable. No modifica la extensión ni notas oficiales.

## [0.5.35] - 2026-12-14

### Changed

- Si un plan local se detiene, se enumeran las categorías verificadas, se distingue una interrupción de cambios observados en el inventario y se ofrece actualizar la estructura para revisar las pendientes sin reenviar escrituras.

## [0.5.34] - 2026-12-14

### Changed

- Adaptación explica qué categoría de instrumento se propone crear y dentro de qué categoría, aclarando que todavía no se ha creado.

## [0.5.33] - 2026-12-13

### Fixed

- La explicación de ubicación de Adaptación refleja la opción seleccionada en cada momento, también al cambiarla o dejarla vacía. Cambiarla retira la selección previa del plan.

## [0.5.32] - 2026-12-13

### Changed

- Adaptación explica los pasos para revisar categorías pendientes, ofrece acceso directo a la estructura y sugiere una ubicación cuando la SA es inequívoca. Las propuestas siguen sin seleccionarse ni crearse automáticamente.

## [0.5.31] - 2026-12-13

### Changed

- La configuración muestra un resumen persistente de vínculos guardados y pendientes, categorías sin coincidencia por código y un acceso directo al siguiente paso. Adaptación agrupa propuestas por SA y explica cómo revisarlas, crear el plan y volver a vincular; no considera guardada una coincidencia solo sugerida.

## [0.5.30] - 2026-12-12

### Added

- En el laboratorio, el primer guardado puede crear la categoría interna GradeFlow y GF-CONFIG tras una única confirmación, con comprobación previa y posterior. Se informa del posible recálculo y no se reintentan escrituras inciertas. La creación automática de la categoría sigue restringida al laboratorio.

### Fixed

- La visibilidad de la categoría se comprueba mediante la acción nativa de Moodle, sin interpretar el atributo de filtrado `data-hidden` como visibilidad. El guardado de GF-CONFIG se detiene si la categoría está oculta o no se pueden verificar sus superiores, porque Moodle podría cambiar la visibilidad al guardar el ítem.

## [0.5.29] - 2026-12-12

### Changed

- La comparación de SA muestra una tabla con nombres visibles y estados legibles, acompañados de color: nombre coincidente, coincidencia parcial o sin coincidencia visible. Los instrumentos muestran su SA, la posible categoría de Moodle y qué hacer cuando el vínculo está pendiente. La navegación de la revisión permanece accesible al desplazarse.

## [0.5.28] - 2026-12-12

### Changed

- La revisión de vínculos agrupa los instrumentos por SA y explica los instrumentos compartidos, que conservan un único vínculo. Se indican los pasos para categorías sin coincidencia y se ofrece acceso directo a Adaptación tras cargar el borrador.

## [0.5.27] - 2026-12-12

### Changed

- La revisión inicial del Excel muestra primero las SA y posibles coincidencias visibles; después permite revisar los vínculos a totales de Moodle. Los detalles quedan desplegables y se eliminan decisiones que no realizaban ninguna acción. El resumen del Excel sigue consultable durante la revisión y después de cargar el borrador.

### Fixed

- Los errores de importación se presentan como una alerta visible con el motivo y una acción para seleccionar otro archivo.

## [0.5.26] - 2026-12-11

### Added

- La creación local informa cambios observados en máximos, coeficientes y pesos visibles de ítems existentes cuando su identidad es inequívoca. Permite volver a comparar por lectura, también después de un envío incierto sin reenviarlo. La comparación es parcial y no garantiza que Moodle haya terminado de recalcular; la creación sigue deshabilitada en Aules.

## [0.5.25] - 2026-12-11

### Added

- La creación local compara las ponderaciones mostradas de categorías existentes cuando Moodle las identifica de forma inequívoca, e informa de los cambios observados. También detiene el plan si una de esas ponderaciones cambia antes de un envío.

## [0.5.24] - 2026-12-11

### Fixed

- GradeFlow reconoce los enlaces nativos de visualización que incluyen la página actual del calificador; antes podía permanecer desactivado en páginas posteriores. Se mantienen las comprobaciones de origen, curso, categoría, sesión y parámetros ambiguos.

### Added

- Pruebas locales de paginación con 20 alumnos sintéticos, creación interrumpida y recuperación de varias SA, y preparación del informe con Chromium y Edge.

## [0.5.23] - 2026-12-11

### Fixed

- Si la creación local de categorías se interrumpe tras un envío incierto, el resultado permite revisar también el impacto observado en los totales visibles y volver a comparar sin reenviar la creación. La revisión de Moodle y del inventario sigue siendo necesaria antes de preparar otro plan.

### Added

- Prueba local de respuesta perdida después de que Moodle haya creado una categoría, con recuperación de un plan de varias SA y comparación de notas sintéticas.

## [0.5.22] - 2026-12-10

### Added

- En el laboratorio, tras crear categorías, se comparan los totales de curso legibles en la página actual y se informa de los cambios observados o de la falta de datos comparables. Se puede volver a comparar después del recálculo sin repetir la creación. La comparación no cubre todo el curso ni habilita creación en Aules.

## [0.5.21] - 2026-12-09

### Fixed

- Una fundamental suspensa ya no oculta la ausencia de nota comparable de otra fundamental finalizada. El resultado del módulo no se presenta como final ni se aplica el límite por ese RA mientras falte esa nota, también con peso cero.

## [0.5.20] - 2026-12-08

### Changed

- La vista RA desplegada identifica las relaciones fundamentales de cada RA, también cuando el instrumento se comparte. No modifica los cálculos.

### Added

- Pruebas locales experimentales de integridad de fórmulas, excepciones y metadatos, sin habilitar escrituras oficiales ni diagnóstico automático en la extensión.

## [0.5.19] - 2026-12-07

### Added

- Las relaciones instrumento–RA admiten una marca fundamental y peso cero; el editor, la importación Excel y la vista RA conservan y muestran ambas decisiones. Una fundamental evaluada y suspensa muestra «Suspenso por fundamental» sin sustituir la media; si falta su nota se indica, y si está pendiente no se bloquea por suspenso.
- Migración explícita de GF-CONFIG a revisión 2 y modelo curricular 4 para proteger los nuevos datos frente a versiones anteriores. Se siguen leyendo configuraciones anteriores sin alterar Moodle hasta guardar o actualizar.

### Fixed

- El importador reconoce instrumentos combinados en varias columnas y conserva relaciones con RA de peso cero; rechaza marcas fundamentales no reconocidas.


### Added

- Investigación local de fórmulas nativas y plantillas con instrumentos fundamentales y compartidos entre RA, con pruebas sintéticas de notas ausentes y cero. No modifica la extensión.
- Experimento local reproducible que compara los pesos del Excel y un instrumento compartido con los cálculos de Moodle y GradeFlow, incluyendo casos pendientes. No modifica la extensión.
- Pruebas locales con 20 alumnos sintéticos y Excel, comparación de notas y metadatos y escenarios de concurrencia, permisos y recuperación con docentes sin administración.
- Pruebas locales de importación y creación de categorías con docentes sintéticos de un solo curso, sin privilegios de administración. La preparación del laboratorio ofrece la agregación ponderada a nivel de sitio; el docente debe solicitarla si no está disponible.

## [0.5.18] - 2026-12-06

### Changed

- La creación experimental local configura cada categoría nueva con media ponderada, escala numérica 0–10 y aprobado 5, sin inferir pesos. Si Moodle no ofrece los ajustes, se detiene antes de escribir; verifica cada categoría creada y vuelve a comprobarlas al terminar.
- La confirmación advierte de posibles recálculos de Moodle y el resultado muestra cambios observados en categorías existentes. El profesorado debe revisar máximos, pesos y notas oficiales.

### Added

- Pruebas locales con la agregación disponible y oculta, y de interrupción de la lectura posterior. La habilitación temporal para pruebas restaura la configuración del sitio cuando no ha cambiado concurrentemente.

## [0.5.17] - 2026-12-06

### Added

- Recomendación de media ponderada, rango 0–10 y aprobado 5 para el curso y agrupaciones de instrumentos reconocidas. Un punto amarillo señala ajustes diferentes o no verificables. La lectura no verifica pesos ni modifica Moodle.

## [0.5.16] - 2026-12-06

### Changed

- La creación local exige reconocer explícitamente que una categoría vacía puede cambiar la nota oficial; modificar la selección obliga a revisar de nuevo. La comprobación previa detecta cambios en metadatos de agregación visibles en el inventario, sin inferir pesos.

### Added

- Pruebas locales de recuperación tras interrupción y de impacto de categorías vacías en agregaciones Natural y media con elementos sin calificar.

## [0.5.15] - 2026-12-06

### Fixed

- La creación experimental rechaza formularios con identificadores de curso, categoría o padre duplicados.

### Added

- Pruebas locales de permisos insuficientes, cambio concurrente, interrupción parcial y efecto sobre una nota existente.

## [0.5.14] - 2026-12-05

### Added

- Creación experimental de categorías exclusivamente en el laboratorio local tras revisar y confirmar el plan. Valida inventario y formularios, comprueba cada categoría tras crearla y se detiene ante resultados inciertos. No se habilita en Aules.

## [0.5.13] - 2026-12-05

### Changed

- La creación por lote de controles requiere reconocer la revisión de la agregación y avisa de posibles cambios en pesos y notas oficiales; no declara verificada la exclusión ni modifica la agregación.

## [0.5.12] - 2026-12-05

### Added

- Primera validación previa del plan temporal de categorías: rechaza propuestas que dejan de ser inequívocas o pierden su padre. No ejecuta escrituras; debe comprobarse de nuevo con inventario fresco antes de una futura aplicación.

## [0.5.11] - 2026-12-05

### Changed

- Comprueba en Moodle las opciones reales de la escala No hecho / Hecho antes de habilitar la creación de controles; indica cómo crearla manualmente en el curso si falta. Bloquea escalas ambiguas, incompatibles o no verificables.

## [0.5.10] - 2026-12-05

### Fixed

- Identificación de totales nativos de Moodle 5.2 con «total» al final del título, manteniendo las comprobaciones de tipo, estructura e identidad; mensaje actualizado tras guardar un modelo importado. Validado en laboratorio, pendiente de contraste en Aules.

### Added

- Laboratorio local Moodle 5.2 con Docker Compose, cursos sintéticos vacío y parcial, 20 alumnos ficticios por curso, notas de muestra en el curso parcial, administrador matriculado como docente y variante aislada de la extensión. No implementa creación curricular desde GradeFlow.

## [0.5.9] - 2026-12-05

### Added

- Plan temporal de adaptación basado en el inventario y el borrador RA. Propone únicamente instrumentos sin coincidencia ni vínculo previo; selección explícita tras verificar ausencia, elección de padre existente o propuesta de una SA nueva cuando corresponde. Dependencias ordenadas y deduplicadas. No se aplica ni persiste el plan.

### Changed

- Subpestañas Moodle fijas al desplazar, etiquetas simplificadas y planificación avanzada plegada.
- 0.5.8: interfaz y 29 categorías comprobadas visualmente; persistencia y cursos parciales pendientes. Validación 0.5.9 pendiente.

## [0.5.8] - 2026-12-04

### Changed

- Moodle dividido en Vinculaciones, Estructura y Adaptación; inventario automático al entrar, árbol plegable y detalles técnicos opcionales.
- Prioriza vínculos pendientes y permite elegir una coincidencia visible única sin guardar automáticamente. Comparación de categorías existentes por código, sin inferir totales ni crear categorías.
- 0.5.7: inventario real de 29 categorías y jerarquía comprobados por el usuario; totales nativos pendientes de identificación. Validación 0.5.8 pendiente.

## [0.5.7] - 2026-12-04

### Added

- Inventario de categorías de solo lectura desde la configuración nativa del libro de Moodle, accesible en la pestaña Moodle. Representación jerárquica e identificadores técnicos opcionales. No presupone totales, pesos ni agregaciones no verificadas.
- 0.5.6: 65/65 pruebas superadas y diseño del engranaje y mensajes comprobado por el usuario. Restauración del vínculo pendiente de confirmación. Validación real del inventario 0.5.7 pendiente.

## [0.5.6] - 2026-12-04

### Changed

- Acceso permanente a configuración en la barra activa de GradeFlow, mediante engranaje con punto rojo discreto cuando un vínculo afecta a instrumentos finalizados visibles o falla la comprobación. Sin contadores ni mensajes técnicos persistentes.
- Vista RA: acción común Revisar configuración en las celdas afectadas, con acceso directo a Moodle. Se conservan avisos de notas no comparables y los cálculos existentes.
- 0.5.5: mensajes de vínculos comprobados manualmente por el usuario; se simplifican por carga cognitiva. Validación 0.5.6 pendiente.

## [0.5.5] - 2026-12-04

### Changed

- Diagnóstico compartido de vínculos ausentes o categorías no disponibles en General, Moodle, Vista RA y estado de configuración. Indica instrumentos y RA afectados; distingue falta de vínculo de nota no comparable y muestra No calculable cuando no hay resultado.
- Corrige versión interna del almacén a 0.5.5 sin modificar la revisión 1 ni los cálculos.
- Validación manual 0.5.4 comunicada: desvinculación y disposición fija correctas; mensajes ambiguos. Pruebas 0.5.5 pendientes.

## [0.5.4] - 2026-12-04

### Fixed

- Conserva explícitamente los vínculos vacíos al sugerir, limpiar y guardar el modelo; distingue ausencia de decisión de desvinculación voluntaria. El borrador modifica solo la selección editada.
- Configuración de tamaño estable con cabecera, pestañas y acciones fuera del área desplazable. Simplifica etiquetas de vínculos y desactiva guardar si no hay cambios.
- 0.5.3: 62/62 pruebas superadas según el usuario; la prueba manual detectó una incidencia de desvinculación y desplazamiento. Validación 0.5.4 pendiente.

## [0.5.3] - 2026-12-04

### Changed

- Revisión de categorías visibles integrada en la pestaña Moodle a partir del borrador curricular, con acceso nativo al libro y aviso cuando no faltan vínculos visibles. General conduce a esta pestaña sin descartar el borrador.
- Planificador anterior disponible como opción avanzada. No se crean ni modifican categorías, ponderaciones o fórmulas. Inventario completo y validación en Aules pendientes.

## [0.5.2] - 2026-12-04

### Changed

- Primera interfaz unificada de configuración con pestañas General, Modelo RA, Moodle, Evaluación, Apariencia y Mantenimiento. El modelo se agrupa por RA, SA o instrumento, con tabla completa y edición de texto avanzada opcionales.
- Modelo curricular y vínculos comparten borrador y guardado coordinado en GF-CONFIG; advertencia de cambios sin guardar y comprobación del modelo remoto antes de sustituirlo. Se mantienen los asistentes especializados accesibles desde sus pestañas y el guardado independiente de apariencia.
- Se conserva el formato de configuración y los cálculos. No se crean categorías curriculares ni se cambian fórmulas.


## [0.5.1] - 2026-12-04

### Added

- Comparación explícita de Excel con Modelo RA guardado en GF-CONFIG, incluyendo cambios de SA, RA e instrumentos/pesos, desde importación e inicialización. Lectura nueva de Moodle al abrir o comprobar; el modelo guardado se muestra incluso sin Excel.
- Secciones desplegables y etiquetas que distinguen origen curricular, modelo guardado y categorías visibles de Moodle. Los selectores de inicialización son de consulta; la edición de vínculos sigue en Modelo RA.

### Changed

- Prioridad a los vínculos guardados frente a coincidencias por código en la importación. No se sobrescribe automáticamente el modelo.
- Validación 0.5.0: 61/61 pruebas superadas y planificación comprobada en curso completo. Inventario completo y escenarios reales parciales pendientes.

## [0.5.0] - 2026-12-04

### Added

- Inicio de la serie de desarrollo 0.5.x sin sufijos beta. Planificador de inicialización de solo lectura con tres modos: respetar, completar o proponer estructura nueva; resumen de coincidencias, instrumentos compartidos y pesos absolutos por SA.
- ADR-002: reutilizar antes de crear, no modificar ni destruir estructuras existentes automáticamente.

### Changed

- La revisión de GF-CONFIG sigue siendo 1. No requiere migración.
- Beta.12: 57/57 pruebas superadas según el usuario. La validación manual de inserción masiva y actualización RA sigue pendiente.

## [0.4.0-beta.12] - 2026-12-04

### Changed

- Instrucciones de finalización con la inserción masiva nativa de Aules: 2 para Hecho y 1 para No hecho en la escala comprobada, recomendación de calificaciones vacías para conservar excepciones y advertencia sobre alcance y cambios sin guardar.
- La guía de Vista Simple no vuelve a consultar formularios de edición: solicita comprobar el ítem y la escala en Moodle. No confunde un guardado nativo correcto con un fallo de verificación de GradeFlow.
- Beta.11: 57/57 pruebas superadas y usuario confirma navegación, persistencia de instrucciones al activar edición, guardado individual nativo y acceso a excepciones. La inserción masiva se ha localizado; su resultado y la actualización posterior de RA aún requieren comprobación.

## [0.4.0-beta.11] - 2026-12-04

### Changed

- Finalizar evaluación y Definir excepciones ofrecen instrucciones y acceso a la Vista Simple de Moodle; el profesor activa la edición y guarda con los controles nativos.
- Se documenta ADR-001: priorizar mecanismos nativos y evitar dependencias de formularios internos para editar estados. Las betas anteriores demostraron fragilidad frente al modo de edición y la estructura real del formulario de Aules.

### Removed

- Editor experimental de estados, envío directo del formulario y preparación automática de cambios masivos en la Vista Simple. Se conserva la lectura de estados y la configuración propia en Moodle.

## [0.4.0-beta.10] - 2026-12-03

### Fixed

- Las acciones contextuales de finalizar evaluación y definir excepciones abren el editor integrado, sin saltar directamente a la Vista Simple.
- La alternativa nativa conserva temporalmente el contexto explícito del control en la misma pestaña si Moodle elimina el fragmento al activar la edición. No almacena datos de alumnos; se limita al mismo curso e ítem y caduca a los diez minutos de la última apertura.

- Beta.9: 58/58 pruebas superadas según el usuario. La compatibilidad del formulario real de guardado sigue pendiente.

## [0.4.0-beta.9] - 2026-12-03

### Added

- Editor experimental de estados desde el asistente GradeFlow, con cambios conjuntos, excepciones individuales, confirmación y lectura posterior de Moodle. Limitado a alumnos visibles en ambas páginas y controles GF verificados. Si el formulario no cumple las comprobaciones, se conserva la Vista Simple nativa.

### Changed

- Tras un guardado confirmado se ofrece recargar el calificador para actualizar ambas vistas; no se simulan cambios en las notas.

- Validación de beta.8 comunicada por el usuario: 56/56 pruebas superadas y ambas vistas funcionales en Aules. El guardado directo de beta.9 todavía requiere validación del formulario real.

## [0.4.0-beta.8] - 2026-12-03

### Changed

- Moodle es la única fuente de configuración persistente. En un curso nuevo, guardar un modelo RA válido crea GF-CONFIG tras confirmación si existe la categoría GradeFlow. Las preferencias requieren un modelo guardado.
- Diagnóstico simplificado: no compara copias locales ni exige actualizar metadatos cuando la revisión de formato sigue siendo compatible.

### Removed

- Lectura y escritura de configuración local de la extensión, permiso storage y migración desde almacenamiento local. Se conserva únicamente estado temporal de sesión para preparar el informe y memoria de página.

### Added

- Prueba de regresión para detectar dependencias de almacenamiento persistente del navegador.

### Fixed

- La ausencia de configuración ya no permite un guardado aparentemente correcto solo en el navegador.

- Validación previa comunicada por el usuario: beta.7, actualización de formato correcta, 15/15 vínculos, funcionamiento en otro PC y almacenamiento de extensión vacío. La beta.8 requiere nuevas pruebas.

## [0.4.0-beta.7] - 2026-12-03

### Added

- Indicador de estado de Moodle y diagnóstico de GF-CONFIG: versión instalada, revisión de formato, último guardado, vínculos reconocidos y comparación con la configuración local anterior.
- Actualización explícita y verificada de metadatos, sin sustituir el contenido de Moodle por la copia local. Las configuraciones nuevas y los guardados posteriores incluyen metadatos de versión.

### Security

- Rechaza revisiones futuras y no sobrescribe automáticamente configuraciones discrepantes. La revisión de formato no equivale a una versión nueva de la extensión.

### Validation

- En la beta.6 el usuario ejecutó 51 pruebas unitarias, todas superadas. La beta.7 añade pruebas de diagnóstico pendientes de ejecución e integración real.

## [0.4.0-beta.6] - 2026-12-03

### Added

- Copias JSON de la configuración de Moodle desde Vista → Copias JSON, con revisión previa e importación explícita de currículo, vínculos, reglas y apariencia.
- Reutilización entre cursos: descarta identificadores del curso de origen y propone coincidencias únicas de código en el destino. En el mismo curso verifica ID y código; los vínculos dudosos quedan pendientes.

### Security

- Las copias no contienen notas, estados individuales, alumnado ni credenciales. La importación solo escribe GF-CONFIG y verifica el contenido recuperado; conserva el control de cambios concurrentes.

## [0.4.0-beta.5] - 2026-12-03

### Added

- Regla opcional de nota máxima 4 por RA completamente evaluado y suspenso, configurable desde Vista → Reglas de evaluación y persistida en GF-CONFIG. Configuraciones anteriores conservan el comportamiento previo hasta activar la regla.

### Changed

- **Criterio de evaluación provisional (decisión explícita):** un RA suspenso que todavía no está completamente evaluado no activa el límite de 4. Si la media ponderada de instrumentos finalizados es 7,80, la nota orientativa es 8, incluso si hay un RA pendiente con nota inferior a 5. Al finalizar ese RA, si su media sin redondear sigue por debajo de 5 y la regla está activada, la nota queda limitada a 4. Se mantiene este comportamiento deliberadamente; no es una nota oficial de Moodle.

## [0.4.0-beta.4] - 2026-12-03

### Changed

- GF-CONFIG válido como fuente principal del curso; lectura y guardado de currículo, vínculos, escala y apariencia mediante Moodle. Conserva copia local anterior; solo usa almacenamiento local si se confirma ausencia de GF-CONFIG. Detecta cambios concurrentes antes de guardar y verifica lectura posterior. No elimina GF-CONFIG desde el editor.

## [0.4.0-beta.3] - 2026-12-03

### Added

- Comprueba visibilidad de GradeFlow y permite ocultarla al alumnado con confirmación mediante acción nativa. Preselecciona ocultación al crear si el formulario lo permite. Lee controles GF ocultos que Moodle entrega al docente. No modifica otras categorías ni ponderaciones. La configuración local sigue activa.

## [0.4.0-beta.2] - 2026-12-03

### Added

- Primera fase de configuración en Moodle: copia verificable en ítem manual GF-CONFIG de tipo Texto, campo Info ítem. No sobrescribe ni elimina datos locales; comprueba lectura exacta tras crear. Aules no ofrece Ninguno para ítems manuales en el formulario observado.

## [0.4.0-beta.1] - 2026-12-03

### Added

- Vista RA con barra conjunta de progreso (evaluado y calificado pendiente), notas coloreadas por aprobado y suspenso, RA visibles aunque no estén finalizados y nota orientativa ponderada exclusivamente sobre instrumentos finalizados. La etiqueta Final calculada requiere 100% evaluado y notas comparables completas.

## [0.3.0-beta.3.25] - 2026-12-03

### Changed

- Las estimaciones RA y la nota provisional utilizan solo instrumentos con evaluación finalizada. Una nota ausente o incompatible en un instrumento finalizado impide calcular el resultado afectado. Se conserva el redondeo anterior.

## [0.3.0-beta.3.24] - 2026-12-03

### Fixed

- Mantiene visible el botón nativo de tres puntos de las categorías; tanto el título como el botón abren el mismo menú. Reserva espacio para evitar solapamientos.

## [0.3.0-beta.3.23] - 2026-12-03

### Added

- Acciones Finalizar evaluación y Definir excepciones en el menú nativo de cada categoría vinculada. Indicador discreto del estado de evaluación de los alumnos de la página, sin columnas nuevas. Las excepciones abren la Vista Simple sin acciones conjuntas. Se mantiene el guardado nativo.

## [0.3.0-beta.3.22] - 2026-12-03

### Added

- Finalizar evaluación de una categoría desde GradeFlow mediante Vista Simple nativa. Preparación conjunta de estados visibles, opción de conservar estados previos y excepciones individuales antes de guardar. Verifica ítem, padre y escala; no asigna notas reales.

## [0.3.0-beta.3.21] - 2026-12-03

### Added

- Lectura individual de controles GF visibles y columna Peso evaluado en Vista RA. Estados Hecho, No hecho y desconocido; detalle por instrumento y RA. No modifica notas ni estados. Mantiene el cálculo provisional existente.

## [0.3.0-beta.3.20] - 2026-12-03

### Fixed

- Instrucciones del asistente adaptadas a su estado; oculta creación cuando no quedan ítems y actualiza el resumen tras verificar escalas. Indica explícitamente cuándo se puede cerrar y que la gestión de estados aún no está disponible.

## [0.3.0-beta.3.19] - 2026-12-03

### Fixed

- Corrige nombre de categoría: .rowtitle contiene texto directo. Separa creación de controles y revisión opcional de escalas. Mantiene comprobación de identidad y padre para evitar duplicados.

## [0.3.0-beta.3.18] - 2026-12-03

### Fixed

- Inventario basado en la tabla nativa grade_edit_tree_table, atributos data-category, data-parent-category y data-itemid. Deriva la URL de edición sin depender de enlaces generados por JavaScript.

## [0.3.0-beta.3.17] - 2026-12-03

### Fixed

- Inventario desde la configuración nativa del libro y enlaces de edición reales, independiente del estado del calificador. Verifica escala seleccionada y categoría padre en el formulario de edición.

## [0.3.0-beta.3.16] - 2026-12-03

### Fixed

- La revisión de escala de un ítem preexistente ya no bloquea la creación de otros. Identificación ampliada mediante controles nativos y enlaces de edición; diagnóstico específico. Los ítems recién creados sin verificación siguen deteniendo el lote.

## [0.3.0-beta.3.15] - 2026-12-03

### Added

- Creación secuencial de ítems GF pendientes y verificación de escala en formularios de edición. Detención ante ambigüedad o respuesta no confirmada.

## [0.3.0-beta.3.14] - 2026-12-03

### Added

- Creación directa de la categoría GradeFlow desde el asistente, tras pulsar Crear categoría. Verifica ausencia en el formulario nativo, conserva sus valores y comprueba el resultado. No reintenta automáticamente.

## [0.3.0-beta.3.13] - 2026-12-03

### Added

- Preparación asistida de formularios nativos de categoría e ítem manual. Escala existente No hecho / Hecho, detectada por nombre. Guardado manual explícito; sin cambios de ponderación.

## [0.3.0-beta.3.12] - 2026-12-03

### Added

- Asistente de diagnóstico de control de evaluación: inventario de categoría GradeFlow e ítems GF por instrumento, identificación de ausencias y ambigüedades.
- No se realizan escrituras; escala y exclusión de agregación deben verificarse antes de habilitar creación o edición.

## [0.3.0-beta.3.11] - 2026-12-03

### Fixed

- Elimina asteriscos repetidos, separa botón de plegado del nombre RA y renombra progreso a Peso calificado.
- Nota provisional entera: truncamiento de 4 a menos de 5, redondeo en el resto. Media sin redondear disponible en tooltip. No modifica Moodle.

## [0.3.0-beta.3.10] - 2026-12-03

### Fixed

- Escala 0–10 por defecto sin confirmación previa; opción de desactivarla por curso.
- Conserva la preferencia al editar el modelo y los vínculos. No invalida metadatos explícitos ni admite valores fuera de rango.

## [0.3.0-beta.3.9] - 2026-12-03

### Added

- Vista RA integrada, totales compactos y detalles desplegables por RA.
- Confirmación local explícita y revocable de escala 0–10 cuando faltan metadatos.
- Progreso de peso comparable y estimación provisional ponderada, no oficial.

## [0.3.0-beta.3.8] - 2026-12-02

### Added

- Preselección de coincidencias únicas de código de categoría en importación y editor de vínculos; etiqueta Mismo código en Moodle.
- Revisión de vínculos dentro de la importación, guardado explícito y contador de selecciones frente a vínculos guardados.
- Portabilidad JSON anotada como pendiente.

## [0.3.0-beta.3.7] - 2026-12-02

### Added

- Preparación del informe antes de activar GradeFlow: mostrar calificaciones y totales mediante acciones nativas verificadas y autorizadas.
- Navegación acotada, detección de categorías recién visibles y bloqueo ante estructura desconocida o edición activa. Identificación de totales mediante clase categoryitem.

## [0.3.0-beta.3.6] - 2026-12-02

### Changed

- Vínculos exclusivamente con totales de categorías; se excluyen actividades individuales.
- Conserva relaciones y pesos importados; exige confirmar de nuevo los vínculos anteriores. Sin cambios en Moodle.

## [0.3.0-beta.3.5] - 2026-12-02

### Fixed

- Revisión explicativa de Excel con acciones recomendadas. No exige categorías RA dentro de SA ni crear categorías sin peso. Normaliza puntuación y pesos de títulos. No modifica Moodle.

## [0.3.0-beta.3.4] - 2026-12-02

### Added

- Importación local XLSX de estructura curricular, revisión individual de discrepancias y confirmación de sustitución del borrador.
- Sin escritura de categorías, relaciones, fórmulas o notas en Moodle.

## [0.3.0-beta.3.3] - 2026-12-02

### Added

- Vista de consulta por RA a partir de vínculos explícitos, respetando filtros y filas de la página actual.
- Estimaciones marcadas como locales únicamente para RA completos con escala 0–10 explícita. Sin notas oficiales nuevas ni escritura en Moodle.

## [0.3.0-beta.3.2] - 2026-12-02

### Added

- Editor gráfico de relaciones SA/RA, instrumentos y pesos, con alta y eliminación de filas.
- Validación en directo y modo texto alternativo compatible con el modelo anterior. No modifica calificaciones.

## [0.3.0-beta.3.1] - 2026-12-02

### Added

- Vínculos explícitos entre instrumentos y elementos de calificación Moodle con identificador estable reconocido.
- Sugerencias por código, sin asignación automática; detección de vínculos duplicados o no disponibles. Sin cálculos ni escritura de notas.

## [0.3.0-beta.3.0] - 2026-12-02

### Added

- Configuración explícita del modelo curricular local por curso con validación de pesos absolutos y códigos.
- No se calculan notas, no se vinculan todavía elementos nativos y no se modifica el informe visual existente.

## [0.3.0-beta.2.6] - 2026-12-02

### Fixed

- Encapsula los títulos de categoría que Moodle presenta como nodos de texto directos para aplicar elipsis real.
- Añade contención de cabeceras cerradas sin recortar menús abiertos; restaura los nodos originales al desactivar.

## [0.3.0-beta.2.5] - 2026-12-02

### Fixed

- Mejora la identificación del disparador nativo cuando coinciden un contenedor y su control interactivo.
- Reserva espacio para menús no integrados en cabeceras desplegadas y limita el desbordamiento de disparadores integrados.

## [0.3.0-beta.2.4] - 2026-12-02

### Fixed

- Totales plegados centrados y con fuente un 12% mayor; objetivo de anchura de 3.5 rem.
- Limita títulos de categorías desplegadas según el espacio disponible, sin ocultar disparadores nativos no reconocidos.

## [0.3.0-beta.2.3] - 2026-12-02

### Fixed

- Las categorías plegadas muestran su código corto y limitan la anchura de las celdas que conservan el total a 4.5 rem.
- Ajusta la posición del botón de plegado sin añadir una fila.

## [0.3.0-beta.2.2] - 2026-12-02

### Added

- Plegado independiente de categorías principales SA/RA con total nativo inequívoco y visible. Conserva el total y los nombres del alumnado.
- Selección temporal y reversible; no disponible en edición. No se pliegan categorías ambiguas ni sin total.

## [0.3.0-beta.2.1] - 2026-12-02

### Changed

- Unifica la asignación de colores, límites y totales principales mediante el mapa de contención de categorías.
- Conserva la apariencia nativa de columnas sin propietario inequívoco.
- Extiende el color a huecos intermedios sin inferir relaciones curriculares.

## [0.3.0-beta.2] - 2026-12-02

### Added

- Herencia cromática por contención de categorías SA/RA reconocidas, independientemente de los códigos de actividades descendientes.
- Soporte visual inicial para categorías de evaluación continua y recuperación con varios niveles.
- Fixture sintética y pruebas de jerarquías ambiguas. No se infieren dependencias curriculares ni se modifica el cálculo de notas.

## [0.3.0-beta.1] - 2026-12-02

### Added

- Interfaz compacta del calificador de Aules, reversible y basada en el DOM nativo.
- Jerarquía visual SA/RA, colores por instrumento, totales destacados y subtotales de una actividad opcionalmente ocultos.
- Resaltado de una fila, nombres formateados visualmente, correo ocultable y copia explícita al portapapeles.
- Navegación y enfoque de categorías, densidad y espacio ampliado; integración del selector de grupos cuando se reconoce.
- Acciones nativas de Moodle desde las notas y cabeceras reconocidas.
- Preferencias visuales locales; sin backend, telemetría ni almacenamiento persistente de calificaciones.
- Permisos de inyección limitados al informe del calificador; precauciones adicionales en edición nativa.
- Paquete de distribución generado únicamente con los archivos de extensión.

- Limitaciones de esta versión: Beta de presentación, no editor nuevo. No incluye interfaz de alumnado, editor de fórmulas, importación de Excel ni plegado independiente de varias categorías. La ocultación estructural de subtotales puede ocultar un valor diferente de su actividad; recuperar mediante Vista o Volver a Moodle. Compatibilidad con otras versiones, grupos y temas pendiente de pruebas amplias. No usar como sustituto del informe oficial ni sin autorización institucional.

## [0.1] - 2026-12-01

### Added

- Primer prototipo visual reversible de GradeFlow para el calificador.

[Unreleased]: https://github.com/arturocandela/gradeflow/compare/main...main
[0.5.2]: https://github.com/arturocandela/gradeflow/compare/2b7b7fb36e445459c24c536fdd6bca8208b884c0...main
[0.5.1]: https://github.com/arturocandela/gradeflow/compare/2c468d2bafd7e86f4265890076e042dc15ec44e4...2b7b7fb36e445459c24c536fdd6bca8208b884c0
[0.5.0]: https://github.com/arturocandela/gradeflow/compare/bab8c2e60c3c50191c9a1500935016de0b39810c...2c468d2bafd7e86f4265890076e042dc15ec44e4
[0.4.0-beta.12]: https://github.com/arturocandela/gradeflow/compare/453785fb88235a870580671db4035d1fc14271b6...bab8c2e60c3c50191c9a1500935016de0b39810c
[0.4.0-beta.11]: https://github.com/arturocandela/gradeflow/compare/363d9afe4267bd6b4d6ec0598726141add59c393...453785fb88235a870580671db4035d1fc14271b6
[0.4.0-beta.10]: https://github.com/arturocandela/gradeflow/compare/87946ef093165af0905749bee036cacfac2b070a...363d9afe4267bd6b4d6ec0598726141add59c393
[0.4.0-beta.9]: https://github.com/arturocandela/gradeflow/compare/27ff3337a0224f029374a37c2315850621c782a3...87946ef093165af0905749bee036cacfac2b070a
[0.4.0-beta.8]: https://github.com/arturocandela/gradeflow/compare/4b034bedd47ad923a6923e92fe7e16bca6c861bd...27ff3337a0224f029374a37c2315850621c782a3
[0.4.0-beta.7]: https://github.com/arturocandela/gradeflow/compare/b4c21826315f6a0d6e0b52a7b127d541970fd083...4b034bedd47ad923a6923e92fe7e16bca6c861bd
[0.4.0-beta.6]: https://github.com/arturocandela/gradeflow/compare/da582526f8369b484f5ca838c114ef9e361d50f3...b4c21826315f6a0d6e0b52a7b127d541970fd083
[0.4.0-beta.5]: https://github.com/arturocandela/gradeflow/compare/154142ee4b9b00023fff69100c2a8b1c8873ef61...da582526f8369b484f5ca838c114ef9e361d50f3
[0.4.0-beta.4]: https://github.com/arturocandela/gradeflow/compare/f38e8b29ac6043e0a6b311a26cd1459bd55cb2b7...154142ee4b9b00023fff69100c2a8b1c8873ef61
[0.4.0-beta.3]: https://github.com/arturocandela/gradeflow/compare/5f7cd8b7d2b2a6e23725c826ff1a6f4648035cac...f38e8b29ac6043e0a6b311a26cd1459bd55cb2b7
[0.4.0-beta.2]: https://github.com/arturocandela/gradeflow/compare/c5b758582220cfe5879db72fbd739bd937a3acdb...5f7cd8b7d2b2a6e23725c826ff1a6f4648035cac
[0.4.0-beta.1]: https://github.com/arturocandela/gradeflow/compare/da3c5f4b18b6703610b2d6e2683067178006e758...c5b758582220cfe5879db72fbd739bd937a3acdb
[0.3.0-beta.3.25]: https://github.com/arturocandela/gradeflow/compare/af5930f1dea602171b799a6e32cb035c26eac2ab...da3c5f4b18b6703610b2d6e2683067178006e758
[0.3.0-beta.3.24]: https://github.com/arturocandela/gradeflow/compare/db3477207c8f5a09232278c2e1279387c36baf18...af5930f1dea602171b799a6e32cb035c26eac2ab
[0.3.0-beta.3.23]: https://github.com/arturocandela/gradeflow/compare/67b4f911b9828f191f9226216856a65f8b96914e...db3477207c8f5a09232278c2e1279387c36baf18
[0.3.0-beta.3.22]: https://github.com/arturocandela/gradeflow/compare/3e8abeb518b520943afc07e215361cce72f805cc...67b4f911b9828f191f9226216856a65f8b96914e
[0.3.0-beta.3.21]: https://github.com/arturocandela/gradeflow/compare/adeee9a802f199a63b869ca9c127e4d1ccfce0cd...3e8abeb518b520943afc07e215361cce72f805cc
[0.3.0-beta.3.20]: https://github.com/arturocandela/gradeflow/compare/75838a88016353daeae9bac57f27ca43cd4059c4...adeee9a802f199a63b869ca9c127e4d1ccfce0cd
[0.3.0-beta.3.19]: https://github.com/arturocandela/gradeflow/compare/6ddc371bee98e2d3bd24958e0a07887b9cb412a1...75838a88016353daeae9bac57f27ca43cd4059c4
[0.3.0-beta.3.18]: https://github.com/arturocandela/gradeflow/compare/8f55b220ea938dcba9d888cb20bf7d8159bd386a...6ddc371bee98e2d3bd24958e0a07887b9cb412a1
[0.3.0-beta.3.17]: https://github.com/arturocandela/gradeflow/compare/dee89e189067d61848939d87c8a2a7454537f0fd...8f55b220ea938dcba9d888cb20bf7d8159bd386a
[0.3.0-beta.3.16]: https://github.com/arturocandela/gradeflow/compare/de52b70771a71de2ae8828da000b681591f8ef06...dee89e189067d61848939d87c8a2a7454537f0fd
[0.3.0-beta.3.15]: https://github.com/arturocandela/gradeflow/compare/cb32f0eaac95d2ce25cc36eaf49081fa419c36fe...de52b70771a71de2ae8828da000b681591f8ef06
[0.3.0-beta.3.14]: https://github.com/arturocandela/gradeflow/compare/f89dfcefc1dfc8faa947076bf10287fb20e7b262...cb32f0eaac95d2ce25cc36eaf49081fa419c36fe
[0.3.0-beta.3.13]: https://github.com/arturocandela/gradeflow/compare/5a1a84f70aeab221d7e67294a787c1694e6fdc62...f89dfcefc1dfc8faa947076bf10287fb20e7b262
[0.3.0-beta.3.12]: https://github.com/arturocandela/gradeflow/compare/0d68f216ae4f593e79d57f35b73976bcdb670d67...5a1a84f70aeab221d7e67294a787c1694e6fdc62
[0.3.0-beta.3.11]: https://github.com/arturocandela/gradeflow/compare/f7570f71272a366f31ebff9484fa9361e98710a7...0d68f216ae4f593e79d57f35b73976bcdb670d67
[0.3.0-beta.3.10]: https://github.com/arturocandela/gradeflow/compare/e842b1b8821a2f3f9f66760321fc8865177731ae...f7570f71272a366f31ebff9484fa9361e98710a7
[0.3.0-beta.3.9]: https://github.com/arturocandela/gradeflow/compare/f652a422db1003af5483acfd297ceac7a87698c5...e842b1b8821a2f3f9f66760321fc8865177731ae
[0.3.0-beta.3.8]: https://github.com/arturocandela/gradeflow/compare/2388cb1d515c0cf7af97dd1c4525e3bd0bd5a18a...f652a422db1003af5483acfd297ceac7a87698c5
[0.3.0-beta.3.7]: https://github.com/arturocandela/gradeflow/compare/9bdd0a6dfa79e38be3f59f7f1e55178219c7b63d...2388cb1d515c0cf7af97dd1c4525e3bd0bd5a18a
[0.3.0-beta.3.6]: https://github.com/arturocandela/gradeflow/compare/49a16541c05d2fcbdb96bb2ddf7aaf9f6523298a...9bdd0a6dfa79e38be3f59f7f1e55178219c7b63d
[0.3.0-beta.3.5]: https://github.com/arturocandela/gradeflow/compare/669d3ed02651b2362d6c0bd0db84dc1f485938d5...49a16541c05d2fcbdb96bb2ddf7aaf9f6523298a
[0.3.0-beta.3.4]: https://github.com/arturocandela/gradeflow/compare/583a7af78d0d9819f97b439bab7486cb67fd9e2c...669d3ed02651b2362d6c0bd0db84dc1f485938d5
[0.3.0-beta.3.3]: https://github.com/arturocandela/gradeflow/compare/60229d3fb7e919fc3648bd9b73a18ce0aeacd550...583a7af78d0d9819f97b439bab7486cb67fd9e2c
[0.3.0-beta.3.2]: https://github.com/arturocandela/gradeflow/compare/cc91c838c81dbda5fa485d53d122635c975ea5bf...60229d3fb7e919fc3648bd9b73a18ce0aeacd550
[0.3.0-beta.3.1]: https://github.com/arturocandela/gradeflow/compare/f0ed909133299b7fe6de7053ff9fcb3106884809...cc91c838c81dbda5fa485d53d122635c975ea5bf
[0.3.0-beta.3.0]: https://github.com/arturocandela/gradeflow/compare/40d1348f5d7a6a3091740dc6285c590986711b6b...f0ed909133299b7fe6de7053ff9fcb3106884809
[0.3.0-beta.2.6]: https://github.com/arturocandela/gradeflow/compare/2b9ef76b55ce4711e1cecaf779d208d005795a5c...40d1348f5d7a6a3091740dc6285c590986711b6b
[0.3.0-beta.2.5]: https://github.com/arturocandela/gradeflow/compare/cd5366ade1ab7a977639dbed026d6a5d2bfc31f0...2b9ef76b55ce4711e1cecaf779d208d005795a5c
[0.3.0-beta.2.4]: https://github.com/arturocandela/gradeflow/compare/b091a2946759c25c1f99ede3f04af162f1e85c8e...cd5366ade1ab7a977639dbed026d6a5d2bfc31f0
[0.3.0-beta.2.3]: https://github.com/arturocandela/gradeflow/compare/ebbb0225bb071e5ebdd6cad858efc56cf7c970aa...b091a2946759c25c1f99ede3f04af162f1e85c8e
[0.3.0-beta.2.2]: https://github.com/arturocandela/gradeflow/compare/407c0b9047baff976091ee711e4d1816019eebaf...ebbb0225bb071e5ebdd6cad858efc56cf7c970aa
[0.3.0-beta.2.1]: https://github.com/arturocandela/gradeflow/compare/4e047b8c2894eecb7332ffbecdf9c60e1dda10af...407c0b9047baff976091ee711e4d1816019eebaf
[0.3.0-beta.2]: https://github.com/arturocandela/gradeflow/compare/a6039751c03e0c7fa8d82f308c6d2531448cd349...4e047b8c2894eecb7332ffbecdf9c60e1dda10af
[0.3.0-beta.1]: https://github.com/arturocandela/gradeflow/compare/0f9b2bdc3c5f7e66bd14aaf117dfd0b7d7b94cd4...a6039751c03e0c7fa8d82f308c6d2531448cd349
[0.1]: https://github.com/arturocandela/gradeflow/commit/0f9b2bdc3c5f7e66bd14aaf117dfd0b7d7b94cd4
