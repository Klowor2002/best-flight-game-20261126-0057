// Skyward Sortie — staged screenshot scenes behind ?shot=cover|rings|coast|title.
// Each scene starts a real mission through the normal entry point and then
// sets the flight state by hand to a moment that shows that sortie at its
// most readable: the runway big on final, the amber ring ahead in a bank,
// the dusk coast with the fuel light on. The renderer then draws exactly
// the frame a player would see — nothing is composited or faked.
(function () {
  'use strict';
  var SK = window.SK = window.SK || {};

  var Shots = SK.Shots = {};

  function freeze(state, elapsed, propPhase) {
    state.elapsed = elapsed;
    state.propPhase = propPhase;
    state.messageT = 99;
    state.paused = false;
  }

  Shots.stage = function (state, name) {
    if (name === 'rings') {
      SK.Flight.startMission(state, 1);
      state.dist = 2050;
      state.x = 55;
      state.alt = 1290;
      state.speed = 141;
      state.throttle = 0.74;
      state.pitch = 2;
      state.bank = 13;
      state.heading = 58;
      state.fuel = 74;
      state.score = 1640;
      state.time = 54;
      state.ringIndex = 1;
      state.ringsPassed = 1;
      state.vspeed = 260;
      state.message = 'RING 2 AHEAD — CLIMB AND TURN RIGHT';
      freeze(state, 3.1, 2.2);
      return;
    }
    if (name === 'coast') {
      SK.Flight.startMission(state, 2);
      state.dist = 6300;
      state.x = 120;
      state.alt = 690;
      state.speed = 122;
      state.throttle = 0.48;
      state.pitch = -1;
      state.bank = -17;
      state.heading = 268;
      state.fuel = 19;
      state.hull = 82;
      state.score = 1980;
      state.time = 96;
      state.lowFuel = true;
      state.vspeed = -160;
      state.message = 'LOW FUEL — CRUISE LEAN, GLIDE THE LAST VALLEY';
      freeze(state, 2.05, 4.0);
      return;
    }
    if (name === 'title') {
      SK.Flight.startMission(state, 1);
      state.mode = 'title';
      state.dist = 1150;
      state.alt = 1480;
      state.speed = 132;
      state.throttle = 0.62;
      state.pitch = 1;
      state.bank = 6;
      state.heading = 45;
      state.fuel = 88;
      state.score = 0;
      state.time = 0;
      state.message = '';
      freeze(state, 1.4, 0.7);
      return;
    }
    // Default and cover: the landing final, runway filling the windscreen.
    SK.Flight.startMission(state, 0);
    var runway = SK.Terrain.runway(state.mission);
    state.dist = runway.start - 760;
    state.x = 14;
    state.alt = 196;
    state.speed = 94;
    state.throttle = 0.34;
    state.pitch = -4;
    state.bank = -3;
    state.heading = 90;
    state.fuel = 71;
    state.score = 1180;
    state.time = 68;
    state.vspeed = -540;
    state.message = 'FINAL — RUNWAY 09, GEAR DOWN, FLAPS SET';
    freeze(state, 2.4, 1.1);
  };
})();
