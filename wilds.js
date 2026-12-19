// Hoardbound • Windmill Hollow and the three wild roads
(() => {
  let terrain, ctx, seed = 7101;
  const ink = '#201936', gold = '#ffc153', light = '#fff2aa', white = '#f4ffff';
  const sin = Math.sin, cos = Math.cos, round = Math.round;
  const roll = n => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * n);
  };
  const pick = colors => colors[roll(colors.length)];
  function box(x,y,w,h,c) {
    ctx.fillStyle = c;
    ctx.fillRect(round(x), round(y), round(w), round(h));
  }
  function dot(x,y,c) { box(x,y,1,1,c); }
  function line(x,y,a,b,c,w=1) {
    const n = Math.ceil(Math.max(Math.abs(a-x),Math.abs(b-y),1));
    for (let i=0; i<=n; i++) box(x+(a-x)*i/n, y+(b-y)*i/n, w,w,c);
  }
  function stroke(points,c,w=1) {
    for (let i=0; i<points.length-2; i+=2)
      line(points[i],points[i+1],points[i+2],points[i+3],c,w);
  }
  function oval(x,y,a,b,c) {
    for (let i=-b; i<=b; i++) {
      const d = round(a*Math.sqrt(1-i*i/(b*b)));
      box(x-d,y+i,2*d+1,1,c);
    }
  }
  const lights=new Map();
  function glow(x,y,w,c) {
    const key=c+'/'+w;
    let stamp=lights.get(key);
    if(!stamp){
      stamp=document.createElement('canvas');
      stamp.width=stamp.height=w*2+1;
      const previous=ctx;ctx=stamp.getContext('2d');
      oval(w,w,w,w,c+'12');
      oval(w,w,round(w*.63),round(w*.63),c+'22');
      oval(w,w,round(w*.32),round(w*.32),c+'32');
      ctx=previous;lights.set(key,stamp)
    }
    ctx.drawImage(stamp,round(x)-w,round(y)-w)
  }
  function spark(x,y,c=white) {
    box(x-1,y,3,1,c);
    box(x,y-2,1,5,c);
  }

  // A scalloped ground patch with flecks around the edges.
  function patch(x,y,w,h,c) {
    oval(x,y,w,h,c);
    for (let k=0;k<8;k++) {
      const a=k*.8;
      oval(x+cos(a)*w,y+sin(a)*h,1+roll(5),1+roll(3),c);
    }
  }
  function tuft(x,y,c,lit) {
    stroke([x-2,y-2,x,y,x+2,y-2],c);
    box(x,y-3,1,4,c);
    dot(x,y-3,lit);
    dot(x-2,y-2,lit);
  }
  function flowers(x,y,c=pick([light,'#ff8771','#f6ffe0'])) {
    for (let i=0; i<4; i++) {
      const u=x+roll(10)-5, v=y+roll(7)-3;
      tuft(u,v,'#20604a','#94dd4f');
      box(u-2,v-3,3,1,c);
      box(u-1,v-4,1,3,c);
      dot(u-1,v-3,'#ffab2f');
    }
  }
  function turf() {
    box(0,0,368,270,'#65b454');
    for (let i=0;i<350;i++)
      patch(roll(368),roll(270),8+roll(20),3+roll(12),
        pick(['#24805855','#28755138','#bde54455','#cbee5c57']));
    for (let i=0;i<760;i++)
      tuft(roll(368),roll(270),'#327c47','#b9dc47');
  }

  // Vertical cobbled courtyards at either end of the roads.
  function plaza(x,w) {
    for (let y=28; y<248; y++) {
      const a=x+sin(y*.053)*2;
      const d=round(w+sin(y*.11)*2-(Math.max(Math.abs(y-138)-90,0)*.5));
      box(a-d-3,y,2*d+5+roll(4),1,'#b9bd58');
      box(a-d,y,2*d+roll(4),1,'#d7aa58');
      box(a-d+3,y,2*d-5+roll(3),1,'#eac173');
    }
    for (let j=34; j<237; j+=5) {
      for (let i=x-w+roll(6); i<x+w; i+=7+roll(6)) {
        if (roll(6)<3) continue;
        const a=2+roll(3), b=1+roll(2);
        oval(i,j+1,a,b,'#c48b5059');
        oval(i,j,a,b,pick(['#f1d082','#edbf74','#dfae60']));
        box(i-a+1,j-b,2+roll(a),1,'#ffe6989c');
      }
    }
    for (let i=0;i<220;i++) {
      box(x-w+roll(w*2),31+roll(204),1+roll(2),1,pick(['#fff09d99','#a8624244']));
    }
  }

  // Slate walls, broken into columns, climb to meet the two bridge landings.
  function cliff() {
    for (let y=0; y<270; y++) {
      const land = Math.abs(y-82)<12 || Math.abs(y-188)<12;
      const p = land ? 368 : round(357+sin(y*.1)*2+sin(y*.35)*2);
      box(p-4,y,9,1,'#9c984a');
      box(p,y,12,1,ink);
      if (!land) {
        box(p,y,8,1,'#423456');
        box(p,y,5,1,'#705578');
        box(p,y,2,1,'#b28576');
        if (roll(5)===0) box(p+2,y,6,1,'#302840');
      } else {
        box(341,y,27,1,roll(6)?'#e9c072':'#dfb16a');
        box(345+roll(20),y,2,1,'#ffd993');
      }
    }
    for (let y=2;y<270;y+=4+roll(4)) {
      if (Math.abs(y-82)<14 || Math.abs(y-188)<14) continue;
      const x=354+round(sin(y*.1)*2);
      oval(x,y,3+roll(3),3,'#604c5c');
      oval(x-1,y-1,4,2,'#a28472');
      box(x-3,y-3,4,1,'#dac085');
      if (roll(2)) tuft(x-3,y+3,'#276552','#e1e763');
    }
  }

  function bank(y,h,a,b,c) {
    for (let u=-h; u<=h; u++) {
      const cut=Math.max(0,Math.abs(u)-h+12);
      const left=round(111+2*sin(u*.23)+roll(5)+cut);
      const right=round(316+3*cos(u*.13)+roll(4)-cut);
      const color=Math.abs(u)>h-5?a:Math.abs(u)>h-13?b:c;
      box(left,y+u,right-left,1,color);
    }
  }
  function ice() {
    bank(49,51,'#3e7794','#6fcad6','#bbf8ff');
    for (let k=0;k<46;k++)
      patch(126+roll(175),roll(85),4+roll(16),2+roll(7),pick(['#e7fcff','#94eef6','#98dcf5']));
    for (let i=0;i<3;i++) {
      const c=['#6299d7','#348dcd','#58cfe9'][i];
      const h=34-i*3;
      for (let j=-h;j<=h;j++) {
        const d=105-Math.abs(j)*.52-Math.max(0,Math.abs(j)-20)*1.7-i*3;
        const x=215-d+roll(4)+sin(j*.4)*4;
        box(x,54+j,d*2+roll(6),1,c);
      }
    }
    for (let k=0;k<58;k++) {
      const x=145+roll(132),y=31+roll(46);
      for (let i=0;i<roll(7)+2;i++) line(x+i,y,x+i-7,y+6,'#abfbff31');
      box(x+4,y,roll(8)+3,1,'#cdffff6e');
    }
    const cracks=[
      [125,40,142,43,148,38,165,44,169,42],[141,43,140,49,153,56],
      [175,25,183,36,199,41,191,46,202,50],[183,36,171,36,167,31],
      [251,26,249,38,241,41,245,48],[249,38,262,37,269,46,278,46],
      [307,57,292,54,288,61,272,64,277,74],[288,61,290,72],
      [246,80,245,72,232,66,222,69,215,61],[232,66,238,57],
      [155,80,161,69,179,67,185,62],[161,69,154,63]
    ];
    for (const shape of cracks) {
      stroke(shape,'#3488c5',2);
      stroke(shape,'#d2ffff');
    }
  }

  function marsh() {
    bank(216,48,'#175353','#313662','#402e67');
    for (let k=0;k<64;k++) {
      const x=131+roll(168),y=180+roll(88);
      patch(x,y,5+roll(16),2+roll(6),pick(['#512c74','#2a2a60','#343573','#22274e']));
      box(x-4,y,4+roll(14),1,'#9e67e055');
    }
    for (let i=0;i<35;i++) {
      const x=121+roll(188),y=187+roll(73);
      oval(x,y,6,2,'#8c8ef26e');
      oval(x,y,5,2,'#283456');
      oval(x-1,y-1,4,2,'#22877a');
      box(x-4,y-2,4,1,'#69d994');
      line(x,y-1,x+3,y-3,'#343363');
      if (i%4===0) {
        oval(x,y-3,2,1,'#ff86cc');
        box(x,y-5,1,3,'#ffdf96');
      }
    }
  }

  function road(x,i) {
    return 55+80*i+round(3*sin((x-100)*.059+i*.4)+1.5*sin(x*.09));
  }
  function track(i) {
    const colors=[
      ['#5bbeda','#81e7ef','#c0fdff','#f7fffa','#99eaf4'],
      ['#8d913f','#c4b044','#ffc45b','#ffe280','#eea449'],
      ['#63528f','#a16fbd','#d590b3','#ffcfb2','#c080b3']
    ][i];
    for (let x=83; x<344; x++) {
      const y=road(x,i);
      const w=8+round(sin(x*.2))+roll(2);
      const edge=Math.min(x-83,343-x);
      const fade=Math.max(0,Math.min(1,(edge-14)/25));
      ctx.globalAlpha=1-fade;
      box(x,y-w,1,2*w+1,'#eac173');
      ctx.globalAlpha=fade;
      box(x,y-w-3,1,2*w+7,colors[0]);
      box(x,y-w-1,1,2*w+3,colors[1]);
      box(x,y-w+1,1,2*w-1,colors[2]);
      box(x,y+roll(2*w)-w,1,1,colors[4]);
      if (!roll(2)) box(x,y-w+1,1,1,colors[3]);
      if (!roll(3)) box(x,y+w-1,1,1,colors[4]);
    }
    ctx.globalAlpha=1;
    for (let x=116; x<318; x+=6+roll(6)) {
      const y=road(x,i)+roll(10)-5;
      oval(x,y,3,1,colors[4]);
      box(x-2,y-1,4,1,colors[3]);
      box(x+3,y+3,2,1,colors[4]);
    }
    if (i===2) {
      for (let x=126;x<315;x+=11+roll(4)) {
        const y=road(x,i)+roll(5)-2;
        oval(x,y+1,5,3,'#824f91');
        oval(x,y,5,3,'#e5a6b8');
        box(x-3,y-2,5,1,'#ffe3bf');
      }
    }
  }

  function fir(x,y,h) {
    oval(x,y,round(h*.27),3,'#31527c66');
    box(x-2,y-h+4,5,h-3,ink);
    box(x-1,y-9,2,8,'#955365');
    for (let i=4;i>=0;i--) {
      const w=round(h*(.095+.035*i)), top=y-h+round(i*h*.16);
      for (let j=-w;j<=w;j++) {
        const p=Math.abs(j)/w;
        const a=top+round(p*h*.25), b=top+round((.34-p*.04)*h)+roll(3);
        box(x+j,a,1,b-a,ink);
        box(x+j,a+1,1,b-a-2,j<1?'#227697':'#1e4773');
        box(x+j,a,1,2+roll(3),'#6ca8de');
        box(x+j,a,1,1+roll(2),j<2?white:'#b8f6ff');
      }
    }
  }

  const green=['#163747','#195751','#24825a','#58b74f','#abdf51'];
  const jade=['#1b2440','#16434a','#156663','#1f9971','#6ac44c'];
  const autumn=['#662f46','#b94834','#ec7531','#ffae35','#ffdf68'];
  function leaves(x,y,w,p) {
    const h=round(w*.78);
    oval(x,y,w+1,h+1,p[0]);
    oval(x,y,w,h,p[1]);
    oval(x-1,y-2,w-1,h-1,p[2]);
    for (let j=0;j<w;j++) {
      const dx=roll(2*w-3)-w+1;
      const dy=round(h*Math.sqrt(1-dx*dx/(w*w)));
      const u=x+dx, v=y-dy+roll(4);
      oval(u,v,2,2,p[2]);
      box(u-1,v-2,3,2,p[3]);
      if (dx<=1) dot(u-1,v-2,p[4]);
      if (roll(3)===0) box(u,v+5,2,1,p[3]);
      if (j%2) {
        box(u-1,v+3,3,2,p[3]);
        dot(u,v+2,p[4]);
      }
    }
  }
  function tree(x,y,w,p=green) {
    oval(x,y,w,4,'#141d4166');
    for (const s of [-1,1]) {
      stroke([x-1,y-13,x+s*4-1,y-5,x+s*9-1,y-1],ink,3);
      stroke([x,y-13,x+s*4,y-4,x+s*9,y],'#9d5a42');
    }
    const h=round(w*1.6);
    box(x-4,y-h,9,h,ink);
    box(x-3,y-h,7,h-1,'#6d3b42');
    box(x-2,y-h,2,h-2,'#ab6643');
    for (let k=0;k<6;k++) box(x-3+roll(7),y-2-roll(h),1,roll(5)+1,'#442a39');
    leaves(x,y-h+8,w,p);
    leaves(x-round(.51*w),y-h+1,round(.67*w),p);
    leaves(x+round(.52*w),y-h,round(.72*w),p);
    leaves(x-1,y-h-round(.46*w),round(.75*w),p);
    if (p===jade) {
      for (let u of [x-w+2,x+w-3]) {
        const n=5+roll(8);
        box(u,y-h+9,1,n,'#165546');
        for (let k=1;k<n;k+=2) box(u+(k%4===1?0:-1),y-h+9+k,2,2,'#60b945');
      }
    }
  }

  // The large caps each have a cream underside, radial gills and a luminous rim.
  function mushroom(x,y,w,c) {
    const h=round(.58*w), v=y-w-h;
    oval(x,y,w,3,'#14153588');
    for (let j=0;j<w+h;j++) {
      const u=x+round(sin(j*.21)*w*.15), b=round(w*.2+j*j*.008);
      box(u-b,v+j,b*2+1,1,ink);
      box(u-b+1,v+j,b*2-1,1,'#925e9a');
      box(u-b+1,v+j,b,1,'#feafbc');
      dot(u-b+1,v+j,'#ffe2bd');
    }
    oval(x,v,w+1,round(h*.7)+1,ink);
    oval(x,v,w,round(h*.7),'#ff8eae');
    for (let i=-w+3;i<w-2;i+=3) line(x,v-1,x+i,v+round(h*.52*(1-i*i/(w*w))),'#99427b');
    for (let j=-w-1;j<=w+1;j++) {
      const depth=round(h*(1-Math.pow(Math.abs(j)/(w+1),2.2)));
      box(x+j,v-depth-2,1,depth+3,ink);
      if (depth<1) continue;
      box(x+j,v-depth-1,1,depth+1,c[0]);
      box(x+j,v-depth-1,1,Math.max(1,depth*.62),c[1]);
      box(x+j,v,1,1,c[2]);
      if (j<0) dot(x+j,v-depth-1,c[2]);
    }
    if (w>5) {
      for (let i=-w+4;i<w-2;i+=5) {
        const a=round((1-(i*i/(w*w)))*h);
        oval(x+i,v-a+roll(2)+1,1,1,'#ffedce');
      }
      glow(x,v+1,w,c[2]);
    }
  }
  const caps=[
    ['#922561','#f34777','#ffae79'],['#5734a3','#a764ff','#fe9fff'],
    ['#12649c','#1fc8da','#82ffdb']
  ];

  function woodlands() {
    // Living grove, then its snowy northern fringe.
    bank(135,44,'#153e46','#166351','#369451');
    for (let i=0;i<74;i++) {
      const x=119+roll(188), y=101+roll(74);
      patch(x,y,5+roll(10),2+roll(5),pick(['#0b51515c','#78c03d56','#3969433f']));
      tuft(x,y,'#1a5a3d','#afe64f');
    }
    marsh();
    ice();
    for (let x=99; x<337; x+=10+roll(7)) fir(x,12+roll(16),20+roll(22));
    for (let [x,y,h] of [[103,34,36],[128,43,39],[146,33,27],[170,34,39],[194,24,26],
      [241,35,42],[259,30,24],[285,41,38],[306,39,47],[327,28,26],
      [113,95,31],[133,91,22],[164,99,28],[188,91,20],[237,97,29],
      [267,94,20],[291,98,29],[310,92,23]]) fir(x,y,h);
    for (let i=0;i<3;i++) track(i);
    for (const [x,y,w] of [[117,118,11],[148,118,14],[176,116,10],[203,118,13],
      [237,117,12],[270,119,15],[301,117,11]])
      tree(x,y,w,x===176||x===237 ? green : jade);
    for (const [x,y,w] of [[108,181,10],[137,181,11],[169,179,9],[196,184,12],
      [225,180,10],[251,179,10],[286,184,13],[308,182,10]])
      tree(x,y,w,pick([green,jade]));
    for (let i=0;i<20;i++)
      flowers(115+roll(195),pick([119,155]),pick([light,'#ff9c51','#e592fa']));
    for (let x=118;x<318;x+=6+roll(10)) {
      mushroom(x,191+roll(8),4+roll(6),pick(caps));
      mushroom(x,254+roll(10),5+roll(8),pick(caps));
    }
    for (const [x,y,w,k] of [[121,195,12,1],[161,198,15,0],[185,201,8,2],[222,193,11,1],
      [260,194,15,1],[301,198,11,0],[133,260,13,2],[179,266,16,1],[213,251,9,0],
      [257,271,17,0],[298,257,14,1]])
      mushroom(x,y,w,caps[k]);
    for (let x=108;x<321;x+=8+roll(9)) leaves(x,267,7+roll(6),jade);
  }

  function windowPane(x,y) {
    box(x-1,y-2,7,9,ink);
    box(x,y-1,5,6,gold);
    box(x,y-1,4,3,light);
    box(x+2,y-1,1,6,'#b95a38');
    box(x,y+1,5,1,'#b95a38');
    box(x-2,y+5,9,1,'#734345');
  }
  function cottage(x,y,w,c) {
    const top=y-20;
    oval(x,y,w+3,4,'#38243666');
    box(x-w,top,2*w+1,21,ink);
    box(x-w+1,top,2*w-1,18,'#c78358');
    box(x-w+2,top,2*w-7,16,'#f9d286');
    box(x-w+2,top,2*w-7,5,'#d99762');
    box(x-w+2,top,2,17,'#813c37');
    box(x+w-4,top,2,17,'#813c37');
    for (let i=-w+2;i<w-2;i+=5) box(x+i,y-2,4,2,'#947671');
    windowPane(x-w+5,y-11);
    windowPane(x+w-10,y-11);
    box(x-5,y-11,11,12,ink);
    box(x-4,y-11,9,10,'#844034');
    box(x-3,y-10,4,9,'#ad5531');
    dot(x+2,y-6,gold);
    box(x-6,y,13,2,'#dca775');
    box(x-6,y+2,13,1,'#724d51');
    box(x+8,top-15,6,14,ink);
    box(x+9,top-14,4,12,'#a35343');
    box(x+7,top-16,8,3,'#512b39');
    for (let j=0;j<17;j++) {
      const d=w-6+Math.floor(j*.6);
      box(x-d-1,top-14+j,d*2+3,2,ink);
      box(x-d,top-14+j,d*2+1,1,c[j%4===3?0:j%4===0?2:1]);
      for (let u=-d+roll(5);u<d;u+=6+roll(4)) dot(x+u,top-14+j,c[0]);
    }
    for (let i=0;i<11;i++) {
      box(x-i,top-9+i,i*2+1,2,ink);
      if (i>2) box(x-i+2,top-9+i,2*i-3,2,'#ffe197');
    }
    stroke([x-11,top+1,x,top-10,x+11,top+1],'#9a472b',2);
    stroke([x-11,top,x,top-11,x+11,top],gold);
    windowPane(x-2,top-3);
  }
  function village() {
    for (const [x,y] of [[38,75],[37,151],[36,232],[91,36],[99,240],[22,95],[60,41],
      [10,161],[183,34],[345,242],[333,32],[359,114],[357,161]])
      flowers(x,y);
    for (const [x,y,w] of [[4,43,15],[49,36,12],[5,106,15],[10,176,13],[8,250,16],
      [100,257,12],[353,35,13],[339,268,14],[314,263,10]])
      tree(x,y,w,pick([autumn,green]));
    const red=['#8e3241','#d54c36','#ff9a42'];
    const blue=['#252a55','#3d5581','#528d9e'];
    cottage(76,39,17,red);
    cottage(15,138,17,red);
    cottage(14,217,16,blue);
    cottage(68,265,19,red);
    // Windmill tower and its conical copper roof.
    oval(23,72,21,4,'#27183270');
    for (let y=29;y<73;y++) {
      const w=10+Math.floor((y-29)/7);
      box(23-w,y,w*2+1,1,ink);
      box(24-w,y,w*2-1,1,'#b17563');
      box(25-w,y,w*2-7,1,'#f7d491');
      if (roll(2)) box(25-w+roll(w*2-9),y,3,1,'#d4925d');
    }
    box(6,49,35,4,ink);
    box(7,50,33,1,'#a55d32');
    for (let x=8;x<41;x+=5) box(x,45,1,6,ink);
    box(8,46,32,1,'#62353a');
    box(18,60,10,13,ink);
    box(19,60,8,12,'#8b4938');
    box(20,61,3,10,'#c46b32');
    dot(25,66,gold);
    windowPane(11,57);
    windowPane(29,57);
    for (let y=9;y<=31;y++) {
      const w=round((y-9)*.71);
      box(22-w,y,2*w+3,2,ink);
      box(23-w,y,2*w+1,1,'#a3303e');
      box(23-w,y,w+2,1,y%4?'#ee6434':'#ffab42');
    }
    for (const [x,y] of [[9,77],[27,81],[9,143],[26,153],[31,223],[83,232],[58,228]])
      flowers(x,y);
    for (let x=0;x<42;x+=9) leaves(x,267,8,green);
  }

  const lanterns=[[39,87],[39,168],[100,89],[100,176],[322,100],[322,167],[357,67],[357,203]];
  const eyes=[[148,107],[202,107],[270,108],[133,168],[222,168],[285,170]];
  function build() {
    terrain=document.createElement('canvas');
    terrain.width=368;
    terrain.height=270;
    ctx=terrain.getContext('2d');
    turf();
    plaza(68,29);
    plaza(339,17);
    cliff();
    woodlands();
    village();
    for (const [x,y] of lanterns) {
      oval(x,y,4,1,'#4a394d77');
      box(x-1,y-13,3,14,ink);
      box(x,y-11,1,11,'#8a443b');
      box(x-3,y-16,7,7,ink);
      box(x-4,y-17,9,2,ink);
      box(x-2,y-18,5,1,'#803b2f');
      box(x-2,y-15,5,5,'#fe7928');
      box(x-1,y-15,3,4,light);
    }
    for (const [x,y] of eyes) oval(x,y,6,4,'#10192e');
  }

  let rotor;
  function windmill(t) {
    if(!rotor){
      rotor=document.createElement('canvas');
      rotor.width=rotor.height=64;
      const previous=ctx;ctx=rotor.getContext('2d');
      ctx.translate(32,32);
      for(let i=0;i<4;i++){
        box(7,0,21,8,ink);box(8,1,19,6,'#ffebaf');
        for(let j=10;j<=25;j+=5)box(j,1,1,6,'#c57644');
        box(0,0,28,2,'#592d30');ctx.rotate(Math.PI/2)
      }
      ctx=previous
    }
    ctx.save();ctx.translate(24,33);ctx.rotate(t*.62);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(rotor,-32,-32);ctx.restore();
    oval(24,33,4,4,ink);
    oval(24,33,3,3,'#c05b32');
    box(23,31,2,2,gold);
  }
  function life(t) {
    windmill(t);
    for (const [x,y] of lanterns) glow(x,y-13,10+round(2*sin(x+t*5)),gold);
    for (const [x,y] of eyes) {
      for (const dx of [-3,2]) {
        const a=x+dx+round(sin(t+x));
        box(a,y-1,2,(x+t*7)%29<1?1:3,'#ffc837');
        dot(a,y-1,light);
      }
    }
    for (let i=0;i<5;i++) {
      const u=(i*.2+t*.28)%1;
      for (const [x,y] of [[26,101],[25,180],[79,229]])
        oval(x-4*u+sin(i+t),y-15*u,1+round(2*u),1+round(2*u),'#ffe8cc66');
    }
    for (let i=0;i<4;i++) {
      const x=(i*7+t*9)%149-8,y=17+sin(t+i)*6;
      box(x,y,3,1,ink);
      const v=y+round(sin(t*8+i));
      dot(x-1,v,ink);
      dot(x+3,v,ink);
    }
    for (let i=0;i<43;i++) {
      const x=110+(i*37)%205, a=sin(i*17+t*2.6);
      const y=(i*59+t*9)%92;
      dot(x+sin(t+i)*3,y,white);
      if (a>.92) spark(x,(i*31)%69+16);
      const u=x+sin(i+t*.9)*5, v=96+(i*47)%161+a*3;
      if (a<-.5) continue;
      const c=v<170?'#ffed66':'#85ffef';
      glow(u,v,4,c);
      dot(u,v,c);
      if (a>.94) spark(u,v,c);
    }
  }

  function event(fx,front) {
    if (!fx) return;
    const {i,u,fail}=fx;
    const x=215, y=55+i*80;
    const accent=[white,gold,'#ffafde'][i];
    if (!fail) {
      if (front) return;
      for (let j=0;j<14;j++) {
        const a=u-j*.01;
        if (a<=0) break;
        const px=109+212*a;
        const py=y+sin(a*70+j)*6;
        glow(px,py,5,accent);
        if (j%3) dot(px,py,accent);
        else spark(px,py,accent);
      }
      return;
    }
    if (u<.48) return;
    const phase=(u-.48)/.52;
    const rise=Math.min(1,phase*4);
    const open=rise*Math.min(1,(1-phase)*3);
    const r=round(15*open);
    if (!r) return;
    if (!front) {
      oval(x,y,r+3,round(r*.56)+2,accent);
      oval(x,y,r+1,round(r*.56)+1,ink);
      oval(x,y,r,round(r*.56),'#100e26');
    }
    if (i===0) {
      for (let j=0;j<11;j++) {
        const a=j*.57, dx=cos(a), dy=sin(a);
        if (!front) {
          const pts=[x+dx*r,y+dy*r*.4,x+dx*r*1.4-2,y+dy*r*.76,x+dx*r*2.1,y+dy*r];
          stroke(pts,'#235aab',2);
          stroke(pts,white);
        }
        if (front!==(dy>0)) continue;
        const px=x+dx*25*rise, py=y+dy*11-20*sin(Math.PI*phase);
        box(px,py,4,4,'#438dd0');
        box(px,py,3,3,white);
        line(px,py,px+dx*3,py-3,'#9bf9fc',2);
      }
    } else if (i===1) {
      for (const s of [-1,1]) {
        const base=y+(front?6:-5);
        const a=x+s*r, b=x+s*(r+5), end=x+s*(12-17*rise);
        const points=[a,base,b,base-6*open,x+s*(r-3),base-18*open,end,base-(front?11:22)*open];
        stroke(points,ink,5);
        stroke(points,'#77453c',4);
        stroke(points,'#c37b41',1);
        oval(end,base-(front?11:22)*open,3,2,'#7dcc35');
      }
    } else {
      const a=y+(front?1:-1)*round(7*open);
      oval(x,a,r,4,'#882149');
      oval(x,a-1,r,3,'#ff4482');
      for (let j=-r+3;j<r;j+=5) {
        const d=front?-1:1;
        box(x+j-1,a,3,2,white);
        line(x+j,a,x+j,a+d*(front?7:4)*open,light);
      }
    }
  }

  window.drawWilds = function(context,t=0,fx=null) {
    if (!terrain) build();
    ctx=context;
    ctx.save();
    ctx.drawImage(terrain,0,0);
    life(t);
    if(fx)for(const effect of fx)event(effect,false);
    ctx.restore();
  };
  window.wildsFront = function(context,t,fx) {
    if (!fx?.fail) return;
    ctx=context;
    ctx.save();
    event(fx,true);
    ctx.restore();
  };
})();
