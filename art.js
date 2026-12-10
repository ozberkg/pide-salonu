/* Pide Salonu - tüm görseller kodla çizilir (emoji yok, harici dosya yok). */
(function (G) {
'use strict';
const TAU = Math.PI * 2;

function hex(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
function mix(a, b, t) {
  t = Math.max(0, Math.min(1, t));
  const A = hex(a), B = hex(b);
  return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')';
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); }

// sabit "rastgele" nokta kümesi (her çizimde aynı görünsün)
const PTS = (() => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; return Array.from({ length: 40 }, () => [r() * TAU, Math.sqrt(r()), r()]); })();

// ---------------- LAHMACUN ----------------
function lahmacun(c, cx, cy, r, cook, burn) {
  cook = cook || 0; burn = burn || 0;
  const ry = r * 0.74;
  c.save(); c.translate(cx, cy);
  c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, 0, r * 0.16, r * 1.02, ry * 0.95); c.fill();
  // hamur kenarı
  ell(c, 0, 0, r, ry); c.fillStyle = mix('#ecdab0', '#d79c4c', cook); c.fill();
  c.lineWidth = Math.max(1, r * 0.05); c.strokeStyle = mix('#c8a870', '#9a6428', cook); c.stroke();
  // kıymalı harç
  c.save(); ell(c, 0, 0, r * 0.88, ry * 0.86); c.clip();
  c.fillStyle = mix('#d85a3b', '#a43d24', cook); c.fillRect(-r, -r, 2 * r, 2 * r);
  for (let i = 0; i < 22; i++) {
    const p = PTS[i], x = Math.cos(p[0]) * p[1] * r * 0.8, y = Math.sin(p[0]) * p[1] * ry * 0.8;
    c.fillStyle = i % 3 === 0 ? mix('#8b2a16', '#5a1a0c', cook) : mix('#f08a5e', '#c25a32', cook);
    ell(c, x, y, r * 0.07 * (0.6 + p[2]), r * 0.05 * (0.6 + p[2]), p[2] * 3); c.fill();
  }
  for (let i = 22; i < 34; i++) { // maydanoz / biber benekleri
    const p = PTS[i], x = Math.cos(p[0]) * p[1] * r * 0.78, y = Math.sin(p[0]) * p[1] * ry * 0.78;
    c.fillStyle = mix('#58a63e', '#3d6a28', cook); ell(c, x, y, r * 0.045, r * 0.03, p[2] * 4); c.fill();
  }
  c.restore();
  // parlama
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = r * 0.06; c.beginPath();
  c.ellipse(0, 0, r * 0.7, ry * 0.7, 0, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
  if (burn > 0) { ell(c, 0, 0, r, ry); c.fillStyle = 'rgba(25,14,8,' + (burn * 0.78) + ')'; c.fill(); }
  c.restore();
}

// ---------------- PİDE ----------------
function pideSekil(c, w, h) {
  c.beginPath(); c.moveTo(-w / 2, 0);
  c.bezierCurveTo(-w * 0.3, -h * 0.78, w * 0.3, -h * 0.78, w / 2, 0);
  c.bezierCurveTo(w * 0.3, h * 0.78, -w * 0.3, h * 0.78, -w / 2, 0);
  c.closePath();
}
// Etli ekmek: tekne değil, uzun ince ekmek; kırmızı kıyma, yanında limon dilimi
function etliEkmek(c, cx, cy, w, cook, burn) {
  const h = w * 0.26;
  c.save(); c.translate(cx, cy);
  c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, 0, h * 0.5, w * 0.5, h * 0.3); c.fill();
  rr(c, -w / 2, -h / 2, w, h, h * 0.5); c.fillStyle = mix('#e9cf9c', '#c98a3e', cook); c.fill();
  c.lineWidth = Math.max(1, w * 0.02); c.strokeStyle = mix('#c4a265', '#8c5a22', cook); c.stroke();
  c.save(); rr(c, -w * 0.44, -h * 0.34, w * 0.88, h * 0.68, h * 0.3); c.clip();
  c.fillStyle = mix('#cf3f1c', '#9c3418', cook); c.fillRect(-w / 2, -h, w, 2 * h);
  c.strokeStyle = mix('#8a2410', '#5a1608', cook); c.lineWidth = w * 0.02; c.lineCap = 'round';
  for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-w * 0.4, i * h * 0.22); c.lineTo(w * 0.4, i * h * 0.22 + (i % 2 ? 1 : -1) * h * 0.04); c.stroke(); }
  for (let i = 0; i < 14; i++) { const q = PTS[i]; c.fillStyle = mix('#f0966a', '#c25a32', cook); ell(c, (q[0] / TAU - 0.5) * w * 0.8, (q[1] - 0.5) * h * 0.55, w * 0.016, w * 0.011); c.fill(); }
  c.fillStyle = mix('#58a63e', '#3d6a28', cook); for (let i = 20; i < 28; i++) { const q = PTS[i]; ell(c, (q[0] / TAU - 0.5) * w * 0.8, (q[1] - 0.5) * h * 0.5, w * 0.014, w * 0.009); c.fill(); }
  c.restore();
  // limon dilimi (etli ekmeğin ayırt edici işareti)
  const lx = w * 0.4, ly = h * 0.52, lr = h * 0.42;
  c.fillStyle = '#f4d935'; ell(c, lx, ly, lr, lr); c.fill(); c.lineWidth = Math.max(1, lr * 0.14); c.strokeStyle = '#d9b81c'; c.stroke();
  c.strokeStyle = '#fff6b0'; c.lineWidth = Math.max(1, lr * 0.12);
  for (let i = 0; i < 3; i++) { const a2 = i * Math.PI / 3; c.beginPath(); c.moveTo(lx - Math.cos(a2) * lr * 0.8, ly - Math.sin(a2) * lr * 0.8); c.lineTo(lx + Math.cos(a2) * lr * 0.8, ly + Math.sin(a2) * lr * 0.8); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = w * 0.02; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-w * 0.38, -h * 0.2); c.lineTo(w * 0.2, -h * 0.22); c.stroke();
  if (burn > 0) { rr(c, -w / 2, -h / 2, w, h, h * 0.5); c.fillStyle = 'rgba(25,14,8,' + (burn * 0.78) + ')'; c.fill(); }
  c.restore();
}
function pide(c, cx, cy, w, tur, cook, burn) {
  cook = cook || 0; burn = burn || 0;
  if (tur === 'etliekmek') { etliEkmek(c, cx, cy, w, cook, burn); return; }
  const h = w * 0.5;
  c.save(); c.translate(cx, cy);
  c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, 0, h * 0.3, w * 0.5, h * 0.42); c.fill();
  // kenar (hamur)
  pideSekil(c, w, h); c.fillStyle = mix('#e9cf9c', '#c98a3e', cook); c.fill();
  c.lineWidth = Math.max(1, w * 0.025); c.strokeStyle = mix('#c4a265', '#8c5a22', cook); c.stroke();
  // iç açıklık
  c.save(); c.scale(0.8, 0.5); c.translate(0, 0);
  pideSekil(c, w, h); c.restore();
  c.save(); c.beginPath();
  // iç açıklık yolu: dar bir yaprak
  c.moveTo(-w * 0.43, 0); c.bezierCurveTo(-w * 0.22, -h * 0.64, w * 0.22, -h * 0.64, w * 0.43, 0);
  c.bezierCurveTo(w * 0.22, h * 0.64, -w * 0.22, h * 0.64, -w * 0.43, 0); c.closePath(); c.clip();
  if (tur === 'kasarli') {
    c.fillStyle = mix('#f6d760', '#e0a52a', cook); c.fillRect(-w / 2, -h, w, 2 * h);
    for (let i = 0; i < 12; i++) { const p = PTS[i]; c.fillStyle = mix('#fff4b8', '#f0c85a', cook); ell(c, (p[0] / TAU - 0.5) * w * 0.7, (p[1] - 0.5) * h * 0.5, w * 0.045, w * 0.03); c.fill(); }
    for (let i = 12; i < 17; i++) { const p = PTS[i]; c.fillStyle = mix('#e8b64a', '#9a5a1c', cook); ell(c, (p[0] / TAU - 0.5) * w * 0.7, (p[1] - 0.5) * h * 0.4, w * 0.03, w * 0.02); c.fill(); }
  } else if (tur === 'kiymali') {
    c.fillStyle = mix('#e2562f', '#b8381a', cook); c.fillRect(-w / 2, -h, w, 2 * h);
    for (let i = 0; i < 20; i++) { const p = PTS[i]; c.fillStyle = i % 2 ? mix('#7a2d18', '#4f1b0e', cook) : mix('#e88a5c', '#b9582f', cook); ell(c, (p[0] / TAU - 0.5) * w * 0.75, (p[1] - 0.5) * h * 0.55, w * 0.035, w * 0.025); c.fill(); }
    for (let i = 20; i < 26; i++) { const p = PTS[i]; c.fillStyle = mix('#58a63e', '#3d6a28', cook); ell(c, (p[0] / TAU - 0.5) * w * 0.7, (p[1] - 0.5) * h * 0.4, w * 0.03, w * 0.02); c.fill(); }
  } else if (tur === 'kusbasili') {
    c.fillStyle = mix('#7a2f1a', '#5e2210', cook); c.fillRect(-w / 2, -h, w, 2 * h);
    [[-0.27, -0.03, 1], [-0.1, 0.07, 1.15], [0.07, -0.06, 1], [0.24, 0.04, 1.1], [-0.18, -0.1, 0.8]].forEach(([fx2, fy2, k]) => {
      const x = fx2 * w, y = fy2 * h, q = w * 0.065 * k;
      c.fillStyle = mix('#4a2010', '#2e1208', cook); rr(c, x - q, y - q, q * 2, q * 2, q * 0.35); c.fill();
      c.fillStyle = mix('#a4623a', '#6a3418', cook); rr(c, x - q * 0.75, y - q * 0.85, q * 1.1, q * 0.7, q * 0.25); c.fill();
    });
    c.strokeStyle = mix('#4aa83a', '#2e6a22', cook); c.lineWidth = w * 0.035; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-w * 0.34, h * 0.12); c.lineTo(-w * 0.2, h * 0.06); c.moveTo(w * 0.08, h * 0.13); c.lineTo(w * 0.22, h * 0.16); c.moveTo(-w * 0.02, -h * 0.14); c.lineTo(w * 0.13, -h * 0.12); c.stroke();
    c.fillStyle = mix('#e53935', '#a8261c', cook); ell(c, w * 0.31, -h * 0.07, w * 0.05, w * 0.05); c.fill();
    c.fillStyle = mix('#ff8a80', '#c8483a', cook); ell(c, w * 0.31, -h * 0.07, w * 0.026, w * 0.026); c.fill();
  } else { // karışık: yarı kaşar yarı kıyma + sucuk + biber
    c.fillStyle = mix('#f6d760', '#e0a52a', cook); c.fillRect(-w / 2, -h, w / 2, 2 * h);
    c.fillStyle = mix('#c25a37', '#9c3a20', cook); c.fillRect(0, -h, w / 2, 2 * h);
    for (let i = 0; i < 4; i++) {
      const x = -w * 0.28 + i * w * 0.17, y = (i % 2 ? 0.05 : -0.05) * h;
      c.fillStyle = mix('#8a3a24', '#5a2414', cook); ell(c, x, y, w * 0.05, w * 0.05); c.fill();
      c.fillStyle = mix('#c26b4a', '#7a3a24', cook); ell(c, x - w * 0.012, y - w * 0.012, w * 0.015, w * 0.015); c.fill();
    }
    c.strokeStyle = mix('#5aa03a', '#3a6a26', cook); c.lineWidth = w * 0.03; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-w * 0.3, h * 0.12); c.quadraticCurveTo(0, -h * 0.2, w * 0.3, h * 0.12); c.stroke();
  }
  c.restore();
  // üst parlama
  c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = w * 0.03; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-w * 0.35, -h * 0.12); c.quadraticCurveTo(0, -h * 0.5, w * 0.3, -h * 0.2); c.stroke();
  if (burn > 0) { pideSekil(c, w, h); c.fillStyle = 'rgba(25,14,8,' + (burn * 0.78) + ')'; c.fill(); }
  c.restore();
}

// ---------------- İÇECEK ----------------
function cay(c, cx, cy, s) { // ince belli bardak + tabak
  c.save(); c.translate(cx, cy);
  c.fillStyle = 'rgba(0,0,0,.18)'; ell(c, 0, s * 0.4, s * 0.42, s * 0.08); c.fill();
  c.fillStyle = '#f2f2f2'; ell(c, 0, s * 0.36, s * 0.4, s * 0.1); c.fill(); c.strokeStyle = '#c9c9c9'; c.lineWidth = 1.5; c.stroke();
  const t = s * 0.86;
  c.beginPath(); c.moveTo(-s * 0.26, -t / 2); c.bezierCurveTo(-s * 0.18, -t * 0.1, -s * 0.12, t * 0.1, -s * 0.2, t / 2 - s * 0.08);
  c.lineTo(s * 0.2, t / 2 - s * 0.08); c.bezierCurveTo(s * 0.12, t * 0.1, s * 0.18, -t * 0.1, s * 0.26, -t / 2); c.closePath();
  c.fillStyle = 'rgba(235,245,250,.6)'; c.fill();
  c.beginPath(); c.moveTo(-s * 0.23, -t * 0.4); c.bezierCurveTo(-s * 0.16, -t * 0.1, -s * 0.11, t * 0.1, -s * 0.18, t / 2 - s * 0.09);
  c.lineTo(s * 0.18, t / 2 - s * 0.09); c.bezierCurveTo(s * 0.11, t * 0.1, s * 0.16, -t * 0.1, s * 0.23, -t * 0.4); c.closePath();
  c.fillStyle = '#b5341a'; c.fill();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-s * 0.26, -t / 2); c.bezierCurveTo(-s * 0.18, -t * 0.1, -s * 0.12, t * 0.1, -s * 0.2, t / 2 - s * 0.08); c.stroke();
  c.beginPath(); c.moveTo(s * 0.26, -t / 2); c.bezierCurveTo(s * 0.18, -t * 0.1, s * 0.12, t * 0.1, s * 0.2, t / 2 - s * 0.08); c.stroke();
  c.restore();
}
function icecek(c, cx, cy, s, tur) {
  if (tur === 'cay') return cay(c, cx, cy, s);
  c.save(); c.translate(cx, cy);
  const tw = s * 0.64, bw = s * 0.44, h = s * 0.9, y0 = -h / 2;
  c.fillStyle = 'rgba(0,0,0,.18)'; ell(c, 0, h * 0.5, bw * 0.75, s * 0.07); c.fill();
  c.beginPath(); c.moveTo(-tw / 2, y0); c.lineTo(tw / 2, y0); c.lineTo(bw / 2, y0 + h); c.lineTo(-bw / 2, y0 + h); c.closePath();
  c.fillStyle = 'rgba(235,245,250,.55)'; c.fill();
  // sıvı
  const sivi = tur === 'salgam' ? '#a3184f' : '#f7f5ec';
  const lw = (y) => tw / 2 - ((tw - bw) / 2) * ((y - y0) / h);
  const ly = y0 + h * 0.14;
  c.beginPath(); c.moveTo(-lw(ly), ly); c.lineTo(lw(ly), ly); c.lineTo(bw / 2 - 1, y0 + h - 1); c.lineTo(-bw / 2 + 1, y0 + h - 1); c.closePath();
  c.fillStyle = sivi; c.fill();
  // köpük
  c.fillStyle = tur === 'salgam' ? '#e86aa0' : '#ffffff'; ell(c, 0, ly, lw(ly), s * 0.07); c.fill();
  if (tur === 'ayran') { c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 4; i++) { ell(c, -tw * 0.25 + i * tw * 0.17, ly - s * 0.03, s * 0.05, s * 0.04); c.fill(); } }
  // bant
  c.fillStyle = tur === 'salgam' ? 'rgba(255,255,255,.35)' : '#3f7fd0';
  c.fillRect(-lw(y0 + h * 0.55) + 1, y0 + h * 0.5, 2 * lw(y0 + h * 0.55) - 2, s * 0.08);
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(-tw / 2, y0); c.lineTo(-bw / 2, y0 + h); c.lineTo(bw / 2, y0 + h); c.lineTo(tw / 2, y0); c.stroke();
  c.restore();
}

function yemek(c, k, cx, cy, size, cook, burn) {
  if (k === 'lahmacun') lahmacun(c, cx, cy, size * 0.5, cook, burn);
  else if (k === 'ayran' || k === 'salgam' || k === 'cay') icecek(c, cx, cy, size, k);
  else pide(c, cx, cy, size * (k === 'etliekmek' ? 1.2 : 1.05), k, cook, burn);
}

// ---------------- MÜŞTERİ ----------------
function musteri(c, x, y, s, look, mood) {
  // (x,y) = kafa merkezi; s ~ kafa çapı*1.6
  const hr = s * 0.3;
  c.save(); c.translate(x, y);
  // gövde
  rr(c, -s * 0.4, hr * 0.95, s * 0.8, s * 0.55, s * 0.2); c.fillStyle = look.gomlek; c.fill();
  c.fillStyle = 'rgba(0,0,0,.12)'; rr(c, -s * 0.4, hr * 0.95 + s * 0.3, s * 0.8, s * 0.25, s * 0.15); c.fill();
  // boyun
  c.fillStyle = look.ten; c.fillRect(-hr * 0.28, hr * 0.7, hr * 0.56, hr * 0.4);
  // başörtüsü arka
  if (look.basortu) { c.fillStyle = look.basortu; ell(c, 0, hr * 0.02, hr * 1.22, hr * 1.2); c.fill(); rr(c, -hr * 1.1, 0, hr * 2.2, hr * 1.5, hr * 0.5); c.fill(); }
  // kulaklar
  c.fillStyle = look.ten; ell(c, -hr * 0.98, 0.1 * hr, hr * 0.14, hr * 0.2); c.fill(); ell(c, hr * 0.98, 0.1 * hr, hr * 0.14, hr * 0.2); c.fill();
  // saç (arka)
  if (!look.basortu && look.sacTip === 'dalgali') { c.fillStyle = look.sac; ell(c, -hr * 0.9, hr * 0.15, hr * 0.28, hr * 0.5); c.fill(); ell(c, hr * 0.9, hr * 0.15, hr * 0.28, hr * 0.5); c.fill(); }
  // kafa
  c.fillStyle = look.ten; ell(c, 0, 0, hr * (look.basortu ? 0.88 : 1), hr * 1.05); c.fill();
  // saç (ön)
  if (!look.basortu) {
    c.fillStyle = look.sac;
    if (look.sacTip === 'kisa' || look.sacTip === 'dalgali') { c.beginPath(); c.ellipse(0, -hr * 0.45, hr * 1.02, hr * 0.62, 0, Math.PI, TAU); c.fill(); }
    if (look.sacTip === 'kel') { c.fillStyle = 'rgba(255,255,255,.3)'; ell(c, -hr * 0.25, -hr * 0.62, hr * 0.22, hr * 0.12, -0.4); c.fill(); c.fillStyle = look.sac; ell(c, -hr * 0.95, 0, hr * 0.08, hr * 0.28); c.fill(); ell(c, hr * 0.95, 0, hr * 0.08, hr * 0.28); c.fill(); }
    if (look.sacTip === 'sapka') {
      c.fillStyle = '#2f4f7a'; c.beginPath(); c.ellipse(0, -hr * 0.42, hr * 1.04, hr * 0.7, 0, Math.PI, TAU); c.fill();
      c.fillRect(-hr * 1.04, -hr * 0.45, hr * 2.08, hr * 0.12);
      c.fillStyle = '#243e60'; rr(c, -hr * 0.2, -hr * 0.55, hr * 1.5, hr * 0.14, hr * 0.07); c.fill();
    }
  } else {
    // alın çevresi başörtüsü
    c.fillStyle = look.basortu; c.beginPath(); c.ellipse(0, -hr * 0.55, hr * 0.92, hr * 0.5, 0, Math.PI, TAU); c.fill();
  }
  // yüz
  const gy = hr * 0.05, ex = hr * 0.38;
  c.fillStyle = '#1b1b1b';
  if (mood === 'mutlu') { c.strokeStyle = '#1b1b1b'; c.lineWidth = hr * 0.09; c.lineCap = 'round'; c.beginPath(); c.arc(-ex, gy, hr * 0.12, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(ex, gy, hr * 0.12, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
  else { ell(c, -ex, gy, hr * 0.085, hr * 0.11); c.fill(); ell(c, ex, gy, hr * 0.085, hr * 0.11); c.fill(); }
  c.strokeStyle = look.sacTip === 'kel' || look.basortu ? '#3a2a20' : look.sac; c.lineWidth = hr * 0.1; c.lineCap = 'round';
  const ang = mood === 'kizgin' ? 0.35 : mood === 'sabirsiz' ? 0.12 : 0;
  c.beginPath(); c.moveTo(-ex - hr * 0.2, gy - hr * 0.26 + ang * hr * 0.4); c.lineTo(-ex + hr * 0.18, gy - hr * 0.26 - ang * hr * 0.4); c.stroke();
  c.beginPath(); c.moveTo(ex + hr * 0.2, gy - hr * 0.26 + ang * hr * 0.4); c.lineTo(ex - hr * 0.18, gy - hr * 0.26 - ang * hr * 0.4); c.stroke();
  if (look.gozluk) { c.strokeStyle = '#222'; c.lineWidth = hr * 0.07; ell(c, -ex, gy, hr * 0.22, hr * 0.2); c.stroke(); ell(c, ex, gy, hr * 0.22, hr * 0.2); c.stroke(); c.beginPath(); c.moveTo(-ex + hr * 0.22, gy); c.lineTo(ex - hr * 0.22, gy); c.stroke(); }
  // burun
  c.fillStyle = 'rgba(0,0,0,.12)'; ell(c, 0, hr * 0.3, hr * 0.08, hr * 0.06); c.fill();
  if (look.biyik) { c.fillStyle = look.sac === '#999' ? '#777' : look.sac; ell(c, -hr * 0.2, hr * 0.46, hr * 0.26, hr * 0.1, 0.2); c.fill(); ell(c, hr * 0.2, hr * 0.46, hr * 0.26, hr * 0.1, -0.2); c.fill(); }
  // ağız
  c.strokeStyle = '#4a1e14'; c.lineWidth = hr * 0.1; c.lineCap = 'round';
  c.beginPath();
  if (mood === 'mutlu') c.arc(0, hr * 0.5, hr * 0.28, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood === 'kizgin') c.arc(0, hr * 0.78, hr * 0.26, 1.15 * Math.PI, 1.85 * Math.PI);
  else if (mood === 'sabirsiz') { c.moveTo(-hr * 0.2, hr * 0.62); c.lineTo(hr * 0.2, hr * 0.64); }
  else c.arc(0, hr * 0.56, hr * 0.2, 0.2 * Math.PI, 0.8 * Math.PI);
  c.stroke();
  if (mood === 'kizgin') { c.fillStyle = 'rgba(230,50,40,.28)'; ell(c, -hr * 0.62, hr * 0.34, hr * 0.2, hr * 0.14); c.fill(); ell(c, hr * 0.62, hr * 0.34, hr * 0.2, hr * 0.14); c.fill(); }
  if (mood === 'sabirsiz') { c.fillStyle = '#7ec8f0'; c.beginPath(); c.moveTo(hr * 0.95, -hr * 0.5); c.quadraticCurveTo(hr * 1.1, -hr * 0.2, hr * 0.95, -hr * 0.12); c.quadraticCurveTo(hr * 0.8, -hr * 0.2, hr * 0.95, -hr * 0.5); c.fill(); }
  c.restore();
}

function moodOf(ratio) { return ratio < 0.25 ? 'kizgin' : ratio < 0.55 ? 'sabirsiz' : 'normal'; }

// ---------------- ARKA PLAN (önbellekli, şehir temalı) ----------------
const TEMALAR = [
  { sehir: 'Bursa',     tente: ['#c8392c', '#f4ead0'], duvar: ['#f6e4c0', '#ecd2a0'], tugla: '#7d3b2a', tezgah: ['#b27b44', '#85562a'], ust: ['#7a4423', '#5a3018'], desen: 'rgba(160,110,60,.10)' },
  { sehir: 'Konya',     tente: ['#1f8a8a', '#f4ead0'], duvar: ['#e9f1ec', '#cfe3da'], tugla: '#8a5a3a', tezgah: ['#b98a52', '#8c6234'], ust: ['#2f5a5a', '#1f3f3f'], desen: 'rgba(40,120,110,.10)' },
  { sehir: 'Samsun',    tente: ['#2f6fb5', '#f2f6fa'], duvar: ['#e8f0f8', '#c9dcee'], tugla: '#6b4a3a', tezgah: ['#a77a4a', '#7a5530'], ust: ['#2a4f7a', '#1c3858'], desen: 'rgba(50,100,160,.10)' },
  { sehir: 'Gaziantep', tente: ['#e2841f', '#f8ecd2'], duvar: ['#f8e3c4', '#f0c58a'], tugla: '#8b3a22', tezgah: ['#bf8548', '#92602d'], ust: ['#8a4a1a', '#643410'], desen: 'rgba(190,110,30,.12)' },
  { sehir: 'Trabzon',   tente: ['#2f8a4a', '#f2f0d8'], duvar: ['#eaf2e0', '#cfe2bd'], tugla: '#5f3b2c', tezgah: ['#a87c48', '#7c5a30'], ust: ['#2a5a38', '#1c3f26'], desen: 'rgba(60,130,70,.10)' }
];
function arkaPlan(W, H, scale, tema) {
  tema = tema || TEMALAR[0];
  const cv = document.createElement('canvas'); cv.width = W * scale; cv.height = H * scale;
  const c = cv.getContext('2d'); c.scale(scale, scale);
  // duvar
  let g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, tema.duvar[0]); g.addColorStop(1, tema.duvar[1]);
  c.fillStyle = g; c.fillRect(0, 0, W, 420);
  c.fillStyle = tema.desen;
  for (let x = 0; x < W; x += 24) for (let y = 100; y < 270; y += 24) { c.beginPath(); c.moveTo(x + 12, y); c.lineTo(x + 24, y + 12); c.lineTo(x + 12, y + 24); c.lineTo(x, y + 12); c.closePath(); c.fill(); }
  // fırın duvarı (tuğla)
  c.fillStyle = tema.tugla; c.fillRect(0, 270, W, 150);
  c.strokeStyle = 'rgba(40,15,10,.45)'; c.lineWidth = 1.5;
  for (let y = 270, row = 0; y < 420; y += 18, row++) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
    for (let x = (row % 2) * 24; x < W; x += 48) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 18); c.stroke(); }
  }
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 270, W, 6);
  // tezgâh
  g = c.createLinearGradient(0, 416, 0, H); g.addColorStop(0, tema.tezgah[0]); g.addColorStop(1, tema.tezgah[1]);
  c.fillStyle = g; c.fillRect(0, 416, W, H - 416);
  c.fillStyle = 'rgba(255,230,180,.35)'; c.fillRect(0, 416, W, 5);
  c.strokeStyle = 'rgba(70,40,15,.25)'; c.lineWidth = 1;
  for (let y = 440; y < H; y += 34) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // üst şerit
  g = c.createLinearGradient(0, 0, 0, 84); g.addColorStop(0, tema.ust[0]); g.addColorStop(1, tema.ust[1]);
  c.fillStyle = g; c.fillRect(0, 0, W, 84);
  c.fillStyle = '#e6b34a'; c.fillRect(0, 82, W, 3);
  // tente
  const sw = 40;
  for (let i = 0; i * sw < W; i++) {
    c.fillStyle = i % 2 ? tema.tente[1] : tema.tente[0];
    c.beginPath(); c.moveTo(i * sw, 85); c.lineTo(i * sw + sw, 85); c.lineTo(i * sw + sw, 98);
    c.arc(i * sw + sw / 2, 98, sw / 2, 0, Math.PI); c.closePath(); c.fill();
  }
  c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(0, 85, W, 4);
  return cv;
}

// alev (fırın içi)
function alev(c, x, y, w, h, t) {
  const n = 4;
  for (let i = 0; i < n; i++) {
    const fx = x + w * (i + 0.5) / n, f = Math.sin(t * 7 + i * 1.7) * 0.15 + 0.85;
    const hh = h * f * (0.6 + 0.4 * ((i + 1) % 2));
    const g = c.createLinearGradient(0, y, 0, y - hh);
    g.addColorStop(0, '#ffcc33'); g.addColorStop(0.5, '#ff7a1a'); g.addColorStop(1, 'rgba(220,40,10,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(fx - w / n * 0.4, y); c.quadraticCurveTo(fx - w / n * 0.2, y - hh * 0.6, fx, y - hh); c.quadraticCurveTo(fx + w / n * 0.2, y - hh * 0.6, fx + w / n * 0.4, y); c.closePath(); c.fill();
  }
}

function altin(c, x, y, r) { // jeton
  c.fillStyle = '#c98a10'; ell(c, x, y, r, r); c.fill();
  c.fillStyle = '#ffd54a'; ell(c, x, y, r * 0.82, r * 0.82); c.fill();
  c.fillStyle = '#e6a91c'; c.font = 'bold ' + Math.round(r * 1.2) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('₺', x, y + r * 0.05); c.textBaseline = 'alphabetic';
}
function yildiz(c, x, y, r, dolu) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  c.closePath(); c.fillStyle = dolu ? '#ffcf3a' : 'rgba(0,0,0,.28)'; c.fill();
  c.lineWidth = 2; c.strokeStyle = dolu ? '#b8860b' : 'rgba(0,0,0,.35)'; c.stroke();
}
function tik(c, x, y, r) {
  c.strokeStyle = '#2e9d44'; c.lineWidth = r * 0.45; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - r * 0.6, y); c.lineTo(x - r * 0.1, y + r * 0.5); c.lineTo(x + r * 0.7, y - r * 0.5); c.stroke();
}

// ---------------- DEKOR PARÇALARI (kozmetik koleksiyon; (x,y) merkez, s ~ yükseklik) ----------------
function dekor(c, id, x, y, s) {
  c.save(); c.translate(x, y); const u = s / 40;  // 40 birimlik tasarım alanı
  c.scale(u, u);
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (id === 'caydanlik') {
    c.fillStyle = '#b8bcc2'; c.strokeStyle = '#5a5f66'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(0, 8, 14, 11, 0, 0, TAU); c.fill(); c.stroke();          // alt demlik
    c.beginPath(); c.ellipse(0, -8, 10, 8, 0, 0, TAU); c.fill(); c.stroke();          // üst demlik
    c.fillStyle = '#7a7f86'; c.beginPath(); c.arc(0, -17, 3, 0, TAU); c.fill();      // kapak topuzu
    c.strokeStyle = '#5a5f66'; c.lineWidth = 3; c.beginPath(); c.moveTo(13, 6); c.quadraticCurveTo(24, 0, 14, 12); c.stroke(); // gaga
    c.beginPath(); c.moveTo(-13, 2); c.quadraticCurveTo(-23, 8, -13, 14); c.stroke();  // sap
  } else if (id === 'cicek') {
    c.fillStyle = '#b5643a'; c.beginPath(); c.moveTo(-10, 4); c.lineTo(10, 4); c.lineTo(7, 18); c.lineTo(-7, 18); c.closePath(); c.fill();
    c.strokeStyle = '#3f8f3a'; c.lineWidth = 2.5; for (const dx of [-7, 0, 7]) { c.beginPath(); c.moveTo(dx * 0.6, 4); c.lineTo(dx, -8); c.stroke(); }
    [['#e53935', -7], ['#ffcf3a', 0], ['#ec6fa8', 7]].forEach(([col, dx]) => { c.fillStyle = col; c.beginPath(); c.arc(dx, -11, 5, 0, TAU); c.fill(); c.fillStyle = '#7a4a1a'; c.beginPath(); c.arc(dx, -11, 1.8, 0, TAU); c.fill(); });
  } else if (id === 'tablo') {
    c.fillStyle = '#7a4a22'; rr(c, -16, -14, 32, 28, 3); c.fill();
    c.fillStyle = '#9ad0f0'; c.fillRect(-12, -10, 24, 12); c.fillStyle = '#5aa060'; c.beginPath(); c.moveTo(-12, 8); c.quadraticCurveTo(-3, -4, 12, 4); c.lineTo(12, 10); c.lineTo(-12, 10); c.closePath(); c.fill();
    c.fillStyle = '#ffd54a'; c.beginPath(); c.arc(7, -5, 3, 0, TAU); c.fill();
  } else if (id === 'fener') {
    c.strokeStyle = '#6a5a4a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -20); c.lineTo(0, -12); c.stroke();
    c.fillStyle = '#8a6a2a'; c.beginPath(); c.moveTo(-8, -12); c.lineTo(8, -12); c.lineTo(6, -8); c.lineTo(-6, -8); c.closePath(); c.fill();
    const g = c.createRadialGradient(0, 2, 1, 0, 2, 14); g.addColorStop(0, '#fff6b0'); g.addColorStop(1, 'rgba(255,190,60,.25)');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 2, 9, 11, 0, 0, TAU); c.fill(); c.strokeStyle = '#8a6a2a'; c.lineWidth = 1.5; c.stroke();
    c.beginPath(); c.moveTo(-9, 2); c.lineTo(9, 2); c.moveTo(0, -9); c.lineTo(0, 13); c.stroke();
    c.fillStyle = '#8a6a2a'; c.fillRect(-6, 13, 12, 3);
  } else if (id === 'kilim') {
    c.fillStyle = '#b3342a'; rr(c, -17, -9, 34, 18, 2); c.fill();
    c.strokeStyle = '#f0d8a0'; c.lineWidth = 1.6; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * 9 - 5, 0); c.lineTo(k * 9, -5); c.lineTo(k * 9 + 5, 0); c.lineTo(k * 9, 5); c.closePath(); c.stroke(); }
    c.strokeStyle = '#f0d8a0'; c.lineWidth = 1.2; for (let k = -16; k <= 16; k += 4) { c.beginPath(); c.moveTo(k, 9); c.lineTo(k, 13); c.moveTo(k, -9); c.lineTo(k, -13); c.stroke(); }
  } else if (id === 'saat') {
    c.fillStyle = '#7a4a22'; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill();
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -8); c.moveTo(0, 0); c.lineTo(6, 3); c.stroke();
    c.fillStyle = '#3a2a1a'; for (let k = 0; k < 12; k++) { const t = k / 12 * TAU; c.beginPath(); c.arc(Math.sin(t) * 10, -Math.cos(t) * 10, 0.9, 0, TAU); c.fill(); }
  } else if (id === 'bakir') {
    c.fillStyle = '#a3582a'; c.beginPath(); c.ellipse(0, 3, 17, 9, 0, 0, TAU); c.fill();
    c.fillStyle = '#d98a52'; c.beginPath(); c.ellipse(0, 1, 15, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#c0703a'; c.beginPath(); c.ellipse(0, 1.5, 10, 4.5, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 1, 12, Math.PI * 1.05, Math.PI * 1.4); c.stroke();
  } else if (id === 'tabela') {
    c.fillStyle = '#b8860b'; rr(c, -17, -11, 34, 22, 5); c.fill(); c.fillStyle = '#ffd54a'; rr(c, -15, -9, 30, 18, 4); c.fill();
    c.fillStyle = '#8a5a0a'; c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', 0, 1); c.textBaseline = 'alphabetic';
    c.strokeStyle = '#8a6a2a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-10, -11); c.lineTo(-10, -17); c.moveTo(10, -11); c.lineTo(10, -17); c.stroke();
  }
  c.restore();
}

G.PideArt = { dekor, TEMALAR, mix, rr, ell, lahmacun, pide, icecek, yemek, musteri, moodOf, arkaPlan, alev, altin, yildiz, tik };
})(window);
