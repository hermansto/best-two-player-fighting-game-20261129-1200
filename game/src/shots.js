// Ember Clash — screenshot presets. One job: pose the game deterministically for ?shot=.
import { beginMatch } from './state.js';
import { addFloatText, spawnSpark } from './combat.js';

function poseFighters(g, p1x, p2x, p1hp, p2hp, timer) {
  g.p1.x = p1x;
  g.p2.x = p2x;
  g.p1.y = 452;
  g.p2.y = 452;
  g.p1.facing = 1;
  g.p2.facing = -1;
  g.p1.hp = p1hp;
  g.p2.hp = p2hp;
  g.timer = timer;
  g.p1.state = 'idle';
  g.p2.state = 'idle';
  g.p1.attack = null;
  g.p2.attack = null;
  g.p1.onGround = true;
  g.p2.onGround = true;
}

export function applyShot(g, name) {
  if (name === 'menu') {
    g.phase = 'menu';
    g.phaseFrames = 0;
    poseFighters(g, 300, 660, 100, 100, 60);
    g.frozen = true;
    return true;
  }
  if (name === 'fight') {
    beginMatch(g);
    g.phase = 'fight';
    g.phaseFrames = 0;
    poseFighters(g, 390, 536, 100, 88, 58);
    g.p1.attack = 'kick';
    g.p1.attackFrame = 9;
    g.p1.state = 'attack';
    // Clean connected kick: no block, so the "-9" float tells the true story.
    g.p2.state = 'idle';
    g.p2.blockHeld = false;
    spawnSpark(g, 500, 357, 'kick');
    addFloatText(g, g.p2, '-9');
    g.frozen = true;
    return true;
  }
  if (name === 'clash') {
    beginMatch(g);
    g.phase = 'fight';
    g.phaseFrames = 0;
    poseFighters(g, 330, 545, 100, 99, 41);
    g.p1.attack = 'special';
    g.p1.attackFrame = 15;
    g.p1.state = 'attack';
    g.p2.state = 'block';
    g.p2.blockHeld = true;
    g.fx.wave = { x: 452, dir: 1, life: 26 };
    spawnSpark(g, 512, 357, 'block');
    addFloatText(g, g.p2, 'BLOCKED 1');
    g.frozen = true;
    return true;
  }
  if (name === 'ko') {
    beginMatch(g);
    g.phase = 'roundEnd';
    g.phaseFrames = 40;
    g.roundEndKind = 'ko';
    g.roundWinner = 'p1';
    g.wins.p1 = 1;
    g.wins.p2 = 0;
    poseFighters(g, 420, 560, 100, 0, 23);
    g.p2.state = 'ko';
    g.frozen = true;
    return true;
  }
  return false;
}
