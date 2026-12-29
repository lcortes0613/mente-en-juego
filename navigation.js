const sections = [
  ["aprender", "Aprender", "Learn", ["materias", "idiomas", "salud"]],
  [
    "explorar",
    "Explorar y crear",
    "Explore & create",
    ["juegos", "codigo", "crear", "musica", "animales"],
  ],
  [
    "herramientas",
    "Herramientas",
    "Tools",
    ["cuaderno", "evaluaciones", "perfil", "familias"],
  ],
];
function showPage() {
  const en = language === "en",
    name = (k) => pages[k][en ? 1 : 0];
  const nav = ["inicio", "categorias", "materias", "juegos", "perfil"];
  const group = nav.includes(page) ? page : "categorias";
  $("tabs").setAttribute("aria-label", L("Principal", "Main"));
  $("tabs").innerHTML = nav
    .map(
      (k) =>
        `<a href="${linkTo(k)}" ${page === k ? 'aria-current="page"' : ""} class="${group === k ? "selected" : ""}">${name(k)}</a>`,
    )
    .join("");
  $("family-link").textContent = L("Para familias", "For families");
  $("break-home").textContent = L("Tomar una pausa", "Take a break");
  document.title = name(page) + " · Mente en Juego";
  $("focus").title = $("focus").textContent;
  const home = page === "inicio",
    directory = page === "categorias";
  const heading = home
    ? L("¿Qué quieres<br>descubrir hoy?", "What will you<br>discover today?")
    : name(page);
  $("intro").innerHTML = home
    ? `<section class="welcome"><div><div class="micro">✦ ${L("TU AVENTURA DIARIA", "YOUR DAILY ADVENTURE")}</div><h1>${heading}</h1><a class="go" href="${linkTo("categorias")}">${L("Ver categorías", "Browse categories")} <span>→</span></a></div><img alt="" src="${base}orbit.svg"></section>`
    : `<div class="pagehead"><a href="${linkTo(directory ? "inicio" : "categorias")}">← ${name(directory ? "inicio" : "categorias")}</a><h1>${heading}</h1>${directory ? "" : "<p>" + pages[page][en ? 4 : 3] + "</p>"}</div>`;
  if (!home && !directory) return;
  function cards(keys) {
    return `<div class="routes">${keys.map((k) => `<a href="${linkTo(k)}"><span class="symbol" aria-hidden="true">${pages[k][2]}</span><strong>${name(k)}</strong><span>${pages[k][en ? 4 : 3]}</span><i aria-hidden="true">↗︎</i></a>`).join("")}</div>`;
  }
  $("directory").innerHTML = home
    ? `<div class="listhead"><h2>${L("Accesos rápidos", "Quick picks")}</h2><a href="${linkTo("categorias")}">${L("Ver todo", "See all")} →</a></div>` +
      cards(["materias", "juegos", "codigo", "crear"])
    : sections
        .map(
          ([id, esTitle, enTitle, keys]) =>
            `<section class="route-group" aria-labelledby="${id}"><h2 id="${id}">${L(esTitle, enTitle)}</h2>${cards(keys)}</section>`,
        )
        .join("");
}
showPage();
$("language").addEventListener("change", showPage);
addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
