# GradeFlow

> A better gradebook experience for Moodle.

**Rama de desarrollo: 0.5.x (pre-1.0, en desarrollo).** Extensión para Chrome y Edge orientada a mejorar el informe del calificador de Aules. Moodle sigue siendo la única fuente de calificaciones oficiales.

## Funciones disponibles

- Tabla compacta y colores por SA/RA e instrumento, con totales destacados.
- Ocultación visual reversible de correo y subtotales de una actividad.
- Resaltado de una fila y nombres centrados y formateados visualmente.
- Navegación y enfoque por categoría, filtros opcionales y modo ampliado.
- Integración de grupos y menús nativos cuando se reconoce su estructura.
- Preferencias visuales locales, sin servicios externos.

## Instalación

Descargar el ZIP de la [página de versiones](https://github.com/arturocandela/gradeflow/releases), descomprimirlo, abrir `chrome://extensions` o `edge://extensions`, activar el modo desarrollador y cargar la carpeta que contiene manifest.json mediante «Cargar extensión descomprimida». También se puede clonar el repositorio y cargar directamente extension/. No requiere compilación. Abrir el informe del calificador de Aules y pulsar Activar GradeFlow. Para recuperar la vista original, pulsar Volver a Moodle. 

La carpeta `extension/` es la variante para Aules; `dev/build/extension/` es una variante distinta, limitada a `http://localhost:8282` y destinada solo al laboratorio con datos sintéticos. No se activará en Aules. Tras regenerarla con `node dev/build-dev.cjs`, recargarla en el administrador de extensiones y actualizar la página del calificador. El botón aparece dentro del informe del calificador, no en la portada del curso ni en el menú de extensiones.

Si no aparece el botón en Edge, comprobar en `edge://extensions` que la variante correcta está activada y que los permisos de acceso permiten el sitio correspondiente; después recargar el calificador. En ventanas InPrivate hay que habilitar expresamente el acceso de la extensión si se desea usarla allí. Véanse las [instrucciones de Microsoft para permisos de extensiones](https://support.microsoft.com/es-es/edge/change-site-access-permissions-for-extensions-in-microsoft-edge). No enviar capturas o HTML del calificador con datos reales al solicitar ayuda.

En cada push o pull request, [GitHub Actions](https://github.com/arturocandela/gradeflow/actions/workflows/test.yml) ejecuta las pruebas y, si pasan, genera los artefactos `gradeflow-aules` y `gradeflow-laboratorio-local`. Entra en la ejecución y descarga el artefacto correspondiente: contiene el ZIP de la extensión y su SHA-256. Descomprime primero el artefacto y luego el ZIP interior; carga en Edge o Chrome la carpeta que contiene `manifest.json`. Los artefactos de Actions son compilaciones de desarrollo, no una publicación estable; su descarga requiere acceso a la ejecución y están sujetos a la retención de GitHub. La variante local funciona solo con el laboratorio descrito en [dev/README.md](dev/README.md).

Al actualizar `main`, si la versión del manifest todavía no tiene una etiqueta beta y las pruebas pasan, GitHub Actions publica automáticamente en [Releases](https://github.com/arturocandela/gradeflow/releases) una **beta** para Aules con su ZIP y SHA-256. Los cambios que conservan la misma versión no sustituyen esa beta: para publicar otra es necesario incrementar la versión y documentarla en el changelog. El paquete del laboratorio sigue disponible solo como artefacto de Actions.

## Seguridad y alcance

Esta beta modifica la presentación, no calcula ni guarda notas por su cuenta. Los menús y enlaces originales pueden realizar las acciones habituales de Moodle si el usuario las utiliza. El comportamiento depende de la estructura del informe y de su tema. Los subtotales ocultos pueden diferir de sus actividades: utilizar Vista → Totales originales para comprobarlos. La x̄ identifica un total, no necesariamente una media aritmética. Los colores por código son pistas visuales, no relaciones oficiales de evaluación.

Se requiere autorización institucional antes del uso con datos reales. Consultar [privacidad](PRIVACY.md), [pruebas](docs/testing.md) y [cambios](CHANGELOG.md). No adjuntar datos reales a incidencias. Se ha probado iterativamente una instalación de Aules; la compatibilidad con otras configuraciones no está certificada.

## Hoja de ruta

| Fase | Objetivo |
| --- | --- |
| Beta 1 | Consolidar presentación y usabilidad |
| Beta 2 | Columnas, grupos y categorías plegables |
| Beta 3 | Edición profesional mediante operaciones nativas autorizadas |
| Beta 4 | Estadísticas y resultados de aprendizaje |
| Beta 5 | Vista de alumnado limitada a notas publicadas |
| Beta 6 | Simuladores y editor visual de fórmulas |
| Beta 7 | Importación de estructuras y fórmulas Excel sin datos personales |
| 1.0 | Validación técnica e institucional |

No se pretende importar ni exportar calificaciones del alumnado. Las fórmulas Excel incompatibles se rechazarán explícitamente.

## Desarrollo

JavaScript y CSS nativos, Manifest V3, sin dependencias de ejecución. Ejecutar `node --test tests/core.test.cjs` y `node --check extension/src/content.js`. Las fixtures contienen datos inventados. Las pruebas unitarias no sustituyen las pruebas de integración.

## Licencia

La elección de licencia queda pendiente de confirmación del titular. Hasta entonces no se concede una licencia de redistribución o modificación por el mero hecho de que el repositorio sea público.

## Referencias

- [Moodle Gradebook](https://docs.moodle.org/en/Gradebook)
- [Chrome content scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts)

La beta 2 inicia la interpretación estructural de categorías bajo encabezados SA/RA reconocidos. No es todavía un modelo genérico de toda organización Moodle. La relación curricular entre actividades y RA deberá ser explícita.

El plegado independiente de SA/RA está disponible cuando se reconoce su total nativo visible. No modifica calificaciones ni persiste el estado.

## Modelo curricular (beta 3)

Vista → Modelo RA permite introducir relaciones explícitas SA–RA–instrumento con pesos absolutos del módulo. Se guardan únicamente códigos y pesos por curso en almacenamiento local. Se pueden vincular manualmente elementos Moodle con identificador estable reconocido. No se calculan notas. Véase docs/curriculum.md.

El modelo curricular dispone de un editor tabular y un modo de texto alternativo, con validación en directo y guardado explícito.

Vista → Vista por RA muestra una instantánea de solo lectura de los instrumentos vinculados, agrupados por RA. Las estimaciones locales se identifican con asterisco y solo aparecen con todas las notas numéricas y escala 0–10 explícita. No sustituye a la nota oficial.

Importar Excel: lectura local de la plantilla Formació en Centre, revisión individual de discrepancias y carga en borrador. Nunca modifica Moodle.

Desde beta 3.6 solo se vinculan totales nativos de categorías. Los vínculos previos deben confirmarse de nuevo; se conserva el modelo curricular.

Al activar GradeFlow, primero verifica el modo nativo de todas las categorías. Si es necesario, solicita autorización para mostrar calificaciones y totales mediante acciones nativas, antes de cualquier transformación visual. Las preferencias de presentación nativas pueden permanecer después de desactivar GradeFlow. No modifica la visibilidad del alumnado ni las notas.

### Pendiente: portabilidad JSON
Exportar e importar configuración local JSON versionada (modelo curricular, preferencias y vínculos), sin notas ni datos personales. Validar esquema y confirmar individualmente vínculos al cambiar de curso; nunca reutilizar IDs de otro curso sin revisión. No implementado todavía.

Beta 3.9 integra la vista RA en el informe, con columnas plegables y progreso comparable. El docente puede confirmar explícitamente una escala 0–10 si faltan metadatos; se revoca al cambiar modelo o vínculos. La nota provisional no es oficial.

Beta 3.10: escala 0–10 por defecto cuando no hay metadatos. Puede desactivarse por curso; los metadatos explícitos incompatibles prevalecen.

Beta 3.11: la nota provisional se presenta como entero, truncando valores entre 4 inclusive y 5 exclusivo; en los demás casos se redondea al entero más próximo. Los RA conservan dos decimales. Peso calificado no equivale a evaluación finalizada.

Beta 3.12: Vista → Control de evaluación inicia un asistente de diagnóstico de la categoría GradeFlow y los ítems GF- por instrumento. No crea elementos ni modifica Moodle. Verificación de escala y exclusión de agregaciones pendiente.

Beta 3.13: el asistente abre formularios nativos y permite rellenarlos. Reutiliza No hecho / Hecho. Guardar cambios sigue siendo una acción del docente. No modifica agregaciones ni pesos; comprobar la exclusión de GradeFlow antes de calificar.

Beta 3.14: el botón Crear categoría GradeFlow envía el formulario nativo con sus valores predeterminados, comprueba previamente que no existe y verifica después el resultado. Los ítems siguen requiriendo guardado manual. No modifica pesos ni agregaciones existentes.

Beta 3.15: creación secuencial de ítems GF con confirmación, comprobación del calificador actualizado y verificación de escala. No asigna estados ni modifica ponderaciones. Requiere que GradeFlow esté desplegada.

Beta 3.21: Vista RA lee estados individuales Hecho / No hecho y muestra Peso evaluado. La edición de estados desde GradeFlow está pendiente; las notas provisionales mantienen su cálculo anterior.

Beta 3.22: Finalizar evaluación permite preparar conjuntamente los estados de una categoría desde Vista Simple, con excepciones individuales y guardado nativo. Solo página actual; no modifica notas reales.

Beta 3.25: las estimaciones RA y provisional se calculan sobre instrumentos explícitamente finalizados (Hecho), sin tratar ausencias como cero. No modifica Moodle.

Beta 0.4.0-beta.1: progreso conjunto y nota orientativa normalizada por peso evaluado. No se aplica aún el límite por RA suspenso.

0.4.0-beta.2: Vista → Configuración en Moodle permite crear y comprobar una copia de la configuración local en GF-CONFIG. La copia todavía no es la fuente activa; no se sobrescribe automáticamente.

0.4.0-beta.4: si existe GF-CONFIG válido, se usa como fuente principal y los cambios se guardan en Moodle. Recargar para obtener cambios de otros navegadores. La copia local anterior se conserva y solo se usa cuando se confirma ausencia de GF-CONFIG; errores de lectura no activan una copia antigua silenciosamente.

0.4.0-beta.5: Vista → Reglas de evaluación permite activar el límite de 4 por RA finalizado y suspenso. Se guarda en Moodle; no modifica calificaciones oficiales.

## Historial de cambios

Consulta [CHANGELOG.md](CHANGELOG.md) y las [normas de mantenimiento](docs/changelog.md).

0.4.0-beta.6: Vista → Copias JSON permite exportar GF-CONFIG e importar una copia validada con revisión de vínculos. No exporta notas ni estados individuales. La categoría GradeFlow debe existir en destino.

0.4.0-beta.7: el indicador Moodle abre el diagnóstico de configuración y ofrece actualizar el formato si procede. La comparación local no realiza sincronización automática.

0.4.0-beta.8: Moodle es la única persistencia de configuración. Para un curso nuevo crea GradeFlow desde Control de evaluación y guarda un modelo RA válido, o importa una copia JSON. Si todavía tienes un curso únicamente local, usa beta.7 para trasladarlo antes de actualizar. No se elimina físicamente el almacenamiento histórico; esta versión deja de acceder a él.

0.4.0-beta.9: gestión experimental de estados en el asistente, con alternativa Vista Simple nativa si el formulario no puede verificarse. Recargar tras guardar.

0.4.0-beta.11: se retira el editor experimental de estados. Finalizar evaluación y Definir excepciones guían al profesor a la Vista Simple, donde Moodle gestiona la edición y el guardado. Véase [decisiones de arquitectura](docs/architecture.md) (ADR-001).

0.5.0: Vista → Inicializar GradeFlow permite analizar un Excel sin modificar Moodle. La planificación se pierde al cerrar; Modelo RA conserva el flujo existente de importación y guardado. No se certifica una versión estable por eliminar el sufijo beta.

## Publicar una beta

En GitHub, abrir Actions → Publicar beta de GradeFlow → Run workflow (rama main). El flujo valida JavaScript, ejecuta todos los tests, empaqueta únicamente extension/ con manifest.json en la raíz y publica una prerelease vX.Y.Z-beta con ZIP, SHA-256 y notas del CHANGELOG. No modifica la versión de la extensión. Cada versión se publica una sola vez; incrementar manifest.json, versión interna y CHANGELOG antes de una nueva publicación. No publica automáticamente con cada push.

0.5.2: Vista → Configuración de GradeFlow reúne accesos a configuración del curso. Modelo RA y Moodle comparten el guardado curricular; los asistentes especializados siguen disponibles desde sus pestañas.
