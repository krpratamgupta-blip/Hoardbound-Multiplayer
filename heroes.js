// Hand-drawn sprite masks. Pair rows start at the centre seam and run outwards.
// The outlines use the same dark plum on the trail and on the character cards.
(() => {
  const colors = {
    '#': '#20162d', n: '#352444', N: '#503556', W: '#fffdf1',
    l: '#fff4a3', y: '#ffd444', g: '#ee9424', a: '#b85423', b: '#763228',
    r: '#ff5643', R: '#d3293c', d: '#8b2040', p: '#ff9370',
    F: '#ffe6ae', f: '#ffc178', h: '#ea8257', H: '#ac4e41', B: '#612b33',
    I: '#edfaff', i: '#c6dfed', s: '#8ba0bf', S: '#535d86', k: '#333756',
    C: '#8affdf', c: '#29dbc1', t: '#158481', T: '#124954',
    L: '#ceff71', G: '#84de4d', m: '#42b55e', M: '#218053', j: '#165049',
    U: '#fff2d0', u: '#ffc54c', o: '#ff8834', O: '#db481d', e: '#94311e',
    A: '#ffd6ff', V: '#d899ff', v: '#9d62e5', z: '#603dad', Z: '#382274',
    D: '#241945', P: '#ff72a5',
  };

  function brush(ctx) {
    function paint(color, x, y, w = 1, h = 1) {
      ctx.fillStyle = colors[color];
      ctx.fillRect(x, y, w, h);
    }

    function mask(x, y, lines, pair = false) {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        for (let j = 0; j < line.length;) {
          let end = j + 1;
          while (line[end] === line[j]) end++;
          if (line[j] !== '.') {
            paint(line[j], x + j, y + i, end - j);
            if (pair) paint(line[j], x - end, y + i, end - j);
          }
          j = end;
        }
      }
    }
    const pair = (y, lines) => mask(24, y, lines, true);
    return { paint, mask, pair };
  }

  function knight({ paint, mask, pair }, blink, phase) {
    // Mantle over fluted pauldrons.
    paint('k', 15, 34, 18, 12);
    pair(32, [
      '...........####',
      '.......####Rrrd#',
      '......#dRRrrrrRd##',
      '.....#dRRrrpRRRdyg##',
      '....#dRRrppRRRdyglii##',
      '...#dRRrrrRRRdgliIWIis#',
      '..#dRRrrRRRddgliIWIiisS#',
      '.#dRRrrRRdd#gliIIiiissS#',
      '#dRRRrrRd##SylIIiisssSk#',
      'RRRrrRd##ssSgyiissSSSk#',
      'rrRRd##ssiiSgyssSSkkk##',
      'RRdd#SsiiiiSggSSkk##gyg#',
      'd##k#SiIIiiskg###gyyllg#',
      '#kkk#siiiissk#gyyllggSS#',
      'Skkk#sissssk#gylggSSkkk#',
      'Skkk#ssssSk##ggSSkkk#kk#',
    ]);
    pair(39, ['##', 'yl#', 'clg#', 'tcg#', 'gy#', 'g#', '#']);
    mask(18 + phase, 0, [
      '......############',
      '....##lyyyyyyyyggg##',
      '...#lyyllllggggyyyyg##',
      '..#lyylllgggaaaggyyyyg#',
      '.#lyyygggaaabb#aagggyyg#',
      '#lyygaabbbb###.##aagggyg#',
      '#yyga##RRrrrd#...##aggyg#',
      '#yg##drppprrrd#....#aggg#',
      '#g#drpprrRRrrd#....#agag#',
      '#a#rprrRRddRRd#....#aa#aa#',
      '.#rprrRd##ddRd#.....##.#a#',
      '.#rrRRd#..#dd#.........##',
      '.#rRRd#....##',
    ]);
    // Open helm with a gilded nasal ridge and a sapphire.
    paint('#', 22, 4, 8, 5);
    paint('R', 23, 5, 6, 4);
    paint('r', 24, 5, 3, 4);
    pair(6, [
      '###',
      'lya####',
      'lygaIII###',
      'lygaiiiiII##',
      'lygaiiiiiIII#',
      'lygaiiiiiiIIis#',
      'lygaiissiiiiiss#',
      'lygassssiiiiiss#',
      'lygasSSSSssssssS#',
      'lygggggggggggggg#',
      'yyyylyyyyyyyyygg#',
      'ylggggggggggggga#',
      'gaBBBBBBBBBBBBbS#',
      'aBhhBBHBBBhhHBis#',
      'hhfffhhhhffffBiis#',
      'ffffffffffhfhBisS#',
      'fffffffBBBHhhBssS#',
      'fffBBBBfhfffhBigg#',
      'fffHffffffffhBgyla#',
      'ffffffffffffhBycgg#',
      'ffffffffffffhBgyga#',
      'ffffffffffffhBisa#',
      'ffffffffffffhBisS#',
      'fffffffffppphBisS#',
      'ffffffffpppphBis#',
      'ffffffffffhhBiss#',
      'ffffffffffhBissS#',
      'fffffffhhhBissS#',
      'fffffhhhBBissS#',
      'hhhhhhBB##ssS#',
      'BBBBBB##..###',
      '######',
    ]);
    mask(9, 10, ['....III', '...IIWW', '..IIWW', '.IIWWI', '.IWII']);
    mask(32, 9, ['ss', 'iss', 'iiss', 'iisss', 'sisss', 'ssssS']);
    mask(21, 14, ['..ll', '.lyyg', 'lyCCyg', 'lyctyg', '.gyyg', '..ga']);
    mask(17, 19, ['BBBBH..B', '.BHHH.BB', '..HH']);
    mask(20, 30, ['..HH...B', '.BBBBBB', '..BUUB', '...HH']);
    paint('F', 22, 28, 2);
    paint('H', 23, 29, 2);
    for (const x of [15, 28]) {
      mask(x, 24, blink ? ['....', '....', '####', '#..#'] :
        ['####', '#W##', '#W##', '#ct#', '.##']);
    }
    paint('H', 14, 29);
    paint('H', 17, 30);
    paint('H', 32, 30);
    paint('H', 34, 29);
  }

  function ranger({ paint, mask, pair }, blink, phase) {
    // Birch longbow and green mantle.
    mask(1, 16 + phase, [
      '...##', '..#ly#', '..#yg#', '..#gg#', '.#gag#', '.#uyg#',
      '.#yog#', '#lyga#', '#lyga#', '#uoa#', '#uoa#', '#uoa#',
      '#uoa#', '#uoga#', '#uoga#', '#uoga#', '#uogg#', '#uogg#',
      '.#uogg#', '.#uogg#', '.#uogg#', '..#uogg#', '..#uogg#',
    ]);
    pair(30, [
      '.......########',
      '......#jMMMMMmm##',
      '.....#jMMmmGGmmM#',
      '....#jMmmGGLGmmMM#',
      '...#jMmmGGGGmmmMj#',
      '..#jMmGGGGmmmmMMj##',
      '.#jMmGGGmmmmmMMjjmg#',
      '#jMmGGGGmmMMjjjMmgag#',
      'jMmGGGmmmMMjjMMmmayg#',
      'MmGGmmmMMjjMMmmmglyga#',
      'GGmmMMjjjMmmmmMglygMM#',
      'mmmMjjMmmmmMMgalygmMM#',
      'MMjMmmmmmMMgalygmmmMMj#',
      'jjMmmMMMgalygMMmmmmMMj#',
      'MggaagglyygMjmMGmMMMj##',
      'ylyyyggajjjjmMGmmmMM#B#',
      'gagjjjjjjjjmMGmmmMMj#BB#',
      'jMMMMMMmmmMGmmmMMjj#BBB#',
    ]);
    pair(34, ['jjjj', 'jMMj', 'MmMM', 'mGGm', 'GLGm', 'GGmM']);
    mask(19, 39, [
      '...#####', '..#lyyyg#', '.#lylygg#', '.#yygaga#',
      '..#yga#a#', '...#ya##', '..#aga#', '..#gg#', '..#a#',
    ]);
    paint('#', 14, 6, 20, 6);
    paint('G', 15, 7, 18, 6);
    pair(1, [
      '..................##',
      '................##o#',
      '..............##UooB#',
      '.............#uUIpoB#',
      '............#uUFpHoB#',
      '#############oFppHoB#',
      'LLLLGGGmmMMj#oFppHoB#',
      'LLGGGGGGGmmm#oFpHHoB#',
      'GGGGGGGmmmmMM#opHHoB#',
      'LGGGGGmmmmmMMj#pHooB#',
      'GGGGGmmmmMMMMMj#ooe#',
      'GGGGmmmMMMMjjjj#ooe#',
      'GGmmmmMMjjjooue#oe#',
      'mmMMjjjooooooue#e#',
      'jjjjjooooooooue#M#',
      'joooooooooouuoe#M#',
      'ooooooooouuuooe#M#',
      'oooouooooouoooe#M#',
      'ooouuoeBBBooooe#M#',
      'ooouuoBeeeeoooe#Mj#',
      'ooouuoooouuUUUoBjj#',
      'ooouuooooouUUUUBj#',
      'ooouuoooooUUUUUB#',
      'oooouooooUUUUUB#',
      'ouuuooooUUUUUUUU#',
      'uuUUuuUUUUUUUUU#',
      'UUUUUUUUUUUUUF#',
      'UUUUUUUUUUUFFB#',
      'UUUUUUUUUUFFB#',
      'UUUUUUUUFFFB#',
      'UUUUUUUFFBB#',
      'UUUUUFFBB##',
      'FFFFFBB##',
      'BBBBB##',
      '#####',
    ]);
    mask(10, 10, ['....LLG', '...LLG', '..LGG', '.GG']);
    mask(32, 12, ['..#yy#', '.#lyga#', '#lylyy#', '.#gyga#', '..#a##']);
    mask(21, 25, ['.####', '##B###', '.####', '..##', 'B.##.B', '.BBBB']);
    paint('W', 22, 26);
    for (const x of [15, 28]) {
      mask(x, 21, blink ? ['.....', '.###', '#...#'] :
        ['#####', '#WW##', '#W###', '#LGm#', '.###']);
    }
    mask(11, 26, ['PPp', '.p']);
    mask(34, 26, ['pPP', '.p']);
    mask(10, 34, ['#', 'j#', 'Mj#', 'mMj#', 'mmMj#']);
  }

  function mage({ paint, mask, pair }, blink, phase) {
    // Purple velvet robes and silver curls.
    paint('D', 13, 31, 22, 17);
    pair(31, [
      '..........#####',
      '.......###zzvZ#',
      '......#DZzvvvZ##',
      '.....#DZzvvvzZz#',
      '....#DZzvvzzZzv#',
      '...#DZzvvzzZzvzZ##',
      '..#DZzvvzzZzvvzZza#',
      '.#DZzvvzzZzvvzZzayg#',
      '#DZzvvzzZzvvzZzgyzg#',
      'DZzvvzzZzvvzZzgyzZZD#',
      'ZzvvzzZzvvzZzgyzZZzZ#',
      'zvvzzZzvvzZzgyzZZzzZD#',
      'vvzzZzvvzZzgyzZZzzzZD#',
      'vzzZzvvzZzgyzZZzzzzZD#',
      'zzZzvvzZzgyzZZzzzzZZD#',
      'gZzvvzZzgyzZZzzzZZZZD#',
      'gzvvzZzgyzZZzzzZZZZZD#',
    ]);
    pair(14, [
      '###############',
      'iiiWIIWIIIsssSS#',
      'IIIIWWIIIIisssS#',
      'iIIIWWWIIIIiiiSS#',
      'siIIWWIIIIIiiiSS#',
      'siIIWIIiiIIIiiiSS#',
      'HsiIIWIIiiiIIiiSS#',
      'hHsiiIIIiisiIIiiS#',
      'hhHssiiIIIIsiIiiS#',
      'hhhHHssiissBsiiiS#',
      'hhhhhhhhHhHBsiiS#',
      'hhhhhhhhhhHBsiiS#',
      'hhfhhhhhhfhBsiiS#',
      'hhhhhhhhhhhBiiisS#',
      'hhhhhhhhhphBiiisS#',
      'hhhhhhhhpphBiiisS#',
      'hhhhhhhhhhBsiiisS#',
      'hhhhhhhhhHBsiiisS#',
      'hhhhhhhhHB#siIIis#',
      'hhhhhhHHB#DsiiIIis#',
      'hhhhHHBB#D#SsiiiiS#',
      'HHHHBB##...#SSiisS#',
      'BBBB##......#sssiS#',
      '####.........##ss#',
      '.............#is#',
      '............#ii#',
      '.............##',
    ]);
    mask(20, 19, ['iiIIIIii', 'ssiIIIii', '.ssiIIIii', '...siIIii', '....siiiis', '.....sssss']);
    mask(17, 22, ['BB', '..BB']);
    mask(27, 22, ['..BB', 'BB']);
    for (const x of [15, 28]) {
      mask(x, 24, blink ? ['....', '....', '####'] :
        ['####', '#W##', '#Wz#', '#Vv#', '.##']);
    }
    paint('#', 14, 24);
    paint('#', 32, 24);
    mask(20, 29, ['...ff', '...H..B', '.BBBBB', '..BPPB', '...BB']);
    // Crooked hat, broad curled brim and the north star.
    mask(10, 0, [
      '...........###########',
      '.........##zvvvvvvvvvz##',
      '.......##zvVVvvvzzzzzzvz#',
      '......#zvVvvvzzzzZZZZZZzz#',
      '.....#zvVvvzzzZZZDDD####ZZ#',
      '....#zvVvvzZlyZZZDDD#...###',
      '....#vvvvzZlylyZZZZD#',
      '...#zvvvzzZZygZZZZZZD#',
      '..#zvvvzzZZZZZZZZZZZD#',
      '..#zvvzzZZZZZZDZZZDDDD#',
      '.#zzZZZZZZDDDDDDDDDDDD#',
      '.#gggyyyyyyyyyyyyygggg#',
      '#gyylllllyyyyyyyyggggaa#',
      '#ggaaaaaaaaaaaaaaaaabbb#',
    ]);
    pair(13, [
      'ZZZZZzzzzzzzzzzzz#####',
      'zzzzzzvvvvvvvVVvvvzzzzz#',
      'vvvvvvvvzzzzzzzzzZZZZzz#',
      'zzzzzzzZZZZZZZZZZZDDDD#',
      'ZZZZZZDDDDDDDDDDDDDD##',
      'DDDDDD###########',
      '######',
    ]);
    mask(28, 9, ['...l', '..lyy', '.lyllg', 'llyWlyg', '.gylyg', '..gyg', '...a']);
    paint('V', 17, 8);
    paint('V', 27, 4);
    paint('W', 21, 6);
    paint('y', 37, 5, 1, 3 + phase);
    mask(35, 7 + phase, ['..y', '.yly', 'lyWly', '.gyg', '..g']);
    mask(20, 36, [
      '...##', '..#ly#', '.#lCCy#', '#lyWCcy#', '#gyCctg#', '.#gyyg#', '..#ga#', '...##',
    ]);
    paint('b', 4, 46, 2, 2);
    paint('#', 3, 46, 1, 2);
    paint('#', 6, 46, 1, 2);
    mask(0, 23 + phase, [
      '....##', '...#CC#', '..#CWcc#', '.##WCcc##', '#y#CCct#y#',
      '#lg#ct#gl#', '#gyg##gyg#', '.#gyyyag#', '..#agga#', '...#ly#',
      '...#ga#', '...#ob#', '...#ob#', '...#ob#', '...#ob#', '...#ob#',
      '...#ob#', '...#ob#', '...#ob#', '...#ob#', '...#ob#', '...#ob#',
      '...#ob#', '...#ob#',
    ]);
  }

  function frog({ paint, mask, pair }, blink, phase) {
    // A little brocade jacket, a rolled silk scarf and a ruby pin.
    paint('b', 10, 31, 28, 16);
    pair(31, [
      '...........######',
      '.........##ouuooO#',
      '........#eOouuuoO#',
      '.....###eOOoouuoO#',
      '....#yoOeOOoouuoO#',
      '...#lyoOeOOoouooO##',
      '..#lygoOeOOoouooOgy#',
      '.#lygoOOeoouuuoOegyg#',
      '#lygoOOoouuuooOealyg#',
      'uooOOoouuuuooOeayggM#',
      'uOoooouuuoooOeaygMMmM#',
      'oooooooOOOeeayggMmmMM#',
      'OOOOOOOeeayggMMmmgmMM#',
      'eeeeeeayggMmmmmmgymMM#',
      'aggyyggMmmmmmmmgygmMj#',
      'yyggMmmmmmmmmmmmmMMMj#',
      'ggMMmmmmmmmmmmmmmMMjj#',
    ]);
    mask(31 + phase, 36, [
      '....#######', '...#uooOeOo#', '..#uooOeOuo#', '.#uooOeOuoO#',
      '.#ooOeOuuuO#', '#ooOeOouuuO#', '#oOe#OouuuO#', '#OOe#OouuuO#',
      '#Oe#eOouuuO#', '#Oe#eOouuoO#', '#e#eOouuooO#', '##eOouuoooO#',
    ]);
    // Bulging eyes sit above a very wide smile.
    paint('G', 17, 10, 14, 5);
    pair(8, [
      '.........######',
      '.......##LLGGGG##',
      '......#LLLGGGGGGG#',
      '.....#LLGGGGGGGGGm#',
      '....#LLGGGGGGGGGGGm#',
      'GGGGLGGGGGGGGGGGGGm#',
      'LLLGGGGGGGGGGGGGGGm#',
      'GGGGGGGGGGGGGGGGGGm#',
      'GGGGGGGGGGGGGGGGGGm#',
      'GGGGGGGGGGGGGGGGGGm##',
      'GGGGGGGGGGGGGGGGGGGmm#',
      'GGGGGGGGGGGGGGGGGGGGm#',
      'GGGGGGGGGGGGGGGGGGGGm#',
      'GGGGGGGGGGGGGGGGGGGGmM#',
      'GGGGGGGGGGGGGGGGGGGmmM#',
      'GGGGGGGGGGGGGpppppGmmM#',
      'GGGGGGGGGGGGpppppppmmM#',
      'GGGGGGGGGGGGGpppppmmMM#',
      'GGGGGGGGGGGGGGGGmmmMM#',
      'LLLLLLLLLLLLLLLLmmMM#',
      'UUUUUUUUUUUUUUUFFMM#',
      'UUUUUUUUUUUUUUFFFMM#',
      'UUUUUUUUUUUUUFFFFM#',
      'UUUUUUUUUUUFFFFMM#',
      'UUUUUUUUUFFFFMM##',
      'UUUUUUFFFFMM###',
      'FFFFFFFMM###',
      'MMMMMM###',
      '######',
    ]);
    pair(21, [
      '..j',
      '..j',
      '',
      '...........j',
      '.........###',
      '......###',
      '######',
    ]);
    mask(4, 19, ['.L', 'L', '..L']);
    mask(39, 20, ['m..m', '..m']);
    for (const x of [7, 31]) {
      mask(x, 11, blink ? [
        '', '', '', '', '', '...####', '..######', '.##....##', '.#......#',
      ] : [
        '...####', '..#UUUU#', '.#U####U#', '#U######U#', '#U#WW###U#',
        '#U#WW###U#', '#U####t#U#', '#U#tttc#U#', '.#U####U#', '..#UUUU#', '...mmmm',
      ]);
    }
    pair(0, [
      '#', 'y#', 'ly#....##', 'ly#...#ly#', 'lyy#..#yg#',
      'lyyg##yg#', 'lyyyggyg#', 'yyyyyyyg#', 'ggggggga#', 'lyyyyyya#',
      'gggggga#', '#######',
    ]);
    mask(21, 5, ['..gg', '.grrg', 'glWrRg', '.gRRg', '..gg']);
    mask(14, 4, ['ly', '.y']);
    paint('W', 22, 4);
  }

  const portraits = [knight, ranger, mage, frog];
  window.drawPortrait = function drawPortrait(ctx, hero, t = 0) {
    ctx.save();
    const clock = t + hero * 0.57;
    const phase = Math.sin(clock * 3.1) > 0.2 ? 1 : 0;
    const art = brush(ctx);
    portraits[hero](art, clock % 4.1 > 3.97, phase);
    const glint = (clock * 1.2) % 3;
    if (glint < 0.45) {
      const [x, y] = [[19, 16], [34, 14], [31, 12], [19, 8]][hero];
      const r = glint > 0.12 && glint < 0.3 ? 2 : 1;
      art.paint('l', x - r, y, 1 + r * 2);
      art.paint('l', x, y - r, 1, 1 + r * 2);
      art.paint('W', x, y);
    }
    ctx.restore();
  };

  // Trail sprites. Every head shares a chin line at row 17. Profile
  // and rear masks replace the face but keep the silhouette of the hat.
  const heads = [
    [
      '.......######',
      '......#lyyygg#',
      '.....#lygaagyg#',
      '.....#yg###.ag#',
      '....###yga##.#',
      '..##IIlygiis##',
      '.#IIWilygiiiss#',
      '.#IWiilygiiiss#',
      '#IiiislygsisssS#',
      '#lyyyylcyyyyyga#',
      '#ggBBBBBBBBBBga#',
      '#iBhfffffffhhBs#',
      '#gBf##ffff##hBg#',
      '#yBf#cffffc#hBy#',
      '#iBppffffffppBs#',
      '.#iBhffBBffhBs#',
      '..#sBhhhhhhBs#',
      '...###BBBB###',
    ],
    [
      '#..............#',
      '#o#..........#o#',
      '#uo#........#ou#',
      '#upo########opu#',
      '#up#LLGGmmMM#pu#',
      '#po#GGGmmMMj#op#',
      '#o#GGmmmMMjgy#o#',
      '.#GmmMMMMjgyyM#',
      '.#mMjjjooooegM#',
      '.#jooouuoooouj#',
      '.#ooooUUooooou#',
      '#Uoo##uuuu##ooU#',
      '#UUo#GuuuuG#oUU#',
      '.#Upuu####uupU#',
      '.#UUUUU##UUUUU#',
      '..#UUUBUUBUUU#',
      '...#UUUUUUFU#',
      '....##FFFF##',
    ],
    [
      '.......#######',
      '......#vVvvzzz#',
      '.....#vVvzZZ#z#',
      '....#vvzZyZZ#.y',
      '...#vvzZlylZD#l',
      '...#vzZZZyZZD#',
      '..#ggylyyyygg#',
      '.#zvvvzzzzzyzz#',
      '#vzzZZZZZZZZZZZ#',
      '.#DDDDDDDDDDDD#',
      '.#iIIsiiIIiisS#',
      '.#iIhHHsiihhIs#',
      '.#iI##hhhh##Is#',
      '.#si#VhhhhV#is#',
      '.#iIpphhhhppIi#',
      '#iIishhBBhhsiIi#',
      '#iiis#hhhh#Siii#',
      '.#s##.####.##s#',
    ],
    [
      '',
      '.......##',
      '....#..yl..#',
      '....#y#ly#y#',
      '....#lyrryg#',
      '..###yyyggg###',
      '.#LLG######LGm#',
      '#LG##GGGGGG##Gm#',
      '#G#WU#GGGG#UW#m#',
      '#G#W##GGGG##W#m#',
      '#G#t##GGGG##t#m#',
      '#GGmmGmGGmGmmGm#',
      '#GpppGGGGGGpppm#',
      '#GGBBBBBBBBBBGm#',
      '.#LUUUUUUUUUFm#',
      '..#UUUUUUUUFm#',
      '...#FFFFFFFm#',
      '....########',
    ],
  ];
  const profile = [
    [
      '#issS##BBBBBBga#',
      '#ssS#ii#hffffhB#',
      '#SS#lygs#fff##B#',
      '#SS#ygas#fff#cB#',
      '#SSS#iss#fffppB#',
      '.#SS#ssS#fffhh#',
      '..#S#ss#hhhhh#',
      '...####BBBB##',
    ],
    [
      '.#GmmMMjjooouu#',
      '.#mmmMjooooooo#',
      '.#mMMjouooooou#',
      '#mMMjoouuu##ooU#',
      '#MMjooouUU#GUUU#',
      '.#joouuUpUUU###',
      '.#joUUUUUUUUUB#',
      '..#oUUUUUUUUB#',
      '...#oUUUUFFF#',
      '....##FFFF##',
    ],
    [
      '.#ssiiIIiIIiiS#',
      '.#siiIIIsHssih#',
      '.#siIIishhh##h#',
      '.#siiIishhh#Vh#',
      '.#siIIiishhpph#',
      '#siiIIishhhhhB#.',
      '#ssiiIi#hhhhB##',
      '.#ss##.#######',
    ],
    [
      '.#LLG######LGm#',
      '#LGGGGGGGGG##Gm#',
      '#GGGmmGGGG#WU#m#',
      '#GGmGGGGGG#W##m#',
      '#GGGGGGGGG#t##m#',
      '#mGGGGGGGGGmmGm#',
      '#mGGGGpppGGGGjm#',
      '#mmGGGGBBBBBBBm#',
      '.#mmGGGUUUUUFm#',
      '..#mmGUUUUUFm#',
      '...#mmFFFFFm#',
      '....########',
    ],
  ];
  const rear = [
    [
      '#iisssSSSSssssa#',
      '#iisssssssssssS#',
      '#gsSssssssssSSg#',
      '#ysSSsssssSSSSy#',
      '#ssSSSSSSSSSSSs#',
      '.#SSSSSSSSSSSS#',
      '..#kkkkkkkkkk#',
      '...##########',
    ],
    [
      '#o#GGmmMMMMMm#o#',
      '.#GmmMMMMMMmmM#',
      '.#GmmMMMMMMmmM#',
      '.#mGGmmmMMMMMj#',
      '.#mGGGmmmMMMMj#',
      '#mmGGGmmmMMMMMj#',
      '#MmGGmmmMMMMMMj#',
      '.#MmmmmMMMMMMj#',
      '.#MMmmMMMMMjjj#',
      '..#MMMMMjjjjj#',
      '...#MMjjjjjj#',
      '....########',
    ],
    [
      '.#sssiIiIiIiss#',
      '.#siiiIIIiiiis#',
      '.#siiiiiIiiiis#',
      '.#iiissiiissis#',
      '.#iissiissiisi#',
      '#iIissiIssiIsiI#',
      '#iiiissiiisSiii#',
      '.#ss##ssss##ss#',
    ],
    [
      '.#LLG######LGm#',
      '#LGGGGGGGGGGGGm#',
      '#LGGGGGGGGGGGGm#',
      '#GGGGGGGGGGGGmm#',
      '#GGmGGGGGGGmGmm#',
      '#GmGGGGGGGGGmmm#',
      '#GGGGGGGGGGGmmm#',
      '#mGGGGGGGGGmmmm#',
      '.#mGGGGGGGmmmM#',
      '..#mmmmmmmmmM#',
      '...#mmmmmmMM#',
      '....########',
    ],
  ];

  const tunics = [
    [
      '##rrrRRRRd##',
      '#gRRrrRRRdg#',
      '#llgddyydgl#',
      '#sIiggcggIs#',
      '#SsiIiiiiis#',
      '#BbBBgyBBbB#',
      '#isSssssSsi#',
      '############',
    ],
    [
      '##GmmmmMMj##',
      '#mGmmMMMMMj#',
      '#mMMgyygMjM#',
      '#MMmbggMMmj#',
      '#MmmMbggmmj#',
      '#BbBBbyyBbB#',
      '#gGmmMbbMgg#',
      '############',
    ],
    [
      '##vvzzzzZZ##',
      '#vzzzzZZZzz#',
      '#zggzCCzggZ#',
      '#ZZgyyyggZZ#',
      '#ZzzggggzzZ#',
      '#zzzgZZgzzZ#',
      '#gyygZZgyyg#',
      '############',
    ],
    [
      '##uuooOOoe##',
      '#OouuuoooOO#',
      '#eOOooooOOe#',
      '#MgggyygmmM#',
      '#MGmgyygmMM#',
      '#MGmgUUgmMM#',
      '#MMggUUggMM#',
      '############',
    ],
  ];
  const capes = [
    [
      '...##########',
      '..#RrrrRRRRRd#',
      '..#RrRrRRRddd#',
      '.#RrRRryyRRdRd#',
      '.#RrRRyyyyRdRd#',
      '.#rRRRryyRRdRd#',
      '#RrRrRRRRRRdRdd#',
      '#RRRRRdddddddyd#',
      '#gyyyyyggggggaa#',
      '################',
    ],
    [
      '...##########',
      '..#mGGGGmmmmM#',
      '..#mGmmmmmMMM#',
      '.#mGGmmmmMMMmM#',
      '.#mGmmmMMmMmmM#',
      '.#mmmMMMmMmMMj#',
      '#MmmMMmMMmMMMj#',
      '#MmMMmMMMmMMjj#',
      '#ggygggggggaa#',
      '#############',
    ],
    [
      '...##########',
      '..#zvvvvvzzzz#',
      '..#zvvzzzzZZZ#',
      '.#zvvzzzylZzzZ#',
      '.#zvzzzlylyzzZ#',
      '.#zzzZZZyyZzzZ#',
      '#ZzzZZZZZZZzzZZ#',
      '#ZzzZzZZZZZZzzZ#',
      '#gyygggggggggaa#',
      '################',
    ],
  ];
  const sleeves = [
    ['.##.', '#ly#', '#Ii#', '#sS#', '#sk#', '.##.'],
    ['.##.', '#Gm#', '#mm#', '#MM#', '#Bb#', '.##.'],
    ['.##.', '#vz#', '#zz#', '#yg#', '#fh#', '.##.'],
    ['.##.', '#Gm#', '#mm#', '#yg#', '#Gm#', '.##.'],
  ];
  const boots = [
    ['.##.', '#sS#', '#ik#', '####'],
    ['.##.', '#ab#', '#bB#', '####'],
    ['.##.', '#zz#', '#gy#', '####'],
    ['.##.', '#mM#', '#Gm#', '####'],
  ];
  const equipment = [
    [
      '...##',
      '.##ly##',
      '#lyrrRyg#',
      '#yrlydgy#',
      '#glCClyy#',
      '#gRygRgy#',
      '.#gRRdy#',
      '..#gga#',
      '...##',
    ],
    [
      '....##',
      '...#yg#',
      '..#ygU#',
      '.#yg#U#',
      '.#yg.U#',
      '#yg#.U#',
      '#ya#.U#',
      '#gb#.U#',
      '#ya#.U#',
      '#yg#.U#',
      '.#yg.U#',
      '.#yg#U#',
      '..#ygU#',
      '...#yg#',
      '....##',
    ],
    [
      '..##',
      '.#WC#',
      '##Cc##',
      '#ycty#',
      '#gyyg#',
      '.#yg#',
      '..#a#',
      '..#a#',
      '..#a#',
      '..#a#',
      '..#a#',
      '..#a#',
      '..#a#',
      '..###',
    ],
  ];
  const scarf = [
    '.....####',
    '.####uuoO#',
    '#oouuoOO#',
    '#oooO###',
    '.###',
  ];
  const stride = [0, 1, 2, 1, 0, -1, -2, -1];

  // The animation uses discrete poses. Cache the finished pixels, including
  // cape direction and blink, instead of rebuilding each mask on every frame.
  const poses = new Map();
  window.drawHero = function drawHero(ctx, x, y, face, walking, t = 0, hero = 0) {
    const beat = t + hero * .47;
    const pose = walking ? Math.floor(t * 16) % 8 :
      8 + Number(Math.sin(beat * 3.4) < -.6) + 2 * Number(beat % 3.8 > 3.67);
    const gust = Math.sin(beat * (walking ? 16 : 5)) > 0;
    const key = hero + '/' + face + '/' + (pose * 2 + Number(gust));
    let image = poses.get(key);
    if (!image) {
      image = document.createElement('canvas');
      image.width = 48; image.height = 40;
      paintPose(image.getContext('2d'), 24, 32, face, walking, t, hero);
      poses.set(key, image);
    }
    ctx.drawImage(image, Math.round(x)-24, Math.round(y)-32);
  };
  function paintPose(ctx, x, y, face, walking, t, hero) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    const side = face === 'left' || face === 'right';
    const away = face === 'up';
    if (face === 'left') ctx.scale(-1, 1);
    const { mask, paint } = brush(ctx);
    const beat = t + hero * 0.47;
    const step = walking ? Math.floor(t * 16) % 8 : 0;
    const swing = stride[step];
    const bob = walking ? (step % 4 >= 2 ? -1 : 0) : (Math.sin(beat * 3.4) < -0.6 ? 1 : 0);
    const gust = Math.sin(beat * (walking ? 16 : 5)) > 0 ? 1 : 0;
    const hem = Math.min(0, bob);
    const headY = -27 + bob;

    if (hero < 3 && !away) mask(-8 - (side ? 3 : 0) - gust, -12 + hem, capes[hero]);
    if (hero === 3 && !away) mask(side ? -14 : 5, -13 + bob + gust, scarf);

    if (side) {
      mask(-3 + swing, -4 - Math.max(0, swing), boots[hero]);
      mask(-1 - swing, -4 - Math.max(0, -swing), boots[hero]);
    } else {
      mask(-5, -4 - Math.max(0, swing), boots[hero]);
      mask(1, -4 - Math.max(0, -swing), boots[hero]);
    }

    const hold = Math.trunc(swing / 2);
    if (hero < 3) {
      const dx = side || away ? (hero === 0 ? 5 : 6) : -14;
      const dy = [-10, -16, -16][hero] + hold;
      if (side || away || hero !== 0) mask(dx, dy, equipment[hero]);
    }
    mask(-6, -11 + hem, tunics[hero]);
    if (away && hero < 3) mask(-8 + gust, -12 + hem, capes[hero]);
    if (side) {
      mask(-3 - swing, -10 + hem, sleeves[hero]);
      if (hero < 3) mask(4, -10 + hold, sleeves[hero]);
    } else {
      mask(-9, -10 + hem + hold, sleeves[hero]);
      mask(5, -10 + hem - hold, sleeves[hero]);
    }
    if (hero === 0 && !side && !away) mask(-12, -10 + hold, equipment[0]);
    if (hero === 1 || hero === 2) {
      const hand = side || away ? 6 : -12;
      mask(hand, -9 + hold, hero === 1 ? ['####', '#ab#', '#bB#', '.##'] : ['####', '#fh#', '#hh#', '.##']);
    }

    mask(-8, headY, heads[hero]);
    if (side || away) {
      const layer = (side ? profile : rear)[hero];
      mask(-8, headY + 18 - layer.length, layer);
    }
    if (hero === 3) {
      mask(-6, -10 + bob, ['#uuoooooooo#', '#OouuuoooOO#', '.#eOOOOOOe#']);
      if (away) mask(4, -12 + bob + gust, scarf);
    }
    if (hero === 0 && !away) mask(-5, -10 + bob, ['#rrRRRRdd#', '.#RRyyRd#']);

    if (!away && !walking && beat % 3.8 > 3.67) {
      const eyeY = headY + [12, 11, 12, 8][hero];
      const skin = ['f', 'o', 'h', 'G'][hero];
      const xs = side ? [[4], [2], [3], [2]][hero] : (hero === 3 ? [-6, 2] : [-4, 2]);
      for (const ex of xs) {
        if (hero === 3) mask(ex, eyeY - 1, ['GGGG', 'GGGG', 'G##G', '#GG#']);
        else {
          paint(skin, ex, eyeY, 2);
          paint('#', ex, eyeY + 1, 2);
        }
      }
    }
    ctx.restore();
  };
})();
