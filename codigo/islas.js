// A level is a short row of islands. 0 = water, 1 = safe.
function islandMaker(session,player){
  const owner=player(), root=document.createElement("section");
  root.id="islas12";
  $("activities").prepend(root);
  const dance=document.createElement("details");
  dance.id="dance12";
  dance.append(document.createElement("summary"),$("play11"));
  $("more11").before(dance);
  dance.open=owner.data.danceExpanded===true;
  dance.ontoggle=()=>{
    if(owner!==player()||!session.current()||dance.open===(owner.data.danceExpanded===true))return;
    owner.data.danceExpanded=dance.open;
    trackWrite(session.save());
  };
  const heroes=["Kiko","Nova","Lumo"];
  const levels=["11","101","11011","11111","10101"];
  const old=owner.data.islands12;
  const validBlocks=(list,max)=>list===undefined||Array.isArray(list)&&list.length<=5&&list.every(x=>Number.isInteger(x)&&x>=0&&x<=max);
  const valid=old?.v===1&&[old.hero,old.theme,old.title].every(i=>Number.isInteger(i)&&i>=0&&i<3)&&
    Number.isInteger(old.level)&&old.level>=0&&old.level<=levels.length&&typeof old.map==="string"&&/^1[01]{3}1$/.test(old.map)&&!old.map.includes("00")&&
    validBlocks(old.quest,old.level===0?0:old.level<3?1:2)&&validBlocks(old.build,2)&&
    (old.view===undefined||["quest","build","web"].includes(old.view));
  const game=valid?{...old}:{v:1,hero:0,theme:0,title:0,level:0,map:"11011"};
  let view=game.view||(game.level===levels.length?"build":"quest");
  if(game.level===levels.length&&view==="quest")view="build";
  const drafts={quest:[...(game.quest||[])],build:[...(game.build||[])]};
  let steps=drafts[view]||[],pos=0,running=false,won=false,err="",active=-1,token=0,failed=old!=null&&!valid,showCode=false;
  // A saved win counts only if its commands still solve this exact path.
  function resume(){
    steps=drafts[view]||[];
    if(view==="web"||!game[view+"Won"])return;
    const row=path();
    let at=0;
    for(const move of steps){
      if(move===2&&row[at+1]!=="1")return;
      at+=move===0?1:2;
      if(row[at]!=="1")return;
    }
    if(at!==row.length-1||view==="quest"&&game.level===3&&steps.join()!=="2,2")return;
    pos=at;won=true;
  }
  const path=()=>view==="quest"?levels[game.level]:game.map;
  const name=()=>heroes[game.hero];
  const titles=()=>[L("Islas del sol","Sun Islands"),L("Bahía lunar","Moon Bay"),L("Archipiélago de cristal","Crystal Isles")];
  const moves=()=>[L("Avanza","Walk"),L("Salta","Jump"),L("Avanza ×2","Walk ×2")];
  const B=(id,txt,attrs="")=>`<button type="button" data-id="${id}" ${attrs}>${txt}</button>`;
  const disabled=b=>b?"disabled":"";
  function save(){
    if(owner!==player()||!session.current()||(old!=null&&!valid)){failed=true;return}
    game.view=view;
    game.quest=[...drafts.quest];
    game.build=[...drafts.build];
    owner.data.islands12={...game};
    Promise.resolve(trackWrite(session.save())).then(ok=>{if(!ok){failed=true;draw()}});
  }
  const examples=[[0],[1],[0,1,0],[2,2],[1,1]];
  let example=false;
  function reset(){if(example){steps=drafts.quest;example=false}token++;pos=0;active=-1;won=running=false;err=""}
  function draw(focus){
    const row=path(),quest=view==="quest",edit=view==="build",web=view==="web",level=game.level;
    const actor=name(),movesText=moves(),titlesText=titles();
    dance.firstChild.textContent=L("Otra actividad · Baile","Extra activity · Dance");
    const tabs=[L("Misiones","Missions"),L("Mi juego","My game"),L("Mi página","My page")].map((txt,i)=>B("tab"+i,txt,`aria-pressed="${view===["quest","build","web"][i]}"`)).join("");
    const tips=[
      L("Toca Avanza para llegar a la estrella.","Tap Walk to reach the star."),
      L("Salta sobre el agua.","Jump over the water."),
      L("Avanza primero. Salta cuando veas agua.","Walk first. Jump when you see water."),
      L("Avanza ×2 da dos pasos. Usa dos bloques.","Walk ×2 takes two steps. Use two blocks."),
      L("Cruza los dos huecos con dos saltos.","Cross both gaps with two jumps.")];
    let note=quest?tips[level]:edit?L("Toca una isla del centro para quitarla o ponerla.","Tap a middle island to add or remove it."):L("Cambia el título, el cielo y el personaje.","Change the title, sky and character.");
    if(steps.length&&!web&&(!quest||level!==3))note=L("Prueba tu camino con ▶ Jugar.","Test your path with ▶ Play.");
    if(running)note=actor+" · "+(active+1)+" / "+steps.length;
    if(err)note=({water:L("¡Agua! Cambia ese paso por un salto.","Water! Try a jump there."),over:L("Te pasaste. Quita el último bloque.","Too far. Undo the last block."),short:L("Casi. Añade otro bloque.","Almost! Add another block."),gap:L("Deja una isla entre dos huecos para poder saltar.","Keep an island between gaps so you can land."),loop:L("Prueba Avanza ×2 dos veces.","Try Walk ×2 twice.")})[err];
    if(won)note=quest?[L("¡Eso es una instrucción!","That’s a command!"),L("¡Un salto cruza dos espacios!","A jump crosses two spaces!"),L("¡El orden de tus bloques importa!","The order of your blocks matters!"),L("¡Usaste un bucle para repetir pasos!","You used a loop to repeat steps!"),L("¡Listo! Ahora crea tu propio camino.","You’re ready to build your own path!")][level]:L("¡Tu juego funciona!","Your game works!");
    if(example)note=L("Ejemplo · ","Example · ")+movesText[steps[active]]+" · "+(active+1)+"/"+steps.length;
    const stage=`<div class="sea12 t${game.theme}" style="--n:${row.length}">
      <h2>${titlesText[game.title]}</h2><div class="sun12"></div>
      <div class="path12">${[...row].map((v,i)=>{
        const label=(i+1)+" · "+(v==="1"?L("Isla","Island"):L("Agua","Water"));
        const tile=`<span class="tile12 ${v==="0"?"water12":""}">${edit&&i&&i<4?(v==="1"?"−":"+"):""}</span>`;
        return edit&&i&&i<4?B("tile"+i,tile,`aria-label="${label}" aria-pressed="${v==="1"}"`):`<span aria-label="${label}">${tile}</span>`
      }).join("")}<span class="star12">★</span><img class="hero12" style="left:${100*pos/row.length}%" src="../art/${actor.toLowerCase()}.webp" alt="${actor}"></div></div>`;
    const block=i=>["➜","↷","⟳"][i]+" "+movesText[i];
    const go=won?(quest?B("next",level===4?L("Crea tu juego →","Build your game →"):L("Siguiente →","Next →")):B("page",L("Diseña tu página →","Design your page →"))):B("run",running?L("■ Parar","■ Stop"):L("▶ Jugar","▶ Play"),disabled(!steps.length));
    const commands=`<div class="cmd12">${[0,1,2].filter(i=>!quest||level>=3||i===0||i===1&&level>=1).map(i=>B("move"+i,block(i),disabled(running||steps.length>=5))).join("")}</div>
    <div class="seq12">${steps.length?steps.map((m,i)=>`<span class="${active===i?"lit12":""}">${block(m)}</span>`).join(""):L("Aquí van tus bloques","Your blocks go here")}</div>
    <div class="row12">${B("undo",L("↶ Deshacer","↶ Undo"),disabled(running||!steps.length))}${go}${quest&&!won&&!running?B("example",L("▶ Ejemplo","▶ Show me")):""}</div>`;
    const choices=(label,key,options)=>`<fieldset><legend>${label}</legend>${options.map((txt,i)=>B(key+i,txt,`aria-pressed="${game[key]===i}"`)).join("")}</fieldset>`;
    root.innerHTML=`<nav>${tabs}</nav>${quest?`<b class="level12">${L("Misión","Mission")} ${level+1} / 5</b>`:""}${stage}
    <div class="msg12" role="status">${note}</div>
    ${web?choices(L("Título","Title"),"title",titlesText)+choices(L("Cielo","Sky"),"theme",[L("Día","Day"),L("Noche","Night"),L("Atardecer","Sunset")])+choices(L("Personaje","Character"),"hero",heroes)+B("test",L("▶ Probar mi juego","▶ Test my game")):commands}
    ${failed?`<p role="alert">${L("Sin guardar. Recarga la página.","Not saved. Reload this page.")}</p>`:""}
    ${web||steps.length?`<details ${showCode?"open":""}><summary>${L("Ver el código","See the code")}</summary><pre></pre></details>`:""}`;
    const details=root.querySelector("details");
    if(details){
      details.ontoggle=()=>{if(details.isConnected)showCode=details.open};
      details.querySelector("pre").textContent=web?`<h2>${titlesText[game.title]}</h2>\n<img src="../art/${actor.toLowerCase()}.webp" alt="${actor}">\n<style>\n  body { background: ${["#59c9ff","#343070","#ff9369"][game.theme]}; }\n</style>`:
        "// JavaScript\n"+steps.map(m=>["walk();","jump();","for (let i = 0; i < 2; i++) {\n  walk();\n}"][m]).join("\n");
    }
    if(focus)(root.querySelector('[data-id="'+focus+'"]:enabled')||root.querySelector('[data-id="run"]:enabled')||root.querySelector('nav [aria-pressed=true]'))?.focus({preventScroll:true});
  }
  async function run(preview=false){
    reset();
    if(preview){example=true;steps=examples[game.level]}
    running=true;const seq=token,row=path();
    for(let i=0;i<steps.length;i++){
      active=i;
      for(let j=0;j<(steps[i]===2?2:1);j++){
        const from=pos,dest=pos+(steps[i]===1?2:1);
        if(dest>=row.length||row[dest]==="0"){err=dest>=row.length?"over":"water";break}
        pos=dest;draw("run");
        const actor=root.querySelector(".hero12");
        if(!(saved.focus||saved.calm||motionPreference.matches)&&actor.animate){
          const dx=(from-pos)*actor.parentElement.clientWidth/row.length;
          actor.animate([{transform:"translateX("+dx+"px)"},{transform:"translate("+dx/2+"px,"+(steps[i]===1?-42:-6)+"px)"},{transform:"none"}],{duration:430,easing:"ease-in-out"});
        }
        await new Promise(r=>setTimeout(r,490));if(seq!==token)return;
      }
      if(err)break;
    }
    if(example){reset();draw("example");return}
    running=false;active=-1;
    if(!err&&pos!==row.length-1)err="short";
    if(!err&&view==="quest"&&game.level===3&&steps.join()!=="2,2")err="loop";
    won=!err;game[view+"Won"]=won;save();draw(won?(view==="quest"?"next":"page"):"undo");
  }
  root.onclick=e=>{
    const id=e.target.closest("button")?.dataset.id;
    if(!id)return;
    if(id==="example"){run(true);return}
    if(id==="run"){if(running){reset();draw("run")}else run();return}
    const i=Number(id.slice(-1));
    reset();
    if(id.startsWith("move")||id==="undo"||id.startsWith("tile"))game[view+"Won"]=false;
    if(id.startsWith("move"))steps.push(i);
    else if(id==="undo")steps.pop();
    else if(id.startsWith("tile")){
      const arr=[...game.map];arr[i]=arr[i]==="1"?"0":"1";
      if(arr.join("").includes("00"))err="gap";else{game.map=arr.join("")}
    }else if(/^(hero|theme|title)/.test(id)){game[id.slice(0,-1)]=i}
    else{

      if(id==="next"){game.level++;drafts.quest=[];game.questWon=false;game.completed=game.completed===true||game.level===5;view=game.level===5?"build":"quest"}
      else if(id==="page")view="web";
      else if(id==="test"){view="build";game.buildWon=false}
      else if(id.startsWith("tab"))view=["quest","build","web"][i];
      if(view==="quest"&&game.level===5){game.level=0}
    }
    resume();save();
    draw(id==="next"||id==="page"||id==="test"?"tab"+["quest","build","web"].indexOf(view):id);
  };
  $("language").addEventListener("change",()=>draw());
  addEventListener("pagehide",()=>{reset();resume();draw()});
  resume();draw();
}
