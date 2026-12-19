(() => {
  'use strict';
  const {$,api,names,paths,stages,near,hint,portrait,picker,pilot,clamp}=H;
  const root=document.documentElement,mode=root.dataset.mode;
  const solo=mode==='practice',host=mode==='host',right=mode==='right',map=$('map');
  const now=()=>performance.now();
  let offset=0,delta=0,lastSync=0,p=null,line=[],until=0,split=null,second=false,link=false;
  let lastDraw=0,lastPoll=0,reading=false,fade=0,lastPoint=null,lastWalk=0,lastStep=0;
  let choice=0,roll=[],turn=0,autoAt=0;
  const time=()=>now()+delta;
  const show=(id,ok)=>{const el=$(id);if(el.hidden===!!ok)el.hidden=!ok};
  const text=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s};
  const note=window.hoardNote=s=>{text('alert',s);show('alert',true);fade=now()+2500};
  HoardArt.sky($('sky'));
  const driver=pilot(send,q=>{p=q;lastPoll=0},e=>{lastPoll=0;if(e.message!=='409')note('Restoring connection…')});
  const local=q=>solo||(host&&q?.code===0);
  const name=()=>$('nickname').value.trim()||names[choice];
  function fresh(){
    roll=[3,2,3].map(n=>Math.floor(Math.random()*n));
    p={id:++turn,code:0,status:'playing',stage:0,x:64,y:135,face:'right',pick:-1,hero:choice,name:name(),coins:0};
    until=0;driver.sync(p,true)
  }
  async function send(cmd,here){
    if(!solo)return api('pc/'+cmd);
    if(!cmd.includes('/cross'))return here;
    const i=near(here),s=here.stage;
    const fail=s===0?roll[s]===i:roll[s]!==i;
    return {...here,status:'crossing',x:H.gates[s],y:H.rows[s][i],face:'right',pick:i,
      fail,start:time(),span:([2850,3220,fail?2200:4800])[s]}
  }
  function advance(t){
    if(p.status==='crossing'&&t>=p.start+p.span){
      if(p.fail||p.stage===2){
        p={...p,status:p.fail?'lost':'won',end:t,coins:p.fail?0:H.prize};until=t+6800
      }else{
        p={...p,status:'playing',pick:-1,stage:p.stage+1,x:p.stage===0?333:605};
        driver.sync(p,true)
      }
    }else if(until&&t>=until)fresh();
    if(p.stage===0&&p.status==='playing'){
      p.name=name();p.hero=choice;if(driver.pos){driver.pos.name=p.name;driver.pos.hero=choice}
    }
  }
  function layout(){
    const dual=right||(host&&(split??second));
    root.classList.toggle('dual',dual);
    offset=right?480:0;
    if(map.width!==(dual?480:960))map.width=dual?480:960;
    text('mode',solo?'Solo practice':right?'East · II':dual?'West · I':host?'Live booth':'Live world');
    if(host){
      text('displayInfo',second?'East screen connected':'On laptop 2, open this address on the same Wi-Fi');
      text('splitToggle',dual?'Show full map here':'Show west half here')
    }
  }
  if(host){
    $('splitToggle').onclick=()=>{split=!(split??second);layout()};
    window.addEventListener('boothchange',()=>lastPoll=0)
  }
  layout();
  if(solo){
    picker($('picks'),h=>{choice=h;if(p&&(p.stage!==0||p.status!=='playing'))note(names[h]+' will join next turn.')});
    text('rules','Practice is free. You can earn 5 practice coins by reaching the pot. A fresh adventure begins after the world restores.');
    fresh()
  }else show('solo',false);
  async function read(){
    reading=true;
    const start=now(),old=p;
    try{
      const data=await api(right?'view':'screen');
      const ms=now(),rtt=ms-start;
      const d=data.now-(ms+start)/2;
      if(!lastSync||Math.abs(delta-d)>1000)delta=d;
      else if(rtt<250)delta+=clamp(.15*(d-delta),-4,4);
      link=true;lastSync=ms;
      if(p===old){
        world=data;until=data.until;
        p=host?data.party.find(v=>v.code===0):null;
        driver.sync(p?.status==='ghost'&&data.phase==='play'?{...p,status:'playing'}:p)
      }
      if(second!==data.right){
        second=data.right;layout();
        if(host&&second&&split===null){$('hidePanel').click();note('Two screens linked · West and East')}
      }
    }catch{link=false}finally{reading=false}
  }
  $('sound').onclick=()=>{
    const on=music.toggle();$('sound').setAttribute('aria-pressed',on);
    $('sound').setAttribute('aria-label',on?'Mute sound':'Turn sound on');note(on?'Music and sound on':'Sound off')
  };
  $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{note('Press F11 for fullscreen.')}};
  $('guide').onclick=()=>$('manual').showModal();$('close').onclick=()=>$('manual').close();
  const held=new Set(),vectors={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};
  function steer(){
    let x=0,y=0;for(const k of held){x+=vectors[k][0];y+=vectors[k][1]}driver.steer(x,y)
  }
  function action(){
    if(!driver.pos||p?.status==='ghost')return;
    if(!driver.action())note('Move closer to a gold marker.');
    else music.cue('tap')
  }
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea')||document.querySelector('dialog[open]'))return;
    if(!driver.pos||driver.committed)return;
    if(vectors[e.code]){e.preventDefault();held.add(e.code);steer()}
    if(e.code==='Space'||e.code==='KeyE'){e.preventDefault();if(!e.repeat)action()}
  });
  window.addEventListener('keyup',e=>{if(held.delete(e.code))steer()});
  window.addEventListener('blur',()=>{held.clear();driver.halt()});
  document.addEventListener('visibilitychange',()=>lastPoll=0);
  map.addEventListener('pointerdown',e=>{
    if(!driver.pos)return;
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
    const b=map.getBoundingClientRect(),x=(e.clientX-b.x)*map.width/b.width+offset,y=(e.clientY-b.y)*270/b.height,s=driver.pos.stage;
    const lane=H.rows[s].findIndex(yy=>Math.abs(y-yy)<36);
    if(lane>=0&&x>=H.gates[s]-10){
      if(near(driver.pos)===lane)action();
      else driver.point(H.gates[s],H.rows[s][lane],false)
    }else driver.point(x,y,false)
  });
  $('objective').onclick=action;
  const chapters=[...document.querySelectorAll('.trail span')];
  const details=['Choose lake, forest or marsh','Choose the wood or stone bridge','Pass one sleeping guardian'];
  const endings=[['The ice broke','Caught by the roots','Swallowed by a mushroom'],['The ropes snapped','The arch crumbled'],['Mossback awoke','Emberjaw awoke','Bronzehorn awoke']];
  let oldHero=-1,oldFace=0;
  function hud(q,n){
    const playing=q?.status==='playing',crossing=q?.status==='crossing',final=q&&!playing&&!crossing;
    const refresh=final&&until-n<=3900;
    const act=playing&&near(q)>=0,idx=q?.stage??-1;
    chapters.forEach((el,i)=>{el.classList.toggle('current',i===idx);el.classList.toggle('done',idx>i||q?.status==='won')});
    const h=q?.hero??0;
    if(oldHero!==h||n-oldFace>125){portrait($('face'),h,n/1000);oldHero=h;oldFace=n}
    let sub=q?q.name+'  /  '+stages[idx]:'Two coins per adventure',message='Scan to join the adventure';
    if(playing)message=act?hint(q)+'  ·  '+(local(q)?'Space to cross':'Press A to cross'):details[idx];
    if(crossing)message=paths[idx][q.pick]+'…';
    if(final){
      message=refresh?'Restoring the kingdom…':q.status==='won'?'Treasure claimed!':q.status==='lost'?endings[idx][q.pick]:'Turn closed';
      if(!refresh){text('outcome',q.name+' · '+message);text('award',q.coins+' coins')}
    }
    if(!solo&&!link)message=lastSync?'Reconnecting to the booth…':'The trail awaits';
    show('celebrate',!!final&&!refresh&&q.status!=='removed');
    text('chapter',sub);text('objective',message);$('objective').classList.toggle('ready',!!act);
    show('keys',!!driver.pos);
    text('connection',!solo&&!driver.pos?(right?'East':second?'East linked':host?'Host panel · QR':''):'');
    show('party',!!line.length);text('party',line.length?'Up next   ·   '+line.map(v=>v.name).join('   /   '):'');
  }
  const tracks=new Map();
  let world=null,partyKey='',rendered=null;
  function partyFrame(n,t,dt){
    const w=world,team=w.party,stage=w.stage;
    const members=team.map(v=>{
      if(v.code===0&&driver.pos&&(v.status==='playing'||v.status==='ghost'))return {...v,...driver.pos,status:v.status,walking:movingPC};
      let b=tracks.get(v.id);
      const key=v.stage+'/'+v.status;
      if(!b||b.key!==key){b={key,x:v.x,y:v.y};tracks.set(v.id,b)}
      // Follow streamed positions at walking speed between packets. Catch up
      // after jitter without stuttering to a halt at every sample.
      const dx=v.x-b.x,dy=v.y-b.y,d=Math.hypot(dx,dy);
      const k=d===0||dt>.25?1:Math.min(1,dt*(104+Math.max(0,d-10)*9)/d);
      b.x+=dx*k;b.y+=dy*k;
      return {...v,x:b.x,y:b.y,walking:Math.abs(dx)+Math.abs(dy)>1}
    });
    const won=team.filter(v=>v.status==='won'),final=w.phase==='results',restoring=final&&w.until-n<=3900;
    const ready=team.filter(v=>v.status==='locked').length,alive=team.filter(v=>v.status!=='ghost').length;
    const seconds=Math.max(0,Math.ceil((w.deadline-n)/1000));
    const pc=driver.pos;
    let message={
      lobby:team.length?'Waiting for the host to start':'Scan to join the adventure',
      countdown:'Starting in '+seconds+'…',
      play:pc?hint(pc)+(near(pc)>=0?' · Space to lock':''):ready+' / '+alive+' locked · '+seconds+'s · Choose on your phone',
      reveal:'Paths revealed · Watch your color',
      results:restoring?'Restoring the kingdom…':won.length?'Treasure claimed!':'The guardians keep their gold'
    }[w.phase];
    if(!link)message='Reconnecting…';
    text('chapter','Party '+w.round+'  /  '+(w.phase==='lobby'?team.length+' of 4 ready':stages[stage]));
    text('objective',message);
    $('objective').classList.toggle('ready',!!pc&&near(pc)>=0);
    show('keys',!!pc);show('party',!!team.length);
    text('connection',right?'East':second?'East linked':'');
    chapters.forEach((el,i)=>{el.classList.toggle('current',i===stage);el.classList.toggle('done',i<stage||!!won.length)});
    const h=(team.find(v=>v.code===0)||won[0]||team[0])?.hero??0;
    if(oldHero!==h||t-oldFace>150){portrait($('face'),h,n/1000);oldHero=h;oldFace=t}
    const key=team.map(v=>v.id+v.status+v.pick+v.fail).join('/');
    if(key!==partyKey){
      partyKey=key;
      $('party').innerHTML=team.map(v=>{
        const status={ready:'Ready',countdown:'Ready',playing:'Choosing',locked:'Locked',crossing:paths[stage][v.pick],ghost:'Ghost',lost:'0 coins',won:v.coins+' coins'}[v.status];
        return '<span style="--tint:'+H.colors[v.seat]+'">P'+(v.seat+1)+' '+H.escape(v.name)+'<small>'+H.escape(status)+'</small></span>'
      }).join('');
      for(const id of tracks.keys())if(!team.some(q=>q.id===id))tracks.delete(id)
    }
    show('celebrate',final&&!restoring);
    if(final&&!restoring){
      text('outcome',won.length?won.map(v=>v.name).join(' · '):'Party defeated');
      const varied=won.some(v=>v.coins!==won[0].coins);
      text('award',varied?won.reduce((sum,v)=>sum+v.coins,0)+' coins total':(won[0]?.coins||0)+' coins'+(won.length>1?' each':''))
    }
    const focus=won[0]||members.find(v=>v.status==='crossing'&&v.fail&&v.start<=n)||members.find(v=>v.status!=='ghost')||null;
    music.update(focus,n);
    HoardArt.paint(map,focus,n,w.until,offset,false,members);
  }
  let movingPC=false;
  function frame(t){
    const n=time(),dt=(t-lastDraw)/1000;
    if(solo)advance(n);
    const left=world?.deadline-n;
    const delay=world?.phase==='play'||(left>0&&left<220)?62:world?.phase==='lobby'?320:180;
    if(!solo&&!reading&&(!lastPoll||t-lastPoll>(link?delay:900))){lastPoll=t;read()}
    driver.tick(dt,t);lastDraw=t;
    let q=driver.pos||p;
    if(q?.status==='playing'){
      if(!lastPoint||q.x!==lastPoint[0]||q.y!==lastPoint[1]){lastPoint=[q.x,q.y];lastWalk=t}
      if(!rendered||rendered.id!==q.id||rendered.stage!==q.stage||rendered.status!==q.status||driver.pos)rendered={...q};
      else{
        let a=1-Math.exp(-dt*19);
        rendered={...q,x:rendered.x+(q.x-rendered.x)*a,y:rendered.y+(q.y-rendered.y)*a}
      }
    }else rendered=q;
    let moving=q?.status==='playing'&&t-lastWalk<110;
    if(moving&&t-lastStep>210){music.cue('step');lastStep=t}
    movingPC=moving;
    if(!solo&&world){
      partyFrame(n,t,dt);
      if(fade&&t>=fade){show('alert',false);fade=0}
      requestAnimationFrame(frame);return
    }
    music.update(q,n);
    HoardArt.paint(map,rendered,n,until,offset,moving);
    hud(q,n);
    if(fade&&t>=fade){show('alert',false);fade=0}
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
})();
