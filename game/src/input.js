// Skyward Sortie — pilot input. Keyboard and mouse both feed one intent
// object the flight model reads: pitch and bank in -1..1, plus a throttle
// rate. Arrows / WASD fly, the mouse steers toward where it sits on the
// windscreen, the wheel works the throttle quadrant, and Enter / click
// confirm whatever the current screen is asking for.
(function () {
  'use strict';
  var SK = window.SK = window.SK || {};

  var Input = SK.Input = {
    keys: {},
    mouseX: null,
    mouseY: null,
    mouseActive: false,
    confirmPressed: false,
    restartPressed: false,
    pausePressed: false,
    mutePressed: false,
    wheelDelta: 0
  };

  Input.attach = function (canvas, onFirstGesture) {
    window.addEventListener('keydown', function (ev) {
      Input.keys[ev.code] = true;
      if (ev.code === 'Enter' || ev.code === 'Space') { Input.confirmPressed = true; onFirstGesture(); }
      if (ev.code === 'KeyR') Input.restartPressed = true;
      if (ev.code === 'KeyP') Input.pausePressed = true;
      if (ev.code === 'KeyM') Input.mutePressed = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(ev.code) >= 0) ev.preventDefault();
    });
    window.addEventListener('keyup', function (ev) { Input.keys[ev.code] = false; });
    canvas.addEventListener('mousemove', function (ev) {
      var rect = canvas.getBoundingClientRect();
      Input.mouseX = (ev.clientX - rect.left) / rect.width;
      Input.mouseY = (ev.clientY - rect.top) / rect.height;
      Input.mouseActive = true;
    });
    canvas.addEventListener('mousedown', function () { Input.confirmPressed = true; onFirstGesture(); });
    canvas.addEventListener('wheel', function (ev) {
      Input.wheelDelta += ev.deltaY;
      ev.preventDefault();
    }, { passive: false });
  };

  // The intent for this frame. Pitch is +1 nose-up (climb), -1 nose-down;
  // bank is +1 right wing down. Keyboard wins while a key is held;
  // otherwise a mouse that has moved onto the canvas steers gently
  // toward its point — up on the windscreen climbs, down descends.
  Input.readIntent = function () {
    var keys = Input.keys;
    var pitch = 0;
    var bank = 0;
    var throttleDelta = 0;
    if (keys['ArrowUp']) pitch = 1;
    if (keys['ArrowDown']) pitch = -1;
    if (keys['ArrowLeft'] || keys['KeyA']) bank = -1;
    if (keys['ArrowRight'] || keys['KeyD']) bank = 1;
    if (keys['KeyW']) throttleDelta += 0.55;
    if (keys['KeyS']) throttleDelta -= 0.55;
    if (Input.wheelDelta) {
      throttleDelta += SK.clamp(-Input.wheelDelta / 240, -0.8, 0.8);
      Input.wheelDelta = 0;
    }
    if (pitch === 0 && bank === 0 && Input.mouseActive && Input.mouseX !== null) {
      bank = SK.clamp((Input.mouseX - 0.5) * 2.4, -1, 1);
      pitch = SK.clamp((0.46 - Input.mouseY) * 1.7, -1, 1);
      if (Math.abs(bank) < 0.08) bank = 0;
      if (Math.abs(pitch) < 0.08) pitch = 0;
    }
    return { pitch: pitch, bank: bank, throttleDelta: throttleDelta };
  };

  Input.takeConfirm = function () {
    var was = Input.confirmPressed;
    Input.confirmPressed = false;
    return was;
  };
  Input.takeRestart = function () {
    var was = Input.restartPressed;
    Input.restartPressed = false;
    return was;
  };
  Input.takePause = function () {
    var was = Input.pausePressed;
    Input.pausePressed = false;
    return was;
  };
  Input.takeMute = function () {
    var was = Input.mutePressed;
    Input.mutePressed = false;
    return was;
  };
})();
