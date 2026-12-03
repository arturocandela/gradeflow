# Mantenimiento del changelog

- Actualizar `CHANGELOG.md` en cada cambio relevante, antes de cerrar una versión.
- Acumular cambios todavía no versionados bajo `Unreleased`. Al publicar una versión, moverlos a su sección con fecha ISO `AAAA-MM-DD`, más reciente primero, y actualizar los enlaces de comparación.
- Usar las secciones `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed` y `Security` únicamente cuando correspondan.
- Documentar decisiones de cálculo, excepciones, cambios incompatibles y limitaciones relevantes para docentes. No confundir implementación con validación en Aules.
- Mantener la versión del manifest y la etiqueta visible coherentes con la versión documentada. No crear versiones ficticias para cambios de documentación.

Referencia: https://keepachangelog.com/en/1.1.0/
