# GradeFlow — instrucciones para agentes de desarrollo

Estas instrucciones son comunes para ChatGPT Work/Codex, Claude Code, OpenCode y otros agentes. Se aplican a todo el repositorio. El titular decide el alcance de cada cambio; no interpretar este archivo como autorización para publicar, modificar Aules o realizar tareas futuras.

Para retomar el proyecto, empezar por [la guía de relevo](docs/agent-handoff.md) y contrastarla con `docs/development-status.md` y Git. Existe trabajo experimental sin terminar en la rama remota `handoff/item-impact-wip`; no integrarlo ni publicarlo sin completar su validación.

## Antes de cambiar código

1. Leer este archivo, `docs/development-status.md`, `docs/architecture.md` y la sección reciente de `CHANGELOG.md`. Consultar `docs/testing.md` y los módulos afectados.
2. Comprobar rama, HEAD, estado del árbol de trabajo y versión real de `extension/manifest.json`. No sobrescribir trabajo ajeno, cambios locales ni commits concurrentes. Si la documentación histórica contradice el código actual, explicitar la discrepancia; no reintroducir comportamientos antiguos.
3. Identificar alcance, invariantes, pruebas y criterios de aceptación. Hacer cambios pequeños, verificables y relacionados con la petición. Preferir módulos independientes a seguir ampliando content.js.
4. Si se retoma trabajo de otro agente, usar el estado registrado y comprobarlo contra Git; no depender de memoria de chats, servicios de un proveedor o instrucciones duplicadas.

## Producto y arquitectura

GradeFlow es una extensión Manifest V3 para Chrome/Edge sobre el calificador Moodle/Aules (referencia Moodle 5.2). JavaScript y CSS nativos, sin dependencias de ejecución innecesarias. Moodle es la única fuente oficial de notas y persistencia de configuración. No es un calificador paralelo.

- Persistencia exclusivamente en Moodle: categoría interna GradeFlow y GF-CONFIG (ítem manual Texto), con esquema/revisión versionados y comprobación optimista antes de escribir. No guardar datos personales, notas ni configuración del curso en almacenamiento del navegador. La preparación temporal de presentación ya existente en sessionStorage tiene alcance acotado y no es una configuración persistente.
- Modelo RA explícito: SA, RA, instrumento, peso absoluto del módulo en centésimas de punto porcentual; suma 100%. Un instrumento puede aportar a varios RA. No deducir RA a partir de SA ni pesos de agregación Moodle a partir de pesos absolutos.
- Vincular exclusivamente totales nativos de categorías mediante identidad inequívoca; no actividades ni posiciones de columna. Una ausencia de coincidencia por código no demuestra ausencia real. No confundir ID de categoría con ID de su total. Respetar desvinculaciones explícitas (cadena vacía) y decisiones guardadas; sugerir sin guardar automáticamente.
- Las notas RA son estimaciones, no oficiales. Escala 0–10 por defecto configurable; metadatos explícitos incompatibles prevalecen. Cero es un valor real, no ausencia. El provisional usa pesos de instrumentos finalizados, normalizados por el peso evaluado; si falta una nota comparable de un instrumento finalizado, no inventar resultado. Redondear solo nota final: [4,5) se trunca, resto redondeo al entero más cercano. Regla opcional: RA completamente evaluado y suspenso limita una nota aprobada del módulo a 4; no elevar un suspenso ni aplicar a RA pendientes. No modificar estos algoritmos por un cambio visual.
- Controles GF por instrumento único con escala existente literal No hecho / Hecho; no deducir estado por número o nombre. La modificación de estados del alumnado se realiza mediante interfaz nativa de Moodle (ADR-001).
- Reutilizar antes de crear. No borrar, mover, renombrar, cambiar agregaciones, fórmulas, ponderaciones, notas o visibilidad automáticamente. Cualquier futura escritura de estructura requiere alcance explícito, plan revisado, comprobación fresca de identidad/permisos, mecanismo autorizado, confirmación y lectura posterior. Ante ambigüedad, fallar de forma segura. No reintentar a ciegas si una escritura tiene resultado incierto.
- Mantener GF-CONFIG y controles fuera de la nota oficial; ocultación al alumnado y exclusión de agregación son cuestiones distintas que requieren comprobación. No afirmar que una categoría contenedora garantiza exclusión.

## Interfaz

Interfaz de usuario en castellano, respetar títulos nativos en su idioma. Comunicación con el titular preferentemente en valenciano cuando corresponda.

- Configuración unificada, borrador compartido, guardado explícito. Distinguir origen: Excel, modelo guardado en Moodle, borrador y estructura nativa.
- Engranaje permanente durante uso de GradeFlow; punto rojo discreto cuando una incidencia requiere intervención, no contadores ni ruido en el uso cotidiano. Configuración parcial puede ser normal.
- En la vista RA, acción común «Revisar configuración» para incidencias de configuración. Los diagnósticos concretos van dentro de configuración; no confundir problemas de vínculo con notas ausentes.
- Moodle: Vinculaciones, Estructura, Adaptación. Priorizar pendientes; permitir desplegar correctos. Árbol plegable. Navegación y acciones fijas. Datos técnicos secundarios. Conservar borradores al cambiar de pestaña; confirmar descarte.
- La solución debe indicar el siguiente paso del docente. No añadir asistentes duplicados ni mensajes repetidos por comodidad de implementación.

## Privacidad y seguridad

Usar solo alumnos, notas, cursos y HTML sintéticos en fixtures, logs, capturas, documentación y pruebas. Nunca subir HTML autenticado real, cookies, sesskey, credenciales, correos o calificaciones de alumnos. No telemetría ni servicios externos para datos del calificador. Mantener permisos mínimos; versión de distribución restringida a Aules. Las peticiones nativas autorizadas deben validar origen, curso, ruta y respuesta. No ejecutar pruebas de escritura en Aules de producción. La autorización institucional sigue siendo necesaria para datos reales.

## Pruebas y entrega de cada cambio

- Ejecutar, si el entorno lo permite:
  ```sh
  for f in extension/src/*.js; do node --check "$f" || exit 1; done
  node --test tests/*.test.cjs
  ```
- Añadir pruebas de regresión para cambios funcionales, casos ambiguos, cero/ausencia, vínculos parciales y errores. Las pruebas unitarias no certifican el DOM real ni las escrituras Moodle. No declarar pruebas ejecutadas si solo se han preparado.
- Mantener versión coherente en manifest (version y version_name), constante VERSION del config-store y etiquetas de versión activas; no aumentar revisión de esquema sin una migración justificada. Actualizar CHANGELOG.md con Keep a Changelog; conservar historial. La documentación sin cambios en extensión no exige nueva versión.
- Actualizar docs/testing.md con criterios manuales, docs/architecture.md si cambia una decisión, y docs/development-status.md al terminar cada iteración: versión, commit de referencia (o identificar por mensaje si se genera en el mismo commit), cambios, pruebas reales, pendientes, siguiente tarea y bloqueos. No copiar información personal ni conversaciones.
- Revisar diff y estado final. Commit descriptivo; usar rama/PR o commit directo solo según autorización del titular. No force-push, no publicar beta ni desplegar sin petición expresa. Revisar workflows existentes antes de releases (pueden estar desactualizados).
- Al entregar: explicar qué cambió, qué pruebas se ejecutaron y resultado, qué queda sin verificar, cómo probar y cualquier decisión no solicitada. Si cambia el agente, el repositorio debe bastar para retomar el trabajo.

## Contexto histórico de la próxima etapa acordada

La etapa inicial 0.5.10 preparó Moodle 5.2 local y validó escenarios vacíos y parciales. La creación experimental posterior sigue limitada al laboratorio; consultar `docs/development-status.md` para el estado y las condiciones actuales. Esta sección histórica no autoriza escrituras en Aules.
