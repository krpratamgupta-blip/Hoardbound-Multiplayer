(() => {
  const {$,api,code,names,stages,paths,near,hint,portrait,picker,pilot}=H;
  let p,hero=0,editing=false,submitting=false,lastKey='',contact=null,ready=false;
  const choose=picker($('choices'),i=>hero=i);
  const say=s=>$('warning').textContent=s;
  const fail=e=>{say(e.message==='409'?'Updating your turn…':'Reconnecting to the booth…');next=0};
  let selected=-1,clock=0;
  const stick=pilot(api,show,fail);
  function show(data){
    p=data;ready=true;clock=p.now-performance.now();
    stick.sync(p.status==='ghost'&&p.phase==='play'?{...p,status:'playing'}:p);
    if(p.status==='new'||editing){$('control').hidden=true;$('identity').hidden=false;return}
    const key=[p.ticket,p.id,p.status,p.stage,p.phase,p.count,p.pick].join('-');
    if(key===lastKey)return;
    lastKey=key;
    $('control').hidden=false;$('identity').hidden=true;
    portrait($('portrait'),p.hero);
    $('tag').textContent=p.name;$('status').textContent=names[p.hero]+' · '+H.roles[p.hero];$('badge').textContent=code(p);
    const play=p.status==='playing',ghost=p.status==='ghost',done=['lost','won','removed'].includes(p.status);
    selected=-1;
    $('badge').textContent=(p.seat>=0?'P'+(p.seat+1)+' · ':'')+code(p);
    $('badge').style.color=H.colors[p.seat]||'';
    $('routes').hidden=!play;
    $('timer').hidden=!play;
    $('timeTrack').hidden=!play;
    $('message').dataset.state=p.status;
    $('pad').classList.toggle('drifting',ghost);
    if(play){
      $('routes').innerHTML=paths[p.stage].map((label,i)=>'<button type="button" data-path="'+i+'">'+label.split(' the ').pop()+'</button>').join('');
      for(const btn of $('routes').children)btn.onclick=()=>{
        selected=+btn.dataset.path;
        if(stick.pos&&stick.pos.x<H.gates[p.stage]-26)stick.approach(selected)
      }
    }
    $('pad').hidden=!play&&!(ghost&&p.phase==='play');
    $('act').disabled=ghost;
    $('again').hidden=!done||p.phase==='results';
    $('look').hidden=done;
    let a,b,c;
    switch(p.status){
      case 'waiting':a='At the gate';b='Show '+code(p)+' to the host';c='Hand over 2 coins for this adventure. Keep this page open.';break;
      case 'ready':a='Party · '+p.count+' / 4';b='Ready to go';c='Watch the big screen. The host starts everyone together.';break;
      case 'countdown':a='Party assembled';b='Get ready!';c='Move with the stick or tap a path, then press A.';break;
      case 'locked':a='Choice locked';b=paths[p.stage][p.pick];c='Waiting for the others. Your pick is private.';break;
      case 'ghost':a='Ghost · 0 coins';b='Follow the party';c='You can drift with the joystick while your friends choose.';break;
      case 'playing':a='Chapter '+(p.stage+1)+' / 3';b=stages[p.stage];c=hint(p);navigator.vibrate?.(65);break;
      case 'crossing':a=stages[p.stage];b=paths[p.stage][p.pick];c='Watch your hero on the big screen…';break;
      case 'won':a='Treasure claimed';b=p.coins+' coins';c='Show your name and run '+p.id+' to the host.';navigator.vibrate?.([60,70,100]);break;
      case 'lost':a='Adventure over';b='0 coins';c='Fallen at '+paths[p.fell][p.fallenPath]+'.';break;
      default:a='Back at camp';b='Turn closed';c='You can join the party again.'
    }
    $('chapter').textContent=a;$('mission').textContent=b;$('sub').textContent=c;
    release()
  }
  $('again').onclick=()=>{editing=true;choose(p.hero);$('name').value=p.name;show(p)};
  $('join').onsubmit=async e=>{
    e.preventDefault();if(submitting||!ready)return;
    const n=$('name').value.trim();
    if(!/^[\p{L}\p{N}][\p{L}\p{N}\p{M} ._'-]{0,15}$/u.test(n)){say('Use a short name beginning with a letter or number.');return}
    submitting=true;$('enlist').disabled=true;
    try{const data=await api('join/'+hero+'/'+encodeURIComponent(n));editing=false;lastKey='';say('');show(data)}
    catch(e){editing=false;fail(e)}finally{submitting=false;$('enlist').disabled=false}
  };
  let next=0,reading=false,prev=performance.now();
  async function read(){
    reading=true;const old=p;
    try{
      const data=await api('state');
      if(p===old&&!submitting&&!stick.busy){say('');show(data)}
    }catch(e){fail(e)}finally{reading=false;next=performance.now()+(p?.status==='crossing'?145:p?.status==='playing'?550:['ready','locked','countdown','ghost'].includes(p?.status)?220:650)}
  }
  function drag(e){
    if(e.pointerId!==contact)return;
    const b=$('joy').getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2,
      lim=b.width*.27,d=Math.max(lim,Math.hypot(x,y));
    $('nub').style.transform='translate('+x/d*lim+'px,'+y/d*lim+'px)';
    if(stick.pos){
      if(Math.hypot(x,y)>lim*.16)selected=-1;
      stick.steer(x/d,y/d)
    }
  }
  function release(e){if(e&&contact!==e.pointerId)return;contact=null;$('nub').style.transform='';stick.halt()}
  const joy=$('joy');
  joy.onpointerdown=e=>{if(contact!==null)return;contact=e.pointerId;joy.setPointerCapture(contact);drag(e)};
  joy.onpointermove=drag;joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=release;
  $('act').onclick=()=>{
    if(p?.status!=='playing'||!stick.pos||stick.committed)return;
    if(stick.action(selected>=0?selected:near(stick.pos)))navigator.vibrate?.(30);
    else if(selected>=0){stick.approach(selected,true);navigator.vibrate?.(30)}
    else navigator.vibrate?.([25,70,25])
  };
  window.addEventListener('blur',()=>release());
  document.addEventListener('visibilitychange',()=>{release();next=0});
  function frame(t){
    stick.tick((t-prev)/1000,t);prev=t;
    if(!submitting&&!stick.busy&&!reading&&t>=next)read();
    // Ghosts still need to poll, move and receive the results and replay button.
    if(stick.pos&&p.status==='playing'){
      const index=selected>=0?selected:near(stick.pos);
      const close=index>=0&&stick.pos.x>=H.gates[p.stage]-26;
      const s=stick.committed?'Locking in…':stick.queued?'Locking at the gate…':close?'Press A to lock '+paths[p.stage][index]:selected>=0?'Press A to lock when you arrive':'Steer to a marker or tap a private choice.';
      for(const btn of $('routes').children){
        const pressed=String(+btn.dataset.path===index);
        if(btn.getAttribute('aria-pressed')!==pressed)btn.setAttribute('aria-pressed',pressed)
      }
      const left=Math.max(0,p.deadline-t-clock);
      const countdown=Math.ceil(left/1000)+'s · Random choice at zero';
      const fill=Math.min(1,Math.ceil(left/100)/450);
      if($('timeFill').dataset.tick!==String(fill)){
        $('timeFill').dataset.tick=fill;
        $('timeFill').style.transform='scaleX('+fill+')';
        $('timeTrack').classList.toggle('low',left<8000)
      }
      if($('timer').textContent!==countdown)$('timer').textContent=countdown;
      if($('sub').textContent!==s)$('sub').textContent=s;
      $('act').classList.toggle('ready',close||selected>=0);
      const disabled=stick.committed||stick.queued;
      if($('act').disabled!==disabled)$('act').disabled=disabled;
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
})();
