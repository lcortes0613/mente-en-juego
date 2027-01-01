'use strict';
const $ = id => document.getElementById(id);
const shuffle = list => {const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const q = (text,answer,others,hint) => ({text,answer:String(answer),choices:shuffle([String(answer),...others.map(String)]),hint});
const names={math:'Números en órbita',words:'El jardín de las letras',logic:'Detectives de patrones',science:'Laboratorio de curiosidades'};
let saved={stars:0,rounds:0,focus:false,grade:1};
try{const raw=JSON.parse(localStorage.getItem('mente-en-juego-v1')||'null');if(raw&&typeof raw==='object'){for(const key of ['stars','rounds'])if(Number.isSafeInteger(raw[key])&&raw[key]>=0)saved[key]=raw[key];saved.focus=raw.focus===true;if(Number.isInteger(raw.grade)&&raw.grade>=-1&&raw.grade<=12)saved.grade=raw.grade;}}catch{}
// players.js installs the active profile writer on DOMContentLoaded.
function persist(){updateStats();return false;}
function updateStats(){
  $('stars').textContent=saved.stars;
  $('rounds').textContent=saved.rounds;
  document.querySelector('.score').setAttribute('aria-label',
    L('Mi espacio · Estrellas: ','My space · Stars: ')+saved.stars+
    L(' · Aventuras: ',' · Adventures: ')+saved.rounds);
}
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
  stopVoice();
  saved.ageRange=event.target.value;
  applyAge(saved.ageRange);
  const band=ageRanges.indexOf(saved.ageRange);
  for(const subject of ['math','words','logic','science']){
    if(saved.fixedTracks?.[subject])continue;
    const id=([1,3,6,7][band]??1);
    setTrack(saved,subject,subject==='math'||subject==='logic'?id:Math.min(6,id));
  }
  renderTracks();
  renderMathMap(true);
  refreshTheme();
  persist();
};
updateStats();focusMode();
let game='math',questions=[],step=0,locked=false,roundStars=0;
let voiceSequence=0, dailyPause;
function stopVoice(){
  ++voiceSequence;
  clearTimeout(dailyPause);
  if(window.speechSynthesis)window.speechSynthesis.cancel();
}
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

// Labels describe the existing banks, including older IDs that share one bank.
function practiceTopic(subject,g){
  if(subject==='logic'){
    if(g<=0)return L('Figuras','Shapes');
    if(g<=5)return L('Sumar ','Add ')+g;
    if(g<=8)return L('Multiplicar por ','Multiply by ')+(g-4);
    return g<=10?L('Cuadrados','Squares'):L('Reglas de sucesiones','Sequence rules');
  }
  const topics=subject==='words'?[
    ['Letras','Letters'],['Sonidos y rimas','Sounds and rhymes'],['Palabras y frases','Words and sentences'],
    ['Pistas del texto','Context clues'],['Ideas y evidencia','Ideas and evidence'],
    ['Argumentos','Arguments'],['Análisis de fuentes','Source analysis']
  ]:[
    ['Seres vivos','Living things'],['Observación','Observation'],['La naturaleza','Nature'],
    ['Materia y energía','Matter and energy'],['Células y fuerzas','Cells and forces'],
    ['Genes y física','Genes and physics'],['Investigación','Research']
  ];
  return L(...topics[bandForGrade(g)]);
}

// Carry unseen prompts into the next round on the same page.
// Keep placement and math on their own question selection paths.
const recentPractice=new Map();
function practiceRound(subject,g){
  const pool=subject==='logic'?10:(subject==='words'?readingBanks:scienceBanks)[bandForGrade(g)].length;
  const key=subject+':'+(subject==='logic'?g:bandForGrade(g));
  const seen=recentPractice.get(key)||[];
  const ids=shuffle(Array.from({length:pool},(_,i)=>i));
  const chosen=shuffle([...ids.filter(i=>!seen.includes(i)),...ids.filter(i=>seen.includes(i))].slice(0,5));
  recentPractice.set(key,chosen);
  return chosen.map(i=>({...makeQuestion(subject,g,i),bankId:i}));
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
      paths.forEach(id=>{
        const title=subject==='math'?L(...mathTopics[id+1]):practiceTopic(subject,id);
        const selected=groupKey(current)===groupKey(id);
        group.append(new Option(title,String(selected?current:id),false,selected));
      });
      select.append(group);
    }
    const caption=document.createElement('span');
    const refresh=()=>caption.textContent=L('Dificultad','Difficulty')+' · '+gradeName(subjectTrack(subject));
    select.onchange=()=>{
      saved.fixedTracks={...saved.fixedTracks,[subject]:true};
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

// Practice is ephemeral. The original round alone changes stars and tracks.
let retryItems=[], reviewing=false, roundSummary='';
// Store only bank indices and outcomes, never rendered text or answers.
let checkpoint21, roundKey21, drill21=false, drillGrade21;
const code21=(subject,grade,skill='')=>subject+'/'+grade+'/'+skill;
function usable21(r,math){
  return r && Array.isArray(r.done) && r.done.length<=5 &&
    r.done.every(v=>typeof v==='boolean') && typeof r.help==='boolean' &&
    typeof r.locked==='boolean' && (r.locked?r.done.length>0:r.done.length<5) &&
    (math ? Number.isInteger(r.stage)&&r.stage>=1&&r.stage<=5&&Number.isSafeInteger(r.visit)&&r.visit>=0 :
      r.stage===0&&Array.isArray(r.ids)&&r.ids.length===5&&new Set(r.ids).size===5&&
      r.ids.every(i=>Number.isInteger(i)&&i>=0&&i<10));
}
function remember21(){
  if(reviewing)return;
  saved.core21={...saved.core21,[roundKey21]:checkpoint21};
  return persist();
}
function markHelp21(){
  assisted=true;
  if(reviewing||checkpoint21.help)return;
  checkpoint21.help=true;
  saved.core21['miss/'+game+'/'+subjectTrack(game)]=game==='math'?
    {index:step,skill:activeSkill,visit:checkpoint21.visit,stage}:{id:questions[step].bankId};
  remember21();
}
// The dashboard draws from the last missed skill without touching the scored run.
function startDrill(subject,key=''){
  stopVoice();
  const math=subject==='math', prior=Number(key.split('grade:')[1]);
  const g=math&&Number.isInteger(prior)&&prior>=-1&&prior<=12?prior:subjectTrack(subject);
  const last=saved.core21?.['miss/'+subject+'/'+g];
  game=subject;
  drillGrade21=g;
  reviewing=drill21=true;
  stage=step=0;
  const valid=Number.isInteger(last?.index)&&last.index>=0&&last.index<5;
  if(math){
    const skill=valid&&mathMap[g+1].includes(last.skill)?last.skill:'';
    const level=valid&&Number.isInteger(last.stage)&&last.stage>=1&&last.stage<=5?last.stage:1;
    const visit=Number.isSafeInteger(last?.visit)&&last.visit>=0?last.visit:mathRecord({...saved,grade:g},skill).visit;
    questions=skillRound(g,skill,level,(visit+1)%4);
    if(valid)questions.unshift(...questions.splice(last.index,1));
  }else{
    questions=practiceRound(subject,g);
    if(Number.isInteger(last?.id)&&last.id>=0&&last.id<10){
      const target=makeQuestion(subject,g,last.id);
      questions=[target,...questions.filter(q=>q.bankId!==last.id)].slice(0,5);
    }
  }
  $('game-title').textContent=T(names[subject]);
  $('game-category').textContent=L('Práctica · Sin estrellas','Practice · No stars');
  $('math-stage').hidden=true;
  $('question').setAttribute('aria-describedby','step');
  $('play-area').hidden=false;
  $('result').hidden=true;
  if(!$('game-dialog').open)$('game-dialog').showModal();
  renderQuestion();
}
function start(selected, requested) {
  drill21=false;
  retryItems=[];
  reviewing=false;
  stopVoice();
  game=selected;
  step=roundStars=independent=0;
  const math = game==='math';
  const record = mathRecord(saved,activeSkill);
  const grade=subjectTrack(game);
  roundKey21=code21(game,grade,math?activeSkill:'');
  const previous=saved.core21?.[roundKey21];
  if((saved.core21!=null&&(typeof saved.core21!=="object"||Array.isArray(saved.core21)))||(previous!=null&&!usable21(previous,math))){
    $('save-status').textContent=L('No pude abrir esta ronda. Conservé tus datos.','Cannot open this round. Your data was preserved.');
    return;
  }
  checkpoint21=previous??{done:[],locked:false,help:false,stage:math?requested||record.level:0,visit:record.visit};
  stage=checkpoint21.stage;
  if(math)questions=skillRound(grade,activeSkill,stage,checkpoint21.visit);
  else if(previous){
    questions=previous.ids.map(i=>({...makeQuestion(game,grade,i),bankId:i}));
    recentPractice.set(game+':'+(game==='logic'?grade:bandForGrade(grade)),previous.ids);
  }else{
    questions=practiceRound(game,grade);
    checkpoint21.ids=questions.map(q=>q.bankId);
  }
  roundStars=checkpoint21.done.length;
  step=roundStars-Number(checkpoint21.locked);
  independent=checkpoint21.done.filter(Boolean).length;
  retryItems=questions.filter((_,i)=>checkpoint21.done[i]===false);
  if(!previous)remember21();
  $('game-title').textContent=T(names[game]);
  $('game-category').textContent=gradeName(subjectTrack(game))+' · '+(math?topicName(activeSkill):practiceTopic(game,subjectTrack(game)));
  $('math-stage').hidden=!math;
  $('question').setAttribute('aria-describedby',math?'step math-guidance':'step');
  if(math) {
    $('stage-label').textContent=(stage===5?'':L('Nivel ','Level ')+stage+' · ')+L(...stageNames[stage-1]);
    $('stage-note').textContent=[
      L('Pide una pista si la necesitas.','Ask for a hint if you need one.'),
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
function roundProgress(count){
  const bar=$('progress');
  bar.max=questions.length;
  bar.value=count;
  bar.setAttribute('aria-label',L('Retos completados','Completed challenges'));
  bar.textContent=L(`${count} de ${bar.max}`,`${count} of ${bar.max}`);
  bar.setAttribute('aria-valuetext',bar.textContent);
}
function currentGrade21(){return drill21?drillGrade21:subjectTrack(game)}
function renderQuestion(){
  stopVoice();
  locked=false;
  assisted=!reviewing&&checkpoint21.help;
  const item=questions[step];
  $('step').textContent=(reviewing?L('Práctica · ','Practice · '):L('Reto ','Challenge '))+
    (step+1)+L(' de ',' of ')+questions.length;
  roundProgress(step);
  $('question').textContent=item.text;
  $('feedback').textContent=assisted?L('Retoma este intento. Puedes pedir otra pista.','Resume this try. You can ask for another hint.'):
    game==='logic'&&currentGrade21()<11?L('¿Qué sigue en el patrón?','What comes next in the pattern?'):
    L('Elige una respuesta. Puedes volver a intentar.','Pick an answer. You can try again.');
  $('next').hidden=true;
  $('hint').disabled=false;
  $('answers').replaceChildren();
  let correct;
  for(const choice of item.choices){
    const button=document.createElement('button');
    button.textContent=choice;
    if(game==='logic'&&currentGrade21()<=0)button.setAttribute('aria-label',spokenSymbols(choice).trim());
    if(choice===item.answer)correct=button;
    button.onclick=()=>answer(button,choice);
    $('answers').append(button);
  }
  if(!reviewing&&checkpoint21.locked)showCorrect21(correct,item);
  else $('question').focus();
}
function showCorrect21(button,item,write){
  locked=true;
  button.classList.add('correct');
  for(const other of $('answers').children)other.disabled=true;
  $('feedback').textContent=item.explanation||(reviewing?L('¡Ahora sí!','You got it!'):L('¡Lo encontraste! Una estrella por seguir aprendiendo.','You found it! A star for keeping on learning.'));
  roundProgress(step+1);
  $('hint').disabled=true;
  $('next').hidden=false;
  $('next').textContent=step+1<questions.length?L('Siguiente reto','Next challenge'):
    reviewing?L('Terminar práctica','Finish practice'):L('Ver mi aventura','See my adventure');
  $('next').focus();
  if(write?.then){
    const current=checkpoint21, cursor=step;
    write.then(ok=>{
      if(!ok&&current===checkpoint21&&step===cursor&&!reviewing)
        $('feedback').textContent=L('No se guardó el avance. Recarga antes de seguir.','Progress was not saved. Reload before continuing.');
    });
  }
}
function answer(button,choice){
  if(locked||button.disabled)return;
  const item=questions[step];
  if(choice!==item.answer){
    markHelp21();
    button.classList.add('wrong');
    button.disabled=true;
    $('feedback').textContent=L('Todavía no. Prueba otra opción o pide una pista.','Not yet. Try another option or ask for a hint.');
    if(document.activeElement===document.body||document.activeElement===button)$('answers').querySelector('button:enabled')?.focus({preventScroll:true});
    return;
  }
  if(!reviewing){
    if(assisted)retryItems.push(item);
    else independent++;
    checkpoint21.done.push(!assisted);
    checkpoint21.locked=true;
    roundStars++;saved.stars++;
    return showCorrect21(button,item,remember21());
  }
  showCorrect21(button,item);
}
$('hint').onclick=()=>{
  if(locked)return;
  markHelp21();
  $('feedback').textContent=questions[step].hint;
};
$('next').onclick=()=>{
  if(!locked)return;
  locked=false;
  if(++step<questions.length){
    if(!reviewing){
      checkpoint21.locked=false;
      checkpoint21.help=false;
      remember21();
    }
    renderQuestion();return;
  }
  if(drill21){
    stopVoice();
    $('play-area').hidden=true;
    $('result').hidden=false;
    for(const id of ['review-stage','advance19','practice19'])$(id).hidden=true;
    $('result-text').textContent=L('¡Práctica completa! Tus estrellas y tu nivel siguen igual.','Practice complete! Your stars and level are unchanged.');
    $('again').textContent=L('Otra práctica','Practice again');
    $('again').focus();return;
  }
  stopVoice();
  if(reviewing){
    reviewing=false;
    $('play-area').hidden=true;
    $('result').hidden=false;
    $('practice19').hidden=true;
    $('result-text').textContent=L("¡Práctica completa! ","Practice complete! ")+roundSummary;
    $('again').focus();
    return;
  }
  delete saved.core21[roundKey21];
  saved.fixedTracks={...saved.fixedTracks,[game]:true};
  saved.rounds++;
  let message=L(`Completaste 5 retos y ganaste ${roundStars} estrellas.`,`You completed 5 challenges and earned ${roundStars} stars.`);
  const retry=$('practice19'),advance=$('advance19');
  const practiceNote=retryItems.length?L(
    ' Puedes repasar solo los retos donde usaste pistas o volviste a intentar.',
    ' You can review just the challenges where you used hints or tried again.'
  ):'';
  retry.hidden=!retryItems.length;
  retry.textContent=L('Practicar de nuevo','Practice again')+' ('+retryItems.length+')';
  advance.hidden=true;
  advance.onclick=null;
  $('review-stage').hidden=!stage;
  $('again').textContent=L('Otra ronda','Play again');
  if(!stage){
    message+=' '+L(`Al primer intento sin pista: ${independent}/5.`,`First try without hints: ${independent}/5.`);
    const picker=$(game+'-track');
    if(independent>=4 && picker && picker.selectedIndex>=0 && picker.selectedIndex+1<picker.options.length && difficultyIndex(Number(picker.options[picker.selectedIndex+1].value))<3){
      const topic=picker.options[picker.selectedIndex+1].textContent;
      const nextId=Number(picker.options[picker.selectedIndex+1].value);
      advance.hidden=false;
      advance.textContent=L('Subir · ','Move up · ')+topic;
      advance.onclick=()=>{
        advance.disabled=true;
        setTrack(saved,game,nextId);
        persist();
        renderTracks();
        advance.disabled=false;
        start(game);
      };
    }
  }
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
  roundSummary=message;
  $('result-text').textContent=roundSummary+practiceNote;
  const suggested=!advance.hidden?advance:retryItems.length>=2?retry:$('again');
  suggested.setAttribute('aria-describedby','result-text');
  suggested.focus();
};
$('practice19').onclick=()=>{
  if(!retryItems.length||reviewing)return;
  reviewing=true;
  step=0;
  questions=retryItems.map(item=>({...item,choices:shuffle(item.choices)}));
  $('math-stage').hidden=true;
  $('question').setAttribute('aria-describedby','step');
  $('play-area').hidden=false;
  $('result').hidden=true;
  renderQuestion();
};
$('review-stage').onchange=event=>{
  if(event.target.value) start('math',Number(event.target.value));
};
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>start(b.dataset.game));
$('again').onclick=()=>drill21?startDrill(game,'grade:'+drillGrade21):start(game);function exitGame(){stopVoice();$('game-dialog').close();}
$('exit').onclick=exitGame;$('done').onclick=exitGame;$('game-dialog').addEventListener('close',stopVoice);
function spokenSymbols(value){
  const labels={'★':['estrella','star'],'●':['círculo','circle'],'▲':['triángulo','triangle'],'■':['cuadrado','square'],'×':['por','times'],'−':['menos','minus'],'+':['más','plus'],'=':['es igual a','equals']};
  return String(value).replace(/[★●▲■×−+=]/g,symbol=>' '+L(...labels[symbol])+' ');
}
$('read').onclick=()=>{
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){
    $('feedback').textContent=L('Voz no disponible.','Voice unavailable.');
    return;
  }
  stopVoice();
  const ticket=voiceSequence, item=questions[step];
  const text=spokenSymbols(item.text).replaceAll(' · ', ', ');
  const prompt=game==='logic'&&currentGrade21()<11?L('¿Qué sigue? ','What comes next? '):'';
  const speech=new SpeechSynthesisUtterance(prompt+text+L('. Opciones: ','. Choices: ')+item.choices.map(spokenSymbols).join(', '));
  speech.lang=language==='en'?'en-US':'es-ES';
  speech.rate=.85;
  speech.onerror=()=>{
    if(ticket===voiceSequence&&!locked&&!assisted)$('feedback').textContent=L('Voz no disponible. Puedes seguir jugando.','Voice unavailable. You can keep playing.');
  };
  window.speechSynthesis.speak(speech);
};
let timer=null,remaining=60,deadline=0;
function clearTimer(){clearInterval(timer);timer=null;}
function updateTimer(){$('timer').textContent=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;}
function openBreak(){stopVoice();clearTimer();remaining=60;updateTimer();$('timer-toggle').textContent=L("Iniciar minuto opcional","Start optional minute");$('break-status').textContent=L("Puedes volver cuando quieras.","You can return whenever you want.");$('break-dialog').showModal();}
$('break-home').onclick=openBreak;$('break-game').onclick=openBreak;
$('timer-toggle').onclick=()=>{if(timer){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));clearTimer();updateTimer();$('timer-toggle').textContent=L("Continuar minuto","Resume minute");return;}if(remaining===0)remaining=60;deadline=Date.now()+remaining*1000;$('timer-toggle').textContent=L("Pausar minuto","Pause minute");timer=setInterval(()=>{remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));updateTimer();if(remaining===0){clearTimer();$('break-status').textContent=L("El minuto terminó. Vuelve cuando estés listo.","The minute is over. Return when you feel ready.");$('timer-toggle').textContent=L("Otro minuto","Another minute");}},250);};
$('resume').onclick=()=>{$('break-dialog').close();};$('break-dialog').addEventListener('close',clearTimer);
let resetPending=false;if($('reset'))$('reset').onclick=async()=>{if(!resetPending){resetPending=true;$('reset').textContent=L("Confirmar: borrar estrellas y aventuras","Confirm: clear stars and adventures");return;}saved.stars=0;saved.rounds=0;const ok=await persist();resetPending=false;$('reset').textContent=L("Reiniciar estrellas y aventuras","Reset stars and rounds");$('save-status').textContent=ok?L("Estrellas y aventuras reiniciadas.","Stars and rounds reset."):L("No se pudo guardar.","Could not save.");};

$('language').onchange=()=>{stopVoice();language=$('language').value==='en'?'en':'es';try{localStorage.setItem('mente-language',language);}catch{}translatePage();renderTracks();renderMathMap();focusMode();updateStats();resetPending=false;if($('reset'))$('reset').textContent=T('Reiniciar estrellas y aventuras');$('save-status').textContent='';};
