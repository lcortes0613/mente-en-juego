// MEJ-008.3. Independent evidence applies only to this shop, never to age or global placement.
// Payment, minimum and maximum change, number of products.
const shopStages = [
  [5,2,4,1], [10,5,8,1], [15,9,12,1], [20,13,17,1],
  [30,18,23,1], [40,24,30,2], [50,31,39,2], [65,40,49,2],
  [80,50,64,2], [100,65,84,3], [150,85,119,3], [200,120,179,3],
  [250,180,209,3], [300,210,249,3], [400,250,319,3], [500,320,399,3],
  [600,400,479,3], [750,480,579,3], [900,580,699,3], [1000,700,949,3]
];
function shopResult(state, independent) {
  let {tier, trail, sales} = state;
  trail = (trail + (independent ? "1" : "0")).slice(-4);
  if (independent && tier < shopStages.length) {
    tier++;
    trail = "";
  } else if (trail.endsWith("00") && tier > 1) {
    tier--;
    trail = "";
  }
  return {v:1, tier, trail, sales:sales+1};
}

function installShop(session, player) {
  if(new URLSearchParams(location.search).get("tema") !== "math") return;
  const owner=player();
  let state=owner.data.shop8 ?? {v:1,tier:1,trail:"",sales:0};
  const panel=document.createElement("section");
  panel.id="tienda";
  panel.setAttribute("aria-labelledby","shopTitle");
  $("intro").after(panel);
  if(state.v!==1 || !Number.isInteger(state.tier) || state.tier<1 || state.tier>shopStages.length || typeof state.trail!=="string" ||
     !/^[01]{0,4}$/.test(state.trail) || !Number.isSafeInteger(state.sales) || state.sales<0 || state.sales>1e8){
    panel.textContent=L("No pude leer la tienda. Conservé tus datos.","Cannot read the shop. Your data was preserved.");
    return;
  }
  const random=n=>Math.floor(Math.random()*n);
  function order(level, last, previousFruit){
    const [paid,min,max,count]=shopStages[level-1];
    const options=Array.from({length:max-min+1},(_,i)=>min+i).filter(v=>v!==last);
    const change=options[random(options.length)];
    let left=paid-change;
    const prices=[];
    for(let n=count;n>1;n--){
      const value=1+random(left-n+1);
      prices.push(value);
      left-=value;
    }
    prices.push(left);
    const pool=[0,1,2,3];
    const items=Array.from({length:count},()=>{
      const choices=pool.length===4?pool.filter(v=>v!==previousFruit):pool;
      const id=choices[random(choices.length)];
      pool.splice(pool.indexOf(id),1);
      return id;
    });
    return {paid,change,prices,coins:[],help:false,errors:0,fruit:items[0],items};

  }
  // Persist one order and its evidence per player. Practice never writes.
    const walletFor=paid=>paid<15?[1,2,3,5]:paid<40?[1,2,5,10]:paid<80?[1,2,5,10,20]:
      paid<=200?[1,2,5,10,20,50]:[1,2,5,10,20,50,100,200,500].filter(v=>v<=paid);

  function validDraft(o){
    const {chosen=[],step=1,answer="",coins=[]}=o;
    if(!Array.isArray(chosen)||chosen.length>4||new Set(chosen).size!==chosen.length||
       !chosen.every(id=>Number.isInteger(id)&&id>=0&&id<4)||
       ![1,2,3].includes(step)||typeof answer!=="string"||!/^\d{0,4}$/.test(answer)||
       !Array.isArray(coins)||coins.length>1000||!coins.every(v=>walletFor(o.paid).includes(v))||
       coins.reduce((a,b)=>a+b,0)>Math.min(1000,o.paid+50))return false;
    if(step===1)return !answer&&!coins.length;
    if(chosen.length!==o.items?.length||!chosen.every(id=>o.items.includes(id)))return false;
    return step===2?!coins.length:Number(answer)===o.paid-o.change;
  }
  function validOrder(o){
    const [paid,min,max,count]=shopStages[state.tier-1];
    return o?.paid===paid && Number.isInteger(o.change) && o.change>=min && o.change<=max &&
      Array.isArray(o.prices) && o.prices.length===count &&
      o.prices.every(v=>Number.isInteger(v)&&v>0&&v<paid) &&
      o.prices.reduce((a,b)=>a+b,0)===paid-o.change && (o.items===undefined?[0,1,2].includes(o.fruit):
        Array.isArray(o.items)&&o.items.length===count&&new Set(o.items).size===count&&
        o.items[0]===o.fruit&&o.items.every(i=>[0,1,2,3].includes(i))) &&
      typeof o.help==="boolean" && Number.isSafeInteger(o.errors) && o.errors>=0 && validDraft(o);
  }
  if(state.pending!==undefined&&!validOrder(state.pending)){
    panel.textContent=L("Compra dañada. Conservé tus datos.","Invalid order. Your data was preserved.");
    return;
  }
  function snapshot(o){
    const {paid,change,prices,fruit,help,errors}=o;
    const items=o.items||prices.map((_,i)=>(fruit+i)%3);
    return {paid,change,prices:[...prices],fruit,help,errors,items:[...items],chosen:[...(o.chosen||[])],step:o.step||1,answer:o.answer||"",coins:[...(o.coins||[])]};
  }
  const startingTier=()=>[1,6,10,13][ageRanges.indexOf(saved.ageRange)]??1;
  const untouched=()=>!state.sales&&!state.trail&&!state.pending?.errors&&!state.pending?.help&&!state.pending?.chosen?.length&&!(state.pending?.step>1);
  if(untouched() && state.tier!==startingTier()){
    state={...state,tier:startingTier(),pending:undefined};
  }
  let main=state.pending?snapshot(state.pending):order(state.tier);
  let round=main, message="", busy=false, won=false, previous=state.tier, completedAt=-Infinity;
  async function remember(){
    if(player()!==owner||!session.current())return false;
    state.pending=snapshot(main);
    owner.data.shop8=state;
    return trackWrite(session.save());
  }
  // Keep the same visitor during hints, language changes and practice.
  const guests=[
    ["Sol",[3,1,0,5,1,0,0,0,0,1]],
    ["Leo",[1,0,1,1,0,3,0,1,0,0]],
    ["Maya",[4,3,0,2,2,1,0,0,0,2]],
    ["Kai",[2,2,0,0,1,2,0,3,0,1]],
    ["Zuri",[5,4,1,4,0,5,0,2,0,0]],
    ["Nico",[0,0,2,3,3,1,0,0,0,1]]
  ];
  let arrival=true;
  function customer(goods){
    const [name,parts]=guests[(state.sales-Number(won))%guests.length];
    const items=round.items.map(i=>goods[i].toLowerCase());
    const list=items.length===1?items[0]:items.slice(0,-1).join(", ")+L(" y "," and ")+items.at(-1);
    const thanks=[
      L("¡Gracias! Ya tengo mi merienda.","Thanks! My snack is ready."),
      L("¡Cambio exacto! Gracias.","Perfect change! Thank you."),
      L("¡Gracias! Hasta la próxima.","Thank you! See you soon.")
    ];
    const mood=won||practice()?0:round.misses||0;
    const emotion=["",L("Confusión","Confused"),L("Impaciencia","Impatient"),L("Molestia","Annoyed")][mood];
    const words=won?thanks[(state.sales-1)%thanks.length]:
      practice()?L("Practica con "+list+".","Practice with "+list+"."):
      message==="wrong"&&round.step===3?L("Podemos contar otra vez.","We can count again."):
      L("¿Me das "+list+"? Pago con "+main.paid+".","May I have "+list+"? I’m paying with "+main.paid+".");
    return `<div data-mood="${mood}" class="guest82 ${arrival?"arrive":""} ${won?"happy":""}">
      <div class="visitor" aria-hidden="true">${typeof characterArt==="undefined"?"":characterArt.portrait(parts.map((v,i)=>i===6&&won?1:v),"buyer82",mood)}</div>
      <div class="speech" role="status"><strong>${name}${mood?`<span class="mood83" role="img" aria-label="${emotion}">${["","?","…","!"][mood]}</span>`:""}</strong> ${words}</div></div>`;
  }
  const sum=()=>round.coins.reduce((a,b)=>a+b,0);
  const btn=(action,label,style="")=>`<button type="button" data-act="${action}" class="${style}">${label}</button>`;
  const practice=()=>round!==main;
  function guide(price){
    const i=ageRanges.indexOf(saved.ageRange);
    if(i<0)return "";
    const task=[
      L("Toca la fruta. Después cuenta las monedas.","Tap the fruit. Then count the coins."),
      L("Arma la canasta y suma los precios antes de dar cambio.","Pack the basket and add prices before giving change."),
      L("Calcula el total y comprueba la resta con una suma.","Find the total and check your subtraction by adding."),
      L("Completa el pedido y comprueba el cambio antes de pagar.","Complete the order and double-check the change before paying.")
    ][i];
    const basePrice=Math.max(10,Math.ceil(price/10)*10), cost=Math.floor(price*.7);
    const [ask,answer]=[
      [L("¿Cuánto cuesta con una moneda más?","What if it costs one more coin?"),price+" + 1 = "+(price+1)],
      [L("¿Cuánto cuestan dos compras iguales?","What would two identical orders cost?"),price+" × 2 = "+2*price],
      [L("Si el precio fuera "+basePrice+", ¿cuánto ahorrarías con 10 % de descuento?","At a price of "+basePrice+", how much would a 10% discount save?"),basePrice+" ÷ 10 = "+basePrice/10],
      [L("Vendiste por "+price+" y pagaste "+cost+" al proveedor. ¿Cuál es tu ganancia?","You sold for "+price+" and paid the supplier "+cost+". What is your profit?"),price+" − "+cost+" = "+(price-cost)]
    ][i];
    return won ? '<details><summary>'+L("Reto opcional · ","Optional challenge · ")+ask+'</summary>'+answer+'</details>' :
      '<div class="guide9">'+task+'</div>';
  }
  function render(focus){
    const {tier,sales}=state, {paid,change,fruit}=round, price=paid-change;
    const total=sum(), diff=change-total;
    const goods=[L("Fresas","Strawberries"),L("Mangos","Mangoes"),L("Naranjas","Oranges"),L("Manzanas","Apples")];
    const gift=[L("Banderines","Bunting"),L("Flores","Flowers"),L("Trofeo","Trophy")];
    const count=Math.min(3,Math.floor(sales/3));
    const mission=count===3?L("¡Puesto completo!","Shop complete!"):gift[count]+" · "+sales+"/"+(3*(count+1));
    const up=tier>previous;
    const tip=message==="try" ? L("Cuenta desde el precio hasta lo que pagaron.","Count up from the price to the amount paid.") :
      message==="hint" ? L(`Empieza en ${price}. Suma ${change} para llegar a ${paid}. El cambio es ${change}.`,`Start at ${price}. Add ${change} to reach ${paid}. The change is ${change}.`) :
      message==="wrong" ? (diff>0?L("Falta un poco. Añade monedas.","A little short. Add coins."):L("Te pasaste. Quita una moneda.","Too much. Remove a coin.")) :
      message==="practice" ? L("Prueba con números pequeños, sin afectar tu nivel.","Try smaller numbers without changing your level.") :
      message==="back" ? L("¡Bien! Volvamos a la compra de antes.","Nice! Back to your order.") :
      message==="limit" ? L("Quita una moneda antes de añadir otra.","Remove a coin before adding another.") :
      message==="fail" ? L("No se guardó. Recarga para continuar.","Not saved. Reload to continue.") :
      L("Devuelve el cambio exacto.","Give the exact change.");
    let note=won ? L("¡Venta lista! +2 monedas","Sale complete! +2 coins")+
      (up?L(" · ¡Subiste de nivel!"," · Level up!"):tier<previous?L(" · Vamos paso a paso."," · Let's take smaller steps."):"")+
      (sales<=9&&sales%3===0?" · "+gift[count-1]+" ✓":"") : tip;
    const wallet=walletFor(paid);
    const basket=round.prices.map((v,i)=>goods[round.items[i]]+"\u00a0"+v).join(" + ");
    const multi=round.prices.length>1;
    const icons=["🍓","🥭","🍊","🍎"];
    const step=round.step||1;
    const chosen=round.chosen||[];
    const line=round.items.map(i=>goods[i]).join(" + ");
    const options=goods.map((g,i)=>{
      const pos=round.items.indexOf(i);
      const amount=pos<0?1+(paid+i*7)%Math.max(2,Math.floor(paid/2)):round.prices[pos];
      return `<button type="button" data-act="fruit${i}" aria-pressed="${chosen.includes(i)}"><span aria-hidden="true">${icons[i]}</span>${g} <b>${amount}</b></button>`;
    }).join("");
    const support=btn("hint",L("Pista","Hint"))+(practice()?btn("return",L("Volver","Return")):btn("practice",L("Practicar","Practice")));
    if(step===1&&message!=="fail"){
      note=message==="hint"?line:message==="wrong"?
        (chosen.some(i=>!round.items.includes(i))?
          L("Revisa el pedido. Toca la fruta que sobra para quitarla.","Check the order. Tap the extra fruit to remove it."):
          L("Revisa el pedido. Falta fruta en la canasta.","Check the order. Add the missing fruit.")):
        L("1/3 · Elige las frutas del pedido.","1/3 · Pick the requested fruit.");
    }
    if(step===2&&message!=="fail"){
      note=message==="hint"?round.prices.join(" + ")+" = "+price:
        message==="wrong"?L("Revisa los precios y vuelve a intentar.","Check the prices and try again."):
        L("2/3 · ¿Cuánto cuesta la compra?","2/3 · How much does it cost?");
    }
    if(step===3&&!won&&!message)note=L("3/3 · Devuelve el cambio exacto.","3/3 · Give the exact change.");
    if(message==="wrong"&&round.misses>=3&&!practice())note+=L(" Prueba con una pista."," Try a hint.");
    const previousGuest=panel.querySelector(".guest82");
    panel.innerHTML=`
      <div class="stall">
        <h2 id="shopTitle">${L("La tiendita de Kiko","Kiko’s fruit shop")}</h2>
        <strong>${L("Bolsillo","Pocket")} · ${sales*2} 🪙</strong>
      </div>
      <div class="scene" aria-hidden="true">${count>=1?'<i>🚩 🎏 🚩</i>':''}${count>=2?'<b>🌻🌷</b>':''}${count>=3?'<em>🏆</em>':''}</div>
      ${customer(goods)}
      ${guide(price)}
      <div class="goal"><span>${practice()?L("Práctica","Practice"):L("Cambio · Nivel ","Change · Level ")+tier+"/"+shopStages.length}</span><span>${mission}</span></div>
      ${step===1?`
        <p role="status" tabindex="-1">${note}</p>
        <div class="shelf83">${options}</div>
        <div class="bag83" aria-live="polite">${L("Canasta","Basket")} · ${chosen.length?chosen.map(i=>goods[i]).join(" + "):L("Vacía","Empty")}</div>
        ${btn("pack",L("Revisar canasta","Check basket"),"sell")}
        <div class="actions">${support}</div>
      `:step===2?`
        <div class="basket">${basket}</div>
        <p role="status" tabindex="-1">${note}</p>
        <div class="actions"><label>${L("Total","Total")} <input inputmode="numeric" maxlength="4" id="cost83" autocomplete="off" value="${round.answer||""}"></label>
        ${btn("cost",L("Cobrar","Charge"),"sell")}</div>
        <div class="actions">${support}</div>
      `:`
      ${multi?'<div class="basket">'+basket+'</div>':""}
      <div class="receipt">
        <div>${multi?L("Compra","Items"):goods[fruit]}<strong>${price}</strong></div>
        <div>${L("Pago","Paid")}<strong>${paid}</strong></div>
        <div>${L("Tu cambio","Your change")}<strong id="total" aria-live="polite">${total}</strong></div>
      </div>
      <p role="status" tabindex="-1">${note}</p>
      ${won? `<div class="proof">${paid} − ${multi?"("+round.prices.join(" + ")+")":price} = ${change}</div>${btn("next",L("Otra venta →","Next sale →"),"sell")}`: `
        <div class="money">${wallet.map(v=>btn(v,v,"piece")).join("")}</div>
        <div class="actions">${btn("undo",L("Deshacer","Undo"))}${btn("sell",L("Entregar","Give change"),"sell")}</div>
        <div class="actions">${btn("hint",L("Pista","Hint"))}${practice()?btn("return",L("Volver","Return")):btn("practice",L("Practicar","Practice"))}
        ${message==="wrong"?btn("retry",L("Reintentar","Retry")):""}</div>`}
      `}${won&&sales>=3?'<a href="../habitacion/?desde=tienda" class="prizes">'+L('Ver premios en mi habitación','See rewards in my room')+' →</a>':''}
      <details><summary>${L("¿Cómo avanzo?","How do I progress?")}</summary>
      ${L("Cada venta da 2 monedas. Cada venta al primer intento sin pista te sube un nivel hasta el 20. Dos con ayuda o errores seguidas simplifican el próximo reto. Cada tres ventas ganas una decoración, hasta conseguir las tres. Practicar conserva tu compra y no cambia tu nivel ni tus monedas.",
      "Each sale earns 2 coins. Each first-try sale without a hint moves you up one level until level 20. Two assisted or retried sales in a row simplify the next challenge. Every three sales add a decoration until you have all three. Practice keeps your order and leaves your level and coins unchanged.")}
      </details>`;
    // Preserve the live sprite while the coin controls update.
    if(!arrival && previousGuest && previousGuest.dataset.mood===panel.querySelector(".guest82").dataset.mood && previousGuest.classList.contains("happy")===won){
      const fresh=panel.querySelector(".guest82");
      const speech=previousGuest.querySelector(".speech");
      if(speech.textContent!==fresh.querySelector(".speech").textContent)
        speech.replaceChildren(...fresh.querySelector(".speech").childNodes);
      previousGuest.classList.remove("arrive","wave");
      fresh.replaceWith(previousGuest);
    }else if(won)panel.querySelector(".guest82").classList.add("wave");
    arrival=false;
    for(const button of panel.querySelectorAll(".piece"))button.setAttribute("aria-label",L("Añadir ","Add ")+button.textContent);
    if(busy||message==="fail")panel.querySelectorAll("button").forEach(b=>b.disabled=true);
    const field=panel.querySelector("#cost83");
    if(field){
      field.oninput=()=>{round.answer=field.value=field.value.replace(/[^0-9]/g,"").slice(0,4);
        if(!practice())remember().then(ok=>{if(!ok){message="fail";render()}});
      };
      field.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();panel.querySelector('[data-act="cost"]').click()}};
    }
    if(focus==="field"&&field){field.focus();field.select()}
    else if(focus)(panel.querySelector('[data-act="'+focus+'"]')||panel.querySelector("p")).focus({preventScroll:true});
  }
  panel.onclick=async e=>{
    const action=e.target.closest("[data-act]")?.dataset.act;
    if(!action||busy||message==="fail"||owner!==player()||!session.current())return;
    if(action==="next"&&e.detail>0&&performance.now()-completedAt<550)return;
    let focus=action;
    message="";
    if(action==="next"){
      main=round=snapshot(state.pending);
      arrival=true; won=false;focus="fruit0";
    }else if(won)return;
    else if(/^fruit[0-3]$/.test(action)){
      const id=Number(action.slice(-1));
      const selected=round.chosen||[];
      round.chosen=selected.includes(id)?selected.filter(v=>v!==id):[...selected,id];
    }else if(action==="pack"){
      const selected=round.chosen||[];
      if(selected.length===round.items.length&&round.items.every(v=>selected.includes(v))){
        round.misses=0;round.step=2;focus="field";
      }else{round.errors++;message="wrong";focus="status"}
    }else if(action==="cost"){
      if(!round.answer){focus="field"}
      else if(Number(round.answer)===round.paid-round.change){round.misses=0;round.step=3;focus="1"}
      else{round.errors++;message="wrong";focus="field"}
    }
    else if(action==="undo")round.coins.pop();
    else if(action==="retry"){round.coins=[];message="try";focus="1"}
    else if(action==="hint"){round.help=true;message="hint"}
    else if(action==="practice"){main.misses=0;round=order(1,main.change);message="practice";focus="fruit0"}
    else if(action==="return"){round=main;focus="status"}
    else if(action==="sell"){
      if(sum()!==round.change){round.errors++;message="wrong";focus="status"}
      else if(practice()){round=main;message="back";focus="status"}
      else{
        busy=true; previous=state.tier;
        const result=shopResult(state,!round.errors&&!round.help);
        const next=order(result.tier,main.change,main.fruit);
        result.pending=snapshot(next);
        const old=owner.data.shop8;
        owner.data.shop8=result;
        render();
        const ok=await trackWrite(session.save());
        busy=false;
        if(!ok){owner.data.shop8=old;message="fail"}
        else{state=result;won=true;completedAt=performance.now();focus="next"}
      }
    }else if(sum()+Number(action)<=Math.min(1000,round.paid+50))round.coins.push(Number(action));
    else message="limit";
    // Expression follows consecutive misses on this step only. Scoring stays independent.
    if(message==="wrong")round.misses=Math.min(3,(round.misses||0)+1);
    if(action==="hint"||action==="practice"||action==="return"||message==="back")round.misses=0;
    if(!practice()&&!won&&message!=="fail"&&action!=="return"){
      busy=true;
      if(!await remember())message="fail";
      busy=false;
    }
    render(focus);
  };
  $("age-range").addEventListener("change",async()=>{
    if(!busy&&!won&&message!=="fail"&&round===main&&untouched()&&!main.help&&!main.errors&&
       !main.chosen?.length&&!(main.step>1)&&state.tier!==startingTier()&&session.current()&&owner===player()){
      previous=state.tier=startingTier();
      main=round=order(state.tier);
      message="";
      if(!await remember())message="fail";
    }
    render();
  });
  $("language").addEventListener("change",()=>render());
  render();
  if(!state.pending)remember().then(ok=>{if(!ok){message="fail";render()}});
}
