// The gap between the screens is the deepest part of the ravine.
(() => {
  let wall;
  const decks=[];
  const floor=Math.floor,sin=Math.sin;
  const box=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
  function gorge(){
    wall=document.createElement('canvas');wall.width=268;wall.height=270;
    const g=wall.getContext('2d'),r=(...args)=>box(g,...args);
    const grad=g.createLinearGradient(0,0,0,270);
    ['#5963a1','#342959','#161639','#27174e','#10112b'].forEach((c,i)=>grad.addColorStop(i/4,c));
    r(0,0,268,270,grad);
    let seed=887;const dice=n=>{seed=seed*16807%2147483647;return floor(seed/2147483647*n)};
    for(let side of [0,1]){
      g.save();if(side){g.translate(268,0);g.scale(-1,1)}
      for(let plane=0;plane<3;plane++){
        let colors=[['#3a3366','#454177','#514b84','#30305e'],['#24204c','#30295b','#44346a','#211a46'],['#191632','#302045','#4e335a','#141632']][plane];
        for(let y=-24;y<280;y+=15){
          let reach=78-plane*22+dice(13)+floor(12*sin(y/27+side*8+plane));
          for(let x=0;x<reach;x+=11){
            let yy=y+dice(7),w=10+dice(11),h=dice(18)+14;
            r(x,yy,w,h,colors[3]);r(x,yy,w-3,h-5,colors[0]);r(x+2,yy,w-8,h-7,colors[1]);r(x+1,yy,w-3,2,colors[2]);
            if(dice(7)===2)for(let v=0;v<6;v++)r(x+v*2,yy+1,1,dice(10)+3,'#215061')
          }
        }
      }
      g.restore()
    }
    for(let i=0;i<220;i++)r(dice(268),dice(270),dice(4)+1,1,'#9591e322');
  }
  // The arch is assembled in slices so its keystone can fall out first.
  function stoneBridge(c,y,fail,u){
    const r=(...a)=>box(c,...a), ink='#252338';
    const blocks=['#9296a4','#aeb0b2','#868ca0','#9da2ae','#989ca8'];
    for(let k=0;k<28;k++){
      const x=367+8*k, edge=Math.min(k,27-k);
      const d=fail?Math.max(0,(u-.49)*4.8-(13-edge)*.081):0;
      if(d>1.45)continue;
      c.save();c.translate(x+4,y+floor(d*d*100));
      if(d)c.rotate((k%2?-1:1)*d*1.45);
      // Cut-stone vault with a shadowed inner lip.
      const h=20+Math.round(33*Math.pow(1-edge/13,3));
      r(-4,6,8,h-4,ink);r(-4,11,7,h-11,'#494965');
      r(-4,h-7,7,6,'#77768c');r(-3,h-7,5,1,'#b8b6b7');
      for(let l=21;l<h-8;l+=6){
        r(-4,l,8,1,'#373750');r(-4,l+1,7,1,'#65637a');
      }
      // Staggered paving joints and a pale coping on both sides.
      r(-4,-16,8,32,'#505269');
      for(let row=0;row<4;row++){
        const yy=-11+row*6, tile=floor((k+row%2)/2), joint=(k+row)%2;
        r(-4,yy,8-joint,5,blocks[(tile+row*3)%5]);
        r(-4,yy,8-joint,1,'#d7d6cd');
        if((k*3+row)%5===0)r(-2,yy+2,3,1,'#777f92');
      }
      for(let v of [-18,11]){
        r(-4,v,8,8,ink);r(-4,v+1,7,6,'#716f82');
        r(-4,v+1,7,4,'#afadb5');r(-3,v+1,6,1,'#f3ecd0');
        if((k+v)%6===0||k%7===2){
          r(-4,v+2,5,3,'#547043');r(-3,v+2,5,1,'#99b752');
          if(v>0)for(let n=0;n<3+k%5;n++){
            r(-2+roundVine(n),v+5+n*2,2,3,'#335548');
            r(-2+roundVine(n)+(n%2?-1:1),v+5+n*2,2,1,'#8aaa52');
          }
        }
      }
      if(k===13||k===14){
        r(-4,12,8,11,'#54455a');r(-4,12,8,8,'#c4bdb1');r(-4,12,8,2,'#fff2cf');
        for(let m=0;m<4;m++)r(k===13?3-m:-4,15+m,1+m,1,'#5f6173');
      }
      c.restore();
      if(d>0&&d<.86)for(let v=0;v<4;v++){
        const dx=x+sin(k+v*8)*d*28,dy=y+14+d*d*108-v*d*22;
        r(dx,dy,3+v%2,3,ink);r(dx,dy,3,2,blocks[v]);
      }
    }
    function roundVine(n){return Math.round(1.5*sin(n*.85))}
  }
  window.drawChasm=(c,t,fx)=>{
    if(!wall)gorge();c.drawImage(wall,346,0);
    const r=(...a)=>box(c,...a);
    for(const [x,y,w] of [[406,1,12],[542,97,10],[391,200,8],[518,0,7]]){
      r(x-3,y,w+6,118,'#69d5ff13');r(x,y,w,112,'#6dcfea38');r(x+1,y,2,97,'#94e7ff5a');
      for(let i=0;i<17;i++)r(x+(i*7)%w,y+(i*13+t*32)%99,1,i%6+2,'#b2fff87d');
      for(let i=0;i<8;i++)r(x-10+sin(i+t*.75)*7,y+91+i*2,23+i,4,'#b4c2ff0b')
    }
    for(let i=0;i<77;i++){
      let x=369+(i*83+sin(t+i)*5)%213,y=(i*113+t*6)%270;
      r(x,y,1+i%2,1+i%2,'#b9b3ff80');
      if(i%23===0){
        x=367+(t*21+i*13)%224;y=122+sin(t*1.4+i)*10+i%20;
        const f=sin(t*11+i)*2;r(x,y,3,2,'#161334');r(x-3,y+f,3,1,'#14122a');r(x+3,y+f,3,1,'#14122a')
      }
    }
    for(let j=0;j<2;j++){
      const y=[82,188][j],a=fx?.find(v=>v.i===j);
      // Keep intact decks as transparent sprites. A collapse still animates
      // each plank or block separately, including across the screen seam.
      if(a?.fail&&a.u>.49){deck(c,j,y,a);continue}
      if(!decks[j]){
        const image=document.createElement('canvas');
        image.width=232;image.height=84;
        const g=image.getContext('2d');g.translate(-363,24-y);
        deck(g,j,y);decks[j]=image
      }
      c.drawImage(decks[j],363,y-24)
    }
  };
  function deck(c,j,y,a){
      const r=(...args)=>box(c,...args),ink='#24192e';
      const fall=k=>a?.fail?Math.max(0,(a.u-.49)*4.9-Math.abs(k-13)*.083):0;
      const sag=k=>Math.round(sin(k*Math.PI/27)*6);
      if(j)stoneBridge(c,y,a?.fail,a?.u);
      else for(let k=0;k<28;k++){
        const x=367+8*k,y0=y+sag(k),d=fall(k);
        if(d<.16)for(const rail of [-15,14]){
          r(x,y0+rail,9,3,ink);r(x,y0+rail,9,1,'#c78351');
        }
        c.save();c.translate(x+4,y0+floor(d*d*80));if(d>0)c.rotate(d*(k%2?1:-1)*2);
        {
          const hue=['#c57542','#dd9650','#d18749','#bd6637'][k%4];
          const h=k*13%4;
          r(-5,-9,10,24+h,ink);r(-4,-10,8,23+h,'#603639');
          r(-4,-10,7,20+h,hue);r(-4,-10,2,19+h,'#f1ad5c');
          r(-4,-10,7,1,'#fed185');r(0,h-5,1,7,'#a25938');
          for(let b of [-7,8]){r(-2,b,2,2,'#513041');r(-2,b,1,1,'#ffe29a')}
          if(k%3===0){r(-4,-15,2,7,ink);r(-3,-15,1,7,'#df9454');r(-4,9,2,7,ink)}
        }
        c.restore();
      }
  }

  // The cliff tiles mask falling planks, but the bridge ends sit on both banks.
  // Paint these after the terrain and before the route markers and players.
  window.drawBridgeLandings=(c,t)=>{
    const r=(...args)=>box(c,...args), ink='#24192e';
    for(const [y,stone] of [[82,false],[188,true]]){
      const dark=stone?'#49455e':'#653133', mid=stone?'#898598':'#b66137';
      const edge=stone?'#e1dcd0':'#ffbd6e';
      for(const x of [367,592]){
        // Fixed end sill over the join between path and suspended deck.
        r(x-4,y-13,9,29,ink);
        r(x-3,y-12,7,27,dark);
        r(x-3,y-12,6,24,mid);
        r(x-3,y-12,1,23,edge);
        if(stone){
          for(const dy of [-11,-3,5]){
            r(x-3,y+dy,7,1,edge);
            r(x-3,y+dy+6,7,2,dark);
          }
        }else{
          r(x,y-7,1,10,dark);r(x+1,y+4,1,4,dark);
          for(const dy of [-9,8]){r(x-1,y+dy,2,2,ink);r(x-1,y+dy,1,1,edge)}
        }
        for(const foot of [y-13,y+22]){
          const cap=foot<y?foot-17:foot-12;
          r(x-6,foot-3,13,5,ink);r(x-5,foot-2,11,3,dark);
          r(x-4,cap+2,9,foot-cap-2,ink);r(x-3,cap+3,7,foot-cap-4,dark);
          r(x-3,cap+3,5,foot-cap-5,mid);r(x-3,cap+4,1,foot-cap-6,edge);
          r(x-4,foot-6,9,4,ink);r(x-4,foot-5,9,2,stone?'#72e3eb':'#ffc863');
          r(x-3,foot-5,2,1,'#ffffd0');
          r(x-5,cap,11,5,ink);r(x-4,cap+1,9,3,mid);r(x-4,cap+1,9,1,edge);
          // Anchor each flame to its brazier and let only the tip sway.
          const phase=t*7+x+foot, h=(foot<y?9:7)+Math.round(sin(phase));
          for(let k=0;k<h;k++){
            const dx=Math.round(2*sin(phase+k*.25)*k/h);
            const w=k<2?2:Math.round(4*(1-k/h));
            r(x+dx-w,cap-1-k,2*w+1,1,stone?'#36c9ef':'#ff7332');
            if(w>0)r(x+dx-w+1,cap-1-k,2*w-1,1,stone?'#97ffff':'#ffca4e');
            if(k<4)r(x+dx,cap-1-k,1,1,'#fffcd2');
          }
        }
      }
    }
  };
})();
