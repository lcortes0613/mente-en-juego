// The selected school grade determines presentation only.
function applyGrade(grade) {
  document.documentElement.dataset.ageBand =
    grade <= 2 ? "pk-2" : grade <= 5 ? "g3-5" : grade <= 8 ? "g6-8" : "g9-12";
}
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
function updateMotion() {
  document.documentElement.dataset.reducedMotion = String(
    motionPreference.matches,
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
    "Programa con bloques, Python y más",
    "Build with blocks, Python and more",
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
    "Instrumentos y ritmos",
    "Instruments and rhythms",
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
<a class="mark" href="${linkTo("inicio")}"><span>✦</span> Mente en Juego</a>
<nav id="tabs"></nav>
<div class="prefs"><select id="language" aria-label="Idioma / Language"><option value="es">Español</option><option value="en">English</option></select><button id="focus" class="soft" aria-pressed="false"></button></div>
</div></header>
<main id="main">
<div class="playerbar"><a id="player-name" href="${linkTo("perfil")}"></a><label><span>Tu grado</span><select id="grade"><option value="-1">Pre-K</option><option value="0">Kindergarten</option><option value="1">Grado 1</option><option value="2">Grado 2</option><option value="3">Grado 3</option><option value="4">Grado 4</option><option value="5">Grado 5</option><option value="6">Grado 6</option><option value="7">Grado 7</option><option value="8">Grado 8</option><option value="9">Grado 9</option><option value="10">Grado 10</option><option value="11">Grado 11</option><option value="12">Grado 12</option></select></label>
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
</section><div class="progress-label"><span id="step"></span><span>Sin prisa</span></div><progress id="progress" max="5" value="0">0 de 5</progress><div class="question-zone"><p id="question" tabindex="-1"></p><button id="read" class="text-button">♬ Escuchar pregunta</button></div><div id="answers" class="answers"></div><p id="feedback" role="status" aria-live="polite"></p><div class="game-actions"><button id="hint" class="soft">Ver pista</button><button id="break-game" class="soft">Pausa</button><button id="next" class="primary" hidden>Siguiente reto</button></div></div><div id="result" hidden><div class="result-star">✦</div><h3>¡Una aventura más!</h3><p id="result-text"></p><p>Tu esfuerzo cuenta. Puedes descansar o seguir explorando.</p><button id="again" class="primary">Otra ronda</button><select id="review-stage" hidden></select><button id="done" class="soft">Volver a explorar</button></div></dialog>
<dialog id="break-dialog" aria-labelledby="break-title"><div class="break-icon">☁</div><h2 id="break-title">Un ratito para ti</h2><p>Suelta los hombros. Respira con calma.<br>Si te apetece, estírate o toma agua.</p><p class="timer" id="timer" aria-live="off">1:00</p><button id="timer-toggle" class="soft">Iniciar minuto opcional</button><p id="break-status" role="status">Puedes volver cuando quieras.</p><button id="resume" class="primary">Estoy listo para volver</button></dialog>`,
);
if (page === "materias")
  document.getElementById("activities").innerHTML =
    `<section id="juegos" class="explore"><div class="cards"><article class="card math"><div class="card-art" aria-hidden="true"><span class="shape circle">+</span><span class="shape square">7</span><span class="art-star">✦</span></div><div class="card-body"><span class="tag">MATEMÁTICAS</span><h3>Números en órbita</h3><p>De contar estrellas a resolver operaciones. ¡Cada respuesta es un descubrimiento!</p><div class="card-bottom"><span>5 retos · A tu ritmo</span><button data-game="math" aria-label="Jugar Números en órbita">Jugar</button></div></div></article>
<article class="card words"><div class="card-art" aria-hidden="true"><span class="shape square">A</span><span class="shape circle">a</span><span class="art-star">✧</span></div><div class="card-body"><span class="tag">PALABRAS</span><h3>El jardín de las letras</h3><p>Descubre sonidos, palabras e historias. Dale espacio a tu imaginación.</p><div class="card-bottom"><span>5 retos · A tu ritmo</span><button data-game="words" aria-label="Jugar El jardín de las letras">Jugar</button></div></div></article>
<article class="card logic"><div class="card-art" aria-hidden="true"><span class="shape triangle"></span><span class="shape square">?</span><span class="art-star">✦</span></div><div class="card-body"><span class="tag">LÓGICA</span><h3>Detectives de patrones</h3><p>Busca pistas, conecta ideas y descubre qué sigue. Tu curiosidad es la clave.</p><div class="card-bottom"><span>5 retos · A tu ritmo</span><button data-game="logic" aria-label="Jugar Detectives de patrones">Jugar</button></div></div></article><article class="card science"><div class="card-art" aria-hidden="true"><span class="shape circle">⚛</span><span class="shape square">✿</span><span class="art-star">✧</span></div><div class="card-body"><span class="tag">CIENCIAS</span><h3>Laboratorio de curiosidades</h3><p>Explora seres vivos, la Tierra, la materia y el universo. ¡Pregunta, observa y descubre!</p><div class="card-bottom"><span>5 retos · A tu ritmo</span><button data-game="science" aria-label="Jugar Laboratorio de curiosidades">Jugar</button></div></div></article></div></section>`;
if (page === "familias")
  document.getElementById("activities").innerHTML =
    `<section id="familias" class="families"><div><p class="eyebrow">ESPACIO PARA CADA MENTE</p><h2>Menos presión.<br> Más descubrimientos.</h2></div><div><h3>Una cosa a la vez</h3><p>Retos cortos, instrucciones claras y un modo enfoque que reduce las distracciones.</p></div><div><h3>A su propio ritmo</h3><p>Sin vidas que perder ni cronómetros obligatorios. Hay pistas, lectura en voz alta y pausas cuando hagan falta.</p></div></section>
<details class="about"><summary>Para familias: niveles, accesibilidad y privacidad</summary><p>Práctica de Pre-K a grado 12: matemáticas, lenguaje, lógica y ciencias. Matemáticas y lógica progresan por grado; lenguaje y ciencias comparten algunos retos entre grados cercanos. Es una colección inicial, no un currículo completo ni una evaluación de nivel. Los más pequeños pueden jugar acompañados y escuchar las preguntas.</p><p>Las opciones de enfoque pueden resultar útiles para distintas necesidades de atención, incluido el TDAH (ADHD); no son un tratamiento ni garantizan resultados. No pedimos nombres, edades ni cuentas. Solo guardamos estrellas, rondas y preferencias en este navegador. No usamos analítica ni anuncios. La lectura usa las voces disponibles en el dispositivo; según el navegador, la voz puede procesarse en línea.</p><button id="reset" class="soft">Borrar mi progreso</button></details>`;
