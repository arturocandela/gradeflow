# GradeFlow

> A better gradebook experience for Moodle.

GradeFlow es un proyecto de extensión de navegador para mejorar la experiencia de evaluación en Moodle, con especial atención a Aules y a la Formación Profesional. Moodle sigue siendo la única fuente de verdad de las calificaciones oficiales.

**Estado:** v0.2.19, prototipo visual experimental. Pendiente de validación en Aules real.

## Objetivos

- Profesorado: cuaderno profesional con cabeceras fijas, filtros, categorías, navegación por teclado y edición segura.
- Alumnado: presentación comprensible de sus propias calificaciones publicadas, progreso y resultados de aprendizaje (RA).
- Evaluación: visualizar ponderaciones y facilitar la configuración de fórmulas sin sustituir el cálculo oficial de Moodle.
- Privacidad: no mantener un cuaderno paralelo ni transferir datos del alumnado a terceros.

## Principios y restricciones

- Procesamiento local y temporal en memoria; ninguna persistencia de nombres, identificadores, calificaciones o credenciales fuera de Moodle.
- Sin backend externo, telemetría, publicidad ni servicios de IA externos.
- Solo preferencias visuales no personales en almacenamiento de extensión.
- Respetar permisos, visibilidad, bloqueos, escalas y calificaciones calculadas de Moodle. No acceder a notas ocultas ni elevar privilegios.
- Escrituras únicamente mediante mecanismos autorizados de Moodle, con confirmación, validación y comprobación posterior.
- Fallar de forma segura ante cambios de versión, sesión caducada o estructuras desconocidas.
- Sin importación ni exportación de notas del alumnado como objetivo del proyecto.
- Revisar la autorización institucional y la normativa aplicable antes de usar datos reales. El diseño local no garantiza por sí solo el cumplimiento normativo.

## Arquitectura propuesta

Una extensión compartida para profesorado y alumnado, con adaptadores para Moodle y Aules. Manifest V3, TypeScript y Vite son candidatos iniciales; React y Tabulator se evaluarán según las necesidades de interfaz.

```text
src/
  core/           # Modelos y contratos
  adapters/       # Integración Moodle / Aules
  teacher/        # Cuaderno docente
  student/        # Vista de progreso
  calculations/   # Validación y simulación
  importers/      # Futuro traductor de fórmulas
  ui/             # Componentes comunes
tests/            # Fixtures sintéticas y pruebas
docs/             # Arquitectura, privacidad y compatibilidad
```

Esta estructura es orientativa; los directorios se crearán cuando tengan implementación.

## Roadmap

| Versión | Alcance |
| --- | --- |
| 0.1 | Prototipo de solo lectura: mejorar la tabla nativa, cabeceras fijas, colores accesibles y retorno a Moodle. |
| 0.2 | Filtros, búsquedas, categorías plegables y preferencias visuales. |
| 0.3 | Edición segura y navegación de celdas, reutilizando operaciones nativas autorizadas. |
| 0.4 | Estadísticas y evaluación por RA, sin asumir reglas universales de evaluación. |
| 0.5 | Interfaz de alumnado, limitada a información ya visible para el usuario. |
| 0.6 | Simulaciones locales claramente diferenciadas de las notas oficiales, si las reglas disponibles permiten resultados fiables. |
| 0.7 | Editor visual de fórmulas y ponderaciones de Moodle. |
| 0.8 | Compatibilidad, accesibilidad y revisión de seguridad. |
| 0.9 | Importación de plantillas Excel con estructuras y fórmulas de evaluación, sin datos reales de alumnado. |
| 1.0 | Versión estable tras validación técnica e institucional. |

### Importación de fórmulas (fase final)

Interpretar plantillas XLSX sin datos personales, relacionar referencias de celdas con identificadores de elementos de Moodle, traducir únicamente funciones compatibles y mostrar una previsualización. Las fórmulas no soportadas se rechazarán de forma explícita. No ejecutar macros ni fórmulas externas ni importar valores como calificaciones. Comparar resultados con casos sintéticos, incluyendo límites y valores ausentes, antes de permitir cualquier cambio confirmado.

## Primer hito

- Inspeccionar el libro de calificaciones y el informe de usuario de una instalación de prueba representativa.
- Identificar la versión, el tema y los selectores disponibles sin recopilar información real del alumnado.
- Crear fixtures sintéticas y un prototipo de solo lectura con permisos mínimos.
- Comprobar que no hay peticiones a terceros, persistencia de datos personales ni modificaciones de notas.
- Documentar instalación de desarrollo, compatibilidad y mecanismo de desactivación.

## Referencias

- [Moodle: Gradebook](https://docs.moodle.org/en/Gradebook)
- [Moodle: Grade calculations](https://docs.moodle.org/en/Grade_calculations)
- [Chrome: Content scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts)
- [Chrome: Permissions](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions)
- [Tabulator](https://tabulator.info/)
- [SheetJS](https://docs.sheetjs.com/)

## Licencia y contribuciones

Se pretende publicar como software libre. La licencia concreta queda pendiente de elección por el titular del repositorio. No adjuntar capturas, HTML, registros ni hojas de cálculo con datos reales de alumnado a incidencias o contribuciones.

## Instalación del prototipo

Clonar el repositorio, abrir `chrome://extensions` o `edge://extensions`, activar el modo desarrollador y cargar la carpeta `extension` como extensión descomprimida. Abrir el informe del calificador de Aules y pulsar GradeFlow. No requiere compilación. Véase [guía de pruebas](docs/testing.md).

La v0.2 incorpora búsqueda por nombre, filtros basados en indicadores nativos y navegación a categorías. Los filtros solo afectan a las filas cargadas en la página, no a las notas ni a los cálculos del curso. No se pliegan todavía columnas ni se guardan búsquedas.

La v0.2.1 reduce la barra a una línea cuando hay espacio y relega los filtros locales a un desplegable. Si se reconoce un formulario nativo de grupos del calificador, se integra sin alterar sus opciones, acción ni permisos; si no, se conserva la interfaz nativa.

La v0.2.2 añade ocultación reversible del correo, enfoque de categorías y ampliación del área de trabajo. Solo se modifican columnas si la geometría de la tabla es verificable; el plegado independiente de varias categorías queda pendiente.

## Prioridad de producto revisada

Antes de la edición profesional: consolidar interfaz limpia de consulta, vistas por grupo, actividades y categorías, y diseñar una vista por resultados de aprendizaje (RA). No asumir que una categoría Moodle equivale a un RA. Véase [diseño de vistas](docs/views.md). La traducción de fórmulas Excel sigue reservada para la fase final.

La v0.2.4 incorpora preferencias visuales temporales: colores de cabeceras SA/RA, identificación de códigos y abreviación de enlaces de encabezado reconocidos. No cambia nombres oficiales, relaciones ni calificaciones. Los encabezados desconocidos se conservan.

La v0.2.5 añade tintes de columna, totales compactos y guardado local explícito de tres preferencias visuales. La ocultación experimental de subtotales coincidentes es opcional, solo para la página actual, y exige coincidencia de las notas visibles. No se guardan datos del alumnado.

La v0.2.6 oculta por defecto el correo al activar GradeFlow y permite copiarlo mediante un botón junto al nombre, visible al pasar el puntero o al enfocar con teclado. Solo utiliza la columna nativa disponible, sin consultas ni persistencia de direcciones. Si no se reconoce la tabla, conserva la vista nativa.

La v0.2.7 integra la activación en la navegación terciaria cuando se reconoce, simplifica iconos de calificación y compacta totales. Los subtotales de instrumentos con una sola actividad se ocultan únicamente si las notas visibles y sus estados coinciden en todas las filas cargadas. Se conserva el acceso a acciones y comentarios originales.

La v0.2.8 destaca en negrita los totales SA/RA y oculta por defecto subtotales de instrumentos con una única actividad identificable, independientemente de los valores o colores mostrados. Los totales originales se recuperan desde Vista. En edición se conservan los subtotales.

La v0.2.9 suaviza los colores por nivel, elimina las franjas superiores y de estado propias de GradeFlow, integra huecos de cabecera reconocidos y añade colores opcionales por tipo de instrumento (PO, AA, AP, PI, AF y AR). Los encabezados de actividades sin código también se compactan si contienen los elementos de título de Moodle. Se guardan exclusivamente preferencias de presentación.

La v0.2.10 conserva la línea superior de color únicamente en las categorías principales SA/RA, elimina las líneas superiores de subcategorías y actividades y colorea la separación lateral del total con el color de su bloque.

La v0.2.11 elimina ambos bordes de las separaciones horizontales internas de las cabeceras y conserva el acento superior de SA/RA mediante una sombra interior.

La v0.2.12 integra acciones nativas en las notas y cabeceras reconocidas, conserva la navegación de enlaces de actividades (el fondo de la cabecera abre sus acciones) y recupera el símbolo x̄ de los totales. No sustituye los menús originales.

La v0.2.13 unifica el tinte de la cabecera del total con el de la SA/RA y permite abrir su menú nativo pulsando x̄ cuando se identifica un único disparador. La alineación vertical es experimental y no altera la geometría de Moodle.

La v0.2.14 coloca el símbolo del total en la celda vacía inmediatamente superior cuando la geometría y un único disparador nativo permiten hacerlo, manteniendo el menú original en su celda.

La v0.2.15 utiliza el mismo fondo compuesto para la SA/RA, los huecos asociados y el total, independientemente de los fondos nativos subyacentes.

La v0.2.16 corrige la doble capa de color en la celda superior del total.

La v0.2.17 aprovecha el ancho de las cabeceras principales y centra verticalmente los valores de calificación, conservando su alineación derecha. Los menús nativos solo se ocultan cuando se reconoce un disparador inequívoco.

La v0.2.18 prolonga el separador de SA/RA por las cabeceras reconocidas y centra verticalmente los nombres del alumnado. La capitalización de nombres es exclusivamente visual y reversible.

La v0.2.19 permite resaltar una fila de alumnado mediante un selector circular a la izquierda del nombre. La selección es temporal y exclusiva; no altera calificaciones ni persiste identificadores.
