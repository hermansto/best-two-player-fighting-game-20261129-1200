// Ember Clash — rounds and matches. One job: timer, KO, timeout, best-of-3.
import { ROUNDS_TO_WIN, TIMER_SECONDS } from './config.js';
import { resetFighterForRound } from './fighters.js';

export function startMatch(g) {
  g.wins.p1 = 0;
  g.wins.p2 = 0;
  g.round = 1;
  g.matchWinner = null;
  startRound(g, false);
}

export function startRound(g, replay) {
  if (!replay) {
    // Round number is advanced by the caller between rounds; startMatch sets 1.
  }
  resetFighterForRound(g.p1, 300, 1);
  resetFighterForRound(g.p2, 660, -1);
  g.timer = TIMER_SECONDS;
  g.timerFrames = 0;
  g.phase = 'intro';
  g.phaseFrames = 0;
  g.roundWinner = null;
  g.roundEndKind = null;
  g.fx.sparks = [];
  g.fx.floats = [];
  g.fx.wave = null;
  g.fx.hitstop = 0;
}

export function checkRoundEnd(g) {
  if (g.phase !== 'fight') return;
  const p1Dead = g.p1.hp <= 0;
  const p2Dead = g.p2.hp <= 0;
  if (p1Dead && p2Dead) {
    endRound(g, 'doubleko', null);
    return;
  }
  if (p1Dead || p2Dead) {
    endRound(g, 'ko', p1Dead ? 'p2' : 'p1');
    return;
  }
  if (g.timer <= 0) {
    if (g.p1.hp === g.p2.hp) {
      endRound(g, 'doubleko', null);
    } else {
      endRound(g, 'timeout', g.p1.hp > g.p2.hp ? 'p1' : 'p2');
    }
  }
}

export function endRound(g, kind, winner) {
  g.phase = 'roundEnd';
  g.phaseFrames = 0;
  g.roundEndKind = kind;
  g.roundWinner = winner;
  if (winner) {
    g.wins[winner] += 1;
    if (g.wins[winner] >= ROUNDS_TO_WIN) {
      g.matchWinner = winner;
    }
  }
}

export function advanceAfterRoundEnd(g) {
  if (g.matchWinner) {
    g.phase = 'matchEnd';
    g.phaseFrames = 0;
    return;
  }
  if (g.roundEndKind === 'doubleko') {
    startRound(g, true);
  } else {
    g.round += 1;
    startRound(g, false);
  }
}

export function rematchGame(g) {
  startMatch(g);
}

export function toMenu(g) {
  g.phase = 'menu';
  g.phaseFrames = 0;
  g.matchWinner = null;
  g.roundWinner = null;
  g.roundEndKind = null;
}
