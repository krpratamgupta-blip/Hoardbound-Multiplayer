(() => {
  const {rows,gates,near,clamp}=H;
  const {sin,cos,floor,round}=Math, limit=x=>clamp(x,0,1);
  // Paint a single uninterrupted world. Cropping happens only on the final blit.
  const tile=document.createElement('canvas');tile.width=960;tile.height=270;
  const c=tile.getContext('2d');c.imageSmoothingEnabled=false;
  const r=(x,y,w,h,a)=>{c.fillStyle=a;c.fillRect(round(x),round(y),w,h)};
  const dust=(x,y,a='#fffcd5')=>{r(x-2,y,5,1,a);r(x,y-2,1,5,a);r(x,y,1,1,'#fffcce')};
  const smooth=v=>{v=limit(v);return v*v*(3-2*v)};
  // Frame-independent footfalls. A frozen trail sheds ice, the marsh
  // releases spores, and embers drift from the guardian paths.
  function footfalls(x,y,face,t,fx,stage){
    const colors=stage===0?['#c2f9ff','#fcde77','#ffabe8']:
      stage===1?['#ffcb85','#cacdfb']:['#befe85','#ff9f52','#e0baff'];
    const color=fx?colors[fx.i]:'#ffdf9d';
    const dx=face==='left'?1:face==='right'?-1:0,dy=face==='up'?1:face==='down'?-1:0;
    for(let j=0;j<5;j++){
      const a=(t*2.6+j*.2)%1;
      const px=x+dx*(4+18*a)+sin(j*9)*4,py=y+dy*15*a+(j%2?2:-1)-7*a*a;
      if(a<.8)r(px,py,a<.38?3:1,a<.45?2:1,color);
      if(j===2&&a<.45&&fx)dust(px,py,color)
    }
  }
  function impact(x,y,u,color){
    if(u<=0||u>=1)return;
    for(let j=0;j<14;j++){
      const a=j*2.4,d=6+u*(14+j%5*4);
      const px=x+cos(a)*d,py=y+sin(a)*d*.52-16*sin(u*Math.PI)+9*u*u;
      if(j%4===0&&u<.55)dust(px,py,color);
      else r(px,py,1+round((1-u)*2),1+round(1-u),j%3?color:'#fffad0')
    }
  }
  function marker(x,y,t,selected){
    y=y-13+round(1.4*sin(t*3));
    const ink='#311a32',fill=selected?'#51f5bb':'#ffbf49';
    for(let j=-6;j<=6;j++){
      let w=6-Math.abs(j);
      r(x-w-1,y+j,w*2+3,2,ink);
      if(w>=1)r(x-w+1,y+j,2*w-1,1,fill);
      if(w>=3)r(x-w+3,y+j,2*w-5,1,selected?'#147762':'#9f4c2c')
    }
    r(x-2,y-2,1,5,'#fffec6');r(x-1,y-1,1,3,'#fffec6');r(x,y,1,1,'#fffec6')
  }
  const hollow=(x,y,t)=>{for(let i=0;i<16;i++){let a=i*.3927;r(x+cos(a)*11,y+sin(a)*4,2,1,sin(t*4+i)>.2?'#fff9b8':'#f9bd51')}};
  function fxAt(p,now){
    if(!p||p.pick<0||p.status!=='crossing')return null;
    const u=limit((now-p.start)/p.span);
    return {i:p.pick,u,fail:p.fail}
  }
  function player(p,t,fx,walk){
    let x=p.x,y=p.y,scale=1,face=p.face;
    if(fx){
      let {i,u,fail}=fx;const s=p.stage;
      x=gates[s];y=rows[s][i];face='right';walk=true;
      if(!fail){
        if(s===2){
          const stairs=smooth((u-.72)/.17),home=smooth((u-.89)/.11);
          x=636+218*limit(u/.72)+10*stairs+6*home;
          // Skirt the sleeping guardian's forepaws, then rejoin the stairs.
          y+=round(25*sin(Math.PI*limit((x-650)/201)))+(135-y)*stairs+16*home;
          if(u>.72&&u<.89&&i!==1)face=i===2?'up':'down';
          if(u>.94)walk=false
        }else x+=(s===0?224:238)*u
      }else{
        const stop=[215,480][s],mid=.50;
        x+=(stop-x)*limit(u/mid);
        if(u>=mid){
          walk=false;
          if(s===1){
            const drop=limit((u-.5)*3);
            y+=drop*drop*126-12*sin(Math.PI*drop);
            scale=1-smooth((drop-.15)/.85)
          }
          if(s===0){scale=limit(1-(u-.57)*6.25);y+=6*(1-scale)}
        }
      }
      if(s===1&&i===0)y+=sin(Math.PI*limit((x-367)/222))*6;
      if(s===0&&!fail)y+=sin(u*2*Math.PI)*3;
    }
    if(fx&&p.offset){x+=p.offset*8;y+=p.offset*6}
    if(fx&&p.stage===2&&!fx.fail){
      const arrive=smooth((fx.u-.81)/.19);
      x+=(870-22*(p.place||0)-x)*arrive;y+=(151-y)*arrive
    }
    x=round(x);y=round(y);
    if(scale<=0)return;
    if(!fx&&p.seat==null){hollow(x,y,t);marker(x,y-21,t,true)}
    if(walk&&(!fx||fx.u<.98)&&(!fx||!fx.fail||fx.u<.48))footfalls(x,y,face,t,fx,p.stage);
    if(scale===1){r(x-8,y-2,17,4,'#1a132e77');r(x-5,y-3,11,6,'#1a112a45')}
    if(p.seat!=null&&scale>.4){
      const color=H.colors[p.seat];
      for(let k=0;k<24;k++){const a=k*Math.PI/12;r(x+cos(a)*10,y+sin(a)*3,2,1,color)}
    }
    c.save();c.translate(x,y);
    if(scale<1&&p.stage===1)c.rotate((1-scale)*4.5*(p.pick?1:-1));
    c.scale(scale,scale);drawHero(c,0,0,face,walk,t,p.hero);c.restore();
    if(p.status==='locked'){
      const y0=y-18+round(2*sin(t*5));
      r(x+10,y0,10,8,'#23142f');r(x+11,y0+1,8,6,'#78ffca');
      r(x+12,y0-4,6,5,'#23142f');r(x+13,y0-3,4,4,'#fff7b2');
      r(x+14,y0-2,2,2,'#23142f');r(x+14,y0+3,2,3,'#23142f')
    }
    if(p.seat!=null&&scale>.55){
      const label='P'+(p.seat+1)+' '+p.name.slice(0,10);
      c.save();c.font='bold 8px monospace';c.textAlign='center';c.textBaseline='middle';
      const w=round(c.measureText(label).width)+6,dy=y-34;
      r(x-round(w/2),dy-6,w,11,'#180d29ed');r(x-round(w/2),dy-6,w,1,H.colors[p.seat]);
      c.fillStyle=H.colors[p.seat];c.fillText(label,x,dy);c.restore()
    }
  }
  function celebration(t,u){
    // Reserve the east end of the map for the pot and the winning hero.
    if(u<.23)return;
    c.save();c.globalAlpha*=limit((u-.23)*4)*limit((2.9-u)*3);
    for(let i=0;i<9;i++){
      let v=(u*1.4+i*.411)%1,ox=(71+133*i)%785,oy=30+(i*91)%165;
      for(let j=0;j<16;j++){
        let a=j*Math.PI/8,x=ox+cos(a)*48*v,y=oy+sin(a)*46*v+16*v*v;
        if(v<.85)r(x,y,v<.5?3:1,2,['#fff7d9','#f9bc43','#66fff2','#ff7085'][i%4])
      }
    }
    for(let i=0;i<48;i++){
      let x=(i*167+sin(t*4+i)*14)%820,y=((i*101+u*410)%330)-15,w=1+round(1.5+1.5*sin(t*9+i));
      r(x-1,y-1,w+2,7,'#a54927');r(x,y,w,5,'#ffce46');r(x,y,1,4,'#fff8af')
    }
    c.restore();
  }
  function ghost(v,t,x,y){
    const color=H.colors[v.seat]||'#a7f3ff';
    y=round(y+3*sin(4*t+v.seat));x=round(x);
    c.save();c.globalAlpha*=.8;
    for(let j=-6;j<=7;j++){
      const width=j<0?round(Math.sqrt(36-j*j)):6;
      r(x-width-1,y+j,width*2+3,2,'#1b1132');r(x-width,y+j,width*2+1,1,color)
    }
    for(let j=0;j<3;j++)r(x-6+j*5,y+7,3,2+round(sin(t*7+j)),color);
    for(const dx of [-3,2])r(x+dx,y-1,2,3,'#261437');
    c.restore()
  }
  function paint(dest,p,now,until,offset,walking,party=null){
    const t=now/1000,fx=fxAt(p,now),s=p?.stage;
    const finish=!!p&&['lost','won','removed'].includes(p.status);
    const age=finish?(now-p.end)/1000:0;
    const restoring=finish&&until-now<3900;
    const won=p?.status==='won'&&!restoring;
    const members=party||(p?[p]:[]);
    const effects=members.filter(v=>v.status==='crossing'&&now>=v.start).map(v=>({...fxAt(v,now),actor:v}));
    const lanes=rows[s??0].map((_,i)=>{
      const group=effects.filter(v=>v.i===i),fails=group.filter(v=>v.fail);
      return fails.length?{...fails[0],victims:fails.map(f=>f.actor)}:group[0]
    }).filter(Boolean);
    const wins=members.filter(v=>v.status==='won');
    // Each laptop only needs the landscape visible in its own viewport.
    c.save();drawChasm(c,t,s===1?lanes:null);c.restore();
    if(offset===0){c.save();drawWilds(c,t,s===0?lanes:null);c.restore()}
    if(offset+dest.width>480){
      c.save();drawDragons(c,t,won?{win:true,age,wins}:s===2?lanes:null,p?.hero);c.restore()
    }
    c.save();drawBridgeLandings(c,t);c.restore();
    if(!p||members.some(v=>v.status==='playing')){
      const stage=p?.stage??0;
      rows[stage].forEach((y,i)=>marker(gates[stage]+8,y,t,!party&&p&&near(p)===i))
    }
    const ghosts=members.filter(v=>v.status==='ghost');
    let place=0;
    for(const v of members){
      if(['ghost','won','lost','removed'].includes(v.status))continue;
      const effect=fxAt(v,now);
      if(v.stage===2&&effect?.fail&&now>=v.start)continue;
      const hero=effect&&v.stage===2&&!effect.fail?{...v,place:place++}:v;
      player(hero,t,effect,v.walking??walking)
    }
    for(const v of ghosts){
      const path=effects.find(f=>!f.fail)||effects[0];
      if(path)ghost(v,t,gates[s]+[224,238,218][s]*path.u-v.seat*11,rows[s][path.i]-25);
      else ghost(v,t,v.x,v.y-10)
    }
    if(s===0)for(const effect of lanes)wildsFront(c,t,effect);
    for(const lane of lanes){
      if(!lane.fail)continue;
      const {i,u}=lane,y=rows[s][i];
      if(s===0)impact(215,y,(u-.49)*4,['#b0f7ff','#bde965','#ff98d5'][i]);
      if(s===1)impact(480,y,(u-.49)*3.7,i?'#bdbcf7':'#f4ad64');
      if(s===2)impact(704,y,(u-.585)*5,['#d3fc79','#ff984f','#f1bcff'][i]);
      // The lost hero rises as a wisp before the next chapter starts.
      const rise=smooth((u-.78)/.21);
      if(rise>0)for(const v of lane.victims){
        const x=[215,480,704][s]+(v.offset||0)*15;
        c.save();c.globalAlpha=rise;
        ghost(v,t,x+4*sin(t*5),y+8-31*rise);c.restore()
      }
    }
    if(won)celebration(t,age);
    if(restoring){
      const u=limit(1-(until-now)/3900),x=u*1200-120;
      for(let i=0;i<110;i++){
        const y=i*31%270,w=x+13*sin(y/16+u*8);
        r(w-85,y,105,3,'#fff4a323');r(w-24,y,23,3,'#ffdb625a');r(w-4,y,7,3,'#ffffcfac');
        if(i%3===0)dust(w-((i*17+u*175)%120),y)
      }
    }
    const g=dest.getContext('2d');g.imageSmoothingEnabled=false;
    const hit=s===2?fx?.u>.585&&fx.u<.665:fx?.u>.5&&fx.u<.74;
    const shake=fx?.fail&&hit?round(2*sin(t*65)):0;
    g.drawImage(tile,offset,0,dest.width,270,0,shake,dest.width,270);
    // Extend the outer row into the narrow strip exposed by screen shake.
    if(shake){
      const h=Math.abs(shake);
      g.drawImage(tile,offset,shake>0?0:269,dest.width,1,0,shake>0?0:270-h,dest.width,h);
    }
  }
  // Moonlit alpine silhouettes behind the framed map.
  function sky(canvas){
    const g=canvas.getContext('2d');canvas.width=640;canvas.height=380;
    let seed=7;const dice=n=>{seed=seed*48271%2147483647;return floor(seed/2147483647*n)};
    const z=g.createLinearGradient(0,0,0,380);
    ['#13152d','#352753','#663861','#311e3b','#121329'].forEach((color,i)=>z.addColorStop(i/4,color));
    g.fillStyle=z;g.fillRect(0,0,640,380);
    for(let i=0;i<330;i++){
      const x=dice(640),y=dice(220);g.fillStyle=['#ffffdfaa','#ffd59066','#9788c988'][i%3];g.fillRect(x,y,1,1);
      if(i%19===0){g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3)}
    }
    // Moonlit skyline over the map. This layer is painted just once.
    const block=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
    const halo=g.createRadialGradient(435,31,7,435,31,64);
    halo.addColorStop(0,'#ffdb9066');halo.addColorStop(1,'#ffbd8900');
    block(368,0,134,105,halo);
    for(let dy=-13;dy<=13;dy++){
      const w=round(Math.sqrt(169-dy*dy));
      const cut=dy<9?round(Math.sqrt(Math.max(0,144-(dy+4)**2))):0;
      const edge=dy<9?Math.min(w,7-cut):w;
      block(435-w,31+dy,Math.max(0,edge+w+1),1,dy>8?'#ffc471':'#ffe9a0')
    }
    for(let j=0;j<18;j++){
      const x=396+dice(94),y=40+dice(20);
      block(x,y,dice(29)+8,1+dice(3),'#a988cc26')
    }
    for(let x=0;x<640;x++){
      const h=round(82+10*cos(x*.054)+8*sin(x*.10)-34*Math.exp(-(((x-167)/40)**2)));
      block(x,h,1,111,'#242040')
    }
    for(const [x,y,w] of [[124,47,8],[136,35,9],[148,41,11],[160,23,12],[172,36,9],[184,46,7]]){
      block(x,y,w,55,'#171734');block(x,y,2,48,'#423561');
      for(let j=0;j<13;j++){
        const s=floor(j*w/20);
        block(x+floor(w/2)-s,y-12+j,1+2*s,1,'#1b1939');
        block(x+floor(w/2)-s,y-12+j,1,1,'#79608f')
      }
      for(let yy=y+4;yy<55;yy+=7)block(x+3,yy,1,3,'#f8b26c');
      if(w===12){
        block(x+6,y-18,1,9,'#fac173');
        block(x+7,y-18,9,3,'#e56253');block(x+15,y-17,4,2,'#fa9667')
      }
    }
    for(let j=0;j<4;j++){
      g.fillStyle=['#4c315c','#312346','#211c38','#11142a'][j];
      for(let x=0;x<640;x++){
        let y=floor(119+43*j+25*sin(x/40+j)+13*cos(x/13+j)+8*sin(x/9)+dice(5));
        g.fillRect(x,y,1,380-y);
        if(j>=2&&dice(8)===0){const h=dice(38)+5;for(let k=0;k<h;k++){let w=floor(k/5+k%7/3);g.fillRect(x-w,y-h+k,2*w+1,1)}}
      }
    }
  }
  window.HoardArt={paint,sky}
})();
