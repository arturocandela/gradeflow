# Pruebas de GradeFlow 0.1

## 0.5.35: diagnóstico de un plan interrumpido

En un curso local sintético, interrumpir un plan con varias categorías verificadas y comprobar que el resultado identifica las categorías ya verificadas y distingue interrupción, cambios de identidad y cambios de metadatos observados. Actualizar la estructura debe advertir de la pérdida de selecciones anteriores, consultar de nuevo y no enviar categorías. Las unitarias cubren diagnóstico y conservación de la lista verificada. La validación en navegador de esta iteración queda pendiente: la fixture automatizada falló al iniciar sesión después del reinicio. No se probó en Aules.

## 0.5.34: texto de ubicación

En Adaptación, comprobar que el texto identifica la categoría del instrumento y su ubicación, tanto con una categoría existente como con una SA propuesta. Debe indicar que todavía no se ha creado y actualizarse al cambiar o vaciar la ubicación. Las unitarias cubren estos casos. La prueba docente local no pudo completarse: el inicio de sesión falló en el perfil automatizado después del reinicio. No se probó en Aules.

## 0.5.33: coherencia de ubicación

En Adaptación, comprobar una SA existente y una propuesta de SA nueva. Al cambiar la ubicación a otra existente, vaciarla o volver a elegirla, la explicación debe corresponder al valor real y cambiar la selección debe desmarcar la categoría del plan. En una fixture docente local, Edge comprobó que vaciar y restaurar la ubicación actualiza el texto y no envía escrituras. Las unitarias cubren ubicaciones existentes, nuevas, vacías y desconocidas. La auditoría completa de accesibilidad y de otras estructuras Moodle sigue pendiente; no se probó en Aules.

## 0.5.32: acceso a categorías pendientes

En un curso local sintético, importar y guardar el modelo y abrir Adaptación desde el resumen. Comprobar instrucciones, acceso a las categorías existentes y retorno sin perder decisiones. Una SA única existente debe aparecer como ubicación sugerida; si no coincide ninguna y solo hay una SA, debe sugerirse crearla. En caso ambiguo no se preselecciona ubicación. Ninguna casilla queda marcada automáticamente; la creación exige revisar, confirmar las selecciones y aceptar el impacto. Edge verificó el recorrido y Chromium creó una categoría en una fixture con notas sintéticas conservadas. Las unitarias cubren ubicaciones sugeridas y ambigüedad. Quedan pendientes auditorías completas de teclado y lector de pantalla; no se probó en Aules.

## 0.5.31: estado y siguiente paso

En un curso local sintético, importar y guardar el modelo como docente de un solo curso. Comprobar que el resumen muestra vínculos guardados disponibles, pendientes y ausencia de coincidencias por código sin declarar categorías definitivamente ausentes. La acción «Revisar categorías pendientes» abre Adaptación, agrupa las propuestas por SA y no selecciona ninguna; revisar ubicación, confirmaciones, resumen y creación local como pasos separados. En un curso donde solo quedan vínculos por revisar debe ofrecer «Revisar vinculaciones». Si falla el inventario debe ofrecer consultar la estructura sin afirmar un estado completo. Cerrar y volver a abrir debe recuperar el estado guardado y conservar la navegación. Tras crear categorías, guardar cambios antes de recargar el calificador y comprobar los nuevos totales. `dev/check-first-save.cjs` incluye el modo de lectura `progress`; no ejecutarlo con datos reales. Chromium y Edge se ensayaron con fixtures sintéticas; las unitarias cubren vínculos sugeridos no guardados, duplicados y coincidencias existentes. No se probó en Aules.

## 0.5.30: primer guardado y categoría interna

Con Moodle local, docente de un solo curso y una fixture nueva `GRADEFLOW_FIXTURE_SUFFIX=<nuevo> GRADEFLOW_REALISTIC=1 ./dev/seed-categories.sh`, regenerar `node dev/build-dev.cjs` y ejecutar `GRADEFLOW_FIXTURE_SUFFIX=<nuevo> GRADEFLOW_FIRST_SAVE_MODE=new NODE_PATH=<node_modules-con-playwright> GRADEFLOW_CHROMIUM=<navegador> node dev/check-first-save.cjs`. Verifica una sola confirmación, una creación de categoría, una de GF-CONFIG y su contenido. `GRADEFLOW_FIRST_SAVE_COURSE=empty` usa la fixture vacía. Los modos `cancel`, `lost`, `lostconfig` y `denied` ensayan cancelación, pérdida de respuesta de categoría o GF-CONFIG y respuesta HTTP 403 simulada. Cada ejecución de escritura requiere una fixture apropiada y sin usar.

Con fixtures sintéticas preparadas por API local, `existing`, `hidden` y `duplicate` comprueban respectivamente reutilización, bloqueo sin escritura y ambigüedad sin escritura. `update` y `updatehidden` requieren GF-CONFIG existente y comprueban actualización normal o bloqueo con categoría oculta. La categoría oculta debe prepararse con `grade_category::set_hidden(1)`, no solo ocultando su total: son estados distintos. En una prueba exploratoria anterior, crear un ítem visible dentro de la categoría oculta la hizo visible; la implementación actual se detiene antes de ese envío. Chromium y Edge validaron estos escenarios en Moodle 5.2 local. No acreditan otros Moodle ni permisos reales de Aules.

## 0.5.29: tabla de SA e instrumentos

Importar el Excel en un curso sintético y comprobar la tabla: encabezados Excel/Moodle/comparación, verde para nombre coincidente, amarillo para código coincidente con nombre distinto o duplicados, y sin color para ausencia visible. La comparación de nombres omite el porcentaje y no acredita pesos ni identidad; los estados se expresan también con texto. En el segundo paso comprobar que cada SA muestra su posible categoría, sus instrumentos y orientación para vínculos vacíos; cargar, abrir Adaptación y revisar el plan sin selecciones automáticas. Edge local comprobó categorías parcialmente coincidentes y ausentes y la navegación; Chromium local completó un plan confirmado en otra fixture con notas sintéticas conservadas. Las unitarias cubren coincidencias de nombre, parciales, duplicadas y ausentes. No se probó en Aules.

## 0.5.28: SA y categorías pendientes durante la importación

En una fixture nueva de docente, importar el Excel y comprobar que el paso 1 explica cómo continuar con categorías sin coincidencia. En el paso 2, cada SA agrupa sus instrumentos y un instrumento compartido aparece en cada SA con un solo selector; cambiar de paso conserva el vínculo. Tras cargar el borrador, «Revisar categorías pendientes» abre Moodle → Adaptación sin seleccionar ni crear categorías. En local, revisar inventario, elegir explícitamente padre y categorías realmente ausentes y confirmar el plan y sus riesgos; en Aules la creación sigue deshabilitada. `dev/check-import.cjs` comprobó la navegación en Edge y una unitaria cubre el instrumento compartido; `dev/check-realistic.cjs` verificó en Chromium que un plan local sigue creando y verificando una categoría con notas sintéticas conservadas. No se probó en Aules.

## 0.5.27: revisión inicial de Excel

Con docente de un solo curso sintético y la extensión local regenerada, abrir Modelo RA e importar primero un XLSX sin la hoja `Formació en Centre`: el motivo aparece en una alerta visible con una opción para elegir otro archivo. Importar después el cuaderno válido sin recargar la página. Comprobar el aviso de primera importación solo si no existe modelo RA guardado; en el paso 1 revisar las SA y posibles coincidencias, desplegar detalles y el resumen del Excel, y comprobar que la ausencia visible no se presenta como ausencia real. El paso 2 muestra vínculos a totales, permite volver al paso anterior y conserva las selecciones. Cargar exige confirmación, cambia solo el borrador y deja el resumen disponible; crear categorías es un paso separado. `dev/check-import.cjs` admite `GRADEFLOW_TEST_INVALID_XLSX` para un archivo sintético sin esa hoja y un docente con fixture nueva. La prueba se ejecutó en Chromium y Edge; `dev/check-realistic.cjs` confirmó en Edge que el plan local sigue funcionando. No se probó en Aules.

## 0.5.26: cambios de peso de ítems existentes

En Moodle local y con datos sintéticos, regenerar `node dev/build-dev.cjs` y preparar una fixture nueva: `GRADEFLOW_FIXTURE_SUFFIX=<nuevo> GRADEFLOW_REALISTIC=1 GRADEFLOW_REALISTIC_DIRECT=1 ./dev/seed-categories.sh`. Ejecutar `GRADEFLOW_FIXTURE_SUFFIX=<nuevo> GRADEFLOW_EXPECT_ITEM_WEIGHT_CHANGE=1 GRADEFLOW_TEST_CONCURRENT_ITEM=1 NODE_PATH=<node_modules-con-playwright> GRADEFLOW_CHROMIUM=<chromium> node dev/check-realistic.cjs`. Este escenario escribe una actividad concurrente por API local tras el envío y fuerza recálculo; no repetir con el mismo sufijo. Compara los pesos nativos antes/después con cada cambio informado y verifica las notas existentes. En las fixtures 150 y 151 pasó con tres pesos de 33,333 a 20; el test no atribuye causalidad exclusiva a la creación ni cubre interrupciones o recálculos posteriores. La creación en Aules sigue deshabilitada.

Añadir `GRADEFLOW_TEST_LOST_ITEM_RESPONSE=1` simula además pérdida de la respuesta después de la escritura y la actividad concurrente. La fixture 152 verificó un único POST, interrupción, tres cambios de peso informados y conservación de notas; Moodle había creado la categoría pese a la respuesta perdida. Comprobar también en unitarias que un fallo de lectura comunica comparación no disponible y no vuelve a enviar. Ninguna de estas comprobaciones cubre recálculos posteriores.

Para probar la comparación posterior, usar fixture nueva con `GRADEFLOW_TEST_DELAYED_ITEM=1` y `GRADEFLOW_EXPECT_ITEM_WEIGHT_CHANGE=1`, sin `GRADEFLOW_TEST_CONCURRENT_ITEM`; se añade una actividad externa y se fuerza recálculo después del resultado inicial y antes de pulsar «Volver a comparar los ítems existentes». Añadir `GRADEFLOW_TEST_LOST_ITEM_RESPONSE=1` para el caso interrumpido. Las fixtures 153 y 154 comprobaron los tres pesos informados, un único POST y notas existentes conservadas. Es una intervención sintética externa, no una prueba del calendario de recálculo automático.

Añadir `GRADEFLOW_TEST_ASYNC_REGRADE=1` al escenario diferido para encolar una tarea adhoc nativa y esperar a que el servicio local la complete antes de comparar; no combinar con `GRADEFLOW_TEST_CONCURRENT_ITEM`. Las fixtures 156 y 157 pasaron en Chromium con creación verificada y respuesta perdida respectivamente; la 158 pasó en Edge 158 con respuesta perdida. El test encola explícitamente la tarea tras añadir una actividad externa, por lo que no demuestra que la creación active por sí misma recálculo asíncrono. La comprobación final independiente de notas fuerza recálculo síncrono después del contraste en el navegador.

Ejecutar `node --test tests/core.test.cjs` (Node 20+). No se necesitan dependencias.
La fixture HTML contiene exclusivamente datos sintéticos. Para probar activación, servir una copia de la fixture en la ruta /grade/report/grader/index.php, conservando las rutas de los recursos o ajustándolas a rutas absolutas locales.

## Validación manual pendiente

En una instalación Moodle de pruebas con usuarios ficticios:
- Cargar extension como extensión descomprimida en Chromium/Edge.
- Verificar que aparece únicamente en el informe del calificador de Aules con tabla #user-grades.
- Activar y desactivar; comprobar que no cambia ningún valor, formulario, enlace ni permiso.
- Desplazarse en ambos ejes: comprobar cabeceras y nombres fijos, especialmente encabezados agrupados y posibles contenedores de scroll de Moodle.
- Comprobar contraste, zoom, navegación por teclado, tema oscuro y pantallas pequeñas.
- Verificar colores únicamente cuando Moodle proporciona gradepass o gradefail.
- Revisar DevTools: ninguna petición iniciada por GradeFlow ni almacenamiento de datos.
- Confirmar que no aparece en informes del alumnado ni pantallas desconocidas.

## Limitaciones

Prototipo CSS sobre DOM nativo, no un editor nuevo. No bloquea los controles originales de edición de Moodle: la extensión no introduce escrituras. No se ha inspeccionado el HTML autenticado de Aules; los selectores y el comportamiento sticky necesitan validación. Solo dominio aules.edu.gva.es; no permisos de almacenamiento ni acceso a otros sitios. No habilitar sobre datos reales sin autorización institucional.

## Aules 0.1.1

El informe real usa una tabla #user-grades.gradereport-grader-table sin thead, con tr.heading y tr.userrow dentro de tbody. La barra se inserta antes de .gradeparent. No se elimina d-none: Moodle controla la visibilidad. La fixture tests/aules-fixture.html reproduce solo la estructura con datos inventados; no contiene HTML de usuarios reales. Para probarla, desde la raíz ejecutar `mkdir -p grade/report/grader; cp tests/aules-fixture.html grade/report/grader/index.php; python3 -m http.server 8000` y abrir http://localhost:8000/grade/report/grader/index.php. El script se carga directamente para esta prueba local, sin ampliar permisos de la extensión. El encabezado de actividades se fija de forma experimental; los niveles de categorías requieren validación visual.

## 0.1.2 — coexistencia con Dark Reader

GradeFlow ya no impone una paleta ni un modo oscuro según el sistema. Usa el botón nativo de Moodle, conserva fondos, texto y posiciones de la tabla y mantiene únicamente el espaciado y los indicadores de aprobado/suspenso. Se retiran temporalmente las reglas sticky propias para evitar solapamientos y preservar las del calificador. Probar activación/desactivación con Dark Reader activo e inactivo y con los temas disponibles. La compatibilidad visual real sigue pendiente de validación.

## 0.1.3

Activar GradeFlow muestra una segunda fila de herramientas, un contador de filas userrow de la página y activa la densidad compacta. El botón permite alternar con una vista cómoda. Desactivar restaura el espaciado nativo. Las reglas de espaciado usan especificidad explícita e important para competir con el tema sin alterar colores ni visibilidad. El contador no representa necesariamente todos los matriculados. Validación visual real pendiente.

## 0.2.0

Validar con la fixture sintética y después en un entorno autorizado: búsqueda con tildes y varios términos, filtros de indicadores nativos, contador de filas, limpiar filtros, alternar densidad, navegar por categorías y volver a Moodle. No confundir un indicador de suspenso en una actividad con suspender el módulo. Los filtros no recalculan totales ni afectan a otras páginas. Comprobar que los encabezados, promedios y controles nativos siguen visibles, y que las filas ocultas originalmente no se muestran. Las categorías se navegan, no se colapsan: el plegado requiere validar colspans y cabeceras multinivel. No se persisten búsquedas. Probar Dark Reader y modo de edición nativo; se recomienda utilizar filtros en modo consulta.

## 0.2.1

Comprobar barra compacta, apertura/cierre de filtros y restauración de la vista. En un curso de prueba con grupos, comprobar que el formulario nativo de selección se integra solo si su estructura es reconocida y que la selección realiza la navegación nativa, con los permisos originales. En cursos sin grupos no debe aparecer un selector inventado. Si la estructura no coincide, el selector original permanece en su sitio. Validación real pendiente; la captura disponible no contiene selector de grupos. No se altera el modo de grupos del curso.

## 0.2.2

Validar ocultación del correo, enfoque de una categoría, restauración de colspans y modo ampliado (Escape para salir). Probar con cabeceras multinivel y datos sintéticos, categorías de distinta anchura, filtros y Dark Reader. El mapa lógico rechaza tablas irregulares, con colgroup o varias secciones; en ese caso se deshabilitan controles de columnas. El modo ampliado es una superposición CSS, no fullscreen del navegador; comprobar que la barra no tapa el contenido, especialmente a distintos tamaños. El plegado independiente de categorías queda pendiente. No se modifican notas ni controles de Moodle.

## 0.2.3

Regresión del desplegable: abrir con un clic, mantener abierto sin pulsar, seleccionar mediante ratón y teclado. Repetir con Dark Reader y mientras Moodle modifica filas. Verificar que la opción seleccionada no se pierde durante cambios no relacionados y que los cambios estructurales se actualizan al salir del control. La interfaz real sigue pendiente de prueba. No se rediseñan las categorías en esta revisión.

## 0.2.4

Probar menú Vista: compacto, solo códigos y nombres originales; colores activados/desactivados; Dark Reader; cabeceras SA/RA e instrumentos. Verificar que los enlaces, menús, texto accesible y calificaciones nativas no cambian. Algunos temas con títulos sin envoltorio reconocido conservarán el texto completo incluso en modo códigos (se añade una etiqueta corta); no se recortan elementos desconocidos. No se infiere relación SA-RA ni se ocultan actividades por su prefijo. Validación visual real pendiente.

## 0.2.5

Comprobar colores de columna, modo cabeceras, modo sin colores, totales compactos y guardado tras recargar. El permiso storage permite guardar únicamente tres preferencias enumeradas en chrome.storage.local. No se guardan IDs de cursos, notas, nombres ni filtros. El símbolo x̄ es una abreviatura visual del total, no garantiza media aritmética. Los subtotales coincidentes se ocultan opcionalmente solo si hay una única actividad visible identificada y coinciden las notas mostradas en todas las filas cargadas, con al menos un valor numérico; no se ocultan totales SA/RA/curso. La equivalencia de fórmulas no se verifica y puede cambiar entre páginas. Probar con elementos ocultos, notas distintas, escalas, edición y Dark Reader. Validación en navegador pendiente.

## 0.2.6

Al activar GradeFlow, comprobar que el correo se oculta si el mapa de columnas es válido. Pasar el ratón por el nombre, usar Tab y copiar mediante clic o Enter; pegar únicamente en un destino local autorizado. La confirmación no contiene la dirección. Mostrar correo restaura la columna; Volver a Moodle restaura la vista y elimina los botones. No se consulta información ausente de la tabla ni se guarda el correo. Clipboard API bajo gesto explícito, sin nuevos permisos; si falla, mostrar la columna. Probar también usuarios sin correo y Dark Reader. Validación real pendiente.

## 0.2.7

Validar barra integrada, botones nativos [+], comentarios accesibles desde el menú, colores originales y ausencia de asteriscos de feedback. Verificar que otros indicadores (bloqueo, exclusión, sobrescritura) permanecen. Comprobar subtotales de una actividad con valores y estados iguales y distintos; no ocultar totales generales de SA/RA. El criterio es conservador y depende de la estructura y de los valores visibles. Revisar menú y teclado con Dark Reader. La prueba real queda pendiente.

## 0.2.8

Validar que los totales SA/RA aparecen en negrita con cualquier modo de color; comprobar categorías de una y varias actividades, incluidas actividades ocultas, subtotales con colores diferentes y edición nativa. El criterio de ocultación es estructural, no de igualdad de valores: puede ocultar un subtotal distinto de su actividad, por lo que la vista original sigue disponible. Si los nombres o la geometría no se reconocen se conserva la columna. Las notas no se recalculan.

## 0.2.9

Comprobar huecos de encabezado en los límites de SA, jerarquía de tintes, títulos largos sin código, acceso al menú y restauración. En Vista, seleccionar colores personalizados, cambiar un color, guardar y recargar; volver a modo heredado. Verificar Dark Reader activo/inactivo y que colores de aprobado/suspenso siguen siendo los nativos. Los colores personalizados son por tipo de instrumento, no por identificador de curso o alumno. No se restringe la altura de menús ni se ocultan títulos desconocidos sin estructura reconocible. Validación real pendiente.

## 0.2.10

Comprobar línea superior de SA/RA y separador lateral de su total del mismo color, ausencia de líneas superiores en subcategorías y actividades, y ausencia de acentos propios en modo sin colores. Verificar con Dark Reader y restauración de la vista original. Cambio exclusivamente visual; validación en navegador pendiente.

## 0.2.11

Comprobar que desaparecen las separaciones SA/subcategoría y subcategoría/actividad, conservando el acento superior, la separación lateral del total y la cuadrícula de notas. Probar con Dark Reader y modo sin colores. Pendiente de validación visual real.

## 0.2.12

Verificar clic y teclado en notas y categorías, navegación de enlaces de actividades y menú desde el fondo de la cabecera. Los botones originales se conservan y vuelven a mostrarse al recibir foco o abrirse. Si no se reconoce un único disparador, no se oculta. Probar apertura, cierre y anclaje del menú en Aules, modo edición y Dark Reader. Los totales conservan el menú en su celda nativa y muestran x̄; la alineación con la fila superior es aproximada y no se mueve el menú a otra fila todavía. Validación real pendiente.

## 0.2.13

Comprobar continuidad cromática de la cabecera del total y hueco superior, clic y teclado sobre x̄, menú original, restauración y temas claro/oscuro. Si hay varios disparadores o no se reconoce ninguno, los puntos originales permanecen. La elevación visual es parcial; no se mueve el menú a otra fila. Validación real pendiente.

## 0.2.14

Comprobar alineación vertical de x̄ con subcategorías, apertura por clic y teclado, cambio de foco, ocultación de columnas, restauración y ausencia de símbolos duplicados. Si no hay celda superior inequívoca o disparador único, conservar la presentación anterior. Validación en Aules pendiente.

## 0.2.15

Comparar el fondo de la cabecera principal, las dos celdas superiores del total y los valores del total en modo claro y Dark Reader. Se usa una única mezcla con el fondo del tema, no una capa translúcida sobre fondos distintos. Verificar contraste y modo sin colores. Pendiente de comprobación visual en Aules.

## 0.2.16

Comprobar que la celda del símbolo x̄ no tiene un segundo degradado sobre el fondo sólido y coincide con el resto de la banda del total. Verificar ambos temas y el menú original. Validación visual real pendiente.

## 0.2.17

Verificar títulos SA largos en categorías de distinta anchura, acceso al menú mediante la cabecera y teclado, y centrado vertical de notas y totales en filas de distinta altura. Comprobar modo edición y restauración. Si no se identifica un único disparador, conservar los tres puntos originales. Validación visual real pendiente.

## 0.2.18

Verificar continuidad del separador vertical desde la cabecera principal hasta las notas, incluso con subtotales ocultos. Comprobar nombres en mayúsculas, tildes, guiones, apóstrofos y espacios; conservar enlaces y menús. Desactivar GradeFlow debe restaurar los textos originales. La capitalización de partículas y nombres especiales sigue una regla uniforme, no una corrección lingüística de nombres propios. Validación real pendiente.

## 0.2.19

Comprobar selector circular a la izquierda del nombre, selección exclusiva, segundo clic para deseleccionar, teclado, desplazamiento horizontal, filtros y restauración. Verificar que se conservan los colores de las notas y categorías, el separador vertical y los enlaces de perfil. La selección se pierde al recargar o sustituirse la fila nativa. Validación visual real pendiente.

## 0.3.0-beta.1

Antes de distribuir, verificar en un curso sintético: activar/desactivar, cambios de grupos, paginación, menús y teclado, notas bloqueadas, modo edición, subtotal con fórmula especial, tema claro y oscuro, y ausencia de peticiones propias. Las pruebas unitarias y de sintaxis son condición de publicación automática; no certifican la integración real. La licencia queda pendiente de elección.

## 0.3.0-beta.2

Probar tests/hierarchy-fixture.html mediante el método local documentado. Comparar organización SA anterior y RA con evaluación continua, recuperación, actividades sin código y códigos discordantes. Los colores deben seguir la categoría contenedora, no el código de actividad. Comprobar totales de recuperación, indicadores de ocultación nativos, modo sin colores, edición y restauración. No se amplía la ocultación de subtotales. Pruebas de integración pendientes.

## 0.3.0-beta.2.1

Comparar el curso SA y el curso RA anidado. Verificar que la misma categoría gobierna colores, huecos, separadores y totales. Probar sin colores (totales en negrita), recuperación oculta, enfoque y restauración. No ampliar la ocultación de subtotales. Validación real pendiente.

## 0.3.0-beta.2.2

Probar plegar dos SA independientes, desplegar una, conservar sus totales y nombres, combinar con correo oculto, enfoque y subtotales, restaurar la vista y cambiar a edición. Probar categorías sin total, total oculto, recuperación y jerarquía irregular. Verificar alineación de cabeceras y notas y acceso por teclado. Pendiente de pruebas reales e integración.

## 0.3.0-beta.2.3

Verificar que las SA plegadas se estrechan físicamente, muestran + y código, conservan total y recuperan su anchura al desplegar. Comprobar títulos con texto directo y enlaces, modo sin colores, enfoque, menús y distintos anchos de ventana. La anchura CSS es objetivo, su resultado depende del algoritmo de tabla nativo. Pendiente de validación real.

## 0.3.0-beta.2.4

Comprobar centrado y tamaño de los totales plegados, anchura de varias categorías plegadas, desbordamiento de títulos y menús, y restauración. Los títulos con elementos reconocidos se limitan según el ancho medido; texto directo o temas distintos pueden necesitar adaptación. No se garantiza el ancho exacto por el algoritmo de tablas nativo. Validación en navegador pendiente.

## 0.3.0-beta.2.5

Verificar que los tres puntos no invaden la categoría siguiente, que el menú integrado abre desde la cabecera y que los disparadores ambiguos permanecen accesibles. Probar plegado, despliegue, teclado y popup sin recortes. Validación real pendiente.

## 0.3.0-beta.2.6

Probar títulos directos y títulos con enlaces largos, tres puntos, plegado/desplegado repetido, foco, menú abierto y restauración. Verificar que ningún título invade el bloque contiguo en reposo. El recorte de seguridad se desactiva mientras hay foco interno o menú abierto. Validación real pendiente.

## 0.3.0-beta.3.0

Probar Vista → Modelo RA, pesos decimales, duplicados, suma incorrecta, guardar, recargar, aislamiento entre cursos, borrar y cancelar. Verificar que la vista existente no cambia, que solo se guardan códigos/pesos y clave de curso, y que no se realizan escrituras de notas. Las pruebas unitarias no sustituyen integración real.

## 0.3.0-beta.3.1

Probar selección explícita, sugerencias, duplicados, guardado parcial, cambio de modelo, recarga, cambio de grupo, elementos eliminados y aislamiento por curso. Si Aules no expone los atributos reconocidos, el selector queda vacío: inspeccionar solo cabeceras anonimizadas. Verificar que no se escriben notas ni se altera la tabla.

## 0.3.0-beta.3.2

Probar añadir/eliminar filas, decimales con coma, total distinto de 100%, códigos duplicados, alternar texto/tabla, texto mal formado, guardar, recargar, borrar y conservar vínculos existentes. Comprobar navegación por teclado y tema oscuro. Pendiente de integración real.

## 0.3.0-beta.3.3

Probar vínculos completos/parciales, filtros, plegado, escala desconocida, nota cero, celdas ocultas, elemento duplicado, edición nativa, cambio de grupo y cierre. Verificar que la vista no persiste nombres ni notas, no modifica spans y no permite inferir calificaciones oficiales. Validación con Aules pendiente.

## 0.3.0-beta.3.4

Validar XLSX real, celdas combinadas, instrumentos compartidos, discrepancias y confirmación individual, cancelación, archivo corrupto, ausencia de hoja, pesos incorrectos y fórmulas. Comprobar que no hay peticiones de red ni escrituras Moodle. Pruebas de extracción sintética incluidas; integración pendiente.

## 0.3.0-beta.3.5

Verificar SA1/RA8 correctamente ubicada, SA9 sin peso, diferencias de nombre, categorías duplicadas, actividad ausente, cancelación y decisiones individuales. Validación real pendiente.

## 0.3.0-beta.3.7

Con GradeFlow desactivado, configurar una categoría en solo calificaciones y otra en solo totales. Pulsar Activar, cancelar y verificar ausencia de cambios; repetir y aceptar. Comprobar recargas, categorías recién visibles, ausencia de escrituras de notas, bloqueo con edición activa, estructura desconocida y acciones repetidas. Verificar que todas las categorías reconocidas muestran calificaciones y totales antes de aplicar estilos. La preparación cambia preferencias nativas del informe; no restaura automáticamente el modo anterior. Validación real pendiente.

## 0.3.0-beta.3.8

Verificar coincidencia única, duplicados, vínculo previo, elección vacía, importación cancelada, carga de borrador, guardar y recargar. Comprobar que los contadores distinguen selecciones y vínculos guardados. Validación en navegador pendiente.

## 0.3.0-beta.3.9

Probar cambio SA/RA, cierre, filtros, plegado RA, escala explícita/incompatible/ausente, confirmación y revocación, cero real, valores faltantes, cambio de modelo y progreso ponderado. Verificar que la tabla original se restaura y no se persisten notas. Pendiente de integración en Aules.

## 0.3.0-beta.3.10

Verificar cálculo con escala ausente sin interacción previa, desactivar y reactivar supuesto, conservar elección tras editar modelo y recargar, respetar escalas incompatibles y rechazar notas superiores a 10. Pendiente de validación en Aules.

## 0.3.0-beta.3.11

Comprobar provisional 3.5→4, 4.49→4, 4.99→4, 5→5, 5.5→6, 9.5→10, ausencia de datos y notas RA sin redondeo entero. Verificar plegado independiente y aclaración de peso calificado. Validación en Aules pendiente.

## 0.3.0-beta.3.12
Probar asistente sin modelo, sin categoría, categoría duplicada, ítems duplicados/fuera de categoría, ítems encontrados y estructura irregular. Confirmar que no se presenta la escala ni la exclusión como verificadas y no se realizan escrituras. Validación en Aules pendiente.

Beta 3.13: probar enlace a formulario nuevo, preparación de categoría, creación manual, recarga del calificador, preparación de un ítem, escala exacta y padre GradeFlow, sesión caducada, escala ausente/duplicada y cancelación. Verificar que no se envía ningún formulario automáticamente y no se cambian pesos. Pendiente de prueba real.

Beta 3.14: probar creación en curso sin GradeFlow, categoría existente pese a informe desactualizado, sesión caducada, respuesta de guardado inesperada, verificación posterior, doble clic y recarga. Comprobar que no cambia ninguna ponderación existente. Pendiente de validación real en Aules.

Beta 3.15: comprobar 1 de 15 existentes, crear 14 pendientes, verificar escala de cada uno, detectar duplicados, sesión caducada, respuesta inesperada, cancelación y recarga. Comprobar que no se asignan estados. Pendiente de validación en Aules.

Beta 3.16: comprobar ítem existente sin ID o formulario reconocido, diagnóstico específico, continuación del lote, detección mediante data-type/item y enlace nativo, y detención si un ítem nuevo no se verifica. Pendiente de validación en Aules.

Beta 3.17: validar tabla de configuración y enlaces relativos de edición, categoría padre estática, escala seleccionada, existencia tras un guardado no confirmado y ausencia de duplicados. Pendiente de prueba en Aules.

Beta 3.18: comprobar tabla de configuración con filas category/item y atributos cg/ig, nombres .rowtitle .gradeitemheader, padre de ítem confirmado por árbol, escala seleccionada y creación de pendientes. Pendiente de validación real.

Beta 3.19: categoría con texto directo en .rowtitle, creación de pendientes sin GET de formularios de edición, verificación opcional, duplicados y padre incorrecto. Pendiente de prueba real.

Beta 3.20: verificar instrucciones para categoría ausente, pendientes, todos creados y escalas verificadas. No mostrar botón de creación de cero ítems. Comprobar cierre y que no se modifica Moodle al revisar instrucciones.

Beta 3.21: marcar manualmente en Moodle un control Hecho y otro No hecho para alumnos distintos, dejar otros vacíos; abrir Vista RA y comprobar estados, pesos, plegado y notas sin cambios. Verificar controles ausentes/ambiguos y ausencia de escrituras. Pendiente de validación en Aules.

Beta 3.22: probar Vista → Finalizar evaluación, apertura de Vista Simple de un GF, modo edición, preparación de Hecho, solo sin estado, No hecho, excepciones, cancelación, bloqueados, guardado nativo y recarga del calificador. Verificar que otras páginas y otros ítems no cambian. Pendiente prueba en Aules.

Beta 3.23: verificar menú contextual de categorías vinculadas, navegación directa por ID o diálogo de respaldo, ausencia en categorías no vinculadas, indicador por página para Hecho/No hecho/vacío/mezcla, limpieza al desactivar, no duplicación ni bucle de MutationObserver, modo excepciones sin botones conjuntos. Pendiente de validación Aules.

Beta 3.24: comprobar título y botón de tres puntos, mismo menú, plegado, anchura de títulos e indicador discreto sin interferir con el desplegable. Pendiente de prueba en Aules.

Beta 3.25: probar dos alumnos con notas iguales y estados diferentes, cero real, RA parcialmente finalizado, todos pendientes, Hecho sin nota, escala incompatible y redondeo 4.99→4. Pendiente ejecución de pruebas e integración real.

0.4.0-beta.1: verificar 7% evaluado + 28% calificado pendiente, sin doble conteo, RA pendientes visibles, colores bajo/sobre 5, 6.75 con 7% finalizado → 7 orientativa, 4.99→4, final al 100%, falta nota y contraste en modo oscuro. Pendiente ejecución e integración Aules.

0.4.0-beta.2: probar creación con modelo válido, campo Info ítem íntegro, tipo Texto, padre GradeFlow, detección tras recarga, discrepancia con copia local, duplicado, respuesta inesperada, longitud limitada y cancelación. Comprobar que no cambia ninguna nota. Pruebas unitarias añadidas; ejecución y validación real pendientes.

0.4.0-beta.3: comprobar categoría existente visible, ocultación confirmada en árbol, vista de estudiante, lectura de Hecho/No hecho ocultos desde el informe docente, creación nueva y controles añadidos después de ocultar. Revisar notas y agregación sin cambios. Pendiente validación real y pruebas unitarias.

0.4.0-beta.4: abrir curso configurado en un perfil nuevo sin datos locales, comprobar RA/vínculos/escala/apariencia, guardar una preferencia y recargar ambos perfiles; probar cambio concurrente, JSON inválido, sesión caducada, ausencia de categoría/ítem y rechazo de borrado remoto. Verificar que ningún ítem distinto de GF-CONFIG ni las notas cambian. Pruebas de integración pendientes.

0.4.0-beta.5: verificar regla desactivada en configuración antigua, activar y guardar en Moodle, recargar, RA finalizado suspenso con media global aprobada, RA pendiente suspenso, nota inferior a 4, falta nota y configuración compartida. Tests añadidos; ejecución e integración pendientes.

0.4.0-beta.6: exportar y reimportar en mismo curso, importar en otro con códigos únicos/ambiguos, sin GF-CONFIG pero con GradeFlow, cancelar, JSON inválido, conflicto concurrente y comprobar que notas y controles no cambian. Pruebas unitarias añadidas; ejecución e integración pendientes.

Beta.6: el usuario informó 51/51 pruebas unitarias superadas (2026-12-03). Beta.7: comprobar indicador, configuración antigua, actualización de formato, copia local igual/distinta/ausente, revisión futura, sesión caducada y vínculos pendientes; repetir en navegador limpio. Nuevas pruebas pendientes de ejecución.

Beta.7: usuario confirmó actualización de formato en Aules, 15/15 vínculos, funcionamiento en otro PC y objeto de almacenamiento vacío. Beta.8: ejecutar todas las pruebas, verificar ausencia del permiso storage, carga de curso existente, guardado de preferencias, curso nuevo con categoría GradeFlow, creación inicial confirmada, cancelación y error de lectura. Pruebas nuevas pendientes.

Beta.8: usuario confirmó 56/56 tests y ambas vistas funcionales. Beta.9: probar editor de un único control GF en curso de pruebas, inicialmente un alumno; comprobar formulario real, bloqueo ante otros campos, coincidencia de alumnos, cancelación, verificación posterior y alternativa nativa. No hay confirmación de compatibilidad real del formulario; pruebas añadidas pendientes.

Beta.10: verificar que ambas acciones contextuales abren el editor integrado y que la alternativa nativa mantiene el panel al activar edición en el mismo ítem. Si el formulario no se reconoce, recoger solo nombres de campos y opciones sin valores de sesión ni datos personales. No se ha validado todavía el guardado real.

Beta.11: comprobar enlaces a los controles GF, instrucciones antes y después de activar edición, guardado manual nativo y lectura de los estados tras recargar SA/RA. Verificar que GradeFlow no modifica los campos del formulario ni envía peticiones POST de estados. Las pruebas de integración siguen pendientes.

Beta.12: comprobar instrucciones de inserción masiva con escala No hecho / Hecho (1 / 2), alcance del grupo y páginas, conservación de excepciones al elegir calificaciones vacías, aviso de guardado nativo y actualización de RA tras recargar. No se modifica la interfaz de guardado ni el tema de Moodle. Beta.11: 57/57 pruebas comunicadas por el usuario; guardado individual y navegación confirmados.

0.5.0: probar planificación en curso existente, parcial y vacío; coincidencias ambiguas y códigos distintos, instrumentos compartidos, pesos absolutos, cierre sin persistencia y ausencia de modificaciones Moodle. Verificar el flujo existente Modelo RA. Pruebas nuevas pendientes.

0.5.1: modificar y guardar Modelo RA, abrir Inicializar sin Excel y comprobar el nuevo modelo; importar Excel anterior en ambas entradas y comprobar diferencias de peso, SA/RA, relaciones añadidas/eliminadas y vínculos guardados; comprobar que cancelar no cambia GF-CONFIG. Probar fallo de lectura y secciones plegables. Pruebas pendientes.

0.5.2: ejecutar pruebas y node --check; abrir Configuración, alternar RA/SA/instrumento/tabla completa, editar relaciones y pesos, cambiar pestañas, importar Excel y revisar vínculos, cancelar sin guardar, guardar modelo y vínculos juntos, reabrir y verificar. Comprobar acceso a asistentes especializados y apariencia. Probar cambios remotos concurrentes y curso sin modelo. Pruebas pendientes.


## Validación manual 0.5.3 (pendiente)

- Abrir General y pulsar Revisar estructura Moodle; comprobar que no se cierra la configuración.
- Modificar un instrumento en Modelo RA sin guardar, abrir Moodle y verificar que el resumen corresponde al borrador.
- En el curso completo comprobar que no se propone crear categorías si todos los instrumentos tienen categoría disponible. Desvincular uno y comprobar que aparece pendiente.
- Volver a Modelo RA y verificar que los cambios siguen presentes; cerrar y comprobar el aviso de descarte.
- Comprobar el enlace nativo al libro, incluido el prefijo /fp. No debe modificar categorías.
- Ejecutar `node --check extension/src/content.js` y `node --test tests/*.test.cjs`.


## Validación 0.5.4 (pendiente)

- Desvincular un instrumento, cambiar de pestaña, revisar categorías visibles y volver: debe continuar sin vincular. Guardar solo en un curso de pruebas y reabrir para verificar persistencia; volver a vincular después.
- Comprobar cabecera y acciones visibles al desplazarse, altura estable y guardado desactivado sin cambios.


## Validación 0.5.5 (pendiente)

- Con un vínculo ausente, comprobar General, Moodle y Vista RA: código, RA afectado y causa explícita; no confundir con falta de nota. Volver a vincular y verificar desaparición del aviso. Comparar resultados numéricos con 0.5.4.


## Validación 0.5.6 (pendiente)

- Comprobar engranaje en SA y RA. Con vínculo ausente y control Hecho visible, comprobar punto rojo y acción Revisar configuración en las tres celdas afectadas; cada acción abre Moodle dentro de configuración.
- Restaurar vínculo y guardar: el punto y avisos deben desaparecer. Con instrumento pendiente sin vincular no debe aparecer punto rojo por ese motivo. Comprobar que los resultados numéricos no cambian.


## Validación 0.5.7 (pendiente)

- Abrir Moodle → Inventario de categorías de Moodle → Consultar inventario. Comparar árbol, raíz y categorías ocultas con la configuración nativa. Si falla, registrar el mensaje y revisar atributos de filas sin copiar datos personales ni tokens.
- Verificar que la consulta no modifica vínculos, borrador, calificaciones ni categorías. Los totales no verificados no se usan como candidatos.


## Validación 0.5.8 (pendiente)

- Abrir Moodle con AP-Q.1.2.x sin vincular: debe aparecer primero; comprobar sugerencia, desplegar todos y volver a ocultar los correctos. No guardar hasta revisar.
- Estructura: carga automática, 29 categorías, ramas plegables. Adaptación: distingue categoría existente sin vínculo de ausencia de coincidencia. No propone duplicados ni modifica Moodle.


## Validación 0.5.9 (pendiente)

- Curso completo: no hay propuestas de creación; un vínculo ausente con categoría existente se deriva a Vinculaciones.
- Curso de prueba vacío/parcial: instrumentos sin coincidencia muestran selector de padre y confirmación de ausencia; ninguna propuesta marcada inicialmente. Seleccionar una SA nueva compartida y comprobar que aparece una sola vez antes de sus instrumentos. Cambiar ubicación desmarca la confirmación. Actualizar inventario reinicia el plan.
- Verificar subpestañas fijas, conservación de borrador y ausencia de escrituras curriculares. Guardar modelo y vínculos no aplica el plan.

## Laboratorio 0.5.10

Seguir `dev/README.md` y usar exclusivamente datos sintéticos. Cargar la variante generada, entrar como administrador y abrir el informe del calificador de GF-VACIO y GF-PARCIAL. Verificar activación, inventario frente al árbol nativo y que el plan parte sin propuestas seleccionadas; preparar un modelo RA sintético, comprobar que el parcial reconoce categorías existentes, que los vínculos requieren selección y que actualizar inventario invalida el plan. Comprobar que revisar y cerrar no cambia categorías, notas ni GF-CONFIG. Probar guardado y recarga de GF-CONFIG solo en el laboratorio; verificar vínculos y navegación con otro perfil. Estos pasos requieren navegador y no quedan certificados por las pruebas unitarias. Contrastar el DOM con Aules antes de extrapolar resultados.

Modelo sintético sugerido: `SA1, RA1, AP.1.1, 50%` y `SA1, RA1, AP.1.2, 50%`, usando el formato del editor vigente. El curso parcial solo contiene AP.1.1; confirmar manualmente la identidad de su total y la ausencia de AP.1.2 antes de cualquier propuesta.

El laboratorio incluye 20 alumnos sintéticos por curso. En GF-PARCIAL comprobar los tres ítems de AP.1.1, notas 0–10, cero y valores ausentes; GF-VACIO mantiene el escenario sin instrumentos. Repetir el seed no debe duplicar ítems ni sobrescribir notas editadas.

### Prueba automatizada opcional con navegador

Con el laboratorio activo, el Excel de referencia en `dev/local/` y la extensión generada, ejecutar con Playwright disponible en `NODE_PATH` y una compilación Chromium que admita extensiones:

```sh
NODE_PATH=/ruta/a/node_modules GRADEFLOW_CHROMIUM=/ruta/a/chromium node dev/check-import.cjs
```

Usa un perfil temporal y los dos cursos sintéticos: inicia sesión en localhost, importa el Excel, elige conservar Moodle en las decisiones, carga el borrador sin guardar y comprueba inventario y plan sin selecciones. No verifica el guardado de GF-CONFIG, vínculos persistidos ni reimportación de cambios. Las 23 decisiones detectadas en el ensayo merecen revisión de usabilidad.

En la comprobación local de GF-CONFIG del curso parcial se preparó el contenedor interno con la API de Moodle, se guardó el Excel desde la interfaz y una sesión nueva recuperó 15 relaciones y 15 vínculos vacíos. Las notas existentes no cambiaron. En GF-VINCULOS, la detección de total con «total» al final, guardado, recarga, desvinculación y restauración se comprobaron con Playwright. El aviso tras guardar se comprobó corregido. Quedan por validar la exclusión de agregación y ocultación al alumnado por separado, y la compatibilidad con Aules.

Si el calificador muestra «Recalculating grades» y no termina, el servicio regrader ejecuta únicamente tareas adhoc de recálculo cada 15 segundos. Si se detiene, se puede ejecutar manualmente:

```sh
docker compose -p gradeflow-lab -f dev/compose.yaml exec -T -u www-data web php admin/cli/adhoc_task.php --execute --classname='\core_course\task\regrade_final_grades'
```

### Comprobación local con Chromium aislado

Con GF-VINCULOS ya preparado y vinculado, regenerar la extensión y ejecutar:

```sh
node dev/build-dev.cjs
NODE_PATH=/ruta/a/node_modules GRADEFLOW_CHROMIUM=/ruta/a/chromium node dev/check-local.cjs
```

El perfil es temporal y la red se restringe a localhost:8282. Comprueba los cursos vacío y parcial y guarda, retira y restaura el vínculo del curso sintético. Requiere el estado de prueba documentado y no importa Excel. Si se interrumpe una escritura, verificar GF-CONFIG antes de repetir. No ejecutar pruebas en Aules de producción sin autorización expresa.

## Comprobación de escala 0.5.11

En Moodle local, abrir Evaluación → Control de evaluación: con escala ausente debe ofrecer abrir las escalas y desactivar la creación de controles; con la escala del curso llamada «No hecho / Hecho» y opciones literales «No hecho, Hecho» debe habilitarla. Comprobar orden invertido, escala duplicada, permisos insuficientes y cambio concurrente antes de crear. El nombre por sí solo no acredita los valores. La creación manual se realiza en Moodle; no se crea una escala automáticamente.

### Vista RA con datos sintéticos

En GF-VINCULOS se prepararon mediante la API de Moodle una escala de curso y un control de evaluación sintéticos. `dev/check-ra.cjs` ejecutado con Chromium aislado comprobó nota 7 orientativa, cero real, nota ausente con control finalizado y nota pendiente sin resultado de módulo. La creación y exclusión del control y la edición de estados mediante la interfaz nativa aún requieren pruebas adicionales.

## Plan de categorías 0.5.12

Comprobado con Chromium local: modelo sintético de dos instrumentos en curso vacío y parcial; al confirmar AP.1.2, el plan vacío muestra primero SA1 y después el instrumento, y el parcial propone usar la SA1 existente. No se guardaron modelos ni se creó estructura. Las unitarias rechazan categorías aparecidas, padres cambiados o desconocidos y decisiones obsoletas. Antes de implementar escritura faltan inventario fresco, permisos, confirmación, resultado incierto y verificación posterior.

## Agregación de controles 0.5.13

GF-VINCULOS mostró que, con agregación Natural y un control sintético calificado, la actividad 7 producía un total de curso 9. La categoría GradeFlow no garantiza exclusión. En Chromium se comprobó que la creación por lote de controles se mantiene desactivada hasta marcar la revisión y que sigue bloqueada si falta la escala. Verificar manualmente el mecanismo de exclusión aplicable en cada curso y comparar notas antes y después; ocultación y exclusión son independientes. No se modifican automáticamente los pesos.

`dev/check-aggregation.cjs`, con las variables de Playwright documentadas arriba, comprueba los bloqueos en el curso parcial sin escala y el de vínculos con escala válida, sin crear controles.

## Creación experimental local 0.5.14

Ejecutada con Chromium y exclusivamente en cursos sintéticos: curso vacío, SA nueva y un instrumento; curso parcial, padre SA existente y un instrumento; cancelación de confirmación. Se verificaron los IDs y padres leyendo Moodle. Tests unitarios cubren inventario modificado, formulario ambiguo, fallo de red, redirección y duplicados. Falta validar permisos insuficientes, categorías y vínculos concurrentes, cancelación durante varios envíos e impacto de agregación en un curso con notas. Si un envío queda incierto, revisar Moodle antes de repetir. No se habilita fuera del laboratorio.

Para repetir la prueba de escritura, preparar primero GF-VINCULOS con `./dev/seed-bindings.sh`. Con un sufijo numérico nuevo (p. ej. 3), ejecutar `GRADEFLOW_FIXTURE_SUFFIX=3 ./dev/seed-categories.sh` y luego `GRADEFLOW_FIXTURE_SUFFIX=3 NODE_PATH=/ruta/a/node_modules GRADEFLOW_CHROMIUM=/ruta/a/chromium node dev/check-categories.cjs`. La prueba **crea categorías** en dos cursos sintéticos dedicados y no elimina datos. No repetir con fixtures ya utilizadas.

## Creación local 0.5.15

Con Chromium local y fixtures sintéticas se comprobó un docente sin permiso de gestión: ni formulario ni inventario accesibles y ningún POST de categoría. Se verificó un cambio concurrente durante confirmación (cero envíos) y la interrupción del segundo envío (una categoría comprobada y ningún reintento). Con una actividad de nota 7 y agregación Natural, crear una categoría vacía conservó el total de curso 7 tras recalcular; otras agregaciones o cambios concurrentes pueden tener otro resultado. Las unitarias rechazan campos de curso, categoría y padre duplicados. La lectura previa y el envío no son atómicos.

`dev/check-permissions.cjs` requiere una fixture parcial creada con el mismo `GRADEFLOW_FIXTURE_SUFFIX`. `dev/check-interruptions.cjs` modifica dos pares de cursos sintéticos recién preparados con sufijos consecutivos, indicados mediante `GRADEFLOW_FIXTURE_BASE`; provoca un cambio externo y aborta el segundo envío para comprobar la detención. No reutilizar fixtures ya usadas y no ejecutar fuera del laboratorio local.

## Impacto y recuperación 0.5.16

En Chromium local, tras interrumpir el segundo envío de un plan se volvió a consultar Moodle: se reutilizó la SA ya verificada y se creó una vez el instrumento pendiente. En agregación Natural una nota 7 permaneció en 7 al crear una categoría vacía; con media que incluye elementos sin calificar el total cambió de 70 a 35 sobre 100. Se verificó que el botón no se habilita sin reconocer el riesgo y que modificar la selección invalida ese reconocimiento. Un cambio concurrente de agregación durante la confirmación se detectó antes del envío. Pruebas limitadas a dos agregaciones sintéticas: no certifican otros métodos ni cubren la ventana no atómica.

`GRADEFLOW_FIXTURE_AGGREGATION=mean-include-empty GRADEFLOW_FIXTURE_SUFFIX=N ./dev/seed-categories.sh` prepara una fixture nueva de media; `GRADEFLOW_EXPECT_GRADE_CHANGE=1` permite comprobar el cambio con `dev/check-categories.cjs`. `dev/check-recovery.cjs` requiere el sufijo del curso vacío interrumpido por `dev/check-interruptions.cjs`; crea el instrumento pendiente tras confirmación. `GRADEFLOW_AGGREGATION_CHANGE=1` cambia la prueba de concurrencia de estructura por una de agregación. Son escrituras exclusivamente en fixtures locales.

## Recomendación del libro de calificaciones 0.5.17

En Chromium local se verificó: curso y SA ponderados con mínimo 0, máximo 10 y aprobado 5 sin aviso amarillo; aprobado 0 con punto amarillo; agregación Natural con advertencia; categoría de instrumento no tratada como agrupación; desaparición del punto al corregir en Moodle y actualizar estructura. Las notas y ajustes no se modifican mediante la comprobación. La opción de media ponderada puede estar oculta por la configuración del sitio; en ese caso se indica consultar a la administración. Pesos, fórmulas, exclusiones y agrupaciones no reconocidas no se certifican.

Preparar fixtures con `GRADEFLOW_FIXTURE_SUFFIX=N ./dev/seed-recommendations.sh` tras `./dev/seed-bindings.sh`. Con ese sufijo, `dev/check-recommendations.cjs` comprueba los tres casos sin escribir. `dev/check-recommendation-refresh.cjs` modifica el aprobado de una fixture sintética para comprobar la actualización y solo puede ejecutarse una vez por fixture. Usar las variables de Playwright indicadas arriba; nunca ejecutar en producción.


## Creación local con ajustes recomendados 0.5.18

Con fixtures nuevas y Chromium aislado se comprobó que, con la media ponderada oculta por el sitio, se informa y no se envía ningún POST. Cuando está disponible, los cursos vacío y parcial crean las categorías seleccionadas y Moodle confirma agregación 10, tipo numérico, 0–10 y aprobado 5. No se asignan pesos. Se verifican además interrupción, recuperación y cambios concurrentes. En el curso parcial Natural la nota sintética 7 permaneció, pero Moodle recalculó máximos preexistentes de 10 a 20: revisar siempre el impacto en el libro completo.

Para reproducir el caso oculto, preparar un sufijo nuevo con `GRADEFLOW_FIXTURE_SUFFIX=N ./dev/seed-categories.sh` y ejecutar `GRADEFLOW_FIXTURE_SUFFIX=N GRADEFLOW_EXPECT_UNAVAILABLE=1 node dev/check-categories.cjs`, con `NODE_PATH` y `GRADEFLOW_CHROMIUM` como se indica arriba. Para la opción disponible, con otro sufijo nuevo usar `GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-recommended-create.cjs`; este programa cambia temporalmente el ajuste del sitio **solo en el laboratorio**, ejecuta la prueba y lo restaura si no ha cambiado concurrentemente. El programa acepta los valores iniciales `13` o `13,10`: solo en el primer caso lo cambia temporalmente. Si el proceso se interrumpe bruscamente o avisa de un cambio concurrente, revisar y restaurar manualmente el ajuste local antes de continuar. Nunca ejecutar estas pruebas en producción.

Los modos `interruptions`, `recovery` y `settingfailure` del mismo programa ejecutan los ensayos respectivos con la opción temporalmente disponible. El primero usa `GRADEFLOW_FIXTURE_BASE` y dos pares nuevos de fixtures; recuperación usa el sufijo del curso interrumpido, y `settingfailure` un sufijo nuevo. Las pruebas de escritura no deben repetirse sobre fixtures ya utilizadas. Los comandos históricos directos de creación de apartados anteriores requieren ahora que la opción ponderada esté disponible.


## Pruebas con un docente de un solo curso

`GRADEFLOW_FIXTURE_SUFFIX=N ./dev/seed-categories.sh` crea además dos docentes sintéticos de edición separados, uno en el curso vacío y otro en el parcial. Sus nombres se forman como `gfeditemptyN` y `gfeditpartialN`; utilizan la contraseña local descrita en `dev/README.md`. No tienen papel de administrador. Usar un sufijo nuevo, nunca fixtures ya utilizadas. Con las variables de Chromium y Playwright anteriores, ejecutar `GRADEFLOW_FIXTURE_SUFFIX=N GRADEFLOW_TEACHER_MODE=vacío node dev/check-categories.cjs` y repetir con `GRADEFLOW_TEACHER_MODE=parcial`. Cada ejecución crea categorías en su curso. Para partir del Excel, usar otra fixture vacía nueva y añadir `GRADEFLOW_TEST_EXCEL=1`. `dev/check-import.cjs` acepta los mismos modos y sufijo, y opcionalmente `GRADEFLOW_OTHER_COURSE_ID` para comprobar que el calificador de otro curso no es accesible. Los scripts solo acceden a localhost; el recorrido de ayuda de Moodle se cierra si aparece.

En las pruebas realizadas, el docente no tenía `moodle/site:config` ni acceso al calificador del otro curso; con el método oculto se bloqueó la escritura, y con el método disponible se crearon y verificaron categorías desde un modelo manual y desde Excel. El ajuste del sitio local pasó de `13` a `13,10` para ofrecer ponderada junto a Natural. Para revertirlo, un administrador del laboratorio puede retirar la opción ponderada desde los ajustes de Moodle o restaurar el valor anterior `13`; no hacerlo sobre otros sitios ni sobrescribir cambios concurrentes. El profesor de un curso no puede habilitar este ajuste global; si está oculto debe pedirlo a la administración. Estas pruebas no certifican los permisos concretos de Aules ni los efectos de otras agregaciones.


## Curso parcial con 20 alumnos y pruebas docentes de recuperación

Con `GRADEFLOW_FIXTURE_SUFFIX=N GRADEFLOW_REALISTIC=1 ./dev/seed-categories.sh` se prepara un curso parcial nuevo con 20 alumnos sintéticos, categorías SA2 y PO-Q.2.1.x existentes y tres actividades con notas, ceros y ausencias. Con las variables de Chromium/Playwright anteriores, `GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-realistic.cjs` importa el Excel como docente de un solo curso y crea una categoría seleccionada dentro de la SA existente. Verifica identidad y ajustes en Moodle y compara todas las notas y metadatos de ítems existentes antes y después de recalcular. Para ensayar media que incluye elementos sin calificar, preparar otro sufijo nuevo añadiendo `GRADEFLOW_FIXTURE_AGGREGATION=mean-include-empty`. Son escrituras locales y no deben repetirse en la misma fixture.

Para un plan completo en curso vacío, preparar otro sufijo nuevo con `GRADEFLOW_FIXTURE_SUFFIX=N ./dev/seed-categories.sh`, regenerar la extensión local y ejecutar `GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-multicategories.cjs` con `NODE_PATH` y `GRADEFLOW_CHROMIUM`. Un docente del curso importa el Excel de referencia, selecciona las propuestas inequívocas, confirma el impacto y crea el plan. La prueba comprueba 15 instrumentos y 8 SA en la ejecución registrada, la ausencia de nuevas propuestas duplicadas al actualizar, la identidad y el padre en el árbol, y los ajustes de cada categoría mediante formularios nativos accesibles al docente. Crea 23 categorías; usar una fixture nueva solo en el laboratorio. No guarda el modelo ni prueba reimportación.

Desde 0.5.22, `GRADEFLOW_EXPECT_IMPACT=changed` o `unchanged` en `dev/check-realistic.cjs` verifica el aviso de totales legibles tras creación; si Moodle está recalculando, el test pulsa la acción de volver a comparar hasta que la página esté disponible. La comparación se limita a la página del calificador y no demuestra ausencia de cambios en el resto del curso. Con media que incluye vacíos se verificaron 20 totales cambiados; con Natural, 20 totales visibles sin cambio aunque se modificaron máximos y coeficientes. Ambas son fixtures nuevas con 20 alumnos sintéticos, docente de un solo curso y notas de actividad conservadas. También se ensayan cero, vacíos, notas ocultas o ilegibles e identidades y conjuntos de alumnos distintos mediante unitarias.

Desde 0.5.25, `GRADEFLOW_EXPECT_WEIGHT_CHANGE=1` con una fixture realista nueva de agregación Natural compara las ponderaciones visibles de las categorías en el formulario nativo antes y después, y exige que GradeFlow informe al menos una diferencia observada. En la ejecución registrada se detectaron tres ponderaciones y dos máximos modificados, con 20 totales visibles y las tres actividades sin cambios de nota. El test no certifica pesos de actividades ni recálculos posteriores. Las unitarias cubren cero, valores ausentes, ambiguos, no numéricos y un cambio concurrente que detiene el plan sin POST.

Desde 0.5.23, `GRADEFLOW_TEST_LOST_RESPONSE=1` en `dev/check-multicategories.cjs` hace que Moodle procese el quinto envío y después simula la pérdida de su respuesta. Comprueba que se detiene sin reintentar, que la comparación de impacto no envía categorías y que, tras actualizar inventario y confirmar de nuevo, se completa el plan sin duplicar la categoría ya creada. Para repetirlo con notas, preparar primero una fixture vacía nueva y ejecutar `dev/seed-multicategories-graded.php` como `www-data` en el contenedor con el mismo `GRADEFLOW_FIXTURE_SUFFIX`; después añadir `GRADEFLOW_TEST_GRADED=1` a la prueba. Se crean 20 alumnos y una actividad sintética en esa fixture; la prueba fuerza el recálculo local para contrastar el aviso y verifica que las notas de la actividad se conservan. Ambos scripts escriben en el laboratorio: no repetir sobre una fixture usada ni ejecutar en producción.

Con `GRADEFLOW_TEST_PAGE_SIZE=5`, el mismo escenario usa la segunda página del calificador y compara los resultados de sus cinco alumnos con la lectura independiente de la fixture completa. La ejecución registrada observó cuatro totales cambiados en esa página, conservó la nota cero y las notas de la actividad, y completó las 23 categorías sin duplicados. El test puede repetir la lectura de impacto mientras Moodle recalcula, pero nunca reenvía automáticamente la categoría con respuesta perdida.

Con otra fixture nueva, `GRADEFLOW_TEST_CONCURRENT=1` en `dev/check-multicategories.cjs` deja que Moodle procese el primer envío y crea por API local otra categoría antes de entregar la respuesta al docente: GradeFlow detecta el inventario ambiguo, se detiene y no reintenta. Con una tercera fixture, `GRADEFLOW_TEST_REVOKE_PERMISSION=1` revoca por API el permiso `moodle/grade:manage` del docente en ese curso después del primer envío; el cliente informa del resultado no confirmado y no envía más categorías. En ambos casos se puede combinar con `GRADEFLOW_TEST_GRADED=1` y `GRADEFLOW_TEST_PAGE_SIZE=5` tras preparar la fixture con `dev/seed-multicategories-graded.php`. Se contrasta el impacto visible con una lectura interna de la fixture, que fuerza el recálculo local. El primer escenario deja dos categorías nuevas; el segundo deja una categoría creada y el permiso revocado. Son intervenciones deliberadas solo para el laboratorio, no recuperación automática ni pruebas en Aules.

Para recuperar el primer escenario, ejecutar `dev/check-multicategories.cjs` con `GRADEFLOW_TEST_RECOVER_CONCURRENT=1` y el mismo sufijo: se comprueba que el docente revisa un nuevo plan, reutiliza la SA ya creada y conserva la categoría externa. Para recuperar el segundo, copiar `dev/restore-multicategories-permission.php` al contenedor y ejecutarlo como `www-data` con el mismo sufijo; verifica la fixture y restablece exclusivamente el permiso revocado del curso sintético. Después ejecutar el test con `GRADEFLOW_TEST_RECOVER_PERMISSION=1`. Ambas recuperaciones requieren nueva confirmación docente, crean las categorías pendientes y contrastan la jerarquía, los ajustes y las notas de la actividad. Usar `GRADEFLOW_TEST_GRADED=1` y `GRADEFLOW_TEST_PAGE_SIZE=5` si la fixture se preparó así; no repetir una recuperación ya realizada ni ejecutar en producción.

`GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-grader-pagination.cjs` comprueba, con una fixture local de al menos diez alumnos, que una categoría contraída se despliega al activar GradeFlow sin abandonar la segunda página ni enviar categorías. Se ejecutó en Chromium y Edge con una fixture ya recalculada; modifica únicamente la presentación del informe. Las unitarias rechazan página distinta, duplicada, inválida u omitida en páginas posteriores y mantienen la validación de los demás parámetros.

En Natural, las notas de actividades y los totales existentes permanecieron iguales; Moodle cambió dos máximos y tres coeficientes. En media que incluye elementos sin calificar, las notas de actividad permanecieron iguales, pero los totales del curso de los 20 alumnos cambiaron (ejemplo 15 → 11,25), así como un máximo y un coeficiente. GradeFlow avisó del riesgo, pero no detalló todos los cambios detectados por la comparación independiente. Revisar el libro completo: no hay garantía de que el aviso enumere todos los efectos, y tampoco se han ensayado todas las agregaciones.

Para ensayar como docentes de un solo curso, preparar dos pares nuevos de fixtures con sufijos consecutivos `N` y `N+1`. Ejecutar `GRADEFLOW_FIXTURE_BASE=N GRADEFLOW_TEACHER_SCENARIO=concurrent GRADEFLOW_AGGREGATION_CHANGE=1 node dev/check-interruptions.cjs`, y `GRADEFLOW_FIXTURE_BASE=N GRADEFLOW_TEACHER_SCENARIO=interrupted node dev/check-interruptions.cjs`. Después `GRADEFLOW_FIXTURE_SUFFIX=N+1 GRADEFLOW_TEACHER_MODE=vacío node dev/check-recovery.cjs` (sustituir `N+1` por el número real). `GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-permissions.cjs` comprueba el docente sin edición de ese curso. En la prueba concurrente el cambio externo se simula mediante API Moodle del laboratorio; el cliente sigue actuando como docente. Cada docente está matriculado en un solo curso y no es administrador. No ejecutar en producción.


## Traducción experimental de pesos del Excel

Con el laboratorio activo, el Excel de referencia en `dev/local/`, Playwright disponible en `NODE_PATH`, `GRADEFLOW_CHROMIUM` y un sufijo numérico nuevo: `GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-weight-translation.cjs`. La prueba **crea dos cursos sintéticos y asigna notas y pesos** usando la API del Moodle local, valida que no existan y no debe repetirse con el mismo sufijo. Incluye modelo del Excel y modelo sintético con instrumento compartido entre RA. Compara Moodle con GradeFlow alumno a alumno en situaciones completas y parciales; no usa interfaz docente, controles GF ni Aules. Los resultados y diferencias están en `docs/weight-translation-lab.md`.


## Fórmulas nativas y auditoría de plantillas

`dev/audit-workbook-import.cjs` lee solo metadatos curriculares con el importador de la extensión y omite libros ausentes. Para fórmulas, copiar `dev/check-native-formulas.php` al contenedor del laboratorio como hacen los scripts de seed y ejecutarlo con `GRADEFLOW_FIXTURE_SUFFIX=N` bajo `www-data`. Crea un curso sintético nuevo `GF-FORMULA-N`, ítems, escala y notas de prueba; no repetir sufijo. La prueba valida casos de fundamental, estados, cero/ausencia y división por cero; no usa interfaz docente ni cubre todas las reglas. Véase `docs/native-formula-research.md`. No utilizar en producción.


## Fundamentales y relaciones compartidas 0.5.19

Pruebas unitarias: marcas válidas e inválidas, SI por relación, instrumento combinado, peso cero, migración de GF-CONFIG 3/revisión 1 a 4/revisión 2, cero real, ausencia, fundamental aprobada, suspensa y pendiente, media aprobada con fundamental suspensa y media suspensa con fundamental aprobada. Para navegador local, preparar `GRADEFLOW_FIXTURE_SUFFIX=N ./dev/seed-categories.sh`, copiar `dev/seed-fundamental.php` al contenedor web y ejecutarlo como `www-data` con el mismo sufijo; crea en el curso vacío nuevo categorías, configuración, escala, controles y notas sintéticas. Ejecutar `GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-fundamental-ra.cjs` y `dev/check-fundamental-save.cjs` con `NODE_PATH` y `GRADEFLOW_CHROMIUM`. El segundo modifica y restaura la marca en la fixture; no repetir simultáneamente con otras pruebas sobre ese curso.

`dev/check-fundamental-import.cjs` con un curso parcial sintético docente y las dos plantillas locales comprueba seis marcas en Sistemas y tres relaciones de peso cero en Programación en borrador, sin guardar. En esta iteración ambos controles y la vista RA pasaron en Chromium local; una prueba antigua sobre GF-VINCULOS no era aplicable al modelo existente de ese curso. No se han probado escrituras o fórmulas en Aules ni se ha implementado reimportación.


## Presencia de nota en fórmulas nativas

Con Docker activo y un sufijo libre, `GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-presence-reference.cjs` crea un curso sintético nuevo, compara 16 casos de fórmulas Moodle con el evaluador real y comprueba recálculo y exclusión de auxiliares en una agregación concreta. Para las variantes, copiar `dev/check-presence-formula.php` al contenedor web y ejecutarlo como `www-data`, con sufijo nuevo: `GRADEFLOW_INPUT_TYPE=manual` o `category`, `GRADEFLOW_TEST_OVERRIDE=1` para reproducir una sobrescritura obsoleta, y `GRADEFLOW_EXPERIMENT_DIVZERO=1` para reproducir dos ítems pendientes de recálculo. Esta última fixture queda deliberadamente inconsistente; usar solo un curso sintético nuevo. No repetir sufijos ni ejecutar en producción.

`GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-presence-teacher.cjs` usa el docente sintético del curso de presencia ya creado, verifica acceso al libro y al formulario; `GRADEFLOW_TEST_SAVE=1` vuelve a guardar la fórmula existente y la relee. `GRADEFLOW_EXPECT_OVERRIDE=1` verifica que la celda sobrescrita es visible en el calificador del curso preparado para esa prueba. Requiere `NODE_PATH` y `GRADEFLOW_CHROMIUM`. Resultados y limitaciones en `docs/native-presence-experiment.md`.

Para el ciclo de error y recuperación, copiar `dev/check-null-recovery.php` y `dev/repair-null-recovery.php` al contenedor web y ejecutar el primero como `www-data` con un `GRADEFLOW_FIXTURE_SUFFIX=N` nuevo. Sin opciones, crea el curso sintético, provoca la división por cero, verifica recálculo pendiente y recupera las notas. Para observar el estado intermedio, añadir `GRADEFLOW_LEAVE_ERROR=1`: la fixture queda con un error deliberado. Ejecutar `GRADEFLOW_PHASE=error GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-null-teacher.cjs` con las variables de Chromium/Playwright; después ejecutar el segundo PHP con el mismo sufijo y repetir el navegador con `GRADEFLOW_PHASE=recovered`. El docente solo consulta; el PHP modifica notas sintéticas y crea un curso nuevo. No repetir sufijo ni ejecutar fuera del laboratorio.


## Fórmulas locales multi-RA

Con el laboratorio activo y un sufijo libre, `GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-multira-reference.cjs` crea un curso sintético nuevo y compara 20 casos de fórmulas Moodle con las funciones reales de GradeFlow, con tres RA, instrumentos compartidos y fundamentales de peso cero. Se generan ítems y notas mediante la API local; no repetir sufijo ni ejecutar en producción. `GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-multira-teacher.cjs` comprueba acceso al formulario de una fórmula; con `GRADEFLOW_TEST_SAVE=1` guarda y relee la fórmula existente en esa fixture. Requiere `NODE_PATH` y `GRADEFLOW_CHROMIUM`. Para resultados, límites y qué no se ha certificado, consultar `docs/multira-formula-experiment.md`.

La fixture incluye dos fundamentales simultáneas en RA2, una suspensa y otra finalizada sin nota, y comprueba el límite de ese RA por separado para que otros RA no oculten una discrepancia. Las fórmulas siguen siendo experimentales y el indicador de validez separado sigue siendo imprescindible.


## Claridad de fundamentales e integridad experimental 0.5.20

`dev/check-fundamental-ra.cjs` comprueba en Chromium que al desplegar RA1 se identifica la relación fundamental y al desplegar RA2 no se atribuye esa marca al mismo instrumento compartido sin ser fundamental en ese RA. Requiere preparar una fixture nueva con la versión actual de `dev/seed-fundamental.php`; no usar una fixture antigua que no tenga RA2.

Para investigar integridad, crear primero un curso sintético nuevo con `GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-multira-reference.cjs`. Copiar `dev/formula-integrity.php` y `dev/check-formula-integrity.php` al contenedor web como `/tmp/gradeflow-formula-integrity.php` y `/tmp/gradeflow-check-formula-integrity.php`, y ejecutar el segundo como `www-data` con el mismo sufijo. La prueba **modifica y restaura** fórmulas y metadatos, crea y elimina un duplicado temporal, y cambia una nota sintética que permanece modificada. Con `GRADEFLOW_LEAVE_EXCEPTIONS=1` deja una sobrescritura y bloqueo para que `GRADEFLOW_EXPECT_EXCEPTIONS=1 node dev/check-multira-teacher.cjs` los compruebe en Chromium. Usar exclusivamente fixtures nuevas, no repetir sobre un curso no revisado y nunca ejecutar en producción. La inspección PHP es experimental y no está integrada en la extensión; el informe detalla sus limitaciones.

Con esa misma fixture preparada con `GRADEFLOW_LEAVE_EXCEPTIONS=1`, ejecutar `GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-formula-pagination.cjs` con `NODE_PATH` y `GRADEFLOW_CHROMIUM`. El docente sintético recorre cuatro páginas de cinco alumnos y comprueba que la sobrescritura aparece en una sola página. Moodle guarda la preferencia de paginación para ese docente local. El test no modifica notas; las excepciones preparadas permanecen en la fixture.

Para el caso de grupos, partir de otra fixture multi-RA nueva y ejecutar la auditoría con `GRADEFLOW_LEAVE_EXCEPTIONS=1`. Copiar `dev/seed-formula-groups.php` al contenedor web y ejecutarlo como `www-data` con el mismo sufijo: crea dos grupos, activa grupos separados, asigna docente y alumnado y prohíbe expresamente `moodle/site:accessallgroups` al rol docente en ese curso sintético. El alumno con la sobrescritura queda fuera del grupo docente. Ejecutar `GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-formula-groups.cjs` con las variables de Chromium/Playwright; comprueba las páginas y la opción de todos los alumnos accesibles. Se modifica la preferencia de paginación del docente sintético. Solo para fixtures nuevas del laboratorio; no ejecutar en cursos reales.

Para contrastar los ajustes visibles con el permiso efectivo, con esa fixture ejecutar `GRADEFLOW_PHASE=restricted GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-coverage-evidence.cjs`. Copiar `dev/allow-formula-groups.php` al contenedor web y ejecutarlo como `www-data` con ese sufijo: cambia el permiso del rol docente **solo en el curso sintético** y deja los grupos y notas intactos. Ejecutar después el mismo test con `GRADEFLOW_PHASE=allowed`. Ambas fases verifican en el formulario docente grupos separados forzados; la primera observa 19 alumnos sin excepción y la segunda 20 con excepción. El script PHP deja el permiso ampliado en esa fixture; la prueba de navegador cambia la preferencia de paginación. No usar fuera del laboratorio.

## Fundamentales simultáneas 0.5.21

En un curso local sintético, marcar como finalizadas dos fundamentales del mismo RA, una con nota inferior a 5 y otra sin nota comparable, incluida una relación de peso cero. La vista debe mostrar ambas incidencias y mantener la nota del módulo como orientativa; el límite opcional no debe aplicarse por ese RA. Repetir con fundamentales en RA distintos, con cero real y con la segunda pendiente. Añadir la nota que falta y comprobar que el RA completo vuelve a activar el límite cuando corresponda. Ninguna de estas comprobaciones debe modificar el total oficial.

Para repetir el caso del mismo RA en Chromium, crear una fixture nueva con `GRADEFLOW_FIXTURE_SUFFIX=N ./dev/seed-categories.sh`, copiar `dev/seed-fundamental.php` y `dev/seed-simultaneous-fundamentals.php` al contenedor web y ejecutar el primero como `www-data` con el mismo sufijo. Ejecutar el segundo con `GRADEFLOW_PHASE=prepare` y ese sufijo: añade una fundamental de peso cero finalizada sin nota y activa el límite en la configuración sintética. Reconstruir la extensión local y ejecutar `GRADEFLOW_PHASE=prepare GRADEFLOW_FIXTURE_SUFFIX=N node dev/check-simultaneous-fundamentals.cjs` con `NODE_PATH` y `GRADEFLOW_CHROMIUM`. A continuación ejecutar el PHP con `GRADEFLOW_PHASE=resolve` para poner un cero en la actividad sintética, y repetir el programa de navegador con `GRADEFLOW_PHASE=resolve`. Ambos pasos del PHP escriben únicamente en la fixture; no repetir la preparación ni usar fuera del laboratorio. El test docente es de solo lectura y cubre el mismo RA; los casos de RA distintos y pendiente están cubiertos por unitarias.

## Activación en Edge y separación de variantes

Con el laboratorio activo, una fixture docente `GF-CREATE-EMPTYN` existente y la variante local regenerada, ejecutar `GRADEFLOW_FIXTURE_SUFFIX=N GRADEFLOW_EDGE=/ruta/a/microsoft-edge node dev/check-edge-variants.cjs` con Playwright disponible en `NODE_PATH`. En perfiles temporales distintos, comprueba que la variante local muestra y activa el botón en el informe y que la variante de distribución no lo inyecta en localhost. Solo accede al laboratorio y no modifica notas. Se ejecutó con Microsoft Edge 158.0.4370.61 en Linux; no certifica la instalación del usuario ni el DOM de Aules.

## Paquetes automáticos

`./dev/package-artifacts.sh /ruta/nueva/de/salida` requiere una extensión sin cambios locales respecto al commit. Produce ZIP y SHA-256 separados en `aules/` y `local/`, comprueba sus archivos, versiones y orígenes, y se detiene si ya existen los paquetes. Los ZIP tienen `manifest.json` en la raíz y no incluyen `dev/local`. GitHub Actions ejecuta este script solo después de pasar las unitarias; los resultados se descargan como artefactos independientes de esa ejecución. No publica releases ni realiza pruebas en Aules.

El workflow separado `publish-beta.yml` se ejecuta en pushes a `main` o manualmente en esa rama. Si ya existe `vVERSIÓN-beta`, termina sin modificarla; si no existe, comprueba sintaxis y unitarias, exige manifest coherente y entrada versionada del changelog, empaqueta únicamente `extension/` y publica una prerelease con ZIP y SHA-256. Comprueba de nuevo la etiqueta y que `main` no haya avanzado antes de publicar. Si una publicación queda incompleta, revisar su estado y etiqueta manualmente antes de actuar; no reintentar a ciegas ni sustituir archivos. El workflow histórico de 0.3.0 se retiró por estar obsoleto. No se prueba ni modifica Aules.
