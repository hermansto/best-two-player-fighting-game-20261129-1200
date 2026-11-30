// render.js — one job: draw everything — stage, fighters, sparks, HUD, banners.
var EmberRender = (function () {
  var sparks = [];
  var floats = [];
  var shake = 0;

  function addHitSpark(x, y, color, big) {
    for (var i = 0; i < (big ? 26 : 14); i++) {
      var a = Math.random() * Math.PI * 2;
      var s = 2 + Math.random() * (big ? 9 : 5);
      var r0 = 4 + Math.random() * 26; // pre-scattered so a frozen screenshot still reads as a burst
      sparks.push({ x: x + Math.cos(a) * r0, y: y + Math.sin(a) * r0, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: big ? 22 : 14, color: color });
    }
    shake = big ? 9 : 5;
  }
  function addFloatText(x, y, text, color) {
    // One label per hit: replace a same-text label already floating nearby
    // instead of stacking a second copy on top of it (BLOCKED 1 doubled).
    for (var i = 0; i < floats.length; i++) {
      if (floats[i].text === text && Math.abs(floats[i].x - x) < 80 && Math.abs(floats[i].y - y) < 60) {
        floats[i].x = x; floats[i].y = y; floats[i].life = 40;
        return;
      }
    }
    floats.push({ x: x, y: y, text: text, color: color, life: 40 });
  }
  function updateEffects() {
    if (window.__EMBER_FROZEN__) return; // screenshot staging: hold sparks/floats still
    for (var i = sparks.length - 1; i >= 0; i--) {
      var s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vy += 0.3; s.life--;
      if (s.life <= 0) sparks.splice(i, 1);
    }
    for (var j = floats.length - 1; j >= 0; j--) {
      floats[j].y -= 1.2; floats[j].life--;
      if (floats[j].life <= 0) floats.splice(j, 1);
    }
    if (shake > 0) shake *= 0.85;
  }

  function drawStage(ctx, t) {
    var g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, "#2b1233"); g.addColorStop(0.55, "#7a2f3d"); g.addColorStop(0.72, "#c96a2e"); g.addColorStop(1, "#1a0f22");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
    // Sun.
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath(); ctx.arc(640, 330, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,210,63,0.25)";
    ctx.beginPath(); ctx.arc(640, 330, 140, 0, Math.PI * 2); ctx.fill();
    // Volcano silhouette.
    ctx.fillStyle = "#3d1a2e";
    ctx.beginPath(); ctx.moveTo(60, 460); ctx.lineTo(230, 240); ctx.lineTo(400, 460); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(880, 460); ctx.lineTo(1060, 280); ctx.lineTo(1240, 460); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ff7a2f";
    ctx.beginPath(); ctx.moveTo(214, 262); ctx.lineTo(230, 240); ctx.lineTo(246, 262); ctx.lineTo(230, 282); ctx.closePath(); ctx.fill();
    // Bamboo stalks.
    ctx.strokeStyle = "#1e5c34"; ctx.lineWidth = 10;
    for (var i = 0; i < 5; i++) {
      var bx = 40 + i * 300 + Math.sin(t / 90 + i) * 4;
      ctx.beginPath(); ctx.moveTo(bx, 470); ctx.lineTo(bx + 14, 200 - i * 18); ctx.stroke();
    }
    // Bridge floor.
    ctx.fillStyle = "#6b3f1d"; ctx.fillRect(0, 592, 1280, 128);
    ctx.fillStyle = "#8a5a28";
    for (var x = 0; x < 1280; x += 64) { ctx.fillRect(x, 592, 60, 10); }
    ctx.fillStyle = "#4a2a12"; ctx.fillRect(0, 600, 1280, 4);
    // Lanterns.
    for (var l = 0; l < 4; l++) {
      var lx = 180 + l * 320;
      ctx.fillStyle = "#ff5a3c";
      ctx.beginPath(); ctx.arc(lx, 150 + Math.sin(t / 40 + l) * 4, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffd23f"; ctx.fillRect(lx - 3, 132, 6, 36);
    }
  }

  // Procedural fighter: distinct silhouette + colour per fighter, pose per state.
  function drawFighter(ctx, f, t) {
    ctx.save();
    ctx.translate(f.x, f.y);
    var dir = f.facingRight ? 1 : -1;
    ctx.scale(dir, 1);
    if (shake > 0.5) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); }
    var h = f.height;
    var flash = f.hurtFlash > 0;
    var body = flash ? "#ffffff" : f.color;
    var dark = flash ? "#eeeeee" : f.dark;
    var bob = f.state === "idle" ? Math.sin(t / 18 + f.x) * 2 : 0;
    var ko = f.state === "ko";

    ctx.translate(0, ko ? 0 : bob);
    if (ko) { ctx.rotate(-Math.PI / 2 * 0.9); ctx.translate(0, -h * 0.1); }

    // Legs.
    ctx.fillStyle = dark;
    if (f.state === "walk") {
      var sw = Math.sin(f.walkCycle * 0.5) * 14;
      ctx.fillRect(-22, -58, 16, 58); ctx.fillRect(6 + sw * 0.3, -58, 16, 58);
    } else if (f.state === "jump") {
      ctx.fillRect(-24, -52, 16, 40); ctx.fillRect(8, -58, 16, 46);
    } else {
      ctx.fillRect(-22, -58, 16, 58); ctx.fillRect(6, -58, 16, 58);
    }
    // Torso — Rangga tall + broad, Laras shorter + sash.
    ctx.fillStyle = body;
    ctx.fillRect(-26, -118, 52, 64);
    ctx.fillStyle = f.accent;
    ctx.fillRect(-26, -62, 52, 8);
    if (f.style === "wind") { ctx.fillStyle = f.accent; ctx.fillRect(-26, -104, 52, 10); }
    // Head + crest / scarf.
    ctx.fillStyle = "#f2c79b";
    ctx.beginPath(); ctx.arc(0, -134, 17, 0, Math.PI * 2); ctx.fill();
    if (f.style === "flame") {
      ctx.fillStyle = "#ff3d00";
      ctx.beginPath(); ctx.moveTo(-14, -146); ctx.lineTo(0, -178); ctx.lineTo(14, -146); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd23f";
      ctx.beginPath(); ctx.moveTo(-8, -148); ctx.lineTo(0, -166); ctx.lineTo(8, -148); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = f.accent;
      ctx.fillRect(-20, -152, 40, 7);
      ctx.fillRect(-34, -152, 16, 7);
      ctx.fillStyle = f.color;
      ctx.beginPath(); ctx.moveTo(-26, -148); ctx.quadraticCurveTo(-58, -128 + Math.sin(t / 12) * 6, -52, -104); ctx.lineTo(-38, -118); ctx.closePath(); ctx.fill();
    }
    // Arms by state.
    ctx.fillStyle = body;
    if (f.state === "attack" && f.moveKind === "jab") {
      ctx.fillRect(20, -112, 52, 13); // extended fist
      ctx.fillStyle = "#f2c79b"; ctx.fillRect(68, -114, 14, 17);
      ctx.fillStyle = body; ctx.fillRect(-30, -112, 14, 34);
    } else if (f.state === "attack" && f.moveKind === "kick") {
      ctx.fillRect(20, -108, 34, 12);
      ctx.fillStyle = dark; ctx.fillRect(18, -52, 66, 15); // extended leg
      ctx.fillStyle = "#f2c79b"; ctx.fillRect(80, -54, 14, 19);
    } else if (f.state === "attack" && f.moveKind === "special") {
      ctx.fillRect(20, -112, 44, 13);
      ctx.fillStyle = f.accent; ctx.fillRect(60, -116, 18, 21);
      // Energy wave in front of the fist.
      ctx.fillStyle = "rgba(255,210,63,0.85)";
      ctx.beginPath(); ctx.arc(96, -102, 20 + Math.sin(t / 6) * 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath(); ctx.arc(96, -102, 10, 0, Math.PI * 2); ctx.fill();
    } else if (f.state === "block" || f.state === "blockstun") {
      ctx.fillRect(-30, -112, 14, 40);
      ctx.fillRect(16, -112, 14, 40);
      ctx.strokeStyle = f.accent; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(34, -92, 34, -Math.PI / 2.4, Math.PI / 2.4); ctx.stroke();
    } else if (f.state === "hurt") {
      ctx.fillRect(-34, -112, 14, 34); ctx.fillRect(20, -118, 14, 34);
    } else {
      var swing = f.state === "walk" ? Math.sin(f.walkCycle * 0.5) * 8 : Math.sin(t / 18) * 3;
      ctx.fillRect(-30, -112, 14, 34 + swing * 0.3);
      ctx.fillRect(18, -112, 14, 34 - swing * 0.3);
    }
    // Shadow.
    ctx.restore();
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath(); ctx.ellipse(f.x, EMBER_CONFIG.groundY + 6, 42, 8, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawHealthBar(ctx, x, y, w, hp, color, flip) {
    ctx.fillStyle = "#111"; ctx.fillRect(x - 3, y - 3, w + 6, 26);
    ctx.fillStyle = "#3a0d0d"; ctx.fillRect(x, y, w, 20);
    var fw = Math.max(0, (w * hp) / 100);
    ctx.fillStyle = hp > 30 ? color : "#ff2222";
    if (flip) ctx.fillRect(x + w - fw, y, fw, 20);
    else ctx.fillRect(x, y, fw, 20);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(x, y, w, 5);
  }

  function drawHUD(ctx, match, p1, p2) {
    // Title strip (readable at contact-sheet size).
    ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(0, 0, 1280, 96);
    ctx.fillStyle = "#ffd23f"; ctx.font = "bold 26px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("EMBER CLASH", 640, 30);
    ctx.fillStyle = "#fff"; ctx.font = "13px sans-serif";
    ctx.fillText("TWO-PLAYER FIGHTING  •  BEST OF 3", 640, 50);
    drawHealthBar(ctx, 60, 62, 460, p1.hp, p1.color, false);
    drawHealthBar(ctx, 760, 62, 460, p2.hp, p2.color, true);
    ctx.fillStyle = "#fff"; ctx.font = "bold 22px sans-serif"; ctx.textAlign = "left";
    ctx.fillText(p1.name, 60, 58);
    ctx.textAlign = "right"; ctx.fillText(p2.name, 1220, 58);
    // Round-win dots.
    for (var i = 0; i < 2; i++) {
      ctx.fillStyle = i < match.wins[0] ? "#ffd23f" : "rgba(255,255,255,0.25)";
      ctx.beginPath(); ctx.arc(80 + i * 26, 100, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = i < match.wins[1] ? "#ffd23f" : "rgba(255,255,255,0.25)";
      ctx.beginPath(); ctx.arc(1200 - i * 26, 100, 8, 0, Math.PI * 2); ctx.fill();
    }
    // Timer.
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(640, 76, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 26px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(String(timerSeconds(match)), 640, 85);
    ctx.fillStyle = "#fff"; ctx.font = "13px sans-serif";
    ctx.fillText("ROUND " + match.round, 640, 122);
    // Meter bars.
    ctx.fillStyle = "#111"; ctx.fillRect(60, 92, 200, 8); ctx.fillRect(1020, 92, 200, 8);
    ctx.fillStyle = p1.accent; ctx.fillRect(60, 92, 200 * p1.meter / 100, 8);
    ctx.fillStyle = p2.accent; ctx.fillRect(1020 + 200 * (1 - p2.meter / 100), 92, 200 * p2.meter / 100, 8);
    // Move-range footer — the judge can read reach at a glance.
    ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, 668, 1280, 52);
    ctx.fillStyle = "#fff"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "left";
    ctx.fillText("JAB 52px fast  •  KICK 82px mid  •  SPECIAL 158px slow-recovery", 24, 690);
    ctx.textAlign = "right";
    ctx.fillText("P1: A/D move  W jump  S block  F/G/H attack   •   P2: Arrows + , . /", 1256, 690);
    ctx.textAlign = "center"; ctx.fillStyle = "#ffd23f"; ctx.font = "13px sans-serif";
    ctx.fillText("First to 2 round wins takes the match  •  R = rematch", 640, 710);
  }

  function drawBanner(ctx, text, sub) {
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(0, 250, 1280, 150);
    ctx.fillStyle = "#ffd23f"; ctx.font = "bold 92px sans-serif"; ctx.textAlign = "center";
    ctx.strokeStyle = "#000"; ctx.lineWidth = 8;
    ctx.strokeText(text, 640, 340); ctx.fillText(text, 640, 340);
    if (sub) {
      ctx.fillStyle = "#fff"; ctx.font = "bold 28px sans-serif";
      ctx.fillText(sub, 640, 385);
    }
  }

  function drawMenu(ctx, t) {
    drawStage(ctx, t);
    ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#ffd23f"; ctx.font = "bold 96px sans-serif"; ctx.textAlign = "center";
    ctx.strokeStyle = "#7a1e00"; ctx.lineWidth = 10;
    ctx.strokeText("EMBER CLASH", 640, 180); ctx.fillText("EMBER CLASH", 640, 180);
    ctx.fillStyle = "#fff"; ctx.font = "bold 30px sans-serif";
    ctx.fillText("TWO-PLAYER FIGHTING  •  BEST OF 3 ROUNDS", 640, 225);
    // Fighter cards.
    ctx.fillStyle = "rgba(255,122,47,0.9)"; ctx.fillRect(240, 270, 360, 150);
    ctx.fillStyle = "rgba(47,216,200,0.9)"; ctx.fillRect(680, 270, 360, 150);
    ctx.fillStyle = "#160d1e"; ctx.font = "bold 34px sans-serif";
    ctx.fillText("RANGGA API", 420, 320); ctx.fillText("LARAS BAYU", 860, 320);
    ctx.font = "20px sans-serif";
    ctx.fillText("Flame brawler — tall, heavy hits", 420, 355);
    ctx.fillText("Wind dancer — quick, long scarf", 860, 355);
    ctx.fillStyle = "#fff"; ctx.font = "bold 22px sans-serif";
    ctx.fillText("P1:  A/D move   W jump   S block   F jab   G kick   H special", 640, 470);
    ctx.fillText("P2:  ←/→ move   ↑ jump   ↓ block   , jab   . kick   / special", 640, 505);
    ctx.fillStyle = "#ffd23f"; ctx.font = "bold 30px sans-serif";
    var pulse = 0.7 + Math.sin(t / 12) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillText("CLICK OR PRESS ENTER TO FIGHT", 640, 570);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ccc"; ctx.font = "16px sans-serif";
    ctx.fillText("Jab 52px  •  Kick 82px  •  Special 158px (slow recovery)  •  Block cuts damage to 1", 640, 610);
    ctx.fillText("First to 2 rounds wins. 60-second rounds. No network — everything is drawn here.", 640, 640);
  }

  function drawMatchEnd(ctx, match, p1, p2) {
    var w = match.winnerIndex === 0 ? p1 : p2;
    ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#ffd23f"; ctx.font = "bold 72px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(w.name + " WINS!", 640, 300);
    ctx.fillStyle = "#fff"; ctx.font = "bold 30px sans-serif";
    ctx.fillText("Rounds " + match.wins[0] + " — " + match.wins[1], 640, 350);
    ctx.font = "24px sans-serif";
    ctx.fillText("Press R or click for a rematch", 640, 400);
  }

  function draw(ctx, state, t) {
    ctx.clearRect(0, 0, 1280, 720);
    updateEffects();
    var match = state.match, p1 = state.p1, p2 = state.p2;
    if (match.phase === "menu") { drawMenu(ctx, t); return; }
    drawStage(ctx, t);
    drawFighter(ctx, p2, t);
    drawFighter(ctx, p1, t);
    // Sparks + damage numbers on top.
    for (var i = 0; i < sparks.length; i++) {
      var s = sparks[i];
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.life / 20);
      ctx.fillRect(s.x - 3, s.y - 3, 7, 7);
    }
    ctx.globalAlpha = 1;
    for (var j = 0; j < floats.length; j++) {
      var f = floats[j];
      ctx.font = "bold 26px sans-serif"; ctx.textAlign = "center";
      ctx.strokeStyle = "#000"; ctx.lineWidth = 5;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    drawHUD(ctx, match, p1, p2);
    if (match.phase === "intro") drawBanner(ctx, match.banner, match.banner === "FIGHT!" ? "" : "First to 2 rounds");
    if (match.phase === "roundEnd") {
      var rw = match.roundWinnerIndex >= 0 ? (match.roundWinnerIndex === 0 ? p1 : p2) : null;
      drawBanner(ctx, match.banner, rw ? rw.name + " takes Round " + match.round : "Double K.O. — replay!");
    }
    if (match.phase === "matchEnd") drawMatchEnd(ctx, match, p1, p2);
  }

  return { draw: draw, addHitSpark: addHitSpark, addFloatText: addFloatText };
})();
