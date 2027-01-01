// Each lesson gets a disposable sandbox. The outer page never runs learner input.
// Send code as data via a private channel, never interpolated into srcdoc.
function lessonWorker(source, python=false) {
  const base='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
  const scripts=python?['pyodide.js','pyodide.asm.js'].map(x=>base+x).join(' '):'';
  const downloads=python?['pyodide.asm.wasm','pyodide-lock.json','python_stdlib.zip'].map(x=>base+x).join(' '):"'none'";
  const csp="default-src 'none'; base-uri 'none'; form-action 'none'; worker-src blob:; "+
    "script-src 'unsafe-inline' 'unsafe-eval' "+scripts+"; connect-src "+downloads;
  function bridge(){
    addEventListener('message',function start(event){
      if(event.source!==parent||!event.ports[0])return;
      removeEventListener('message',start);
      const port=event.ports[0];
      const fail=error=>port.postMessage({error:error.message||'Lesson unavailable'});
      try {
        const url=URL.createObjectURL(new Blob([event.data],{type:'text/javascript'}));
        const worker=new Worker(url);
        URL.revokeObjectURL(url);
        worker.onmessage=e=>port.postMessage({data:e.data});
        worker.onerror=fail;
        port.onmessage=e=>{
          if(e.data.stop){worker.terminate();port.close()}
          else worker.postMessage(e.data.payload);
        };
      }catch(error){fail(error)}
    });
  }
  const shell=document.createElement('iframe');
  shell.hidden=true;
  shell.setAttribute('sandbox','allow-scripts');
  shell.setAttribute('aria-hidden','true');
  shell.referrerPolicy='no-referrer';
  const channel=new MessageChannel();
  const port=channel.port1;
  let stopped=false;
  const api={
    postMessage(payload){if(!stopped)port.postMessage({payload})},
    terminate(){
      if(stopped)return;
      stopped=true;
      port.postMessage({stop:true});
      port.close();
      channel.port2.close();
      shell.remove();
    }
  };
  port.onmessage=({data})=>{
    if(stopped)return;
    if(data.error)api.onerror?.({message:data.error});
    else api.onmessage?.({data:data.data});
  };
  shell.onload=()=>{
    if(!stopped)shell.contentWindow.postMessage(source,'*',[channel.port2]);
  };
  shell.srcdoc='<!doctype html><meta http-equiv="Content-Security-Policy" content="'+csp+'"><script>('+bridge.toString()+')()<\/script>';
  document.body.append(shell);
  return api;
}
