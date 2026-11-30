// Ember Clash — self-test. One job: prove the rules with scripted simulations.
// Open game/index.html?selftest=1 — every check is a pure frame simulation,
// no real time, no randomness. Results go to #selftest-output and the console.
import { createGame, beginMatch, stepGame, idleInput } from './state.js';
import { rematchGame } from './rounds.js';
import { moveTotalFrames } from './moves.js';

function freshFight() {
  const g = createGame();
  beginMatch(g);
  g.phase = 'fight';
  g.phaseFrames = 0;
  return g;
}

function place(g, gap) {
  g.p1.x = 430;
  g.p2.x = 430 + 64 + gap;
  g.p1.y = 452;
  g.p2.y = 452;
  g.p1.facing = 1;
  g.p2.facing = -1;
  g.p1.onGround = true;
  g.p2.onGround = true;
  g.p1.state = 'idle';
  g.p2.state = 'idle';
  g.p1.hp = 100;
  g.p2.hp = 100;
  g.p1.attack = null;
  g.p2.attack = null;
  g.p1.blockHeld = false;
  g.p2.blockHeld = false;
}

function stepN(g, n, p1fn, p2fn) {
  for (let i = 0; i < n; i++) {
    const input = idleInput();
    if (p1fn) Object.assign(input.p1, p1fn(i));
    if (p2fn) Object.assign(input.p2, p2fn(i));
    stepGame(g, input);
  }
}

function attackOnce(g, who, move, gap, frames) {
  place(g, gap);
  const p1fn = who === 'p1' ? (i) => (i === 0 ? { attack: move } : {}) : null;
  const p2fn = who === 'p2' ? (i) => (i === 0 ? { attack: move } : {}) : null;
  stepN(g, frames, p1fn, p2fn);
}

function winRoundByKo(g) {
  place(g, 40);
  g.p2.hp = 5;
  stepN(g, 30, (i) => (i === 0 ? { attack: 'jab' } : {}), null);
}

export function runSelfTests() {
  const lines = [];
  let passed = 0;
  const check = (name, ok) => {
    lines.push((ok ? 'PASS ' : 'FAIL ') + name);
    if (ok) passed += 1;
  };

  // 1. Jab range: connects at 52, whiffs at 60.
  let g = freshFight();
  attackOnce(g, 'p1', 'jab', 52, 30);
  const jabHit = g.p2.hp === 95;
  g = freshFight();
  attackOnce(g, 'p1', 'jab', 60, 30);
  check('jab-range', jabHit && g.p2.hp === 100);

  // 2. Kick range: connects at 82, whiffs at 90.
  g = freshFight();
  attackOnce(g, 'p1', 'kick', 82, 40);
  const kickHit = g.p2.hp === 91;
  g = freshFight();
  attackOnce(g, 'p1', 'kick', 90, 40);
  check('kick-range', kickHit && g.p2.hp === 100);

  // 3. Special range: connects at 158, whiffs at 166.
  g = freshFight();
  attackOnce(g, 'p1', 'special', 158, 70);
  const specialHit = g.p2.hp === 86;
  g = freshFight();
  attackOnce(g, 'p1', 'special', 166, 70);
  check('special-range', specialHit && g.p2.hp === 100);

  // 4-6. Damage values.
  g = freshFight();
  attackOnce(g, 'p1', 'jab', 30, 30);
  check('jab-damage', g.p2.hp === 95);
  g = freshFight();
  attackOnce(g, 'p1', 'kick', 30, 40);
  check('kick-damage', g.p2.hp === 91);
  g = freshFight();
  attackOnce(g, 'p1', 'special', 30, 70);
  check('special-damage', g.p2.hp === 86);

  // 7. Blocking turns any hit into 1 chip damage.
  g = freshFight();
  place(g, 40);
  stepN(
    g,
    30,
    (i) => (i === 0 ? { attack: 'jab' } : {}),
    () => ({ block: true }),
  );
  check('block-chip', g.p2.hp === 99);

  // 8. A blocking fighter cannot start an attack.
  g = freshFight();
  place(g, 40);
  stepN(
    g,
    4,
    null,
    (i) => (i === 0 ? { block: true, attack: 'jab' } : { block: true }),
  );
  check('block-no-attack', g.p2.attack === null);

  // 9. Jab recovery is ~16 frames: a second attack is refused mid-recovery,
  // then accepted once the move has finished.
  g = freshFight();
  place(g, 40);
  stepN(g, 10, (i) => (i === 0 ? { attack: 'jab' } : {}), null);
  const stillJab = g.p1.attack === 'jab';
  stepN(g, 1, () => ({ attack: 'kick' }), null);
  const refused = g.p1.attack === 'jab';
  stepN(g, 10, null, null);
  stepN(g, 1, () => ({ attack: 'kick' }), null);
  check('recovery-jab', stillJab && refused && g.p1.attack === 'kick' && moveTotalFrames('jab') === 16);

  // 10. Special recovery is ~56 frames, far longer than the jab's.
  g = freshFight();
  place(g, 140);
  stepN(g, 30, (i) => (i === 0 ? { attack: 'special' } : {}), null);
  const stillSpecial = g.p1.attack === 'special';
  stepN(g, 1, () => ({ attack: 'jab' }), null);
  check(
    'recovery-special',
    stillSpecial && g.p1.attack === 'special' && moveTotalFrames('special') === 56,
  );

  // 11. KO ends the round and credits the round win.
  g = freshFight();
  winRoundByKo(g);
  check('round-ko', g.phase === 'roundEnd' && g.roundEndKind === 'ko' && g.roundWinner === 'p1' && g.wins.p1 === 1);

  // 12. Timeout: the higher HP wins the round.
  g = freshFight();
  place(g, 200);
  g.p1.hp = 80;
  g.p2.hp = 50;
  g.timer = 1;
  stepN(g, 70, null, null);
  check('round-timeout', g.phase === 'roundEnd' && g.roundEndKind === 'timeout' && g.roundWinner === 'p1');

  // 13. Double KO replays the round with no tally change.
  g = freshFight();
  place(g, 40);
  g.p1.hp = 5;
  g.p2.hp = 5;
  stepN(
    g,
    30,
    (i) => (i === 0 ? { attack: 'jab' } : {}),
    (i) => (i === 0 ? { attack: 'jab' } : {}),
  );
  const doubleKo = g.roundEndKind === 'doubleko' && g.wins.p1 === 0 && g.wins.p2 === 0;
  stepN(g, 140, null, null);
  check('double-ko-replay', doubleKo && g.round === 1 && g.p1.hp === 100 && g.p2.hp === 100);

  // 14. Best-of-3: two round wins end the match.
  g = freshFight();
  winRoundByKo(g);
  stepN(g, 140, null, null);
  g.phase = 'fight';
  winRoundByKo(g);
  stepN(g, 140, null, null);
  check('best-of-three', g.phase === 'matchEnd' && g.matchWinner === 'p1' && g.wins.p1 === 2);

  // 15. The timer starts at 60 and ticks once per second.
  g = freshFight();
  const startsAt60 = g.timer === 60;
  stepN(g, 61, null, null);
  check('timer-60', startsAt60 && g.timer === 59);

  // 16. Rematch resets everything.
  rematchGame(g);
  check(
    'rematch-resets',
    g.p1.hp === 100 && g.p2.hp === 100 && g.timer === 60 && g.wins.p1 === 0 && g.wins.p2 === 0 && g.round === 1,
  );

  const total = 16;
  const summary = passed === total ? `SELFTEST ${passed}/${total} ALL-PASS` : `SELFTEST ${passed}/${total} FAIL`;
  return { passed, total, lines, summary, text: summary + '\n' + lines.join('\n') };
}
