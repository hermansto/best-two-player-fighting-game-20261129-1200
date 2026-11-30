// Ember Clash — all drawing. One job: paint the stage, fighters, HUD and screens.
import { CANVAS_HEIGHT, CANVAS_WIDTH, GAME_TITLE, GROUND_Y, PALETTE, STAGE_NAME } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(10, 4, 18, 0.9)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function drawStage(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);
  // Setting sun.
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(480, 330, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 179, 71, 0.25)';
  ctx.beginPath();
  ctx.arc(480, 330, 128, 0, Math.PI * 2);
  ctx.fill();
  // Distant rooftops, kept dark so the fighters stay the focus.
  ctx.fillStyle = 'rgba(30, 12, 34, 0.85)';
  for (let i = 0; i < 9; i++) {
    const x = i * 112 - 20;
    const h = 60 + ((i * 37) % 70);
    ctx.fillRect(x, GROUND_Y - h, 96, h);
    ctx.beginPath();
    ctx.moveTo(x - 6, GROUND_Y - h);
    ctx.lineTo(x + 48, GROUND_Y - h - 26);
    ctx.lineTo(x + 102, GROUND_Y - h);
    ctx.closePath();
    ctx.fill();
  }
  // Arena floor.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
  ctx.fillStyle = PALETTE.floorLine;
  for (let i = 0; i < 12; i++) {
    ctx.fillRect(i * 84, GROUND_Y + 26, 60, 3);
  }
  ctx.fillStyle = 'rgba(255, 210, 62, 0.5)';
  ctx.fillRect(0, GROUND_Y - 4, CANVAS_WIDTH, 4);
}

function drawStandingFighter(ctx, f) {
  const dir = f.facing;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(dir, 1);
  const flash = f.hitFlash > 0;
  const body = flash ? '#ffffff' : f.color;
  const dark = f.dark;
  const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 10 : 0;
  const airLift = f.onGround ? 0 : 14;
  // Legs.
  ctx.strokeStyle = dark;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -72);
  ctx.lineTo(-14 + legSwing, -airLift);
  ctx.moveTo(10, -72);
  ctx.lineTo(16 - legSwing, -airLift);
  ctx.stroke();
  // Attack limbs.
  if (f.attack === 'kick') {
    ctx.strokeStyle = body;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(6, -78);
    ctx.lineTo(74, -96);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ranggaLight;
    ctx.beginPath();
    ctx.arc(78, -96, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Torso.
  ctx.fillStyle = body;
  roundRect(ctx, -28, -128, 56, 62, 12);
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.fillRect(-28, -84, 56, 10);
  // Back arm.
  ctx.strokeStyle = dark;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-20, -116);
  ctx.lineTo(-34, -88);
  ctx.stroke();
  // Front arm: extended on jab / special, guard otherwise.
  ctx.strokeStyle = body;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(18, -116);
  if (f.attack === 'jab') {
    ctx.lineTo(66, -112);
  } else if (f.attack === 'special') {
    ctx.lineTo(58, -118);
    ctx.moveTo(14, -100);
    ctx.lineTo(52, -96);
  } else {
    ctx.lineTo(34, -92);
  }
  ctx.stroke();
  if (f.attack === 'jab') {
    ctx.fillStyle = f.light;
    ctx.beginPath();
    ctx.arc(70, -112, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Head.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(2, -146, 19, 0, Math.PI * 2);
  ctx.fill();
  // Hair: Rangga gets flame spikes, Laras a long flowing tail.
  if (f.id === 'p1') {
    ctx.fillStyle = '#ff5d00';
    ctx.beginPath();
    ctx.moveTo(-16, -156);
    ctx.lineTo(-8, -178);
    ctx.lineTo(0, -158);
    ctx.lineTo(8, -180);
    ctx.lineTo(16, -158);
    ctx.lineTo(18, -146);
    ctx.lineTo(-16, -146);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.ranggaLight;
    ctx.beginPath();
    ctx.moveTo(-6, -158);
    ctx.lineTo(0, -172);
    ctx.lineTo(6, -158);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.moveTo(-14, -162);
    ctx.quadraticCurveTo(-52, -150, -58, -112);
    ctx.quadraticCurveTo(-40, -128, -18, -140);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = f.light;
    ctx.fillRect(-16, -164, 34, 6);
  }
  // Block shield. (The "BLOCKED 1" float text names the block; no extra
  // label here, so nothing can overlap or mirror it.)
  if (f.state === 'block') {
    ctx.fillStyle = 'rgba(125, 216, 255, 0.35)';
    ctx.strokeStyle = 'rgba(220, 245, 255, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(44, -100, 42, -Math.PI / 2.4, Math.PI / 2.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawLyingFighter(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y - 12);
  ctx.rotate(f.facing > 0 ? 0.06 : -0.06);
  ctx.fillStyle = f.dark;
  roundRect(ctx, -58, -26, 116, 26, 12);
  ctx.fill();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(f.facing * 66, -12, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = f.color;
  ctx.beginPath();
  ctx.arc(f.facing * 66, -18, 17, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  text(ctx, 'K.O.', f.x, f.y - 62, 22, '#ff5d5d');
}

export function drawFighter(ctx, f) {
  if (f.state === 'ko') {
    drawLyingFighter(ctx, f);
  } else {
    drawStandingFighter(ctx, f);
  }
}

function hpColor(frac) {
  if (frac > 0.5) return '#7ddb3a';
  if (frac > 0.25) return '#ffc93a';
  return '#ff4d3d';
}

export function drawHealthBars(ctx, g) {
  ctx.fillStyle = PALETTE.hudBack;
  roundRect(ctx, 12, 10, 936, 58, 10);
  ctx.fill();
  // Player 1, left.
  text(ctx, 'RANGGA API', 24, 26, 15, PALETTE.ranggaLight, 'left');
  ctx.fillStyle = '#241428';
  roundRect(ctx, 24, 36, 380, 20, 6);
  ctx.fill();
  ctx.fillStyle = hpColor(g.p1.hp / 100);
  const w1 = 380 * (g.p1.hp / 100);
  if (w1 > 0) {
    roundRect(ctx, 24, 36, w1, 20, 6);
    ctx.fill();
  }
  text(ctx, String(g.p1.hp), 412, 46, 14, PALETTE.white, 'left');
  // Timer.
  ctx.fillStyle = '#1c1030';
  roundRect(ctx, 438, 14, 84, 48, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ranggaLight;
  ctx.lineWidth = 2;
  roundRect(ctx, 438, 14, 84, 48, 8);
  ctx.stroke();
  text(ctx, String(Math.max(0, g.timer)), 480, 40, 30, PALETTE.white);
  // Player 2, right.
  text(ctx, 'LARAS BAYU', 936, 26, 15, PALETTE.larasLight, 'right');
  ctx.fillStyle = '#241428';
  roundRect(ctx, 556, 36, 380, 20, 6);
  ctx.fill();
  ctx.fillStyle = hpColor(g.p2.hp / 100);
  const w2 = 380 * (g.p2.hp / 100);
  if (w2 > 0) {
    roundRect(ctx, 556 + (380 - w2), 36, w2, 20, 6);
    ctx.fill();
  }
  text(ctx, String(g.p2.hp), 548, 46, 14, PALETTE.white, 'right');
  // Round-win pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < g.wins.p1 ? PALETTE.rangga : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(36 + i * 22, 62, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < g.wins.p2 ? PALETTE.laras : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(924 - i * 22, 62, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawBanner(ctx, g) {
  let main = '';
  let sub = '';
  if (g.phase === 'intro') {
    main = g.phaseFrames < 60 ? 'ROUND ' + g.round : 'FIGHT!';
  } else if (g.phase === 'roundEnd') {
    if (g.roundEndKind === 'ko') main = 'K.O.!';
    else if (g.roundEndKind === 'timeout') main = 'TIME UP';
    else if (g.roundEndKind === 'doubleko') main = 'DOUBLE K.O.!';
    if (g.roundWinner) {
      sub = (g.roundWinner === 'p1' ? 'RANGGA API' : 'LARAS BAYU') + ' MENANG RONDE ' + g.round;
    } else {
      sub = 'RONDE DIULANG';
    }
  }
  if (!main) {
    // During the fight the banner zone is free: keep the title readable.
    if (g.phase === 'fight') text(ctx, 'EMBER CLASH', 480, 100, 18, 'rgba(255, 233, 168, 0.85)');
    return;
  }
  text(ctx, main, 480, 108, 54, '#ffe9a8');
  if (sub) text(ctx, sub, 480, 152, 20, PALETTE.white);
}

export function drawControlsBar(ctx, g) {
  ctx.fillStyle = 'rgba(10, 6, 20, 0.66)';
  ctx.fillRect(0, 484, CANVAS_WIDTH, 56);
  text(ctx, 'P1  A/D gerak · W lompat · S block · F jab · G kick · H special', 24, 502, 13, '#ffd9a8', 'left');
  text(ctx, 'P2  ←/→ gerak · ↑ lompat · ↓ block · 1 jab · 2 kick · 3 special', 936, 502, 13, '#b8fff2', 'right');
  text(
    ctx,
    GAME_TITLE + ' — ' + STAGE_NAME + ' · RONDE ' + g.round + ' · Best-of-3 · 60 detik · Block = 1 chip damage',
    480,
    526,
    13,
    PALETTE.white,
  );
}

function drawWave(ctx, wave) {
  if (!wave) return;
  const alpha = Math.max(0, wave.life / 26);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#ff7a1a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(wave.x, 352, 34, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.strokeStyle = '#17c3a5';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(wave.x, 352, 22, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.arc(wave.x + wave.dir * 34, 352, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSparks(ctx, g) {
  for (const spark of g.fx.sparks) {
    const alpha = spark.life / spark.max;
    const color = spark.kind === 'block' ? '#7dd8ff' : spark.kind === 'special' ? '#ff9a3d' : '#ffd23e';
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      const len = 14 + (spark.max - spark.life) * 1.8;
      ctx.beginPath();
      ctx.moveTo(spark.x, spark.y);
      ctx.lineTo(spark.x + Math.cos(angle) * len, spark.y + Math.sin(angle) * len);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawFloatTexts(ctx, g) {
  // Floats are drawn AFTER sparks so damage numbers are never covered.
  for (const item of g.fx.floats) {
    const alpha = Math.min(1, item.life / 18);
    ctx.save();
    ctx.globalAlpha = alpha;
    text(ctx, item.text, item.x, item.y, 22, item.text.startsWith('BLOCK') ? '#9fdcff' : '#ffe14d');
    ctx.restore();
  }
}

export function drawMenuScreen(ctx, g) {
  drawStage(ctx);
  drawFighter(ctx, g.p1);
  drawFighter(ctx, g.p2);
  ctx.fillStyle = 'rgba(12, 6, 24, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  text(ctx, GAME_TITLE, 480, 92, 64, '#ffb347');
  text(ctx, 'DUEL DUA PEMAIN — ' + STAGE_NAME, 480, 140, 20, PALETTE.white);
  text(ctx, 'RANGGA API  vs  LARAS BAYU', 480, 178, 22, '#ffd9a8');
  // Start button.
  g.ui.start = { x: 330, y: 218, w: 300, h: 56 };
  ctx.fillStyle = '#ff7a1a';
  roundRect(ctx, 330, 218, 300, 56, 12);
  ctx.fill();
  text(ctx, 'MULAI — ENTER / KLIK', 480, 247, 22, '#ffffff');
  // Controls, one column per player.
  ctx.fillStyle = PALETTE.hudBack;
  roundRect(ctx, 120, 300, 330, 150, 12);
  ctx.fill();
  roundRect(ctx, 510, 300, 330, 150, 12);
  ctx.fill();
  text(ctx, 'PEMAIN 1 — RANGGA', 285, 322, 16, PALETTE.ranggaLight);
  text(ctx, 'A / D — gerak', 285, 350, 15, PALETTE.white);
  text(ctx, 'W — lompat · S — block', 285, 376, 15, PALETTE.white);
  text(ctx, 'F — jab · G — kick · H — special', 285, 402, 15, PALETTE.white);
  text(ctx, 'PEMAIN 2 — LARAS', 675, 322, 16, PALETTE.larasLight);
  text(ctx, '← / → — gerak', 675, 350, 15, PALETTE.white);
  text(ctx, '↑ — lompat · ↓ — block', 675, 376, 15, PALETTE.white);
  text(ctx, '1 — jab · 2 — kick · 3 — special', 675, 402, 15, PALETTE.white);
  text(ctx, 'Best-of-3 · 60 detik per ronde · KO atau timeout · Block = 1 chip damage', 480, 478, 15, PALETTE.white);
}

export function drawMatchEndScreen(ctx, g) {
  ctx.fillStyle = 'rgba(12, 6, 24, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const winner = g.matchWinner === 'p1' ? 'RANGGA API' : 'LARAS BAYU';
  const color = g.matchWinner === 'p1' ? PALETTE.ranggaLight : PALETTE.larasLight;
  text(ctx, winner + ' MENANG!', 480, 170, 52, color);
  text(ctx, 'SKOR RONDE  ' + g.wins.p1 + ' — ' + g.wins.p2, 480, 230, 24, PALETTE.white);
  text(ctx, GAME_TITLE + ' — ' + STAGE_NAME, 480, 268, 17, '#ffd9a8');
  g.ui.rematch = { x: 250, y: 310, w: 200, h: 54 };
  g.ui.menuBtn = { x: 510, y: 310, w: 200, h: 54 };
  ctx.fillStyle = '#ff7a1a';
  roundRect(ctx, 250, 310, 200, 54, 12);
  ctx.fill();
  text(ctx, 'REMATCH (R)', 350, 338, 19, '#ffffff');
  ctx.fillStyle = '#2c4a63';
  roundRect(ctx, 510, 310, 200, 54, 12);
  ctx.fill();
  text(ctx, 'MENU (M)', 610, 338, 19, '#ffffff');
}

export function renderGame(ctx, g) {
  if (!g.ui) g.ui = {};
  if (g.phase === 'menu') {
    drawMenuScreen(ctx, g);
    return;
  }
  drawStage(ctx);
  drawWave(ctx, g.fx.wave);
  drawFighter(ctx, g.p2);
  drawFighter(ctx, g.p1);
  drawSparks(ctx, g);
  drawFloatTexts(ctx, g);
  drawHealthBars(ctx, g);
  drawBanner(ctx, g);
  drawControlsBar(ctx, g);
  if (g.phase === 'matchEnd') {
    drawMatchEndScreen(ctx, g);
  }
}
