// Skyward Sortie — the flight model and the sortie rules. One state
// object, one fixed-step update: throttle makes speed, speed and pitch
// make climb, bank makes heading and lateral drift. Stall, overspeed
// stress, fuel burn and hull damage all live here, as do the three ways a
// sortie can end — a landing judged on speed, sink and centreline, a ring
// run counted ring by ring, and a beacon arrival paid out on fuel saved.
(function () {
  'use strict';
  var SK = window.SK = window.SK || {};
  var C = SK.Config;

  var Flight = SK.Flight = {};

  Flight.create = function () {
    return {
      mode: 'title',
      paused: false,
      missionIndex: 0,
      mission: SK.Missions[0],
      alt: 1400, speed: 128, heading: 45, throttle: 0.6,
      pitch: 0, bank: 0, x: 0, dist: 0, vspeed: 0,
      fuel: 90, hull: 100, score: 0, best: 0, time: 0,
      ringIndex: 0, ringsPassed: 0, goArounds: 0,
      stall: false, engineOut: false, overspeeding: false,
      lowFuel: false, shake: 0, propPhase: 0, elapsed: 0,
      message: '', messageT: 0, result: null, events: [],
      clouds: SK.Terrain.makeClouds(3)
    };
  };

  Flight.startMission = function (state, index) {
    var mission = SK.missionByIndex(index);
    state.missionIndex = ((index % SK.Missions.length) + SK.Missions.length) % SK.Missions.length;
    state.mission = mission;
    state.mode = 'fly';
    state.paused = false;
    state.alt = mission.startAlt;
    state.speed = mission.startSpeed;
    state.heading = mission.heading;
    state.throttle = mission.startThrottle;
    state.pitch = 0;
    state.bank = 0;
    state.x = 0;
    state.dist = 0;
    state.vspeed = 0;
    state.fuel = mission.startFuel;
    state.hull = 100;
    state.score = 0;
    state.time = 0;
    state.ringIndex = 0;
    state.ringsPassed = 0;
    state.goArounds = 0;
    state.stall = false;
    state.engineOut = false;
    state.result = null;
    state.message = mission.shortName + ' — ' + mission.goal;
    state.messageT = 4;
    state.clouds = SK.Terrain.makeClouds(index * 31 + 7);
    state.events.push('start');
  };

  function finishSortie(state, kind, title, detail, score) {
    state.mode = 'done';
    state.score = Math.max(0, Math.round(score));
    state.result = { kind: kind, title: title, detail: detail, score: state.score };
    state.events.push(kind === 'crashed' ? 'crash' : 'finish');
  }

  function judgeTouchdown(state) {
    var mission = state.mission;
    var speed = state.speed;
    var sink = state.vspeed;
    var gentle = speed <= C.touchdownMaxSpeed && sink >= -C.touchdownMaxSink;
    if (mission.kind === 'landing') {
      var runway = SK.Terrain.runway(mission);
      var onStrip = state.dist >= runway.start - 60 && state.dist <= runway.end && Math.abs(state.x) < 58;
      if (onStrip && gentle) {
        var centreBonus = Math.round((58 - Math.abs(state.x)) * 9);
        var fuelBonus = Math.round(state.fuel * 8);
        finishSortie(state, 'landed', 'GREASED IT ON RUNWAY 09',
          'Touchdown ' + Math.round(speed) + ' kt at ' + Math.abs(Math.round(sink)) + ' fpm, ' +
          Math.abs(Math.round(state.x)) + ' m off the centreline.',
          state.score + 1200 + centreBonus + fuelBonus - state.goArounds * 150);
        return;
      }
      if (onStrip) {
        state.hull -= speed > C.touchdownMaxSpeed + 24 || sink < -1150 ? 70 : 38;
        state.events.push('thud');
        if (state.hull <= 0) {
          finishSortie(state, 'crashed', 'THE KESTREL IS BENT', 'Far too fast and far too hard — the gear folded on the strip.', state.score * 0.4);
        } else {
          finishSortie(state, 'rough', 'A ROUGH ARRIVAL', 'Down in one piece, but the engineers will have words. Hull at ' + Math.round(state.hull) + '%.', state.score + 420);
        }
        return;
      }
      if (speed <= 74 && sink >= -520) {
        state.hull -= 22;
        finishSortie(state, 'rough', 'OFF-FIELD LANDING', 'You put her down in the fields short of the strip. Walk-away landing, red face.', state.score + 260);
        return;
      }
      finishSortie(state, 'crashed', 'DOWN IN THE FIELDS', 'Too fast, too steep, and not a runway in sight.', state.score * 0.35);
      return;
    }
    // Rings and beacon sorties: the ground is never the plan.
    if (speed <= 72 && sink >= -520) {
      var progress = SK.clamp(state.dist / mission.targetDist, 0, 1);
      finishSortie(state, 'rough', 'FORCED LANDING', 'Down safely in a field at ' + Math.round(progress * 100) + '% of the route. The sortie is over.', state.score + Math.round(progress * 300));
    } else {
      finishSortie(state, 'crashed', 'THE VALLEY WINS', 'A fast, steep arrival the airframe could not take.', state.score * 0.35);
    }
  }

  // Metres to the thing the HUD should point at, and its label.
  Flight.targetInfo = function (state) {
    var mission = state.mission;
    if (mission.kind === 'landing') {
      var runway = SK.Terrain.runway(mission);
      return { label: 'RUNWAY 09', remain: Math.max(0, runway.start - state.dist) };
    }
    if (mission.kind === 'rings') {
      var ring = mission.rings[Math.min(state.ringIndex, mission.rings.length - 1)];
      return { label: 'RING ' + (Math.min(state.ringIndex, mission.rings.length - 1) + 1) + '/6', remain: Math.max(0, ring.at - state.dist) };
    }
    return { label: 'LIGHTHOUSE', remain: Math.max(0, mission.targetDist - state.dist) };
  };

  Flight.step = function (state, input, dt) {
    state.events.length = 0;
    state.elapsed += dt;
    state.propPhase += dt * (4 + state.throttle * 46 + state.speed * 0.05);
    if (state.messageT > 0) state.messageT -= dt;
    if (state.mode !== 'fly' || state.paused) return;

    var mission = state.mission;
    state.time += dt;

    // --- controls: the stick moves pitch and bank toward what is asked,
    // with authority that fades as the wing slows toward the stall.
    if (input.throttleDelta) {
      state.throttle = SK.clamp(state.throttle + input.throttleDelta * dt, 0, 1);
    }
    var authority = SK.clamp(state.speed / 95, 0.32, 1);
    var pitchTarget = input.pitch * 15;
    var bankTarget = input.bank * 44;
    state.pitch += (pitchTarget - state.pitch) * Math.min(1, dt * 3.4 * authority);
    state.bank += (bankTarget - state.bank) * Math.min(1, dt * 2.9 * authority);

    // --- engine and fuel: an empty tank means the lever does nothing.
    state.engineOut = state.fuel <= 0;
    var lever = state.engineOut ? 0 : state.throttle;
    if (!state.engineOut) {
      state.fuel = Math.max(0, state.fuel - (0.085 + lever * 0.30) * dt);
    }
    state.lowFuel = state.fuel > 0 && state.fuel < 22;

    // --- speed: thrust against drag, bank drag and the climb bill.
    var thrust = lever * 30;
    var drag = 5 + state.speed * 0.092 + Math.abs(state.bank) * 0.05;
    if (state.speed > 180) drag += (state.speed - 180) * 0.14;
    var climbBill = state.pitch * 1.02;
    state.speed += (thrust - drag - climbBill) * dt;
    state.speed = SK.clamp(state.speed, 24, C.maxSpeed);

    // --- heading and drift across the valley floor.
    var speedMs = state.speed * 0.5144;
    state.heading += state.bank * 0.36 * dt * SK.clamp(state.speed / 120, 0.5, 1.3);
    var deviation = SK.headingDelta(mission.heading, state.heading) * Math.PI / 180;
    state.x += (Math.sin(deviation) + Math.sin(state.bank * Math.PI / 180) * 0.22) * speedMs * dt;
    state.x = SK.clamp(state.x, -2400, 2400);
    var prevDist = state.dist;
    state.dist += Math.cos(deviation) * speedMs * dt;

    // --- climb and the stall: slow wings stop holding the aeroplane up.
    state.stall = state.speed < C.stallSpeed && state.alt > 2;
    var climb = state.pitch * 64 * SK.clamp(state.speed / 112, 0.4, 1.25);
    var sink = 300 - lever * 215;
    if (state.engineOut) sink += 260;
    state.vspeed = climb - sink;
    if (state.stall) {
      state.vspeed -= (C.stallSpeed + 14 - state.speed) * 42;
      state.pitch -= dt * 9;
      state.shake = Math.min(1, state.shake + dt * 5);
      if (Math.random() < dt * 2) state.events.push('warn');
    }
    state.vspeed = SK.clamp(state.vspeed, -2700, 2500);
    state.alt += state.vspeed / 60 * dt;

    // --- airframe stress at overspeed.
    state.overspeeding = state.speed > C.overspeed;
    if (state.overspeeding) {
      state.hull -= dt * 2.4;
      state.shake = Math.min(0.7, state.shake + dt * 2);
      if (state.hull <= 0) {
        finishSortie(state, 'crashed', 'SHE CAME APART', 'Overspeed tore at the airframe until it gave up.', state.score * 0.4);
        return;
      }
    } else {
      state.shake = Math.max(0, state.shake - dt * 2.4);
    }
    state.alt = Math.min(state.alt, 3400);

    // --- gentle progress points for distance honestly flown.
    state.score += dt * state.speed * 0.018;

    // --- rings are judged the moment their plane is crossed.
    if (mission.kind === 'rings' && state.ringIndex < mission.rings.length) {
      var ring = mission.rings[state.ringIndex];
      if (prevDist < ring.at && state.dist >= ring.at) {
        if (Math.abs(state.x - ring.x) <= 88 && Math.abs(state.alt - ring.alt) <= 135) {
          state.ringsPassed += 1;
          state.score += 350;
          state.message = 'RING ' + (state.ringIndex + 1) + '/6 — THREADED! +350';
          state.events.push('ring');
        } else {
          state.message = 'RING ' + (state.ringIndex + 1) + '/6 MISSED — line up the amber ring';
          state.events.push('warn');
        }
        state.messageT = 3;
        state.ringIndex += 1;
        if (state.ringIndex >= mission.rings.length) {
          var bonus = state.ringsPassed >= 5 ? 700 : state.ringsPassed * 90;
          finishSortie(state, state.ringsPassed >= 4 ? 'complete' : 'rough',
            state.ringsPassed >= 5 ? 'RING RUN MASTERED' : 'RING RUN FLOWN',
            'Threaded ' + state.ringsPassed + ' of 6 rings in ' + Math.round(state.time) + ' seconds.',
            state.score + bonus + Math.round(state.fuel * 3));
          return;
        }
      }
    }

    // --- the beacon pays out on arrival, richer the more fuel remains.
    if (mission.kind === 'beacon' && state.dist >= mission.targetDist) {
      finishSortie(state, 'complete',
        state.fuel <= 0.5 ? 'DEAD-STICK ARRIVAL!' : 'BEACON REACHED',
        'Over the Ember Coast lighthouse with ' + Math.round(state.fuel) + '% fuel still in the tank.',
        state.score + 850 + Math.round(state.fuel * 13));
      return;
    }

    // --- a landing flown past the strip becomes a go-around, not a wall.
    if (mission.kind === 'landing') {
      var strip = SK.Terrain.runway(mission);
      if (state.dist > strip.end + 60 && state.alt > 30) {
        state.goArounds += 1;
        state.score = Math.max(0, state.score - 120);
        state.dist -= (mission.runwayLength + 2500);
        state.message = 'OVERSHOT — GOING AROUND (' + state.goArounds + ')';
        state.messageT = 3.5;
      }
    }

    // --- the ground ends every argument.
    if (state.alt <= 0) {
      state.alt = 0;
      judgeTouchdown(state);
    }
  };
})();
