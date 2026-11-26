// Skyward Sortie — small deterministic helpers: a seeded random generator
// (so a staged screenshot scene is the same frame every time), a stable
// per-segment hash for the terrain, and the clamping math everyone uses.
(function () {
  'use strict';
  var SK = window.SK = window.SK || {};

  SK.clamp = function (value, low, high) {
    return value < low ? low : value > high ? high : value;
  };

  SK.lerp = function (a, b, t) {
    return a + (b - a) * t;
  };

  // Signed shortest turn between two headings, in degrees (-180..180).
  SK.headingDelta = function (from, to) {
    var d = (to - from) % 360;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
  };

  SK.padHeading = function (heading) {
    var h = Math.round(((heading % 360) + 360) % 360);
    if (h === 0) h = 360;
    var s = String(h);
    while (s.length < 3) s = '0' + s;
    return s;
  };

  // mulberry32: tiny seeded PRNG, good enough for clouds and field scatter.
  SK.makeRng = function (seed) {
    var state = (seed >>> 0) || 1;
    return function () {
      state = (state + 0x6D2B79F5) >>> 0;
      var t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // Stable hash of an integer (terrain segment, field cell) into 0..1.
  // The terrain is a pure function of segment index, so the world never
  // needs storing: any stretch of valley can be rebuilt on demand.
  SK.hash01 = function (n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  SK.hashRange = function (n, low, high) {
    return low + SK.hash01(n) * (high - low);
  };
})();
