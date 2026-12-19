(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const names=['Rowan','Pip','Lumi','Moss'],roles=['Knight','Ranger','Mage','Frog prince'];
  const rows=[[55,135,215],[82,188],[55,135,215]], gates=[109,367,636], left=[38,321,593];
  const paths=[['Frozen Lake','Living Forest','Mushroom Marsh'],['Wooden Bridge','Stone Bridge'],['Mossback the Troll','Emberjaw the Dragon','Bronzehorn the Minotaur']];
  const stages=['The Wilds','The Divide','Guardian Keep'];
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const code=p=>p.code?'#'+p.code:'PC';
  const api=async cmd=>{
    if(window.boothExchange)return window.boothExchange(cmd);
    const r=await fetch('/api/'+cmd,{method:'POST',headers:{'X-Hoard':'1'},signal:AbortSignal.timeout(4200)});
    if(!r.ok)throw Error(''+r.status);
    return await r.json()
  };
  const near=p=>p&&p.x>=gates[p.stage]-26?rows[p.stage].findIndex(y=>Math.abs(y-p.y)<=26):-1;
  const hint=p=>near(p)<0?'Walk to a gold marker':paths[p.stage][near(p)];
  const escape=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
  const portrait=(c,h,t=0)=>{
    const g=c.getContext('2d');g.clearRect(0,0,48,48);drawPortrait(g,h,t)
  };
  function picker(node,select,initial=0){
    node.innerHTML=names.map((n,i)=>'<button type="button" data-hero="'+i+'" title="'+roles[i]+'"><canvas width="48" height="48"></canvas><b>'+n+'</b><small>'+roles[i]+'</small></button>').join('');
    const buttons=[...node.children];
    buttons.forEach((b,i)=>{portrait(b.firstChild,i);b.onclick=()=>choose(i)});
    function choose(i){
      buttons.forEach((b,n)=>b.setAttribute('aria-pressed',i===n));select(i)
    }
    choose(initial);
    return choose
  }
  // Share the same input, bounds and serialized commands for phone, PC and solo.
  function pilot(exchange,accept,onError){
    let pos=null,move=[0,0],target=null,commit=false,choice=-1,sent=0,dirty=false;
    let flights=0,locking=false,lastPacket='';
    function reset(){move=[0,0];target=null;dirty=false;commit=false;lastPacket='';locking=false}
    function sync(p,force=false){
      if(!p||p.status!=='playing'){pos=null;reset();return}
      if(force||!pos||pos.id!==p.id||pos.stage!==p.stage){
        reset();pos={...p}
      }
    }
    function point(x,y,auto){
      if(!pos||commit)return;
      const s=pos.stage;let i=rows[s].findIndex(yy=>Math.abs(yy-y)<34);
      if(x>=gates[s]-14&&i>=0){x=gates[s];y=rows[s][i]}
      target=[clamp(x,left[s],gates[s]),clamp(y,42,228),auto&&i>=0&&x===gates[s]?i:-1]
    }
    function approach(i,lock=false){
      if(!pos||commit||rows[pos.stage][i]===undefined)return;
      // A private phone choice approaches the gate without revealing its row.
      move=[0,0];target=[gates[pos.stage],pos.y,lock?i:-1]
    }
    function action(i=near(pos)){
      if(!pos||commit||i<0||pos.x<gates[pos.stage]-26||rows[pos.stage][i]===undefined)return false;
      choice=i;
      move=[0,0];target=null;commit=true;return true
    }
    function tick(dt,t){
      if(!pos)return;
      const s=pos.stage;
      if(!commit){
        let [x,y]=move,step=108*Math.min(.055,dt);
        if(target){
          x=target[0]-pos.x;y=target[1]-pos.y;
          if(Math.hypot(x,y)<=step){
            pos.x=target[0];pos.y=target[1];dirty=true;
            const auto=target[2];target=null;
            if(auto>=0)action(auto);x=y=0
          }
        }
        const len=Math.hypot(x,y);
        if(len>.08){
          pos.x=clamp(pos.x+x/len*step,left[s],gates[s]);pos.y=clamp(pos.y+y/len*step,42,228);
          pos.face=Math.abs(x)>Math.abs(y)?x>0?'right':'left':y>0?'down':'up';
          dirty=true
        }
      }
      // WebSocket preserves send order. Allow a small number of moves in
      // flight so a slow round trip doesn't stall the next step or action.
      if(!locking&&(commit||(dirty&&flights<3&&t-sent>=60)))push(t)
    }
    async function push(t){
      sent=t;
      const here=pos,base=here.id+'/'+here.stage+'/',go=commit;
      dirty=false;
      const packet=base+'move/'+Math.round(here.x)+'/'+Math.round(here.y)+'/'+here.face;
      if(!go&&packet===lastPacket)return;
      lastPacket=packet;flights++;locking=go;
      try{
        const p=await exchange(packet+(go?'/cross'+choice:''),here);
        if(pos===here&&(go||p.stage!==here.stage||!['playing','ghost'].includes(p.status))){sync(p);accept(p)}
      }catch(e){if(pos===here&&(!locking||go)){sync(null);onError(e)}}finally{flights--}
    }
    return {sync,point,approach,tick,action,steer:(x,y)=>{move=[x,y];if(x||y)target=null},halt:()=>{move=[0,0];target=null},get pos(){return pos},get busy(){return flights>0},get committed(){return commit},get queued(){return !!target&&target[2]>=0}}
  }
  // Original stepped wordmark with a burnished gold face and claret extrusion.
  function logo(c){
    if(!c)return;
    const glyphs={H:['101101','101101','111111','110011','110011','110011','110011'],O:['011110','110011','110011','110011','110011','110011','011110'],A:['001100','011110','110011','110011','111111','110011','110011'],R:['111110','110011','110011','111110','111100','110110','110011'],D:['111110','110011','110011','110011','110011','110011','111110'],B:['111110','110011','110011','111110','110011','110011','111110'],U:['110011','110011','110011','110011','110011','110011','011110'],N:['110011','111011','111011','111111','110111','110111','110011']};
    glyphs.H=['110011','110011','110011','111111','110011','110011','110011'];
    c.width=214;c.height=33;
    let g=c.getContext('2d');
    const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
    const dots=[];
    [...'HOARDBOUND'].forEach((ch,i)=>glyphs[ch].forEach((line,j)=>[...line].forEach((v,k)=>{if(+v)dots.push([3+i*21+k*3,3+j*3,j])})));
    for(let [x,y] of dots)rect(x-2,y-2,7,12,'#170f2b');
    for(let [x,y] of dots)rect(x,y+4,3,3,'#802f37');
    for(let [x,y] of dots)rect(x,y+2,3,3,'#cb5b31');
    for(let [x,y,j] of dots){rect(x,y,3,3,['#fffdc6','#ffeb91','#ffdf70','#ffcb51','#ffac3e','#ffba44','#ffda63'][j]);if(!j)rect(x,y,3,1,'#fffbe3')}
  }
  document.querySelectorAll('[data-logo]').forEach(logo);
  window.H={prize:5,colors:['#61f3cf','#ffae58','#ee94ff','#87baff'], $,names,roles,rows,paths,gates,left,stages,near,hint,api,code,escape,portrait,picker,pilot,clamp}
})();
