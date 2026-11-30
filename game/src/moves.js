// Ember Clash — move lookups. One job: answer questions about the move table.
import { MOVE_TABLE } from './config.js';

export function moveByName(name) {
  return MOVE_TABLE[name] || null;
}

export function moveReach(name) {
  const move = moveByName(name);
  return move ? move.range : 0;
}

export function moveDamage(name) {
  const move = moveByName(name);
  return move ? move.damage : 0;
}

export function moveTotalFrames(name) {
  const move = moveByName(name);
  return move ? move.total : 0;
}

export function moveRecoveryFrames(name) {
  const move = moveByName(name);
  return move ? move.recovery : 0;
}

export function moveNames() {
  return Object.keys(MOVE_TABLE);
}
