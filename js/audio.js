// Tiny synthesised sound effects, so no audio files are needed.
const Sound = (() => {
  let ctx = null, on = true;

  function tone(from, to, time, type = 'sine') {
    if (!on) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = type;
      o.frequency.setValueAtTime(from, t);
      o.frequency.exponentialRampToValueAtTime(to, t + time);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + time);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + time);
    } catch (e) { /* sound is optional */ }
  }

  return {
    set enabled(v) { on = v; },
    flip: up => tone(up ? 330 : 520, up ? 520 : 330, 0.09, 'triangle'),
    die: () => tone(220, 55, 0.3, 'sawtooth'),
    win: () => tone(440, 990, 0.4)
  };
})();
