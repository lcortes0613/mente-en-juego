# Mente en Juego

[**Abrir la aplicación**](https://lcortes0613.github.io/mente-en-juego/) · Español / English · 7 a 14 años

Elige idioma y dificultad por materia para practicar matemáticas, palabras, lógica o ciencias. Cada ronda tiene cinco retos. Si fallas, puedes usar una pista e intentarlo de nuevo. También puedes explorar el cuerpo humano, practicar idiomas y experimentar con código en Coding City.

Las actividades complementan el aprendizaje. No constituyen un currículo completo ni una evaluación certificada.

## Probar en tu computadora

Desde la raíz del repositorio, con Python 3 instalado, ejecuta:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

En Windows también puedes usar `py -m http.server 8000 --bind 127.0.0.1`. Abre [localhost:8000](http://localhost:8000/). No hace falta compilar la aplicación.

## Navegación

Inicio ofrece cuatro accesos rápidos y la palabra del día. Categorías reúne doce destinos. Las pestañas Materias, Juegos y Mi espacio llevan directamente a los retos, los mundos y el perfil. En Mi espacio puedes crear o cambiar de jugador, consultar el progreso y abrir el portafolio.

Cada carpeta de categoría contiene su propio `index.html` con rutas relativas. Para añadir una página, registra su título y descripción en ambos idiomas en `layout.js`, crea su carpeta y carga únicamente los módulos que necesite. Para probar el progreso entre páginas, usa un mismo servidor y navegador.

## Guía del código

| Área | Archivos en orden de carga | Función |
| --- | --- | --- |
| Interfaz | `layout.js`, `navigation.js`, `styles.css`, `sections.css`, `navigation.css` | Controles comunes, enlaces, estilos y directorio |
| Jugadores | `players.js`, `learning.js` | Perfil activo, palabra del día, registro de respuestas, cuaderno y progreso |
| Actividades | `arcade.js`, `worlds.js`, `creative.js` | Aventuras, mapa y talleres |
| Juegos básicos | `i18n.js`, `content.js`, `app.js` | Traducciones, preguntas, pistas, rondas y progreso |
| Programación | `coding-city-41.js` | Academia de programación |
| Mundos | `subject-worlds-42.js`, `subject-arcade-43.js`, `game-center-44.js` | Talleres, arcade y menú de juegos |
| Programación | `coding-studio-45.js` | Estudio con acceso a la academia |
| Otras actividades | `language-adventures-45.js`, `health-atlas-45.js`, `assessment-center-45.js` | Historias, anatomía y cuestionarios |

Los números identifican módulos activos. Mantén el orden de los scripts en cada `index.html`. El arcade y el centro de juegos amplían `openSubjectWorld42`. El estudio amplía `openCodingCity` y conserva el acceso a las lecciones de la academia.

## Progreso y privacidad

El navegador guarda datos en `localStorage`, entre ellos el idioma (`mente-language`), los perfiles y las rondas básicas (`mente-profiles-v3`). La clave anterior `mente-en-juego-v1` se conserva como origen para la primera migración. Cada módulo también puede guardar avances por separado. No cambies estas claves sin migrar los datos. Borrar los datos del sitio puede eliminar el progreso. El servidor local y GitHub Pages usan almacenamientos separados.

Las lecciones de Python pueden descargar Pyodide 0.27.7 desde jsDelivr en un Web Worker. La lectura en voz alta depende del navegador y algunas voces usan servicios en línea. GitHub Pages y el proveedor de la descarga pueden registrar solicitudes.

### Si ves un aviso de guardado

- Si otra pestaña cambió los perfiles, conserva abierta la que tiene los avances más recientes. Recarga la pestaña desactualizada. Sus cambios pendientes no se combinan.
- Si un registro es ilegible, descarga una copia privada y evita borrar los datos del navegador. La descarga preserva el registro original para revisión, sin repararlo automáticamente.
- Si el navegador no permite guardar, los cambios pueden perderse al salir.

La comprobación de perfiles compara el registro antes de escribir y utiliza Web Locks cuando está disponible. Sin Web Locks, dos escrituras exactamente simultáneas todavía pueden competir. Los almacenes independientes de otros módulos quedan fuera de esta protección.

## Verificación

Ejecuta `node --test tests/*.test.cjs` para probar navegación, rangos de edad, preferencias de movimiento, conflictos, perfiles, migración y fallos de almacenamiento con datos ficticios.

Con Node.js instalado, ejecuta `node tests/content.cjs` desde la raíz. Comprueba 560 combinaciones de idioma, banco de contenido, materia y reto, además de las respuestas matemáticas. Para revisar la sintaxis de un módulo usa, por ejemplo, `node --check assessment-center-45.js`.

Antes de publicar cambios:

- Cambia el idioma y la edad. Comprueba que la dificultad de cada materia se mantiene. Completa una ronda y recarga para comprobar el progreso.
- Abre el Centro de evaluación, inicia un cuestionario y prueba Escape.
- Comprueba el acceso al arcade, al taller y a la academia desde el estudio.
- Repite las pruebas en pantalla estrecha y de escritorio.
