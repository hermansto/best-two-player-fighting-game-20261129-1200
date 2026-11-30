// Ember Clash — game state and the per-frame step. One job: own the state machine.
import { PALETTE, TIMER_SECONDS } from './config.js';
import { createFighter } from './fighters.js';
import { applyGravity, faceOpponent, stepMovement } from './physics.js';
import { applyPendingHits, tryAttack, updateAttack, updateFx } from './combat.js';
import { advanceAfterRoundEnd, checkRoundEnd, startMatch } from './rounds.js';

export function createGame() {
  return {
    phase: 'menu',
    phaseFrames: 0,
    round: 1,
    wins: { p1: 0, p2: 0 },
    timer: TIMER_SECONDS,
    timerFrames: 0,
    roundWinner: null,
    roundEndKind: null,
    matchWinner: null,
    frozen: false,
    p1: createFighter('p1', 'Rangga Api', 'RANGGA', PALETTE.rangga, PALETTE.ranggaDark, PALETTE.ranggaLight, 300, 1),
    p2: createFighter('p2', 'Laras Bayu', 'LARAS', PALETTE.laras, PALETTE.larasDark, PALETTE.larasLight, 660, -1),
    fx: { sparks: [], floats: [], hitstop: 0, wave: null },
  };
}

export function beginMatch(g) {
  startMatch(g);
}

export function stepGame(g, input) {
  if (g.frozen) return;
  if (g.phase === 'menu' || g.phase === 'matchEnd') {
    updateFx(g);
    return;
  }
  if (g.phase === 'intro') {
    g.phaseFrames += 1;
    if (g.phaseFrames >= 90) {
      g.phase = 'fight';
      g.phaseFrames = 0;
    }
    updateFx(g);
    return;
  }
  if (g.phase === 'roundEnd') {
    g.phaseFrames += 1;
    updateFx(g);
    if (g.phaseFrames >= 130) advanceAfterRoundEnd(g);
    return;
  }
  if (g.phase !== 'fight') return;

  // Hitstop freezes the fighters (but not the effects) for a beat.
  if (g.fx.hitstop > 0) {
    g.fx.hitstop -= 1;
    updateFx(g);
    return;
  }

  g.p1.blockHeld = !!input.p1.block;
  g.p2.blockHeld = !!input.p2.block;
  faceOpponent(g.p1, g.p2);
  faceOpponent(g.p2, g.p1);
  tryAttack(g.p1, input.p1.attack);
  tryAttack(g.p2, input.p2.attack);
  stepMovement(g.p1, g.p2, input.p1.move, input.p1.jump);
  stepMovement(g.p2, g.p1, input.p2.move, input.p2.jump);
  applyGravity(g.p1);
  applyGravity(g.p2);
  updateAttack(g.p1, g.p2, g);
  updateAttack(g.p2, g.p1, g);
  applyPendingHits(g);
  if (g.p1.hitFlash > 0) g.p1.hitFlash -= 1;
  if (g.p2.hitFlash > 0) g.p2.hitFlash -= 1;

  g.timerFrames += 1;
  if (g.timerFrames >= 60) {
    g.timerFrames = 0;
    g.timer -= 1;
  }
  checkRoundEnd(g);
  updateFx(g);
}

export function idleInput() {
  return {
    p1: { move: 0, jump: false, block: false, attack: null },
    p2: { move: 0, jump: false, block: false, attack: null },
  };
}
