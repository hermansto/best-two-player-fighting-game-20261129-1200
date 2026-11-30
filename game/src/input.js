// Ember Clash — keyboard and mouse input. One job: turn raw keys into per-frame input.
import { CONTROLS_P1, CONTROLS_P2 } from './config.js';

export function createInput() {
  return {
    down: new Set(),
    pressed: new Set(),
    clickX: -1,
    clickY: -1,
    clickPending: false,
  };
}

export function attachInput(input, element) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.down.add(event.code);
    input.pressed.add(event.code);
    if (
      event.code === 'ArrowLeft' ||
      event.code === 'ArrowRight' ||
      event.code === 'ArrowUp' ||
      event.code === 'ArrowDown' ||
      event.code === 'Space'
    ) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    input.down.delete(event.code);
  });
  window.addEventListener('blur', () => {
    input.down.clear();
    input.pressed.clear();
  });
  element.addEventListener('mousedown', (event) => {
    const rect = element.getBoundingClientRect();
    const scaleX = element.width / rect.width;
    const scaleY = element.height / rect.height;
    input.clickX = (event.clientX - rect.left) * scaleX;
    input.clickY = (event.clientY - rect.top) * scaleY;
    input.clickPending = true;
  });
}

function takePressed(input, code) {
  if (input.pressed.has(code)) {
    input.pressed.delete(code);
    return true;
  }
  return false;
}

function playerFrame(input, controls) {
  const left = input.down.has(controls.left);
  const right = input.down.has(controls.right);
  const move = (right ? 1 : 0) - (left ? 1 : 0);
  let attack = null;
  if (takePressed(input, controls.jab) || (controls.jabAlt && takePressed(input, controls.jabAlt))) {
    attack = 'jab';
  } else if (takePressed(input, controls.kick) || (controls.kickAlt && takePressed(input, controls.kickAlt))) {
    attack = 'kick';
  } else if (takePressed(input, controls.special) || (controls.specialAlt && takePressed(input, controls.specialAlt))) {
    attack = 'special';
  }
  return {
    move,
    jump: takePressed(input, controls.jump),
    block: input.down.has(controls.block),
    attack,
  };
}

export function readFrameInput(input) {
  const frame = {
    p1: playerFrame(input, CONTROLS_P1),
    p2: playerFrame(input, CONTROLS_P2),
    enter: takePressed(input, 'Enter'),
    rematch: takePressed(input, 'KeyR'),
    menu: takePressed(input, 'KeyM'),
    click: null,
  };
  if (input.clickPending) {
    input.clickPending = false;
    frame.click = { x: input.clickX, y: input.clickY };
  }
  input.pressed.clear();
  return frame;
}

export function clearHeldKeys(input) {
  input.down.clear();
  input.pressed.clear();
}
