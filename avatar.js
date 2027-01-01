// Local, preset-only avatar layers. No user strings enter the SVG.
const avatarStudio72=(()=>{
const {colors,portrait}=characterArt;
const models=[[2,0,1,0,0,1,1,1,0,0],[4,1,0,2,1,0,0,2,1,2],[1,2,2,1,0,3,2,3,2,1],[3,3,0,5,2,2,0,1,1,0]];
const guides=['Lumo','Nova','Kiko'];
const sizes=[6,5,6,6,4,5,3,4,3,3];
const valid=a=>Array.isArray(a?.parts)&&((a.v===1&&a.parts.length===9)||(a.v===2&&a.parts.length===10))&&sizes.slice(0,a.parts.length).every((n,i)=>Number.isInteger(a.parts[i])&&a.parts[i]>=0&&a.parts[i]<n);
let owner,parts,tab,root,dirty,challenge,answer,invalid;
return function studio(person,session,persist){
 if(!root){
  root=document.createElement('section');root.id='studio72';
  document.getElementById('intro').after(root);
 }
 if(owner!==person){
  owner=person;
  const old=person.data.explorer;
  invalid=old!==undefined&&!valid(old);
  parts=[...(valid(old)?old.parts:models[0])];if(parts.length===9)parts.push(0);tab=0;dirty=false;challenge=false;answer=null;
 }
 const tr=(a,b)=>language==='en'?b:a;
 const tabs=tr(['Estilo','Rasgos','Ropa','Guía'],['Style','Looks','Outfit','Guide']);
 const names=tr(['Tono de piel','Peinado','Color de pelo','Color de la prenda','Pantalón','Zapatos','Expresión','Accesorio','Guía','Prenda'],['Skin tone','Hair','Hair color','Top color','Pants','Shoes','Expression','Accessory','Guide','Top']);
 const styles=tr(['Rizos','Moños','Lacio','Trenzas','Afro'],['Curls','Buns','Straight','Braids','Afro']);
 const options={1:styles,6:tr(['Sonrisa','Risa','Guiño'],['Smile','Laugh','Wink']),7:tr(['Ninguno','Gafas','Audífonos','Gorro'],['None','Glasses','Headphones','Beanie']),8:guides,9:tr(['Camiseta','Sudadera','Chaqueta'],['T-shirt','Hoodie','Jacket'])};
 const colorNames=tr([[],[],['Negro','Castaño','Cobrizo','Rubio','Violeta','Azul'],['Violeta','Azul','Verde','Roja','Naranja','Rosa'],['Marino','Azul','Morado','Marrón'],['Crema','Naranja','Verde','Rojo','Violeta']],[[],[],['Black','Brown','Copper','Blonde','Purple','Blue'],['Purple','Blue','Green','Red','Orange','Pink'],['Navy','Blue','Purple','Brown'],['Cream','Orange','Green','Red','Purple']]);
 const lessons=tr([
 ['Vamos por partes. ¿Qué sigue en 2, 4, 6…?','Suma dos al último número.',['7','8','10'],1,'¡Exacto! Cada salto suma dos.'],
 ['¡A programar! ¿Cómo haces que un robot avance dos pasos?','Busca la instrucción que se repite dos veces.',['Girar','Avanzar una vez','Repetir 2 veces: avanzar'],2,'¡Lo lograste! Eso es un bucle.'],
 ['¡Coquí, coquí! ¿Dónde guardamos los bloques para despejar el piso?','Busca dónde van los juguetes.',['En la caja','En el pasillo','En la cama'],0,'¡Eso es! Ahora hay espacio para caminar.']
 ],[
 ['One step at a time. What comes after 2, 4, 6…?','Add two to the last number.',['7','8','10'],1,'Exactly! Each jump adds two.'],
 ['Let’s code! How can a robot move two steps?','Look for a command that repeats twice.',['Turn','Move once','Repeat twice: move'],2,'You got it! That’s a loop.'],
 ['Coquí, coquí! Where should we put blocks to clear the floor?','Find the place for toys.',['In the toy box','In the hallway','On the bed'],0,'Yes! Now there’s room to walk.']
 ]);
 const guide=i=>'<img alt="" src="../art/'+guides[i].toLowerCase()+'.webp">';
 function group(k){
  return '<fieldset><legend>'+names[k]+'</legend><div class="row72">'+Array.from({length:sizes[k]},(_,i)=>{
    const text=options[k]?.[i]||colorNames[k]?.[i]||names[k]+' '+(i+1);
    return `<button data-k="${k}" data-i="${i}" aria-pressed="${parts[k]===i}" aria-label="${text}" title="${text}">${colors[k]?`<i style="background:${colors[k][i]}"></i>`:(k===8?guide(i):k===9?'<img alt="" src="../art/portal/'+['shirt','hoodie','jacket'][i]+'.webp">':'')+text}</button>`
  }).join('')+'</div></fieldset>';
 }
 function draw(focus){
  const j=parts[8],l=lessons[j];
  const panel=tab===0?`<div class="models72">${models.map((m,i)=>`<button data-model="${i}" aria-pressed="${parts.every((v,k)=>v===m[k])}" aria-label="${tr('Modelo','Style')} ${i+1}">${portrait(m,'m'+i)}</button>`).join('')}</div><button id="custom72">${tr('Personalizar desde cero','Customize from scratch')} →</button>`:
  tab===1?[0,1,2,6].map(group).join(''):tab===2?[9,3,4,5,7].map(group).join(''):group(8)+`<div class="lesson72"><b>${guides[j]}</b> · ${tr(['Matemáticas y lógica','Creatividad y código','Ciencias y vida diaria'],['Math and logic','Creativity and code','Science and daily life'])[j]}
  ${challenge?`<p>${l[0]}</p><div class="row72">${l[2].map((v,i)=>`<button data-answer="${i}">${v}</button>`).join('')}</div><p role="status">${answer===null?'':answer===l[3]?l[4]:l[1]}</p>`:`<button id="try72">${tr('Probar un reto','Try a challenge')}</button>`}</div>`;
  root.innerHTML=`<div class="scene72"><h2>${tr('Crea tu avatar','Create your avatar')}</h2><span id="owner72"></span><div class="cast72">${portrait(parts,'main')}${guide(j)}</div></div>
  <div class="editor72"><div class="steps72">${tabs.map((v,i)=>`<button data-step="${i}" aria-pressed="${tab===i}">${v}</button>`).join('')}</div>${panel}
  <button id="save72" ${invalid?'disabled':''}>${tr('Guardar personaje','Save character')}</button><span id="msg72" role="status">${invalid?tr('Hay un dato dañado. Se conservó el original.','Damaged data. Original kept.'):dirty?tr('Cambios sin guardar','Unsaved changes'):valid(person.data.explorer)?tr('✓ Guardado en este perfil','✓ Saved to this profile'):tr('Elige un modelo o crea el tuyo.','Choose a style or make your own.')}</span></div>`;
  root.querySelector('#owner72').textContent=person.name+' + '+guides[j];
  if(focus)root.querySelector(focus)?.focus({preventScroll:true});
 }
 root.onclick=async e=>{
  const b=e.target.closest('button');if(!b||!root.contains(b)||owner!==person)return;
  const d=b.dataset;
  if(b.id==='save72'){
    const failure=()=>{root.querySelector('#msg72').textContent=tr('No se guardó. Recarga la página.','Not saved. Reload the page.')};
    if(invalid||!session.current())return failure();
    const value={v:2,parts:[...parts]};
    if(!valid(value))return failure();
    const previous=person.data.explorer;
    person.data.explorer=value;
    b.disabled=true;
    const ok=await persist();
    if(!ok&&person.data.explorer===value)person.data.explorer=previous;
    if(owner!==person||!b.isConnected)return;
    b.disabled=false;
    if(!ok)return failure();
    dirty=false;draw('#save72');return;
  }
  if(d.step!==undefined){tab=+d.step;return draw('[data-step="'+tab+'"]')}
  if(b.id==='try72'){challenge=true;answer=null;return draw('[data-answer="0"]')}
  if(d.answer!==undefined){answer=+d.answer;return draw('[data-answer="'+answer+'"]')}
  dirty=true;
  if(d.model!==undefined){parts=[...models[+d.model]];challenge=false;return draw('[data-model="'+d.model+'"]')}
  if(b.id==='custom72'){parts=[1,2,1,1,0,0,0,0,0,0];challenge=false;tab=1;return draw('[data-step="1"]')}
  if(d.k!==undefined){parts[+d.k]=+d.i;if(+d.k===8){challenge=false;answer=null}draw('[data-k="'+d.k+'"][data-i="'+d.i+'"]')}
 };
 draw();
};
})();
