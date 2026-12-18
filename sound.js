// Hoardbound: The Road to the Keep. All instruments are synthesized locally.
(() => {
  'use strict';
  let ac, bus, strings, pipe, noise, beat, next, lastStep, state, highWater;
  const eighth = 0.208333; // 96 dotted quarters per minute, six eighths per bar.
  const hz = note => 440 * 2 ** ((note - 69) / 12);

  function createInstruments() {
    const wave = weights => ac.createPeriodicWave(new Float32Array(weights.length), Float32Array.from(weights));
    strings = wave([0, 1, .53, .17, .23, .07, .05, .03, .01]);
    pipe = wave([0, 1, .12, .19, .025, .04]);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const data = noise.getChannelData(0);
    let seed = 1597;
    for (let i = 0; i < data.length; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = 2 * seed / 2147483647 - 1;
    }
  }

  // One short, quiet reflection in the valley. No looping nodes or timer tasks.
  function toggle() {
    try {
      if (bus) {
        bus.gain.setTargetAtTime(0, ac.currentTime, .008);
        bus = null;
        return false;
      }
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        createInstruments();
      }
      ac.resume().catch(() => {});
      const output = ac.createGain(), echo = ac.createDelay(1), wet = ac.createGain();
      output.gain.value = .76;
      echo.delayTime.value = .184;
      wet.gain.value = .134;
      output.connect(ac.destination);
      output.connect(echo).connect(wet).connect(ac.destination);
      bus = output;
      state = '';
      beat = 0;
      next = ac.currentTime + .075;
      lastStep = -1;
      return true;
    } catch {
      bus = null;
      return false;
    }
  }

  function envelope(node, t, length, peak, attack) {
    const v = ac.createGain();
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(peak, t + attack);
    v.gain.exponentialRampToValueAtTime(.0001, t + length);
    node.connect(v).connect(bus);
  }

  function tone(t, f, length, volume, shape = 'sine', end = f, attack = .005) {
    const source = ac.createOscillator();
    if (typeof shape === 'string') source.type = shape;
    else source.setPeriodicWave(shape);
    source.frequency.setValueAtTime(f, t);
    if (end !== f) source.frequency.exponentialRampToValueAtTime(end, t + length);
    envelope(source, t, length, volume, attack);
    source.start(t);
    source.stop(t + length + .012);
  }

  function rustle(t, f, end, length, volume, attack = .009) {
    const src = ac.createBufferSource(), filter = ac.createBiquadFilter();
    src.buffer = noise;
    filter.type = 'bandpass';
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(f, t);
    filter.frequency.exponentialRampToValueAtTime(end, t + length);
    src.connect(filter);
    envelope(filter, t, length, volume, attack);
    src.start(t, (t * 13) % .4, length);
  }

  function bell(t, note, volume, length = .85) {
    const f = hz(note);
    tone(t, f, length, volume);
    tone(t, f * 2.71, length * .31, volume * .17);
  }

  function cue(id) {
    if (!bus) return;
    const t = ac.currentTime;
    if (id === 'step' && t - lastStep >= .133) {
      lastStep = t;
      rustle(t, 1650, 400, .088, .086);
      tone(t, 175, .084, .056, 'sine', 67);
    } else if (id === 'tap') {
      tone(t, 418, .1, .08, pipe, 602);
      bell(t + .04, 81, .042, .23);
    }
  }

  // Bass note, then three strings. The second pass answers the first an octave down.
  const chords = [
    [38, 57, 62, 66], [33, 57, 61, 64], [35, 54, 59, 62], [31, 55, 59, 62],
    [38, 57, 62, 66], [40, 55, 59, 64], [33, 57, 61, 64], [38, 57, 62, 66]
  ];
  const air = [
    [74, 0, 76, 78, 0, 81], [76, 0, 0, 73, 0, 0],
    [71, 0, 73, 74, 78, 0], [79, 0, 0, 78, 0, 76],
    [74, 0, 69, 78, 0, 81], [83, 0, 81, 79, 0, 76],
    [73, 0, 74, 76, 0, 69], [74, 0, 0, 0, 0, 0]
  ];

  function score(t, p) {
    const stage = p?.stage || 0, slot = beat % 6;
    const bar = Math.floor(beat / 6) % 8, answer = beat % 96 >= 48;
    const chord = chords[bar], note = air[bar][slot];
    // Lower the third and sixth in the keep. Leave room for wingbeats and roars.
    const modal = n => n - (stage === 2 && [6, 11].includes(n % 12) ? 1 : 0);
    const v = p?.status === 'crossing' ? .34 : p ? .82 : .64;
    if (slot === 0 || slot === 3) {
      tone(t, hz(modal(chord[0]) + (slot ? 7 : 0)), .72, v * .095, pipe, undefined, .026);
      if (stage > 0) tone(t, 125, .27, v * .081, 'sine', 44);
    }
    if (stage !== 2 || slot % 3 !== 2) {
      const f = hz(modal(chord[[1, 2, 3, 2, 1, 3][slot]]));
      tone(t, f, .59, v * (slot % 3 ? .059 : .096), strings);
    }
    if (note && stage !== 2) {
      if (answer) tone(t, hz(note - 12), .72, v * .078, pipe, undefined, .036);
      else bell(t, note, v * .062, .69);
    }
    if (stage === 2 && !slot) bell(t, modal(note), v * .044, 1.45);
  }

  function crossing(p, hit, t) {
    const lane = p.pick;
    if (p.stage === 0) {
      if (hit(.08)) {
        if (!lane) bell(t, 88, .061);
        if (lane === 1) rustle(t, 3450, 890, .9, .072, .22);
        if (lane === 2) tone(t, 215, .17, .09, pipe, 540);
      }
      if (p.fail && hit(.51)) {
        if (lane === 0) { // splintering ice
          for (let i = 0; i < 6; i++) {
            rustle(t + i * .052, 5900 - 730 * i, 1300, .17, .16);
            tone(t + i * .05, 980 + 160 * i, .2, .05, 'sine', 620);
          }
          rustle(t + .28, 290, 890, .9, .27);
        } else if (lane === 1) { // roots
          for (let i = 0; i < 4; i++) tone(t + i * .105, 140 + i * 48, .31, .14, strings, 55);
          rustle(t, 780, 2500, .77, .21, .08);
        } else { // mushroom
          tone(t, 105, .34, .18, pipe, 380);
          tone(t + .28, 340, .41, .16, pipe, 63);
          rustle(t + .32, 1200, 450, .23, .27);
        }
      }
    } else if (p.stage === 1) {
      for (let i = 0; i < 6; i++) {
        const u = .09 + i * .15;
        if (hit(u) && (!p.fail || u < .49)) {
          if (lane) tone(t, 137 + i % 2 * 22, .13, .075, pipe, 62);
          else tone(t, 211 - i * 8, .37, .072, strings, 136 + i * 10);
        }
      }
      if (p.fail && hit(.49)) {
        rustle(t, 1750, 160, 1.3, .24);
        tone(t + .04, lane ? 115 : 563, .99, .095, lane ? pipe : strings, 54);
        for (let i = 0; i < 6; i++) tone(t + i * .077, 260 + i * 21, .16, .074, pipe, 110);
      }
    } else {
      if (hit(.08)) {
        rustle(t, 155 + 70 * lane, 610, 1.2, .18, .38);
        tone(t, 64 + lane * 12, 1.35, .094, strings, 49, .35);
      }
      if (p.fail && hit(.18)) {
        tone(t, [83,59,42][lane], .58, .19, strings, [104,139,77][lane], .11);
        rustle(t, 440, 1200, .98, .2, .33);
        tone(t + .48, 142, .77, .205, strings, 47, .2);
        tone(t + .51, 146, .73, .095, pipe, 50, .2);
      }
      if (p.fail && hit(.595)) {
        rustle(t, 2800, 470, .23, .38);
        tone(t, 193, .49, .28, pipe, 36);
      }
      if (!p.fail && hit(.78)) [69, 74, 78].forEach((n, i) => bell(t + i * .102, n, .075));
    }
    if (!p.fail && p.stage < 2 && hit(.89)) {
      bell(t, 76, .073);
      bell(t + .13, 81, .061);
    }
  }

  function ending(p, hit, t) {
    if (p.status === 'won' && hit(0)) {
      [62, 66, 69, 74, 78, 81, 86].forEach((n, i) => {
        tone(t + .133 * i, hz(n), .91, .126, pipe);
        bell(t + .133 * i, n + 12, .045);
      });
      [50, 57, 66, 74].forEach(n => tone(t + .81, hz(n), 1.75, .078, strings));
    }
    if (p.status === 'won') {
      H.coinArrivals.forEach((mark,i) => {
        if (hit(mark)) bell(t, [74,78,81,86,90,81,86,90,93,98][i], .045, .24);
      });
      if (hit(H.crownAt + .1)) bell(t, 86, .065, .51);
    }
    if (p.status === 'lost' && hit(0)) {
      [66, 64, 59, 54].forEach((n, i) => tone(t + .17 * i, hz(n), .95, .085, pipe));
    }
    if (hit(p.status === 'removed' ? 0 : 2.9)) {
      rustle(t, 390, 2950, 1.54, .085, .78);
      [62, 69, 74, 78, 81, 86, 90].forEach((n, i) => bell(t + i * .37, n, .049));
    }
  }

  function update(p, now) {
    if (!bus || ac.state !== 'running') return;
    const t = ac.currentTime, status = p?.status;
    const key = p ? [p.id, p.stage, status, p.start].join('/') : 'valley';
    const finale = ['won', 'lost', 'removed'].includes(status);
    const age = status === 'crossing' ? (now - p.start) / p.span :
      finale ? (now - (p.end ?? p.start + p.span)) / 1000 : 0;
    if (state !== key) {
      state = key;
      highWater = age < .28 ? -.01 : age - .01;
      if (finale || status === 'playing' && !p.stage) { beat = 0; next = t + .05; }
    }
    // Use the same event clock as the scenery. A repeated packet cannot replay a cue.
    const hit = mark => highWater < mark && age >= mark;
    if (status === 'crossing') crossing(p, hit, t);
    if (finale) ending(p, hit, t);
    highWater = Math.max(highWater, age);
    if (finale) return;
    if (next < t) next = t + .008;
    if (next < t + .09) {
      score(next, p);
      beat = (beat + 1) % 96;
      next += eighth;
    }
  }
  window.music = {toggle, update, cue};
})();
