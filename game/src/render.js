// Skyward Sortie — world renderer: sky, hills, the patchwork valley, the
// river, the runway, the sky rings and the coast lighthouse, all drawn
// through the shared perspective projection in terrain.js. The whole
// world is drawn inside a roll rotation, so banking the aeroplane tips
// the horizon the way a pilot sees it. Cockpit and HUD live in cockpit.js.
(function () {
  'use strict';
  var SK = window.SK = window.SK || {};
  var C = SK.Config;
  var T = SK.Terrain;

  var Render = SK.Render = {};

  function poly(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (var i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
  }

  function drawSky(ctx, state, theme) {
    var horizon = T.horizonY(state);
    var grad = ctx.createLinearGradient(0, -240, 0, horizon + 60);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(0.62, theme.skyMid);
    grad.addColorStop(1, theme.skyLow);
    ctx.fillStyle = grad;
    ctx.fillRect(-260, -260, C.width + 520, horizon + 320);

    // Sun: a soft glow and a clean disc, placed by the theme.
    var sunX = theme.sunX * C.width;
    var sunY = theme.sunY * C.height;
    var glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
    glow.addColorStop(0, 'rgba(255,240,190,0.85)');
    glow.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
    ctx.fillStyle = theme.sun;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
    ctx.fill();

    // Clouds drift slowly across the windscreen, far above the valley.
    ctx.fillStyle = theme.cloud;
    for (var i = 0; i < state.clouds.length; i++) {
      var cloud = state.clouds[i];
      var drift = (state.elapsed * cloud.drift * 0.004 + state.dist * 0.000006) % 1.6;
      var cx = ((cloud.u + drift) % 1.55 - 0.27) * C.width;
      var cy = 122 + cloud.v * horizon * 0.6;
      var s = cloud.s;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 64 * s, 17 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 38 * s, cy + 5 * s, 38 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 42 * s, cy + 4 * s, 44 * s, 13 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHills(ctx, state, theme) {
    var horizon = T.horizonY(state);
    var layer = function (base, amp, seed, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-260, horizon + 4);
      for (var x = -260; x <= C.width + 260; x += 65) {
        var y = horizon - 6 - (SK.hash01(Math.floor((x + 260) / 65) + seed) * amp) - Math.sin((x + seed * 40) * 0.004) * amp * 0.4;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(C.width + 260, horizon + 4);
      ctx.closePath();
      ctx.fill();
    };
    layer(horizon, 34, 3, theme.farHill);
    layer(horizon, 20, 29, theme.nearHill);
  }

  // One ground band between two depths, split into five field columns.
  function drawGroundBand(ctx, state, theme, segIndex, zNear, zFar) {
    var columns = [-2600, -1500, -750, -260, 260, 750, 1500, 2600];
    // The runway corridor column stays grass; the strip is drawn on top.
    for (var col = 0; col < columns.length - 1; col++) {
      var a = T.project(state, columns[col], zFar, 0);
      var b = T.project(state, columns[col + 1], zFar, 0);
      var c = T.project(state, columns[col + 1], zNear, 0);
      var d = T.project(state, columns[col], zNear, 0);
      if (a.y > C.height + 260 && c.y > C.height + 260) continue;
      ctx.fillStyle = T.fieldColor(theme, segIndex, col - 3);
      poly(ctx, [[a.x, a.y], [b.x, b.y], [c.x, c.y], [d.x, d.y]]);
      ctx.fill();
      ctx.strokeStyle = theme.fieldLine;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function drawRibbon(ctx, state, centerAt, halfWidth, zFrom, zTo, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    var steps = 9;
    for (var i = 0; i <= steps; i++) {
      var z = zFrom + (zTo - zFrom) * i / steps;
      var p = T.project(state, centerAt(state.dist + z) - halfWidth, z, 0);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    for (var j = steps; j >= 0; j--) {
      var z2 = zFrom + (zTo - zFrom) * j / steps;
      var q = T.project(state, centerAt(state.dist + z2) + halfWidth, z2, 0);
      ctx.lineTo(q.x, q.y);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawRunway(ctx, state, theme) {
    var mission = state.mission;
    var strip = T.runway(mission);
    var zStart = strip.start - state.dist;
    var zEnd = strip.end - state.dist;
    if (zEnd < 8 || zStart > C.viewDistance) return;
    var drawFrom = Math.max(zStart, 8);
    var a = T.project(state, -strip.halfWidth, zEnd, 0);
    var b = T.project(state, strip.halfWidth, zEnd, 0);
    var c = T.project(state, strip.halfWidth, drawFrom, 0);
    var d = T.project(state, -strip.halfWidth, drawFrom, 0);
    ctx.fillStyle = '#3a3f45';
    poly(ctx, [[a.x, a.y], [b.x, b.y], [c.x, c.y], [d.x, d.y]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = Math.max(1, 1.6 * c.scale);
    ctx.stroke();

    // Centreline dashes marching down the strip.
    ctx.fillStyle = '#f5f2e8';
    for (var z = Math.max(zStart + 30, 12); z < zEnd - 20; z += 64) {
      var p1 = T.project(state, -1.6, z + 20, 0);
      var p2 = T.project(state, 1.6, z + 20, 0);
      var p3 = T.project(state, 1.6, z, 0);
      var p4 = T.project(state, -1.6, z, 0);
      poly(ctx, [[p1.x, p1.y], [p2.x, p2.y], [p3.x, p3.y], [p4.x, p4.y]]);
      ctx.fill();
    }
    // Threshold piano keys and the runway number, when close enough to read.
    if (zStart > 6 && zStart < 1500) {
      for (var k = 0; k < 4; k++) {
        var off = -19.5 + k * 13;
        var t1 = T.project(state, off, zStart + 26, 0);
        var t2 = T.project(state, off + 7, zStart + 26, 0);
        var t3 = T.project(state, off + 7, zStart + 4, 0);
        var t4 = T.project(state, off, zStart + 4, 0);
        poly(ctx, [[t1.x, t1.y], [t2.x, t2.y], [t3.x, t3.y], [t4.x, t4.y]]);
        ctx.fill();
      }
    }
    if (zStart > 60 && zStart < 620) {
      var mid = T.project(state, 0, zStart + 74, 0);
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = 'bold ' + Math.round(SK.clamp(mid.scale * 30, 10, 54)) + 'px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('09', mid.x, mid.y);
    }
    // Edge lights: warm dots that matter most at dawn and dusk.
    ctx.fillStyle = '#ffd977';
    for (var e = Math.max(zStart, 14); e < zEnd; e += 92) {
      var l = T.project(state, -strip.halfWidth - 4, e, 0);
      var r = T.project(state, strip.halfWidth + 4, e, 0);
      var rad = SK.clamp(l.scale * 2.4, 1, 5);
      ctx.beginPath(); ctx.arc(l.x, l.y, rad, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, Math.PI * 2); ctx.fill();
    }
    // PAPI lights beside the threshold: white when high, red when low.
    if (zStart > 20 && zStart < 1900) {
      var remain = Math.max(zStart, 1);
      var ideal = remain * 0.172;
      var whites = SK.clamp(Math.round(2 + (state.alt - ideal) / 48), 0, 4);
      for (var p = 0; p < 4; p++) {
        var pp = T.project(state, -strip.halfWidth - 13 - p * 5.5, zStart + 12, 2);
        ctx.fillStyle = p < whites ? '#ffffff' : '#ff4444';
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, SK.clamp(pp.scale * 2.8, 1.2, 6), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawGroundObject(ctx, state, theme, obj, z) {
    var p = T.project(state, obj.dx, z, 0);
    if (p.x < -120 || p.x > C.width + 120 || p.y < T.horizonY(state) - 8) return;
    var s = p.scale * obj.size;
    if (obj.kind === 'tree') {
      ctx.fillStyle = '#5a4632';
      ctx.fillRect(p.x - 1.6 * s, p.y - 9 * s, 3.2 * s, 9 * s);
      ctx.fillStyle = theme.tree;
      ctx.beginPath(); ctx.arc(p.x, p.y - 15 * s, 8.5 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = theme.treeLight;
      ctx.beginPath(); ctx.arc(p.x - 4 * s, p.y - 20 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
    } else {
      var w = (obj.kind === 'house' ? 15 : 19) * s;
      var h = 9 * s;
      ctx.fillStyle = obj.kind === 'house' ? theme.houseWall : '#c8b18a';
      ctx.fillRect(p.x - w / 2, p.y - h, w, h);
      ctx.fillStyle = theme.houseRoof;
      poly(ctx, [[p.x - w / 2 - 2 * s, p.y - h], [p.x + w / 2 + 2 * s, p.y - h], [p.x, p.y - h - 6.5 * s]]);
      ctx.fill();
    }
  }

  function drawRing(ctx, state, ring, status) {
    var z = ring.at - state.dist;
    if (z < 12 || z > C.viewDistance) return;
    var p = T.project(state, ring.x, z, ring.alt);
    var radius = 64 * p.scale;
    if (p.x < -radius || p.x > C.width + radius) return;
    var color = status === 'done' ? 'rgba(86,220,120,0.55)'
      : status === 'next' ? '#ffb020' : 'rgba(235,244,255,0.6)';
    ctx.save();
    if (status === 'next') { ctx.shadowColor = '#ffb020'; ctx.shadowBlur = 22; }
    ctx.strokeStyle = color;
    ctx.lineWidth = SK.clamp(radius * 0.11, 2, 17);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, radius, radius * 0.94, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = Math.max(1, SK.clamp(radius * 0.03, 1, 4));
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, radius * 0.82, radius * 0.77, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawLighthouse(ctx, state, theme) {
    var z = state.mission.targetDist - state.dist;
    if (z < 10 || z > C.viewDistance + 300) return;
    var base = T.project(state, 330, z, 0);
    var s = base.scale;
    var towerH = 88 * s;
    var towerW = Math.max(3, 13 * s);
    ctx.fillStyle = '#f3ede0';
    ctx.fillRect(base.x - towerW / 2, base.y - towerH, towerW, towerH);
    ctx.fillStyle = '#c8402e';
    ctx.fillRect(base.x - towerW / 2, base.y - towerH * 0.72, towerW, towerH * 0.18);
    ctx.fillRect(base.x - towerW / 2, base.y - towerH * 0.36, towerW, towerH * 0.18);
    ctx.fillStyle = '#2c3138';
    ctx.fillRect(base.x - towerW * 0.7, base.y - towerH - 7 * s, towerW * 1.4, 8 * s);
    var pulse = 0.65 + 0.35 * Math.sin(state.elapsed * 3.2);
    var glowR = Math.max(6, 30 * s) * pulse + 6;
    var glow = ctx.createRadialGradient(base.x, base.y - towerH - 4 * s, 1, base.x, base.y - towerH - 4 * s, glowR);
    glow.addColorStop(0, 'rgba(255,220,130,0.95)');
    glow.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(base.x - glowR, base.y - towerH - 4 * s - glowR, glowR * 2, glowR * 2);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(base.x, base.y - towerH - 4 * s, Math.max(2, 4.5 * s), 0, Math.PI * 2);
    ctx.fill();
  }

  // The whole outside world, rolled with the aeroplane.
  Render.drawWorld = function (ctx, state) {
    var theme = SK.Themes[state.mission.theme];
    var horizon = T.horizonY(state);
    ctx.save();
    if (state.shake > 0.03) {
      ctx.translate((SK.hash01(Math.floor(state.elapsed * 31)) - 0.5) * 9 * state.shake,
        (SK.hash01(Math.floor(state.elapsed * 41) + 9) - 0.5) * 7 * state.shake);
    }
    ctx.translate(C.width / 2, horizon);
    ctx.rotate(-state.bank * Math.PI / 180 * 0.42);
    ctx.translate(-C.width / 2, -horizon);

    drawSky(ctx, state, theme);
    drawHills(ctx, state, theme);

    // Ground base, then patchwork bands from the horizon toward the nose:
    // a far tier of long bands so the patchwork reaches the horizon even
    // from high altitude, then the near tier of true 120 m segments.
    ctx.fillStyle = theme.groundBase;
    ctx.fillRect(-260, horizon, C.width + 520, C.height - horizon + 300);
    var segLen = C.segmentLength;
    var firstSeg = Math.floor(state.dist / segLen);
    var frac = (state.dist - firstSeg * segLen) / segLen;
    var bandCount = 20;
    for (var g = 5; g >= 0; g--) {
      var farFarNear = 6240 + g * 1600;
      drawGroundBand(ctx, state, theme, firstSeg + 60 + g * 13, farFarNear, farFarNear + 1600);
    }
    for (var f = 11; f >= 0; f--) {
      var farNear = 2400 + f * 320;
      drawGroundBand(ctx, state, theme, firstSeg + 20 + f * 3, farNear, farNear + 320);
    }
    for (var i = bandCount - 1; i >= 0; i--) {
      var zFar = (i + 1 - frac) * segLen + 4;
      var zNear = Math.max((i - frac) * segLen + 4, 5);
      drawGroundBand(ctx, state, theme, firstSeg + i, zNear, zFar);
    }
    // The river ribbon and a farm road, both following the valley.
    drawRibbon(ctx, state, function (d) { return T.riverCenterAt(d); }, T.riverHalfWidth, 4, 6000, theme.river);
    drawRibbon(ctx, state, function () { return -505; }, 13, 4, 6000, theme.road);
    // The dusk coast: sea eating the right-hand fields.
    if (state.mission.kind === 'beacon') {
      drawRibbon(ctx, state, function (d) { return T.seaEdgeAt(d) + 1500; }, 1500, 4, 6000, '#5468ab');
    }

    if (state.mission.kind === 'landing') drawRunway(ctx, state, theme);

    // Trees and houses, far ones first so the near ones overlap honestly.
    for (var s2 = bandCount - 1; s2 >= 0; s2--) {
      var segIndex = firstSeg + s2;
      var objects = T.segmentObjects(segIndex);
      for (var o = 0; o < objects.length; o++) {
        var zObj = segIndex * segLen + objects[o].off - state.dist;
        if (zObj > 8 && zObj < C.viewDistance) drawGroundObject(ctx, state, theme, objects[o], zObj);
      }
    }

    if (state.mission.kind === 'rings') {
      for (var r = state.mission.rings.length - 1; r >= 0; r--) {
        var status = r < state.ringIndex ? 'done' : r === state.ringIndex ? 'next' : 'todo';
        drawRing(ctx, state, state.mission.rings[r], status);
      }
    }
    if (state.mission.kind === 'beacon') drawLighthouse(ctx, state, theme);

    ctx.restore();
  };
})();
