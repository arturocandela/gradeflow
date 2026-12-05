# Estado de desarrollo y relevo entre agentes

Última actualización: 2026-12-05. Este archivo es el punto de continuidad entre sesiones y herramientas. Revisar Git y el manifest antes de actuar.

## Estado actual

- Versión de extensión: **0.5.9**. Último commit funcional de referencia: `4e464b6ae9f9b396aeb59176e1a891e770d93be9`.
- CI de ese commit: [Tests, ejecución 47495441503](https://github.com/arturocandela/gradeflow/actions/runs/47495441503), finalizada correctamente; 73 pruebas previstas. No se ha comprobado aquí el detalle del recuento en el log.
- Validación real comunicada por el titular: en curso completo, inventario de 29 categorías con jerarquía reconocida; interfaz de tres apartados aceptada; adaptación 0.5.9 no propone nuevas categorías y distingue un instrumento existente sin vinculación.
- Pendiente: restauración/guardado de vínculo y desaparición de avisos de extremo a extremo, identificación de IDs de totales en el inventario nativo (no confundirlos con IDs de categorías), agregaciones y pesos nativos, cursos vacíos/parciales, compatibilidad con jerarquías distintas. No se ha probado la creación de categorías curriculares porque todavía no existe.
- El plan de adaptación es temporal, no se escribe ni se guarda en GF-CONFIG. Se invalida al refrescar inventario o cambiar el modelo relevante. El planificador avanzado aún es un diálogo separado; guardado de apariencia y otros asistentes no están plenamente unificados.

## Siguiente tarea: 0.5.10 — laboratorio local

Acuerdos del titular:
- Conselleria utiliza Moodle **5.2** (dato proporcionado por el titular; subversión y personalizaciones sin confirmar).
- Port local **8282**, URL http://localhost:8282, enlace de puerto previsto `127.0.0.1:8282:80`. No publicar el puerto de la base de datos.
- Trabajar con ChatGPT Work, Claude Code u OpenCode según disponibilidad. Git y estos archivos son el mecanismo de continuidad.

Propuesta técnica a verificar antes de implementar:
- Directorio dev/ con Compose, .env.example sin secretos, .gitignore para datos/credenciales, README, scripts de instalación/seed/reset/build-dev y fixtures sintéticas.
- Moodle 5.2 (MOODLE_502_STABLE o tag exacto compatible), PHP 8.3 como propuesta mínima, PostgreSQL 16, Apache, Boost. Verificar requisitos oficiales y herramientas reales de Moodle antes de fijar imágenes; fijar versiones reproducibles. Referencia: https://github.com/moodlehq/moodle-docker y https://moodledev.io/docs/5.2 .
- Generar variante de desarrollo a directorio no distribuido con permisos únicamente para localhost:8282 y, si hace falta, Aules; no modificar los matches de producción para permitir localhost. Verificar que el ZIP de release no contiene configuración local, fixtures ni secretos.
- Sembrar cursos y usuarios ficticios de forma reproducible, matricularlos y generar categorías/notas mediante mecanismos admitidos por Moodle. Escenarios: vacío, parcial, completo por SA, por RA, por evaluaciones, instrumentos compartidos. Empezar por vacío y parcial. Reset explícito solo del laboratorio, con protección frente a entornos reales.
- Pruebas de integración Playwright como dependencia de desarrollo opcional; empezar por reconocimiento del DOM, persistencia GF-CONFIG, vínculos, inventario y plan. Confirmar diferencias con Aules antes de confiar en identificadores nativos.
- Documentar comandos concretos para levantar, sembrar, cargar extensión y ejecutar pruebas. Validar disponibilidad de Docker y puerto; si falta capacidad de ejecución, declarar lo no probado. No inventar resultados.

**Criterio de aceptación antes de 0.6.0:** laboratorio funcional verificable, extensión local separada, inventario y plan probados con cursos vacío y parcial, sin operaciones sobre Aules real.

## Hoja de ruta

0.5.10 infraestructura local; 0.6.x creación explícita y controlada de categorías ausentes; 0.7.x adaptación de categorías existentes con evaluación del impacto; 0.8.x consolidación; 0.9.x estabilización; 1.0.0 validación técnica e institucional. Numeración orientativa salvo la siguiente etapa acordada.

## Deuda técnica/documental

- README, PRIVACY y secciones históricas de curriculum.md contienen referencias antiguas a almacenamiento local y fases previas. No tratarlas como comportamiento vigente; contrastar código y ADR y corregir las descripciones actuales en una iteración acotada, preservando el historial.
- Revisar workflows de publicación: beta-release.yml contiene referencias fijas a 0.3.0-beta.1; no lanzar sin inspección. Existen dos workflows de beta.
- content.js concentra demasiadas responsabilidades; extraer módulos gradualmente con pruebas, no hacer una reescritura masiva.
- No se ha creado ni ejecutado todavía el laboratorio. Esta actualización incorpora instrucciones y relevo, no cambia versión ni comportamiento de la extensión.
