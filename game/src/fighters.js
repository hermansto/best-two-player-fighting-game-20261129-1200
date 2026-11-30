// Ember Clash — fighter state. One job: create fighters and answer state questions.
import { MAX_HP, GROUND_Y } from './config.js';

export function createFighter(id, name, short, color, dark, light, x, facing) {
  return {
    id,
    name,
    short,
    color,
    dark,
    light,
    x,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    facing,
    onGround: true,
    hp: MAX_HP,
    state: 'idle',
    walkPhase: 0,
    blockHeld: false,
    attack: null,
    attackFrame: 0,
    attackHitDone: false,
    hitStun: 0,
    hitFlash: 0,
    pendingHit: null,
  };
}

export function resetFighterForRound(f, x, facing) {
  f.x = x;
  f.y = GROUND_Y;
  f.vx = 0;
  f.vy = 0;
  f.facing = facing;
  f.onGround = true;
  f.hp = MAX_HP;
  f.state = 'idle';
  f.walkPhase = 0;
  f.blockHeld = false;
  f.attack = null;
  f.attackFrame = 0;
  f.attackHitDone = false;
  f.hitStun = 0;
  f.hitFlash = 0;
  f.pendingHit = null;
}

export function isBlocking(f) {
  return (
    f.blockHeld &&
    f.onGround &&
    f.state !== 'attack' &&
    f.state !== 'hit' &&
    f.state !== 'ko'
  );
}

export function canStartAttack(f) {
  if (!f.onGround) return false;
  if (f.attack) return false;
  if (f.state === 'hit' || f.state === 'ko') return false;
  if (isBlocking(f)) return false;
  return f.state === 'idle' || f.state === 'walk' || f.state === 'block';
}

export function startAttack(f, moveName) {
  if (!canStartAttack(f)) return false;
  f.attack = moveName;
  f.attackFrame = 0;
  f.attackHitDone = false;
  f.state = 'attack';
  return true;
}
