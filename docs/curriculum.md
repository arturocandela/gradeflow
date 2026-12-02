# Modelo curricular

La jerarquía técnica de Moodle, las SA y los RA son conceptos independientes. Una relación explícita contiene SA, RA, código de instrumento y peso absoluto respecto al módulo. Los pesos se representan como enteros en centésimas de punto porcentual, evitando errores de suma decimal. Un instrumento puede asignarse a varios RA mediante pesos parciales explícitos. No se presupone SA1 = RA1.

El formato inicial de edición es texto separado por punto y coma: SA;RA;instrumento;porcentaje. Ejemplo sintético:
```
SA1;RA2;PO-Q.1.1.x;60
SA1;RA2;AA-Q.1.2.x;40
```

El editor rechaza duplicados por instrumento y RA, códigos no reconocidos, pesos no positivos y sumas distintas de 100%. No representa todavía instrumentos de peso cero ni formación en empresa, criterios, recuperaciones, escalas o reglas de aprobado. No importa archivos ni guarda texto libre. No se incluye la plantilla real de ningún docente. El vínculo con elementos de Moodle deberá confirmarse expresamente en una fase posterior, y la vista RA usará únicamente calificaciones oficiales accesibles. No se desarrollará un registro paralelo.

La configuración se guarda explícitamente en chrome.storage.local, aislada por origen, ruta e ID de curso. No se sincroniza entre dispositivos. No se modifica la configuración de Moodle. Se puede borrar desde el editor.
