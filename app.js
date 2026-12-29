'use strict';
const $ = id => document.getElementById(id);
const shuffle = list => {const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const q = (text,answer,others,hint) => ({text,answer:String(answer),choices:shuffle([String(answer),...others.map(String)]),hint});
const names={math:'Números en órbita',words:'El jardín de las letras',logic:'Detectives de patrones',science:'Laboratorio de curiosidades'};
let saved={stars:0,rounds:0,focus:false,grade:1};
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
function subjectTrack(subject) { return trackFor(saved,subject); }
$('age-range').onchange=event=>{
  saved.ageRange=event.target.value;
  applyAge(saved.ageRange);
  persist();
};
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
// A low-stakes sample. Keep answers in memory, outside game scores and profiles.
function suggestTrack(subject, select) {
  const dialog=document.createElement('dialog');
  dialog.id='placement';
  dialog.setAttribute('aria-labelledby','placement-title');
  const heading=document.createElement('h2');
  heading.id='placement-title';
  heading.textContent=T(names[subject]);
  const prompt=document.createElement('p');
  prompt.tabIndex=-1;
  const count=document.createElement('strong');
  const actions=document.createElement('div');
  actions.className='answers';
  function control(text,fn,style='soft'){
    const button=document.createElement('button');
    button.className=style;
    button.textContent=text;
    button.onclick=fn;
    return button;
  }
  const close=control(L('Omitir y seguir a mi ritmo','Skip and go at my pace'),()=>dialog.close());
  const listen=control(L('Escuchar','Listen'),()=>{
    stopVoice();
    const speech=new SpeechSynthesisUtterance(prompt.textContent+'. '+Array.from(actions.children,b=>b.textContent).join(', '));
    speech.lang=L('es-US','en-US');
    window.speechSynthesis.speak(speech);
  },'text-button');
  listen.hidden=!('speechSynthesis' in window);
  const note=document.createElement('small');
  note.textContent=L('Sugerimos hasta Avanzado. Puedes elegir Experto en Materias.',
    'Suggestions go up to Advanced. You can choose Expert in Subjects.');
  dialog.append(heading,count,prompt,listen,actions,close,note);
  dialog.onclose=()=>{stopVoice();dialog.remove();};
  document.body.append(dialog);
  const tracks=[1,3,6];
  const samples=[1,3].flatMap(track=>shuffle([0,1,2,3,4]).slice(0,2)
    .map(i=>makeQuestion(subject,track,i)));
  const results=[];
  function draw(){
    stopVoice();
    actions.replaceChildren();
    const tier=placementTier(results);
    if(tier!==null){
      const options=Array.from(select.options);
      // Reading and science can retain a legacy ID for the same content bank.
      const option=options.find(o=>Number(o.value)===tracks[tier]) ||
        options.find(o=>bandForGrade(Number(o.value))===bandForGrade(tracks[tier]));
      count.textContent=L('Orientación inicial','Rough starting point');
      prompt.textContent=(subject==='math'?gradeName(Number(option.value))+' · ':'')+option.textContent+'. '+L('Es una sugerencia breve. Puedes cambiarla cuando quieras.','This is a quick suggestion. Change it anytime.');
      listen.hidden=true;
      actions.append(control(L('Usar sugerencia','Use suggestion'),()=>{
        select.value=option.value;
        select.dispatchEvent(new Event('change'));
        dialog.close();
        select.focus();
      },'primary'));
    } else {
      const item=samples[results.length];
      count.textContent=L('Prueba orientativa · Reto ','Quick estimate · Challenge ')+(results.length+1);
      prompt.textContent=item.text;
      function respond(correct) {
        results.push(correct);
        draw();
      }
      for(const choice of item.choices){
        actions.append(control(choice,()=>respond(choice===item.answer)));
      }
      actions.append(control(L('No sé','I don’t know'),()=>respond(false),'text-button'));
    }
    prompt.focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  dialog.showModal();
  draw();
}

function renderTracks() {
  for(const button of document.querySelectorAll('[data-game]')) {
    const subject=button.dataset.game;
    let label=$(subject+'-track-label');
    if(!label){
      label=document.createElement('label');
      label.id=subject+'-track-label';
      label.className='track-picker';
      button.closest('.card-body').querySelector('#math-map, .card-bottom').before(label);
    }
    const select=document.createElement('select');
    select.id=subject+'-track';
    select.setAttribute('aria-label', L('Dificultad de ','Difficulty for ')+T(names[subject]));
    const current=subjectTrack(subject);
    const ids=subject==='math'?Array.from({length:14},(_,i)=>i-1)
      :subject==='logic'?[0,1,2,3,4,5,6,7,8,9,11]:[-1,0,1,3,6,9,11];
    function groupKey(id) {
      if(subject==='math')return id;
      if(subject==='logic')return id<=0?0:id>=11?11:id>=9?9:id;
      return bandForGrade(id);
    }
    for(let tier=0;tier<4;tier++){
      const group=document.createElement('optgroup');
      group.label=L(...difficultyNames[tier]);
      const paths=ids.filter(id=>difficultyIndex(id)===tier);
      paths.forEach((id,i)=>{
        const title=subject==='math'?L(...mathTopics[id+1]):group.label+(paths.length>1?' '+(i+1):'');
        const selected=groupKey(current)===groupKey(id);
        group.append(new Option(title,String(selected?current:id),false,selected));
      });
      select.append(group);
    }
    const caption=document.createElement('span');
    const refresh=()=>caption.textContent=L('Dificultad','Difficulty')+' · '+gradeName(subjectTrack(subject));
    select.onchange=()=>{
      setTrack(saved,subject,Number(select.value));
      refresh();
      if(subject==='math')renderMathMap(true);
      persist();
    };
    refresh();
    label.replaceChildren(caption,select);
    let check=$(subject+'-suggest');
    if(!check){
      check=document.createElement('button');
      check.id=subject+'-suggest';
      check.className='text-button suggest';
      label.after(check);
    }
    check.textContent=L('¿Por dónde empiezo? · Hasta 4 retos','Where should I start? · Up to 4 challenges');
    check.setAttribute('aria-label',check.textContent+' · '+T(names[subject]));
    check.onclick=()=>suggestTrack(subject,select);
  }
}

function start(selected, requested) {
  stopVoice();
  game=selected;
  step=roundStars=independent=0;
  const math = game==='math';
  const record = mathRecord(saved,activeSkill);
  stage = math ? requested || record.level : 0;
  questions = math ? skillRound(saved.grade,activeSkill,stage,record.visit)
    : shuffle(Array.from({length:5},(_,i)=>makeQuestion(game,subjectTrack(game),i)));
  $('game-title').textContent=T(names[game]);
  $('game-category').textContent=gradeName(subjectTrack(game))+(math?' · '+topicName(activeSkill):'');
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
let resetPending=false;if($('reset'))$('reset').onclick=async()=>{if(!resetPending){resetPending=true;$('reset').textContent=L("Confirmar: borrar estrellas y aventuras","Confirm: clear stars and adventures");return;}saved.stars=0;saved.rounds=0;const ok=await persist();resetPending=false;$('reset').textContent=L("Reiniciar estrellas y aventuras","Reset stars and rounds");$('save-status').textContent=ok?L("Estrellas y aventuras reiniciadas.","Stars and rounds reset."):L("No se pudo guardar.","Could not save.");};

$('language').onchange=()=>{stopVoice();language=$('language').value==='en'?'en':'es';try{localStorage.setItem('mente-language',language);}catch{}translatePage();renderTracks();renderMathMap();focusMode();updateStats();resetPending=false;if($('reset'))$('reset').textContent=T('Reiniciar estrellas y aventuras');$('save-status').textContent='';};
