// Instant play. The two activities share a stage and a small per-player sequence.
function playroom(session,player){
  const music=page==="musica", owner=player(), field=music?"jam11":"dance11", limit=music?8:4;
  const stage=document.createElement("section");
  stage.id="play11";
  const more=document.createElement("details");
  more.id="more11";
  more.append(document.createElement("summary"));
  $("activities").prepend(stage,more);
  const guests=["Kiko","Nova","Lumo"];
  const labels=()=>music?[
    [L("Batería","Drums"),["Boom","Pop","Tic","Tss"]],
    [L("Guitarra","Guitar"),["E","A","D","G","B"]],
    [L("Xilófono","Xylophone"),["C","D","E","G","A","C↑"]]
  ]:guests.map(g=>[g,[L("Salta","Jump"),L("Gira","Spin"),L("Brilla","Glow")]]);
  const old=owner.data[field];
  const valid=old?.v===1&&Number.isInteger(old.pick)&&old.pick>=0&&old.pick<3&&
    Array.isArray(old.line)&&old.line.length<=limit&&old.line.every(n=>Number.isInteger(n)&&n>=0&&n< (music?24:3)&&(!music||n%8<labels()[n>>3][1].length));
  let pick=valid?old.pick:0,line=valid?[...old.line]:[],guide=false,level=0,matched=0,solved=false;
  let freeLine=[];
  let audio,bus,noise,muted=false,token=0,playing=false,voiceTimer,motion,failed=old!=null&&!valid;
  const sizes=[4,5,6], colors=["#ff9265","#61dfc9","#ffd15c","#c19aff","#8ac9ff","#f093cb"];
  const sym=["↑","↻","✦"], by=s=>stage.querySelector(s);
  const word=n=>music?labels()[n>>3][1][n%8]:labels()[pick][1][n];
  const pack=i=>music?pick*8+i:i;
  const calm=()=>saved.focus||saved.calm||motionPreference.matches;
  // Preserve the first four checkpoints. Later rounds teach repetition and order.
  const patterns=[[0],[0,1],[1,0,2],[2,0,1,0],
    [0,1,0,1],[2,2,0,2,2,0],[1,2,0,0,2,1],[0,2,1,0,0,2,1,0]];
  let help=null, misses=0;
  function clue(){
    return [
      L("Repite los dos primeros pasos.","Repeat the first two steps."),
      L("Haz el grupo de tres dos veces.","Do the group of three twice."),
      L("Haz tres pasos y vuelve en orden inverso.","Do three steps, then reverse them."),
      L("Repite el grupo de cuatro.","Repeat the group of four.")
    ][level-4];
  }
  const guided=()=>help??(level<4);
  // Same pattern length on every instrument, so switching never loses a step.
  const goal=()=>patterns[level].map(i=>pack(music&&level>=4&&i===2?sizes[pick]-1:i));
  // The original v1 line always belongs to free play. The optional checkpoint
  // stores the cursor only. Rebuild the challenge from the local patterns.
  const checkpoint=valid?old.challenge:undefined;
  function restoreGuide(){
    help=null;misses=0;
    solved=matched===patterns[level].length;
    line=solved?goal():[];
  }
  if(checkpoint!==undefined){
    if(checkpoint && typeof checkpoint.active==="boolean" &&
       Number.isInteger(checkpoint.level) && checkpoint.level>=0 && checkpoint.level<patterns.length &&
       Number.isInteger(checkpoint.matched) && checkpoint.matched>=0 &&
       checkpoint.matched<=patterns[checkpoint.level].length){
      guide=checkpoint.active;
      level=checkpoint.level;
      matched=checkpoint.matched;
      if(guide){freeLine=[...line];restoreGuide();if(typeof checkpoint.cue==="boolean")help=checkpoint.cue}
    }else failed=true;
  }
  function keep(){
    if(failed||player()!==owner||!session.current()){failed=true;return}
    owner.data[field]={v:1,pick,line:[...(guide?freeLine:line)],challenge:{active:guide,level,matched,cue:help}};
    Promise.resolve(trackWrite(session.save())).then(ok=>{if(!ok){failed=true;notice()}});
  }
  // A touch unlocks live synthesis. No recordings, microphone, songs or network.
  function unlock(){
    if(!music||muted)return;
    try{
      if(!audio){
        audio=new (window.AudioContext||window.webkitAudioContext)();
        bus=audio.createGain();bus.gain.value=.38;
        const comp=audio.createDynamicsCompressor();bus.connect(comp);comp.connect(audio.destination);
        noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.4),audio.sampleRate);
        const a=noise.getChannelData(0);for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1;
      }
      if(audio.state!=="running")audio.resume().catch(()=>{muted=true;notice()});
    }catch{muted=true;notice()}
  }
  function sound(n){
    if(!music||muted||!bus)return;
    const t=audio.currentTime, k=n>>3, i=n%8;
    function hit(freq,end,decay,gain,type="sine",cutoff=0){
      const v=audio.createGain(), o=freq?audio.createOscillator():audio.createBufferSource();
      if(freq){o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+Math.min(.13,decay))}
      else o.buffer=noise;
      if(cutoff){const f=audio.createBiquadFilter();f.type="highpass";f.frequency.value=cutoff;o.connect(f);f.connect(v)}
      else o.connect(v);
      v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(gain,t+.005);
      v.gain.exponentialRampToValueAtTime(.0001,t+decay);v.connect(bus);o.start(t);o.stop(t+decay+.015);
    }
    if(!k){
      if(!i)hit(175,43,.46,.98);
      if(i===1){hit(300,145,.18,.53);hit(0,0,.24,.43,"",1100)}
      if(i===2)hit(820,555,.12,.48,"triangle");
      if(i===3)hit(0,0,.32,.42,"",5400);
    }else{
      const f=(k===1?[164.81,220,293.66,392,493.88]:[261.63,293.66,329.63,392,440,523.25])[i];
      hit(f,f,k===1?1.4:.85,.59,k===1?"triangle":"sine");
      hit(f*(k===1?2:3.98),f*(k===1?2:3.98),.21,.17);
      if(k===1)hit(f*1.004,f,1,.17);
    }
  }
  const B=(act,txt,attr="")=>`<button type="button" data-do="${act}" ${attr}>${txt}</button>`;
  function paint(){
    const list=labels();
    more.firstChild.textContent=music?L("Más instrumentos, grabadora y ritmos","More instruments, recorder & beats"):L("Más retos y estudio avanzado","More challenges & advanced studio");
    const hero=guests[pick],theme=music?"kit"+pick:"moves";
    stage.className=theme;
    const tabs=list.map(([title],i)=>B("p"+i,(music?["🥁","🎸","🎵"][i]:`<img alt="" src="../art/${guests[i].toLowerCase()}.webp">`)+" "+title,`aria-pressed="${pick===i}"`)).join("");
    const pads=list[pick][1].map((txt,i)=>B("k"+i,`<b>${music?i+1:sym[i]}</b><span>${txt}</span>`,`style="--tone:${colors[i]};--i:${i}" aria-label="${txt}"`)).join("");
    stage.innerHTML=`<div class="switch11">${tabs}</div>
      <div class="scene11">
        <div class="say11"><img src="../art/${hero.toLowerCase()}.webp" alt=""><strong role="status"></strong></div>
        ${music?"":B("pet",`<img alt="" src="../art/${hero.toLowerCase()}.webp"><span></span>`,`aria-label="${L("Baila con ","Dance with ")+hero}"`)}
        <div class="pads11">${pads}</div>
      </div>
      <div class="line11" role="img"></div>
      <div class="tools11">${B("undo",L("↶ Deshacer","↶ Undo"))}${B("play","")}${B("mode","")}</div>
      <small class="explain11"></small>`;
    update();
  }
  function notice(){
    let note=music?[L("¡Toca un tambor!","Tap a drum!"),L("Desliza el dedo por las cuerdas.","Slide across the strings."),L("¡Toca una barra de color!","Tap a colored bar!")][pick]:L("Pulsa «Salta» para empezar.","Tap Jump to start!");
    if(line.length)note=music?L("¡Sigue tocando o escucha tu ritmo!","Keep playing or hear your beat!"):L("Toca a ","Tap ")+guests[pick]+L(" para ver tu baile."," to see your dance.");
    if(guide){
      if(solved)note=level===patterns.length-1?L("¡Completaste los 8 retos!","You finished all 8 challenges!"):L("¡Listo! Prueba el siguiente.","Got it! Try the next one.");
      else note=(guided()?L("Toca ","Tap ")+word(goal()[matched]):clue()||L("Toca Ejemplo y repite de memoria.","Tap Show me, then repeat from memory."))+" · "+(matched+1)+"/"+goal().length;
    }
    if(playing)note=music?L("¡Tu ritmo!","Your beat!"):L("¡Tu baile se repite dos veces!","Your dance repeats twice!");
    if(playing&&guide&&!solved)note=music?L("Mira qué suena primero.","Watch what plays first."):L("Mira los pasos en orden.","Watch the steps in order.");
    if(failed)note=L("Sin guardar. Recarga para continuar.","Not saved. Reload to continue.");
    if(muted&&!failed&&!guide)note=L("Audio no disponible. Prueba los colores.","Audio unavailable. Try the colors.");
    by(".say11 strong").textContent=note;
  }
  function update(){
    notice();
    const items=guide&&!solved?goal():line;
    const trying=guide&&!solved;
    const masked=trying&&!guided()&&!playing;
    by(".line11").classList.toggle("groups19",guide&&level>=4);
    by(".line11").setAttribute("aria-label",(guide?L("Reto","Challenge"):L("Mi secuencia","My sequence"))+" · "+
      (masked?L("Pasos completados: ","Steps completed: ")+matched+"/"+items.length:items.map(n=>(music?labels()[n>>3][0]+" ":"")+word(n)).join(", ")||L("Vacía","Empty")));
    by(".line11").innerHTML=Array.from({length:guide?items.length:limit},(_,i)=>{
      if(masked)return '<span style="--tone:#eeeaf9">'+(i<matched?'✓':'?')+'</span>';
      const n=items[i];
      return `<span class="${guide&&!solved&&!playing&&i===matched?"target11":""}" style="--tone:${n==null?"#eeeaf9":colors[n%8]}" title="${n==null?"":(music?labels()[n>>3][0]+" ":"")+word(n)}">${n==null?"·":guide&&!solved&&!playing&&i<matched?"✓":music?`<small aria-hidden="true">${["🥁","🎸","🎵"][n>>3]}</small>${n%8+1}`:sym[n]}</span>`;
    }).join("");
    const undo=by('[data-do="undo"]');
    undo.textContent=guide?L("Juego libre","Free play"):L("↶ Deshacer","↶ Undo");
    undo.disabled=playing||(!guide&&!line.length);
    const play=by('[data-do="play"]');
    play.textContent=playing?L("■ Parar","■ Stop"):trying?L("▶ Ejemplo","▶ Show me"):music?L("▶ Mi ritmo","▶ My beat"):L("▶ Bailar","▶ Dance");
    play.disabled=!guide&&!line.length;
    const mode=by('[data-do="mode"]');
    mode.textContent=!guide?(matched||level?L("Continuar","Continue"):L("Reto","Challenge")):
      solved?(level===patterns.length-1?L("Repetir","Replay"):L("Siguiente →","Next →")):
      guided()?L("Sin guía","Hide cue"):L("Pista","Hint");
    mode.disabled=playing;
    stage.querySelectorAll(".pads11 button").forEach((b,i)=>b.classList.toggle("target11",trying&&guided()&&!playing&&goal()[matched]===pack(i)));
    by(".explain11").textContent=guide?
      L("Reto ","Challenge ")+(level+1)+"/"+patterns.length+
      (masked?L(" · Ejemplo muestra la secuencia."," · Show me reveals the sequence."):solved&&level>=4?(level===6?L(" · La segunda mitad va al revés."," · The second half runs backwards."):L(" · Un bucle repite el mismo grupo."," · A loop repeats the same group.")):
      music?L(" · Toca los números en orden."," · Play the numbers in order."):L(" · Cada símbolo es una orden. Sigue la fila."," · Each symbol is a command. Follow the row.")):music?L("Tu ritmo usa los últimos 8 toques. Mezcla instrumentos.","Your beat uses your last 8 taps. Mix instruments."):L("Los últimos 4 movimientos forman tu programa.","Your last 4 moves make your program.");
  }
  function cancel(){
    token++;playing=false;motion?.cancel();clearTimeout(voiceTimer);
    if(bus){bus.disconnect();bus=null;audio?.close().catch(()=>{});audio=null}
    stage.querySelectorAll(".hit11").forEach(b=>b.classList.remove("hit11"));
    if(!music)by('[data-do="pet"] span').textContent="";
    update();
  }
  function perform(n,slot=-1){
    sound(n);
    clearTimeout(voiceTimer);
    stage.querySelectorAll(".hit11").forEach(b=>b.classList.remove("hit11"));
    const pad=(!music||n>>3===pick)?by('[data-do="k'+(n%8)+'"]'):by('[data-do="p'+(n>>3)+'"]');
    pad.classList.add("hit11");
    by(".line11").children[slot]?.classList.add("hit11");
    const actor=music?by(".say11 img"):by('[data-do="pet"] img');
    if(!music)by('[data-do="pet"] span').textContent=word(n)+"!";
    motion?.cancel();
    if(!calm()&&actor.animate){
      const frames=music?["none","translateY(-6px) rotate(10deg)","none"]:
        [["none","translateY(-24%) scale(1.06)","none"],["rotate(0deg)","rotate(360deg)"],["none","scale(1.15)","none"]][n];
      motion=actor.animate(frames.map(transform=>({transform})),{duration:music?210:460,easing:"ease-in-out"});
    }
    voiceTimer=setTimeout(()=>{stage.querySelectorAll(".hit11").forEach(b=>b.classList.remove("hit11"));if(!music)by('[data-do="pet"] span').textContent=""},music?230:510);
  }
  function leaveChallenge(){
    guide=false;solved=false;line=[...freeLine];help=null;
    keep();update();
  }
  function tap(i){
    if(playing)cancel();
    unlock();
    const n=pack(i);
    if(guide&&solved){perform(n);notice();return}
    if(guide){
      if(n!==goal()[matched]){
        misses++;
        if(misses>=2){help=true;keep()}
        update();perform(n);
        if(!failed)by(".say11 strong").textContent=guided()?
          L("Te marco el siguiente paso.","I highlighted the next step."):
          L("Prueba otra vez o toca Ejemplo.","Try again or tap Show me.");
        return;
      }
      if(level>=4&&help===true)help=null;
      misses=0;matched++;
      if(matched===goal().length){solved=true;line=goal()}
      keep();
    }else{line=[...line,n].slice(-limit);keep()}
    update();perform(n,guide&&!solved?matched-1:line.length-1);
  }
  async function replay(){
    if(playing){cancel();return}
    if(!guide&&!line.length){tap(0);return}
    const example=guide&&!solved;
    const sequence=example?goal():line;
    const repeats=example?1:2;
    unlock();playing=true;const id=++token;update();
    for(let j=0;j<repeats*sequence.length;j++){
      if(id!==token)return;
      perform(sequence[j%sequence.length],j%sequence.length);
      await new Promise(resolve=>setTimeout(resolve,music?370:610));
    }
    if(id===token){playing=false;update()}
  }
  stage.addEventListener("click",e=>{
    const a=e.target.closest("button")?.dataset.do;
    if(!a)return;
    if(a.startsWith("k")){if(!music||e.detail===0)tap(+a[1]);return}
    if(a==="play"||a==="pet"){replay();return}
    if(a==="undo"){if(guide){leaveChallenge();return}line.pop();guide=solved=false;keep();update();return}
    if(a==="mode"){
      if(!guide){
        freeLine=[...line];guide=true;restoreGuide();
      }else if(solved){
        level=(level+1)%patterns.length;matched=0;restoreGuide();
      }else{
        help=!guided();misses=0;keep();update();return;
      }
      keep();update();return;
    }
    cancel();pick=+a[1];if(guide)restoreGuide();keep();paint();by('[data-do="'+a+'"]').focus({preventScroll:true});
  });
  const fingers=new Map();
  function touch(e){
    const pad=document.elementFromPoint(e.clientX,e.clientY)?.closest(".pads11 button");
    if(!pad||!stage.contains(pad))return;
    if(fingers.get(e.pointerId)!==pad){fingers.set(e.pointerId,pad);tap(+pad.dataset.do[1])}
  }
  if(music){
    stage.onpointerdown=e=>{if(e.button===0&&e.target.closest(".pads11 button")){stage.setPointerCapture(e.pointerId);touch(e)}};
    stage.onpointermove=e=>{if(fingers.has(e.pointerId))touch(e)};
    stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=e=>fingers.delete(e.pointerId);
  }
  $("language").addEventListener("change",()=>{cancel();paint()});
  addEventListener("pagehide",cancel);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)cancel()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&playing)cancel()});
  more.addEventListener("toggle",()=>{if(more.open)cancel()});
  document.addEventListener("click",e=>{if(!stage.contains(e.target)&&playing)cancel()},true);
  paint();
  // The previous tools retain their own storage and keyboard behavior.
  const mount=()=>{for(const id of music?["creative32"]:["steps9","arcade"])if($(id))more.append($(id))};
  mount();
  window.addEventListener("load",mount,{once:true});
}
