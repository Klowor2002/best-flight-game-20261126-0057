// Skyward Sortie — tuning, canvas geometry and the three sky themes.
// Every number the flight model, the terrain and the renderer share lives
// here so the balance can be changed in exactly one place.
(function () {
  'use strict';
  var SK = window.SK = window.SK || {};

  SK.Config = {
    width: 1280,
    height: 800,
    step: 1 / 60,
    focal: 760,
    horizonBase: 322,
    cockpitTop: 548,
    stallSpeed: 56,
    touchdownMaxSpeed: 86,
    touchdownMaxSink: 720,
    overspeed: 188,
    maxSpeed: 214,
    minThrottleStep: 0,
    fuelBurnIdle: 0.16,
    fuelBurnFull: 0.62,
    segmentLength: 120,
    viewDistance: 2600,
    bestKey: 'skyward-sortie.best'
  };

  // One palette per time of day. The renderer reads sky, field and light
  // colours from the active mission's theme and never hard-codes its own.
  SK.Themes = {
    morning: {
      skyTop: '#5f97d6', skyMid: '#9cc3e8', skyLow: '#dcecf7',
      sun: '#fff3c4', sunX: 0.78, sunY: 0.16, cloud: 'rgba(255,255,255,0.92)',
      farHill: '#7d9cbd', nearHill: '#5d8563',
      fields: ['#69a84f', '#7fb85a', '#54923f', '#8fbc62', '#c9b458', '#6aa653'],
      fieldLine: 'rgba(38,74,32,0.35)', river: '#4d8fc4', road: '#b9ac93',
      tree: '#2f6b33', treeLight: '#3f8547', houseWall: '#e8ddc4', houseRoof: '#a5503c',
      groundBase: '#5f9a48'
    },
    noon: {
      skyTop: '#3f8dde', skyMid: '#79b4ec', skyLow: '#d3ecfd',
      sun: '#fff8d2', sunX: 0.5, sunY: 0.1, cloud: 'rgba(255,255,255,0.96)',
      farHill: '#6f97c4', nearHill: '#4f7f57',
      fields: ['#5cab45', '#74bd52', '#4b9a38', '#86c45e', '#d3ba54', '#63ad4c'],
      fieldLine: 'rgba(30,66,26,0.38)', river: '#3f8fd2', road: '#c2b498',
      tree: '#256b2c', treeLight: '#37873d', houseWall: '#f0e4c8', houseRoof: '#b3563e',
      groundBase: '#57a047'
    },
    dusk: {
      skyTop: '#333a6e', skyMid: '#8a5f8e', skyLow: '#f6a869',
      sun: '#ffb347', sunX: 0.24, sunY: 0.34, cloud: 'rgba(255,196,150,0.75)',
      farHill: '#5c5570', nearHill: '#47543f',
      fields: ['#567a3d', '#648a46', '#4a6c35', '#718f4c', '#a8894a', '#5c8042'],
      fieldLine: 'rgba(24,40,20,0.4)', river: '#7a6aa8', road: '#9a8a72',
      tree: '#22401f', treeLight: '#2f5729', houseWall: '#d9c8a4', houseRoof: '#7e4034',
      groundBase: '#4e7439'
    }
  };
})();
