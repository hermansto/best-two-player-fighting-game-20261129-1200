// moves.js — one job: move definitions, reach and hit resolution.
// A move only lands when the gap between fighters is inside its reach.
function moveDef(kind) {
  return EMBER_CONFIG.moves[kind];
}

function moveTotalFrames(kind) {
  var m = moveDef(kind);
  return m.startupFrames + m.activeFrames + m.recoveryFrames;
}

// Gap = distance between the fighters' facing edges, in pixels.
function gapBetween(a, b) {
  return Math.abs(a.x - b.x) - EMBER_CONFIG.fighterWidth;
}

function moveCanHit(attacker, defender, kind) {
  var m = moveDef(kind);
  var gap = gapBetween(attacker, defender);
  if (gap > m.reach) return false;
  if (gap < -10) return false; // overlapping bodies cannot be hit cleanly
  return true;
}

function moveDamage(kind, defenderBlocking) {
  var m = moveDef(kind);
  if (defenderBlocking) return 1; // chip damage through a block
  return m.damage;
}

function describeMove(kind) {
  var m = moveDef(kind);
  return m.name + " — reach " + m.reach + "px, " + m.damage + " dmg, " +
    m.startupFrames + "f startup / " + m.recoveryFrames + "f recovery";
}
