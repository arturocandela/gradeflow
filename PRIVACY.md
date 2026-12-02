# Privacidad

GradeFlow actúa en el navegador sobre el informe del calificador de Aules. No solicita credenciales ni implementa un backend. El permiso storage se utiliza para preferencias de presentación (modos visuales y colores), no para nombres, correos, identificadores o notas. Los datos que muestra Moodle se procesan temporalmente en su DOM. El botón de copia de correo, si se utiliza, escribe la dirección en el portapapeles del sistema a petición del usuario; debe utilizarse de acuerdo con las políticas del centro. No se realizan peticiones de red propias ni se incluye telemetría. Las acciones nativas de Moodle conservan su funcionamiento, incluido cualquier envío que el usuario confirme en Moodle.

La extensión no garantiza por sí sola el cumplimiento de la normativa ni constituye autorización institucional. Para comunicar incidencias, utilizar datos sintéticos y nunca compartir HTML autenticado, capturas con notas, identificadores, direcciones o claves de sesión.

Desde beta 3, la configuración curricular voluntaria también guarda la clave técnica del curso (origen, ruta e ID de curso), códigos SA/RA/instrumento y pesos. No almacena identificadores de estudiantes ni sus notas. Puede borrarse desde Modelo RA.

Beta 3.1 guarda también los identificadores técnicos de elementos de calificación seleccionados explícitamente; no guarda sus títulos ni valores de alumnado.

Beta 3.3 genera una vista temporal de nombres y valores numéricos ya presentes en el informe autorizado, sin correos ni persistencia. El contenido se retira al cerrar la vista. No se exportan datos ni se realizan peticiones externas.

Beta 3.4 abre XLSX localmente en memoria. Analiza el XML de la hoja de estructura y las cadenas compartidas; solo extrae filas 1, 3, 4 y 5. No conserva el archivo ni lee valores de filas de alumnado para el modelo. No ejecuta fórmulas ni macros ni realiza solicitudes de red.

Beta 3.7 conserva temporalmente en sessionStorage el contador de preparación, hora de inicio e IDs técnicos de categorías ya procesadas, sin URLs, claves de sesión ni datos de estudiantes. Se elimina al terminar o detectar un error. La preparación usa únicamente las acciones nativas de presentación del informe tras consentimiento; no modifica calificaciones.
