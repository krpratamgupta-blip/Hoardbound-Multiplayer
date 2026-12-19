window.addEventListener('DOMContentLoaded',()=>{
  const {$,code,picker,api,escape:esc,stages}=H;
  const panel=$('operator'),dialog=$('question');
  let table,busy=false,hero=0,pending='',previous=-1;
  picker($('localPicks'),h=>hero=h);
  $('drawer').hidden=false;
  const toggle=on=>{document.body.classList.toggle('open',on);panel.hidden=!on};
  toggle(true);
  $('drawer').onclick=()=>toggle(panel.hidden);$('hidePanel').onclick=()=>toggle(false);
  if(document.documentElement.hasAttribute('data-pc-only')){
    $('scan').hidden=true;document.querySelector('.rightSetup').hidden=true
  }else boothQR($('qr'),$('phoneLink').href);
  const row=(p,desc,btn='')=>'<div class="row"><div><b>'+esc(p.name)+' <i>'+code(p)+'</i></b><small>'+desc+'</small></div>'+btn+'</div>';
  const button=(path,label,cls='')=>'<button class="'+cls+'" data-cmd="'+path+'">'+label+'</button>';
  const kick=p=>button(['kick',p.code,p.id,p.status,p.stage,p.ticket].join('/'),'Kick','quiet');
  const put=(id,html)=>{if($(id).dataset.val!==html){$(id).innerHTML=html;$(id).dataset.val=html}};
  function draw(t){
    table=t;
    const p=t.pc,lobby=t.phase==='lobby';
    if(previous==='lobby'&&!lobby)toggle(false);
    previous=t.phase;
    $('teamTitle').textContent='Party · '+t.party.length+' / 4';
    $('teamPhase').textContent='Round '+t.round;
    const labels={ready:'Ready',playing:'Choosing',countdown:'Starting',locked:'Locked',crossing:'Crossing',ghost:'Ghost',lost:'0 coins'};
    put('live',t.party.map(v=>row(v,'<span style="color:'+H.colors[v.seat]+'">P'+(v.seat+1)+'</span> · '+(v.status==='won'?v.coins+' coins':v.online?labels[v.status]:'Offline')+' · '+stages[v.stage],['crossing','won','lost'].includes(v.status)?'':kick(v))).join('')||'<p>Admit up to four players, then start together.</p>');
    $('launch').hidden=!lobby;
    $('launch').disabled=!t.party.length||t.party.some(v=>!v.online);
    $('launch').textContent=t.party.some(v=>!v.online)?'Waiting for reconnect':t.party.length?'Start with '+t.party.length+' player'+(t.party.length===1?'':'s'):'Waiting for players';
    put('waiting',t.waiting.sort((a,b)=>a.ticket-b.ticket).map(v=>row(v,t.slots?'Collect 2 coins':lobby?'Party full':'Next adventure', (t.slots?button('approve/'+v.code+'/'+v.ticket,'Admit','gold'):'')+kick(v))).join('')||'<p>No adventurers waiting.</p>');
    $('collect').hidden=!t.due.length;
    put('due',t.due.map(v=>row(v,'Run '+v.id+' · '+v.coins+' coins',button('given/'+v.id,'Given','gold'))).join(''));
    put('history',t.history.map(v=>row(v,v.time+' · Run '+v.id,v.status==='removed'?'Removed':v.coins+' coins')).join('')||'<p>No completed adventures.</p>');
    $('pc').hidden=!lobby||!t.slots||p.status==='ready';
    $('localButton').disabled=!t.slots;
    $('clear').disabled=!t.history.length
  }
  function ask(cmd,title,detail,word){
    pending=cmd;$('query').textContent=title;$('context').textContent=detail;$('accept').textContent=word;dialog.showModal()
  }
  async function push(cmd){
    if(busy)return;
    busy=true;
    try{draw(await api(cmd));window.dispatchEvent(new Event('boothchange'))}
    catch(e){window.hoardNote(e.message==='409'?'That turn has changed. Check the list.':'Connection lost. Checking the party…')}
    finally{busy=false}
  }
  $('cancel').onclick=()=>dialog.close();
  $('accept').onclick=()=>{dialog.close();push(pending)};
  panel.onclick=e=>{
    const cmd=e.target.closest('[data-cmd]')?.dataset.cmd;if(!cmd||!table)return;
    if(cmd.startsWith('kick/'))ask(cmd,'Remove adventurer?','This closes their turn without awarding treasure.','Remove');
    else if(cmd.startsWith('given/')){
      const prize=table.due.find(v=>v.id===Number(cmd.split('/')[1]));
      if(prize)ask(cmd,'Treasure handed over?','Confirm you gave '+prize.coins+' coins for run '+prize.id+'.','Mark given')
    }
    else push(cmd)
  };
  $('launch').onclick=()=>{if(table)push('start/'+table.round+'/'+table.party.map(v=>v.id).join(','))};
  $('clear').onclick=()=>ask('clear/'+table.finished,'Clear recent results?','Active turns, the queue and outstanding treasure stay intact.','Clear results');
  $('localForm').onsubmit=e=>{
    e.preventDefault();if(!table)return;
    const n=$('localName').value.trim();
    if(!/^[\p{L}\p{N}][\p{L}\p{N}\p{M} ._'-]{0,15}$/u.test(n)){window.hoardNote('Enter a short name starting with a letter or number.');return}
    push('local/'+table.pc.ticket+'/'+hero+'/'+encodeURIComponent(n))
  };
  let serial=0;
  async function refresh(){
    const seq=++serial;
    try{if(!busy){const old=table,t=await api('table');if(!busy&&table===old&&seq===serial)draw(t)}}catch{}
    setTimeout(refresh,610)
  }
  refresh()
});
