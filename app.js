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
// Practice varies by grade during this visit. Assessments keep their fixed bank.
const mathVisits = new Map();
function nextMathRound(grade) {
  const visit = mathVisits.get(grade) ?? saved.rounds;
  mathVisits.set(grade, visit + 1);
  return makeMathRound(grade, visit);
}
function start(selected){stopVoice();game=selected;step=0;roundStars=0;questions=game==='math'
  ? nextMathRound(saved.grade)
  : shuffle(Array.from({length:5},(_,i)=>makeQuestion(game,saved.grade,i)));
  $('game-title').textContent=T(names[game]);$('game-category').textContent=gradeName(saved.grade)+(game==='math'?' · '+L(...mathTopics[saved.grade+1]):'');$('play-area').hidden=false;$('result').hidden=true;if(!$('game-dialog').open)$('game-dialog').showModal();renderQuestion();}
function renderQuestion(){stopVoice();locked=false;const item=questions[step];$('step').textContent=L(`Reto ${step+1} de 5`,`Challenge ${step+1} of 5`);$('progress').value=step;$('progress').textContent=L(`${step} de 5`,`${step} of 5`);$('question').textContent=item.text;$('feedback').textContent=L("Elige una respuesta. Puedes intentarlo las veces que quieras.","Choose an answer. You can try as many times as you like.");$('next').hidden=true;$('hint').disabled=false;$('answers').replaceChildren();item.choices.forEach(choice=>{const button=document.createElement('button');button.textContent=choice;button.onclick=()=>answer(button,choice);$('answers').append(button);});$('question').focus();}
function answer(button,choice){if(locked||button.disabled)return;const item=questions[step];if(choice!==item.answer){button.classList.add('wrong');button.disabled=true;$('feedback').textContent=L(`Todavía no. ${item.hint} Prueba otra opción.`,`Not yet. ${item.hint} Try another choice.`);return;}
 locked=true;roundStars++;saved.stars++;persist();button.classList.add('correct');for(const other of $('answers').children)other.disabled=true;$('feedback').textContent=item.explanation || L("¡Lo encontraste! Una estrella por seguir aprendiendo.","You found it! A star for keeping on learning.");$('progress').value=step+1;$('hint').disabled=true;$('next').hidden=false;$('next').textContent=step===4?L("Ver mi aventura","See my adventure"):L("Siguiente reto","Next challenge");$('next').focus();}
$('hint').onclick=()=>{$('feedback').textContent=questions[step].hint;};
$('next').onclick=()=>{if(!locked)return;step++;if(step<5){renderQuestion();return;}stopVoice();saved.rounds++;persist();$('play-area').hidden=true;$('result').hidden=false;$('result-text').textContent=L(`Completaste 5 retos y ganaste ${roundStars} estrellas. ¡Bien hecho!`,`You completed 5 challenges and earned ${roundStars} stars. Well done!`);$('again').focus();};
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
