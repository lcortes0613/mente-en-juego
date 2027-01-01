document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const t = (es, en) => L(es, en),
    n = (tag, txt, cls) => {
      const e = document.createElement(tag);
      if (txt != null) e.textContent = txt;
      if (cls) e.className = cls;
      return e;
    },
    b = (p, txt, fn, cls = "soft") => {
      const e = n("button", txt, cls);
      e.type = "button";
      e.onclick = fn;
      p.append(e);
      return e;
    };
  const root = n("section");
  root.id = "creative32";
  document.getElementById("activities").append(root);
  const d = n("dialog");
  d.id = "creative32-dialog";
  d.setAttribute("aria-labelledby", "creative32-title");
  document.body.append(d);
  let ac = null,
    playing = [],
    runToken = 0,
    utterance = null;
  function stop() {
    runToken++;
    for (const x of playing) {
      try {
        x.stop();
      } catch {}
    }
    playing = [];
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    utterance = null;
  }
  function head(title) {
    stop();
    d.replaceChildren();
    const row = n("div", null, "game-top"),
      h = n("h2", title);
    h.id = "creative32-title";
    row.append(h);
    b(row, t("Salir", "Exit"), () => d.close());
    d.append(row);
    if (!d.open) d.showModal();
  }
  d.addEventListener("close", stop);
  function player() {
    try {
      return (
        JSON.parse(localStorage.getItem("mente-profiles-v3") || "null")
          ?.active || "original"
      );
    } catch {
      return "original";
    }
  }
  const key = () => "mente-creative32-" + player();
  const portfolios=new Map();
  function portfolioStore(){
    const id=key();
    if(!portfolios.has(id)) portfolios.set(id,moduleStore(id,
      row=>recordObject(row) && typeof row.id==='string' && typeof row.type==='string',
      undefined,undefined,undefined,true));
    return portfolios.get(id);
  }
  function projects(){return portfolioStore().data;}
  async function saveProject(type, content, status) {
    const a = projects();
    if (a.length >= 20) {
      status.textContent = t(
        "El portafolio está lleno (20 proyectos). Borra uno antes de guardar.",
        "Portfolio is full (20 projects). Remove one before saving.",
      );
      return;
    }
    a.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      type,
      content: JSON.parse(JSON.stringify(content)),
      date: new Date().toISOString(),
    });
    if(await portfolioStore().save()){
      status.textContent = t(
        "Guardado en tu portafolio ✓",
        "Saved to your portfolio ✓",
      );
    } else {
      a.pop();
      status.textContent = t(
        "No se pudo guardar.",
        "Could not save. Browser storage may be full.",
      );
    }
  }
  function speak(text, status) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      status.textContent = t("Voz no disponible.", "Speech unavailable.");
      return;
    }
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      return;
    }
    utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "en" ? "en-US" : "es-US";
    utterance.rate = 0.85;
    utterance.onend = () => (utterance = null);
    utterance.onerror = () => {
      utterance = null;
      status.textContent = t(
        "No se pudo reproducir.",
        "Speech could not play.",
      );
    };
    window.speechSynthesis.speak(utterance);
  }
  const tiles = [
    [
      "🎨",
      "Estudio de arte",
      "Art Studio",
      "Dibuja y pinta libremente.",
      "Draw and paint freely.",
      art,
    ],
    [
      "🎹",
      "Banda musical",
      "Instrument Band",
      "Prueba sonidos y crea melodías.",
      "Try instrument sounds and make melodies.",
      band,
    ],
    [
      "🎼",
      "Laboratorio de ritmos",
      "Music Lab",
      "Crea ritmos con una cuadrícula.",
      "Make beats on a step sequencer.",
      beats,
    ],
    [
      "✍️",
      "Creador de historias",
      "Story Creator",
      "Imagina personajes y aventuras.",
      "Invent characters and adventures.",
      story,
    ],
    [
      "🧱",
      "Taller de inventos",
      "Inventor’s Workshop",
      "Diseña estructuras con bloques.",
      "Design structures with blocks.",
      build,
    ],
    [
      "🌎",
      "Explorador de animales",
      "Animal Explorer",
      "Viaja por regiones y descubre fauna e insectos.",
      "Travel by region and discover wildlife and insects.",
      wild,
    ],
    [
      "🖼️",
      "Mi portafolio",
      "My Portfolio",
      "Revisa tus proyectos guardados.",
      "Review your saved creations.",
      portfolio,
    ],
  ];
  function hub() {
    root.replaceChildren();
    const grid = n("div", null, "creative-grid");
    root.append(grid);
    for (const [icon, es, en, de, den, fn] of tiles) {
      const target =
        fn === wild
          ? "animales"
          : fn === portfolio
            ? "perfil"
            : [band, beats].includes(fn)
              ? "musica"
              : "crear";
      if (target !== page) continue;
      const c = n("article", null, "creative-tile");
      c.append(
        n("span", icon, "creative-icon"),
        n("h3", t(es, en)),
        n("p", t(de, den)),
      );
      b(c, t("Abrir", "Open"), fn);
      c.querySelector("button").setAttribute("aria-label", t("Abrir · ", "Open · ") + t(es, en));
      grid.append(c);
    }
  }
  function art() {
    head(t("🎨 Estudio de arte", "🎨 Art Studio"));
    d.append(
      n(
        "p",
        t(
          "Dibuja con el dedo, ratón o lápiz.",
          "Draw with your finger, mouse or stylus.",
        ),
      ),
    );
    const bar = n("div", null, "studio-bar"),
      canvas = n("canvas", null, "studio-canvas");
    canvas.width = 640;
    canvas.height = 420;
    canvas.setAttribute("aria-label", t("Lienzo de dibujo", "Drawing canvas"));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 640, 420);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const color = n("input");
    color.type = "color";
    color.value = "#6b47dd";
    color.setAttribute("aria-label", t("Color", "Color"));
    const size = n("input");
    size.type = "range";
    size.min = "2";
    size.max = "35";
    size.value = "8";
    size.setAttribute("aria-label", t("Tamaño del pincel", "Brush size"));
    bar.append(color, size);
    let erase = false,
      drawing = false;
    const er = b(bar, t("Borrador", "Eraser"), () => {
      erase = !erase;
      er.setAttribute("aria-pressed", String(erase));
      er.textContent = erase ? t("Pincel", "Brush") : t("Borrador", "Eraser");
    });
    b(bar, t("Limpiar", "Clear"), () => {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, 640, 420);
    });
    const status = n("p");
    status.setAttribute("role", "status");
    b(
      bar,
      t("Guardar dibujo", "Save drawing"),
      () => saveProject("art", canvas.toDataURL("image/png"), status),
      "primary",
    );
    d.append(bar, canvas, status);
    function point(e) {
      const r = canvas.getBoundingClientRect();
      return [
        ((e.clientX - r.left) * 640) / r.width,
        ((e.clientY - r.top) * 420) / r.height,
      ];
    }
    canvas.onpointerdown = (e) => {
      drawing = true;
      canvas.setPointerCapture(e.pointerId);
      const [x, y] = point(e);
      ctx.strokeStyle = erase ? "white" : color.value;
      ctx.lineWidth = Number(size.value);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 0.01, y);
      ctx.stroke();
    };
    canvas.onpointermove = (e) => {
      if (drawing) {
        ctx.lineTo(...point(e));
        ctx.stroke();
      }
    };
    canvas.onpointerup = canvas.onpointercancel = () => (drawing = false);
  }
  const notes = [
    ["C", 261.63],
    ["D", 293.66],
    ["E", 329.63],
    ["F", 349.23],
    ["G", 392],
    ["A", 440],
    ["B", 493.88],
    ["C↑", 523.25],
  ];
  const instruments = [
    ["piano", "🎹 Piano", "🎹 Piano"],
    ["guitar", "🎸 Guitarra", "🎸 Guitar"],
    ["flute", "🪈 Flauta", "🪈 Flute"],
    ["brass", "🎺 Trompeta", "🎺 Trumpet"],
    ["bass", "🎸 Bajo", "🎸 Bass"],
    ["drum", "🥁 Batería", "🥁 Drums"],
  ];
  function audio() {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    if (!ac) ac = new A();
    if (ac.state === "suspended") ac.resume().catch(() => {});
    return ac;
  }
  function sound(inst, f) {
    const a = audio();
    if (!a) return false;
    const start = a.currentTime,
      master = a.createGain();
    master.connect(a.destination);
    let duration =
      inst === "drum"
        ? 0.2
        : inst === "piano"
          ? 0.65
          : inst === "guitar"
            ? 0.38
            : 0.48;
    master.gain.setValueAtTime(0.001, start);
    master.gain.exponentialRampToValueAtTime(0.16, start + 0.012);
    master.gain.exponentialRampToValueAtTime(0.001, start + duration);
    const parts =
      inst === "piano"
        ? [
            [1, "sine", 1],
            [2, "sine", 0.22],
            [3, "sine", 0.1],
          ]
        : inst === "guitar"
          ? [
              [1, "triangle", 1],
              [2, "triangle", 0.25],
              [3, "sine", 0.13],
            ]
          : inst === "flute"
            ? [
                [1, "sine", 1],
                [2, "sine", 0.06],
              ]
            : inst === "brass"
              ? [
                  [1, "sawtooth", 0.55],
                  [2, "triangle", 0.25],
                ]
              : inst === "bass"
                ? [
                    [0.5, "triangle", 1],
                    [1, "sine", 0.3],
                  ]
                : [[0.3, "sine", 1]];
    for (const [ratio, type, vol] of parts) {
      const o = a.createOscillator(),
        g = a.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f * ratio, start);
      if (inst === "drum")
        o.frequency.exponentialRampToValueAtTime(
          Math.max(25, f * 0.06),
          start + 0.15,
        );
      g.gain.value = vol;
      o.connect(g);
      g.connect(master);
      playing.push(o);
      o.onended = () => {
        playing = playing.filter((v) => v !== o);
        o.disconnect();
        g.disconnect();
      };
      o.start(start);
      o.stop(start + duration + 0.02);
    }
    return true;
  }
  function band() {
    head(t("🎹 Banda musical", "🎹 Instrument Band"));
    d.append(
      n(
        "p",
        t(
          "Elige un instrumento y toca las teclas. Son sonidos sintetizados, no grabaciones reales.",
          "Choose an instrument and play the keys. These are synthesized sounds, not real instrument recordings.",
        ),
      ),
    );
    const select = n("select");
    select.setAttribute("aria-label", t("Instrumento", "Instrument"));
    for (const [v, es, en] of instruments) {
      const o = n("option", t(es, en));
      o.value = v;
      select.append(o);
    }
    d.append(select);
    const keys = n("div", null, "studio-keys"),
      status = n("p");
    status.setAttribute("role", "status");
    let recording = false,
      events = [];
    function play(i) {
      if (!sound(select.value, notes[i][1])) {
        status.textContent = t("Audio no disponible.", "Audio unavailable.");
        return;
      }
      status.textContent =
        notes[i][0] + " · " + select.options[select.selectedIndex].textContent;
      if (recording && events.length < 64) events.push([select.value, i]);
    }
    notes.forEach(([label], i) => b(keys, label, () => play(i)));
    d.append(keys, status);
    const bar = n("div", null, "studio-bar");
    d.append(bar);
    const rec = b(bar, t("● Grabar", "● Record"), () => {
      recording = !recording;
      if (recording) events = [];
      rec.textContent = recording
        ? t("■ Terminar", "■ Finish")
        : t("● Grabar", "● Record");
    });
    b(bar, t("▶ Reproducir", "▶ Play"), async () => {
      recording = false;
      rec.textContent = t("● Grabar", "● Record");
      stop();
      audio();
      const token = runToken;
      for (const [inst, i] of events) {
        if (token !== runToken) return;
        sound(inst, notes[i][1]);
        await new Promise((r) => setTimeout(r, 300));
      }
    });
    b(bar, t("Detener", "Stop"), stop);
    b(
      bar,
      t("Guardar melodía", "Save melody"),
      () => {
        if (events.length) saveProject("melody", events, status);
        else
          status.textContent = t(
            "Graba algunas notas primero.",
            "Record some notes first.",
          );
      },
      "primary",
    );
  }
  function beats() {
    head(t("🎼 Laboratorio de ritmos", "🎼 Music Lab"));
    d.append(
      n(
        "p",
        t(
          "Activa casillas y escucha tu ritmo de ocho pasos.",
          "Turn on pads and listen to your eight-step beat.",
        ),
      ),
    );
    const rows = ["drum", "bass", "guitar", "piano"],
      grid = Array.from({ length: 4 }, () => Array(8).fill(false)),
      status = n("p");
    status.setAttribute("role", "status");
    const pads = [];
    for (let i = 0; i < 4; i++) {
      d.append(
        n("strong", t(...instruments.find((x) => x[0] === rows[i]).slice(1))),
      );
      const row = n("div", null, "studio-pad");
      pads[i] = [];
      for (let j = 0; j < 8; j++) {
        const x = b(row, String(j + 1), () => {
          grid[i][j] = !grid[i][j];
          x.classList.toggle("on", grid[i][j]);
          x.setAttribute("aria-pressed", String(grid[i][j]));
        });
        x.setAttribute("aria-pressed", "false");
        pads[i].push(x);
      }
      d.append(row);
    }
    const bar = n("div", null, "studio-bar");
    d.append(bar, status);
    b(
      bar,
      t("▶ Reproducir", "▶ Play"),
      async () => {
        stop();
        audio();
        const token = runToken;
        for (let j = 0; j < 8; j++) {
          if (token !== runToken) return;
          status.textContent = t("Paso ", "Step ") + (j + 1);
          for (let i = 0; i < 4; i++)
            if (grid[i][j]) sound(rows[i], notes[(i * 2) % 8][1]);
          await new Promise((r) => setTimeout(r, 300));
        }
      },
      "primary",
    );
    b(bar, t("Detener", "Stop"), stop);
    b(bar, t("Guardar ritmo", "Save beat"), () =>
      saveProject("beat", grid, status),
    );
  }
  function story() {
    head(t("✍️ Creador de historias", "✍️ Story Creator"));
    const prompts = [
      [
        "Un robot encuentra una semilla misteriosa.",
        "A robot finds a mysterious seed.",
      ],
      [
        "Un animal descubre una puerta secreta.",
        "An animal discovers a secret door.",
      ],
      [
        "Una ciudad flotante necesita una nueva invención.",
        "A floating city needs a new invention.",
      ],
    ];
    const prompt = n(
      "p",
      t(...prompts[Math.floor(Math.random() * prompts.length)]),
      "wild-card",
    );
    d.append(prompt);
    b(
      d,
      t("Otra idea", "New idea"),
      () =>
        (prompt.textContent = t(
          ...prompts[Math.floor(Math.random() * prompts.length)],
        )),
    );
    const title = n("input");
    title.placeholder = t("Título", "Title");
    title.maxLength = 100;
    title.setAttribute("aria-label", title.placeholder);
    const text = n("textarea", null, "studio-text");
    text.maxLength = 12000;
    text.placeholder = t("Érase una vez…", "Once upon a time…");
    text.setAttribute("aria-label", t("Historia", "Story"));
    const status = n("p");
    status.setAttribute("role", "status");
    d.append(title, text, status);
    const bar = n("div", null, "studio-bar");
    d.append(bar);
    b(bar, t("🔊 Leer", "🔊 Read"), () => speak(text.value, status));
    b(
      bar,
      t("Guardar historia", "Save story"),
      () => {
        if (text.value.trim())
          saveProject(
            "story",
            { title: title.value, text: text.value },
            status,
          );
      },
      "primary",
    );
  }
  function build() {
    head(t("🧱 Taller de inventos", "🧱 Inventor’s Workshop"));
    d.append(
      n(
        "p",
        t(
          "Diseña un puente, un edificio o un hábitat. Selecciona un bloque y toca las casillas.",
          "Design a bridge, building or habitat. Pick a block and tap the tiles.",
        ),
      ),
    );
    const palette = n("select");
    palette.setAttribute("aria-label", t("Material", "Material"));
    for (const x of ["🧱", "🪵", "🪨", "🟩", "💧", "🌳", "⬜"])
      palette.append(n("option", x));
    d.append(palette);
    const grid = n("div", null, "build-grid"),
      cells = Array(48).fill("⬜");
    for (let i = 0; i < 48; i++)
      b(grid, "⬜", () => {
        cells[i] = palette.value;
        grid.children[i].textContent = cells[i];
      });
    d.append(grid);
    const status = n("p");
    status.setAttribute("role", "status");
    d.append(status);
    const bar = n("div", null, "studio-bar");
    d.append(bar);
    b(bar, t("Limpiar", "Clear"), () => {
      cells.fill("⬜");
      for (const c of grid.children) c.textContent = "⬜";
    });
    b(
      bar,
      t("Guardar diseño", "Save design"),
      () => saveProject("build", cells, status),
      "primary",
    );
  }
  const locations = [
    [
      "Florida",
      "Florida",
      [
        [
          "🐊",
          "Aligátor americano",
          "American alligator",
          "Puede reemplazar dientes perdidos durante toda su vida.",
          "It can replace lost teeth throughout its life.",
          "marismas y lagos",
          "marshes and lakes",
        ],
        [
          "🐋",
          "Manatí",
          "Manatee",
          "Los manatíes son mamíferos acuáticos que comen principalmente plantas.",
          "Manatees are aquatic mammals that primarily eat plants.",
          "ríos y costas",
          "rivers and coasts",
        ],
        [
          "🦋",
          "Mariposa cebra",
          "Zebra longwing butterfly",
          "Los adultos pueden alimentarse de polen además de néctar.",
          "Adults can feed on pollen as well as nectar.",
          "jardines y bosques",
          "gardens and woodlands",
        ],
      ],
    ],
    [
      "Australia",
      "Australia",
      [
        [
          "🦘",
          "Canguro",
          "Kangaroo",
          "Su cola ayuda a sostenerlo cuando se mueve lentamente.",
          "Its tail helps support it when moving slowly.",
          "pastizales y bosques",
          "grasslands and woodlands",
        ],
        [
          "🐾",
          "Wombat",
          "Wombat",
          "Produce excrementos con forma de cubo.",
          "It produces cube-shaped poop.",
          "bosques y matorrales",
          "forests and shrublands",
        ],
        [
          "🐜",
          "Hormiga bulldog",
          "Bull ant",
          "Tiene ojos grandes y una visión muy desarrollada para una hormiga.",
          "It has large eyes and unusually well-developed vision for an ant.",
          "bosques y suelo",
          "woodlands and soil",
        ],
      ],
    ],
    [
      "Texas",
      "Texas",
      [
        [
          "🦔",
          "Armadillo de nueve bandas",
          "Nine-banded armadillo",
          "Normalmente tiene cuatro crías genéticamente idénticas por camada.",
          "It typically gives birth to four genetically identical young per litter.",
          "pastizales y bosques",
          "grasslands and woodlands",
        ],
        [
          "🦎",
          "Lagarto cornudo de Texas",
          "Texas horned lizard",
          "Puede expulsar sangre de alrededor de los ojos como defensa.",
          "It can squirt blood from around its eyes as a defense.",
          "zonas secas",
          "dry areas",
        ],
        [
          "🦋",
          "Mariposa monarca",
          "Monarch butterfly",
          "Algunas poblaciones migran miles de kilómetros.",
          "Some populations migrate thousands of kilometers.",
          "praderas y jardines",
          "meadows and gardens",
        ],
      ],
    ],
    [
      "Pennsylvania",
      "Pennsylvania",
      [
        [
          "🐻",
          "Oso negro",
          "American black bear",
          "Tiene un sentido del olfato muy desarrollado.",
          "It has a highly developed sense of smell.",
          "bosques",
          "forests",
        ],
        [
          "🪲",
          "Luciérnaga",
          "Firefly",
          "Produce luz mediante una reacción química llamada bioluminiscencia.",
          "It makes light through a chemical reaction called bioluminescence.",
          "praderas húmedas y bosques",
          "wet meadows and forests",
        ],
        [
          "🦫",
          "Castor",
          "Beaver",
          "Sus diques pueden crear humedales para muchas otras especies.",
          "Its dams can create wetlands for many other species.",
          "arroyos y estanques",
          "streams and ponds",
        ],
      ],
    ],
    [
      "Puerto Rico",
      "Puerto Rico",
      [
        [
          "🐸",
          "Coquí común",
          "Common coquí",
          "Sale del huevo como una ranita, sin una etapa de renacuajo acuático.",
          "It hatches as a tiny frog without a free-swimming tadpole stage.",
          "bosques y jardines",
          "forests and gardens",
        ],
        [
          "🦜",
          "Cotorra puertorriqueña",
          "Puerto Rican parrot",
          "Es una de las pocas especies de loros nativas de las islas del Caribe que aún sobreviven.",
          "It is one of the surviving parrot species native to the Caribbean islands.",
          "bosques",
          "forests",
        ],
        [
          "🦋",
          "Mariposa de las Antillas",
          "Antillean butterfly",
          "Como otras mariposas, experimenta metamorfosis completa.",
          "Like other butterflies, it undergoes complete metamorphosis.",
          "jardines",
          "gardens",
        ],
      ],
    ],
    [
      "Amazonía",
      "Amazon rainforest",
      [
        [
          "🐆",
          "Jaguar",
          "Jaguar",
          "A diferencia de muchos felinos, suele nadar con facilidad.",
          "Unlike many cats, it readily swims.",
          "selva y ríos",
          "rainforest and rivers",
        ],
        [
          "🦥",
          "Perezoso",
          "Sloth",
          "En el pelaje de algunos perezosos crecen algas.",
          "Algae grow in the fur of some sloths.",
          "dosel forestal",
          "forest canopy",
        ],
        [
          "🐜",
          "Hormiga bala",
          "Bullet ant",
          "Su picadura es conocida por causar dolor muy intenso.",
          "Its sting is known for causing extremely intense pain.",
          "selva tropical",
          "tropical rainforest",
        ],
      ],
    ],
  ];
  function dailyAnimal() {
    const now = new Date(),
      day = Math.floor(
        Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000,
      ),
      all = locations.flatMap((r) => r[2].map((a) => [r, a]));
    return all[(((day + subjectTrack("words")) % all.length) + all.length) % all.length];
  }
  function animalCard(a, region) {
    const card = n("article", null, "wild-card");
    card.append(
      n("span", a[0], "animal-icon"),
      n("h3", t(a[1], a[2])),
      n("p", t("Lugar: ", "Location: ") + t(region[0], region[1])),
      n("p", t("Hábitat: ", "Habitat: ") + t(a[5], a[6])),
      n("strong", t("🤯 Dato sorprendente", "🤯 Amazing fact")),
      n("p", t(a[3], a[4])),
    );
    const status = n("p");
    status.setAttribute("role", "status");
    b(card, t("🔊 Escuchar", "🔊 Listen"), () =>
      speak(t(a[1], a[2]) + ". " + t(a[3], a[4]), status),
    ).setAttribute("aria-label", t("Escuchar · ", "Listen · ") + t(a[1],a[2]));
    card.append(status);
    return card;
  }
  function wild(selected) {
    head(
      t("🌎 Explorador de animales e insectos", "🌎 Animal & Insect Explorer"),
    );
    const [region, a] = dailyAnimal();
    d.append(
      n("h3", t("⭐ Animal del día", "⭐ Animal of the Day")),
      animalCard(a, region),
      n("h3", t("Elige un lugar", "Choose a location")),
    );
    const select = n("select");
    select.setAttribute("aria-label", t("Lugar", "Location"));
    locations.forEach((r, i) => {
      const o = n("option", t(r[0], r[1]));
      o.value = i;
      select.append(o);
    });
    if (Number.isInteger(selected) && locations[selected]) select.value = String(selected);
    d.append(select);
    const cards = n("div");
    d.append(cards);
    function show() {
      const r = locations[Number(select.value)];
      cards.replaceChildren(...r[2].map((a) => animalCard(a, r)));
      b(
        cards,
        t("Reto de descubrimiento", "Discovery challenge"),
        () => wildQuiz(r),
        "primary",
      );
    }
    select.onchange = show;
    show();
  }
  function wildQuiz(region, last) {
    head(t("🐾 Reto de descubrimiento", "🐾 Discovery challenge"));
    const pool = region[2].filter(item => item !== last);
    const a = pool[Math.floor(Math.random() * pool.length)];
    d.append(
      n(
        "h3",
        t(
          "¿A qué animal pertenece este dato?",
          "Which animal matches this fact?",
        ),
      ),
      n("p", t(a[3], a[4])),
    );
    const status = n("p");
    status.setAttribute("role", "status");
    let done = false;
    const choices = n("div");
    d.append(choices);
    for (const x of shuffle(region[2]))
      b(choices, x[0] + " " + t(x[1], x[2]), event => {
        if (done) return;
        if (x === a) {
          done = true;
          saved.stars++;
          persist();
          status.textContent = t("¡Correcto! ⭐", "Correct! ⭐");
          b(
            d,
            t("Otro reto", "Another challenge"),
            () => wildQuiz(region, a),
            "primary",
          ).focus();
          for (const button of choices.children) button.disabled = true;
        } else {
          status.textContent = t("Pista · Hábitat: ", "Hint · Habitat: ") + t(a[5], a[6]);
          event.currentTarget.disabled = true;
          choices.querySelector("button:enabled")?.focus();
        }
      });
    d.append(status);
    b(d, t("Volver", "Back"), () => {
      wild(locations.indexOf(region));
      d.querySelector("select").focus();
    });
    d.scrollTop = 0;
    const question = d.querySelector("h3");
    question.tabIndex = -1;
    question.focus({preventScroll:true});
  }
  function portfolio() {
    head(t("🖼️ Mi portafolio", "🖼️ My Portfolio"));
    d.append(
      n(
        "p",
        t(
          "Guardado localmente para este jugador.",
          "Saved locally for this player.",
        ),
      ),
    );
    const list = projects();
    if (!list.length)
      d.append(n("p", t("Todavía no hay proyectos.", "No projects yet.")));
    for (const p of list) {
      const card = n("article", null, "studio-project");
      card.append(
        n(
          "strong",
          ({ art: "🎨", story: "✍️", melody: "🎹", beat: "🎼", build: "🧱" }[
            p.type
          ] || "✦") +
            " " +
            new Date(p.date).toLocaleDateString(language),
        ),
      );
      if (
        p.type === "art" &&
        typeof p.content === "string" &&
        p.content.startsWith("data:image/png;base64,")
      ) {
        const img = n("img");
        img.src = p.content;
        img.alt = t("Dibujo guardado", "Saved drawing");
        card.append(img);
      } else if (p.type === "story") {
        card.append(n("h3", p.content.title), n("p", p.content.text));
      } else if (p.type === "build") {
        card.append(n("p", p.content.join(" ")));
      } else if (p.type === "melody" || p.type === "beat") {
        b(card, t("▶ Reproducir", "▶ Play"), async () => {
          stop();
          audio();
          const token = runToken;
          if (p.type === "melody") {
            for (const [inst, i] of p.content) {
              if (token !== runToken) return;
              sound(inst, notes[i][1]);
              await new Promise((r) => setTimeout(r, 300));
            }
          } else {
            for (let j = 0; j < 8; j++) {
              if (token !== runToken) return;
              ["drum", "bass", "guitar", "piano"].forEach((inst, i) => {
                if (p.content[i]?.[j]) sound(inst, notes[i * 2][1]);
              });
              await new Promise((r) => setTimeout(r, 300));
            }
          }
        });
        b(card, t("Detener", "Stop"), stop);
      }
      const del = b(card, t("Eliminar", "Remove"), () => {
        del.textContent = t("Confirmar eliminación", "Confirm removal");
        del.onclick = async () => {
          const store=portfolioStore();
          const index=store.data.findIndex(x=>x.id===p.id);
          if(index<0)return;
          del.disabled=true;
          store.data.splice(index,1);
          if(await store.save()) portfolio();
          else {
            store.data.splice(index,0,p);
            del.textContent=t("No se pudo eliminar","Could not remove");
          }
        };
      });
      d.append(card);
    }
  }
  document.getElementById("language").addEventListener("change", () => {
    if (d.open) d.close();
    hub();
  });
  hub();
});
