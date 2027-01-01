document.addEventListener("DOMContentLoaded", () => {
  const el = (id) => document.getElementById(id),
    tr = (es, en) => L(es, en);
  const node = (tag, txt, cls) => {
    const n = document.createElement(tag);
    if (txt !== undefined) n.textContent = txt;
    if (cls) n.className = cls;
    return n;
  };
  let utterance = null;
  function silence() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    utterance = null;
  }
  function speak(text, status) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      status.textContent = tr("Voz no disponible.", "Speech unavailable.");
      return;
    }
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) {
      silence();
      return;
    }
    utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "en" ? "en-US" : "es-US";
    utterance.rate = Number(el("speech-speed").value);
    const voices = synth.getVoices();
    const voice =
      voices.find(
        (v) => v.lang.toLowerCase() === utterance.lang.toLowerCase(),
      ) || voices.find((v) => v.lang.toLowerCase().startsWith(language));
    if (voice) utterance.voice = voice;
    utterance.onerror = (e) => {
      if (!["canceled", "interrupted"].includes(e.error))
        status.textContent = tr(
          "No se pudo reproducir. Comprueba el volumen y las voces del dispositivo.",
          "Speech failed. Check device volume and installed voices.",
        );
    };
    utterance.onend = () => {
      utterance = null;
    };
    synth.resume();
    synth.speak(utterance);
  }
  if (window.speechSynthesis) window.speechSynthesis.getVoices();
  const speed = node("select");
  speed.id = "speech-speed";
  speed.setAttribute("aria-label", "Reading speed / Velocidad");
  for (const v of [0.7, 0.85, 1, 1.15]) {
    const o = node("option", v + "×");
    o.value = v;
    speed.append(o);
  }
  speed.value = ".85";
  speed.value = "0.85";
  el("read").after(speed);
  el("read").onclick = () => {
    const item = questions[step];
    if (item)
      speak(
        item.text
          .replaceAll("×", tr(" por ", " times "))
          .replaceAll("+", tr(" más ", " plus "))
          .replaceAll("★", tr(" estrella ", " star ")) +
          tr(". Opciones: ", ". Choices: ") +
          item.choices.join(", "),
        el("feedback"),
      );
  };
  const section = node("section");
  section.id = "arcade";
  if (["codigo", "juegos"].includes(page))
    document.querySelector("#activities").append(section);
  const dlg = node("dialog");
  dlg.id = "arcade-dialog";
  dlg.setAttribute("aria-labelledby", "arc-title");
  document.body.append(dlg);
  const worlds = [
    [
      "math",
      "🏰",
      "Aventura matemática",
      "Math Adventure",
      "Avanza por el camino resolviendo retos.",
      "Move along the trail by solving challenges.",
    ],
    [
      "memory",
      "🧠",
      "Memoria maestra",
      "Memory Master",
      "Encuentra las parejas escondidas.",
      "Find the hidden matching pairs.",
    ],
    [
      "lab",
      "🧪",
      "Laboratorio",
      "Science Lab",
      "Explora y prueba conceptos científicos.",
      "Explore and test science concepts.",
    ],
    [
      "space",
      "🚀",
      "Misión espacial",
      "Space Mission",
      "Elige el asteroide correcto.",
      "Blast the correct asteroid.",
    ],
    [
      "code",
      "💻",
      "Ciudad del código",
      "Coding City",
      "Aprende código real con lecciones, proyectos y resultados en vivo.",
      "Learn real code with lessons, projects and live results.",
    ],
  ];
  let mode = "",
    level = 0,
    score = 0,
    busy = false,
    session = 0,
    readText = "",
    status,
    board,
    heading,
    controls,
    info;
  function button(parent, label, fn, cls) {
    const b = node("button", label, cls);
    b.type = "button";
    b.onclick = fn;
    parent.append(b);
    return b;
  }
  function hub() {
    section.replaceChildren();
    section.append(
      node("h2", tr("🗺️ Mundos de aventura", "🗺️ Adventure worlds")),
      node(
        "p",
        tr(
          "Elige una misión. Juega sin prisa y gana estrellas.",
          "Choose a mission. Play at your pace and earn stars.",
        ),
      ),
    );
    if (page === "codigo") {
      section.replaceChildren();
      button(section,tr("Estudio avanzado · HTML y más","Advanced studio · HTML and more"),()=>window.openCodingCity());
      return;
    }
    const grid = node("div", undefined, "cards");
    section.append(grid);
    for (const w of worlds) {
      if ((w[0] === "code") !== (page === "codigo")) continue;
      const c = node("article", undefined, "card");
      c.append(
        node("span", w[1], "world-icon"),
        node("h3", tr(w[2], w[3])),
        node("p", tr(w[4], w[5])),
      );
      button(c, tr("Jugar", "Play"), () =>
        w[0] === "code" && window.openCodingCity
          ? window.openCodingCity()
          : startArc(w[0]),
      );
      c.querySelector("button").setAttribute("aria-label", tr("Jugar · ", "Play · ") + tr(w[2], w[3]));
      grid.append(c);
    }
  }
  function award() {
    score++;
    saved.stars++;
    persist();
    info.textContent = "⭐ " + score;
  }
  function complete() {
    saved.rounds++;
    persist();
    board.replaceChildren(
      node("h3", tr("¡Misión completada!", "Mission complete!")),
    );
    controls.replaceChildren();
    status.textContent = tr("¡Buen trabajo!", "Well done!");
    readText = status.textContent;
    button(controls, tr("Otra misión", "Play again"), () => startArc(mode));
  }
  window.openCodingRobot = () => startArc("code");
  function startArc(m) {
    session++;
    silence();
    mode = m;
    level = 0;
    score = 0;
    busy = false;
    dlg.replaceChildren();
    const top = node("div", undefined, "game-top");
    info = node("strong", "⭐ 0");
    top.append(info);
    button(top, tr("Salir", "Exit"), () => dlg.close(), "soft");
    dlg.append(top);
    heading = node(
      "h2",
      tr(worlds.find((w) => w[0] === m)[2], worlds.find((w) => w[0] === m)[3]),
    );
    heading.id = "arc-title";
    dlg.append(heading);
    button(
      dlg,
      tr("🔊 Escuchar / detener", "🔊 Read / stop"),
      () => speak(readText, status),
      "soft",
    );
    board = node("div", undefined, "arc-board");
    controls = node("div", undefined, "arc-controls");
    status = node("p");
    status.id = "arc-status";
    status.setAttribute("role", "status");
    dlg.append(board, controls, status);
    button(dlg, tr("Pausa", "Break"), openBreak, "soft");
    if (!dlg.open) dlg.showModal();
    if (m === "memory") memory();
    else if (m === "code") robot();
    else challenge();
  }
  function challenge() {
    busy = false;
    silence();
    board.replaceChildren();
    controls.replaceChildren();
    board.style.gridTemplateColumns = "1fr";
    const item = makeQuestion(
      mode === "lab" ? "science" : "math",
      subjectTrack(mode === "lab" ? "science" : "math"),
      level,
    );
    readText =
      item.text + tr(". Opciones: ", ". Choices: ") + item.choices.join(", ");
    if (mode === "math" || mode === "space") {
      const track = node("div", undefined, "arc-track");
      for (let i = 0; i < 6; i++)
        track.append(
          node(
            "span",
            i === level
              ? mode === "math"
                ? "🧙"
                : "🚀"
              : i === 5
                ? "🏁"
                : i < level
                  ? "⭐"
                  : "·",
            i === level ? "here" : "",
          ),
        );
      board.append(track);
    }
    if (mode === "lab") board.append(node("div", "🧪   🔬   ⚗️", "world-icon"));
    board.append(node("h3", item.text));
    const choices = node("div", undefined, "arc-board");
    choices.style.gridTemplateColumns = "repeat(2,minmax(0,1fr))";
    board.append(choices);
    status.textContent = tr("Reto ", "Challenge ") + (level + 1) + "/5";
    for (const c of item.choices) {
      button(
        choices,
        c,
        (e) => {
          if (busy) return;
          if (c !== item.answer) {
            status.textContent = item.hint;
            return;
          }
          busy = true;
          award();
          status.textContent = tr("¡Correcto!", "Correct!");
          for (const b of choices.children) b.disabled = true;
          button(controls, tr("Continuar", "Continue"), () => {
            level++;
            if (level === 5) complete();
            else challenge();
          });
        },
        mode === "space" ? "asteroid" : "",
      );
    }
  }
  function memory() {
    const g = subjectTrack("logic");
    const symbols =
      g <= 2
        ? ["🐶", "🐱", "🐸", "🦋", "🍎", "⭐"]
        : g <= 5
          ? ["🌎", "🌙", "☀️", "🪐", "🔬", "🧬"]
          : ["π", "∑", "H₂O", "CO₂", "DNA", "HTML"];
    const count = g <= 0 ? 3 : g <= 3 ? 4 : 6;
    const pairs = symbols.slice(0, count);
    const deck = shuffle([...pairs, ...pairs]);
    let first = null,
      found = 0;
    board.style.gridTemplateColumns =
      "repeat(" + (count === 3 ? 3 : 4) + ",minmax(0,1fr))";
    readText = tr(
      "Voltea dos cartas para encontrar parejas.",
      "Flip two cards to find matching pairs.",
    );
    status.textContent = readText;
    const token = session;
    deck.forEach((v, i) => {
      const b = button(board, "?", () => {
        if (busy || b.disabled || b === first) return;
        b.textContent = v;
        b.classList.add("selected");
        if (!first) {
          first = b;
          return;
        }
        const a = first;
        first = null;
        if (a.textContent === v) {
          a.disabled = b.disabled = true;
          a.className = b.className = "matched";
          award();
          found++;
          if (found === count) {
            complete();
            return;
          }
          status.textContent = tr("¡Pareja!", "Match!");
        } else {
          busy = true;
          status.textContent = tr("Prueba otra vez.", "Try again.");
          setTimeout(() => {
            if (token !== session) return;
            a.textContent = b.textContent = "?";
            a.className = b.className = "";
            busy = false;
          }, 700);
        }
      });
      b.setAttribute("aria-label", tr("Carta ", "Card ") + (i + 1));
    });
  }
  function robot() {
    let x = 0,
      y = 0,
      queue = [],
      running = false;
    const size = subjectTrack("logic") <= 2 ? 3 : 4;
    const goal = size - 1;
    const blocked = subjectTrack("logic") >= 3 ? new Set(["1,1", "2,1"]) : new Set();
    readText = tr(
      "Ordena los comandos y pulsa ejecutar para llegar a la estrella.",
      "Queue commands and press run to reach the star.",
    );
    status.textContent = readText;
    board.style.gridTemplateColumns = "repeat(" + size + ",1fr)";
    const sequence = node("p");
    sequence.style.gridColumn = "1 / -1";
    function draw() {
      board.replaceChildren();
      for (let j = 0; j < size; j++)
        for (let i = 0; i < size; i++)
          board.append(
            node(
              "div",
              i === x && j === y
                ? "🤖"
                : i === goal && j === goal
                  ? "⭐"
                  : blocked.has(i + "," + j)
                    ? "🧱"
                    : "·",
              "robot-cell",
            ),
          );
      sequence.textContent =
        queue.map((d) => d[2]).join(" ") || tr("Sin comandos", "No commands");
      board.append(sequence);
    }
    for (const d of [
      [0, -1, "↑"],
      [0, 1, "↓"],
      [-1, 0, "←"],
      [1, 0, "→"],
    ])
      button(controls, d[2], () => {
        if (!running && queue.length < 20) {
          queue.push(d);
          draw();
        }
      });
    button(controls, tr("Borrar", "Clear"), () => {
      if (!running) {
        queue = [];
        x = y = 0;
        draw();
      }
    });
    button(controls, tr("Ejecutar", "Run"), async () => {
      if (running) return;
      running = true;
      x = y = 0;
      const token = session;
      for (const d of queue) {
        const nx = x + d[0],
          ny = y + d[1];
        if (
          nx < 0 ||
          ny < 0 ||
          nx >= size ||
          ny >= size ||
          blocked.has(nx + "," + ny)
        ) {
          status.textContent = tr(
            "¡Obstáculo! Cambia los comandos.",
            "Obstacle! Change your commands.",
          );
          running = false;
          return;
        }
        x = nx;
        y = ny;
        draw();
        await new Promise((r) => setTimeout(r, 260));
        if (token !== session) return;
      }
      running = false;
      if (x === goal && y === goal) {
        award();
        complete();
      } else status.textContent = tr("Todavía no llegaste.", "Not there yet.");
    });
    if (subjectTrack("logic") >= 5)
      button(controls, tr("Crear web", "Build a website"), () => {
        board.replaceChildren();
        controls.replaceChildren();
        board.style.gridTemplateColumns = "1fr";
        const input = node("textarea");
        input.value = "<h1>Hello!</h1>\n<style>h1 { color: purple; }</style>";
        input.setAttribute("aria-label", "HTML / CSS");
        const preview = node("iframe");
        preview.setAttribute("sandbox", "");
        preview.title = "Preview";
        board.append(input, preview);
        const run = () => {
          preview.srcdoc = input.value;
        };
        button(controls, tr("Vista previa", "Preview"), run);
        button(controls, tr("Volver al robot", "Back to robot"), () =>
          startArc("code"),
        );
        run();
        readText = tr(
          "Cambia el texto o color y pulsa vista previa.",
          "Change the text or color and press preview.",
        );
        status.textContent = readText;
      });
    draw();
  }
  dlg.addEventListener("close", () => {
    session++;
    silence();
  });
  el("language").addEventListener("change", () => {
    silence();
    if (dlg.open) dlg.close();
    hub();
  });
  hub();
});
