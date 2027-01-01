// Optional checkpoint inside the active profile. No global reward key.
function validStellar(s) {
  if (!s || s.v !== 1 || !Array.isArray(s.routes) || s.routes.length > 2 ||
      !s.routes.every(r => r === 0 || r === 1) || new Set(s.routes).size !== s.routes.length ||
      ![0,1,2].includes(s.hero) || (s.hero === 2 && !s.routes.length) ||
      typeof s.trip !== 'boolean' || ![0,1,2,3].includes(s.item) ||
      ![true,s.routes.includes(0),s.routes.includes(1),s.trip][s.item] ||
      !Number.isInteger(s.journey) || s.journey < 0 || s.journey >= 12 ||
      ![0,1,2].includes(s.stage) || !Array.isArray(s.coins) || s.coins.length > 15 ||
      !s.coins.every(n => [1,2,5,10].includes(n))) return false;
  if (s.sky !== undefined && (!Array.isArray(s.sky) || s.sky.length>3 ||
      !s.sky.every(n=>[0,1,2].includes(n)) || new Set(s.sky).size!==s.sky.length)) return false;
  if (!s.stage) return !s.coins.length;
  const price = [7,11,14,8,9,13][s.journey % 6];
  return (s.journey%3 !== 2 || s.coins.length===3) && s.coins.reduce((a,b)=>a+b,0)===price;
}
function installStellar(session, player) {
  const area = document.createElement('section');
  area.id='stellar-entry';
  area.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><g ><circle cx="50" cy="49" r="37" fill="#ffbe64"/><path d="M14 50C-16 71 34 77 71 65Q111 53 86 46" stroke="#69efcc" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M25 32Q29 24 42 21" stroke="#ffefbe" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#322158"><ellipse cx="37" cy="44" rx="3.8" ry="5.8"/><ellipse cx="65" cy="44" rx="3.8" ry="5.8"/><path d="M44 51Q52 54 59 51Q52 67 44 51"/></g><g fill="#fa786a"><ellipse cx="28" cy="51" rx="6" ry="3"/><ellipse cx="74" cy="51" rx="6" ry="3"/></g></g></svg><div><small>✦</small><h2></h2><p></p></div><button type="button"></button>';
  document.getElementById('intro').after(area);
  const start=area.querySelector('button');
  const modal=document.createElement('dialog');
  modal.id='stellar-modal';
  modal.innerHTML='<div class="flightBar"><strong></strong><span role="status"></span><button type="button"></button></div><iframe></iframe>';
  document.body.append(modal);
  let frame=modal.querySelector('iframe'), frameOwner=null;
  const status=modal.querySelector('span');
  const close=modal.querySelector('button');
  const loading=document.createElement('section');
  loading.className='crew-loading';
  loading.hidden=true;
  const note=document.createElement('p'),retry=document.createElement('button');
  note.setAttribute('role','status');
  retry.type='button';
  loading.append(note,retry);
  modal.insertBefore(loading,frame);
  let loadTimer,loadState='';
  function loadCopy(){
    retry.textContent=L('Reintentar','Retry');
    retry.hidden=loadState==='loading';
    note.textContent=loadState==='error'
      ? L('No se pudo abrir el mapa. Puedes reintentar o salir.','The map could not open. Retry or exit.')
      : loadState==='slow'
      ? L('El mapa tarda en cargar. Puedes esperar o reintentar.','The map is taking a while. You can wait or retry.')
      : L('Preparando el mapa…','Preparing the map…');
  }
  function loadMap(){
    const target=frame;
    clearTimeout(loadTimer);
    loadState='loading';
    loadCopy();
    target.hidden=true;
    loading.hidden=false;
    loadTimer=setTimeout(()=>{
      if(target!==frame||loadState!=='loading')return;
      loadState='slow';loadCopy();
    },6000);
    target.onload=()=>{
      if(target!==frame)return;
      let ready=false;
      try{
        if(target.contentWindow.location.href==='about:blank')return;
        ready=target.contentDocument.documentElement.classList.contains('ready61');
      }catch{}
      clearTimeout(loadTimer);
      if(!ready){loadState='error';loadCopy();return}
      loadState='';
      loading.hidden=true;
      target.hidden=false;
      syncPreferences();
    };
    target.src='../equipo.html';
  }
  retry.onclick=()=>{
    if(!loadState||loadState==='loading'||!session.current()||frameOwner!==player())return;
    const fresh=document.createElement('iframe');
    fresh.stellar=frame.stellar;
    fresh.title=frame.title;
    frame.replaceWith(fresh);
    frame=fresh;
    close.focus();
    loadMap();
  };
  const state=()=>player().data.stellar;
  function copy(){
    const title=L('Equipo Estelar','Star Crew');
    area.querySelector('small').textContent=L('✦ MAPA DE AVENTURAS','✦ ADVENTURE MAP');
    area.querySelector('h2').textContent=title;
    area.querySelector('p').textContent=L('Une estrellas en el Observatorio, cruza el puente lunar o rescata a Kiko.','Connect stars at the Observatory, cross the moon bridge or rescue Kiko.');
    start.textContent=(validStellar(state())?L('Continuar','Continue'):L('Explorar','Explore'))+' →';
    modal.setAttribute('aria-label',title);
    close.textContent=L('Salir','Exit');
    frame.title=title;
    loadCopy();
    modal.querySelector('strong').textContent=player().avatar+' '+player().name;
  }
  function syncPreferences(){
    if(!frame.stellar || frameOwner!==player())return;
    frame.stellar.language=language;
    frame.stellar.calm=!!saved.calm;
    frame.stellar.focus=player().data.focus;
    frame.stellar.sync?.();
  }
  window.addEventListener('calm10',syncPreferences);
  copy();
  document.getElementById('language').addEventListener('change',()=>{
    copy();
    syncPreferences();
    if(failed)warn();
    else if(status.textContent)status.textContent=state()?L('Guardado ✓','Saved ✓'):L('Solo esta sesión','Session only');
  });
  document.getElementById('focus').addEventListener('click',syncPreferences);
  let counter=0,failed=false;
  function warn(){
    failed=true;
    status.textContent=L('Sin guardar. Recarga la página.','Unsaved. Reload this page.');
    status.setAttribute('role','alert');
  }
  start.onclick=()=>{
    if(!session.current())return;
    const owner=player(),initial=state();
    if(frameOwner && frameOwner!==owner){
      frame.stellar?.pause?.();
      const replacement=document.createElement('iframe');
      frame.replaceWith(replacement);
      frame=replacement;
      failed=false;
      counter++;
      status.textContent='';
      status.setAttribute('role','status');
    }
    frameOwner=owner;
    copy();
    const invalid=initial!==undefined&&!validStellar(initial);
    if(invalid)warn();
    modal.showModal();
    if(frame.stellar){syncPreferences();return;}
    frame.stellar={
      exit:()=>{if(modal.open && frameOwner===owner)close.click()},
      initial:invalid?null:initial,language,calm:!!saved.calm,focus:owner.data.focus,visible:()=>modal.open && owner===frameOwner,
      async save(value){
        if(frameOwner!==owner)return false;
        if(failed || !session.current() || player()!==owner || (value!==null&&!validStellar(value))){
          warn();return false;
        }
        const seq=++counter;
        if(value===null)delete owner.data.stellar;
        else owner.data.stellar=structuredClone(value);
        status.textContent=L('Guardando…','Saving…');
        const ok=await trackWrite(session.save());
        if(frameOwner!==owner)return false;
        if(!ok)warn();
        else if(seq===counter&&!failed){
          status.textContent=value?L('Guardado ✓','Saved ✓'):L('Solo esta sesión','Session only');
          copy();
        }
        return ok;
      }
    };
    loadMap();
  };
  close.onclick=()=>{frame.stellar?.pause?.();modal.close()};
  modal.addEventListener('cancel',()=>frame.stellar?.pause?.());
  modal.onclose=()=>{
    if(modal.open)return;
    frame.stellar?.pause?.();
    start.focus();
  };
  window.addEventListener('storage',event=>{
    if(modal.open&&(event.key===session.key||event.key===null)&&!session.current())warn();
  });
}
