// rounds.js — one job: round flow, timer, KO/timeout, match winner, rematch.
function createMatch() {
  return {
    phase: "menu", // menu | intro | fight | roundEnd | matchEnd
    round: 1,
    wins: [0, 0],
    timerFrames: EMBER_CONFIG.roundTimeSeconds * 60,
    phaseFrame: 0,
    banner: "",
    winnerIndex: -1,
    roundWinnerIndex: -1
  };
}

function startMatch(match) {
  match.phase = "intro";
  match.round = 1;
  match.wins = [0, 0];
  match.timerFrames = EMBER_CONFIG.roundTimeSeconds * 60;
  match.phaseFrame = 0;
  match.banner = "ROUND 1";
  match.winnerIndex = -1;
  match.roundWinnerIndex = -1;
  EmberAudio.playRoundSound("round");
}

function resetRoundFighters(p1, p2) {
  p1.x = 430; p2.x = 850;
  p1.y = EMBER_CONFIG.groundY; p2.y = EMBER_CONFIG.groundY;
  p1.hp = 100; p2.hp = 100;
  p1.state = "idle"; p2.state = "idle";
  p1.stateFrame = 0; p2.stateFrame = 0;
  p1.koDown = false; p2.koDown = false;
  p1.facingRight = true; p2.facingRight = false;
  p1.vx = 0; p2.vx = 0; p1.vy = 0; p2.vy = 0;
}

function beginRound(match, p1, p2) {
  match.phase = "intro";
  match.phaseFrame = 0;
  match.banner = "ROUND " + match.round;
  match.timerFrames = EMBER_CONFIG.roundTimeSeconds * 60;
  match.roundWinnerIndex = -1;
  resetRoundFighters(p1, p2);
  EmberAudio.playRoundSound("round");
}

function endRound(match, p1, p2, reason) {
  var w = -1;
  if (p1.hp <= 0 && p2.hp <= 0) w = -1; // double KO: replay the round
  else if (p1.hp <= 0) w = 1;
  else if (p2.hp <= 0) w = 0;
  else if (reason === "timeout") w = p1.hp > p2.hp ? 0 : (p2.hp > p1.hp ? 1 : -1);
  match.roundWinnerIndex = w;
  if (w >= 0) {
    match.wins[w]++;
    var loser = w === 0 ? p2 : p1;
    setFighterKO(loser);
  }
  match.phase = "roundEnd";
  match.phaseFrame = 0;
  match.banner = reason === "timeout" ? "TIME UP" : "K.O.";
  return w;
}

function updateMatch(match, p1, p2) {
  match.phaseFrame++;
  if (match.phase === "intro") {
    if (match.phaseFrame === 50) { match.banner = "FIGHT!"; EmberAudio.playRoundSound("fight"); }
    if (match.phaseFrame >= 80) { match.phase = "fight"; match.phaseFrame = 0; match.banner = ""; }
    return;
  }
  if (match.phase === "fight") {
    match.timerFrames--;
    if (p1.hp <= 0 || p2.hp <= 0) { endRound(match, p1, p2, "ko"); return; }
    if (match.timerFrames <= 0) { endRound(match, p1, p2, "timeout"); return; }
    return;
  }
  if (match.phase === "roundEnd") {
    if (match.phaseFrame >= 150) {
      if (match.wins[0] >= EMBER_CONFIG.roundsToWinMatch || match.wins[1] >= EMBER_CONFIG.roundsToWinMatch) {
        match.phase = "matchEnd";
        match.phaseFrame = 0;
        match.winnerIndex = match.wins[0] > match.wins[1] ? 0 : 1;
        match.banner = "WINNER";
      } else if (match.roundWinnerIndex === -1) {
        beginRound(match, p1, p2); // double KO / draw: replay same round
      } else {
        match.round++;
        beginRound(match, p1, p2);
      }
    }
    return;
  }
}

function requestRematch(match, p1, p2) {
  startMatch(match);
  resetRoundFighters(p1, p2);
}

function timerSeconds(match) {
  return Math.max(0, Math.ceil(match.timerFrames / 60));
}
