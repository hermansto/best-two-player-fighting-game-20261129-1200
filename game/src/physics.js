// Ember Clash — movement and spacing. One job: move fighters and measure distance.
import {
  ARENA_LEFT,
  ARENA_RIGHT,
  BODY_WIDTH,
  GRAVITY,
  GROUND_Y,
  JUMP_VELOCITY,
  WALK_SPEED,
} from './config.js';

export function faceOpponent(a, b) {
  if (a.state === 'attack' || a.state === 'ko') return;
  a.facing = b.x >= a.x ? 1 : -1;
}

export function gapBetween(a, b) {
  return Math.abs(a.x - b.x) - BODY_WIDTH;
}

export function stepMovement(f, foe, moveInput, jumpPressed) {
  if (f.state === 'ko') return;
  if (f.state === 'hit') {
    f.hitStun -= 1;
    if (f.hitStun <= 0) f.state = 'idle';
    return;
  }
  if (f.state === 'attack') return;
  if (f.blockHeld && f.onGround) {
    f.state = 'block';
    return;
  }
  if (f.state === 'block') f.state = 'idle';
  if (jumpPressed && f.onGround) {
    f.vy = JUMP_VELOCITY;
    f.onGround = false;
    f.state = 'jump';
  }
  f.x += moveInput * WALK_SPEED;
  if (moveInput !== 0 && f.onGround) {
    f.state = 'walk';
    f.walkPhase += 0.35;
  } else if (f.onGround && f.state === 'walk') {
    f.state = 'idle';
  }
  const minX = ARENA_LEFT + BODY_WIDTH / 2;
  const maxX = ARENA_RIGHT - BODY_WIDTH / 2;
  if (f.x < minX) f.x = minX;
  if (f.x > maxX) f.x = maxX;
  // Bodies never overlap: keep at least one body width apart.
  const gap = gapBetween(f, foe);
  if (gap < 0) {
    const push = -gap / 2 + 0.5;
    if (f.x < foe.x) f.x -= push;
    else f.x += push;
    if (f.x < minX) f.x = minX;
    if (f.x > maxX) f.x = maxX;
  }
}

export function applyGravity(f) {
  if (f.onGround) return;
  f.vy += GRAVITY;
  f.y += f.vy;
  if (f.y >= GROUND_Y) {
    f.y = GROUND_Y;
    f.vy = 0;
    f.onGround = true;
    if (f.state === 'jump') f.state = 'idle';
  }
}
