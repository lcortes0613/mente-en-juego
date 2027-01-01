document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const E = (id) => document.getElementById(id),
    t = (es, en) => L(es, en),
    el = (tag, txt, cls) => {
      const n = document.createElement(tag);
      if (txt != null) n.textContent = txt;
      if (cls) n.className = cls;
      return n;
    };
  const button = (p, txt, fn, cls = "soft") => {
    const b = el("button", txt, cls);
    b.type = "button";
    b.onclick = fn;
    p.append(b);
    return b;
  };
  const select = (p, label, options, value, change) => {
    const l = el("label", label, "learn31-label"),
      s = el("select");
    for (const [v, n] of options) {
      const o = el("option", n);
      o.value = v;
      s.append(o);
    }
    s.value = value;
    s.onchange = () => change(s.value);
    l.append(s);
    p.append(l);
    return s;
  };
  const section = el("section");
  section.id = "learning31";
  E("activities").append(section);
  const dialog = el("dialog");
  dialog.id = "learning31-dialog";
  dialog.setAttribute("aria-labelledby", "learning31-title");
  document.body.append(dialog);
  let speech = null;
  function quiet() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    speech = null;
  }
  function speak31(text, lang, status) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      status.textContent = t("Voz no disponible.", "Speech unavailable.");
      return;
    }
    if (speech) {
      quiet();
      return;
    }
    speech = new SpeechSynthesisUtterance(text);
    speech.lang = lang;
    const voice = window.speechSynthesis
      .getVoices()
      .find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2)));
    if (voice) speech.voice = voice;
    speech.rate = 0.85;
    speech.onend = () => (speech = null);
    speech.onerror = () => {
      speech = null;
      status.textContent = t(
        "No se pudo reproducir la voz.",
        "Speech could not play.",
      );
    };
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(speech);
  }
  function active() {
    try {
      return (
        JSON.parse(localStorage.getItem("mente-profiles-v3") || "null")
          ?.active || "original"
      );
    } catch {
      return "original";
    }
  }
  const learningKey = "mente-learning-v31";
  const journal=moduleStore(learningKey, entry=>
    recordObject(entry) && recordObject(entry.notes) && recordObject(entry.skills) &&
    Object.values(entry.notes).every(note=>typeof note==='string') &&
    Object.values(entry.skills).every(skill=>recordObject(skill) &&
      Number.isSafeInteger(skill.right) && Number.isSafeInteger(skill.wrong)));
  const data=journal.data;
  function record() {
    const id = active();
    if (!Object.prototype.hasOwnProperty.call(data, id))
      data[id] = { notes: {}, skills: {}, target: "en", level: "A1" };
    return data[id];
  }
  let storageError = false;
  async function save() {
    const ok=await journal.save();
    storageError=!ok;
    return ok;
  }
  const subjectNames = {
    math: ["Matemáticas", "Math"],
    words: ["Lectura y vocabulario", "Reading and vocabulary"],
    logic: ["Lógica", "Logic"],
    science: ["Ciencias", "Science"],
    language: ["Idiomas", "Languages"],
    health: ["Salud", "Health"],
    coding: ["Programación", "Coding"],
  };
  function skillKey(subject, skill) {
    return subject + "|" + skill;
  }
  function log(subject, skill, correct) {
    const r = record(),
      k = skillKey(subject, skill),
      s = r.skills[k] || (r.skills[k] = { right: 0, wrong: 0, last: 0 });
    s[correct ? "right" : "wrong"]++;
    s.last = Date.now();
    save();
  }
  const originalAnswer = answer;
  answer = function (b, c) {
    if (!reviewing && !locked && !b.disabled && questions[step])
      log(
        game,
        game === "math" ? "grade:" + saved.grade : "general",
        c === questions[step].answer,
      );
    return originalAnswer(b, c);
  };
  function header(title) {
    quiet();
    dialog.replaceChildren();
    const top = el("div", null, "game-top"),
      h = el("h2", title);
    h.id = "learning31-title";
    top.append(h);
    button(top, t("Salir", "Exit"), () => dialog.close());
    dialog.append(top);
    if (!dialog.open) dialog.showModal();
  }
  dialog.addEventListener("close", quiet);
  function hub() {
    if (
      !["idiomas", "cuaderno", "evaluaciones", "salud", "perfil"].includes(page)
    ) {
      section.remove();
      return;
    }
    section.replaceChildren();
    const g = el("div", null, "learn-grid");
    section.append(g);
    for (const [icon, es, en, descEs, descEn, fn] of [
      [
        "🌎",
        "Academia de idiomas",
        "Language Academy",
        "Historias animadas, conversaciones y práctica A1–C2.",
        "Animated stories, conversations and A1–C2 practice.",
        () =>
          window.openLanguageAdventures45
            ? window.openLanguageAdventures45(languages)
            : languages(),
      ],
      [
        "📒",
        "Mi cuaderno",
        "My Notebook",
        "Guarda tus ideas y apuntes por materia.",
        "Keep your ideas and subject notes.",
        notebook,
      ],
      [
        "📊",
        "Mi progreso",
        "Learning Dashboard",
        "Descubre qué necesitas practicar.",
        "Find out what to practice next.",
        dashboard,
      ],
      [
        "📝",
        "Centro de evaluación",
        "Assessment Center",
        "Quizzes por materia, resultados y recomendaciones.",
        "Subject quizzes, results and practice recommendations.",
        () => (window.openAssess45 ? window.openAssess45() : dashboard()),
      ],
      [
        "🩺",
        "Salud y bienestar",
        "Health Academy",
        "Explora huesos, músculos, piel, órganos y más.",
        "Explore bones, muscles, skin, organs and more.",
        () =>
          window.openHealthAtlas45
            ? window.openHealthAtlas45(health)
            : health(),
      ],
    ]) {
      if (
        {
          "🌎": "idiomas",
          "📒": "cuaderno",
          "📊": "perfil",
          "📝": "evaluaciones",
          "🩺": "salud",
        }[icon] !== page
      )
        continue;
      const c = el("article", null, "learn-tile");
      c.append(
        el("span", icon, "big-icon"),
        el("h3", t(es, en)),
        el("p", t(descEs, descEn)),
      );
      button(c, t("Explorar", "Explore"), fn);
      g.append(c);
    }
  }
  const languageBank = {
    A1: [
      ["Hola", "Hello"],
      ["Gracias", "Thank you"],
      ["Buenos días", "Good morning"],
      ["El libro", "The book"],
      ["Tengo un perro", "I have a dog"],
      ["¿Cómo estás?", "How are you?"],
    ],
    A2: [
      ["¿Dónde está la estación?", "Where is the station?"],
      ["Quisiera un vaso de agua", "I would like a glass of water"],
      ["Ayer fui al parque", "Yesterday I went to the park"],
      ["Mi hermana está cocinando", "My sister is cooking"],
      ["Necesito comprar pan", "I need to buy bread"],
      ["¿Cuánto cuesta?", "How much does it cost?"],
    ],
    B1: [
      ["Si llueve, nos quedaremos en casa", "If it rains, we will stay home"],
      [
        "He estado estudiando toda la tarde",
        "I have been studying all afternoon",
      ],
      [
        "Aunque estaba cansada, terminé el proyecto",
        "Although I was tired, I finished the project",
      ],
      [
        "Me gustaría aprender a tocar la guitarra",
        "I would like to learn to play the guitar",
      ],
      ["No sabía que venías hoy", "I did not know you were coming today"],
      ["Te llamaré cuando llegue", "I will call you when I arrive"],
    ],
    B2: [
      [
        "Es fundamental que todos participen",
        "It is essential that everyone participate",
      ],
      [
        "Si hubiera sabido la verdad, habría actuado de otra manera",
        "If I had known the truth, I would have acted differently",
      ],
      [
        "A pesar de las dificultades, lograron su objetivo",
        "Despite the difficulties, they achieved their goal",
      ],
      [
        "La propuesta fue rechazada por falta de evidencia",
        "The proposal was rejected due to a lack of evidence",
      ],
      [
        "No solo es útil, sino también accesible",
        "It is not only useful but also accessible",
      ],
      [
        "Conviene revisar los datos antes de concluir",
        "It is advisable to review the data before drawing a conclusion",
      ],
    ],
    C1: [
      [
        "Cabe destacar que los resultados son preliminares",
        "It is worth noting that the results are preliminary",
      ],
      [
        "El argumento carece de fundamento empírico",
        "The argument lacks empirical support",
      ],
      [
        "Lejos de resolver el conflicto, la medida lo agravó",
        "Far from resolving the conflict, the measure made it worse",
      ],
      [
        "No se puede descartar una interpretación alternativa",
        "An alternative interpretation cannot be ruled out",
      ],
      [
        "Su postura refleja una comprensión matizada del asunto",
        "Their position reflects a nuanced understanding of the issue",
      ],
      [
        "La conclusión se desprende de las premisas expuestas",
        "The conclusion follows from the premises presented",
      ],
    ],
    C2: [
      [
        "La aparente contradicción se disipa al examinar los supuestos subyacentes",
        "The apparent contradiction disappears when the underlying assumptions are examined",
      ],
      [
        "La ambivalencia del narrador pone de relieve la fragilidad de su relato",
        "The narrator’s ambivalence highlights the fragility of their account",
      ],
      [
        "No por ser plausible deja una hipótesis de requerir corroboración",
        "A hypothesis still requires corroboration even if it is plausible",
      ],
      [
        "El alcance de la inferencia queda condicionado por la representatividad de la muestra",
        "The scope of the inference depends on how representative the sample is",
      ],
      [
        "Su razonamiento soslaya una distinción conceptualmente decisiva",
        "Their reasoning overlooks a conceptually crucial distinction",
      ],
      [
        "El texto articula una crítica sutil sin incurrir en simplificaciones",
        "The text articulates a subtle critique without resorting to oversimplification",
      ],
    ],
  };
  const levels = [
    ["A1", "A1 · Beginner / Principiante"],
    ["A2", "A2 · Elementary / Elemental"],
    ["B1", "B1 · Intermediate / Intermedio"],
    ["B2", "B2 · Upper intermediate / Intermedio alto"],
    ["C1", "C1 · Advanced / Avanzado"],
    ["C2", "C2 · Proficient / Competente"],
  ];
  function languages() {
    header(t("🌎 Academia de idiomas", "🌎 Language Academy"));
    const r = record();
    dialog.append(
      el(
        "p",
        t(
          "Elige el idioma y nivel. Son retos de práctica, no una prueba oficial de dominio.",
          "Choose a language and level. These are practice challenges, not an official proficiency assessment.",
        ),
      ),
    );
    const bar = el("div", null, "learn31-bar");
    dialog.append(bar);
    select(
      bar,
      t("Idioma a aprender", "Language to learn"),
      [
        ["en", "English"],
        ["es", "Español"],
      ],
      r.target,
      (v) => {
        r.target = v;
        save();
        languages();
      },
    );
    select(bar, t("Nivel", "Level"), levels, r.level, (v) => {
      r.level = v;
      save();
      languages();
    });
    const modes = el("div", null, "learn31-bar");
    dialog.append(modes);
    button(
      modes,
      t("Traducir", "Translate"),
      () => languageRound("translation"),
      "primary",
    );
    button(
      modes,
      t("Escuchar", "Listening"),
      () => languageRound("listening"),
      "primary",
    );
    button(
      modes,
      t("Ordenar palabras", "Sentence builder"),
      () => languageRound("sentence"),
      "primary",
    );
    const stats = r.skills[skillKey("language", r.target + ":" + r.level)];
    dialog.append(
      el(
        "p",
        stats
          ? t("Intentos: ", "Attempts: ") + (stats.right + stats.wrong)
          : t("¡Empieza tu primera misión!", "Start your first mission!"),
      ),
    );
  }
  function languageRound(mode) {
    const r = record(),
      level = r.level,
      target = r.target,
      idx = target === "en" ? 1 : 0,
      other = 1 - idx,
      pairs = shuffle(languageBank[level] || languageBank.A1).slice(0, 5);
    let turn = 0;
    function draw() {
      header(t("🌎 Misión de idioma", "🌎 Language mission") + " · " + level);
      const pair = pairs[turn],
        status = el("p", null, "learn31-status");
      status.setAttribute("role", "status");
      dialog.append(el("p", t("Reto ", "Challenge ") + (turn + 1) + "/5"));
      const question = el(
        "h3",
        mode === "listening"
          ? t(
              "Escucha y elige el significado.",
              "Listen and choose the meaning.",
            )
          : mode === "sentence"
            ? t("Construye esta frase: ", "Build this sentence: ") + pair[other]
            : pair[other],
      );
      dialog.append(question);
      if (mode === "listening")
        button(dialog, t("🔊 Escuchar / detener", "🔊 Listen / stop"), () =>
          speak31(pair[idx], target === "en" ? "en-US" : "es-US", status),
        );
      let done = false;
      const controls = el("div", null, "learn31-choices");
      dialog.append(controls, status);
      const next = () => {
        if (++turn === pairs.length) {
          saved.rounds++;
          persist();
          header(t("🏆 Misión completada", "🏆 Mission complete"));
          dialog.append(
            el(
              "p",
              t(
                "¡Sigue practicando a tu ritmo!",
                "Keep practicing at your own pace!",
              ),
            ),
          );
          button(dialog, t("Volver", "Back"), languages, "primary");
        } else draw();
      };
      function check(correct) {
        if (done) return;
        log("language", target + ":" + level, correct);
        status.textContent = correct
          ? t("¡Correcto! ⭐", "Correct! ⭐")
          : t("Prueba otra vez.", "Try again.");
        if (correct) {
          done = true;
          saved.stars++;
          persist();
          for (const b of controls.querySelectorAll("button"))
            b.disabled = true;
          button(dialog, t("Continuar", "Continue"), next, "primary");
        }
      }
      if (mode === "sentence") {
        const tokens = pair[idx].split(" "),
          selected = [],
          out = el("p", null, "learn31-card");
        controls.before(out);
        const buttons = [];
        function reset() {
          selected.length = 0;
          out.textContent = "";
          buttons.forEach((b) => (b.disabled = false));
        }
        for (const token of shuffle(tokens)) {
          const b = button(controls, token, () => {
            selected.push(token);
            out.textContent = selected.join(" ");
            b.disabled = true;
          });
          buttons.push(b);
        }
        button(dialog, t("Borrar", "Clear"), () => {
          if (!done) reset();
        });
        button(dialog, t("Comprobar", "Check"), () => {
          if (!done && selected.length === tokens.length) {
            check(selected.join(" ") === pair[idx]);
            if (!done) reset();
          } else if (!done)
            status.textContent = t(
              "Usa todas las palabras.",
              "Use all the words.",
            );
        });
      } else {
        const answerText = pair[mode === "listening" ? other : idx],
          choices = shuffle([
            answerText,
            ...shuffle(languageBank[level].filter((p) => p !== pair))
              .slice(0, 3)
              .map((p) => p[mode === "listening" ? other : idx]),
          ]);
        for (const c of choices) {
          const b = button(controls, c, () => {
            if (done) return;
            check(c === answerText);
            b.classList.add(c === answerText ? "right" : "wrong");
            b.disabled = true;
          });
        }
      }
    }
    draw();
  }
  function notebook() {
    header(t("📒 Mi cuaderno", "📒 My Notebook"));
    const r = record(),
      bar = el("div", null, "learn31-bar"),
      status = el("p", null, "learn31-status");
    status.setAttribute("role", "status");
    let subject = "general";
    const textarea = el("textarea", null, "learn31-note");
    textarea.maxLength = 20000;
    textarea.setAttribute(
      "aria-label",
      t("Apuntes personales", "Personal notes"),
    );
    textarea.placeholder = t(
      "Escribe tus ideas aquí…",
      "Write your ideas here…",
    );
    const load = () => {
      textarea.value = r.notes[subject] || "";
      status.textContent = "";
    };
    select(
      bar,
      t("Materia", "Subject"),
      [
        ["general", t("General", "General")],
        ...Object.entries(subjectNames).map(([k, v]) => [k, t(...v)]),
      ],
      subject,
      (v) => {
        subject = v;
        load();
      },
    );
    dialog.append(
      bar,
      el(
        "p",
        t(
          "Tus notas se guardan en este navegador y perfil. Evita escribir información privada.",
          "Notes stay in this browser and player profile. Avoid writing private information.",
        ),
      ),
      textarea,
      status,
    );
    textarea.oninput = async () => {
      r.notes[subject] = textarea.value;
      status.textContent = await save()
        ? t("Guardado ✓", "Saved ✓")
        : t("No se pudo guardar.", "Could not save.");
    };
    button(dialog, t("🔊 Leer notas", "🔊 Read notes"), () => {
      if (textarea.value.trim())
        speak31(textarea.value, language === "en" ? "en-US" : "es-US", status);
    });
    load();
  }
  function skillLabel(key) {
    const [s, k] = key.split("|"),
      name = t(...(subjectNames[s] || [s, s]));
    return (
      name +
      " · " +
      (k === "general"
        ? t("Práctica general", "General practice")
        : k.startsWith("grade:")
          ? gradeName(Number(k.slice(6)))
          : k)
    );
  }
  function dashboard() {
    header(t("📊 Mi progreso", "📊 Learning Dashboard"));
    if (window.openAssess45)
      button(
        dialog,
        t(
          "📝 Quizzes y diagnóstico de práctica",
          "📝 Quizzes and practice assessment",
        ),
        () => {
          dialog.close();
          window.openAssess45();
        },
        "primary",
      );
    const r = record();
    dialog.append(
      el(
        "p",
        "⭐ " +
          saved.stars +
          " · " +
          saved.rounds +
          " " +
          t("aventuras", "adventures"),
      ),
      el(
        "p",
        t(
          "Recomendaciones basadas en aciertos e intentos desde esta actualización. No son una evaluación escolar.",
          "Recommendations use correct and incorrect attempts recorded since this update. They are not a school assessment.",
        ),
      ),
    );
    const list = Object.entries(r.skills).sort((a, b) => {
      const rate = (x) => x.right / (x.right + x.wrong || 1);
      return rate(a[1]) - rate(b[1]);
    });
    if (!list.length)
      dialog.append(
        el(
          "p",
          t(
            "Todavía no hay intentos registrados. Empieza un reto para obtener recomendaciones.",
            "No attempts recorded yet. Start a challenge to get recommendations.",
          ),
        ),
      );
    for (const [key, s] of list) {
      const total = s.right + s.wrong,
        rate = Math.round((100 * s.right) / Math.max(1, total)),
        card = el("div", null, "learn31-card");
      card.append(
        el("strong", skillLabel(key)),
        el(
          "p",
          total < 5
            ? t("En aprendizaje", "Learning")
            : rate < 80
              ? t("Necesita práctica", "Needs practice")
              : t("Buen progreso", "Good progress"),
        ),
      );
      const track = el("div", null, "learn31-progress"),
        fill = el("span");
      fill.style.width = rate + "%";
      track.append(fill);
      card.append(
        track,
        el("small", rate + "% · " + total + " " + t("intentos", "attempts")),
      );
      const sKey = key.split("|")[0];
      button(card, t("Practicar", "Practice"), () => {
        if (sKey === "language") {
          languages();
        } else if (sKey === "health") {
          health();
        } else if (["math", "words", "logic", "science"].includes(sKey)) {
          dialog.close();
          startDrill(sKey,key);
        }
      });
      dialog.append(card);
    }
    const notStarted = Object.keys(subjectNames).filter(
      (s) => !list.some(([k]) => k.startsWith(s + "|")),
    );
    if (notStarted.length) {
      dialog.append(
        el("h3", t("Sin datos de práctica", "No recorded practice")),
      );
      dialog.append(
        el("p", notStarted.map((s) => t(...subjectNames[s])).join(" · ")),
      );
    }
    if (storageError)
      dialog.append(
        el(
          "p",
          t(
            "El almacenamiento local no está disponible.",
            "Local storage is unavailable.",
          ),
        ),
      );
  }
  const healthBank = [
    [
      [
        "hygiene",
        "¿Cuándo debes lavarte las manos?",
        "Antes de comer",
        "Después de dormir solamente",
        "Nunca",
        "When should you wash your hands?",
        "Before eating",
        "Only after sleeping",
        "Never",
      ],
      [
        "body",
        "¿Con qué parte del cuerpo escuchas?",
        "Oídos",
        "Rodillas",
        "Nariz",
        "Which body part helps you hear?",
        "Ears",
        "Knees",
        "Nose",
      ],
      [
        "emotions",
        "¿Qué puedes hacer si estás triste?",
        "Hablar con un adulto de confianza",
        "Esconder todos tus sentimientos",
        "Lastimar a alguien",
        "What can you do when you feel sad?",
        "Talk to a trusted adult",
        "Hide all your feelings",
        "Hurt someone",
      ],
      [
        "habits",
        "¿Qué necesita tu cuerpo todos los días?",
        "Agua",
        "Solo dulces",
        "Nada",
        "What does your body need every day?",
        "Water",
        "Only candy",
        "Nothing",
      ],
    ],
    [
      [
        "hygiene",
        "¿Cuánto tiempo debes lavarte las manos con jabón?",
        "Al menos 20 segundos",
        "1 segundo",
        "Sin jabón",
        "How long should you wash your hands with soap?",
        "At least 20 seconds",
        "1 second",
        "Without soap",
      ],
      [
        "body",
        "¿Qué órgano bombea la sangre?",
        "Corazón",
        "Estómago",
        "Pulmones",
        "Which organ pumps blood?",
        "Heart",
        "Stomach",
        "Lungs",
      ],
      [
        "nutrition",
        "¿Qué ayuda a tener una alimentación variada?",
        "Comer diferentes tipos de alimentos",
        "Comer un solo alimento siempre",
        "Evitar el agua",
        "What helps you have a varied diet?",
        "Eating different kinds of food",
        "Eating only one food forever",
        "Avoiding water",
      ],
      [
        "safety",
        "Si ves un incendio, ¿qué debes hacer?",
        "Salir y avisar a un adulto o a emergencias",
        "Esconderte",
        "Volver por juguetes",
        "If you see a fire, what should you do?",
        "Get out and alert an adult or emergency services",
        "Hide",
        "Go back for toys",
      ],
    ],
    [
      [
        "body",
        "¿Qué órganos intercambian oxígeno y dióxido de carbono?",
        "Pulmones",
        "Riñones",
        "Huesos",
        "Which organs exchange oxygen and carbon dioxide?",
        "Lungs",
        "Kidneys",
        "Bones",
      ],
      [
        "hygiene",
        "¿Por qué es importante lavarse las manos?",
        "Ayuda a reducir la propagación de gérmenes",
        "Elimina todas las enfermedades",
        "Sustituye el sueño",
        "Why is handwashing important?",
        "It helps reduce the spread of germs",
        "It eliminates every disease",
        "It replaces sleep",
      ],
      [
        "emotions",
        "¿Qué es una buena forma de expresar enojo?",
        "Hablar sin lastimar a otros",
        "Insultar a alguien",
        "Romper objetos",
        "What is a healthy way to express anger?",
        "Speak without hurting others",
        "Insult someone",
        "Break objects",
      ],
      [
        "nutrition",
        "¿Qué nutriente contribuye al crecimiento y reparación de tejidos?",
        "Proteína",
        "Agua solamente",
        "Sal solamente",
        "Which nutrient contributes to tissue growth and repair?",
        "Protein",
        "Water alone",
        "Salt alone",
      ],
    ],
    [
      [
        "body",
        "¿Qué sistema transporta oxígeno y nutrientes por el cuerpo?",
        "Circulatorio",
        "Digestivo",
        "Esquelético",
        "Which system transports oxygen and nutrients around the body?",
        "Circulatory",
        "Digestive",
        "Skeletal",
      ],
      [
        "puberty",
        "¿Es normal que la pubertad comience a edades distintas?",
        "Sí",
        "No",
        "Todos empiezan el mismo día",
        "Can puberty normally begin at different ages?",
        "Yes",
        "No",
        "Everyone starts on the same day",
      ],
      [
        "boundaries",
        "¿Qué significa respetar un límite personal?",
        "Aceptar el no de otra persona",
        "Insistir hasta que cambie de opinión",
        "Ignorar lo que siente",
        "What does respecting a personal boundary mean?",
        "Accepting another person’s no",
        "Insisting until they change their mind",
        "Ignoring their feelings",
      ],
      [
        "sleep",
        "¿Qué hábito favorece el sueño?",
        "Mantener horarios regulares",
        "Dormir a horas distintas cada noche",
        "Tomar cafeína antes de dormir",
        "Which habit supports sleep?",
        "Keeping a regular schedule",
        "Sleeping at different times every night",
        "Having caffeine before bed",
      ],
    ],
    [
      [
        "body",
        "¿Qué función principal tienen los riñones?",
        "Filtrar la sangre y regular líquidos",
        "Producir todos los glóbulos rojos",
        "Bombear sangre",
        "What is a major function of the kidneys?",
        "Filter blood and regulate fluids",
        "Produce all red blood cells",
        "Pump blood",
      ],
      [
        "prevention",
        "¿Cómo ayudan las vacunas?",
        "Preparan al sistema inmunitario para responder",
        "Curan todas las infecciones",
        "Sustituyen toda atención médica",
        "How do vaccines help?",
        "Prepare the immune system to respond",
        "Cure all infections",
        "Replace all medical care",
      ],
      [
        "mental health",
        "¿Qué puede ayudar si el estrés afecta tu vida diaria?",
        "Buscar apoyo de un adulto de confianza o profesional",
        "Ignorarlo siempre",
        "Aislarte por completo",
        "What can help when stress affects daily life?",
        "Seek support from a trusted adult or professional",
        "Always ignore it",
        "Completely isolate yourself",
      ],
      [
        "safety",
        "¿Qué reduce el riesgo de lesiones en un auto?",
        "Usar correctamente el cinturón de seguridad",
        "Sentarse sin cinturón",
        "Distraer al conductor",
        "What reduces injury risk in a car?",
        "Wearing a seat belt correctly",
        "Sitting without a seat belt",
        "Distracting the driver",
      ],
    ],
  ];
  function health() {
    header(t("🩺 Salud y bienestar", "🩺 Health Academy"));
    dialog.append(
      el(
        "p",
        t(
          "Aprende sobre tu cuerpo, higiene, hábitos, emociones y seguridad. No se recopilan datos médicos personales.",
          "Learn about your body, hygiene, habits, emotions and safety. No personal medical information is collected.",
        ),
      ),
      el("p", gradeName(subjectTrack("science"))),
    );
    button(
      dialog,
      t("Comenzar misión", "Start mission"),
      healthRound,
      "primary",
    );
  }
  function healthRound() {
    const g = subjectTrack("science"),
      bank = shuffle(
        healthBank[g <= 0 ? 0 : g <= 2 ? 1 : g <= 5 ? 2 : g <= 8 ? 3 : 4],
      );
    let i = 0;
    function draw() {
      header(t("🩺 Explorador de salud", "🩺 Health Explorer"));
      const item = bank[i],
        j = language === "en" ? 5 : 1,
        question = item[j],
        correct = item[j + 1],
        choices = shuffle(item.slice(j + 1, j + 4));
      dialog.append(
        el("p", t("Reto ", "Challenge ") + (i + 1) + "/" + bank.length),
        el("h3", question),
      );
      const status = el("p", null, "learn31-status");
      status.setAttribute("role", "status");
      button(dialog, t("🔊 Escuchar", "🔊 Listen"), () =>
        speak31(
          question + ". " + choices.join(". "),
          language === "en" ? "en-US" : "es-US",
          status,
        ),
      );
      const grid = el("div", null, "learn31-choices");
      dialog.append(grid, status);
      let done = false;
      for (const c of choices) {
        const b = button(grid, c, () => {
          if (done) return;
          log("health", item[0], c === correct);
          if (c !== correct) {
            b.disabled = true;
            b.classList.add("wrong");
            status.textContent = t(
              "Prueba otra opción.",
              "Try another choice.",
            );
            return;
          }
          done = true;
          b.classList.add("right");
          saved.stars++;
          persist();
          status.textContent = t("¡Correcto! ⭐", "Correct! ⭐");
          for (const x of grid.children) x.disabled = true;
          button(
            dialog,
            t("Continuar", "Continue"),
            () => {
              if (++i < bank.length) draw();
              else {
                saved.rounds++;
                persist();
                header(t("🏆 Misión completada", "🏆 Mission complete"));
                button(dialog, t("Volver", "Back"), health, "primary");
              }
            },
            "primary",
          );
        });
      }
    }
    draw();
  }
  E("language").addEventListener("change", () => {
    quiet();
    if (dialog.open) dialog.close();
    hub();
  });
  hub();
});
