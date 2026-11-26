// Skyward Sortie — boot and the main loop. A fixed-step simulation (the
// same step whatever the display rate) feeds the world renderer and the
// cockpit; screenshot scenes (?shot=...) freeze one staged frame instead
// of running the loop, so the maker's renders are deterministic.
(function () {
  'use strict';
  var SK = window.SK = window.SK || {};
  var C = SK.Config;

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var status = document.getElementById('status');
  var state = SK.Flight.create();
  state.mode = 'title';
  state.mission = SK.Missions[1];
  state.clouds = SK.Terrain.makeClouds(41);

  try {
    var saved = window.localStorage.getItem(C.bestKey);
    if (saved) state.best = Number(saved) || 0;
  } catch (err) { /* best score is a nicety, never a dependency */ }

  var params = new URLSearchParams(window.location.search);
  var shotName = params.get('shot');
  var isShot = typeof shotName === 'string' && shotName.length > 0;
  if (isShot) SK.Shots.stage(state, shotName);

  SK.Input.attach(canvas, function () { SK.Audio.unlock(); });
  window.addEventListener('blur', function () { SK.Input.keys = {}; });

  function saveBest() {
    if (state.score > state.best) {
      state.best = state.score;
      try { window.localStorage.setItem(C.bestKey, String(Math.round(state.best))); } catch (err) {}
    }
  }

  function handleEvents() {
    for (var i = 0; i < state.events.length; i++) {
      var ev = state.events[i];
      if (ev === 'ring') SK.Audio.ring();
      else if (ev === 'warn') SK.Audio.warn();
      else if (ev === 'crash' || ev === 'thud') SK.Audio.thud();
      else if (ev === 'finish' || ev === 'landed' || ev === 'complete') SK.Audio.success();
    }
  }

  function handleScreenKeys() {
    if (SK.Input.takeMute()) {
      var nowMuted = !SK.Audio.isMuted();
      SK.Audio.setMuted(nowMuted);
    }
    if (SK.Input.takePause() && state.mode === 'fly') state.paused = !state.paused;
    if (SK.Input.takeRestart()) {
      SK.Flight.startMission(state, state.missionIndex);
      return;
    }
    if (SK.Input.takeConfirm()) {
      SK.Audio.unlock();
      if (state.mode === 'title') SK.Flight.startMission(state, 0);
      else if (state.mode === 'done') SK.Flight.startMission(state, state.missionIndex + 1);
    }
  }

  var lastStatus = '';
  function announce() {
    var text = state.mode === 'title' ? 'Skyward Sortie title screen'
      : state.mode === 'done' && state.result ? state.result.title + '. Score ' + state.result.score
      : state.mission.name + ': altitude ' + Math.round(state.alt) + ' feet, speed ' + Math.round(state.speed) + ' knots';
    if (text !== lastStatus) { lastStatus = text; if (status) status.textContent = text; }
  }

  function draw() {
    SK.Render.drawWorld(ctx, state);
    SK.Cockpit.draw(ctx, state);
  }

  if (isShot) {
    // One staged frame, redrawn identically: the screenshot is the game.
    var shotDraw = function () {
      draw();
      window.__shotReady = true;
      requestAnimationFrame(shotDraw);
    };
    requestAnimationFrame(shotDraw);
    return;
  }

  var last = performance.now();
  var accumulator = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var delta = Math.min((now - last) / 1000, 0.1);
    last = now;
    handleScreenKeys();
    var intent = SK.Input.readIntent();
    accumulator += delta;
    var guard = 0;
    while (accumulator >= C.step && guard < 8) {
      SK.Flight.step(state, intent, C.step);
      handleEvents();
      accumulator -= C.step;
      guard += 1;
    }
    if (state.mode === 'done') saveBest();
    SK.Audio.updateEngine(state.throttle, state.speed, state.mode === 'fly');
    draw();
    announce();
  }
  requestAnimationFrame(frame);
})();
