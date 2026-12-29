document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const t = (es, en) => L(es, en),
    E = (id) => document.getElementById(id),
    n = (tag, txt, cls) => {
      const e = document.createElement(tag);
      if (txt != null) e.textContent = txt;
      if (cls) e.className = cls;
      return e;
    };
  const btn = (p, txt, fn, cls) => {
    const b = n("button", txt, cls);
    b.type = "button";
    b.onclick = fn;
    p.append(b);
    return b;
  };
  const root = n("section");
  root.id = "quest4";
  E("activities").prepend(root);
  const d = n("dialog");
  d.id = "quest4-dialog";
  d.setAttribute("aria-labelledby", "q4-title");
  document.body.append(d);
  let raf = 0,
    run = 0,
    voice = null;
  function halt() {
    run++;
    cancelAnimationFrame(raf);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    voice = null;
  }
  d.addEventListener("close", halt);
  function showSection(id) {
    location.href = linkTo(id === "learning31" ? "categorias" : "crear");
  }
  function hub() {
    root.replaceChildren();
    const h = n("div", null, "q4head");
    h.append(
      n("h2", t("🗺️ Tu mundo de aventuras", "🗺️ Your adventure world")),
      n("strong", "LEVEL " + Math.max(1, 1 + Math.floor(saved.stars / 20))),
    );
    root.append(
      h,
      n(
        "p",
        t(
          "Salta, explora y descubre. Elige un mundo para comenzar.",
          "Jump, explore and discover. Pick a world to begin.",
        ),
      ),
    );
    const map = n("div", null, "q4map");
    const art = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    art.setAttribute("viewBox", "0 0 600 400");
    art.setAttribute("preserveAspectRatio", "none");
    art.setAttribute("aria-hidden", "true");
    art.innerHTML =
      '<defs><pattern id="q4waves" width="64" height="40" patternUnits="userSpaceOnUse"><path d="M0 20 Q16 10 32 20 T64 20" fill="none" stroke="#7bd8f1" stroke-opacity=".25" stroke-width="3"/></pattern></defs><rect width="600" height="400" rx="30" fill="#225b83"/><rect width="600" height="400" fill="url(#q4waves)"/><path d="M100 65 C210 120 300 0 500 65 S360 210 300 200 S20 255 100 335 S380 270 500 335" fill="none" stroke="#f6df9b" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 17"/>';
    map.append(art);
    const worlds = [
      [
        "🏰",
        "Reino matemático",
        "Math Kingdom",
        "Juegos matemáticos",
        "Math games",
        () =>
          window.openSubjectWorld42
            ? window.openSubjectWorld42("math")
            : quest("math"),
      ],
      [
        "🌳",
        "Bosque de palabras",
        "Word Forest",
        "Aventuras de palabras",
        "Word adventures",
        () =>
          window.openSubjectWorld42
            ? window.openSubjectWorld42("words")
            : quest("words"),
      ],
      [
        "🪐",
        "Planeta ciencia",
        "Science Planet",
        "Juegos de ciencia",
        "Science games",
        () =>
          window.openSubjectWorld42
            ? window.openSubjectWorld42("science")
            : quest("science"),
      ],
      [
        "🏎️",
        "Pista de carreras",
        "Racing Track",
        "Acelera",
        "Race",
        () => {
          const x = Array.from(document.querySelectorAll(".v3panel")).find(
            (p) => p.querySelector("h2")?.textContent.includes("🏎️"),
          );
          if (x) x.scrollIntoView({ block: "start" });
        },
      ],
      [
        "🌍",
        "Academia",
        "Learning Academy",
        "Aprende",
        "Learn",
        () => showSection("learning31"),
      ],
      [
        "🎨",
        "Isla creativa",
        "Creative Island",
        "Crea y explora",
        "Create and explore",
        () => showSection("creative32"),
      ],
    ];
    for (const [icon, es, en, des, den, fn] of worlds) {
      const b = btn(map, "", fn, "q4island");
      b.append(
        n("span", icon, "q4icon"),
        n("strong", t(es, en)),
        n("small", t(des, den)),
      );
    }
    root.append(map);
  }
  function quest(subject) {
    halt();
    const token = run;
    d.replaceChildren();
    const top = n("div", null, "game-top"),
      title = n("h2", t("💎 Explorador de tesoros", "💎 Treasure Explorer"));
    title.id = "q4-title";
    top.append(title);
    btn(top, t("Salir", "Exit"), () => d.close(), "soft");
    d.append(top);
    const hud = n("div", null, "q4hud"),
      counter = n("span"),
      coins = n("span");
    hud.append(counter, coins);
    const frame = n("div", null, "q4stage"),
      canvas = n("canvas");
    canvas.width = 600;
    canvas.height = 320;
    canvas.setAttribute(
      "aria-label",
      t("Juego de plataformas", "Platform game"),
    );
    frame.append(canvas);
    d.append(hud, frame);
    const controls = n("div", null, "q4control"),
      mission = n("div", null, "q4mission"),
      status = n("p");
    status.setAttribute("role", "status");
    d.append(controls, mission, status);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      status.textContent = t("Juego no disponible.", "Game unavailable.");
      return;
    }
    const p = { x: 36, y: 250, vx: 0, vy: 0, on: false };
    const ground = 280,
      platforms = [
        { x: 135, y: 220, w: 100 },
        { x: 285, y: 170, w: 95 },
        { x: 445, y: 115, w: 105 },
      ],
      gems = [
        { x: 185, y: 196, got: false },
        { x: 330, y: 146, got: false },
        { x: 495, y: 91, got: false },
      ];
    let collected = 0,
      earned = 0,
      asking = false,
      finished = false,
      last = 0,
      held = { left: false, right: false };
    const reduced =
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.body.classList.contains("focus-mode");
    function jump() {
      if (!asking && !finished && p.on) {
        p.vy = -12.8;
        p.on = false;
      }
    }
    function press(dir) {
      held[dir] = true;
      return () => (held[dir] = false);
    }
    for (const [label, dir] of [
      ["◀", "left"],
      ["▲", "jump"],
      ["▶", "right"],
    ]) {
      const b = btn(controls, label, () => {});
      b.setAttribute(
        "aria-label",
        t(
          dir === "left" ? "Izquierda" : dir === "right" ? "Derecha" : "Saltar",
          dir === "left" ? "Left" : dir === "right" ? "Right" : "Jump",
        ),
      );
      b.onpointerdown = (e) => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        if (dir === "jump") jump();
        else press(dir);
      };
      b.onpointerup =
        b.onpointercancel =
        b.onlostpointercapture =
          () => {
            if (dir !== "jump") held[dir] = false;
          };
      b.onkeydown = (e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (dir === "jump") jump();
          else press(dir);
        }
      };
      b.onkeyup = () => {
        if (dir !== "jump") held[dir] = false;
      };
    }
    function keyboard(e, down) {
      if (!d.open || token !== run) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        held[e.key === "ArrowLeft" ? "left" : "right"] = down;
      } else if (
        (e.key === "ArrowUp" || e.key === " ") &&
        e.target === canvas
      ) {
        e.preventDefault();
        if (down) jump();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (down) jump();
      }
    }
    const kd = (e) => keyboard(e, true),
      ku = (e) => keyboard(e, false);
    document.addEventListener("keydown", kd);
    document.addEventListener("keyup", ku);
    d.addEventListener(
      "close",
      () => {
        document.removeEventListener("keydown", kd);
        document.removeEventListener("keyup", ku);
      },
      { once: true },
    );
    function updateHud() {
      counter.textContent = "💎 " + collected + "/3";
      coins.textContent = "⭐ " + earned;
    }
    function instructions() {
      mission.replaceChildren(
        n(
          "p",
          t(
            "Usa las flechas o los botones para alcanzar los tres cristales. Salta de plataforma en plataforma.",
            "Use the arrow keys or buttons to reach three crystals. Jump from platform to platform.",
          ),
        ),
      );
    }
    function ask(gem) {
      asking = true;
      held.left = held.right = false;
      const item = makeQuestion(subject, subjectTrack(subject), collected);
      mission.replaceChildren(n("h3", item.text));
      const grid = n("div", null, "q4answers");
      mission.append(grid);
      btn(
        mission,
        t("🔊 Escuchar", "🔊 Listen"),
        () => {
          if (!window.speechSynthesis || !window.SpeechSynthesisUtterance)
            return;
          if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            return;
          }
          voice = new SpeechSynthesisUtterance(
            item.text + ". " + item.choices.join(". "),
          );
          voice.lang = language === "en" ? "en-US" : "es-US";
          voice.rate = 0.85;
          window.speechSynthesis.speak(voice);
        },
        "soft",
      );
      for (const c of item.choices) {
        const b = btn(grid, c, () => {
          if (!asking) return;
          if (c !== item.answer) {
            b.disabled = true;
            status.textContent = item.hint;
            return;
          }
          asking = false;
          gem.got = true;
          collected++;
          earned++;
          saved.stars++;
          persist();
          updateHud();
          status.textContent = t("¡Cristal conseguido!", "Crystal collected!");
          if (collected === gems.length) {
            finished = true;
            saved.rounds++;
            persist();
            mission.replaceChildren(
              n("h3", t("🏆 ¡Misión completada!", "🏆 Mission complete!")),
              n(
                "p",
                t(
                  "Encontraste los tres cristales.",
                  "You found all three crystals.",
                ),
              ),
            );
            btn(
              mission,
              t("Otra aventura", "Play again"),
              () => quest(subject),
              "primary",
            );
            btn(
              mission,
              t("Volver al mapa", "Back to map"),
              () => {
                d.close();
                hub();
              },
              "soft",
            );
          } else instructions();
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, 600, 320);
      ctx.fillStyle = "#fff5bb";
      ctx.beginPath();
      ctx.arc(540, 42, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff9";
      for (const [x, y] of [
        [75, 46],
        [225, 65],
        [395, 36],
      ]) {
        ctx.beginPath();
        ctx.ellipse(x, y, 38, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#77bc9b";
      ctx.beginPath();
      ctx.moveTo(0, 280);
      ctx.lineTo(100, 120);
      ctx.lineTo(230, 280);
      ctx.lineTo(345, 95);
      ctx.lineTo(520, 280);
      ctx.fill();
      ctx.fillStyle = "#4cae76";
      ctx.fillRect(0, ground, 600, 40);
      ctx.fillStyle = "#267a5a";
      ctx.fillRect(0, ground + 10, 600, 30);
      for (const a of platforms) {
        ctx.fillStyle = "#7453a7";
        ctx.fillRect(a.x, a.y, a.w, 15);
        ctx.fillStyle = "#a9e8ad";
        ctx.fillRect(a.x, a.y, a.w, 6);
      }
      for (const a of gems) {
        if (a.got) continue;
        ctx.fillStyle = "#fff1a3";
        ctx.beginPath();
        ctx.arc(a.x, a.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#8649dd";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y - 14);
        ctx.lineTo(a.x + 11, a.y);
        ctx.lineTo(a.x, a.y + 14);
        ctx.lineTo(a.x - 11, a.y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#e5c8ff";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y - 14);
        ctx.lineTo(a.x, a.y + 2);
        ctx.lineTo(a.x - 11, a.y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#23335c";
      ctx.beginPath();
      ctx.ellipse(p.x + 14, p.y + 30, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f7b54c";
      ctx.beginPath();
      ctx.roundRect
        ? ctx.roundRect(p.x, p.y, 28, 29, 7)
        : ctx.rect(p.x, p.y, 28, 29);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillRect(p.x + 6, p.y + 6, 16, 9);
      ctx.fillStyle = "#24304c";
      ctx.fillRect(p.x + 9, p.y + 8, 3, 5);
      ctx.fillRect(p.x + 17, p.y + 8, 3, 5);
    }
    function loop(time) {
      if (token !== run) return;
      const dt = last ? Math.min(2, (time - last) / 16.67) : 1;
      last = time;
      if (!asking && !finished) {
        const old = p.y + 29;
        p.vx = ((held.right ? 1 : 0) - (held.left ? 1 : 0)) * 4.6;
        p.x = Math.max(0, Math.min(572, p.x + p.vx * dt));
        p.vy += 0.65 * dt;
        p.y += p.vy * dt;
        p.on = false;
        if (p.vy >= 0) {
          for (const a of [...platforms, { x: 0, y: ground, w: 600 }])
            if (
              old <= a.y + 1 &&
              p.y + 29 >= a.y &&
              p.x + 24 > a.x &&
              p.x + 4 < a.x + a.w
            ) {
              p.y = a.y - 29;
              p.vy = 0;
              p.on = true;
              break;
            }
        }
        for (const a of gems) {
          if (!a.got && Math.hypot(p.x + 14 - a.x, p.y + 14 - a.y) < 25) {
            ask(a);
            break;
          }
        }
      }
      draw();
      raf = requestAnimationFrame(loop);
    }
    updateHud();
    instructions();
    if (!d.open) d.showModal();
    canvas.tabIndex = 0;
    canvas.focus();
    raf = requestAnimationFrame(loop);
  }
  document.getElementById("language").addEventListener("change", () => {
    if (d.open) d.close();
    hub();
  });
  hub();
});
