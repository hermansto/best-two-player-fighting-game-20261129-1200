// input.js — one job: keyboard state for both players + mouse clicks for menus.
var EmberInput = (function () {
  var held = {};
  var pressed = {};
  var click = null;

  function keyDown(e) {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].indexOf(e.code) >= 0) { e.preventDefault(); }
    if (!held[e.code]) { pressed[e.code] = true; }
    held[e.code] = true;
    if (typeof EmberAudio !== "undefined") { EmberAudio.unlockAudio(); }
  }
  function keyUp(e) { held[e.code] = false; }
  function isHeld(code) { return !!held[code]; }
  function wasPressed(code) { return !!pressed[code]; }
  function endFrame() { pressed = {}; click = null; }

  function bind(canvas) {
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    canvas.addEventListener("mousedown", function (e) {
      var r = canvas.getBoundingClientRect();
      click = { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
      if (typeof EmberAudio !== "undefined") { EmberAudio.unlockAudio(); }
    });
  }
  function getClick() { return click; }
  function clearKeys() { held = {}; pressed = {}; }

  return { bind: bind, isHeld: isHeld, wasPressed: wasPressed, endFrame: endFrame, getClick: getClick, clearKeys: clearKeys };
})();
