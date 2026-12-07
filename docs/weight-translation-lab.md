# Traducción experimental de pesos del Excel a Moodle

Fecha: 2026-12-07. Esta es una investigación de laboratorio autorizada por el titular, no una funcionalidad de escritura de GradeFlow ni una decisión de aplicar pesos a cursos existentes. El modelo procede de las filas 1, 3, 4 y 5 de «Formació en Centre» del Excel de referencia incluido en `dev/local/`; se ha leído también con el importador real de GradeFlow. Se excluyen pesos cero según ese importador. El libro contiene 15 relaciones, 15 instrumentos, 8 RA y 8 SA, con pesos absolutos que suman 100 %. Este ejemplo no contiene instrumentos compartidos entre RA; ese caso se ensayó con un modelo sintético separado.

## Propuesta para el ejemplo

Los pesos de instrumento de la tabla son absolutos respecto del módulo. En cada SA Moodle puede usar como coeficientes los mismos números de peso absoluto, sin redondear porcentajes relativos: los normaliza al sumar los hijos. A su vez, el coeficiente de la SA es la suma de sus instrumentos. En la prueba se usaron coeficientes enteros en centésimas porcentuales, por ejemplo 400 y 300 para los instrumentos de SA1 y 700 para SA1 en el curso. Esto reproduce las proporciones 4/7 y 3/7 sin truncarlas a dos decimales.

| SA | Peso módulo | Instrumentos: peso absoluto del módulo |
| --- | ---: | --- |
| SA1 | 7 % | PO-Q.1.1.x: 4 %; AP-Q.1.2.x: 3 % |
| SA2 | 13 % | PO-Q.2.1.x: 8 %; AA-Q.2.2.x: 5 % |
| SA3 | 15 % | PO-Q.3.1.x: 9 %; AA-Q.3.2.x: 6 % |
| SA4 | 23 % | PO-Q.4.1.x: 14 %; AA-Q.4.2.x: 9 % |
| SA5 | 15 % | PO-Q.5.1.x: 9 %; AA-Q.5.2.x: 6 % |
| SA6 | 10 % | PO-Q.6.1.x: 6 %; AA-Q.6.2.x: 4 % |
| SA7 | 10 % | PO-Q.7.1.x: 6 %; AP-Q.7.2.x: 4 % |
| SA8 | 7 % | PI-Q.8.1.x: 7 % |

## Comprobación local

En dos cursos sintéticos nuevos de Moodle 5.2 se construyeron mediante la API de preparación del laboratorio la jerarquía SA → categoría de instrumento → ítem manual y la agregación de media ponderada en el curso y cada categoría, con escala 0–10 y exclusión de elementos sin calificar (`aggregateonlygraded=1`). El primer curso utilizó las relaciones reales del Excel. El segundo usó un instrumento sintético compartido entre dos RA de la misma SA: se sumaron sus contribuciones 20 % + 10 % y se asignó una sola vez el coeficiente 30 %. Se matricularon 20 alumnos sintéticos por curso; se asignaron notas y estados deterministas y se comparó cada total Moodle leído de la base con `GradeFlowEvaluation.assessedSummary` para sus instrumentos y estados. Las lecturas y escrituras de estructura se hicieron con la API local, no mediante la interfaz docente ni desde la extensión.

- **Todos los instrumentos finalizados y calificados:** 4/4 alumnos coincidieron en cada modelo con tolerancia de 0,00002 puntos sobre 10, antes del redondeo final.
- **Una SA completa pendiente y sin notas:** 5/5 coincidieron en cada modelo con esta configuración de excluir elementos sin calificar.
- **Un instrumento de una SA pendiente y sin nota:** Moodle y GradeFlow difirieron en 5/5 alumnos por modelo. Diferencia máxima observada: 0,203625 en el Excel y 1,508571 en el modelo sintético compartido. Moodle normaliza dentro de la SA y después entre SA; GradeFlow normaliza directamente por el peso finalizado del módulo.
- **Un instrumento pendiente con nota visible:** en un alumno por modelo también hubo diferencia (0,201875 y 0,612857 puntos). El estado «Hecho/No hecho» de GradeFlow no se comunica al cálculo oficial de Moodle; si Moodle ve la nota la usa.
- **Instrumento marcado finalizado sin nota:** para 5/5 alumnos por modelo GradeFlow no devolvió provisional; Moodle podía devolver un total al excluir el elemento sin calificar. No debe interpretarse la ausencia de provisional como cero.

La prueba no certifica equivalencia con elementos sin calificar incluidos, fórmulas, exclusiones, ponderaciones ya existentes, estados Moodle individuales, otras escalas, reglas de aprobado por RA ni redondeo final de la nota oficial. No se prepararon GF-CONFIG ni controles GF en estos cursos y no se probó la interfaz docente. Un instrumento declarado en más de una SA requiere resolver su ubicación e identidad antes de traducirlo; la prueba lo rechaza, no lo duplica ni distribuye automáticamente. La posición de una categoría no prueba identidad. Tampoco se validaron permisos ni cálculo en Aules.

El resultado corrige una afirmación previa: **los pesos del ejemplo pueden trasladarse para el caso completo**, pero el mismo árbol ponderado y la normalización provisional de GradeFlow no producen siempre el mismo resultado durante una evaluación parcial. Para conseguir coincidencia en esos casos hace falta definir y comprobar un mecanismo que tenga en cuenta estados y normalización por alumno; no cambiar el algoritmo de GradeFlow ni las notas oficiales sin una decisión explícita.
