// Optional starting recommendations. Never infer age from a learning track.
const ageRanges = ['7-8','9-10','11-12','13-14'];
function applyAge(range) {
  document.documentElement.dataset.ageBand = ageRanges.includes(range) ? range : 'auto';
}
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
function updateMotion() {
  document.documentElement.dataset.reducedMotion = String(
    motionPreference.matches || !!window.calm10,
  );
}
updateMotion();
motionPreference.addEventListener("change", updateMotion);

const page = document.body.dataset.page;
const pages = {
  inicio: ["Inicio", "Home", "✦"],
  categorias: ["Categorías", "Categories", "▦"],
  materias: [
    "Materias",
    "Subjects",
    "📚",
    "Matemáticas, palabras, lógica y ciencias",
    "Math, words, logic and science",
  ],
  juegos: [
    "Juegos",
    "Games",
    "🎮",
    "Mundos, misiones y carreras",
    "Worlds, missions and races",
  ],
  codigo: [
    "Coding City",
    "Coding City",
    "💻",
    "Crea tu videojuego",
    "Build your game",
  ],
  idiomas: [
    "Idiomas",
    "Languages",
    "💬",
    "Historias y conversaciones",
    "Stories and conversations",
  ],
  salud: [
    "Salud",
    "Health",
    "🫀",
    "Explora el cuerpo humano",
    "Explore the human body",
  ],
  animales: [
    "Animales",
    "Animals",
    "🦊",
    "Descubre la fauna del mundo",
    "Discover wildlife around the world",
  ],
  crear: [
    "Creatividad",
    "Creativity",
    "🎨",
    "Arte, cuentos e inventos",
    "Art, stories and inventions",
  ],
  musica: [
    "Música",
    "Music",
    "🎹",
    "Toca y crea ritmos",
    "Play and make beats",
  ],
  cuaderno: [
    "Mi cuaderno",
    "My notebook",
    "📒",
    "Guarda tus apuntes por materia",
    "Save notes by subject",
  ],
  evaluaciones: [
    "Evaluaciones",
    "Assessments",
    "📝",
    "Pon a prueba lo aprendido",
    "Test your knowledge",
  ],
  perfil: [
    "Mi espacio",
    "My space",
    "⭐",
    "Jugadores, progreso y portafolio",
    "Players, progress and portfolio",
  ],
  familias: [
    "Familias",
    "Families",
    "🏡",
    "Guía de uso y privacidad",
    "Guide and privacy",
  ],
};
const base = page === "inicio" ? "./" : "../";
function linkTo(key) {
  return base + (key === "inicio" ? "" : key + "/") + "index.html";
}
document.body.insertAdjacentHTML(
  "beforeend",
  `
<a class="skip" href="#main">Saltar al contenido</a>
<header class="mast"><div class="bar">
<a class="mark" href="${linkTo("inicio")}"><img src="${base}art/compass.webp" alt=""> Mente en Juego</a>
<nav id="tabs"></nav>
<div class="prefs"><select id="language" aria-label="Idioma / Language"><option value="es">Español</option><option value="en">English</option></select><button id="focus" class="soft" aria-pressed="false"></button></div>
</div></header>
<main id="main">
<div class="playerbar"><a id="player-name" href="${linkTo("perfil")}"></a><label><span>Edad</span><select id="age-range" aria-label="Edad opcional para el ambiente y los retos iniciales">
<option value="">Sin elegir</option><option value="7-8">7–8</option><option value="9-10">9–10</option><option value="11-12">11–12</option><option value="13-14">13–14</option></select></label>
<a class="score" href="${linkTo("perfil")}">⭐ <b id="stars">0</b> <span>estrellas</span>　🏁 <b id="rounds">0</b> <span>aventuras</span></a>
</div><span id="save-status" role="status"></span>
<div id="intro"></div><div id="directory"></div>
<div id="activities"></div>
<div id="daily"></div>
</main><footer class="foot"><a href="${linkTo("familias")}" id="family-link"></a><button class="soft" id="break-home"></button></footer>
<dialog id="game-dialog" aria-labelledby="game-title"><div class="game-top"><span id="game-category" class="eyebrow"></span><button id="exit" class="soft">Salir</button></div><h2 id="game-title"></h2><div id="play-area">
<section id="math-stage" hidden><div id="math-guidance">
<strong id="stage-label"></strong>
<div id="stage-track" aria-hidden="true"></div>
<span id="stage-note"></span></div>
</section><div class="progress-label"><span id="step"></span><span>Sin prisa</span></div><progress id="progress" max="5" value="0">0 de 5</progress><div class="question-zone"><p id="question" aria-describedby="step" tabindex="-1"></p><button id="read" class="text-button">♬ Escuchar pregunta</button></div><div id="answers" class="answers"></div><p id="feedback" role="status" aria-live="polite"></p><div class="game-actions"><button id="hint" class="soft">Ver pista</button><button id="break-game" class="soft">Pausa</button><button id="next" class="primary" hidden>Siguiente reto</button></div></div><div id="result" hidden><div class="result-star">✦</div><h3>¡Una aventura más!</h3><p id="result-text"></p><p>Tu esfuerzo cuenta. Puedes descansar o seguir explorando.</p><button id="practice19" type="button" class="soft" hidden></button><button id="advance19" type="button" class="primary" hidden></button><button id="again" aria-describedby="result-text" class="primary">Otra ronda</button><select id="review-stage" hidden></select><button id="done" class="soft">Volver a explorar</button></div></dialog>
<dialog id="break-dialog" aria-labelledby="break-title"><div class="break-icon">☁</div><h2 id="break-title">Un ratito para ti</h2><p>Suelta los hombros. Respira con calma.<br>Si te apetece, estírate o toma agua.</p><p class="timer" id="timer" aria-live="off">1:00</p><button id="timer-toggle" class="soft">Iniciar minuto opcional</button><p id="break-status" role="status">Puedes volver cuando quieras.</p><button id="resume" autofocus class="primary">Estoy listo para volver</button></dialog>`,
);
if (page === "materias")
  document.getElementById("activities").innerHTML =
    `<section id="juegos" class="explore"><div class="cards"><article class="card math"><div class="card-art" aria-hidden="true"><span class="shape circle">+</span><span class="shape square">7</span><span class="art-star">✦</span></div><div class="card-body"><span class="tag">MATEMÁTICAS</span><h3>Números en órbita</h3><div class="card-bottom"><span>5 retos · A tu ritmo</span><button data-game="math" aria-label="Jugar Números en órbita">Jugar</button></div><fieldset id="math-map"></fieldset></div></article>
<article class="card words"><div class="card-art" aria-hidden="true"><span class="shape square">A</span><span class="shape circle">a</span><span class="art-star">✧</span></div><div class="card-body"><span class="tag">PALABRAS</span><h3>El jardín de las letras</h3><p>Descubre sonidos, palabras e historias. Dale espacio a tu imaginación.</p><div class="card-bottom"><span>5 retos · A tu ritmo</span><button data-game="words" aria-label="Jugar El jardín de las letras">Jugar</button></div></div></article>
<article class="card logic"><div class="card-art" aria-hidden="true"><span class="shape triangle"></span><span class="shape square">?</span><span class="art-star">✦</span></div><div class="card-body"><span class="tag">LÓGICA</span><h3>Detectives de patrones</h3><p>Busca pistas, conecta ideas y descubre qué sigue. Tu curiosidad es la clave.</p><div class="card-bottom"><span>5 retos · A tu ritmo</span><button data-game="logic" aria-label="Jugar Detectives de patrones">Jugar</button></div></div></article><article class="card science"><div class="card-art" aria-hidden="true"><span class="shape circle">⚛</span><span class="shape square">✿</span><span class="art-star">✧</span></div><div class="card-body"><span class="tag">CIENCIAS</span><h3>Laboratorio de curiosidades</h3><p>Explora seres vivos, la Tierra, la materia y el universo. ¡Pregunta, observa y descubre!</p><div class="card-bottom"><span>5 retos · A tu ritmo</span><button data-game="science" aria-label="Jugar Laboratorio de curiosidades">Jugar</button></div></div></article></div></section>`;
if (page === "familias")
  document.getElementById("activities").innerHTML =
    `<section id="familias" class="families"><div><p class="eyebrow">ESPACIO PARA CADA MENTE</p><h2>Menos presión.<br> Más descubrimientos.</h2></div><div><h3>Una cosa a la vez</h3><p>Retos cortos, instrucciones claras y un modo enfoque que reduce las distracciones.</p></div><div><h3>A su propio ritmo</h3><p>Sin vidas que perder ni cronómetros obligatorios. Hay pistas, lectura en voz alta y pausas cuando hagan falta.</p></div></section>
<details class="about"><summary>Para familias: niveles, accesibilidad y privacidad</summary><p>De 7 a 14 años. La edad cambia el ambiente y sugiere retos al empezar. Se conservan los niveles elegidos y el progreso. Los retos son de práctica.</p><h3>En este navegador</h3><p>Guardamos perfiles, apodos, avatares, idioma, rango de edad opcional, rutas, estrellas, resultados, notas, equipo y premios opcionales, misiones completadas y proyectos del portafolio. Quien use este navegador podría verlos.</p><h3>Conexiones externas</h3><p>Python puede conectarse a jsDelivr para cargar Pyodide. Evita incluir datos personales o ejecutar código que no entiendas. Algunas voces procesan el texto en línea. No usamos anuncios ni analítica.</p><p>El modo enfoque es opcional. No es un tratamiento ni garantiza resultados.</p><p>Solo se reinician los dos contadores del jugador activo. Se conservan los perfiles, niveles y notas.</p><button id="reset" class="soft">Reiniciar estrellas y aventuras</button><div id="privacy-controls"></div></details>`;
