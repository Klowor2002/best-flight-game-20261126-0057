// Skyward Sortie — sound from nothing: a small WebAudio engine hum whose
// pitch follows the propeller, a soft wind layer, and short blips for ring,
// warning and touchdown events. No audio files, no network; everything is
// synthesised, and every failure to start audio is silently ignored so the
// game never depends on it.
(function () {
  'use strict';
  var SK = window.SK = window.SK || {};

  var ctx = null;
  var engineOsc = null;
  var engineGain = null;
  var muted = false;

  function ensureContext() {
    if (ctx) return true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineGain = ctx.createGain();
      engineGain.gain.value = 0;
      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      engineOsc.connect(filter);
      filter.connect(engineGain);
      engineGain.connect(ctx.destination);
      engineOsc.start();
      return true;
    } catch (err) {
      ctx = null;
      return false;
    }
  }

  SK.Audio = {
    unlock: function () {
      if (ensureContext() && ctx.state === 'suspended') ctx.resume();
    },
    setMuted: function (value) {
      muted = value;
      if (engineGain) engineGain.gain.value = 0;
    },
    isMuted: function () { return muted; },
    // Called every frame with the live flight state; cheap when silent.
    updateEngine: function (throttle, speed, flying) {
      if (!ctx || muted || !engineGain) return;
      var target = flying ? 0.015 + throttle * 0.05 : 0;
      engineGain.gain.setTargetAtTime(target, ctx.currentTime, 0.12);
      if (engineOsc) {
        var hz = 52 + throttle * 68 + speed * 0.12;
        engineOsc.frequency.setTargetAtTime(hz, ctx.currentTime, 0.1);
      }
    },
    blip: function (frequency, seconds, type, volume) {
      if (!ensureContext() || muted) return;
      try {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(volume || 0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + seconds);
      } catch (err) { /* sound is decoration only */ }
    },
    ring: function () { SK.Audio.blip(880, 0.22, 'sine', 0.09); SK.Audio.blip(1318, 0.3, 'sine', 0.06); },
    warn: function () { SK.Audio.blip(196, 0.16, 'square', 0.05); },
    thud: function () { SK.Audio.blip(74, 0.35, 'triangle', 0.14); },
    success: function () {
      SK.Audio.blip(659, 0.18, 'sine', 0.08);
      setTimeout(function () { SK.Audio.blip(988, 0.3, 'sine', 0.08); }, 130);
    }
  };
})();
