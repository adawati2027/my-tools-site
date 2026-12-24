(function (SR) {
'use strict';
var AC = null, zoneLp = null, echoWet = null, master, sfxG, musG, noiseBuf, muted = false, timer = null, nextT = 0, step = 0, intensity = 0, musicOn = false;
try { muted = localStorage.getItem('sr_mute') === '1'; } catch (e) {}

var STEP = 60 / 126 / 2;
var ROOTS = [110, 87.31, 130.81, 98];
var CHORDS = [[220, 261.63, 329.63, 440], [174.61, 220, 261.63, 349.23], [261.63, 329.63, 392, 523.25], [196, 246.94, 293.66, 392]];
var ARP = [0, 1, 2, 3, 2, 1, 2, 3];
var PENTA = [0, 2, 4, 7, 9, 12, 14, 16];

function ensure() {
  if (!AC) {
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return false;
    AC = new C();
    master = AC.createGain(); master.gain.value = muted ? 0 : 0.9;
    zoneLp = AC.createBiquadFilter(); zoneLp.type = 'lowpass'; zoneLp.frequency.value = 22000; zoneLp.Q.value = 0.5; master.connect(zoneLp); zoneLp.connect(AC.destination);
    var dl = AC.createDelay(0.6), fb = AC.createGain(), el = AC.createBiquadFilter(); dl.delayTime.value = 0.19; fb.gain.value = 0.42; el.type = 'lowpass'; el.frequency.value = 1900;
    echoWet = AC.createGain(); echoWet.gain.value = 0; master.connect(dl); dl.connect(el); el.connect(fb); fb.connect(dl); el.connect(echoWet); echoWet.connect(AC.destination);
    sfxG = AC.createGain(); sfxG.gain.value = 0.9; sfxG.connect(master);
    musG = AC.createGain(); musG.gain.value = 0.3; musG.connect(master);
    var n = AC.sampleRate; noiseBuf = AC.createBuffer(1, n, AC.sampleRate);
    var d = noiseBuf.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  if (AC.state !== 'running') { try { var rp = AC.resume(); if (rp && rp.catch) rp.catch(function () {}); } catch (e) {} }
  return true;
}
function wake() { if (AC && AC.state !== 'running') ensure(); }
var hiddenAt = 0;
function rebuild() { if (!AC) return; try { AC.close(); } catch (e) {} AC = null; ensure(); if (musicOn) nextT = now() + 0.1; }
document.addEventListener('visibilitychange', function () {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (AC && hiddenAt && (Date.now() - hiddenAt > 1500 || AC.state !== 'running')) rebuild();
  hiddenAt = 0; wake(); setTimeout(wake, 300);
});
window.addEventListener('pageshow', wake); window.addEventListener('focus', wake);
['touchstart', 'pointerdown', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, wake, true); });
function now() { return AC.currentTime; }
function tone(t, f, dur, type, vol, f2, dest) {
  var o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || sfxG); o.start(t); o.stop(t + dur + 0.05);
}
function noise(t, dur, vol, f1, f2, type, dest) {
  var s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; fl.type = type || 'lowpass'; fl.frequency.setValueAtTime(f1, t);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(dest || sfxG); s.start(t, Math.random() * 0.4); s.stop(t + dur + 0.05);
}
function ok() { return AC && !muted; }
function semi(base, n) { return base * Math.pow(2, n / 12); }

function playStep(i, t) {
  var bar = (i >> 3) & 3, s = i & 7, ch = CHORDS[bar];
  if (intensity > 0.05 && (s === 0 || s === 2 || s === 4 || s === 6)) tone(t, 130, 0.14, 'sine', 0.5, 42, musG);
  if (s === 0 || s === 3 || s === 6) tone(t, ROOTS[bar], STEP * 1.7, 'triangle', 0.3, 0, musG);
  tone(t, ch[ARP[s]] * (intensity > 0.5 && s % 2 ? 2 : 1), STEP * 0.9, 'triangle', 0.1, 0, musG);
  if (s & 1) noise(t, 0.04, 0.07 + intensity * 0.05, 7000, 0, 'highpass', musG);
  if (intensity > 0.3 && (s === 2 || s === 6)) noise(t, 0.1, 0.12, 1800, 900, 'bandpass', musG);
  if (intensity > 0.2 && (s === 1 || s === 5 || s === 7) && ((i >> 3) & 1)) tone(t, semi(440, PENTA[(i * 3 + bar) % 8]), STEP * 1.2, 'sine', 0.07, 0, musG);
  if (intensity < 0.05 && s === 0) tone(t, ch[2] * 2, STEP * 3, 'sine', 0.06, 0, musG);
}
function schedule() {
  if (!AC) return;
  if (nextT < now()) nextT = now() + 0.05;
  while (nextT < now() + 0.3) {
    if (!muted) playStep(step, nextT);
    nextT += STEP; step = (step + 1) & 31;
  }
}

SR.audio = {
  ensure: ensure,
  isMuted: function () { return muted; },
  setMute: function (m) {
    muted = !!m;
    try { localStorage.setItem('sr_mute', muted ? '1' : '0'); } catch (e) {}
    if (AC) master.gain.value = muted ? 0 : 0.9;
  },
  startMusic: function () {
    if (!ensure() || musicOn) return;
    musicOn = true; nextT = now() + 0.1; timer = setInterval(schedule, 90);
  },
  stopMusic: function () { musicOn = false; if (timer) clearInterval(timer); timer = null; },
  setIntensity: function (v) { intensity = v; },
  setZone: function (tun) { if (!AC || !zoneLp) return; var t = now(); zoneLp.frequency.setTargetAtTime(22000 - 19800 * tun, t, 0.15); echoWet.gain.setTargetAtTime(0.5 * tun, t, 0.2); },
  plank: function () { if (!ok()) return; var t = now(); tone(t, 150, 0.07, 'triangle', 0.1, 95); noise(t, 0.05, 0.05, 900, 400, 'bandpass'); },
  zoneIn: function (k) { if (!ok()) return; var t = now(); if (k === 'bridge') { tone(t, 120, 0.25, 'triangle', 0.2, 70); noise(t, 0.3, 0.1, 700, 250, 'lowpass'); } else if (k === 'lake') { tone(t, 1760, 0.5, 'sine', 0.08, 1320); tone(t + 0.12, 2349, 0.45, 'sine', 0.06, 1760); noise(t, 0.6, 0.06, 5000, 2000, 'highpass'); } else { noise(t, 0.6, 0.12, 400, 120, 'lowpass'); tone(t, 90, 0.5, 'sine', 0.18, 55); } },
  coin: function (chain) {
    if (!ok()) return; var t = now(), n = PENTA[Math.min(chain, 7)] + (chain > 7 ? 12 : 0);
    tone(t, semi(784, n), 0.16, 'sine', 0.22); tone(t, semi(1568, n), 0.1, 'triangle', 0.08);
  },
  jump: function () { if (!ok()) return; var t = now(); tone(t, 280, 0.2, 'sine', 0.25, 640); noise(t, 0.12, 0.08, 900, 3000, 'bandpass'); },
  land: function () { if (!ok()) return; var t = now(); tone(t, 110, 0.12, 'sine', 0.3, 50); noise(t, 0.08, 0.1, 1200, 300, 'lowpass'); },
  slide: function () { if (!ok()) return; noise(now(), 0.32, 0.18, 4500, 700, 'bandpass'); },
  lane: function () { if (!ok()) return; noise(now(), 0.1, 0.1, 2500, 900, 'bandpass'); },
  hit: function () {
    if (!ok()) return; var t = now();
    noise(t, 0.55, 0.45, 2600, 120, 'lowpass'); tone(t, 150, 0.45, 'sawtooth', 0.28, 38); tone(t + 0.02, 900, 0.2, 'square', 0.08, 200);
  },
  smash: function () { if (!ok()) return; var t = now(); noise(t, 0.3, 0.3, 3500, 300, 'lowpass'); tone(t, 220, 0.18, 'square', 0.12, 80); },
  shieldBreak: function () { if (!ok()) return; var t = now(); tone(t, 1400, 0.25, 'triangle', 0.18, 500); tone(t + 0.05, 1900, 0.2, 'sine', 0.12, 700); noise(t, 0.2, 0.2, 6000, 1500, 'highpass'); },
  power: function () { if (!ok()) return; var t = now(); [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(t + i * 0.06, f, 0.18, 'triangle', 0.2); }); },
  near: function (c) { if (!ok()) return; var t = now(); noise(t, 0.2, 0.2, 1500, 5500, 'bandpass'); tone(t, semi(660, Math.min(c, 10) * 2), 0.2, 'sine', 0.18, semi(990, Math.min(c, 10) * 2)); },
  boost: function () { if (!ok()) return; var t = now(); tone(t, 140, 0.8, 'sawtooth', 0.16, 900); noise(t, 0.8, 0.2, 400, 5000, 'bandpass'); },
  ui: function () { if (!ok()) return; tone(now(), 660, 0.08, 'triangle', 0.14, 990); },
  buy: function () { if (!ok()) return; var t = now(); tone(t, 784, 0.1, 'triangle', 0.2); tone(t + 0.08, 1175, 0.2, 'triangle', 0.2); },
  over: function () { if (!ok()) return; var t = now(); [392, 330, 262, 196].forEach(function (f, i) { tone(t + i * 0.16, f, 0.3, 'triangle', 0.18); }); },
  record: function () { if (!ok()) return; var t = now(); [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(t + i * 0.09, f, 0.25, 'triangle', 0.2); }); },
  cheer: function () { if (!ok()) return; var t = now(); [880, 1175, 1480].forEach(function (f, i) { tone(t + i * 0.07, f, 0.14, 'triangle', 0.13, f * 1.12); }); tone(t + 0.24, 1760, 0.2, 'sine', 0.1); },
  cub: function () { if (!ok()) return; var t = now(); tone(t, 700, 0.1, 'triangle', 0.1, 1000); tone(t + 0.11, 900, 0.12, 'triangle', 0.1, 1250); },
  rumble: function () { if (!ok()) return; var t = now(); noise(t, 2.4, 0.3, 160, 70, 'lowpass'); tone(t, 55, 2.2, 'sawtooth', 0.09, 38); tone(t + 0.8, 70, 1.4, 'square', 0.05, 40); },
  wind: function () { if (!ok()) return; var t = now(); noise(t, 3.2, 0.2, 500, 2400, 'bandpass'); noise(t + 2.6, 5, 0.13, 1800, 500, 'bandpass'); },
  roar: function () { if (!ok()) return; var t = now(); noise(t, 1.0, 0.26, 900, 180, 'lowpass'); tone(t, 150, 0.9, 'sawtooth', 0.16, 55); tone(t + 0.03, 190, 0.8, 'square', 0.07, 70); tone(t + 0.15, 95, 0.7, 'sawtooth', 0.1, 45); },
  tier: function () { if (!ok()) return; var t = now(); [392, 523, 659, 784].forEach(function (f, i) { tone(t + i * 0.08, f, 0.22, 'sawtooth', 0.07, f); tone(t + i * 0.08, f * 2, 0.2, 'triangle', 0.1); }); },
  gift: function () { if (!ok()) return; var t = now(); [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(t + i * 0.07, f, 0.22, 'triangle', 0.17); }); },
  tick: function (hi) { if (!ok()) return; tone(now(), hi ? 880 : 520, 0.12, 'sine', 0.2); }
};
})(window.SR = window.SR || {});
