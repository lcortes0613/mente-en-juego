// Same-tab links must not unload the document while Web Lock writes are queued.
const pendingWrites = new Set();
function trackWrite(result) {
  if (!result?.then) return result;
  pendingWrites.add(result);
  const finish=()=>pendingWrites.delete(result);
  result.then(finish,finish);
  return result;
}
// Only the most recent request can navigate after a delayed save.
let navigationRequest=0;
document.addEventListener('click', async event=>{
  if(event.defaultPrevented || event.button!==0 ||
    event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)return;
  const link=event.target.closest('a[href]');
  if(!link || link.target || link.hasAttribute('download') ||
    link.origin!==location.origin || link.getAttribute('href').startsWith('#'))return;
  const request=++navigationRequest;
  if(!pendingWrites.size)return;
  event.preventDefault();
  const destination=link.href;
  while(pendingWrites.size) {
    const outcomes=await Promise.allSettled([...pendingWrites]);
    if(request!==navigationRequest)return;
    if(outcomes.some(r=>r.status==='rejected'||r.value===false)){
      if(!document.getElementById('save-status')?.textContent)moduleWarning(null,'unavailable');
      return;
    }
  }
  location.assign(destination);
});

// Serialize app writes and erasure under the profile lock across tabs.
const progressLock='mente-profiles-v3';
let profileCurrent=()=>true;
// A module owns one snapshot. Refuse stale writes, including writes queued
// while another tab holds the lock. Never replace an unreadable snapshot.
function moduleStore(key, validEntry, storage=()=>localStorage, locks=navigator.locks, report=moduleWarning, list=false) {
  let baseline, failed=false, data=list?[]:{};
  function fail(reason) {
    if(!failed) report(key,reason);
    failed=true;
    return false;
  }
  try {
    baseline=storage().getItem(key);
    const value=baseline===null ? data : JSON.parse(baseline);
    if(!(list?Array.isArray(value):recordObject(value)) || !Object.values(value).every(validEntry)) fail('invalid');
    else data=value;
  } catch { fail('unreadable'); }
  async function save(){
    if(failed)return false;
    try {
      const snapshot=JSON.stringify(data);
      function commit(){
        if(failed)return false;
        if(!profileCurrent() || storage().getItem(key)!==baseline)return fail('conflict');
        if(snapshot!==baseline)storage().setItem(key,snapshot);
        baseline=snapshot;
        return true;
      }
      return locks?.request ? await locks.request(progressLock,commit) : commit();
    } catch { return fail('unavailable'); }
  }
  return {data,save:()=>trackWrite(save())};
}
function recordObject(value){
  return value!==null && typeof value==='object' && !Array.isArray(value);
}
function moduleWarning(key,reason){
  const message=reason==='conflict'
    ? L('Otra pestaña guardó cambios. Copia tus notas antes de recargar.',
        'Another tab saved changes. Copy your notes before reloading.')
    : L('No se pudo guardar. Conservamos los datos anteriores. Copia tus cambios antes de salir.',
        'Unable to save. Previous data was preserved. Copy your changes before leaving.');
  const banner=document.getElementById('save-status');
  banner.setAttribute('role','alert');
  banner.textContent=message;
  const modal=document.querySelector('dialog[open]');
  if(modal && !modal.querySelector('.save-warning')){
    const note=document.createElement('p');
    note.className='save-warning';
    note.setAttribute('role','alert');
    note.textContent=message;
    modal.prepend(note);
  }
}

// One snapshot per tab. Compare inside the lock, not before waiting for it.
function validProfileBackup(value) {
    if (!Array.isArray(value?.players) || !value.players.length) return false;
    const ids = new Set();
    for (const p of value.players) {
      const d = p?.data;
      if (
        !p ||
        typeof p.id !== "string" ||
        !p.id ||
        ["__proto__","constructor","prototype"].includes(p.id) ||
        ids.has(p.id) ||
        typeof p.name !== "string" ||
        typeof p.avatar !== "string" ||
        !d ||
        !Number.isSafeInteger(d.stars) ||
        d.stars < 0 ||
        !Number.isSafeInteger(d.rounds) ||
        d.rounds < 0 ||
        !Number.isInteger(d.grade) ||
        d.grade < -1 ||
        d.grade > 12 ||
        typeof d.focus !== "boolean"
      )
        return false;
      ids.add(p.id);
    }
    return ids.has(value.active);
  }

function profileSession(storage, locks, initial, report) {
  const key = "mente-profiles-v3";
  let baseline, problem, store;
  const valid=validProfileBackup;
  function stop(reason) {
    if (!problem) {
      problem = reason;
      report(reason, baseline);
    }
    return false;
  }
  try {
    baseline = storage().getItem(key);
    if (baseline !== null) {
      const parsed = JSON.parse(baseline);
      if (valid(parsed)) store = parsed;
      else stop("invalid");
    }
  } catch {
    stop(baseline === undefined ? "unavailable" : "invalid");
  }
  store ??= {
    active: "original",
    players: [
      { id: "original", name: "Player 1", avatar: "🦊", data: { ...initial } },
    ],
  };
  function current() {
    if (problem) return false;
    try {
      return storage().getItem(key) === baseline || stop("conflict");
    } catch {
      return stop("unavailable");
    }
  }
  function save() {
    if (problem) return false;
    const next = JSON.stringify(store);
    function commit() {
      if (!current()) return false;
      try {
        if (baseline !== next) storage().setItem(key, next);
        baseline = next;
        return true;
      } catch {
        return stop("unavailable");
      }
    }
    if (!locks?.request) return commit();
    return locks.request(key, commit).catch(() => stop("unavailable"));
  }
  async function recover(text) {
    if(problem!=='invalid')return false;
    try {
      const parsed=JSON.parse(text);
      if(!valid(parsed) || parsed.players.some(p=>
        ['__proto__','constructor','prototype'].includes(p.id)))return false;
      function restore(){
        const db=storage();
        if(db.getItem(key)!==baseline)return false;
        // An archive failure must abort before touching the damaged snapshot.
        const archive=key+'-recovery-'+Date.now();
        if(db.getItem(archive)!==null)return false;
        db.setItem(archive,baseline);
        db.setItem(key,text);
        return true;
      }
      return locks?.request ? await locks.request(key,restore) : restore();
    } catch {return false;}
  }
  return { store, current, save, recover, key, fresh: baseline === null };
}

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
  function warning(reason, raw) {
    if (reason === "unavailable") {
      const status = mk(
        "p",
        t(
          "Guardado no disponible. Los cambios nuevos pueden perderse al salir.",
          "Saving is unavailable. New changes may be lost when you leave.",
        ),
      );
      status.setAttribute("role", "alert");
      D("main").prepend(status);
      return;
    }
    const conflict = reason === "conflict";
    const dialog = mk("dialog");
    dialog.id = "profile-warning";
    dialog.setAttribute("aria-labelledby", "warning-title");
    const title = mk(
      "h2",
      conflict
        ? t(
            "El progreso cambió en otra pestaña",
            "Progress changed in another tab",
          )
        : t("No se pudieron leer los perfiles", "Could not read profiles"),
    );
    title.id = "warning-title";
    dialog.append(
      title,
      mk(
        "p",
        conflict
          ? t(
              "Para proteger el progreso más reciente, pausamos esta pestaña. Al recargar perderás los cambios locales sin guardar.",
              "We paused this tab to protect newer progress. Reloading discards unsaved changes in this tab.",
            )
          : t(
              "Conservamos el registro original. Descarga una copia privada antes de intentar recuperarlo.",
              "The original record is untouched. Download a private copy before attempting recovery.",
            ),
      ),
    );
    if (!conflict)
      btn(
        dialog,
        t("Descargar copia", "Download copy"),
        () => {
          const a = mk("a");
          a.href = URL.createObjectURL(
            new Blob([raw], { type: "application/octet-stream" }),
          );
          a.download = "mente-perfiles-original.txt";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        },
        "soft",
      );
    if(!conflict){
      const input=mk('input');
      input.type='file';
      input.accept='.json,.txt,application/json';
      const label=mk('label',t('Copia de perfiles de confianza','Trusted profile backup'));
      label.append(input);
      const feedback=mk('p');
      feedback.setAttribute('role','status');
      dialog.append(label,feedback);
      const restore=btn(dialog,t('Restaurar perfiles','Restore profiles'),async()=>{
        const file=input.files[0];
        if(!file || !confirm(t(
          '¿Sustituir los perfiles dañados por esta copia? El original quedará archivado en este navegador. Las notas se guardan aparte.',
          'Replace damaged profiles with this backup? The original stays archived in this browser. Notes are stored separately.'
        )))return;
        restore.disabled=true;
        try {
          if(await session.recover(await file.text())){location.reload();return;}
        } catch {}
        feedback.textContent=t('No se pudo restaurar. El registro actual sigue intacto.',
          'Restore failed. The current record is unchanged.');
        restore.disabled=false;
      },'soft');
      btn(dialog,t('Empezar de nuevo sin copia','Start fresh without a backup'),async()=>{
        if(!confirm(t('¿Crear un perfil vacío? Archivaremos el registro dañado en este navegador. No se recuperará el progreso anterior.',
          'Create an empty profile? The damaged record will be archived in this browser. Earlier progress will not be restored.')))return;
        const id='fresh-'+Date.now();
        const fresh={active:id,players:[{id,name:'Player 1',avatar:'🦊',
          data:{stars:0,rounds:0,grade:1,focus:false}}]};
        if(await session.recover(JSON.stringify(fresh)))location.reload();
        else feedback.textContent=t('No se pudo archivar. El registro sigue intacto.',
          'Archive failed. The record is unchanged.');
      },'soft');
      restore.disabled=true;
      input.onchange=()=>{restore.disabled=!input.files.length;};
    }
    btn(dialog, t("Recargar", "Reload"), () => location.reload(), "primary");
    btn(dialog, t("Volver", "Go back"), () => history.back(), "soft");
    dialog.addEventListener("cancel", (event) => event.preventDefault());
    document.body.append(dialog);
    dialog.showModal();
  }
  const session = profileSession(
    () => localStorage,
    navigator.locks,
    saved,
    warning,
  );
  profileCurrent=session.current;
  const store = session.store;
  window.addEventListener("storage", (event) => {
    if (event.key === session.key || event.key === null) session.current();
  });
  function player() {
    return store.players.find((p) => p.id === store.active);
  }
  // The old key is only a migration source. Never write stale data back to it.
  persist = function () {
    player().data = { ...player().data, ...saved };
    updateStats();
    return trackWrite(session.save());
  };
  function loadPlayer() {
    D("player-name").textContent = player().avatar + " " + player().name;
    const d = player().data || {};
    saved = {
      stars: Number.isSafeInteger(d.stars) && d.stars >= 0 ? d.stars : 0,
      rounds: Number.isSafeInteger(d.rounds) && d.rounds >= 0 ? d.rounds : 0,
      core21:d.core21??{},
      grade:
        Number.isInteger(d.grade) && d.grade >= -1 && d.grade <= 12
          ? d.grade
          : 0,
      night:d.night===true, calm:d.calm===true,
      focus: d.focus === true,
      ageRange: ageRanges.includes(d.ageRange) ? d.ageRange : '',
      // Older profiles did not record which subject was played. Preserve ambiguous progress.
      fixedTracks: Object.fromEntries(['math','words','logic','science'].map(id=>[id,
        d.fixedTracks ? d.fixedTracks[id]===true :
        !!(d.rounds || d.stars || trackFor(d,id)!==1 || (id==='math' && d.mathPath))
      ])),
      tracks: Object.fromEntries(['words','science','logic'].map(id=>[id,trackFor(d,id)])),
      ...(d.mathPath ? { mathPath: d.mathPath } : {}),
    };
    D("age-range").value = saved.ageRange;
    applyAge(saved.ageRange);
    refreshTheme();
    renderTracks();
    renderMathMap(true);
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
    if (page === "perfil") avatarStudio72(player(),session,persist);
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
      if (!session.current()) return;
      store.active = select.value;
      loadPlayer();
      persist();
      renderDaily();
      renderProfiles();
      profiles.querySelector("select").focus();
    };
    const current = mk("span", t("✓ Activo", "✓ Active"), "player-badge");
    current.setAttribute("aria-current", "true");
    current.setAttribute(
      "aria-label",
      t("Jugador activo: ", "Active player: ") + player().name,
    );
    row.append(select, current);
    const create = mk("fieldset", null, "new-player");
    create.append(mk("legend", t("Nuevo jugador", "New player")));
    const controls = mk("div", null, "v3row");
    create.append(controls);
    const input = mk("input");
    input.placeholder = t("Apodo nuevo", "New nickname");
    input.maxLength = 24;
    input.setAttribute("aria-label", input.placeholder);
    const avatar = mk("select");
    avatar.setAttribute("aria-label", t("Avatar", "Avatar"));
    for (const x of ["🦊", "🐼", "🐸", "🐱", "🐉", "🚀", "🦄", "🐙"])
      avatar.append(mk("option", x));
    controls.append(input, avatar);
    btn(
      controls,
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
        if (!session.current()) return;
        const id =
          Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
        store.players.push({
          id,
          name,
          avatar: avatar.value,
          data: { stars: 0, rounds: 0, grade: 1, focus: false },
        });
        store.active = id;
        loadPlayer();
        persist();
        renderProfiles();
        profiles.querySelector("select").focus();
        renderDaily();
      },
      "primary",
    );
    const backup=mk('button',t('Descargar copia privada de perfiles','Download private profile backup'),'soft');
    backup.onclick=async()=>{
      if(!await session.save())return;
      const a=mk('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify(store)],{type:'application/json'}));
      a.download='mente-perfiles.json';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    };
    profiles.append(row,create,profileStatus,mk('p',t(
      'Incluye los perfiles, preferencias y contadores de este navegador. Las notas y proyectos se guardan aparte.',
      'Includes profiles, preferences and counters on this browser. Notes and projects are stored separately.'
    )),backup);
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
      g = subjectTrack("words"),
      band = ageRanges.indexOf(saved.ageRange),
      bank = words[band>=0 && !saved.fixedTracks.words ? band+1 :
        g <= 0 ? 0 : g <= 2 ? 1 : g <= 5 ? 2 : g <= 8 ? 3 : 4],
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
      stopVoice();
      const sequence=voiceSequence;
      const lang=language==="en"?"en-US":"es-US";
      // Count silence from the end of each utterance, regardless of voice speed.
      function readPart(part) {
        if(sequence!==voiceSequence || document.hidden)return;
        const u=new SpeechSynthesisUtterance(w[i+part]);
        u.lang=lang;
        u.rate=0.85;
        u.onend=()=>{
          if(sequence!==voiceSequence || part===2)return;
          dailyPause=setTimeout(()=>readPart(part+1),part===0?1000:700);
        };
        window.speechSynthesis.speak(u);
      }
      readPart(0);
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
      const item = makeQuestion(subject, subjectTrack(subject), round);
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
  D("language").addEventListener("change", () => {
    renderProfiles();
    renderDaily();
    renderRace();
  });
  D("age-range").addEventListener("change",renderDaily);
  if(page==='familias')installErasure(session);
  if(page==="codigo" && typeof firstSteps==="function")firstSteps(session,player);
  if(["codigo","musica"].includes(page) && typeof playroom==="function")playroom(session,player);
  if(page==="codigo" && typeof islandMaker==="function")islandMaker(session,player);
  loadPlayer();
  renderProfiles();
  renderDaily();
  renderRace();
  if (session.fresh) persist();
  if(page==="materias" && typeof installShop==="function") installShop(session,player);
  if (page === "juegos") installStellar(session,player);
  if (page === "inicio") {
    setInterval(renderDaily, 60000);
    window.addEventListener("pagehide",stopVoice);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stopVoice()});
  }
});

// This origin may also host unrelated sites. Never use localStorage.clear().
const localKeys=new Set([
  'mente-en-juego-v1','mente-language','mente-profiles-v3','mente-learning-v31',
  'mente-worlds-42','mente-arcade-worlds-43','mente-game-center-44',
  'mente-coding-v41','mente-code-studio-45','mente-language-stories-45',
  'mente-anatomy-45','mente-assessments-45','mente-learning-45'
]);
function appKeys(db){
  const names=[];
  for(let i=0;i<db.length;i++){
    const name=db.key(i);
    if(localKeys.has(name) || name?.startsWith('mente-creative32-') ||
      /^mente-profiles-v3-recovery-\d+$/.test(name))names.push(name);
  }
  return names;
}
// Read-only validation; restoration must additionally validate module schemas.
function validateBackupModule(key,value){
  const object=recordObject, integer=Number.isSafeInteger;
  const schemas={
    'mente-learning-v31':row=>object(row)&&object(row.notes)&&object(row.skills)&&
      Object.values(row.notes).every(note=>typeof note==='string')&&
      Object.values(row.skills).every(skill=>object(skill)&&integer(skill.right)&&integer(skill.wrong)),
    'mente-worlds-42':row=>object(row)&&integer(row.total)&&integer(row.attempts),
    'mente-arcade-worlds-43':row=>object(row)&&integer(row.level)&&integer(row.total),
    'mente-game-center-44':row=>object(row)&&integer(row.unlocked)&&object(row.best),
    'mente-coding-v41':row=>object(row)&&object(row.done)&&object(row.drafts)&&object(row.blocks)
  };
  if(key.startsWith('mente-creative32-'))return Array.isArray(value)&&
    value.every(row=>object(row)&&typeof row.id==='string'&&typeof row.type==='string');
  if(Object.prototype.hasOwnProperty.call(schemas,key))return object(value)&&Object.values(value).every(schemas[key]);
  return true; // Other module schemas still require review before restoration.
}
function parseFullBackup(text){
  if(typeof text!=='string' || text.length>12*1024*1024)throw new Error('size');
  const backup=JSON.parse(text);
  if(!recordObject(backup) || backup.format!=='mente-en-juego-backup' ||
     backup.version!==1 || !Array.isArray(backup.entries) ||
     backup.entries.length>2000)throw new Error('format');
  const entries=new Map();
  for(const pair of backup.entries){
    if(!Array.isArray(pair)||pair.length!==2)throw new Error('entry');
    const [key,raw]=pair;
    if(typeof key!=='string'||typeof raw!=='string'||entries.has(key)||
       !(localKeys.has(key)||key.startsWith('mente-creative32-')||
         /^mente-profiles-v3-recovery-\\d+$/.test(key)))throw new Error('key');
    if(key==='mente-language'){
      if(!['es','en'].includes(raw))throw new Error('language');
    } else if(!/^mente-profiles-v3-recovery-\\d+$/.test(key)){
      const value=JSON.parse(raw,(name,v)=>{
        if(['__proto__','constructor','prototype'].includes(name))throw new Error('unsafe key');
        return v;
      });
      if(key===progressLock && !validProfileBackup(value))throw new Error('profiles');
      if(!recordObject(value)&&!Array.isArray(value))throw new Error('record');
      if(!validateBackupModule(key,value))throw new Error('module schema');
    }
    entries.set(key,raw);
  }
  if(!entries.has(progressLock))throw new Error('missing profiles');
  return entries;
}
function eraseLocalData(db){
  const names=appKeys(db);
  // Invalidate other open tabs before removing activity data.
  if(names.includes(progressLock))db.removeItem(progressLock);
  for(const name of names)if(name!==progressLock)db.removeItem(name);
  return appKeys(db).length===0;
}
function installErasure(session){
  const root=document.getElementById('privacy-controls');
  const trigger=document.createElement('button');
  trigger.id='erase-local';
  trigger.className='soft';
  const translate=()=>trigger.textContent=L('Borrar todos los datos de este juego','Delete all data for this game');
  translate();
  document.getElementById('language').addEventListener('change',translate);
  const shopNote=document.createElement('p');
  const describeShop=()=>shopNote.textContent=L(
    'La tiendita guarda en cada perfil el nivel, la compra pendiente, su uso de pistas y errores, los resultados de las últimas ventas y el número de ventas para calcular monedas y premios. Las monedas no tienen valor real.',
    'The shop stores the level, pending order with hints and errors, recent scored results and sales count in each profile to calculate coins and rewards. Coins have no cash value.');
  describeShop();
  document.getElementById('language').addEventListener('change',describeShop);
  const creativeNote=document.createElement('p');
  const describeCreative=()=>creativeNote.textContent=L(
    'Cada perfil guarda la ronda en curso, las pistas y los errores para repasar. Este navegador guarda por perfil las misiones, los bloques, el mapa y el diseño de Coding City. También recuerda los últimos 8 toques de música y 4 pasos de baile. Estos juegos no graban el micrófono.',
    'Each profile saves the current round, hints and mistakes for practice. This browser saves Coding City missions, blocks, map and design per player. It also remembers the last 8 music taps and 4 dance moves. These games do not record your microphone.');
  describeCreative();
  document.getElementById('language').addEventListener('change',describeCreative);
  const fullBackup=document.createElement('button');
  fullBackup.className='soft';
  const backupLabel=()=>fullBackup.textContent=L('Descargar copia completa privada','Download complete private backup');
  backupLabel();
  document.getElementById('language').addEventListener('change',backupLabel);
  fullBackup.onclick=async()=>{
    fullBackup.disabled=true;
    try {
      if(!await session.save())return;
      const capture=()=>{
        if(!session.current())throw new Error('stale session');
        const entries=appKeys(localStorage).sort().map(key=>[key,localStorage.getItem(key)]);
        return {format:'mente-en-juego-backup',version:1,createdAt:new Date().toISOString(),entries};
      };
      const snapshot=navigator.locks?.request ? await navigator.locks.request(progressLock,capture) : capture();
      const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot)],{type:'application/json'}));
      const a=document.createElement('a');
      a.href=url;
      a.download='mente-en-juego-backup.json';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    } catch {moduleWarning(null,'unavailable');}
    finally {fullBackup.disabled=false;}
  };
  const backupNote=document.createElement('p');
  const describeBackup=()=>backupNote.textContent=L('La copia contiene datos privados de todos los perfiles, notas y proyectos. Guárdala en un lugar seguro; no la compartas.','The backup contains private data from all profiles, notes and projects. Keep it somewhere safe; do not share it.');
  describeBackup();
  document.getElementById('language').addEventListener('change',describeBackup);
  root.append(shopNote,creativeNote,backupNote,fullBackup,trigger);
  trigger.onclick=()=>{
    const dialog=document.createElement('dialog');
    dialog.id='erase-dialog';
    dialog.setAttribute('aria-labelledby','erase-title');
    const title=document.createElement('h2');
    title.id='erase-title';
    title.textContent=L('¿Borrar todos los jugadores?','Delete all players?');
    const description=document.createElement('p');
    description.textContent=L(
      'Se perderán todos los perfiles, el progreso, las notas, los proyectos, las preferencias y los archivos de recuperación de Mente en Juego en este navegador. No se borrarán los archivos descargados. Esta acción es irreversible.',
      'All Mente en Juego profiles, progress, notes, projects, preferences and recovery archives in this browser will be lost. Downloaded files will remain. This cannot be undone.');
    const word=L('BORRAR','DELETE');
    const label=document.createElement('label');
    label.textContent=L('Escribe BORRAR para confirmar','Type DELETE to confirm');
    const input=document.createElement('input');
    input.autocomplete='off';
    label.append(input);
    const cancel=document.createElement('button');
    cancel.textContent=L('Cancelar','Cancel');
    cancel.className='soft';
    cancel.onclick=()=>dialog.close();
    const submit=document.createElement('button');
    submit.id='confirm-erase';
    submit.textContent=L('Borrar definitivamente','Delete permanently');
    submit.disabled=true;
    input.oninput=()=>submit.disabled=input.value!==word;
    submit.onclick=async()=>{
      if(input.value!==word || submit.disabled)return;
      submit.disabled=cancel.disabled=input.disabled=true;
      dialog.oncancel=e=>e.preventDefault();
      const erase=()=>session.current() && eraseLocalData(localStorage);
      let ok=false;
      try {
        ok=navigator.locks?.request ? await navigator.locks.request(progressLock,erase) : erase();
      } catch {}
      if(!ok){
        dialog.close();
        const status=document.getElementById('save-status');
        status.setAttribute('role','alert');
        status.textContent=L('No se pudo completar el borrado. Recarga y revisa tus datos.',
          'Deletion could not finish. Reload and check your data.');
        status.scrollIntoView();
        return;
      }
      // Avoid recreating a default profile until the user starts a new session.
      profileCurrent=()=>false;
      title.textContent=L('Datos locales eliminados','Local data deleted');
      const restart=document.createElement('button');
      restart.className='primary';
      restart.textContent=L('Empezar de nuevo','Start fresh');
      restart.onclick=()=>location.replace(linkTo('inicio'));
      dialog.replaceChildren(title,restart);
      restart.focus();
    };
    dialog.append(title,description,label,cancel,submit);
    dialog.onclose=()=>dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
    cancel.focus({preventScroll:true});
  };
}
