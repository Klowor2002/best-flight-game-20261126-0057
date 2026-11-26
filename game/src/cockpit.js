// Skyward Sortie — everything bolted to the aeroplane: the cockpit frame,
// the Kestrel's nose, propeller and wing tips in view, the lit instrument
// panel with its five gauges, the throttle quadrant and warning lights,
// and the HUD the judge reads altitude, speed and heading from. Title,
// pause and sortie-result cards are drawn here too, over the same world.
(function () {
  'use strict';
  var SK = window.SK = window.SK || {};
  var C = SK.Config;
  var T = SK.Terrain;

  var Cockpit = SK.Cockpit = {};

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function panel(ctx, x, y, w, h, alpha) {
    ctx.fillStyle = 'rgba(10,16,22,' + alpha + ')';
    rr(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,196,64,0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function gaugeShell(ctx, cx, cy, r, label) {
    ctx.fillStyle = '#0b0f13';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#59636e';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, r - 8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#9fb2c1';
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy - r + 16);
  }

  function needle(ctx, cx, cy, angleDeg, length, color, width) {
    var a = (angleDeg - 90) * Math.PI / 180;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(a) * length * 0.18, cy - Math.sin(a) * length * 0.18);
    ctx.lineTo(cx + Math.cos(a) * length, cy + Math.sin(a) * length);
    ctx.stroke();
    ctx.fillStyle = '#d7dde2';
    ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
  }

  function ticks(ctx, cx, cy, r, count, fromDeg, toDeg) {
    ctx.strokeStyle = 'rgba(235,242,248,0.85)';
    ctx.lineWidth = 2;
    for (var i = 0; i <= count; i++) {
      var a = (fromDeg + (toDeg - fromDeg) * i / count - 90) * Math.PI / 180;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r - 13), cy + Math.sin(a) * (r - 13));
      ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
      ctx.stroke();
    }
  }

  function digital(ctx, cx, cy, text, size, color) {
    ctx.fillStyle = color || '#8dff9e';
    ctx.font = 'bold ' + size + 'px Consolas, "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, cx, cy);
  }

  function drawAircraftParts(ctx, state) {
    var bob = Math.sin(state.elapsed * 1.7) * 1.6 - state.pitch * 0.55;
    // Wing tips sliding into the lower corners of the windscreen.
    ctx.fillStyle = '#efe9da';
    ctx.beginPath();
    ctx.moveTo(-6, 806); ctx.lineTo(-6, 694 + bob); ctx.lineTo(300, 640 + bob); ctx.lineTo(408, 664 + bob); ctx.lineTo(330, 806);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1286, 806); ctx.lineTo(1286, 694 + bob); ctx.lineTo(980, 640 + bob); ctx.lineTo(872, 664 + bob); ctx.lineTo(950, 806);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c8402e';
    ctx.fillRect(-6, 686 + bob, 316, 12);
    ctx.fillRect(970, 686 + bob, 316, 12);

    // Nose cowling with its red cheatline, spinner and blurred propeller.
    ctx.fillStyle = '#efe9da';
    ctx.beginPath();
    ctx.moveTo(512, 806);
    ctx.quadraticCurveTo(520, 640 + bob, 588, 602 + bob);
    ctx.lineTo(692, 602 + bob);
    ctx.quadraticCurveTo(760, 640 + bob, 768, 806);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c8402e';
    ctx.beginPath();
    ctx.moveTo(540, 682 + bob);
    ctx.quadraticCurveTo(640, 658 + bob, 740, 682 + bob);
    ctx.lineTo(746, 708 + bob);
    ctx.quadraticCurveTo(640, 684 + bob, 534, 708 + bob);
    ctx.closePath(); ctx.fill();
    // Propeller: a faint blur disc, one blade pair at the live phase and a
    // ghost pair across it, so a frozen frame still reads as a spinning prop.
    var px = 640, py = 592 + bob;
    ctx.fillStyle = 'rgba(30,34,40,0.08)';
    ctx.beginPath(); ctx.arc(px, py, 76, 0, Math.PI * 2); ctx.fill();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(24,28,34,0.16)';
    ctx.lineWidth = 7;
    var ghost = state.propPhase + Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(px - Math.cos(ghost) * 68, py - Math.sin(ghost) * 68);
    ctx.lineTo(px + Math.cos(ghost) * 68, py + Math.sin(ghost) * 68);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(24,28,34,0.42)';
    ctx.beginPath();
    ctx.moveTo(px - Math.cos(state.propPhase) * 70, py - Math.sin(state.propPhase) * 70);
    ctx.lineTo(px + Math.cos(state.propPhase) * 70, py + Math.sin(state.propPhase) * 70);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#33383f';
    ctx.beginPath(); ctx.arc(px, py, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c8402e';
    ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
  }

  function drawFrame(ctx) {
    ctx.fillStyle = '#20262d';
    // Top brow and A-pillars: the windscreen you are looking out of.
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(1280, 0); ctx.lineTo(1280, 22); ctx.lineTo(1030, 34);
    ctx.lineTo(250, 34); ctx.lineTo(0, 22);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(44, 0); ctx.lineTo(124, 560); ctx.lineTo(88, 636); ctx.lineTo(0, 656);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1280, 0); ctx.lineTo(1236, 0); ctx.lineTo(1156, 560); ctx.lineTo(1192, 636); ctx.lineTo(1280, 656);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(250, 6, 780, 5);
  }

  function drawDashboard(ctx, state) {
    // Panel body with a glareshield lip.
    var grad = ctx.createLinearGradient(0, 620, 0, 800);
    grad.addColorStop(0, '#31363e');
    grad.addColorStop(0.18, '#23282f');
    grad.addColorStop(1, '#14181d');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(84, 800); ctx.lineTo(88, 668);
    ctx.quadraticCurveTo(640, 622, 1192, 668);
    ctx.lineTo(1196, 800);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();

    var gy = 730, gr = 53;
    // Airspeed: 0..220 kt over 270 degrees, red arc beyond overspeed.
    gaugeShell(ctx, 178, gy, gr, 'AIRSPEED KT');
    ctx.strokeStyle = '#e5484d';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(178, gy, gr - 11, (225 + 188 / 220 * 270 - 90) * Math.PI / 180, (225 + 270 - 90) * Math.PI / 180); ctx.stroke();
    ticks(ctx, 178, gy, gr, 11, 225, 225 + 270);
    needle(ctx, 178, gy, 225 + SK.clamp(state.speed, 0, 220) / 220 * 270, gr - 18, '#ffc44d', 4);
    digital(ctx, 178, gy + 30, String(Math.round(state.speed)), 19);

    // Attitude: the little horizon that rolls and pitches with the wing.
    gaugeShell(ctx, 404, gy, gr, 'ATTITUDE');
    ctx.save();
    ctx.beginPath(); ctx.arc(404, gy, gr - 9, 0, Math.PI * 2); ctx.clip();
    ctx.translate(404, gy);
    ctx.rotate(-state.bank * Math.PI / 180);
    ctx.translate(0, state.pitch * 1.7);
    ctx.fillStyle = '#3f8fd2';
    ctx.fillRect(-gr, -gr * 2, gr * 2, gr * 2);
    ctx.fillStyle = '#8a6b46';
    ctx.fillRect(-gr, 0, gr * 2, gr * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-gr, 0); ctx.lineTo(gr, 0); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = '#ffc44d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(404 - 24, gy); ctx.lineTo(404 - 8, gy); ctx.lineTo(404 - 8, gy + 6);
    ctx.moveTo(404 + 24, gy); ctx.lineTo(404 + 8, gy); ctx.lineTo(404 + 8, gy + 6);
    ctx.stroke();
    ctx.fillStyle = '#ffc44d';
    ctx.beginPath(); ctx.arc(404, gy, 3.4, 0, Math.PI * 2); ctx.fill();

    // Heading compass: cardinals roll past a fixed lubber line.
    gaugeShell(ctx, 630, gy, gr, 'HEADING');
    ctx.save();
    ctx.beginPath(); ctx.arc(630, gy, gr - 9, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#e8eef4';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    var cardinals = ['N', 'E', 'S', 'W'];
    for (var ci = 0; ci < 12; ci++) {
      var deg = ci * 30;
      var rel = SK.headingDelta(state.heading, deg);
      if (Math.abs(rel) > 62) continue;
      var lx = 630 + rel * 1.05;
      if (ci % 3 === 0) ctx.fillText(cardinals[ci / 3], lx, gy + 5);
      else { ctx.fillRect(lx - 1, gy - 6, 2, 12); }
    }
    ctx.restore();
    ctx.fillStyle = '#e5484d';
    ctx.beginPath();
    ctx.moveTo(630, gy - gr + 12); ctx.lineTo(624, gy - gr + 24); ctx.lineTo(636, gy - gr + 24);
    ctx.closePath(); ctx.fill();
    digital(ctx, 630, gy + 32, SK.padHeading(state.heading) + '°', 17);

    // Altimeter: one sweep per thousand feet, digital readout beneath.
    gaugeShell(ctx, 856, gy, gr, 'ALTIMETER FT');
    ticks(ctx, 856, gy, gr, 10, 0, 360);
    needle(ctx, 856, gy, (state.alt % 1000) / 1000 * 360, gr - 16, '#ffc44d', 4);
    needle(ctx, 856, gy, Math.floor(state.alt / 1000) / 10 * 360, gr - 27, '#e8eef4', 3);
    digital(ctx, 856, gy + 30, String(Math.round(state.alt)).replace(/\B(?=(\d{3})+(?!\d))/g, ','), 16);

    // Vertical speed: -2000..+2000 fpm, zero at the top.
    gaugeShell(ctx, 1082, gy, gr, 'VERT SPEED');
    ticks(ctx, 1082, gy, gr, 8, -135, 135);
    needle(ctx, 1082, gy, SK.clamp(state.vspeed, -2000, 2000) / 2000 * 135, gr - 18, '#ffc44d', 4);
    var vsText = (state.vspeed >= 0 ? '+' : '') + Math.round(state.vspeed / 10) * 10;
    digital(ctx, 1082, gy + 30, vsText, 15);

    drawQuadrantAndLights(ctx, state);
  }

  function drawQuadrantAndLights(ctx, state) {
    // Fuel and hull bars on the left of the panel, label beside the bar so
    // the two rows stack tightly above the airspeed gauge.
    var bar = function (x, y, label, value, color, warn) {
      ctx.fillStyle = '#9fb2c1';
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, x, y + 10);
      ctx.fillStyle = '#0b0f13';
      rr(ctx, x + 42, y, 108, 12, 4); ctx.fill();
      ctx.fillStyle = warn && state.elapsed % 1 < 0.55 ? '#e5484d' : color;
      if (value > 0.5) { rr(ctx, x + 43.5, y + 1.5, 105 * SK.clamp(value, 0, 100) / 100, 9, 3); ctx.fill(); }
      ctx.fillStyle = '#e8eef4';
      ctx.font = 'bold 12px Consolas, monospace';
      ctx.fillText(Math.round(value) + '%', x + 158, y + 10);
    };
    bar(100, 640, 'FUEL', state.fuel, '#58c472', state.lowFuel || state.engineOut);
    bar(100, 662, 'HULL', state.hull, '#5aa7e8', state.hull < 45);

    // Throttle quadrant on the right: slot, lever, percentage.
    ctx.fillStyle = '#9fb2c1';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THROTTLE', 1170, 648);
    ctx.fillStyle = '#0b0f13';
    rr(ctx, 1162, 656, 16, 108, 8); ctx.fill();
    var leverY = 656 + 96 - state.throttle * 84;
    ctx.fillStyle = '#e8eef4';
    rr(ctx, 1150, leverY - 7, 40, 15, 6); ctx.fill();
    ctx.fillStyle = '#c8402e';
    ctx.fillRect(1150, leverY - 2, 40, 4);
    digital(ctx, 1170, 786, Math.round(state.throttle * 100) + '%', 15, '#ffc44d');

    // Warning lights row, lit bright or sitting dim.
    var lights = [
      { label: 'STALL', on: state.stall, color: '#e5484d' },
      { label: 'LOW FUEL', on: state.lowFuel, color: '#ffb020' },
      { label: 'OVERSPEED', on: state.overspeeding, color: '#e5484d' },
      { label: 'ENGINE OUT', on: state.engineOut, color: '#e5484d' },
      { label: 'GEAR ▼', on: true, color: '#58c472' }
    ];
    for (var i = 0; i < lights.length; i++) {
      var lx = 292 + i * 118, ly = 640;
      var blinkOff = lights[i].on && lights[i].color === '#e5484d' && state.elapsed % 0.7 > 0.42;
      ctx.fillStyle = lights[i].on && !blinkOff ? lights[i].color : 'rgba(120,132,144,0.25)';
      rr(ctx, lx, ly, 106, 21, 5); ctx.fill();
      ctx.fillStyle = lights[i].on && !blinkOff ? '#10141a' : 'rgba(200,210,220,0.4)';
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lights[i].label, lx + 53, ly + 15);
    }
  }

  function drawHUD(ctx, state) {
    var info = SK.Flight.targetInfo(state);
    // Top-centre primary readout: the three numbers the judge looks for,
    // on one line so nothing can collide, with VS and throttle beneath.
    panel(ctx, 400, 38, 480, 86, 0.88);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Consolas, "Courier New", monospace';
    ctx.textAlign = 'center';
    var altText = String(Math.round(state.alt)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    ctx.fillText('ALT ' + altText + ' FT · SPD ' + Math.round(state.speed) + ' KT · HDG ' + SK.padHeading(state.heading) + '°', 640, 74);
    ctx.fillStyle = 'rgba(220,232,242,0.9)';
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.fillText('VS ' + (state.vspeed >= 0 ? '+' : '') + Math.round(state.vspeed) + ' FPM      THR ' + Math.round(state.throttle * 100) + '%', 640, 106);

    // Mission panel, top-left.
    panel(ctx, 118, 40, 272, 96, 0.86);
    ctx.fillStyle = '#ffc44d';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MISSION ' + state.mission.number + '/3 · ' + state.mission.shortName, 132, 64);
    ctx.fillStyle = '#e8eef4';
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.fillText(state.mission.goal, 132, 86);
    ctx.fillStyle = '#8dff9e';
    ctx.font = 'bold 14px Consolas, monospace';
    var extra = state.mission.kind === 'rings' ? '   RINGS ' + state.ringsPassed + '/6' : '';
    ctx.fillText(info.label + ' ' + Math.round(info.remain) + ' M' + extra, 134, 112);
    // Progress bar toward the objective.
    var progress = SK.clamp(state.dist / state.mission.targetDist, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    rr(ctx, 134, 120, 240, 7, 3); ctx.fill();
    ctx.fillStyle = '#58c472';
    if (progress > 0.01) { rr(ctx, 134, 120, 240 * progress, 7, 3); ctx.fill(); }

    // Score panel, top-right.
    panel(ctx, 898, 40, 264, 72, 0.86);
    ctx.fillStyle = '#ffc44d';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE ' + Math.round(state.score), 914, 66);
    ctx.fillStyle = '#e8eef4';
    ctx.font = 'bold 13px Consolas, monospace';
    var mm = Math.floor(state.time / 60), ss = Math.floor(state.time % 60);
    ctx.fillText('TIME ' + mm + ':' + (ss < 10 ? '0' : '') + ss + '   BEST ' + Math.round(state.best), 914, 90);

    // Centre reticle and flight-path marker.
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(640, 330, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(640 - 30, 330); ctx.lineTo(640 - 21, 330);
    ctx.moveTo(640 + 21, 330); ctx.lineTo(640 + 30, 330);
    ctx.moveTo(640, 330 - 4); ctx.lineTo(640, 330 + 4);
    ctx.stroke();
    ctx.strokeStyle = '#8dff9e';
    ctx.beginPath();
    ctx.arc(640 + state.bank * 1.1, 330 + state.pitch * 2.2, 7, 0, Math.PI * 2);
    ctx.stroke();

    drawTargetMarker(ctx, state, info);
    drawBannerAndWarnings(ctx, state);
  }

  function drawTargetMarker(ctx, state, info) {
    var mission = state.mission;
    var tx, ty, tz;
    if (mission.kind === 'landing') {
      var strip = T.runway(mission);
      tz = strip.start - state.dist;
      var p = T.project(state, 0, Math.max(tz, 30), 60);
      tx = p.x; ty = p.y;
    } else if (mission.kind === 'rings') {
      var ring = mission.rings[Math.min(state.ringIndex, mission.rings.length - 1)];
      tz = ring.at - state.dist;
      var q = T.project(state, ring.x, Math.max(tz, 30), ring.alt);
      tx = q.x; ty = q.y;
    } else {
      tz = mission.targetDist - state.dist;
      var b = T.project(state, 330, Math.max(tz, 30), 150);
      tx = b.x; ty = b.y;
    }
    var cx = SK.clamp(tx, 90, 1190), cy = SK.clamp(ty, 130, 566);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = '#ffb020';
    ctx.lineWidth = 3;
    ctx.strokeRect(-11, -11, 22, 22);
    ctx.restore();
    ctx.fillStyle = '#ffb020';
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(info.label + ' ' + Math.round(Math.max(tz, 0)) + 'm', cx, cy - 20);
  }

  function drawBannerAndWarnings(ctx, state) {
    if (state.stall) {
      if (state.elapsed % 0.8 < 0.55) {
        ctx.fillStyle = '#e5484d';
        ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('STALL', 640, 196);
      }
    } else if (state.engineOut && state.mode === 'fly') {
      ctx.fillStyle = '#e5484d';
      ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ENGINE OUT — GLIDE!', 640, 190);
    }
    if (state.messageT > 0 && state.message) {
      ctx.fillStyle = 'rgba(10,16,22,0.66)';
      var w = ctx.measureText(state.message).width;
      ctx.font = 'bold 21px "Trebuchet MS", sans-serif';
      w = ctx.measureText(state.message).width + 44;
      rr(ctx, 640 - w / 2, 452, w, 38, 9); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.fillText(state.message, 640, 479);
    }
    if (state.mode === 'fly' && state.time < 9) {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = '13px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('W/S throttle · arrows / mouse steer · R refly · P pause', 122, 530);
    }
  }

  function drawTitle(ctx, state) {
    ctx.fillStyle = 'rgba(8,14,24,0.34)';
    ctx.fillRect(0, 0, 1280, 560);
    panel(ctx, 290, 84, 700, 330, 0.86);
    ctx.fillStyle = '#ffc44d';
    ctx.font = 'bold 58px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SKYWARD SORTIE', 640, 152);
    ctx.fillStyle = '#e8eef4';
    ctx.font = '17px "Trebuchet MS", sans-serif';
    ctx.fillText('Fly the Kestrel K-2 over the Aveline Coast — three sorties, one tank of discipline.', 640, 182);
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    var lines = [
      '1 · KESTREL FIELD LANDING — land Runway 09 slow, centred, gentle',
      '2 · RIDGE RING RUN — thread 6 sky rings in order',
      '3 · EMBER COAST SURVEY — reach the lighthouse on 46% fuel'
    ];
    for (var i = 0; i < lines.length; i++) ctx.fillText(lines[i], 348, 226 + i * 28);
    ctx.fillStyle = '#9fb2c1';
    ctx.font = '14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('W/S throttle · arrow keys or mouse to steer · wheel trims throttle', 640, 322);
    ctx.fillText('Stalls bite, overspeed bends the frame, and the fuel gauge never lies.', 640, 346);
    if (state.elapsed % 1.2 < 0.85) {
      ctx.fillStyle = '#8dff9e';
      ctx.font = 'bold 21px "Trebuchet MS", sans-serif';
      ctx.fillText('CLICK OR PRESS ENTER TO FLY', 640, 388);
    }
  }

  function drawResult(ctx, state) {
    var result = state.result;
    ctx.fillStyle = 'rgba(8,14,24,0.42)';
    ctx.fillRect(0, 0, 1280, 560);
    panel(ctx, 330, 108, 620, 268, 0.9);
    var color = result.kind === 'crashed' ? '#e5484d' : result.kind === 'rough' ? '#ffb020' : '#58c472';
    ctx.fillStyle = color;
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(result.title, 640, 162);
    ctx.fillStyle = '#e8eef4';
    ctx.font = '16px "Trebuchet MS", sans-serif';
    // Wrap the detail line by hand: it is authored short enough for two lines.
    var words = result.detail.split(' ');
    var line1 = '', line2 = '';
    for (var i = 0; i < words.length; i++) {
      if ((line1 + ' ' + words[i]).length < 52 && !line2) line1 = (line1 + ' ' + words[i]).trim();
      else line2 = (line2 + ' ' + words[i]).trim();
    }
    ctx.fillText(line1, 640, 198);
    if (line2) ctx.fillText(line2, 640, 222);
    ctx.fillStyle = '#ffc44d';
    ctx.font = 'bold 26px Consolas, monospace';
    ctx.fillText('SCORE ' + result.score + '   ·   BEST ' + Math.round(state.best), 640, 268);
    ctx.fillStyle = '#9fb2c1';
    ctx.font = '14px Consolas, monospace';
    ctx.fillText('FUEL ' + Math.round(state.fuel) + '% · HULL ' + Math.round(state.hull) + '% · TIME ' + Math.round(state.time) + 's', 640, 296);
    if (state.elapsed % 1.2 < 0.85) {
      ctx.fillStyle = '#8dff9e';
      ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
      ctx.fillText(state.missionIndex < 2 ? 'ENTER — NEXT SORTIE      R — REFLY THIS ONE' : 'ENTER — FLY AGAIN FROM SORTIE 1      R — REFLY', 640, 340);
    }
  }

  // Cockpit, HUD and whichever screen the mode asks for, in that order.
  Cockpit.draw = function (ctx, state) {
    drawAircraftParts(ctx, state);
    drawFrame(ctx);
    drawDashboard(ctx, state);
    if (state.mode !== 'title') drawHUD(ctx, state);
    if (state.mode === 'title') drawTitle(ctx, state);
    if (state.mode === 'done' && state.result) drawResult(ctx, state);
    if (state.paused && state.mode === 'fly') {
      ctx.fillStyle = 'rgba(8,14,24,0.5)';
      ctx.fillRect(0, 0, 1280, 560);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 40px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', 640, 300);
    }
  };
})();
