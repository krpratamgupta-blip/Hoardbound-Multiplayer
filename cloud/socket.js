// Keep controller commands and screen refreshes on one connection per device.
(() => {
  const mode=document.documentElement.dataset.mode;
  if(mode==='practice')return;
  let sock,sequence=0,backoff=0;
  const pending=new Map();
  function connect(){
    const ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/live/'+mode);
    ws.addEventListener('message',e=>{
      const [id,result]=JSON.parse(e.data),cmd=pending.get(id);
      if(!cmd||cmd.ws!==ws)return;
      clearTimeout(cmd.timer);pending.delete(id);
      if(result)cmd.resolve(result);else cmd.reject(Error('409'))
    });
    ws.addEventListener('close',()=>{
      if(sock===ws){sock=null;backoff=Date.now()+650}
      for(const [id,v] of pending)if(v.ws===ws){clearTimeout(v.timer);pending.delete(id);v.reject(Error('offline'))}
    });
    return ws
  }
  window.boothExchange=cmd=>new Promise((resolve,reject)=>{
    if(Date.now()<backoff)return reject(Error('offline'));
    const ws=sock??=connect(),id=++sequence;
    const timer=setTimeout(()=>{pending.delete(id);ws.close();reject(Error('timeout'))},6500);
    pending.set(id,{resolve,reject,timer,ws});
    const go=()=>{if(pending.has(id)&&ws.readyState===1)ws.send(JSON.stringify([id,cmd]))};
    if(ws.readyState===1)go();else ws.addEventListener('open',go,{once:true})
  });
})();
