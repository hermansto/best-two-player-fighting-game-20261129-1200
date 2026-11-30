// audio.js — one job: all sound, synthesized with WebAudio. No audio files.
var EmberAudio = (function () {
  var ctx = null;
  var musicTimer = null;
  var muted = false;

  function ensureContext() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === "suspended") { ctx.resume(); }
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    var c = ensureContext();
    if (!c) return;
    var t = c.currentTime;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) { o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur); }
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function noiseBurst(dur, vol) {
    if (muted) return;
    var c = ensureContext();
    if (!c) return;
    var len = Math.floor(c.sampleRate * dur);
    var buf = c.createBuffer(1, len, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) { d[i] = (Math.random() * 2 - 1) * (1 - i / len); }
    var src = c.createBufferSource();
    src.buffer = buf;
    var g = c.createGain();
    g.gain.value = vol || 0.2;
    src.connect(g); g.connect(c.destination);
    src.start();
  }

  function playHitSound(kind) {
    if (kind === "jab") { tone(220, 0.08, "square", 0.14, 90); noiseBurst(0.06, 0.12); }
    else if (kind === "kick") { tone(160, 0.14, "sawtooth", 0.16, 60); noiseBurst(0.1, 0.18); }
    else if (kind === "special") { tone(90, 0.35, "sawtooth", 0.18, 320); noiseBurst(0.25, 0.2); }
    else if (kind === "block") { tone(520, 0.06, "triangle", 0.1, 380); }
    else if (kind === "ko") { tone(70, 0.7, "sawtooth", 0.2, 35); noiseBurst(0.5, 0.22); }
  }

  function playRoundSound(kind) {
    if (kind === "fight") { tone(440, 0.12, "square", 0.14); setTimeout(function () { tone(660, 0.18, "square", 0.14); }, 130); }
    else if (kind === "round") { tone(330, 0.15, "triangle", 0.14); setTimeout(function () { tone(495, 0.2, "triangle", 0.14); }, 160); }
  }

  // Simple pentatonic loop: low drum + plucked notes, all synthesized.
  var melody = [0, 3, 5, 7, 10, 7, 5, 3];
  var step = 0;
  function startMusic() {
    ensureContext();
    if (musicTimer || !ctx) return;
    musicTimer = setInterval(function () {
      if (muted || !ctx) return;
      var base = 196;
      var semis = melody[step % melody.length];
      var freq = base * Math.pow(2, semis / 12);
      tone(freq, 0.22, "triangle", 0.05);
      if (step % 4 === 0) { tone(65, 0.18, "sine", 0.12, 50); }
      step++;
    }, 240);
  }

  function stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }
  function unlockAudio() { ensureContext(); startMusic(); }
  function toggleMute() { muted = !muted; return muted; }

  return { playHitSound: playHitSound, playRoundSound: playRoundSound, startMusic: startMusic, stopMusic: stopMusic, unlockAudio: unlockAudio, toggleMute: toggleMute };
})();
