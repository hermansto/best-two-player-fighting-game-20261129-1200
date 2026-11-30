// shots.js — one job: deterministic staging for screenshots (?shot=menu|fight|clash|ko).
// Each shot puts the game in a fixed, readable state — no randomness, no input needed.
function applyShotMode(state, shot) {
  var match = state.match, p1 = state.p1, p2 = state.p2;
  if (!shot || shot === "menu") {
    match.phase = "menu";
    return;
  }
  if (shot === "fight") {
    startMatch(match);
    match.phase = "fight"; match.phaseFrame = 10; match.banner = "";
    resetRoundFighters(p1, p2);
    p1.x = 540; p2.x = 680;
    p1.hp = 78; p2.hp = 64;
    p1.state = "attack"; p1.moveKind = "kick"; p1.stateFrame = 9;
    p2.state = "hurt"; p2.stateFrame = 2; p2.hurtFlash = 8;
    match.timerFrames = 42 * 60;
    EmberRender.addHitSpark(640, 480, "#ffd23f", true);
    EmberRender.addFloatText(640, 400, "9", "#ffd23f");
    return;
  }
  if (shot === "clash") {
    startMatch(match);
    match.phase = "fight"; match.phaseFrame = 10; match.banner = "";
    resetRoundFighters(p1, p2);
    p1.x = 480; p2.x = 660;
    p1.hp = 85; p2.hp = 91;
    p1.state = "attack"; p1.moveKind = "special"; p1.stateFrame = 18;
    p2.state = "block"; p2.blocking = true; p2.stateFrame = 3;
    match.timerFrames = 51 * 60;
    EmberRender.addHitSpark(640, 470, "#2fd8c8", true);
    EmberRender.addFloatText(640, 400, "BLOCKED 1", "#b8fff2");
    return;
  }
  if (shot === "ko") {
    startMatch(match);
    match.phase = "roundEnd"; match.phaseFrame = 40; match.banner = "K.O.";
    match.wins = [1, 0]; match.round = 1; match.roundWinnerIndex = 0;
    resetRoundFighters(p1, p2);
    p1.x = 520; p2.x = 760;
    p1.hp = 41; p2.hp = 0;
    p2.state = "ko"; p2.koDown = true;
    p1.state = "idle";
    match.timerFrames = 23 * 60;
    EmberRender.addHitSpark(700, 500, "#ffd23f", true);
    return;
  }
}

function shotFromUrl() {
  var q = new URLSearchParams(window.location.search);
  return q.get("shot");
}
