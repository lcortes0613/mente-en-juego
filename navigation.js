const subjects71 = {
  math:["Matemáticas","Math","Números y operaciones","Numbers and operations","village"],
  words:["Palabras","Words","Letras y vocabulario","Letters and vocabulary","tree"],
  logic:["Lógica","Logic","Patrones y secuencias","Patterns and sequences","water"],
  science:["Ciencias","Science","Descubre cómo funciona el mundo","Discover how the world works","sky"]
};
const tab71 = {
  inicio:["Inicio","Home","M3 10 12 3l9 7v11h-6v-7H9v7H3Z"],
  categorias:["Aprender","Learn","M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14"],
  juegos:["Aventuras","Adventures","M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15m6-12v15"],
  crear:["Crear","Create","M3 21l5-1L21 7l-4-4L4 16ZM14 6l4 4M4 16l4 4"],
  perfil:["Mi espacio","My space","M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21a8 8 0 0 1 16 0Z"]
};
// A return link can only point to a directory that actually offers this tile.
const directories = {
 inicio:[["math","codigo","words","science"]],
 categorias:[["math","codigo","words","logic","science","idiomas","salud","animales"],
             ["materias","evaluaciones","cuaderno"],["juegos","crear","musica","perfil","familias"]],
 crear:[["musica"]],
 perfil:[["cuaderno","familias"]]
};
function showPage(){
 const lang=language==="en"?1:0;
 const label=k=>k==="codigo"?L("Código","Coding City"):(tab71[k]||subjects71[k]||pages[k])[lang];
 const parent=({cuaderno:"perfil",musica:"crear",familias:"perfil"})[page]||"categorias";
 const current=Object.hasOwn(tab71,page)?page:parent;
 const topic=page==="materias"?new URLSearchParams(location.search).get("tema"):null;
 const active=Object.hasOwn(subjects71,topic)?topic:null;
 const from=new URLSearchParams(location.search).get("desde");
 const tile=active||page;
 const cameFromTile=Object.hasOwn(directories,from)&&directories[from].some(group=>group.includes(tile));
 const destination=k=>Object.hasOwn(subjects71,k)
   ?linkTo("materias")+"?tema="+k+"&desde="+page
   :linkTo(k)+"?desde="+page;
 $("tabs").setAttribute("aria-label",L("Principal","Main"));
 $("tabs").innerHTML=Object.keys(tab71).map(k=>`<a href="${linkTo(k)}" ${page===k?'aria-current="page"':current===k?'aria-current="location"':''} class="${current===k?'selected':''}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${tab71[k][2]}"/></svg>${label(k)}</a>`).join("");
 $("family-link").textContent=L("Para familias","For families");
 $("break-home").textContent=L("Tomar una pausa","Take a break");
 $("focus").title=$("focus").textContent;
 document.title=label(active||page)+" · Mente en Juego";
 const img=(k)=>k==="code"?`<img alt="" decoding="async" src="${base}art/code.svg">`:`<img alt="" decoding="async" src="${base}art/${k}.webp">`;
 const art={codigo:"code",idiomas:"compass",salud:"lumo",animales:"kiko",musica:"nova",crear:"tree",juegos:"palm",perfil:"bag",materias:"village",evaluaciones:"compass",familias:"tree",cuaderno:"bag"};
 const subjects=directories.categorias[0];
 const badges=["+","&lt;/&gt;","Aa","?","✧","A","♡","✦"];
 function roomArt(k){
   if(!subjects.includes(k))return img(art[k]);
   const picture=k==="codigo"?img("code"):k==="logic"?img("water"):k==="animales"?img("tree")+img("kiko"):`<img loading="lazy" decoding="async" src="${base}art/portal/${k}.webp" alt="">`;
   return `<div class="diarama" aria-hidden="true">${picture}<i>${badges[subjects.indexOf(k)]}</i></div>`;
 }
 const tiles=keys=>`<div class="tiles71">${keys.map(k=>`<a href="${destination(k)}" id="tile-${k}" class="tile71 t-${k}">${roomArt(k)}<div><strong>${label(k)}</strong><small>${subjects71[k]?.[2+lang]||pages[k][3+lang]}</small></div><b aria-hidden="true">›</b></a>`).join("")}</div>`;
 const group=(title,keys)=>`<section class="group71"><h2>${title}</h2>${tiles(keys)}</section>`;
 const intro=$("intro"),dir=$("directory");
 if(page==="inicio"){
  intro.innerHTML=`<div class="portals"><h1>${L("¿Qué quieres hacer hoy?","What would you like to do today?")}</h1>
  <div class="gate-pair">${["categorias","juegos"].map((k,i)=>`
    <a class="gate" href="${linkTo(k)}"><strong>${label(k)}</strong>
    <img src="${base}art/portal/${i?"play":"learn"}.webp" alt="">
    <span>${L("Entrar","Enter")} →</span></a>`).join("")}</div>
  <div class="friends">${["lumo","nova","kiko"].map(img).join("")}</div></div>`;
  dir.innerHTML=group(L("Ir directo a una materia","Jump into a subject"),directories.inicio[0])+`<a class="all71" href="${linkTo("categorias")}">${L("Ver todas las materias","All subjects")} →</a>`;
  return;
 }
 if(page==="categorias"){
  intro.innerHTML=`<div class="pagehead"><a href="${linkTo("inicio")}">← ${label("inicio")}</a></div><h1 class="learn71"><span class="buddies">${["lumo","nova","kiko"].map(img).join("")}</span>${L("Elige una materia","Choose a subject")}</h1>`;
  dir.innerHTML=group(L("Materias","Subjects"),subjects)+group(L("Practicar y repasar","Practice and review"),directories.categorias[1])+group(L("Otros espacios","Other spaces"),directories.categorias[2]);
  return;
 }
 if(page==="materias"){
  for(const b of document.querySelectorAll("[data-game]"))b.closest(".card").hidden=!!active&&b.dataset.game!==active;
  $("juegos").classList.toggle("single71",!!active);
 }
 const back=cameFromTile?from:current===page?"inicio":parent;
 const returnUrl=linkTo(back)+(cameFromTile?"#tile-"+tile:"");
 intro.innerHTML=`<div class="pagehead"><a href="${returnUrl}">← ${label(back)}</a><h1>${label(active||page)}</h1>${active?"":'<p>'+pages[page][3+lang]+'</p>'}</div>`;
 if(page==="juegos") intro.innerHTML+=`<a class="bedroom" href="../habitacion/"><img alt="" loading="lazy" decoding="async" style="aspect-ratio:1122/1402" src="../art/room.webp"><span>${L("Mi habitación","My room")}<small>${L("Guarda los juguetes","Put the toys away")}</small></span> →</a>`;
 if(page==="crear")dir.innerHTML=tiles(directories.crear[0]);
 if(page==="perfil")dir.innerHTML=tiles(directories.perfil[0]);
}
showPage();
$("language").addEventListener("change",showPage);
addEventListener("pageshow",e=>{if(e.persisted)location.reload()});

// Keep the same controls and routes while switching illustrated environments.
function refreshTheme(){
  const i=ageRanges.indexOf(saved.ageRange);
  visualSettings10(i);
  $("bandHero")?.remove();
  if(page!=="inicio")return;
  const title=document.querySelector(".portals h1");
  title.hidden=i>=0;
  const gates=document.querySelectorAll(".gate img");
  if(i<0){
    gates.forEach((img,k)=>img.src=base+"art/portal/"+(k?"play":"learn")+".webp");
    return;
  }
  const [guide,place,scene,heading,tip,images]=[
    ["Lumo","lumo","tree",L("¡Vamos a jugar!","Let’s play!"),L("Toca una isla. ¡Yo te acompaño!","Tap an island. I’ll come along!"),["portal/learn","portal/play"]],
    ["Kiko","kiko","compass",L("Expedición selva","Jungle expedition"),L("Elige una ruta y descubre tu próxima misión.","Pick a trail and discover your next mission."),["portal/words","land"]],
    ["Nova","nova","water",L("Laboratorio azul","Blue lab"),L("Pon a prueba una idea o explora otra isla.","Test an idea or explore another island."),["hills","water"]],
    ["Nova","nova","sky",L("Base orbital","Orbital base"),L("Elige un desafío o entra al mundo abierto.","Choose a challenge or enter the open world."),["portal/science","sky"]]
  ][i];
  const hero=document.createElement("section");
  hero.id="bandHero";
  hero.innerHTML=`<img alt="" decoding="async" src="${base}art/${place}.webp"><div><b>${guide} · ${saved.ageRange.replace("-","–")}</b><h1>${heading}</h1><p>${tip}</p></div><img alt="" decoding="async" src="${base}art/${scene}.webp">`;
  title.after(hero);
  gates.forEach((img,k)=>img.src=base+"art/"+images[k]+".webp");
}
$("language").addEventListener("change",refreshTheme);

// Both options belong to the active player and travel with the existing profile.
function visualSettings10(band){
  const html=document.documentElement;
  let bar=$("visual10");
  if(!bar){
    bar=document.createElement("div");
    bar.id="visual10";
    bar.innerHTML='<button type="button" id="night10"></button><button type="button" id="motion10"></button>';
    document.querySelector(".playerbar").after(bar);
    for(const [key,id] of [["night","night10"],["calm","motion10"]]){
      $(id).onclick=()=>{
        if(!profileCurrent())return;
        saved[key]=!saved[key];
        persist();
        visualSettings10(ageRanges.indexOf(saved.ageRange));
        window.dispatchEvent(new Event("calm10"));
      };
    }
  }
  html.dataset.light=saved.night?"night":"day";
  window.calm10=!!saved.calm;
  updateMotion();
  $("night10").textContent="☾ "+L("Modo noche","Night mode")+(saved.night?" ✓":"");
  $("night10").setAttribute("aria-label",L("Modo noche","Night mode"));
  $("night10").setAttribute("aria-pressed",String(!!saved.night));
  $("motion10").textContent=L("Menos movimiento","Reduce motion")+(saved.calm||motionPreference.matches?" ✓":"");
  $("motion10").setAttribute("aria-label",L("Menos movimiento","Reduce motion"));
  $("motion10").setAttribute("aria-pressed",String(!!saved.calm||motionPreference.matches));
  $("motion10").disabled=motionPreference.matches;
  $("motion10").title=motionPreference.matches?L("Activado en tu dispositivo","Enabled on your device"):"";
  $("trail10")?.remove();
  if(band<0||page==="inicio")return;
  const [guide,art,world]=[
    ["Lumo","tree",L("Isla de colores","Color island")],
    ["Kiko","palm",L("Expedición selva","Jungle expedition")],
    ["Nova","water",L("Laboratorio azul","Blue lab")],
    ["Nova","sky",L("Base orbital","Orbital base")]
  ][band];
  const prompts={
    juegos:[L("¡Juega conmigo!","Play with me!"),L("Elige una ruta por la selva.","Pick a jungle trail."),L("Explora un mundo y prueba otra estrategia.","Explore a world and test a strategy."),L("Elige tu próxima expedición.","Choose your next expedition.")],
    perfil:[L("¡Dale color a tu avatar!","Give your avatar some color!"),L("Prepara tu equipo de aventura.","Get your adventure gear ready."),L("Combina estilos para tu explorador.","Mix styles for your explorer."),L("Personaliza tu identidad de piloto.","Customize your pilot identity.")],
    codigo:[L("Toca una flecha y mira qué pasa.","Tap an arrow and watch."),L("Traza una ruta para Lumo.","Plan a route for Lumo."),L("Prueba instrucciones y corrige la ruta.","Test commands and fix the route."),L("Crea una ruta y corrige los pasos que fallen.","Plan a route and fix any wrong steps.")]
  };
  const message=prompts[page]?.[band]||[L("¡Un paso a la vez!","One step at a time!"),L("Descubre una pista nueva.","Find a new clue."),L("Experimenta y comprueba tu idea.","Experiment and test your idea."),L("Pon a prueba tu estrategia.","Test your strategy.")][band];
  const trail=document.createElement("aside");
  trail.id="trail10";
  trail.innerHTML=`<img alt="" decoding="async" src="${base}art/${guide.toLowerCase()}.webp"><div><strong>${world} · ${guide}</strong><span>${message}</span></div><img alt="" decoding="async" src="${base}art/${art}.webp">`;
  $("intro").before(trail);
}
motionPreference.addEventListener("change",()=>visualSettings10(ageRanges.indexOf(saved.ageRange)));
