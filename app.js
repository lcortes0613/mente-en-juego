'use strict';
const $ = id => document.getElementById(id);
const shuffle = list => {const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const q = (text,answer,others,hint) => ({text,answer:String(answer),choices:shuffle([String(answer),...others.map(String)]),hint});
const words = [
[
['¿Con qué letra empieza SOL?','S',['M','P','L'],'Di «sss-sol» despacio.'],
['¿Cuál es una vocal?','A',['B','T','R'],'Las vocales son A, E, I, O, U.'],
['Completa: C _ S A','A',['O','I','U'],'Es el lugar donde vives: casa.'],
['¿Qué palabra nombra un animal?','Gato',['Mesa','Luna','Vaso'],'Tiene bigotes y hace «miau».'],
['¿Qué palabra empieza igual que MAMÁ?','Mano',['Sol','Pato','Luna'],'Busca otra palabra que empiece con M.'],
['¿Cuál palabra rima con GATO?','Pato',['Mesa','Sol','Pez'],'Escucha el final: ga-to.'],
['¿Con qué letra empieza LUNA?','L',['S','T','M'],'Di «lll-luna».'],
['Completa: S _ L','O',['A','I','E'],'Brilla en el cielo durante el día.']
],
[
['¿Cuál es lo contrario de GRANDE?','Pequeño',['Alto','Enorme','Largo'],'Piensa en un elefante y una hormiga.'],
['¿Cuántas sílabas tiene MARIPOSA?','4',['2','3','5'],'Sepárala: ma-ri-po-sa.'],
['Completa: Los niños ___ en el parque.','juegan',['juega','jugar','jugamos'],'«Los niños» son varias personas: ellos…'],
['¿Qué palabra significa lo mismo que FELIZ?','Alegre',['Triste','Lento','Oscuro'],'Piensa en cómo te sientes cuando algo te da alegría.'],
['¿Cuál es el plural de FLOR?','Flores',['Flors','Flor','Floros'],'Agrega «es» al final.'],
['¿Qué palabra describe cómo es algo?','Suave',['Correr','Mesa','Ayer'],'Piensa en cómo se siente una manta.'],
['¿Qué oración es una pregunta?','¿Dónde está el libro?',['El libro es azul.','¡Qué libro tan bonito!','Lee ese libro.'],'Busca los signos ¿ y ?.'],
['¿Cuál es lo contrario de CERCA?','Lejos',['Junto','Aquí','Al lado'],'Piensa en algo a mucha distancia.']
],
[
['Ana tomó un paraguas antes de salir. El cielo estaba gris. ¿Qué esperaba Ana?','Que lloviera',['Que nevara siempre','Que saliera la luna','Que hiciera más calor'],'¿Para qué suele servir un paraguas?'],
['¿Qué palabra es un verbo?','Investigar',['Curioso','Misterio','Silencioso'],'Un verbo expresa una acción.'],
['«Aunque estaba cansado, terminó el dibujo». ¿Qué ocurrió?','Terminó a pesar del cansancio',['No empezó','Dejó el dibujo','Nunca se cansó'],'«Aunque» presenta una dificultad que no impidió la acción.'],
['¿Cuál es un sinónimo de OBSERVAR?','Examinar',['Esconder','Olvidar','Romper'],'Es mirar con atención.'],
['¿Qué oración expresa una opinión?','Este cuento es el más divertido.',['El cuento tiene diez páginas.','La portada es verde.','Hay tres personajes.'],'Una opinión puede cambiar según quién la diga.'],
['«El viento susurraba». ¿Qué recurso aparece?','Personificación',['Una cuenta','Una fecha','Una pregunta'],'Se le atribuye una acción humana al viento.'],
['Leo estudió porque tenía un examen. ¿Cuál es la causa de que estudiara?','Tenía un examen',['Ya era verano','Había ganado','No tenía libros'],'La palabra «porque» introduce la razón.'],
['¿Qué conector indica una consecuencia?','Por eso',['Sin embargo','Aunque','Pero'],'Se usa para explicar el resultado de algo.']
]
];
function makeQuestion(game,level,index){
 if(game==='words') return q(...words[level][index%words[level].length]);
 if(game==='logic'){
  if(level===0){const symbols=[['●','▲'],['★','●'],['■','★'],['▲','■'],['●','★']][index%5];const [a,b]=symbols;return q(`${a}  ${b}  ${a}  ${b}  ?`,a,[b,...['●','▲','★','■'].filter(x=>x!==a&&x!==b)],'Se repiten dos figuras. Mira la primera y la tercera.');}
  const start=level===1?index+1:index+3,step=level===1?index%3+2:2;
  if(level===2&&index%2===0){const seq=[start,start*2,start*4];return q(`${seq.join(' · ')} · ?`,start*8,[start*6,start*8+2,start*4+2],'Cada número es el doble del anterior.');}
  const answer=start+4*step;return q(`${[0,1,2,3].map(n=>start+n*step).join(' · ')} · ?`,answer,[answer-1,answer+1,answer+step],`Suma ${step} para pasar al siguiente número.`);
 }
 const a=level===0?1+Math.floor(Math.random()*5):2+Math.floor(Math.random()*10),b=1+Math.floor(Math.random()*(level===0?4:9));
 let text,answer,hint;
 if(level===0){answer=a+b;text=`${'★ '.repeat(a)} + ${'★ '.repeat(b)}\n¿Cuántas estrellas hay en total?`;hint=`Hay ${a} en el primer grupo y ${b} en el segundo. Cuenta los dos grupos.`;}
 else if(level===1){const subtract=index%2===1;answer=subtract?a+b-b:a+b;text=subtract?`${a+b} − ${b} = ?`:`${a} + ${b} = ?`;hint=subtract?`Empieza en ${a+b} y cuenta ${b} pasos hacia atrás.`:`Empieza en ${a} y cuenta ${b} pasos hacia delante.`;}
 else if(index%3===0){answer=a;text=`¿Cuánto es la mitad de ${a*2}?`;hint=`Reparte ${a*2} en dos grupos iguales.`;}
 else{answer=a*b;text=`${a} × ${b} = ?`;hint=`Suma ${a}, ${b} veces.`;}
 return q(text,answer,[answer+1,answer+2,Math.max(0,answer-1)],hint);
}
const names={math:'Números en órbita',words:'El jardín de las letras',logic:'Detectives de patrones'};
let saved={stars:0,rounds:0,focus:false,level:0};
try{const raw=JSON.parse(localStorage.getItem('mente-en-juego-v1')||'null');if(raw&&typeof raw==='object'){for(const key of ['stars','rounds'])if(Number.isSafeInteger(raw[key])&&raw[key]>=0)saved[key]=raw[key];saved.focus=raw.focus===true;if([0,1,2].includes(raw.level))saved.level=raw.level;}}catch{}
function persist(){try{localStorage.setItem('mente-en-juego-v1',JSON.stringify(saved));}catch{$('save-status').textContent='El navegador no permite guardar el progreso. Puedes seguir jugando.';}updateStats();}
function updateStats(){$('stars').textContent=saved.stars;$('rounds').textContent=saved.rounds;}
function focusMode(){document.body.classList.toggle('focus-mode',saved.focus);$('focus').setAttribute('aria-pressed',String(saved.focus));$('focus').textContent=saved.focus?'◉ Enfoque activado':'◉ Modo enfoque';}
$('focus').onclick=()=>{saved.focus=!saved.focus;focusMode();persist();};
$('level').value=String(saved.level);$('level').onchange=()=>{saved.level=Number($('level').value);persist();};
updateStats();focusMode();
let game='math',questions=[],step=0,locked=false,roundStars=0;
function stopVoice(){if('speechSynthesis' in window)window.speechSynthesis.cancel();}
function start(selected){stopVoice();game=selected;step=0;roundStars=0;questions=shuffle(Array.from({length:game==='words'?8:5},(_,i)=>makeQuestion(game,saved.level,i))).slice(0,5);$('game-title').textContent=names[game];$('game-category').textContent=['Semilla','Explorador','Estrella'][saved.level];$('play-area').hidden=false;$('result').hidden=true;if(!$('game-dialog').open)$('game-dialog').showModal();renderQuestion();}
function renderQuestion(){stopVoice();locked=false;const item=questions[step];$('step').textContent=`Reto ${step+1} de 5`;$('progress').value=step;$('progress').textContent=`${step} de 5`;$('question').textContent=item.text;$('feedback').textContent='Elige una respuesta. Puedes intentarlo las veces que quieras.';$('next').hidden=true;$('hint').disabled=false;$('answers').replaceChildren();item.choices.forEach(choice=>{const button=document.createElement('button');button.textContent=choice;button.onclick=()=>answer(button,choice);$('answers').append(button);});$('question').focus();}
function answer(button,choice){if(locked||button.disabled)return;const item=questions[step];if(choice!==item.answer){button.classList.add('wrong');button.disabled=true;$('feedback').textContent=`Todavía no. ${item.hint} Prueba otra opción.`;return;}
 locked=true;roundStars++;saved.stars++;persist();button.classList.add('correct');for(const other of $('answers').children)other.disabled=true;$('feedback').textContent='¡Lo encontraste! Una estrella por seguir aprendiendo.';$('progress').value=step+1;$('hint').disabled=true;$('next').hidden=false;$('next').textContent=step===4?'Ver mi aventura':'Siguiente reto';$('next').focus();}
$('hint').onclick=()=>{$('feedback').textContent=questions[step].hint;};
$('next').onclick=()=>{if(!locked)return;step++;if(step<5){renderQuestion();return;}stopVoice();saved.rounds++;persist();$('play-area').hidden=true;$('result').hidden=false;$('result-text').textContent=`Completaste 5 retos y ganaste ${roundStars} estrellas. ¡Bien hecho!`;$('again').focus();};
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>start(b.dataset.game));
$('again').onclick=()=>start(game);function exitGame(){stopVoice();$('game-dialog').close();}
$('exit').onclick=exitGame;$('done').onclick=exitGame;$('game-dialog').addEventListener('close',stopVoice);
$('read').onclick=()=>{if(!('speechSynthesis' in window)){ $('feedback').textContent='La lectura en voz alta no está disponible en este navegador.';return;}stopVoice();const text=questions[step].text.replaceAll('★',' estrella ').replaceAll('×',' por ').replaceAll('−',' menos ').replaceAll('+',' más ').replaceAll('=',' es igual a ');const speech=new SpeechSynthesisUtterance(text+'. Opciones: '+questions[step].choices.join(', '));speech.lang='es-ES';speech.rate=.85;speech.onerror=()=>{$('feedback').textContent='No se pudo reproducir la voz. Puedes leer la pregunta y seguir jugando.';};window.speechSynthesis.speak(speech);};
let timer=null,remaining=60,deadline=0;
function clearTimer(){clearInterval(timer);timer=null;}
function updateTimer(){$('timer').textContent=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;}
function openBreak(){stopVoice();clearTimer();remaining=60;updateTimer();$('timer-toggle').textContent='Iniciar minuto opcional';$('break-status').textContent='Puedes volver cuando quieras.';$('break-dialog').showModal();}
$('break-home').onclick=openBreak;$('break-game').onclick=openBreak;
$('timer-toggle').onclick=()=>{if(timer){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));clearTimer();updateTimer();$('timer-toggle').textContent='Continuar minuto';return;}if(remaining===0)remaining=60;deadline=Date.now()+remaining*1000;$('timer-toggle').textContent='Pausar minuto';timer=setInterval(()=>{remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));updateTimer();if(remaining===0){clearTimer();$('break-status').textContent='El minuto terminó. Vuelve cuando estés listo.';$('timer-toggle').textContent='Otro minuto';}},250);};
$('resume').onclick=()=>{$('break-dialog').close();};$('break-dialog').addEventListener('close',clearTimer);
let resetPending=false;$('reset').onclick=()=>{if(!resetPending){resetPending=true;$('reset').textContent='Confirmar: borrar estrellas y aventuras';return;}saved.stars=0;saved.rounds=0;persist();resetPending=false;$('reset').textContent='Borrar mi progreso';$('save-status').textContent='Progreso borrado.';};
