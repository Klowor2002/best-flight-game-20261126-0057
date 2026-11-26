// Skyward Sortie — the Aveline valley as pure functions. Nothing about the
// terrain is stored: field colours, the river's curve, trees and houses are
// all hashed from the segment index, so any stretch of ground can be
// rebuilt exactly, the projection is shared by every drawing routine, and
// a staged scene always shows the same valley.
(function () {
  'use strict';
  var SK = window.SK = window.SK || {};
  var C = SK.Config;

  var Terrain = SK.Terrain = {};

  // Where the horizon sits this frame: pitching the nose up pushes the
  // horizon down the windscreen, and height lifts it a touch.
  Terrain.horizonY = function (state) {
    return C.horizonBase + state.pitch * 3.1 + SK.clamp(state.alt * 0.008, 0, 10);
  };

  // Perspective projection. wx is lateral metres from the valley centreline,
  // wz is metres ahead of the nose, wy is height in feet (ground is 0).
  // Returns screen position plus a scale (pixels per metre at that depth).
  Terrain.project = function (state, wx, wz, wy) {
    var z = Math.max(wz, 6);
    var scale = C.focal / z;
    return {
      x: C.width / 2 + (wx - state.x) * scale,
      y: Terrain.horizonY(state) + (state.alt - wy) * scale * 0.92,
      scale: scale,
      behind: wz < 4
    };
  };

  // The river bends through the valley on the same curve everywhere.
  Terrain.riverCenterAt = function (worldDist) {
    return 620 + Math.sin(worldDist * 0.0016) * 210 + Math.sin(worldDist * 0.00043) * 90;
  };
  Terrain.riverHalfWidth = 95;

  // The Ember Coast sea edge, used by the dusk survey: water beyond it.
  Terrain.seaEdgeAt = function (worldDist) {
    return 1180 + Math.sin(worldDist * 0.0011) * 160;
  };

  // Field colour for one ground cell: segment row along the valley, column
  // across it (-2..2). Hashed, so the patchwork is stable frame to frame.
  Terrain.fieldColor = function (theme, segment, column) {
    var pick = SK.hash01(segment * 17.31 + column * 101.7 + 5.3);
    var fields = theme.fields;
    return fields[Math.floor(pick * fields.length) % fields.length];
  };

  // Up to three dressing objects (trees, a house, a barn) for one 120 m
  // segment, kept clear of the runway corridor and out of the river.
  Terrain.segmentObjects = function (segment) {
    var objects = [];
    var baseDist = segment * C.segmentLength;
    for (var i = 0; i < 3; i++) {
      var h = SK.hash01(segment * 91.7 + i * 37.3 + 11.1);
      if (h < 0.34) continue;
      var dx = SK.hashRange(segment * 13.7 + i * 57.9, -1500, 1500);
      if (Math.abs(dx) < 130) dx += dx < 0 ? -260 : 260;
      var river = Terrain.riverCenterAt(baseDist);
      if (Math.abs(dx - river) < 150) continue;
      var kind = h > 0.88 ? 'house' : (h > 0.8 ? 'barn' : 'tree');
      objects.push({
        dx: dx,
        off: SK.hashRange(segment * 7.9 + i * 23.1, 8, C.segmentLength - 8),
        kind: kind,
        size: SK.hashRange(segment * 3.3 + i * 41.7, 0.75, 1.35)
      });
    }
    return objects;
  };

  // Fourteen soft clouds on a slow drift, seeded once per flight.
  Terrain.makeClouds = function (seed) {
    var rng = SK.makeRng(seed * 977 + 13);
    var clouds = [];
    for (var i = 0; i < 14; i++) {
      clouds.push({
        u: rng() * 1.7 - 0.35,
        v: 0.03 + rng() * 0.3,
        s: 0.55 + rng() * 1.15,
        drift: 2 + rng() * 5
      });
    }
    return clouds;
  };

  // Runway geometry for the landing sortie, in world metres: the strip
  // starts runwayLength before the target distance and runs past it.
  Terrain.runway = function (mission) {
    return {
      start: mission.targetDist - mission.runwayLength,
      end: mission.targetDist + 420,
      halfWidth: 26,
      heading: mission.heading
    };
  };
})();
