// The gap between the screens is the deepest part of the ravine.
(() => {
  let wall;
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
    const ink='#24192e',gold='#ffc863';
    for(let j=0;j<2;j++){
      const y=[82,188][j],a=fx?.find(v=>v.i===j);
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
      for(let x of [368,588])for(let b of [-13,14]){
        r(x-4,y+b-12,9,18,ink);r(x-3,y+b-10,7,13,j?'#626078':'#915038');
        r(x-3,y+b-10,2,13,j?'#bab9b1':'#d78140');r(x-4,y+b-6,9,2,gold);
        r(x-5,y+b-14,11,5,ink);r(x-4,y+b-13,9,3,j?'#d6d2c6':'#f2ad63');
        const fire=j?'#4deff7':'#ff993c';
        for(let i=-4;i<=4;i++){let w=(4-Math.abs(i))*.67;r(x-Math.round(w),y+b-18+i+sin(t*6+x),2*Math.round(w)+1,1,fire)}
        r(x,y+b-20,1,5,'#ffffbc')
      }
    }
  };
})();
