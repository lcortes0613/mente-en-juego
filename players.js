document.addEventListener("DOMContentLoaded", () => {
  const D = (id) => document.getElementById(id),
    t = (es, en) => L(es, en),
    mk = (tag, txt, cls) => {
      const e = document.createElement(tag);
      if (txt != null) e.textContent = txt;
      if (cls) e.className = cls;
      return e;
    };
  const btn = (p, txt, fn, cls) => {
    const b = mk("button", txt, cls);
    b.type = "button";
    b.onclick = fn;
    p.append(b);
    return b;
  };
  const key = "mente-profiles-v3";
  let store;
  try {
    store = JSON.parse(localStorage.getItem(key) || "null");
  } catch {}
  if (!store || !Array.isArray(store.players) || !store.players.length)
    store = {
      active: "original",
      players: [
        { id: "original", name: "Player 1", avatar: "🦊", data: { ...saved } },
      ],
    };
  if (!store.players.some((p) => p.id === store.active))
    store.active = store.players[0].id;
  function player() {
    return store.players.find((p) => p.id === store.active);
  }
  function saveProfiles() {
    player().data = { ...saved };
    try {
      localStorage.setItem(key, JSON.stringify(store));
      return true;
    } catch {
      return false;
    }
  }
  const oldPersist = persist;
  persist = function () {
    oldPersist();
    if (!saveProfiles())
      profileStatus.textContent = t(
        "No se pudo guardar en este navegador.",
        "Could not save on this browser.",
      );
  };
  function loadPlayer() {
    D("player-name").textContent = player().avatar + " " + player().name;
    const d = player().data || {};
    saved = {
      stars: Number.isSafeInteger(d.stars) && d.stars >= 0 ? d.stars : 0,
      rounds: Number.isSafeInteger(d.rounds) && d.rounds >= 0 ? d.rounds : 0,
      grade:
        Number.isInteger(d.grade) && d.grade >= -1 && d.grade <= 12
          ? d.grade
          : 0,
      focus: d.focus === true,
    };
    D("grade").value = String(saved.grade);
    focusMode();
    updateStats();
  }
  const profiles = mk("section", null, "v3panel"),
    daily = mk("section", null, "v3panel v3daily");
  if (page === "perfil") D("activities").append(profiles);
  if (page === "inicio") D("daily").append(daily);
  const profileStatus = mk("p");
  profileStatus.setAttribute("role", "status");
  function renderProfiles() {
    if (page !== "perfil") return;
    profiles.replaceChildren(
      mk("h2", t("👤 Elige tu jugador", "👤 Choose your player")),
      mk(
        "p",
        t(
          "Perfiles locales: solo en este navegador. Sin contraseñas ni cuentas en línea.",
          "Local profiles: saved in this browser only. No passwords or online accounts.",
        ),
      ),
    );
    const row = mk("div", null, "v3row");
    const select = mk("select");
    select.setAttribute("aria-label", t("Jugador", "Player"));
    for (const p of store.players) {
      const o = mk("option", p.avatar + " " + p.name);
      o.value = p.id;
      select.append(o);
    }
    select.value = store.active;
    select.onchange = () => {
      saveProfiles();
      store.active = select.value;
      loadPlayer();
      persist();
      renderDaily();
      renderProfiles();
    };
    row.append(select);
    const input = mk("input");
    input.placeholder = t("Apodo nuevo", "New nickname");
    input.maxLength = 24;
    input.setAttribute("aria-label", input.placeholder);
    const avatar = mk("select");
    avatar.setAttribute("aria-label", t("Avatar", "Avatar"));
    for (const x of ["🦊", "🐼", "🐸", "🐱", "🐉", "🚀", "🦄", "🐙"])
      avatar.append(mk("option", x));
    row.append(input, avatar);
    btn(
      row,
      t("Crear jugador", "Add player"),
      () => {
        const name = input.value.trim();
        if (!name) {
          profileStatus.textContent = t(
            "Escribe un apodo.",
            "Enter a nickname.",
          );
          return;
        }
        saveProfiles();
        const id =
          Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
        store.players.push({
          id,
          name,
          avatar: avatar.value,
          data: { stars: 0, rounds: 0, grade: 0, focus: false },
        });
        store.active = id;
        loadPlayer();
        persist();
        renderProfiles();
        renderDaily();
      },
      "primary",
    );
    profiles.append(row, profileStatus);
  }
  const words = [
    [
      [
        "sol",
        "estrella que ilumina la Tierra",
        "El sol brilla.",
        "sun",
        "the star that lights Earth",
        "The sun shines.",
      ],
      [
        "luna",
        "objeto natural que gira alrededor de la Tierra",
        "Veo la luna.",
        "moon",
        "Earth’s natural satellite",
        "I see the moon.",
      ],
      [
        "flor",
        "parte de una planta",
        "La flor es roja.",
        "flower",
        "part of a plant",
        "The flower is red.",
      ],
      [
        "pez",
        "animal que vive en el agua",
        "El pez nada.",
        "fish",
        "an animal that lives in water",
        "The fish swims.",
      ],
    ],
    [
      [
        "curioso",
        "que quiere aprender cosas nuevas",
        "Soy curioso sobre el espacio.",
        "curious",
        "wanting to learn new things",
        "I am curious about space.",
      ],
      [
        "valiente",
        "que actúa a pesar del miedo",
        "Fue valiente al intentarlo.",
        "brave",
        "acting even when afraid",
        "She was brave enough to try.",
      ],
      [
        "vecino",
        "persona que vive cerca",
        "Saludé a mi vecino.",
        "neighbor",
        "a person who lives nearby",
        "I waved to my neighbor.",
      ],
      [
        "inventar",
        "crear algo nuevo",
        "Vamos a inventar un juego.",
        "invent",
        "to create something new",
        "Let’s invent a game.",
      ],
    ],
    [
      [
        "hábitat",
        "lugar donde vive un organismo",
        "El bosque es un hábitat.",
        "habitat",
        "the natural home of an organism",
        "A forest is a habitat.",
      ],
      [
        "evidencia",
        "información que apoya una idea",
        "Busca evidencia en el texto.",
        "evidence",
        "information that supports an idea",
        "Find evidence in the text.",
      ],
      [
        "perseverancia",
        "seguir intentando ante dificultades",
        "La perseverancia ayuda a aprender.",
        "perseverance",
        "continuing despite difficulty",
        "Perseverance helps us learn.",
      ],
      [
        "observar",
        "examinar con atención",
        "Observa los cambios.",
        "observe",
        "to examine carefully",
        "Observe the changes.",
      ],
    ],
    [
      [
        "hipótesis",
        "explicación que se puede poner a prueba",
        "Probamos una hipótesis.",
        "hypothesis",
        "a testable proposed explanation",
        "We tested a hypothesis.",
      ],
      [
        "empatía",
        "comprender los sentimientos de otra persona",
        "Mostró empatía al escuchar.",
        "empathy",
        "understanding another person’s feelings",
        "She showed empathy by listening.",
      ],
      [
        "innovación",
        "introducción de una idea o método nuevo",
        "La innovación resuelve problemas.",
        "innovation",
        "introducing a new idea or method",
        "Innovation solves problems.",
      ],
      [
        "deducir",
        "llegar a una conclusión usando pistas",
        "Podemos deducir la respuesta.",
        "infer",
        "to reach a conclusion from clues",
        "We can infer the answer.",
      ],
    ],
    [
      [
        "ambigüedad",
        "posibilidad de más de una interpretación",
        "El mensaje tiene ambigüedad.",
        "ambiguity",
        "the possibility of multiple interpretations",
        "The message contains ambiguity.",
      ],
      [
        "resiliencia",
        "capacidad de adaptarse ante la adversidad",
        "La resiliencia ayuda a recuperarse.",
        "resilience",
        "the ability to adapt after adversity",
        "Resilience helps people recover.",
      ],
      [
        "paradigma",
        "modelo o marco de pensamiento",
        "El descubrimiento cambió el paradigma.",
        "paradigm",
        "a model or framework of thinking",
        "The discovery changed the paradigm.",
      ],
      [
        "corroborar",
        "confirmar con evidencia adicional",
        "Los datos corroboran la conclusión.",
        "corroborate",
        "to confirm with additional evidence",
        "The data corroborate the conclusion.",
      ],
    ],
  ];
  function renderDaily() {
    if (page !== "inicio") return;
    const now = new Date(),
      day = Math.floor(
        Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000,
      ),
      g = saved.grade,
      bank = words[g <= 0 ? 0 : g <= 2 ? 1 : g <= 5 ? 2 : g <= 8 ? 3 : 4],
      w = bank[(((day + g) % bank.length) + bank.length) % bank.length],
      i = language === "en" ? 3 : 0;
    daily.replaceChildren(
      mk("h2", t("✨ Palabra del día", "✨ Word of the day")),
      mk("small", gradeName(g) + " · " + now.toLocaleDateString(language)),
      mk("strong", w[i]),
      mk("p", w[i + 1]),
      mk("p", w[i + 2]),
    );
    btn(daily, t("🔊 Escuchar", "🔊 Listen"), () => {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(
        w[i] + ". " + w[i + 1] + ". " + w[i + 2],
      );
      u.lang = language === "en" ? "en-US" : "es-US";
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    });
  }
  const race = mk("section", null, "v3panel");
  if (page === "juegos") D("activities").append(race);
  const dlg = mk("dialog");
  dlg.id = "race-dialog";
  document.body.append(dlg);
  function renderRace() {
    if (page !== "juegos") return;
    race.replaceChildren(
      mk("h2", t("🏎️ Academia de carreras", "🏎️ Racing Academy")),
      mk(
        "p",
        t(
          "Resuelve retos para acelerar. ¡Sin cronómetro!",
          "Solve challenges to accelerate. No timer!",
        ),
      ),
    );
    const row = mk("div", null, "v3row");
    btn(
      row,
      t("🏁 Carrera matemática", "🏁 Math Racers"),
      () => startRace("math"),
      "primary",
    );
    btn(
      row,
      t("🔤 Carrera de palabras", "🔤 Word Racers"),
      () => startRace("words"),
      "primary",
    );
    race.append(row);
  }
  function startRace(subject) {
    let round = 0,
      locked = false;
    dlg.replaceChildren();
    const head = mk("div", null, "game-top");
    head.append(mk("h2", t("🏁 ¡A correr!", "🏁 Let’s race!")));
    btn(head, t("Salir", "Exit"), () => dlg.close(), "soft");
    dlg.append(head);
    const track = mk("div", null, "race-track"),
      car = mk("span", "🏎️", "race-car");
    track.append(car);
    const question = mk("h3"),
      choices = mk("div", null, "race-choices"),
      status = mk("p");
    status.setAttribute("role", "status");
    dlg.append(track, question, choices, status);
    function render() {
      locked = false;
      const item = makeQuestion(subject, saved.grade, round);
      question.textContent = item.text;
      choices.replaceChildren();
      status.textContent = t("Vuelta ", "Lap ") + (round + 1) + "/5";
      for (const c of item.choices) {
        const b = btn(choices, c, () => {
          if (locked) return;
          if (c !== item.answer) {
            b.disabled = true;
            status.textContent = item.hint;
            return;
          }
          locked = true;
          round++;
          saved.stars++;
          persist();
          car.style.left = 2 + round * 15 + "%";
          status.textContent = t("¡Turbo!", "Turbo boost!");
          for (const child of choices.children) child.disabled = true;
          btn(
            choices,
            t("Continuar", "Continue"),
            () => {
              if (round === 5) {
                saved.rounds++;
                persist();
                question.textContent = t(
                  "🏆 ¡Meta alcanzada!",
                  "🏆 Finish line!",
                );
                choices.replaceChildren();
                status.textContent = t(
                  "Ganaste 5 estrellas.",
                  "You earned 5 stars.",
                );
                btn(
                  choices,
                  t("Otra carrera", "Race again"),
                  () => startRace(subject),
                  "primary",
                );
              } else render();
            },
            "primary",
          );
        });
      }
    }
    render();
    if (!dlg.open) dlg.showModal();
  }
  D("grade").addEventListener("change", renderDaily);
  D("language").addEventListener("change", () => {
    renderProfiles();
    renderDaily();
    renderRace();
  });
  loadPlayer();
  renderProfiles();
  renderDaily();
  renderRace();
  persist();
  if (page === "inicio") setInterval(renderDaily, 60000);
});
