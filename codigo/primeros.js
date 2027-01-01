// A small visual programming language. Only the commands below can run.
function firstSteps(session,player){
  const owner=player();
  const lessons=[
    [[0,0],[1,0],"R","Un paso","One step","Toca → y después ▶ para mover a Lumo.","Tap →, then ▶ to move Lumo."],
    [[0,0],[2,0],"RR","En orden","In order","La estrella está a dos pasos. Toca → dos veces.","The star is two steps away. Tap → twice."],
    [[0,1],[1,0],"RU","Cambia de rumbo","Change direction","Ve una vez a la derecha y una hacia arriba.","Go right once, then up once."],
    [[0,1],[2,0],"URR","Busca el error","Find the bug","Hay una roca. ¿Qué pasa si subes primero?","A rock is in the way. What if you go up first?",[1,1]],
    [[0,1],[2,0],"XU","Repite y ahorra","Repeat and save","Usa → ×2 para dar dos pasos con un bloque. Luego sube.","Use → ×2 to take two steps with one block. Then go up."],
    [[0,2],[3,0],"UXUR","Tu propia ruta","Your own route","Llega a la estrella evitando la roca. Elige tu camino.","Reach the star without hitting the rock. Choose your path.",[1,2]]
  ];
  const commands={R:["→",1,0,"Derecha","Right"],U:["↑",0,-1,"Arriba","Up"],X:["→ ×2",2,0,"Dos a la derecha","Right twice"]};
  const root=document.createElement("section");
  root.id="steps9";
  $("activities").prepend(root);
  const read=owner.data.citySteps;
  let progress=Number.isInteger(read)&&read>=0&&read<=lessons.length?read:0;
  let level=progress%lessons.length, program=[], pos=lessons[level][0], status="", running=false, index=-1;
  const es=()=>language==="es";
  const name=k=>commands[k][es()?3:4];
  const done=()=>status==="won";
  let demo=false;
  const star='<svg aria-hidden="true" viewBox="0 0 64 64"><path fill="#ffc338" stroke="#fff3a3" stroke-width="4" stroke-linejoin="round" d="M32 4 41 22 61 25 46 39 50 59 32 49 14 59 18 39 3 25 23 22Z"/><path d="M32 10 28 26 10 28 25 23Z" fill="white"/></svg>';
  const lumo='<img src="../art/lumo.webp" alt="Lumo">';
  const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
  function feedback(){
    const tip=lessons[level][es()?5:6];
    const topics=[
      L("Una instrucción le dice a Lumo qué hacer.","One instruction tells Lumo what to do."),
      L("Lumo sigue tus instrucciones de izquierda a derecha.","Lumo reads your steps from left to right."),
      L("Combinaste dos direcciones en un programa.","You combined two directions in one program."),
      L("Cambiar el orden puede evitar un obstáculo.","Changing the order can avoid an obstacle."),
      L("Un bucle repite la misma instrucción.","A loop repeats the same instruction."),
      L("¡Programaste tu propia ruta! Ahora puedes probar otra.","You coded your own route! Now try another.")
    ];
    if(done())return "✓ "+topics[level];
    if(status==="hint")return [
      L("Busca la flecha que apunta a la estrella.","Find the arrow pointing to the star."),
      L("Cuenta los espacios hasta la estrella.","Count the spaces to the star."),
      L("Necesitas dos direcciones distintas.","You need two different directions."),
      L("Mira qué casilla ocupa la roca antes de elegir.","Check which square has the rock before choosing."),
      L("Busca un bloque que dé dos pasos.","Find a block that takes two steps."),
      L("Primero busca una salida sin roca.","Look for an exit without a rock first.")
    ][level];
    if(status==="demo")return L("Ahora prueba tú. Conservé tus bloques.","Your turn. I kept your blocks.");
    if(status==="rock")return L("La roca bloquea el paso. Sube antes de avanzar.","The rock blocks the way. Go up before moving right.");
    if(status==="edge")return L("Se acabó el camino. Cambia el paso marcado.","End of the path. Change the highlighted step.");
    if(status==="short")return L("Faltan pasos. Añade otra flecha y prueba otra vez.","Add another arrow and try again.");
    if(running)return (demo?L("Ejemplo · ","Example · "):"")+L("Paso ","Step ")+(index+1)+" · "+name(program[index]);
    if(level===0&&program.length)return L("Ahora toca ▶ Ejecutar. Mira cómo se mueve Lumo.","Now tap ▶ Run. Watch Lumo move.");
    return tip;
  }
  function paint(){
    const [start,goal,path,spanish,english,,,rock]=lessons[level];
    const keys=level<2?["R"]:level<4?["R","U"]:level===4?["X","U"]:["R","U","X"];
    const max=level===4?2:goal[0]+start[1];
    let tiles="";
    for(let y=0;y<=start[1];y++)for(let x=0;x<=goal[0];x++){
      const point=[x,y];
      tiles+='<div class="sq9">'+(same(pos,point)?lumo:same(goal,point)?star:same(rock,point)?'<span>🪨</span>':'<i></i>')+'</div>';
    }
    const btn=(act,label,disabled=false,extra="")=>'<button type="button" data-do="'+act+'" '+(disabled||running?'disabled':'')+' '+extra+'>'+label+'</button>';
    const locationText=L("Lumo está en la columna ","Lumo is in column ")+(pos[0]+1)+L(", fila ",", row ")+(pos[1]+1)+L(". Estrella en columna ",". Star in column ")+(goal[0]+1)+L(", fila 1.",", row 1.")+(rock?L(" Roca en columna 2, última fila."," Rock in column 2, last row."):"");
    const js=program.map(k=>k==="X"?"for (let i = 0; i &lt; 2; i++) {\n  moveRight();\n}":k==="R"?"moveRight();":"moveUp();").join("\n");
    root.innerHTML=`<div class="sky9"><header><strong>${L("Misión","Mission")} ${level+1} / 6</strong><span>${lessons.map((_,i)=>'<i class="'+(i<progress?'got9':i===level?'now9':'')+'"></i>').join("")}</span></header>
      <h2>${es()?spanish:english}</h2><div class="board9" style="--cols:${goal[0]+1}" role="img" aria-label="${locationText}">${tiles}</div></div>
      <div class="desk9"><h3>${done()?L("¡Llegaste!","You made it!"):L("Lleva a Lumo a la estrella","Get Lumo to the star")}</h3>
      <p id="tip9" tabindex="-1">${feedback()}</p>
      ${done()?"":'<div class="keys9">'+keys.map(k=>btn(k,'<b>'+commands[k][0]+'</b> '+name(k),program.length>=max)).join("")+'</div>'}
      <div class="queue9"><strong>${L("Tu programa","Your program")}</strong><div>${Array.from({length:max},(_,i)=>'<span class="'+(index===i?'here9':'')+'" aria-label="'+(program[i]?name(program[i]):L("Vacío","Empty"))+'">'+(program[i]?commands[program[i]][0]:"·")+'</span>').join("")}</div></div>
      <div class="keys9">${done()?btn("next",level===5?L("Jugar otra vez","Play again"):L("Siguiente misión →","Next mission →")):
        btn("undo",L("↶ Deshacer","↶ Undo"),!program.length)+btn("run",L("▶ Ejecutar","▶ Run"),!program.length)}</div>
      <div class="keys9 extra9">${done()?btn("reset",L("Repetir","Replay")):btn("hint",L("Ver pista","Show hint"))}
      ${done()?"":btn("demo",L("▶ Ejemplo","▶ Show me"))}
      ${btn("first",L("Desde el inicio","From the start"),level===0&&!program.length)}</div>
      ${program.length?'<details><summary>'+L("Ver mi código en JavaScript","See my JavaScript")+'</summary><pre>'+js+'</pre>'+L("En este juego, moveRight() mueve a Lumo a la derecha y moveUp() lo mueve hacia arriba.","In this game, moveRight() moves Lumo right and moveUp() moves Lumo up.")+'</details>':""}</div>`;
  }
  const live=document.createElement("div");
  live.setAttribute("role","status");live.className="sr9";root.after(live);
  function show(target){
    paint();
    live.textContent=feedback();
    if(target)(root.querySelector('[data-do="'+target+'"]:enabled')||root.querySelector('[data-do=run]:enabled')||$("tip9")).focus({preventScroll:true});
  }
  function reset(){program=[];pos=lessons[level][0];status="";index=-1}
  async function run(){
    running=true;status="";pos=lessons[level][0];
    const wait=()=>new Promise(resolve=>setTimeout(resolve,saved.focus||saved.calm||motionPreference.matches?0:440));
    for(index=0;index<program.length;index++){
      const [,dx,dy]=commands[program[index]];
      for(let n=0;n<Math.max(dx,-dy);n++){
        show();await wait();
        const next=[pos[0]+Math.sign(dx),pos[1]+dy];
        if(same(next,lessons[level][7])){status="rock";break}
        if(next[1]<0||next[0]>lessons[level][1][0]){status="edge";break}
        pos=next;
      }
      if(status)break;
    }
    if(demo){index=program.length-1;show();await wait();return}
    running=false;
    if(!status){
      index=-1;
      status=same(pos,lessons[level][1])?"won":"short";
      if(done()&&progress===level&&session.current()&&owner===player()){
        owner.data.citySteps=++progress;
        trackWrite(session.save());
      }
    }
    show(done()?"next":status==="short"?"R":"undo");
  }
  root.onclick=e=>{
    const act=e.target.closest("button")?.dataset.do;
    if(!act||running)return;
    if(act==="demo"){
      const draft=program;
      demo=true;program=[...lessons[level][2]];
      run().finally(()=>{
        demo=false;running=false;reset();program=draft;status="demo";show("demo");
      });
      return;
    }
    if(act==="run")return run();
    if(act==="hint"){status="hint";show(act);return}
    if(act==="next"||act==="first"||act==="reset"){
      level=act==="first"?0:act==="next"?(level+1)%lessons.length:level;
      reset();show(level===4?"X":"R");
      if(root.getBoundingClientRect().top<0)root.scrollIntoView({block:"start",behavior:"instant"});
      return;
    }
    if(act==="undo")program.pop();
    else if(Object.hasOwn(commands,act))program.push(act);
    pos=lessons[level][0];status="";index=-1;
    show(act==="undo"&&!program.length?(level===4?"X":"R"):act);
  };
  $("language").addEventListener("change",()=>show());
  paint();
}
