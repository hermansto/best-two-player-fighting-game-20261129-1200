// fighters.js — one job: fighter state, movement, attacks, blocking, damage.
function createFighter(def, startX, facingRight) {
  return {
    id: def.id, name: def.name, short: def.short,
    color: def.color, dark: def.dark, accent: def.accent, height: def.height, style: def.style,
    x: startX, y: EMBER_CONFIG.groundY, vx: 0, vy: 0,
    facingRight: facingRight, onGround: true,
    hp: 100, meter: 0,
    state: "idle", stateFrame: 0,
    moveKind: null, moveHitDone: false,
    blocking: false, hurtFlash: 0, koDown: false,
    walkCycle: 0
  };
}

function fighterCenter(f) { return { x: f.x, y: f.y - f.height / 2 }; }

function startAttack(f, kind) {
  if (f.state !== "idle" && f.state !== "walk") return false;
  if (!f.onGround) return false;
  f.state = "attack";
  f.moveKind = kind;
  f.stateFrame = 0;
  f.moveHitDone = false;
  return true;
}

function applyHitToFighter(defender, kind, attacker) {
  var m = moveDef(kind);
  var blocked = defender.blocking && defender.onGround;
  var dmg = moveDamage(kind, blocked);
  defender.hp = Math.max(0, defender.hp - dmg);
  defender.meter = Math.min(100, defender.meter + 4);
  attacker.meter = Math.min(100, attacker.meter + m.meterGain);
  if (blocked) {
    defender.state = "blockstun";
    defender.stateFrame = 0;
    EmberAudio.playHitSound("block");
  } else {
    defender.state = "hurt";
    defender.stateFrame = 0;
    defender.hurtFlash = 8;
    EmberAudio.playHitSound(kind);
  }
  var dir = attacker.x < defender.x ? 1 : -1;
  defender.x += dir * m.knockback * (blocked ? 0.4 : 1);
  defender.x = Math.max(EMBER_CONFIG.minX, Math.min(EMBER_CONFIG.maxX, defender.x));
  return { damage: dmg, blocked: blocked };
}

// One physics + state tick (60fps). Returns a hit event or null.
function updateFighter(f, foe, ctrl, hitstop) {
  if (hitstop > 0) return null;
  f.stateFrame++;
  if (f.hurtFlash > 0) f.hurtFlash--;

  if (f.state === "hurt" && f.stateFrame >= 12) { f.state = "idle"; f.stateFrame = 0; }
  if (f.state === "blockstun" && f.stateFrame >= 8) { f.state = "idle"; f.stateFrame = 0; }
  if (f.state === "ko") return null;

  if (f.state === "attack") {
    var m = moveDef(f.moveKind);
    var total = moveTotalFrames(f.moveKind);
    if (!f.moveHitDone && f.stateFrame >= m.startupFrames && f.stateFrame < m.startupFrames + m.activeFrames) {
      if (moveCanHit(f, foe, f.moveKind)) {
        f.moveHitDone = true;
        var res = applyHitToFighter(foe, f.moveKind, f);
        return { kind: f.moveKind, attacker: f, defender: foe, damage: res.damage, blocked: res.blocked, x: (f.x + foe.x) / 2, y: f.y - 90 };
      }
    }
    if (f.stateFrame >= total) { f.state = "idle"; f.stateFrame = 0; f.moveKind = null; }
    return null;
  }

  // Idle / walk / jump input (only when not busy).
  var left = EmberInput.isHeld(ctrl.left);
  var right = EmberInput.isHeld(ctrl.right);
  f.blocking = EmberInput.isHeld(ctrl.block) && f.onGround;
  if (f.blocking) { f.state = "block"; f.vx = 0; }
  else {
    if (left && !right) { f.vx = -EMBER_CONFIG.walkSpeed; f.state = "walk"; f.walkCycle++; }
    else if (right && !left) { f.vx = EMBER_CONFIG.walkSpeed; f.state = "walk"; f.walkCycle++; }
    else { f.vx = 0; if (f.onGround) f.state = "idle"; }
    if (EmberInput.wasPressed(ctrl.jump) && f.onGround) {
      f.vy = EMBER_CONFIG.jumpVelocity; f.onGround = false; f.state = "jump";
    }
  }
  if (EmberInput.wasPressed(ctrl.jab) && !f.blocking) startAttack(f, "jab");
  else if (EmberInput.wasPressed(ctrl.kick) && !f.blocking) startAttack(f, "kick");
  else if (EmberInput.wasPressed(ctrl.special) && !f.blocking) startAttack(f, "special");

  // Physics.
  f.x += f.vx;
  if (!f.onGround) {
    f.vy += EMBER_CONFIG.gravity;
    f.y += f.vy;
    if (f.y >= EMBER_CONFIG.groundY) { f.y = EMBER_CONFIG.groundY; f.vy = 0; f.onGround = true; if (f.state === "jump") { f.state = "idle"; f.stateFrame = 0; } }
  }
  f.x = Math.max(EMBER_CONFIG.minX, Math.min(EMBER_CONFIG.maxX, f.x));
  // Bodies never pass through each other.
  var gap = gapBetween(f, foe);
  if (gap < 8) {
    var push = (8 - gap) / 2;
    var dir = f.x < foe.x ? -1 : 1;
    f.x += dir * push;
    foe.x -= dir * push;
    f.x = Math.max(EMBER_CONFIG.minX, Math.min(EMBER_CONFIG.maxX, f.x));
    foe.x = Math.max(EMBER_CONFIG.minX, Math.min(EMBER_CONFIG.maxX, foe.x));
  }
  // Face the opponent.
  f.facingRight = foe.x > f.x;
  return null;
}

function setFighterKO(f) {
  f.state = "ko"; f.koDown = true; f.stateFrame = 0; f.hp = 0;
  EmberAudio.playHitSound("ko");
}
