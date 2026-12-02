# Mente en Juego

Sitio educativo estático bilingüe (español e inglés), creado con HTML, CSS y JavaScript sin dependencias de producción.

## Archivos
- `index.html`: página y diálogos accesibles.
- `styles.css`: diseño responsive, modo enfoque y reducción de movimiento.
- `app.js`: juegos, pistas, voz opcional, pausa y progreso local.
- `favicon.svg`: icono original.

Abre `index.html` en un navegador o sirve la carpeta con un servidor estático. Para GitHub Pages: rama `main`, carpeta raíz `/`.

## Alcance
Cuatro juegos, selector de Pre-K a grado 12 y cinco preguntas por ronda. Se puede practicar cualquier grado. Es una primera colección, no un currículo completo para todas las edades. No es tratamiento para TDAH ni garantiza mejoras clínicas.

No hay cuentas, formularios, anuncios ni analítica. Se guarda progreso y preferencias en localStorage. La lectura depende del soporte del navegador y de las voces instaladas; algunas voces pueden procesarse en línea. El alojamiento puede registrar solicitudes HTTP según las políticas de GitHub.

## Controles
Compatible con teclado: Tab, Enter y Escape para cerrar diálogos. Una respuesta incorrecta da una pista y permite volver a intentar. El modo enfoque oculta decoración y contenido secundario. El temporizador es opcional y solo aparece durante la pausa.

## Actualización: idiomas, grados y ciencias
- Selector Español / English: interfaz, preguntas, pistas y voz por idioma. La elección se conserva localmente.
- Selector Pre-K, Kindergarten y grados 1–12. El progreso previo se mantiene.
- Ciencias como cuarto juego: sentidos, plantas, Tierra, materia, biología, química y física.
- `i18n.js`: traducciones de interfaz; `content.js`: contenido bilingüe y generación de preguntas.
- Matemáticas y lógica avanzan por grado. Lenguaje y ciencias usan siete bandas: Pre-K, K, 1–2, 3–5, 6–8, 9–10 y 11–12. Cada banda incluye cinco retos de lenguaje y cinco de ciencias por idioma. No es alineación certificada con estándares ni un currículo completo. El grado 12 introduce derivadas; los cursos reales varían según escuela.
- Verificación: `node tests/content.cjs`. Comprueba 560 combinaciones de pregunta, idioma, grado y materia, opciones únicas y respuestas matemáticas.
