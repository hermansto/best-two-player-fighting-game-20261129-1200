// Ember Clash — combat resolution. One job: attacks, hits, blocks, sparks, floats.
// Hits are staged, not applied at once: updateAttack records a pending hit on
// the defender, applyPendingHits lands every pending hit after both fighters
// have moved. That is what lets two attacks land on the same frame (double KO).
import { moveByName } from './moves.js';
import { gapBetween } from './physics.js';
import { isBlocking, startAttack } from './fighters.js';

export function tryAttack(f, moveName) {
  if (!moveName) return false;
  return startAttack(f, moveName);
}

export function updateAttack(att, def, g) {
  if (!att.attack) return;
  const move = moveByName(att.attack);
  att.attackFrame += 1;
  if (att.attackFrame === move.startup && !att.attackHitDone) {
    att.attackHitDone = true;
    const gap = gapBetween(att, def);
    if (gap <= move.range && def.state !== 'ko') {
      const blocked =
        isBlocking(def) && def.facing === Math.sign(att.x - def.x || 1);
      def.pendingHit = {
        damage: blocked ? 1 : move.damage,
        blocked,
        move: move.name,
        hitstop: move.hitstop,
        knockback: move.knockback,
        fromX: att.x,
      };
    }
  }
  if (att.attackFrame >= move.total) {
    att.attack = null;
    att.attackFrame = 0;
    att.attackHitDone = false;
    if (att.state === 'attack') att.state = 'idle';
  }
}

export function applyPendingHits(g) {
  for (const def of [g.p1, g.p2]) {
    const hit = def.pendingHit;
    if (!hit) continue;
    def.pendingHit = null;
    def.hp = Math.max(0, def.hp - hit.damage);
    const contactX = def.x - def.facing * 30;
    const contactY = def.y - 95;
    addFloatText(g, def, hit.blocked ? 'BLOCKED 1' : '-' + hit.damage);
    spawnSpark(g, contactX, contactY, hit.blocked ? 'block' : hit.move);
    if (hit.move === 'special') {
      g.fx.wave = { x: hit.fromX, dir: Math.sign(def.x - hit.fromX || 1), life: 26 };
    }
    g.fx.hitstop = Math.max(g.fx.hitstop, hit.hitstop);
    def.hitFlash = 6;
    if (def.hp <= 0) {
      def.state = 'ko';
      def.attack = null;
      def.attackFrame = 0;
    } else if (!hit.blocked) {
      def.state = 'hit';
      def.hitStun = 8;
      def.attack = null;
      def.attackFrame = 0;
      const dir = Math.sign(def.x - hit.fromX || 1);
      def.x += dir * hit.knockback;
      if (def.x < 102) def.x = 102;
      if (def.x > 858) def.x = 858;
    }
  }
}

export function spawnSpark(g, x, y, kind) {
  g.fx.sparks.push({ x, y, kind, life: 14, max: 14 });
  if (g.fx.sparks.length > 24) g.fx.sparks.shift();
}

export function addFloatText(g, f, text) {
  // One label per hit: never stack the same text over the same fighter.
  const fresh = g.fx.floats.some(
    (item) => item.fighter === f.id && item.text === text && item.life > 20,
  );
  if (fresh) return;
  g.fx.floats.push({
    fighter: f.id,
    text,
    x: f.x,
    y: f.y - 168,
    life: 42,
  });
  if (g.fx.floats.length > 12) g.fx.floats.shift();
}

export function updateFx(g) {
  for (const spark of g.fx.sparks) spark.life -= 1;
  g.fx.sparks = g.fx.sparks.filter((spark) => spark.life > 0);
  for (const item of g.fx.floats) {
    item.life -= 1;
    item.y -= 0.8;
  }
  g.fx.floats = g.fx.floats.filter((item) => item.life > 0);
  if (g.fx.wave) {
    g.fx.wave.x += g.fx.wave.dir * 9;
    g.fx.wave.life -= 1;
    if (g.fx.wave.life <= 0) g.fx.wave = null;
  }
}
