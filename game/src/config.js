// config.js — one job: every tunable number for Ember Clash.
// Ranges are in canvas pixels at 1280x720. A fighter body is ~56 wide.
var EMBER_CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  groundY: 592,
  roundTimeSeconds: 60,
  roundsToWinMatch: 2,
  walkSpeed: 3.4,
  jumpVelocity: -13.5,
  gravity: 0.75,
  fighterWidth: 56,
  fighterHeight: 148,
  minX: 70,
  maxX: 1210,
  // Move table. Reach = hitbox distance from the attacker's chest.
  // Jab is short and fast, kick is mid, special is long and slow to recover.
  moves: {
    jab:     { name: "Jab Api",    reach: 52,  damage: 5,  startupFrames: 4,  activeFrames: 4,  recoveryFrames: 8,  meterGain: 6,  knockback: 4,  hitstopFrames: 4 },
    kick:    { name: "Tendangan Bayu", reach: 82,  damage: 9,  startupFrames: 8,  activeFrames: 5,  recoveryFrames: 16, meterGain: 9,  knockback: 9,  hitstopFrames: 6 },
    special: { name: "Gelombang Senja", reach: 158, damage: 14, startupFrames: 16, activeFrames: 8,  recoveryFrames: 32, meterGain: 0,  knockback: 16, hitstopFrames: 8 }
  },
  fighters: [
    { id: "rangga", name: "RANGGA API", short: "RANGGA", color: "#ff7a2f", dark: "#c23a12", accent: "#ffd23f", height: 156, style: "flame" },
    { id: "laras",  name: "LARAS BAYU", short: "LARAS",  color: "#2fd8c8", dark: "#0e7d74", accent: "#b8fff2", height: 138, style: "wind" }
  ],
  controls: {
    p1: { left: "KeyA", right: "KeyD", jump: "KeyW", block: "KeyS", jab: "KeyF", kick: "KeyG", special: "KeyH" },
    p2: { left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", block: "ArrowDown", jab: "Comma", kick: "Period", special: "Slash" }
  }
};
