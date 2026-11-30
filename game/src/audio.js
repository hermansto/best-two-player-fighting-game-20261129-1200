// Ember Clash — synthesized sound. One job: WebAudio bleeps, no audio files.
let audioCtx = null;
let musicTimer = null;
let musicStep = 0;

export function ensureAudio() {
  try {
    if (!audioCtx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      audioCtx = new Ctor();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (err) {
    audioCtx = null;
  }
}

function tone(freq, dur, type, vol, slideTo) {
  if (!audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + dur);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (err) {
    // Sound is garnish; a failure must never break the game.
  }
}

function noiseBurst(dur, vol) {
  if (!audioCtx) return;
  try {
    const len = Math.floor(audioCtx.sampleRate * dur);
    const buffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = audioCtx.createBufferSource();
    const gain = audioCtx.createGain();
    gain.gain.value = vol;
    src.buffer = buffer;
    src.connect(gain);
    gain.connect(audioCtx.destination);
    src.start();
  } catch (err) {
    // Ignore audio failures.
  }
}

export function playHit(move) {
  if (move === 'special') {
    tone(220, 0.3, 'sawtooth', 0.16, 60);
    noiseBurst(0.2, 0.2);
  } else if (move === 'kick') {
    tone(160, 0.14, 'square', 0.14, 70);
    noiseBurst(0.1, 0.14);
  } else {
    tone(320, 0.08, 'square', 0.12, 140);
    noiseBurst(0.06, 0.1);
  }
}

export function playBlock() {
  tone(520, 0.09, 'triangle', 0.12, 380);
}

export function playKo() {
  tone(110, 0.6, 'sawtooth', 0.18, 40);
  noiseBurst(0.4, 0.18);
}

export function playRoundStart() {
  tone(440, 0.12, 'triangle', 0.14);
  setTimeout(() => tone(660, 0.18, 'triangle', 0.14), 120);
}

const MENU_NOTES = [262, 330, 392, 494, 392, 330];

export function startMenuMusic() {
  if (!audioCtx || musicTimer) return;
  musicStep = 0;
  musicTimer = setInterval(() => {
    tone(MENU_NOTES[musicStep % MENU_NOTES.length], 0.34, 'triangle', 0.05);
    musicStep += 1;
  }, 360);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}
