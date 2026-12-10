/* Pide Salonu - sentezlenmiş sesler (WebAudio). Dosya yok. İlk dokunuşta başlar. */
(function (G) {
'use strict';
let ac = null, master = null, sfxOn = true, musicOn = false, musicTimer = null, noiseBuf = null;

function init() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (musicOn) startMusic();
}
function tone(f, dur, type, vol, opt) {
  if (!ac || !sfxOn) return;
  opt = opt || {};
  const t0 = ac.currentTime + (opt.delay || 0);
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
  if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, vol, lo, hi, delay) {
  if (!ac || !sfxOn) return;
  const t0 = ac.currentTime + (delay || 0);
  const s = ac.createBufferSource(); s.buffer = noiseBuf;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(lo, t0); f.frequency.exponentialRampToValueAtTime(hi, t0 + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + 0.02);
}
// Su kabarcığı: kısa sinüs, perde hızla yükselir (gürültü yok, rahatsız etmesin)
function bubble(f, dur, vol, delay) { tone(f, dur, 'sine', vol, { to: f * 1.55, delay: delay || 0 }); }
const SFX = {
  click:   () => tone(640, 0.07, 'triangle', 0.18),
  pick:    () => { tone(520, 0.08, 'triangle', 0.2); tone(780, 0.1, 'triangle', 0.15, { delay: 0.05 }); },
  roll:    () => { tone(140, 0.12, 'sine', 0.35, { to: 90 }); noise(0.1, 0.12, 300, 900); },
  place:   () => { tone(260, 0.16, 'square', 0.12, { to: 180 }); noise(0.18, 0.1, 1500, 400); },
  ready:   () => { tone(1046, 0.5, 'sine', 0.22); tone(1568, 0.5, 'sine', 0.12, { delay: 0.02 }); },
  burn:    () => { tone(180, 0.5, 'sawtooth', 0.14, { to: 70 }); noise(0.5, 0.1, 2500, 600); },
  take:    () => { tone(420, 0.08, 'triangle', 0.22); tone(630, 0.1, 'triangle', 0.18, { delay: 0.06 }); },
  perfect: () => { [784, 988, 1318].forEach((f, i) => tone(f, 0.18, 'sine', 0.2, { delay: i * 0.07 })); },
  trash:   () => { tone(200, 0.2, 'square', 0.14, { to: 90 }); },
  pour:        () => { bubble(420, 0.09, 0.07, 0); bubble(360, 0.09, 0.06, 0.12); },
  pour_ayran:  () => { [0, 0.13, 0.27, 0.42].forEach((t, i) => bubble(250 + (i % 2) * 40, 0.11, 0.075, t)); },   // ayran: alçak, yavaş, yumuşak kabarcıklar
  pour_salgam: () => { [0, 0.09, 0.18, 0.3, 0.4].forEach((t, i) => bubble(380 + (i % 3) * 45, 0.08, 0.06, t)); },    // şalgam: biraz tiz, daha seri kabarcıklar
  pour_cay:    () => { tone(1900, 0.16, 'sine', 0.022, { delay: 0.04 }); tone(2500, 0.14, 'sine', 0.018, { delay: 0.18 }); bubble(520, 0.07, 0.03, 0.3); },
  coin:    () => { tone(988, 0.09, 'square', 0.12); tone(1318, 0.22, 'square', 0.12, { delay: 0.07 }); },
  serve:   () => { [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.2, { delay: i * 0.06 })); },
  partial: () => tone(740, 0.1, 'triangle', 0.18),
  arrive:  () => { tone(880, 0.25, 'sine', 0.14); tone(660, 0.35, 'sine', 0.12, { delay: 0.1 }); },
  leave:   () => { tone(330, 0.4, 'sawtooth', 0.16, { to: 110 }); },
  nofit:   () => tone(150, 0.12, 'square', 0.12),
  buy:     () => { [660, 880, 1320].forEach((f, i) => tone(f, 0.14, 'square', 0.12, { delay: i * 0.07 })); },
  win:     () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.28, 'triangle', 0.22, { delay: i * 0.12 })); },
  lose:    () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.2, { delay: i * 0.16 })); },
  combo:   () => { tone(880, 0.1, 'square', 0.1); tone(1175, 0.16, 'square', 0.1, { delay: 0.08 }); }
};
function play(n) { if (!ac) return; const f = SFX[n] || (n.indexOf('pour') === 0 ? SFX.pour : null); if (f) { try { f(); } catch (e) { /* ses hatası oyunu durdurmasın */ } } }

// Basit "Hicaz" dizili müzik: tonik pedalı + rastgele yürüyen melodi
const HICAZ = [220, 233.1, 277.2, 293.7, 329.6, 349.2, 415.3, 440, 466.2, 554.4, 587.3, 659.3];
let mi = 4, step = 0;
function startMusic() {
  if (!ac || musicTimer) return;
  musicTimer = setInterval(() => {
    if (!musicOn || !ac) return;
    step++;
    const t0 = ac.currentTime;
    if (step % 8 === 1) mTone(110, 1.8, 'sine', 0.09, t0);
    if (step % 2 === 0 || Math.random() < 0.35) {
      mi = Math.max(0, Math.min(HICAZ.length - 1, mi + (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.25 ? 2 : 1)));
      mTone(HICAZ[mi], 0.5, 'triangle', 0.07, t0);
    }
  }, 260);
}
function mTone(f, dur, type, vol, t0) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function suspend() { if (!ac) return; stopMusic(); if (ac.state === 'running') ac.suspend(); }   // ekran kilidi / arka plan: ses dursun
function resume() { if (!ac) return; if (ac.state === 'suspended') ac.resume(); if (musicOn) startMusic(); }
function stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }

G.PideAudio = {
  init, play, suspend, resume,
  setSfx(v) { sfxOn = !!v; },
  setMusic(v) { musicOn = !!v; if (musicOn) { init(); startMusic(); } else stopMusic(); },
  get ready() { return !!ac; }
};
})(window);
