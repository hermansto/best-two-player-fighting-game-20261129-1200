// Ember Clash — entry point. One job: wire input, loop, screens and URL modes.
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { createGame, beginMatch, stepGame } from './state.js';
import { rematchGame, toMenu } from './rounds.js';
import { attachInput, createInput, readFrameInput } from './input.js';
import { renderGame } from './render.js';
import { applyShot } from './shots.js';
import { runSelfTests } from './selftest.js';
import {
  ensureAudio,
  playBlock,
  playHit,
  playKo,
  playRoundStart,
  startMenuMusic,
  stopMusic,
} from './audio.js';

function inside(rect, point) {
  if (!rect || !point) return false;
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.w &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.h
  );
}

export function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const game = createGame();
  const input = createInput();
  attachInput(input, canvas);
  const params = new URLSearchParams(window.location.search);

  if (params.has('selftest')) {
    const result = runSelfTests();
    const pre = document.getElementById('selftest-output');
    if (pre) pre.textContent = result.text;
    document.title = result.summary;
    console.log(result.text);
    renderGame(ctx, game);
    return game;
  }

  const shot = params.get('shot');
  if (shot) {
    applyShot(game, shot);
    renderGame(ctx, game);
  }

  let last = 0;
  let acc = 0;
  let lastPhase = game.phase;
  let lastRoundWinner = null;

  function frame(ts) {
    requestAnimationFrame(frame);
    if (!last) last = ts;
    acc += ts - last;
    last = ts;
    const frameInput = readFrameInput(input);
    if (frameInput.click) ensureAudio();

    // Menu and match-end buttons (mouse) and keys.
    if (game.phase === 'menu') {
      if (frameInput.enter || inside(game.ui.start, frameInput.click)) {
        ensureAudio();
        stopMusic();
        beginMatch(game);
        playRoundStart();
      }
    } else if (game.phase === 'matchEnd') {
      if (frameInput.rematch || inside(game.ui.rematch, frameInput.click)) {
        ensureAudio();
        rematchGame(game);
        playRoundStart();
      } else if (frameInput.menu || inside(game.ui.menuBtn, frameInput.click)) {
        toMenu(game);
        startMenuMusic();
      }
    }

    let steps = 0;
    while (acc >= 1000 / 60 && steps < 5) {
      // Sound cues on state changes, read after the step.
      const hpBefore = [game.p1.hp, game.p2.hp];
      stepGame(game, frameInput);
      if (game.p1.hp < hpBefore[0] || game.p2.hp < hpBefore[1]) {
        const hit = game.p2.hp < hpBefore[1] ? game.p1.attack : game.p2.attack;
        if (game.p1.hp < hpBefore[0] && game.p2.hp < hpBefore[1]) playHit('kick');
        else if (game.p1.hp === hpBefore[0] - 1 || game.p2.hp === hpBefore[1] - 1) playBlock();
        else playHit(hit || 'jab');
      }
      acc -= 1000 / 60;
      steps += 1;
      // Only the first step of the frame consumes the edge-triggered input.
      frameInput.p1.attack = null;
      frameInput.p2.attack = null;
      frameInput.p1.jump = false;
      frameInput.p2.jump = false;
    }
    if (acc > 1000 / 60) acc = 0;

    if (game.phase !== lastPhase) {
      if (game.phase === 'roundEnd' && game.roundEndKind === 'ko') playKo();
      if (game.phase === 'menu') startMenuMusic();
      lastPhase = game.phase;
    }
    if (game.roundWinner !== lastRoundWinner) lastRoundWinner = game.roundWinner;

    renderGame(ctx, game);
  }

  startMenuMusic();
  requestAnimationFrame(frame);
  return game;
}

boot();
