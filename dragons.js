// Hoardbound • The three dens and the old royal treasury.
(() => {
  'use strict';
  const ink = '#20102f', wine = '#502443', honey = '#ffc43e', light = '#fffac2';
  const {round, cos, sin, PI, sqrt, min, max, abs} = Math;
  const lanes = [55, 135, 215];
  // Shadow, midtone, scales, crest, reflected light, wing webbing, flame.
  const skins = [
    ['#263066','#245699','#168ddd','#52dcff','#b9ffff','#8e84ef','#48efff'],
    ['#67204a','#b4283d','#ed4225','#ff8140','#ffe37d','#a73156','#ff641c'],
    ['#3c186d','#6622a5','#a248ea','#da80ff','#ffd3ff','#cf3e94','#eb48ff']
  ];
  let c, seed, terrain;
  const cache = [];
  const rand = n => Math.floor((seed = seed * 16807 % 2147483647) * n / 2147483647);
  function r(x,y,w,h,col) {
    c.fillStyle = col;
    c.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(x,y,a,b,col,d=1) {
    const len = max(1,abs(x-a),abs(y-b));
    for (let i=0;i<=len;i++) r(x+(a-x)*i/len,y+(b-y)*i/len,d,d,col);
  }
  function oval(x,y,w,h,col) {
    for (let i=-h;i<=h;i++) {
      const k = round(w*sqrt(1-i*i/(h*h)));
      r(x-k,y+i,2*k+1,1,col);
    }
  }
  // Scanline polygons keep even the thinnest horn tips on the pixel grid.
  function poly(col,p,stroke) {
    let top = Infinity, bottom = -Infinity;
    for (let i=1;i<p.length;i+=2) {
      top=min(top,p[i]); bottom=max(bottom,p[i]);
    }
    for (let y=top;y<bottom;y++) {
      const hits=[];
      for (let i=0,j=p.length-2;i<p.length;j=i,i+=2) {
        if ((p[i+1]>y)!==(p[j+1]>y))
          hits.push(round(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])));
      }
      hits.sort((a,b)=>a-b);
      for (let i=0;i<hits.length;i+=2) r(hits[i],y,hits[i+1]-hits[i]+1,1,col);
    }
    for(let i=0;i<p.length;i+=2)
      line(p[i],p[i+1],p[(i+2)%p.length],p[(i+3)%p.length],stroke||col);
  }
  function glow(x,y,size,color,power) {
    x=round(x); y=round(y);
    const g=c.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,color); g.addColorStop(1,color+'00');
    c.save();
    c.globalCompositeOperation='lighter';
    c.globalAlpha*=power;
    r(x-size,y-size,size*2,size*2,g);
    c.restore();
  }
  function star(x,y,s,col) {
    r(x-s,y,s*2+1,1,col); r(x,y-s,1,s*2+1,col);
    if (s>2) r(x-1,y-1,3,3,light);
  }
  function layer(w,h,x,y,paint) {
    const old=c, sprite=document.createElement('canvas');
    sprite.width=w; sprite.height=h;
    c=sprite.getContext('2d'); c.translate(x,y);
    paint();
    c=old;
    return sprite;
  }
  function tail(i) {
    const [deep,low,body,bright,tint]=skins[i];
    poly(low,[77,-13,95,-10,106,-5,112,3,114,13,111,20,103,26,92,29,
      62,29,51,25,42,21,49,18,60,21,81,22,96,18,99,13,85,7],ink);
    poly(body,[89,-8,104,-4,110,3,112,11,109,18,98,24,83,26,62,25,
      50,22,64,22,83,23,98,18,102,10,97,4]);
    poly(bright,[97,-5,105,-1,110,6,111,12,107,6]);
    for(let k=0;k<5;k++) {
      const x=68+k*9,y=22-round(k*k*.44);
      line(x,y,x+3,y+4,deep);
      r(x+2,y,2,1,tint);
    }
    for(const [x,y] of [[92,-9],[101,-6],[107,-2],[111,5]])
      poly(bright,[x-3,y,x+5,y-5,x+2,y+3],ink);
    const fin=[
      [55,22,41,14,43,19,30,22,43,25,45,29],
      [55,22,43,13,44,18,34,14,37,19,29,19,39,26,47,27],
      [55,22,42,17,36,11,37,18,27,21,39,23,44,30]
    ][i];
    poly(bright,fin,ink);
    poly(body,[37,21,52,22,44,25]);
    line(39,21,47,21,tint);
  }
  function wing(i) {
    const [deep,low,body,bright,tint,web]=skins[i];
    const elbow = [58,54,63][i], high = [-32,-29,-34][i];
    const points = [[85,-28,102,-15,93,-7,86,3],[83,-26,101,-20,96,-10,88,2],
      [86,-32,105,-24,98,-11,94,1]][i];
    const [a,b,d,e,f,g,j,k]=points;
    poly(deep,[35,1,47,-24,elbow,high,a,b,d,e,d-7,e+1,f-4,g-2,f,g,
      j-6,g+1,j-4,k-3,j,k,77,k-1,68,5,56,4,46,8],ink);
    poly(web,[elbow,high+4,a-2,b+3,d-6,e-2,d-12,e-1,f-7,g-4,f-4,g-1,
      j-11,g+1,j-6,k-3,76,-4,68,2,52,-3]);
    poly(low,[elbow+2,high+6,86,-11,75,-10,79,-5,69,-7,67,-3,52,-7]);
    for(const [u,v] of [[d-6,e-1],[f-3,g-1],[j-7,k-4],[68,3]]) {
      line(elbow,high+4,u,v,deep,2);
      line(elbow,high+4,u,v,bright);
    }
    poly(body,[37,3,48,-23,elbow,high,a,b,d,e,a-1,b+4,elbow+2,high+6,53,-12,49,0,43,5],ink);
    poly(bright,[40,-3,50,-23,elbow,high+1,a,b+1,d-6,e-2,a-1,b+2,elbow,high+3,50,-19]);
    line(elbow,high+1,a-2,b+1,tint);
    line(44,-12,50,-22,tint);
    poly('#ffd687',[elbow-5,high+4,elbow-3,high-1,elbow+2,high-5,elbow+1,high+2],ink);
    line(elbow-3,high+1,elbow+1,high-3,light);
    if(i===0) {
      for (let x=66;x<=85;x+=8) poly(tint,[x,-15,x+2,-19,x+4,-15,x+2,-11]);
    } else if(i===1) {
      for(let x=63;x<86;x+=8) poly('#ff9a46',[x,-18,x+5,-15,x+4,-13]);
    } else {
      star(78,-21,2,tint); star(88,-23,1,tint); star(68,-12,1,tint);
    }
  }
  function torso(i) {
    const [deep,low,body,bright,tint]=skins[i];
    poly(low,[29,-4,42,-24,52,-29,73,-25,93,-5,90,7,45,9],ink);
    poly(body,[17,7,25,-7,46,-16,74,-19,88,-15,98,-9,102,0,99,11,
      89,18,67,21,43,18,29,13],ink);
    poly(low,[23,6,38,-1,71,3,84,-3,98,-6,100,2,94,11,79,15,48,16,26,10]);
    poly(deep,[25,9,58,8,84,4,91,15,70,19,44,17]);
    poly('#d4895a',[33,8,50,10,72,10,84,6,84,14,71,19,51,18,35,13],ink);
    poly('#ffcf78',[39,10,70,11,79,10,68,16,53,16]);
    for (let j=0;j<5;j++) line(44+j*7,11,42+j*7,13+min(3,j),wine);
    wing(i);
    // Bent haunch, shoulder scales and folded paws.
    for(const [x,y] of [[85,5],[37,5]]) {
      oval(x,y,13,11,ink);
      oval(x,y,12,10,low);
      oval(x-1,y-2,11,8,body);
      oval(x-3,y-5,7,4,bright);
      line(x-7,y-7,x-3,y-8,tint);
      for(const [u,v] of [[0,-3],[5,-2],[3,1],[8,2],[6,5]]) {
        line(x+u-2,y+v,x+u,y+v+1,low);
        line(x+u,y+v+1,x+u+2,y+v,low);
        r(x+u-1,y+v,2,1,bright);
      }
      poly(low,[x-10,6,x-1,7,x+3,11,x,17,x-10,19,x-21,18,x-18,12],ink);
      for(let k=0;k<3;k++) {
        const u=x-16+5*k;
        oval(u,14,4,4,deep); oval(u,13,3,3,body);
        line(u-2,12,u,11,bright);
        poly('#e99964',[u-2,14,u+1,16,u-1,19,u-6,19],ink);
        line(u-4,18,u-2,15,light);
      }
    }
  }
  function chin(i) {
    const [deep,low,body]=skins[i];
    poly(body,[-9,7,-3,4,18,2,29,5,21,12,9,15,-5,14,-10,11],ink);
    poly('#ffa356',[-9,9,15,8,23,6,17,12,7,13,-5,13]);
    poly('#ffda8c',[-8,9,11,9,7,12,-6,12]);
    line(13,11,11,13,low);
    line(19,8,16,11,low);
    line(-7,8,18,5,deep,2);
    for (const x of [-7,1,10]) poly(light,[x,8,x+1,4,x+3,8],ink);
  }
  function face(i,awake) {
    const [deep,low,body,bright,tint,web]=skins[i];
    // Crown and far horn.
    poly(low,[4,-9,8,-22,11,-18,18,-28,20,-19,28,-23,26,-11],ink);
    poly(bright,[11,-14,17,-24,16,-16]);
    poly(body,[4,-9,9,-16,19,-19,27,-17,35,-10,35,1,26,11,14,8,2,6,-5,-2],ink);
    poly(low,[20,-5,38,-13,33,-5,42,-8,36,-1,44,0,34,5,39,8,27,12,19,6],ink);
    poly(bright,[23,-4,35,-10,27,-2]);
    poly(body,[24,1,38,-5,31,2,39,1,34,4,25,7]);
    // A swept ice lance, flared ram horn, or a deep crescent.
    const horns=[
      [17,-13,27,-22,34,-23,48,-30,42,-20,31,-14,36,-14,25,-8],
      [15,-13,19,-22,30,-27,40,-26,46,-20,45,-13,38,-10,40,-16,35,-19,30,-17,25,-9],
      [18,-16,27,-18,38,-24,41,-31,44,-24,41,-17,35,-11,24,-9]
    ];
    const hornColor = i===0?'#92e5ff':i===1?'#ffc15b':'#f4b0ff';
    poly(i===0?'#418fc6':i===1?'#c56b3d':'#842aab',horns[i],ink);
    poly(hornColor,[
      [19,-14,27,-21,36,-22,45,-27,36,-19,25,-15],
      [17,-14,20,-21,29,-25,40,-25,44,-20,35,-22,29,-21,23,-14],
      [20,-15,30,-18,39,-24,41,-28,40,-21,33,-16,26,-14]
    ][i]);
    line(22,i===1?-21:-16,29,i===1?-24:-19,light);
    if(i===1) for(let x=25;x<37;x+=5) line(x,-24,x+2,-20,wine);
    // Brow, cheek, snout and upper lip.
    poly(body,[1,-7,7,-15,17,-16,23,-11,25,-1,29,4,21,6,15,5,5,9,-8,9,
      -13,5,-13,-2,-9,-6],ink);
    poly(bright,[-12,-1,-8,-5,0,-5,7,-13,16,-15,19,-13,9,-9,4,-3,-5,-3]);
    poly(low,[10,2,20,-2,24,-7,24,-1,28,4,21,5,13,4,5,7,-8,8,-11,5,0,5]);
    poly(bright,[19,2,29,-5,26,1,31,0,25,4]);
    poly(tint,[22,1,27,-3,25,0]);
    if(i===0) {
      poly(tint,[11,-12,14,-17,16,-12,14,-9],deep);
      poly(tint,[-9,-5,-7,-12,-4,-5],ink);
    } else if(i===1) {
      poly('#ffca56',[-12,-4,-14,-12,-8,-8,-6,-4],ink);
      r(8,-15,5,1,tint); r(7,-13,3,1,tint);
    } else {
      oval(12,-13,3,3,'#ffde8c'); oval(13,-14,2,2,body);
      line(7,-10,4,-6,tint);
    }
    if(awake) {
      poly(ink,[6,-8,12,-7,21,-11,19,-3,16,0,9,0,6,-3]);
      poly(honey,[8,-6,13,-5,18,-8,17,-3,15,-2,10,-2,8,-4]);
      r(10,-6,2,5,ink); r(12,-5,2,2,light);
      line(7,-9,11,-7,tint);
    } else {
      poly(deep,[7,-5,11,-3,16,-3,21,-6,18,-2,14,0,9,-1]);
      line(8,-4,11,-2,ink); line(11,-2,16,-2,ink); line(16,-2,20,-5,ink);
      line(10,0,15,0,bright);
      line(8,-7,14,-8,bright);
    }
    oval(-7,0,2,2,low); r(-8,-1,3,2,ink);
    oval(0,0,3,2,deep); r(-2,-1,4,2,ink); r(-2,-3,4,1,tint);
    r(-9,3,2,1,bright); r(-5,2,1,1,bright); r(4,1,2,1,bright);
    for(const x of [-6,5,13]) {
      const y=x===13?5:8;
      poly(light,[x-2,y,x+2,y-1,x,y+(i===1?5:3)],ink);
    }
  }
  // The two outer guardians sleep on their elbows, facing the path.
  const moss=['#184243','#28715a','#60af59','#a1d85e','#e1f689'];
  const fur=['#401e37','#762e34','#af4932','#db7741','#ffb561'];
  function lump(x,y,w,h,p) {
    oval(x,y,w,h,ink);
    oval(x,y-1,w-1,h-1,p[0]);
    oval(x,y-2,w-2,h-2,p[1]);
    oval(x-1,y-3,w-3,h-3,p[2]);
    oval(x-2,y-round(h*.5),round(w*.55),round(h*.23),p[3]);
  }
  function mushroom(x,y,h) {
    r(x-1,y-h,3,h,'#eebb82');
    r(x-1,y-h,1,h,light);
    poly('#ea5047',[x-6,y-h,x-4,y-h-4,x,y-h-6,x+4,y-h-4,x+6,y-h,x+4,y-h+1,x-5,y-h+1],ink);
    r(x-3,y-h-3,2,2,light); r(x+1,y-h-4,2,1,light);r(x+3,y-h-1,1,1,light);
  }
  function shoulders(bull) {
    const p=bull?fur:moss;
    lump(74,1,31,20,p);
    lump(51,-3,28,22,p);
    if(!bull){
      // Lichen cape and a little garden growing on the troll's back.
      poly('#24543e',[28,-9,35,-22,46,-27,65,-23,76,-24,94,-17,101,-9,96,1,91,-2,87,6,82,-3,74,2,65,-7,57,0,49,-9],ink);
      for(let k=0;k<10;k++){
        const x=37+k*6,y=-18+round(7*cos(k*.48+1));
        oval(x,y+3,7,5,'#448238');oval(x,y+1,6,4,'#80b834');
        line(x-4,y,x,y-2,'#c9e555',2);
        r(x+3,y+4,2,4+k%4,'#4e9539');
      }
      mushroom(56,-23,6); mushroom(79,-18,9); mushroom(89,-16,4);
    }else{
      // Layered mane, bronze shoulder armour and an axe resting behind the arm.
      for(let k=0;k<7;k++){
        const x=23+k*6,y=-20-round(sin(k*.52)*8);
        poly(fur[0],[x-5,y+10,x-3,y,x+7,y-4,x+4,y+2,x+13,y+5,x+6,y+10,x+9,y+17,x,y+15],ink);
        line(x-1,y+3,x+4,y,fur[2],2);
      }
      line(64,16,97,-20,ink,6);line(65,17,98,-19,'#ab5633',3);
      poly('#777695',[78,-35,89,-30,99,-27,103,-17,116,-12,113,-2,103,4,100,-5,92,-13,84,-15,76,-16,80,-24],ink);
      poly('#e7e7f3',[78,-34,84,-30,86,-23,82,-17,77,-17,81,-25]);
      poly('#dadde9',[103,2,110,-5,113,-12,115,-11,112,-3]);
      poly('#cf802f',[89,-19,95,-26,103,-19,98,-12],ink);star(96,-19,3,honey);
      lump(65,-5,19,17,['#453355','#766390','#a59fc5','#eee0ca']);
      poly('#af5329',[47,-7,57,-13,68,-12,80,-6,85,0,80,5,69,-4,57,-6,48,0],ink);
      line(50,-7,59,-11,honey,2);line(59,-11,69,-10,honey,2);line(69,-10,82,-1,honey,2);
      for(const x of [55,65,75])r(x,-8+abs(x-61)*.3,2,2,light);
    }
    lump(88,5,15,13,p);
    lump(59,11,23,12,p);
    poly(bull?'#c67b31':'#815035',[55,0,65,-1,68,20,57,23],ink);
    line(56,1,58,20,honey,2);line(63,0,66,19,honey,2);star(61,9,2,light);
    for(let k=0;k<4;k++){
      const x=30+k*6,y=18+(k%3);
      lump(x,y,6,7,p);r(x-3,y+1,5,3,bull?'#34213a':'#cbd577');r(x-2,y+1,3,1,light);
    }
    if(bull){
      for(let k=0;k<3;k++)poly('#382133',[79+k*6,9,84+k*6,9,86+k*6,17,78+k*6,18],ink);
    }else for(const [x,y] of [[89,3],[94,0],[72,9],[76,10],[51,6]])oval(x,y,2,1,moss[1]);
  }
  function lowerJaw(bull){
    const p=bull?fur:moss;
    poly(p[1],[-12,6,15,3,25,5,21,14,9,19,-6,17,-13,12],ink);
    poly(p[2],[-11,8,18,7,12,14,0,16,-9,13]);
    line(-10,9,9,9,p[3],2);
    if(bull)poly(fur[0],[0,14,13,12,20,8,19,20,16,18,12,25,5,20,3,22],ink);
    for(const x of [-10,3,11]){
      const h=bull?4:x===3?10:6;
      poly('#ecc080',[x-1,8,x-2,9-h,x+3,5,x+3,8],ink);
      line(x,7,x-1,11-h,light);
    }
  }
  function beastFace(bull,awake){
    const p=bull?fur:moss;
    if(bull){
      poly('#c87e42',[-2,-8,-11,-10,-17,-19,-17,-31,-12,-22,-5,-18,6,-18],ink);
      poly('#ffe8a6',[-16,-27,-13,-20,-3,-16,-6,-13,-13,-16]);
    }
    lump(13,-4,21,17,p);
    poly(p[1],[22,-9,41,-15,35,-3,27,2,20,-1],ink);
    poly('#ec8862',[26,-7,37,-12,31,-4,26,-3]);
    oval(32,-2,3,4,ink);oval(32,-2,2,3,honey);r(31,-4,2,4,p[0]);
    if(bull){
      poly(fur[0],[-7,-10,-3,-19,5,-24,3,-28,17,-26,24,-21,31,-23,27,-15,15,-12,10,-15,3,-10],ink);
      line(1,-19,8,-22,fur[3],2);line(11,-24,17,-20,fur[2],2);
      poly('#bd7549',[15,-17,21,-25,31,-23,38,-26,43,-35,44,-23,39,-16,31,-12,23,-11],ink);
      poly('#ffe1a0',[18,-18,22,-24,32,-21,39,-25,42,-30,41,-22,34,-17,26,-15]);
      line(23,-22,29,-21,light,2);line(23,-24,20,-15,honey,2);
      for(let k=0;k<3;k++)poly(p[1],[18+k*4,-4,26+k*3,0,29+k*3,9,19+k*4,5],p[0]);
    }else{
      poly('#25483f',[-5,-11,-11,-16,-4,-16,-7,-23,1,-21,5,-29,10,-24,20,-29,20,-24,30,-26,24,-19,30,-14,20,-16,9,-15],ink);
      for(let k=0;k<5;k++)line(-3+k*5,-17,1+k*5,-21-k%2*3,'#77ac37',2);
      for(const [x,y] of [[19,-3],[23,0],[17,1]])oval(x,y,1,1,moss[1]);
    }
    // Heavy brow over a closed eyelid or a bright amber eye.
    if(awake){
      oval(9,-7,6,5,ink);oval(9,-7,5,4,'#ff6329');oval(8,-7,4,3,honey);
      r(6,-9,3,6,ink);r(6,-9,2,2,light);
    }else{
      line(4,-7,9,-5,ink,2);line(9,-5,15,-8,ink,2);line(7,-3,12,-3,p[3]);
    }
    const brow=awake?-11:-9;
    poly(bull?fur[0]:moss[2],[1,brow-3,16,brow-6,20,brow-3,10,brow-2,3,brow+2],ink);
    line(3,brow-3,15,brow-5,p[3]);
    poly(p[2],[-8,0,8,0,18,4,14,7,-12,8,-14,4],ink);
    for(const x of [-7,0,9])poly(light,[x-2,7,x+2,6,x,11],ink);
    if(bull){
      lump(-4,1,13,7,['#864044','#bd6352','#f89c76','#ffd190']);
      for(const x of [-12,0])oval(x,-1,2,2,ink);
      oval(-6,5,5,5,ink);oval(-6,5,4,4,honey);oval(-6,5,2,2,'#9e504b');
      r(-10,4,2,3,light);r(-5,7,2,1,light);
    }else{
      lump(-5,0,10,7,p);
      oval(-11,1,2,1,ink);oval(-2,1,2,1,ink);r(-8,-5,4,1,moss[4]);
      oval(-10,-4,2,2,moss[1]);r(-11,-5,2,1,moss[3]);
    }
  }
  function sprites(i) {
    const part=paint=>layer(160,80,38,40,paint);
    if(i!==1){
      const bull=i===2;
      return {body:part(()=>shoulders(bull)),chin:part(()=>lowerJaw(bull)),
        rest:part(()=>beastFace(bull,false)),alert:part(()=>beastFace(bull,true))};
    }
    return {
      tail:part(()=>tail(i)), body:part(()=>torso(i)), chin:part(()=>chin(i)),
      rest:part(()=>face(i,false)), alert:part(()=>face(i,true))
    };
  }
  function breath(i,x,y,t) {
    const [,,,bright,tint,,fire]=skins[i];
    const puff=.5+.5*sin(t*3+i*2);
    const length=round(15+puff*27);
    for (let k=0;k<length;k++) {
      const z=k/length;
      const lift=sin(k*.25+t*7)*z*3-z*z*7;
      const size=max(0,round((1-z)*(2+puff*2)+sin(t*13+k*.43)*.8));
      r(x-k,y+lift-size,1,2*size+1,fire);
      if (size>0) r(x-k,y+lift-size+1,1,size+1,tint);
      if (k<length*.55) r(x-k,y+lift,1,1,light);
    }
    for(let j=0;j<6;j++) {
      const p=(t*1.35+j*.167)%1;
      const dx=round(p*(21+length*.78));
      const dy=round((sin(j*11.7)-.8)*9*p);
      r(x-dx,y+dy,2,1, j%2?bright:light);
    }
    glow(x-15,y,16+puff*7,fire,.36);
  }
  function guardian(i,t,fx,hero) {
    const art=cache[i]||(cache[i]=sprites(i)), lane=lanes[i];
    const attack=fx?.fail&&fx.i===i, u=attack?fx.u:0;
    const ease=(a,b)=>{const v=min(1,max(0,(u-a)/(b-a)));return v*v*(3-2*v)};
    const sleep=round(sin(t*3+i*2));
    const wake=ease(.18,.29)-ease(.81,.99);
    const gape=ease(.23,.39)-ease(.535,.606);
    const reach=ease(.395,.54)-ease(.59,.76);
    const snap=ease(.54,.61)-ease(.61,.69);
    const gulp=ease(.68,.77)-ease(.77,.89);
    const shift=round(5*wake-30*reach);
    const lift=round(-3*wake+2*snap-4*gulp+(1-wake)*sleep);
    const up=lift-round(16*gape),down=lift+round(11*gape+3*gulp);
    const show=(key,x,y)=>c.drawImage(art[key],693+x,lane-40+y);
    if(art.tail)show('tail',0,0);
    show('body',round(-6*reach),round(sleep-wake*3));
    const x=731+shift,top=lane+up+6,base=lane+down+7;
    if(wake) {
      const [,skin,mid,rim]=[moss,skins[1],fur][i];
      const shoulder=761-round(6*reach);
      poly(skin,[x+17,lane-11+lift,shoulder,lane-16,shoulder+8,lane-6,
        shoulder+2,lane+4,shoulder-7,lane+8,x+17,base+4],ink);
      if(reach){
        poly(mid,[x+19,lane-10,shoulder,lane-14,shoulder+3,lane-8,
          shoulder-6,lane-2,x+16,base-1]);
        for(let j=0;j<3;j++){
          const a=shoulder-9-j*7,b=lane-11+j*3;
          if(a<x+22)continue;
          line(a,b,a+4,b+6,skin,2);
          line(a+1,b,a+5,b+1,rim);
          if(i===1)poly(honey,[a-2,b-2,a+1,b-8,a+4,b-3],ink);
        }
      }
      if(gulp)oval(x+26,base+1,8,round(4+gulp*5),skin);
      if(gape){
        const hinge=round((top+base)*.5);
        poly('#721739',[x-11,top,x+16,top-5,x+24,hinge,x+18,base,x-11,base],ink);
        oval(x+10,hinge,10,round(9*gape)+1,'#300f29');
        oval(x+2,base-2,12,3,'#c82056');
        line(x-8,base-3,x+3,base-4,'#ff7198',2);
      }
    }
    // Both jaws occlude the hero. Only draw the approach once, on this layer.
    if(attack&&u<.606){
      const pull=ease(.44,.606);
      const px=round(636+57*min(1,u/.45)+21*pull);
      const py=lane+round(12*ease(.385,.52)-5*ease(.54,.606));
      if(!pull)oval(px,lane,8,2,'#1a132e77');
      c.save();
      c.translate(px,py-12);
      c.rotate(pull*1.32);
      const size=1-.92*ease(.466,.606);
      c.scale(size,size);
      const victims=fx.victims||[{hero}];
      for(const v of victims){
        const spread=(v.offset||0)*(1-pull);
        drawHero(c,round(spread*12),12+round(spread*6),'right',true,t,v.hero);
        if(v.seat!=null)r(spread*12-4,-18+spread*6,9,2,H.colors[v.seat])
      }
      c.restore();
    }
    show('chin',shift,down);
    show(wake?'alert':'rest',shift,up);
    if(!wake){
      if(i===1)breath(i,728,lane+sleep,t);
      else for(let k=0;k<4;k++){
        const z=(t*.85+k/4)%1;
        const bx=716-z*25,by=lane+sleep-12*z*z+sin(k*5+t*3)*2;
        c.save();c.globalAlpha*=sin(PI*z)*.64;
        oval(round(bx),round(by),round(z*4)+1,round(z*3)+1,i===0?'#c1ff9b':'#ffd4b8');
        c.restore();
      }
    }
    if(snap){
      glow(x,lane,27,light,snap*.54);
      for(let k=0;k<11;k++){
        const a=k*PI/5.5,d=17+23*ease(.58,.69);
        line(x+cos(a)*d,lane+sin(a)*d*.75,x+cos(a)*(d+8*snap),lane+sin(a)*(d+8*snap)*.75,k%2?light:honey,2);
      }
    }
  }
  function stone(x,y,w,h,shade,face,top) {
    const k=round(h*.32);
    poly(shade,[x,y+k,x+3,y,x+w-4,y-1,x+w,y+2,x+w-1,y+h-1,x+2,y+h],ink);
    poly(face,[x+1,y+k,x+3,y+1,x+w-4,y,x+w-1,y+2,x+w-4,y+h-4,
      x+4,y+h-3,x+1,y+h-5]);
    line(x+3,y+1,x+w-4,y,top);
    r(x+2,y+k,2,2,top);
    r(x+w-6,y+h-5,2,1,shade);
  }
  function fern(x,y) {
    oval(x,y,7,3,'#15373488');
    for(let k=0;k<5;k++) {
      const dx=x+(k-2)*4,dy=y-2-rand(6);
      poly(k%2?'#307453':'#399458',[x,y,dx,dy,dx+3,dy+1,x+2,y+1],'#1a4d45');
      line(dx,dy,dx+2,dy,'#b5d958');
    }
  }
  function plaza() {
    r(593,0,367,270,'#436b3f');
    for(let i=0;i<480;i++) oval(593+rand(60),rand(270),3+rand(6),1+rand(3),
      ['#89b94d','#689740','#60913b','#467944'][rand(4)]);
    for(let y=0;y<270;y+=12) {
      if (abs(y-82)<20||abs(y-188)<22) continue;
      stone(589,y,12+rand(5),14,'#43344d','#786759','#c3a078');
    }
    for(let y=37;y<234;y++) {
      const bridge=min(abs(y-82),abs(y-188));
      const inset=max(0,7-min(234-y,y-37));
      const a=bridge<15 ? 593 : 604+inset+round(sin(y*.13)*2)+rand(3);
      const b=632-inset+round(sin(y*.15)*2)+rand(4);
      r(a-2,y,b-a+5,1,'#a56a42');
      r(a,y,b-a,1,'#e7af63');
      if (bridge>15) r(a+2,y,2,1,'#fed582');
    }
    for(let k=0;k<400;k++) r(606+rand(25),44+rand(184),1+rand(4),1,k%3?'#d89951':'#ffd981');
    for(const y of [82,188]) {
      for(let n=0;n<3;n++) {
        const x=593+n*5;
        r(x,y-12,4,24,'#cb874a');
        r(x,y-12,3,23,'#f3bd70');
        r(x+1,y-10,1,19,'#f9d086');
      }
    }
    for(let k=0;k<36;k++) {
      const x=594+rand(48),y=rand(270);
      if(y<39||y>239||(x<604&&abs(y-82)>20&&abs(y-188)>20)) fern(x,y);
    }
    for(let k=0;k<8;k++) {
      const x=599+rand(38),y=k%2?19+rand(16):248+rand(18);
      stone(x,y,8+rand(11),7+rand(8),'#374544','#7d8270','#bbbe85');
      fern(x+7,y+11);
    }
  }
  const rockColors=[
    ['#153742','#2b655a','#92b86b','#51805a','#cdff83','#62a552'],
    ['#38152c','#783340','#c06447','#a44536','#ffbc56','#df5e32'],
    ['#2b163c','#603972','#af77b5','#7f499f','#f6a6ff','#b269d7']
  ];
  function spire(i,x,y,w,h) {
    const [shade,face,edge,,shine,col]=rockColors[i];
    const u=x+rand(w*2)-w;
    oval(x,y+1,w+1,2,ink);
    poly(col,[x-w,y-2,x-w,y-h+6,u,y-h,x+w-1,y-h+5,x+w,y-2,x+1,y+1],ink);
    poly(shine,[x-w+1,y-3,x-w+1,y-h+6,u,y-h+2,x-1,y-h+7]);
    poly(face,[x+1,y-1,x+1,y-h+7,x+w-2,y-h+6,x+w-1,y-3]);
    line(u,y-h+2,x,y-h+6,light);
    line(x,y-1,x+w-1,y-3,shade);
    r(x-w+2,y-h+6,1,3,light);
    r(x,y-h+6,1,h-7,edge);
  }
  function den(i,y) {
    const [shade,face,edge,ground,shine,col]=rockColors[i];
    const rim=y-40;
    for(let dy=-40;dy<40;dy++) {
      const x=641+round(3*sin(dy*.2))+rand(3);
      r(x,y+dy,854-x,1,shade);
    }
    for(let x=635;x<854;x+=3) {
      const width=15+round(3*sin(x*.11))+rand(4);
      const v=max(0,(x-635)/48);
      r(x,y-width-3,3,width*2+7,face);
      r(x,y-width,3,width*2+1,ground);
      r(x,y-width,3,2,edge);
      if (v<1) r(x,y-width+1,3,width*2-1,'#eead5f'+Math.floor(255-240*v).toString(16).padStart(2,'0'));
    }
    for(let k=0;k<260;k++) {
      const x=643+rand(205),dy=rand(34)-17;
      r(x,y+dy,1+rand(6),1,k%2?'#ffe7a832':'#2210393a');
    }
    for(let k=0;k<9;k++) {
      const x=642+rand(185),dy=y+rand(8)+11;
      line(x,dy,x+6,dy-3,shade);
      line(x+6,dy-3,x+10,dy-2,shade);
    }
    // Thin veins run along the lower shelf, away from the crossing.
    for(let x=646;x<846;) {
      const length=rand(8)+3;
      const v=a=>round(31+3*sin(a*.2)+2*cos(a*.65));
      line(x,y+v(x),x+length,y+v(x+length),col,3);
      line(x+1,y+v(x)+1,x+length+1,y+v(x+length)+1,shine);
      x+=length;
    }
    for(let x=640;x<845;) {
      const w=10+rand(15);
      stone(x,rim+2+rand(5),w,10+rand(9),shade,face,edge);
      x+=w-1;
    }
    for(let x=639;x<840;x+=7+rand(13)) {
      const w=7+rand(10);
      stone(x,rim+12+rand(5),w,7+rand(5),shade,face,edge);
      if(rand(3)===0) stone(x,y+23+rand(6),w,7,shade,face,edge);
    }
    for(const x of [656,695,735,819,840]) {
      const h=13+rand(7);
      if(i!==1) {
        spire(i,x,rim+16,5,h);
        spire(i,x-7,rim+20,4,12);
        spire(i,x+6,rim+19,3,10);
        glow(x,rim+12,16,col,.35);
      } else {
        for(let k=-1;k<=1;k++) {
          const u=x+k*7,j=rim+18;
          stone(u-4,j-h+abs(k)*6,8,h-abs(k)*6,shade,face,edge);
          line(u-2,j-6,u+2,j-10,col);
          line(u-2,j-5,u-1,j-3,shine);
        }
        glow(x,rim+16,14,'#ff5219',.56);
      }
    }
    for(let k=0;k<38;k++) {
      const x=643+rand(207),dy=y+20+rand(20);
      if(k%3) r(x,dy,1+rand(2),1,col);
      else oval(x,dy,2+rand(3),1,face);
    }
    oval(782,y+11,67,18,'#180b2d85');
    oval(751,y+10,36,10,'#1608237c');
    oval(782,y+12,58,10,'#16082369');
  }
  const masonry=['#3a264a','#775372','#cb9584'];
  function coin(x,y) {
    r(x-2,y,5,3,'#a34926');
    r(x-2,y,5,2,honey);
    r(x-1,y-1,3,1,light);
    r(x+1,y+1,1,1,'#ffeb73');
  }
  function pile(x,y,w,h) {
    oval(x,y,w,4,'#27102f8a');
    for(let j=h;j>=0;j-=2) {
      const width=round((1-j/h)*w);
      for(let dx=-width;dx<=width;dx+=3) coin(x+dx+rand(2),y-j+rand(3));
    }
    for(let i=0;i<5;i++) {
      const dx=rand(w*2)-w,dy=y+rand(5);
      for(let k=0;k<rand(4);k++) coin(x+dx,dy-2*k);
    }
  }
  function pillar(x,y) {
    oval(x,y+2,16,6,'#2a163db5');
    stone(x-13,y-7,26,10,...masonry);
    stone(x-10,y-11,20,9,...masonry);
    for(let j=0;j<3;j++) {
      stone(x-8,y-21-j*11,16,12,...masonry);
      r(x-5,y-18-j*11,2,8,'#a77679');
      r(x+3,y-18-j*11,2,8,'#523654');
    }
    stone(x-12,y-49,24,11,...masonry);
    stone(x-10,y-53,20,7,...masonry);
    fern(x-9,y+1);
  }
  function treasury() {
    r(850,0,110,270,'#422642');
    for(let row=0;row<19;row++) {
      for(let x=845-(row%2)*11;x<960;x+=22) {
        const y=row*15;
        if (x<849) continue;
        stone(x,y,22,15,'#513044',row%2?'#96605d':'#865559','#bc8165');
      }
    }
    // A worn approach rises from the dens to the central dais.
    for(let y=44;y<229;y++) {
      const reach=888+max(0,49-abs(y-135));
      r(851,y,reach-851,1,'#d68451');
      r(855,y,reach-860,1,'#edaf62');
      if(y%12===1) r(855,y,reach-860,1,'#cd8959');
      r(863+rand(18),y,rand(5)+1,1,'#ffce72');
    }
    for(const y of lanes) {
      for(let j=0;j<3;j++) {
        const x=846+5*j;
        r(x,y-13,5,26,'#955355');
        r(x+1,y-13,4,25,'#ffbc6a');
        r(x+1,y-12,1,23,'#ffda8a');
      }
    }
    for(const y of [0,11,22,228,239,250,261]) {
      for(let x=848-(y%2)*6;x<960;x+=19) stone(x,y,19,12,...masonry);
    }
    for(let j=0;j<20;j++) stone(947,j*14,16,15,...masonry);
    for(const x of [861,942]) {
      pillar(x,36);
      pillar(x,270);
    }
    for(const y of [91,214]) pillar(929,y);
    for(let j=0;j<14;j++) fern(890+rand(52),rand(2)?42+rand(29):194+rand(35));
    for(const x of [897,921]) {
      poly('#8e2151',[x-8,2,x+7,2,x+7,28,x,36,x-8,28],ink);
      r(x-6,4,1,24,'#f3a14d'); r(x+5,4,1,24,'#f3a14d');
      poly(honey,[x,8,x+4,16,x,22,x-4,16]);
      poly('#ff6354',[x,12,x+2,16,x,18,x-2,16]);
    }
    for(const [rad,col] of [[44,ink],[42,'#9b5643'],[39,honey],[37,'#633557'],[34,'#9f5b56']])
      oval(915,144,rad,round(rad*.65),col);
    for(const [x,y,w,h] of [[911,78,19,12],[943,105,19,19],[943,161,20,15],
      [905,181,19,12],[933,215,20,14],[889,167,11,8]]) pile(x,y,w,h);
    for(let i=0;i<68;i++) coin(886+rand(70),77+rand(125));
  }
  function pot() {
    c.save();
    for(const s of [-1,1]) {
      oval(22*s,-2,9,11,ink);
      oval(22*s,-3,8,9,'#db7327');
      oval(22*s,-4,7,8,honey);
      oval(22*s,-3,5,6,wine);
      line(23*s,-11,27*s,-9,light);
    }
    poly('#443159',[-19,-12,19,-12,24,0,22,10,16,18,9,22,-9,22,-16,18,-22,10,-24,0],ink);
    oval(0,18,14,5,ink); oval(0,17,13,4,'#c56c2e');
    oval(0,16,13,3,honey);
    oval(0,3,22,16,'#a0471d');
    oval(-2,1,20,15,'#e7871b');
    oval(-5,-1,16,13,'#ffbf32');
    oval(-11,-1,6,8,'#ffe878');
    line(-16,0,-14,3,light,2);
    poly('#32635a',[-22,0,-11,4,0,5,12,4,22,0,21,9,12,14,0,16,-13,14,-21,9],wine);
    poly('#ffc541',[-22,2,-13,6,0,8,13,6,22,2,20,8,12,12,0,15,-12,12,-20,8],wine);
    line(-20,5,-12,8,light);
    line(-12,8,-1,10,light);
    poly('#ffc944',[0,0,9,8,0,17,-9,8],ink);
    poly('#f12b53',[0,3,5,8,0,13,-5,8],wine);
    poly('#ff9e9f',[0,4,0,9,-4,8]); star(-1,6,1,light);
    oval(0,-10,25,10,ink);
    oval(0,-10,24,9,'#cc6b27');
    oval(0,-12,24,8,honey);
    oval(0,-13,22,6,'#9c4729');
    line(-17,-7,-8,-6,light);
    for(let j=-36;j<-10;j+=2) {
      const w=round(min(19,(j+37)*1.4));
      for(let x=-w;x<=w;x+=4) coin(x+rand(3),j+rand(3));
    }
    for(const [x,y,col] of [[-11,-20,'#48faff'],[8,-24,'#ff4090'],[1,-32,'#a0ff87']]) {
      poly(col,[x-4,y-1,x-2,y-4,x+2,y-4,x+4,y-1,x,y+4],wine);
      line(x-2,y-3,x-1,y-3,light);
    }
    glow(0,-20,35,'#ffad23',.36);
    c.restore();
  }
  function landscape() {
    seed=37203;
    plaza();
    for(let x=636;x<853;x+=16) {
      stone(x,-4,17,17,...rockColors[0].slice(0,3));
      stone(x,255,18,18,...rockColors[2].slice(0,3));
    }
    lanes.forEach((y,i)=>den(i,y));
    treasury();
  }
  // The entire sequence is sampled from the booth clock. Both screens can
  // join mid-reveal without restarting a particle simulation or paying twice.
  const unit=v=>min(1,max(0,v));
  const smooth=v=>{v=unit(v);return v*v*(3-2*v)};
  const hop=v=>{v=unit(v);return 4*v*(1-v)};
  // Each arrival is also a note in the victory melody (sound.js).
  H.coinArrivals=Array.from({length:H.prize},(_,i)=>1.5+i*.756/(H.prize-1));
  H.crownAt=H.coinArrivals.at(-1)+.04;
  let vessel;
  function doubloon(x,y,turn){
    const w=round(5*abs(cos(turn)));
    c.save(); c.translate(round(x),round(y));
    oval(0,0,w+2,8,ink);
    oval(0,0,w+1,7,'#b85718');
    oval(-1,-1,w,6,honey);
    if(w>2){
      oval(-1,-1,w-1,5,'#e3831d');
      oval(-1,-1,w-2,4,'#ffca35');
      line(-1,-4,-1,1,light,2);
    }
    line(-w,-3,-round(w*.45),-6,light);
    r(-1,-7,2,1,light);
    c.restore();
  }
  function coronet(x,y){
    c.save(); c.translate(x,y);
    poly('#ca5923',[-12,-12,-6,-7,0,-16,6,-7,12,-12,9,0,-9,0],ink);
    poly(honey,[-10,-10,-5,-5,0,-14,5,-5,10,-10,8,-3,-8,-3]);
    r(-8,-3,17,2,light);
    poly('#ff3765',[0,-9,3,-6,0,-3,-3,-6],wine);
    r(-1,-7,2,2,light);
    for(const i of [-1,0,1])star(i*11,i?-12:-16,2,light);
    c.restore();
  }
  function treasure(t,fx,hero){
    if(!vessel)vessel=layer(72,70,36,40,pot);
    const won=fx?.win, age=won?max(0,fx.age):0;
    const approach=fx&&!fx.fail&&!won?smooth((fx.u-.84)/.16):0;
    const wind=hop(age/.22),jump=hop((age-.22)/.58),bounce=hop((age-.8)/.22);
    const flash=hop((age-.19)/.76);
    const x=914+round(2*wind*sin(63*age)), y=135+round(4*wind-19*jump-4*bounce);
    oval(914,155,29-round(jump*9),8-round(jump*3),'#290e318c');
    glow(x,y-11,56,'#ff971f',.22+.07*sin(t*3)+.22*approach+.36*flash);
    if(flash){
      c.save();c.globalAlpha*=.58*flash;
      for(let j=0;j<12;j++){
        const a=j*PI/6+age*.9,d=39+32*flash+(j%2)*11;
        poly(j%2?light:honey,[x,y-11,
          round(x+cos(a-.035)*d),round(y-11+sin(a-.035)*d),
          round(x+cos(a+.035)*d),round(y-11+sin(a+.035)*d)]);
      }
      c.restore();
    }
    c.drawImage(vessel,x-36,y-40);
    // A slow travelling reflection and a single tossing coin while idle.
    const shine=(t*.46)%1;
    if(shine<.35){
      const dx=round(-20+40*shine/.35);
      star(x+dx,y+8-round(abs(dx)*.29),round(3*sin(PI*shine/.35)),light);
    }
    for(let j=0;j<5;j++){
      const pulse=sin(t*3.2+5*j);
      if(pulse>.38)star(x+round(16*sin(j*4)),y-18-round(14*abs(cos(j*4))),round(3*pulse),light);
    }
    if(!won){
      const v=(t%3.7)/.92;
      if(v<1&&!approach){
        const lift=hop(v);
        c.save();c.globalAlpha*=min(1,lift*3);
        doubloon(x-8+16*v,y-26-25*lift,PI*4*v);
        c.restore();
      }
      return;
    }
    // The winner stays beside the pot. The last chime triggers a victory hop.
    const leap=hop((age-H.crownAt)/.4);
    const hy=151-round(leap*14);
    oval(870,151,9-round(3*leap),3,'#25113088');
    const winners=fx.wins||[{hero}];
    winners.forEach((v,i)=>{
      const px=870-i*22;
      drawHero(c,px,hy,age<H.crownAt?'right':'down',false,t,v.hero);
      if(v.seat!=null)r(px-6,hy+1,13,2,H.colors[v.seat])
    });
    for(let i=0;i<H.coinArrivals.length;i++){
      const fraction=i/(H.coinArrivals.length-1);
      const start=.23+fraction*.279,arrival=H.coinArrivals[i];
      const a=unit((age-start)/.48),b=unit(1+(age-arrival)/.37);
      if(age<start)continue;
      const angle=PI*(1.07+.86*fraction);
      const ax=895+55*cos(angle),ay=81+48*sin(angle);
      const from=109-19*hop((start-.22)/.58);
      const xx=914+(ax-914)*smooth(a)+(871-ax)*smooth(b);
      const yy=from+(ay-from)*smooth(a)-18*hop(a)+(hy-16-ay)*b*b;
      if(b<1){
        if(b>0){
          glow(xx,yy,14,honey,.46);
          star(round(xx+3*(ax-871)/40),round(yy-10*b),2,light);
        }
        doubloon(xx,yy,PI*(2*a+3*b));
      }else{
        const v=unit((age-arrival)/.18);
        if(v<1){
          glow(871,hy-16,21,honey,.56*(1-v));
          star(871+round((i%2?1:-1)*(6+9*v)),hy-16-round(16*v),round(4*(1-v)),light);
        }
      }
    }
    if(age>H.crownAt){
      const rise=smooth((age-H.crownAt)/.12);
      c.save();c.globalAlpha*=rise*(1-smooth((age-2.72)/.18));
      glow(870,hy-40,26,honey,.55);
      winners.forEach((_,i)=>coronet(870-i*22,hy-24-round(8*rise+4*leap)));
      c.restore();
    }
  }
  window.drawDragons = (ctx,t,fx,hero) => {
    c=ctx;
    if(!terrain) terrain=layer(367,270,-593,0,landscape);
    c.drawImage(terrain,593,0);
    c.save();
    c.beginPath(); c.rect(593,0,367,270); c.clip();
    const lanes=Array.isArray(fx)?fx:[];
    for(let i=0;i<3;i++) guardian(i,t,lanes.find(v=>v.i===i),hero);
    treasure(t,Array.isArray(fx)?lanes[0]:fx,hero);
    c.restore();
  };
})();
