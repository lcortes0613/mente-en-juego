'use strict';
const $ = id => document.getElementById(id);
const shuffle = list => {const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const q = (text,answer,others,hint) => ({text,answer:String(answer),choices:shuffle([String(answer),...others.map(String)]),hint});
const names={math:'Números en órbita',words:'El jardín de las letras',logic:'Detectives de patrones',science:'Laboratorio de curiosidades'};
let saved={stars:0,rounds:0,focus:false,grade:0};
try{const raw=JSON.parse(localStorage.getItem('mente-en-juego-v1')||'null');if(raw&&typeof raw==='object'){for(const key of ['stars','rounds'])if(Number.isSafeInteger(raw[key])&&raw[key]>=0)saved[key]=raw[key];saved.focus=raw.focus===true;if(Number.isInteger(raw.grade)&&raw.grade>=-1&&raw.grade<=12)saved.grade=raw.grade;}}catch{}
// players.js installs the active profile writer on DOMContentLoaded.
function persist(){updateStats();return false;}
function updateStats(){$('stars').textContent=saved.stars;$('rounds').textContent=saved.rounds;}
function focusMode(){
  document.body.classList.toggle("focus-mode",saved.focus);
  const toggle=$("focus");
  toggle.setAttribute("aria-pressed",String(saved.focus));
  toggle.textContent=L("Modo enfoque","Focus mode");
  toggle.title=toggle.textContent;
}
$('focus').onclick=()=>{saved.focus=!saved.focus;focusMode();persist();};
$('grade').value=String(saved.grade);$('grade').onchange=()=>{saved.grade=Number($('grade').value);persist();};
updateStats();focusMode();
let game='math',questions=[],step=0,locked=false,roundStars=0;
function stopVoice(){if('speechSynthesis' in window)window.speechSynthesis.cancel();}
const stageNames = [
  ['Aprender','Learn'], ['Practicar','Practice'], ['Aplicar','Apply'],
  ['Dominar','Master'], ['Evaluación final','Final check']
];
function progressKey(data,skill) {
  return skill ? data.grade + '/' + skill : data.grade;
}
function mathRecord(data,skill) {
  const r = data.mathPath?.[progressKey(data,skill)];
  return {
    level: Number.isInteger(r?.level) && r.level>=1 && r.level<=5 ? r.level : 1,
    visit: Number.isSafeInteger(r?.visit) && r.visit>=0 ? r.visit : 0,
    best: Number.isInteger(r?.best) && r.best>=0 && r.best<=5 ? r.best : 0
  };
}
function completeMath(data, level, score, skill) {
  const record = mathRecord(data,skill);
  record.visit++;
  if (level===5) record.best = Math.max(record.best,score);
  else if (record.level===level) record.level++;
  data.mathPath = {...data.mathPath, [progressKey(data,skill)]:record};
  return record;
}

let stage, independent, assisted, activeSkill='';
function topicName(id) {
  return L(...(id ? skillLabels[id] : mathTopics[saved.grade+1]));
}
function renderMathMap(reset=false) {
  const map=$('math-map');
  if(!map)return;
  const skills=['',...mathMap[saved.grade+1]];
  if(reset || !skills.includes(activeSkill)) activeSkill='';
  const legend=document.createElement('legend');
  legend.textContent=L('Elige un tema','Choose a topic');
  map.replaceChildren(legend);
  for(const id of skills) {
    const record=mathRecord(saved,id);
    const label=document.createElement('label');
    const input=document.createElement('input');
    input.type='radio';
    input.name='math-topic';
    input.value=id;
    input.checked=id===activeSkill;
    input.onchange=()=>{activeSkill=id;};
    const name=document.createElement('span');
    name.textContent=topicName(id);
    const status=document.createElement('small');
    status.textContent=record.best>=4?L('✓ Dominado','✓ Mastered'):
      record.level===5?L('Evaluación','Final check'):L('Nivel ','Level ')+record.level;
    label.append(input,name,status);
    map.append(label);
  }
}
$('grade').addEventListener('change',()=>renderMathMap(true));
$('language').addEventListener('change',()=>renderMathMap());
function start(selected, requested) {
  stopVoice();
  game=selected;
  step=roundStars=independent=0;
  const math = game==='math';
  const record = mathRecord(saved,activeSkill);
  stage = math ? requested || record.level : 0;
  questions = math ? skillRound(saved.grade,activeSkill,stage,record.visit)
    : shuffle(Array.from({length:5},(_,i)=>makeQuestion(game,saved.grade,i)));
  $('game-title').textContent=T(names[game]);
  $('game-category').textContent=gradeName(saved.grade)+(math?' · '+topicName(activeSkill):'');
  $('math-stage').hidden=!math;
  if(math) document.getElementById('question').setAttribute('aria-describedby','math-guidance');
  else document.getElementById('question').removeAttribute('aria-describedby');
  if(math) {
    $('stage-label').textContent=(stage===5?'':L('Nivel ','Level ')+stage+' · ')+L(...stageNames[stage-1]);
    $('stage-note').textContent=[
      L('Usa la pista para empezar.','Use the hint to get started.'),
      L('Inténtalo primero. La pista sigue ahí.','Try first. A hint is still available.'),
      L('Busca los datos del problema.','Find the facts in the story.'),
      L('Descubre lo que falta.','Find what’s missing.'),
      L('Meta: 4 de 5 al primer intento sin pista.','Goal: 4 of 5 on the first try without hints.')
    ][stage-1];
    $('stage-track').replaceChildren(...stageNames.map((_,i)=>{
      const bar=document.createElement('span');
      bar.className=i+1===stage?'current':i+1<record.level||record.best>=4?'earned':'';
      return bar;
    }));
  }
  $('play-area').hidden=false;
  $('result').hidden=true;
  if(!$('game-dialog').open) $('game-dialog').showModal();
  renderQuestion();
}
function renderQuestion(){assisted=false;stopVoice();locked=false;const item=questions[step];$('step').textContent=L(`Reto ${step+1} de 5`,`Challenge ${step+1} of 5`);$('progress').value=step;$('progress').textContent=L(`${step} de 5`,`${step} of 5`);$('question').textContent=item.text;$('feedback').textContent=stage===1 ? item.hint : L("Elige una respuesta. Puedes intentarlo las veces que quieras.","Choose an answer. You can try as many times as you like.");$('next').hidden=true;$('hint').disabled=false;$('answers').replaceChildren();item.choices.forEach(choice=>{const button=document.createElement('button');button.textContent=choice;button.onclick=()=>answer(button,choice);$('answers').append(button);});$('question').focus();}
function answer(button,choice){if(locked||button.disabled)return;const item=questions[step];if(choice!==item.answer){assisted=true;button.classList.add('wrong');button.disabled=true;$('feedback').textContent=L(`Todavía no. ${item.hint} Prueba otra opción.`,`Not yet. ${item.hint} Try another choice.`);return;}
 if(!assisted) independent++;
 locked=true;roundStars++;saved.stars++;persist();button.classList.add('correct');for(const other of $('answers').children)other.disabled=true;$('feedback').textContent=item.explanation || L("¡Lo encontraste! Una estrella por seguir aprendiendo.","You found it! A star for keeping on learning.");$('progress').value=step+1;$('hint').disabled=true;$('next').hidden=false;$('next').textContent=step===4?L("Ver mi aventura","See my adventure"):L("Siguiente reto","Next challenge");$('next').focus();}
$('hint').onclick=()=>{
  assisted=true;
  $('feedback').textContent=questions[step].hint;
};
$('next').onclick=()=>{
  if(!locked)return;
  locked=false;
  if(++step<5){renderQuestion();return;}
  stopVoice();
  saved.rounds++;
  let message=L(`Completaste 5 retos y ganaste ${roundStars} estrellas.`,`You completed 5 challenges and earned ${roundStars} stars.`);
  $('review-stage').hidden=!stage;
  $('again').textContent=L('Otra ronda','Play again');
  if(stage){
    const record=completeMath(saved,stage,independent,activeSkill);
    renderMathMap();
    if(stage===5){
      message+=' '+L(`Sin ayuda al primer intento: ${independent}/5. Mejor resultado: ${record.best}/5.`,
        `First try without help: ${independent}/5. Best: ${record.best}/5.`);
      message+=' '+(record.best>=4 ? L('¡Tema dominado!','Topic mastered!') :
        L('Repasa y vuelve a intentarlo.','Review and try again.'));
    }
    $('again').textContent=stage===5 ? L('Repetir evaluación','Retry final check') :
      L('Seguir · ','Continue · ')+L(...stageNames[record.level-1]);
    $('review-stage').replaceChildren(new Option(L('Repasar nivel…','Review level…'),''),
      ...stageNames.slice(0,Math.min(4,record.level-1)).map((pair,i)=>new Option((i+1)+' · '+L(...pair),i+1)));
    $('review-stage').setAttribute('aria-label',L('Repasar nivel','Review level'));
  }
  persist();
  $('play-area').hidden=true;
  $('result').hidden=false;
  $('result-text').textContent=message;
  $('again').focus();
};
$('review-stage').onchange=event=>{
  if(event.target.value) start('math',Number(event.target.value));
};
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>start(b.dataset.game));
$('again').onclick=()=>start(game);function exitGame(){stopVoice();$('game-dialog').close();}
$('exit').onclick=exitGame;$('done').onclick=exitGame;$('game-dialog').addEventListener('close',stopVoice);
$('read').onclick=()=>{if(!('speechSynthesis' in window)){ $('feedback').textContent=L("La lectura en voz alta no está disponible en este navegador.","Read-aloud is not available in this browser.");return;}stopVoice();const text=questions[step].text.replaceAll('★',L(' estrella ',' star ')).replaceAll('●',L(' círculo ',' circle ')).replaceAll('▲',L(' triángulo ',' triangle ')).replaceAll('■',L(' cuadrado ',' square ')).replaceAll('×',L(' por ',' times ')).replaceAll('−',L(' menos ',' minus ')).replaceAll('+',L(' más ',' plus ')).replaceAll('=',L(' es igual a ',' equals '));const speech=new SpeechSynthesisUtterance(text+L('. Opciones: ','. Choices: ')+questions[step].choices.join(', '));speech.lang=language==='en'?'en-US':'es-ES';speech.rate=.85;speech.onerror=()=>{$('feedback').textContent=L("No se pudo reproducir la voz. Puedes leer la pregunta y seguir jugando.","Speech could not play. You can read the question and keep playing.");};window.speechSynthesis.speak(speech);};
let timer=null,remaining=60,deadline=0;
function clearTimer(){clearInterval(timer);timer=null;}
function updateTimer(){$('timer').textContent=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;}
function openBreak(){stopVoice();clearTimer();remaining=60;updateTimer();$('timer-toggle').textContent=L("Iniciar minuto opcional","Start optional minute");$('break-status').textContent=L("Puedes volver cuando quieras.","You can return whenever you want.");$('break-dialog').showModal();}
$('break-home').onclick=openBreak;$('break-game').onclick=openBreak;
$('timer-toggle').onclick=()=>{if(timer){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));clearTimer();updateTimer();$('timer-toggle').textContent=L("Continuar minuto","Resume minute");return;}if(remaining===0)remaining=60;deadline=Date.now()+remaining*1000;$('timer-toggle').textContent=L("Pausar minuto","Pause minute");timer=setInterval(()=>{remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));updateTimer();if(remaining===0){clearTimer();$('break-status').textContent=L("El minuto terminó. Vuelve cuando estés listo.","The minute is over. Return when you feel ready.");$('timer-toggle').textContent=L("Otro minuto","Another minute");}},250);};
$('resume').onclick=()=>{$('break-dialog').close();};$('break-dialog').addEventListener('close',clearTimer);
let resetPending=false;if($('reset'))$('reset').onclick=async()=>{if(!resetPending){resetPending=true;$('reset').textContent=L("Confirmar: borrar estrellas y aventuras","Confirm: clear stars and adventures");return;}saved.stars=0;saved.rounds=0;const ok=await persist();resetPending=false;$('reset').textContent=L("Borrar mi progreso","Clear my progress");$('save-status').textContent=ok?L("Progreso borrado.","Progress cleared."):L("No se pudo guardar.","Could not save.");};

$('language').onchange=()=>{stopVoice();language=$('language').value==='en'?'en':'es';try{localStorage.setItem('mente-language',language);}catch{}translatePage();focusMode();updateStats();resetPending=false;if($('reset'))$('reset').textContent=T('Borrar mi progreso');$('save-status').textContent='';};
