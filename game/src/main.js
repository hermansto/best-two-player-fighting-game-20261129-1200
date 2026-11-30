// main.js — one job: boot the game, run the 60fps loop, wire menu/fight/rematch.
var EmberState = null;

function createEmberState() {
  var p1 = createFighter(EMBER_CONFIG.fighters[0], 430, true);
  var p2 = createFighter(EMBER_CONFIG.fighters[1], 850, false);
  return { match: createMatch(), p1: p1, p2: p2, hitstop: 0, frame: 0 };
}

function handleMenuInput(state) {
  var click = EmberInput.getClick();
  var enter = EmberInput.wasPressed("Enter") || EmberInput.wasPressed("Space");
  if (click || enter) {
    startMatch(state.match);
    resetRoundFighters(state.p1, state.p2);
  }
}

function handleMatchEndInput(state) {
  var click = EmberInput.getClick();
  if (EmberInput.wasPressed("KeyR") || click) {
    requestRematch(state.match, state.p1, state.p2);
  }
}

function tickEmber(state) {
  var match = state.match;
  if (match.phase === "menu") { handleMenuInput(state); return; }
  if (match.phase === "matchEnd") { handleMatchEndInput(state); return; }
  if (state.hitstop > 0) { state.hitstop--; return; }
  if (match.phase === "fight") {
    var hit1 = updateFighter(state.p1, state.p2, EMBER_CONFIG.controls.p1, 0);
    var hit2 = updateFighter(state.p2, state.p1, EMBER_CONFIG.controls.p2, 0);
    var hit = hit1 || hit2;
    if (hit) {
      state.hitstop = moveDef(hit.kind).hitstopFrames;
      EmberRender.addHitSpark(hit.x, hit.y, hit.blocked ? "#b8fff2" : "#ffd23f", hit.kind !== "jab");
      EmberRender.addFloatText(hit.x, hit.y - 70, hit.blocked ? "BLOCKED 1" : String(hit.damage), hit.blocked ? "#b8fff2" : "#ffd23f");
    }
  }
  updateMatch(match, state.p1, state.p2);
}

function bootEmber() {
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  EmberState = createEmberState();
  EmberInput.bind(canvas);
  var shot = shotFromUrl();
  if (shot) { applyShotMode(EmberState, shot); window.__EMBER_FROZEN__ = true; }
  var params = new URLSearchParams(window.location.search);
  if (params.get("selftest") === "1") { runEmberSelfTest(); return; }
  function frame() {
    EmberState.frame++;
    if (!window.__EMBER_FROZEN__) { tickEmber(EmberState); }
    EmberRender.draw(ctx, EmberState, EmberState.frame);
    EmberInput.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// In-browser self-test (?selftest=1): scripted checks, results into #selftest + title.
function runEmberSelfTest() {
  var out = [];
  function check(name, ok, detail) { out.push((ok ? "PASS" : "FAIL") + " " + name + " " + (detail || "")); }
  function press(code) { EmberInput.isHeld(code); }
  // 1. Jab hits inside reach, misses outside reach.
  var s = createEmberState();
  s.p1.x = 500; s.p2.x = 500 + 56 + 40; // gap 40 < jab reach 52
  check("jab-hits-in-range", moveCanHit(s.p1, s.p2, "jab") === true, "gap40");
  s.p2.x = 500 + 56 + 200; // gap 200 > jab 52, > kick 82, > special 158
  check("jab-misses-far", moveCanHit(s.p1, s.p2, "jab") === false, "gap200");
  check("special-misses-far", moveCanHit(s.p1, s.p2, "special") === false, "gap200");
  s.p2.x = 500 + 56 + 120; // gap 120: only special reaches
  check("kick-misses-120", moveCanHit(s.p1, s.p2, "kick") === false, "gap120");
  check("special-hits-120", moveCanHit(s.p1, s.p2, "special") === true, "gap120");
  check("special-slower-than-jab", moveTotalFrames("special") > moveTotalFrames("jab"), "spec56 vs jab16");
  // 2. Damage + block chip.
  var a = createFighter(EMBER_CONFIG.fighters[0], 400, true);
  var b = createFighter(EMBER_CONFIG.fighters[1], 500, false);
  var hp0 = b.hp;
  applyHitToFighter(b, "kick", a);
  check("kick-damage-9", b.hp === hp0 - 9, "hp " + b.hp);
  b.hp = 100; b.blocking = true;
  applyHitToFighter(b, "kick", a);
  check("block-chip-1", b.hp === 99, "hp " + b.hp);
  // 3. Round ends with a winner on KO.
  var m = createMatch();
  var f1 = createFighter(EMBER_CONFIG.fighters[0], 430, true);
  var f2 = createFighter(EMBER_CONFIG.fighters[1], 850, false);
  startMatch(m); m.phase = "fight";
  f2.hp = 0;
  updateMatch(m, f1, f2);
  check("ko-ends-round", m.phase === "roundEnd" && m.roundWinnerIndex === 0, "phase " + m.phase);
  check("ko-banner", m.banner === "K.O.", m.banner);
  // 4. Timeout winner = higher HP.
  var m2 = createMatch();
  startMatch(m2); m2.phase = "fight"; m2.timerFrames = 1;
  var g1 = createFighter(EMBER_CONFIG.fighters[0], 430, true);
  var g2 = createFighter(EMBER_CONFIG.fighters[1], 850, false);
  g1.hp = 60; g2.hp = 40;
  updateMatch(m2, g1, g2);
  check("timeout-winner-higher-hp", m2.phase === "roundEnd" && m2.roundWinnerIndex === 0, "w " + m2.roundWinnerIndex);
  // 5. Match ends at 2 round wins; rematch resets.
  var m3 = createMatch();
  startMatch(m3);
  m3.wins = [2, 0]; m3.phase = "roundEnd"; m3.phaseFrame = 149;
  var h1 = createFighter(EMBER_CONFIG.fighters[0], 430, true);
  var h2 = createFighter(EMBER_CONFIG.fighters[1], 850, false);
  updateMatch(m3, h1, h2);
  check("match-ends-at-2-wins", m3.phase === "matchEnd" && m3.winnerIndex === 0, "phase " + m3.phase);
  requestRematch(m3, h1, h2);
  check("rematch-resets", m3.phase === "intro" && m3.wins[0] === 0 && m3.wins[1] === 0 && h1.hp === 100 && h2.hp === 100, "wins " + m3.wins);
  // 6. Round counter / timer.
  check("timer-60s", EMBER_CONFIG.roundTimeSeconds === 60, "");
  check("best-of-3", EMBER_CONFIG.roundsToWinMatch === 2, "");
  var fails = out.filter(function (l) { return l.indexOf("FAIL") === 0; }).length;
  var el = document.getElementById("selftest");
  el.style.display = "block";
  el.textContent = out.join("\n") + "\nSELFTEST " + (fails === 0 ? "ALL-PASS" : fails + "-FAIL");
  document.title = "SELFTEST " + (fails === 0 ? "ALL-PASS" : fails + "-FAIL");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootEmber);
} else {
  bootEmber();
}
