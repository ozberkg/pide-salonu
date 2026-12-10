/* Pide Salonu - ekranlar, girdi ve çizim döngüsü */
(function () {
'use strict';
const P = Pide, A = PideArt, AU = PideAudio, I18 = PideI18n, T = I18.T;
const { FOODS, DRINKS, ALL, UPS, YANMA, GUN_SURE } = P;
const W = 480, H0 = 800, SC = 2;
let H = H0, OFF = 0;   // H: ekran oranına göre uzar (tam ekran), OFF: 480x800 oyun alanının üstteki boşluğu
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
cv.width = W * SC; cv.height = H * SC;
const FONT = '"Trebuchet MS","Segoe UI",Arial,sans-serif';
const bgOnbellek = {};
function sehirNo(gun) { return Math.floor((Math.max(1, gun) - 1) / 6) % A.TEMALAR.length; }
function bgFor(gun) { const i = sehirNo(gun); return bgOnbellek[i] || (bgOnbellek[i] = A.arkaPlan(W, H0, SC, A.TEMALAR[i])); }

// ---------- kayıt ----------
const KEY = 'pide_salonu_v1';
function temizle(s) {   // bozuk veya yabancı kayıt/yedek kodunu güvenli biçime çevirir
  const d = P.yeniKayit();
  if (!s || typeof s !== 'object') return d;
  d.gun = Math.min(99999, Math.max(1, s.gun | 0 || 1)); d.para = Math.min(1e12, Math.max(0, +s.para || 0));
  d.enGun = Math.min(99999, Math.max(d.gun, s.enGun | 0 || 1));
  for (const k in d.up) d.up[k] = Math.max(0, Math.min(UPS[k].maks, (s.up && s.up[k]) | 0));
  d.yildiz = (s.yildiz && typeof s.yildiz === 'object') ? s.yildiz : {};
  d.basarisiz = (s.basarisiz && typeof s.basarisiz === 'object') ? s.basarisiz : {};
  if (s.stat && typeof s.stat === 'object') for (const k in d.stat) d.stat[k] = Math.max(0, +s.stat[k] || 0);
  d.basarim = (s.basarim && typeof s.basarim === 'object') ? s.basarim : {};
  for (const k in d.guc) d.guc[k] = Math.max(0, Math.min(P.GUCLER[k].maks, (s.guc && s.guc[k]) | 0));
  d.sonOdul = typeof s.sonOdul === 'string' ? s.sonOdul : ''; d.seri = Math.max(0, s.seri | 0);
  d.reklamsiz = !!s.reklamsiz; d.baslangic = !!s.baslangic; d.reklam = { odullu: Math.max(0, (s.reklam && s.reklam.odullu) | 0) };
  if (s.gorev && Array.isArray(s.gorev.liste)) {
    d.gorev = { tarih: String(s.gorev.tarih || ''), liste: s.gorev.liste.filter(x => x && P.GOREVLER.some(t => t.id === x.id)).slice(0, 3)
      .map(x => ({ id: x.id, hedef: Math.max(1, +x.hedef || 1), odul: Math.max(0, +x.odul || 0), n: Math.max(0, +x.n || 0), alindi: !!x.alindi })) };
  }
  if (s.dekorlar && typeof s.dekorlar === 'object') for (const dk of P.DEKORLAR) if (s.dekorlar[dk.id]) d.dekorlar[dk.id] = true;
  // kısa yedek kodu kısayolları (uzun kod giriş kutusuna sığmıyor): yh = 1..N günü 3 yıldız, uh = tüm yükseltmeler maks, dh = tüm dekor, gh = güçlendirici stoğu dolu
  if (s.yh > 0) for (let k = 1; k <= Math.min(99999, s.yh | 0); k++) d.yildiz[k] = 3;
  if (s.uh) for (const k in d.up) d.up[k] = UPS[k].maks;
  if (s.dh) for (const dk of P.DEKORLAR) d.dekorlar[dk.id] = true;
  if (s.gh) for (const k in d.guc) d.guc[k] = P.GUCLER[k].maks;
  d.ses = s.ses !== false; d.muzik = !!s.muzik; d.titre = s.titre !== false;
  return d;
}
function yukle() {
  try { return temizle(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { return P.yeniKayit(); }
}
// Yedek kodu: "PS1." + base64(JSON). Telefon değişince ilerlemeyi taşımak için.
function kayitKodu() { try { return 'PS1.' + btoa(unescape(encodeURIComponent(JSON.stringify(save)))); } catch (e) { return ''; } }
function kodYukle(kod) {
  try {
    kod = String(kod || '').trim(); if (kod.indexOf('PS1.') !== 0) return false;
    const obj = JSON.parse(decodeURIComponent(escape(atob(kod.slice(4)))));
    if (!obj || typeof obj !== 'object' || !(obj.enGun >= 1)) return false;
    save = temizle(obj); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
    yeniOyun(save); AU.setSfx(save.ses); AU.setMusic(save.muzik); return true;
  } catch (e) { return false; }
}
let save = yukle();
let g = null, scr = 'menu';
function bugunStr() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
let bugunFn = bugunStr;
const fx = { balonlar: [], toasts: [], coins: [], sonT: 0, texts: [], msg: '', msgT: 0, pinT: -9, shake: 0, comboT: 0, t: 0, resetOnay: 0 };

// Reklam ve mağaza sağlayıcıları. Gerçek sürümde Capacitor eklentileri (AdMob/Play Billing) bunları doldurur.
const URLQ = new URLSearchParams(location.search);
PideAds.demo = true;
PideAds.saglayici = demoReklam;
if (URLQ.get('reklam') === '0') PideAds.saglayici = null;           // ?reklam=0 : reklamsız sürümü simüle et
if (URLQ.get('gecis') === '1') Object.assign(PideAds.cfg, { gecisAktif: true, gecisMinGun: 2, gecisHerGun: 1, ilkReklamGecikmeMs: 20000, minAralikMs: 20000 }); // ?gecis=1 : geçiş reklamını göster (demo)
const PideStore = window.PideStore = {
  saglayici: null, fiyatlar: {},
  fiyat(u) { return this.fiyatlar[u] || ''; },
  satinAl(u, cb) { if (!this.saglayici) { cb(false); return; } this.saglayici(u, ok => cb(!!ok)); }
};
if (URLQ.get('demo') === '1') { PideStore.saglayici = (u, cb) => cb(true); PideStore.fiyatlar = { baslangic: 'DEMO', reklamsiz: 'DEMO' }; } // ?demo=1 : sahte satın alma
function reklamVar() { return !!PideAds.saglayici && PideAds.cfg.odulluAktif; }
function storeVar() { return !!PideStore.saglayici; }
function demoReklam(tur, yer, cb) { fx.ad = { t: tur === 'odullu' ? 3 : 2, cb, tur, geri: scr, gecen: 0 }; scr = 'reklam'; }
function yeniOyun(kayit) {
  g = new P.Game(kayit);
  g.on(olay);
  g.bugun = bugunFn(); g.gorevHazirla(g.bugun);
}
function olay(n, d) {
  const ses = AU.play;
  switch (n) {
    case 'save': try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} break;
    case 'msg': fx.msg = d; fx.msgT = 1.4; break;
    case 'roll': fx.pinT = fx.t; ses('roll'); break;
    case 'pick': ses('pick'); break;
    case 'place': ses('place'); break;
    case 'ready': ses('ready'); break;
    case 'burn': ses('burn'); titre(70); break;
    case 'trash': ses('trash'); break;
    case 'pour': ses('pour_' + d.k); break;
    case 'nofit': ses('nofit'); break;
    case 'arrive': ses('arrive'); break;
    case 'leave': ses('leave'); titre(90); yazi(musteriOrta(d.i), 'Müşteri kızdı!', '#e53935'); break;
    case 'take':
      ses(d.muk ? 'perfect' : 'take');
      if (d.muk) { const n = g.firin.length, sw = (450 - (n - 1) * 6) / n; yazi({ x: 15 + d.i * (sw + 6) + sw / 2, y: 340 }, 'Mükemmel!', '#ffd54a'); }
      break;
    case 'coin': ses('coin'); jetonlar(d); yazi(d.i >= 0 ? musteriOrta(d.i) : { x: W / 2, y: 300 }, '+₺' + d.kz, '#ffe27a'); break;
    case 'serve': ses('serve'); titre(15); if (d.combo >= 3) { fx.comboT = 1.2; ses('combo'); } break;
    case 'partial': ses('partial'); break;
    case 'buy': ses('buy'); break;
    case 'soguk': ses('leave'); titre(60); yazi(musteriOrta(d.i), 'Soğuk! Müşteri kızdı', '#6ab7ff'); break;
    case 'ilik': yazi(musteriOrta(d.i), 'Ilık: bahşiş yarım', '#ffcf3a'); break;
    case 'cop': ses('trash'); break;
    case 'sec': ses('pick'); break;
    case 'yanlis': {
      ses('leave'); titre(90);
      const el = d.tur === 'elestirmen', so = d.neden === 'soguk';
      balon(d.i, so ? (el ? 'Eleştirmen: Yemek soğuk!' : 'Yemek soğuk!') : (el ? 'Eleştirmen: Bu sipariş değil!' : 'Yanlış ürün!'), so ? '#1565c0' : el ? '#6a1b9a' : '#d32f2f');
      break;
    }
    case 'gurme': ses(d.iyi ? 'perfect' : 'nofit'); balon(d.i, d.iyi ? 'Gurme bayıldı!' : 'Fazla pişmiş!', d.iyi ? '#2e7d32' : '#e65100'); break;
    case 'cig': ses('trash'); titre(40); break;
    case 'cirak': ses('take'); break;
    case 'elestirmen': if (d.iyi) { ses('perfect'); yazi(musteriOrta(d.i), 'Eleştirmen memnun! +₺' + d.b, '#ffd54a'); } else { ses('nofit'); yazi(musteriOrta(d.i), 'Eleştirmen memnun değil', '#9aa7b5'); } break;
    case 'basarim': fx.toasts.push({ baslik: 'Başarım', ad: d.b.ad, odul: d.b.odul, t: 3.4 }); ses('perfect'); break;
    case 'gorev': fx.toasts.push({ baslik: 'Görev tamam', ad: d.metin, odul: d.odul, t: 3.4 }); ses('perfect'); break;
    case 'gun': g.bugun = bugunFn(); g.gorevHazirla(g.bugun); break;
    case 'teklif': if (reklamVar()) scr = 'teklif'; else g.teklifReddet(); break;
    case 'eksure': fx.msg = '+20 saniye!'; fx.msgT = 1.6; break;
    case 'guc_hediye': ses('serve'); break;
    case 'guc': ses('serve'); yazi({ x: W / 2, y: 330 }, d.k === 'ikram' ? 'İkram: +10 sn sabır' : 'Usta eli: 3 hamur', '#9cff9c'); break;
    case 'odul': ses('win'); break;
    case 'dayend': scr = 'gunsonu'; fx.sonT = 0; ses(d.gecti ? 'win' : 'lose'); break;
  }
}
function titre(ms) { if (save.ses && save.titre !== false && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) { try { navigator.vibrate(ms); } catch (e) {} } }
function jetonlar(d) {
  const p = d.i >= 0 ? musteriOrta(d.i) : { x: W / 2, y: 300 }, n = Math.min(7, 2 + Math.floor(d.kz / 45));
  for (let k = 0; k < n; k++) fx.coins.push({ x0: p.x + (k - n / 2) * 6, y0: p.y, t: -k * 0.06, dur: 0.75 });
}
function musteriOrta(i) { return { x: 15 + i * 154 + 71, y: 140 }; }
const RTL2 = /[\u0600-\u06FF]/;
function hamYaz(t2, x, y, size, col) { ctx.font = 'bold ' + size + 'px ' + FONT; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.direction = RTL2.test(t2) ? 'rtl' : 'ltr'; ctx.fillText(t2, x, y); }
function satirBol(t2, maxW, size) { ctx.font = 'bold ' + size + 'px ' + FONT; const out = []; let q = ''; for (const w of t2.split(' ')) { const d = q ? q + ' ' + w : w; if (ctx.measureText(d).width > maxW && q) { out.push(q); q = w; } else q = d; } if (q) out.push(q); return out; }
function balon(i, metin, renk) { fx.balonlar.push({ i, metin, renk, age: 0 }); }
function balonCiz() {   // müşterinin kafasında büyük konuşma balonu
  const c = ctx;
  for (const b of fx.balonlar) {
    const rr = CUST(b.i), t = b.age, a = t < 0.12 ? t / 0.12 : t > 1.5 ? Math.max(0, 1 - (t - 1.5) / 0.4) : 1, z = t < 0.18 ? 0.55 + 2.5 * t : 1;
    const satirlar = satirBol(T(b.metin), 150, 21), w = Math.min(300, Math.max(...satirlar.map(q => c.measureText(q).width)) + 30), h = satirlar.length * 26 + 18;
    const cx = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, rr.x + rr.w / 2)), top = rr.y + 12;
    c.save(); c.globalAlpha = a; c.translate(cx, top + h / 2); c.scale(z, z); c.translate(-cx, -(top + h / 2));
    A.rr(c, cx - w / 2, top, w, h, 16); c.fillStyle = '#fff8e8'; c.fill(); c.lineWidth = 4; c.strokeStyle = b.renk; c.stroke();
    c.beginPath(); c.moveTo(cx - 10, top + h - 1); c.lineTo(cx + 10, top + h - 1); c.lineTo(cx, top + h + 14); c.closePath(); c.fillStyle = '#fff8e8'; c.fill(); c.stroke();
    satirlar.forEach((q, k) => hamYaz(q, cx, top + 29 + k * 26, 21, b.renk));
    c.restore();
  }
}
function yazi(p, t, renk) {
  ctx.font = 'bold 24px ' + FONT; const yari = ctx.measureText(T(t)).width / 2 + 6;   // metin ekran kenarından taşmasın
  const x = Math.max(yari, Math.min(W - yari, p.x));
  const yakin = fx.texts.filter(o => o.age < 0.5 && Math.abs(o.x - x) < 90).length; // üst üste binmesin
  fx.texts.push({ x, y: p.y + yakin * 24, t, renk, age: 0 });
}

// ---------- ölçek ----------
function fit() {
  // Dar/uzun telefon ekranında oyun alanı (480x800) ortada kalır, alt ve üst arka planla doldurulur: boşluk yok
  const yeniH = Math.round(Math.max(H0, Math.min(1120, W * innerHeight / innerWidth)));
  if (yeniH !== H || !cv.width) { H = yeniH; OFF = (H - H0) / 2; cv.width = W * SC; cv.height = H * SC; }
  const s = Math.min(innerWidth / W, innerHeight / H);
  cv.style.width = Math.floor(W * s) + 'px'; cv.style.height = Math.floor(H * s) + 'px';
}
addEventListener('resize', fit); fit();

// ---------- girdi ----------
let hits = [];
function btn(x, y, w, h, fn) { hits.push({ x, y, w, h, fn }); }
function nokta(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height - OFF]; }
function tikla(x, y) {
  AU.init();
  for (let i = hits.length - 1; i >= 0; i--) {
    const b = hits[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.fn(); cizTum(); return true; } // bölgeleri hemen yenile
  }
  return false;
}
cv.addEventListener('pointerdown', e => { e.preventDefault(); const [x, y] = nokta(e); tikla(x, y); });
cv.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (scr === 'oyun') scr = 'pause'; AU.suspend(); } else AU.resume(); });
addEventListener('pagehide', () => AU.suspend());

// ---------- çizim yardımcıları ----------
const RTLRE = /[؀-ۿ]/;
function txt(s, x, y, size, col, al, wt) {
  ctx.font = (wt || 'bold') + ' ' + size + 'px ' + FONT; ctx.fillStyle = col || '#fff'; ctx.textAlign = al || 'left'; const o = T(s); ctx.direction = RTLRE.test(o) ? 'rtl' : 'ltr'; ctx.fillText(o, x, y);
}
function txtG(s, x, y, size, col, al) { // gölgeli
  txt(s, x + 2, y + 2, size, 'rgba(0,0,0,.45)', al); txt(s, x, y, size, col, al);
}
function dugme(x, y, w, h, renk, kenar, fn, r) {
  A.rr(ctx, x, y + 3, w, h, r || 14); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fill();
  A.rr(ctx, x, y, w, h, r || 14); ctx.fillStyle = renk; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = kenar || 'rgba(0,0,0,.25)'; ctx.stroke();
  if (fn) btn(x, y, w, h, fn);
}
function kilit(x, y, s) {
  ctx.fillStyle = '#777'; A.rr(ctx, x - s / 2, y - s * 0.1, s, s * 0.7, 4); ctx.fill();
  ctx.strokeStyle = '#777'; ctx.lineWidth = s * 0.14; ctx.beginPath(); ctx.arc(x, y - s * 0.1, s * 0.26, Math.PI, 0); ctx.stroke();
}

// ---------- yerleşim ----------
const CUST = i => ({ x: 15 + i * 154, y: 108, w: 142, h: 156 });
const OVEN_Y = 296, OVEN_H = 116, FOOD_Y = 420, FOOD_H = 78, ROLL_Y = 506, ROLL_H = 84, DRINK_Y = 594, DRINK_H = 52, TRAY_Y = 666, TRAY_H = 82;

// ---------- OYUN ekranı ----------
function ciz_oyun() {
  const c = ctx;
  // HUD
  btn(12, 12, 46, 46, () => { scr = 'pause'; AU.play('click'); });
  dugme(12, 12, 46, 46, '#9b5a2a', '#e6b34a', null, 12);
  c.fillStyle = '#ffe9b0'; c.fillRect(26, 26, 7, 18); c.fillRect(37, 26, 7, 18);
  txt(A.TEMALAR[sehirNo(g.gun)].sehir.toUpperCase(), 70, 22, 11, 'rgba(255,233,176,.7)');
  txt('GÜN ' + g.gun, 70, 40, 15, '#e6b34a');
  const kalan = Math.max(0, Math.ceil(g.sure));
  if (g.kapanis > 0) txtG('Son siparişler', 70, 68, 15, Math.sin(fx.t * 8) > 0 ? '#ff7a6a' : '#ffd0c0');
  else txtG(Math.floor(kalan / 60) + ':' + String(kalan % 60).padStart(2, '0'), 70, 70, 28, kalan <= 10 ? '#ff7a6a' : '#fff');
  // hedef çubuğu
  const hd = g.hedef(), top = hd * 1.9, bx = 172, bw = 150, by = 46;
  txt('Hedef ₺' + hd, bx, 38, 13, '#ffe9b0');
  A.rr(c, bx, by, bw, 16, 8); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill();
  const p = Math.min(1, g.kazanc / top);
  A.rr(c, bx, by, Math.max(0, bw * p), 16, 8); c.fillStyle = g.kazanc >= hd * 1.9 ? '#ffcf3a' : g.kazanc >= hd * 1.4 ? '#7ed957' : g.kazanc >= hd ? '#4cc2ff' : '#ff9f43'; c.fill();
  [1, 1.4, 1.9].forEach((m, i) => {
    const sx = bx + bw * (m / 1.9);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(sx - 1, by - 3, 2, 22);
    A.yildiz(c, sx, by + 26, 7, g.kazanc >= hd * m);
  });
  // para
  A.altin(c, 440, 28, 14);
  txtG(String(Math.round(g.para)), 424, 38, 24, '#ffe27a', 'right');
  txt('Bugün ₺' + g.kazanc, 466, 62, 14, '#ffe9b0', 'right');

  // müşteriler
  for (let i = 0; i < 3; i++) musteriCiz(i);
  for (const gh of g.ghosts) {
    const r = CUST(gh.i), k = 1 - gh.t / gh.maks;
    c.save(); c.globalAlpha = Math.max(0, 1 - k);
    const dx = gh.mood === 'kizgin' ? Math.sin(k * 40) * 6 : 0, dy = gh.mood === 'mutlu' ? -k * 30 : 0;
    A.musteri(c, r.x + r.w / 2 + dx, r.y + 40 + dy, 80, gh.look, gh.mood);
    c.restore();
  }
  ipucu();

  // fırın
  firinCiz();
  rafCiz();
  // yemek düğmeleri
  yemekDugmeleri();
  // hamur tezgâhı
  tezgahCiz();
  // içecekler
  icecekDugmeleri();
  // tepsi
  tepsiCiz();
  rehberCiz();
  // alt şerit
  if (g.gun >= 3 || g.save.guc.ikram + g.save.guc.usta > 0) { gucDugme('ikram', 15); gucDugme('usta', 361); }
  if (g.seciliIndex() >= 0) {
    dugme(W / 2 - 62, 754, 124, 42, '#8a3a2a', '#ffd0c0', () => { g.copAt(); }, 12); txt('Çöpe at', W / 2, 781, 17, '#fff', 'center');
  } else if (g.combo >= 2) {
    const s = 1 + (fx.comboT > 0 ? 0.15 * Math.sin(fx.t * 20) : 0);
    c.save(); c.translate(W / 2, 778); c.scale(s, s);
    txtG('KOMBO x' + g.combo + ' • bahşiş +%' + Math.min(g.combo, 10) * 10, 0, 0, 15, '#ffcf3a', 'center'); c.restore();
  } else txt('Seri yaparsan bahşiş artar', W / 2, 778, 12, 'rgba(255,240,210,.7)', 'center', 'normal');

  // uçan jetonlar
  for (const k of fx.coins) {
    if (k.t < 0) continue;
    const p = Math.min(1, k.t / k.dur), e = p * p * (3 - 2 * p);
    A.altin(c, k.x0 + (440 - k.x0) * e, k.y0 + (28 - k.y0) * e - Math.sin(p * Math.PI) * 46, 9 * (1 - 0.35 * p));
  }
  // yüzen yazılar
  for (const t of fx.texts) {
    c.globalAlpha = Math.max(0, 1 - t.age / 1.1);
    txtG(t.t, t.x, t.y - t.age * 50, 24, t.renk, 'center');
  }
  c.globalAlpha = 1;
  balonCiz();
  if (fx.msgT > 0) {
    c.globalAlpha = Math.min(1, fx.msgT * 2);
    const w = Math.min(380, 30 + T(fx.msg).length * 11);
    A.rr(c, W / 2 - w / 2, 270, w, 32, 16); c.fillStyle = 'rgba(30,15,8,.85)'; c.fill();
    txt(fx.msg, W / 2, 292, 17, '#fff', 'center'); c.globalAlpha = 1;
  }
}

function musteriCiz(i) {
  const c = ctx, r = CUST(i), m = g.musteri[i];
  A.rr(c, r.x, r.y, r.w, r.h, 16);
  const secL = g.seciliListe();   // seçili ürünlerin hepsini isteyen müşteri yeşil çerçeveli
  let uygun = false, yalnizSoguk = false;
  if (m && secL.length) { const k = m.sip.filter(s => !s.ok).map(s => s.t); uygun = secL.every(x => { const q = k.indexOf(x.t); if (q < 0) return false; k.splice(q, 1); return true; }); yalnizSoguk = uygun && g.soguyor() && secL.some(x => !!P.FOODS[x.t] && g.isiDurum(x) === 'soguk'); }
  c.fillStyle = m ? 'rgba(255,248,230,.95)' : 'rgba(255,248,230,.35)'; c.fill();
  c.lineWidth = uygun ? 5 : 3; c.strokeStyle = uygun ? (yalnizSoguk ? '#5aa9ff' : '#4cc24f') : '#c9a066'; c.stroke();
  btn(r.x, r.y, r.w, r.h, () => g.tapCustomer(i));
  if (!m) { txt('boş', r.x + r.w / 2, r.y + r.h / 2 + 5, 15, 'rgba(120,90,50,.5)', 'center', 'normal'); return; }
  const gir = Math.min(1, m.yas / 0.35), ease = 1 - Math.pow(1 - gir, 3);
  const ratio = Math.max(0, m.sabir / m.max);
  c.save(); c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 16); c.clip();
  c.globalAlpha = ease;
  const sallan = ratio < 0.25 ? Math.sin(fx.t * 30) * 2 : 0;
  A.musteri(c, r.x + r.w / 2 + sallan, r.y + 38 + (1 - ease) * -40 + Math.sin(fx.t * 2.2 + m.id) * 1.6, 80, m.look, A.moodOf(ratio));
  c.globalAlpha = 1;
  // sipariş
  const n = m.sip.length, sp = Math.min(40, (r.w - 14) / n), x0 = r.x + r.w / 2 - sp * (n - 1) / 2;
  A.rr(c, r.x + 6, r.y + 82, r.w - 12, 44, 12); c.fillStyle = 'rgba(190,150,90,.22)'; c.fill();
  m.sip.forEach((s, j) => {
    const cx = x0 + j * sp, cy = r.y + 99;
    c.globalAlpha = s.ok ? 0.35 : 1;
    A.yemek(c, s.t, cx, cy, Math.min(28, sp - 2), 0.8, 0);
    txt(P.ALL[s.t].kisa || P.ALL[s.t].ad, cx, r.y + 121, n >= 3 ? 8 : 9, '#5a3a1f', 'center', 'normal');
    c.globalAlpha = 1;
    if (s.ok) A.tik(c, cx, cy, 12);
  });
  // sabır çubuğu
  A.rr(c, r.x + 10, r.y + r.h - 22, r.w - 20, 12, 6); c.fillStyle = 'rgba(0,0,0,.18)'; c.fill();
  A.rr(c, r.x + 10, r.y + r.h - 22, Math.max(6, (r.w - 20) * ratio), 12, 6);
  c.fillStyle = ratio > 0.55 ? '#4caf50' : ratio > 0.25 ? '#ff9800' : '#e53935'; c.fill();
  // rozet
  if (m.tur !== 'normal') {
    const rz = { acele: ['ACELE', '#d83a2e', 56], gurme: ['GURME', '#7b3fb8', 56], elestirmen: ['ELEŞTİRMEN', '#b8860b', 88] }[m.tur];
    c.fillStyle = rz[1]; A.rr(c, r.x, r.y + 8, rz[2], 18, 9); c.fill();
    txt(rz[0], r.x + rz[2] / 2, r.y + 21, 11, '#fff', 'center');
  }
  c.restore();
}

// İlk iki günde bir sonraki dokunulacak yeri döndürür (yanıp sönen halka)
function rehberHedef() {
  if (g.gun > 2 || scr !== 'oyun' || g.faz !== 'oyun') return null;
  for (let i = 0; i < 3; i++) {
    const mm = g.musteri[i];
    if (mm && mm.sip.some(s => !s.ok && g.tepsi.some(x => x.t === s.t))) {
      const sc = g.seciliIndex();
      if (sc >= 0 && mm.sip.some(s => !s.ok && s.t === g.tepsi[sc].t)) return CUST(i);
      const ti = g.tepsi.findIndex(x => mm.sip.some(s => !s.ok && s.t === x.t)), n2 = g.tepsiKap(), sw2 = (450 - (n2 - 1) * 6) / n2;
      return { x: 15 + ti * (sw2 + 6), y: TRAY_Y, w: sw2, h: TRAY_H };
    }
  }
  const n = g.firin.length, sw = (450 - (n - 1) * 6) / n;
  for (let j = 0; j < n; j++) {
    const f = g.firin[j];
    if (f && f.sure >= g.piste(f.t) && f.sure < g.piste(f.t) + YANMA) return { x: 15 + j * (sw + 6), y: OVEN_Y, w: sw, h: OVEN_H };
  }
  if (g.prep && !g.prep.hazir) return { x: 15, y: ROLL_Y, w: 450, h: ROLL_H };
  if (!g.prep) {
    const arz = {}; const say = k => { arz[k] = (arz[k] || 0) + 1; };
    g.tepsi.forEach(x => say(x.t)); g.firin.forEach(f => f && say(f.t));
    const sirali = g.musteri.filter(Boolean).sort((a, b) => a.sabir - b.sabir);
    for (const mm of sirali) for (const s of mm.sip) {
      if (s.ok) continue;
      if (arz[s.t] > 0) { arz[s.t]--; continue; }
      if (FOODS[s.t]) return { x: 15 + Object.keys(FOODS).indexOf(s.t) * 76, y: FOOD_Y, w: 70, h: FOOD_H };
      if (DRINKS[s.t] && g.cd[s.t] <= 0) return { x: 15 + Object.keys(DRINKS).indexOf(s.t) * 152, y: DRINK_Y, w: 146, h: DRINK_H };
    }
  }
  return null;
}
function rehberCiz() {
  const r = rehberHedef(); if (!r) return;
  const p = 0.5 + 0.5 * Math.sin(fx.t * 6), c = ctx;
  A.rr(c, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 16); c.lineWidth = 4 + p * 3; c.strokeStyle = 'rgba(255,225,70,' + (0.55 + p * 0.45) + ')'; c.stroke();
}
function ipucu() {
  if (g.gun > 2) return;
  let t = null;
  const hazir = g.firin.some(f => f && f.sure >= g.piste(f.t) && f.sure < g.piste(f.t) + YANMA);
  const musteriVar = g.musteri.some(m => m);
  const servisEdilebilir = g.musteri.some(m => m && m.sip.some(s => !s.ok && g.tepsi.some(x => x.t === s.t)));
  const sc0 = g.seciliIndex();
  if (servisEdilebilir && sc0 < 0) t = 'Tepsideki ürüne dokun, sonra müşteriye';
  else if (sc0 >= 0) t = 'Yeşil çerçeveli müşteriye dokun: ürünü servis et';
  else if (hazir) t = 'Fırında yeşil "AL!" yazan ürüne dokun';
  else if (g.prep && !g.prep.hazir) t = 'Tezgâha dokunarak hamuru aç';
  else if (g.firin.some(f => f)) t = 'Pişiyor... çubuk dolunca al, yanmasın';
  else if (musteriVar) t = 'Müşterinin istediği ürüne dokunarak başla';
  if (!t) return;
  A.rr(ctx, 40, 266, 400, 24, 12); ctx.fillStyle = 'rgba(30,15,8,.78)'; ctx.fill();
  txt(t, W / 2, 283, 14, '#ffe9b0', 'center');
}

function firinCiz() {
  const c = ctx, n = g.firin.length, gap = 6, sw = (450 - (n - 1) * gap) / n;
  for (let j = 0; j < n; j++) {
    const x = 15 + j * (sw + gap), y = OVEN_Y, h = OVEN_H, f = g.firin[j];
    c.save();
    A.rr(c, x, y, sw, h, [Math.min(sw * 0.5, 34), Math.min(sw * 0.5, 34), 10, 10]);
    const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#1a0b07'); gr.addColorStop(1, '#4a1c0e');
    c.fillStyle = gr; c.fill(); c.clip();
    A.alev(c, x + 6, y + h - 4, sw - 12, 40, fx.t + j);
    c.restore();
    A.rr(c, x, y, sw, h, [Math.min(sw * 0.5, 34), Math.min(sw * 0.5, 34), 10, 10]);
    c.lineWidth = 5; c.strokeStyle = '#59271a'; c.stroke();
    btn(x, y, sw, h, () => g.tapOven(j));
    if (!f) continue;
    const pis = g.piste(f.t), cook = Math.min(1, f.sure / pis);
    const burn = Math.max(0, Math.min(1, (f.sure - pis - 1) / (YANMA - 1)));
    const ready = f.sure >= pis, yanik = f.sure >= pis + YANMA;
    const sz = Math.min(sw - 14, 66);
    A.yemek(c, f.t, x + sw / 2, y + h * 0.46, sz, cook, yanik ? 1 : burn);
    // ilerleme
    A.rr(c, x + 6, y + h - 18, sw - 12, 10, 5); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill();
    A.rr(c, x + 6, y + h - 18, Math.max(5, (sw - 12) * Math.min(1, f.sure / pis)), 10, 5);
    c.fillStyle = yanik ? '#444' : ready ? (burn > 0.4 ? '#e53935' : '#4cd65a') : '#ffb300'; c.fill();
    if (cook > 0.55 && !yanik) { // buhar
      for (let k = 0; k < 3; k++) { const a = (fx.t * 0.7 + k / 3 + j * 0.31) % 1; c.fillStyle = 'rgba(255,255,255,' + (0.28 * (1 - a)) + ')'; c.beginPath(); c.arc(x + sw / 2 + Math.sin(a * 5 + k * 2) * 7, y + h * 0.28 - a * 30, 4 + a * 7, 0, 7); c.fill(); }
    }
    if (ready && !yanik) {
      const pulse = 0.5 + 0.5 * Math.sin(fx.t * 9);
      A.rr(c, x + 2, y + 2, sw - 4, h - 4, [Math.min(sw * 0.5, 34), Math.min(sw * 0.5, 34), 8, 8]);
      c.lineWidth = 4; c.strokeStyle = burn > 0.4 ? 'rgba(255,70,50,' + (0.5 + pulse * 0.5) + ')' : 'rgba(110,255,120,' + (0.55 + pulse * 0.45) + ')'; c.stroke();
      txtG('AL!', x + sw / 2, y + 22, 17, burn > 0.4 ? '#ff8a7a' : '#9cff9c', 'center');
    }
    if (yanik) {
      for (let k = 0; k < 3; k++) { const a = (fx.t * 0.8 + k / 3) % 1; c.fillStyle = 'rgba(70,70,70,' + (0.5 * (1 - a)) + ')'; c.beginPath(); c.arc(x + sw / 2 + Math.sin(a * 6 + k) * 8, y + h * 0.4 - a * 40, 6 + a * 10, 0, 7); c.fill(); }
      txtG('ÇÖP', x + sw / 2, y + 22, 15, '#ff8a7a', 'center');
    }
  }
  txt('FIRIN', 20, OVEN_Y - 6, 12, 'rgba(255,230,190,.8)');
}

function yemekDugmeleri() {
  const c = ctx, keys = Object.keys(FOODS), w = 70, gap = 6;
  keys.forEach((k, i) => {
    const x = 15 + i * (w + gap), y = FOOD_Y, f = FOODS[k], acik = g.acik(k);
    const aktif = g.prep && g.prep.t === k;
    dugme(x, y, w, FOOD_H, acik ? (aktif ? '#ffcc80' : '#fff3d6') : '#b9ab92', aktif ? '#e67e22' : '#c9a066', acik ? () => { g.tapFood(k); } : () => { g.emit('msg', 'Gün ' + f.acilis + '\'de açılır'); g.emit('nofit'); });
    if (acik) {
      A.yemek(c, k, x + w / 2, y + 30, 38, 0.75, 0);
      txt(f.kisa, x + w / 2, y + 60, 11, '#5a3a1f', 'center'); txt('₺' + f.fiyat, x + w / 2, y + 73, 11, '#8a6a3f', 'center', 'normal');
    } else { kilit(x + w / 2, y + 28, 24); txt('Gün ' + f.acilis, x + w / 2, y + 66, 12, '#6a5a42', 'center'); }
  });
}

function tezgahCiz() {
  const c = ctx, y = ROLL_Y, h = ROLL_H;
  btn(15, y, 450, h, () => g.tapRoll());
  A.rr(c, 15, y, 450, h, 16); c.fillStyle = '#dcb87c'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#a8793f'; c.stroke();
  c.strokeStyle = 'rgba(120,80,30,.25)'; c.lineWidth = 1;
  for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(25, y + i * 16); c.lineTo(455, y + i * 16); c.stroke(); }
  if (!g.prep) { txt('Yukarıdan bir ürün seç', W / 2, y + h / 2 + 6, 17, 'rgba(90,60,30,.55)', 'center', 'normal'); return; }
  const p = g.prep, prog = p.hazir ? 1 : p.tik / p.need, cx = W / 2, cy = y + h / 2 + 4;
  const pide = p.t !== 'lahmacun';
  const rx = (pide ? 44 : 26) + (pide ? 84 : 36) * prog * (pide ? 1 : 0.9), ry = pide ? 16 + 10 * prog : 24 + 14 * prog;
  c.fillStyle = 'rgba(0,0,0,.15)'; A.ell(c, cx, cy + 5, rx, ry); c.fill();
  A.ell(c, cx, cy, rx, ry); c.fillStyle = '#f5e6c4'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#cdb27a'; c.stroke();
  // merdane
  const dt = fx.t - fx.pinT, off = dt < 0.4 ? Math.sin(dt * 28) * 46 * Math.exp(-dt * 5) : 0;
  if (!p.hazir) {
    const px = cx + off;
    A.rr(c, px - 46, cy - 8, 92, 16, 8); c.fillStyle = '#9a6330'; c.fill(); c.strokeStyle = '#6e4420'; c.lineWidth = 2; c.stroke();
    A.rr(c, px - 58, cy - 5, 14, 10, 5); c.fillStyle = '#7a4a22'; c.fill(); A.rr(c, px + 44, cy - 5, 14, 10, 5); c.fill();
  }
  const ad = FOODS[p.t].ad;
  txtG(p.hazir ? ad + ' hazır — fırın boşalınca girer' : ad + ': dokunarak aç  ' + p.tik + '/' + p.need, W / 2, y + 17, 14, '#fff', 'center');
}

function icecekDugmeleri() {
  const c = ctx, keys = Object.keys(DRINKS), w = 146, gap = 6;
  keys.forEach((k, i) => {
    const x = 15 + i * (w + gap), y = DRINK_Y, d = DRINKS[k], acik = g.acik(k);
    dugme(x, y, w, DRINK_H, acik ? '#fff3d6' : '#b9ab92', '#c9a066', acik ? () => g.tapDrink(k) : () => { g.emit('msg', 'Gün ' + d.acilis + '\'de açılır'); g.emit('nofit'); });
    if (acik) {
      A.icecek(c, x + 28, y + 26, 36, k);
      txt(d.ad, x + 54, y + 24, 16, '#5a3a1f'); txt('₺' + d.fiyat + (g.cd[k] > 0 ? ' ...' : ''), x + 54, y + 42, 13, '#8a6a3f', 'left', 'normal');
      if (g.cd[k] > 0) { A.rr(c, x, y, w * (g.cd[k] / d.cd), DRINK_H, 14); c.fillStyle = 'rgba(0,0,0,.22)'; c.fill(); }
    } else { kilit(x + 28, y + 22, 22); txt('Gün ' + d.acilis, x + 54, y + 31, 15, '#6a5a42'); }
  });
}

function tepsiCiz() {
  const c = ctx, n = g.tepsiKap(), gap = 6, sw = (450 - (n - 1) * gap) / n;
  txt('TEPSİ', 20, TRAY_Y - 6, 12, 'rgba(255,230,190,.8)');
  for (let i = 0; i < n; i++) {
    const x = 15 + i * (sw + gap), y = TRAY_Y;
    A.rr(c, x, y, sw, TRAY_H, 14);
    const gr = c.createLinearGradient(0, y, 0, y + TRAY_H); gr.addColorStop(0, '#e9edf0'); gr.addColorStop(1, '#aeb6bc');
    c.fillStyle = gr; c.fill(); c.lineWidth = 3; c.strokeStyle = '#7d868c'; c.stroke();
    const it = g.tepsi[i]; if (!it) continue;
    btn(x, y, sw, TRAY_H, () => g.tapTepsi(i));
    const secili = g.seciliMi(it);
    if (secili) { A.rr(c, x - 3, y - 3, sw + 6, TRAY_H + 6, 16); c.lineWidth = 5; c.strokeStyle = '#ffd54a'; c.stroke(); }
    const yemekMi = !!P.FOODS[it.t], isiOn = yemekMi && g.soguyor(), du = isiOn ? g.isiDurum(it) : 'sicak';
    A.yemek(c, it.t, x + sw / 2, y + (isiOn ? 32 : 36), Math.min(sw - 12, isiOn ? 42 : 48), 0.8, 0);
    txt(P.ALL[it.t].kisa || P.ALL[it.t].ad, x + sw / 2, isiOn ? y + 62 : y + TRAY_H - 6, 10, '#3b2a1a', 'center', 'normal');
    if (it.muk && du === 'sicak') A.yildiz(c, x + sw - 14, y + 14, 9, true);
    if (!isiOn) continue;
    const h = g.isi(it);
    if (du === 'soguk') { A.rr(c, x, y, sw, TRAY_H, 14); c.fillStyle = 'rgba(110,170,255,.32)'; c.fill(); }
    if (du === 'sicak') for (let k = 0; k < 2; k++) { const a = (fx.t * 0.8 + k * 0.5 + i * 0.27) % 1; c.fillStyle = 'rgba(255,255,255,' + (0.5 * (1 - a)) + ')'; c.beginPath(); c.arc(x + sw / 2 + (k ? 7 : -7) + Math.sin(a * 5) * 3, y + 22 - a * 14, 3 + a * 3, 0, 7); c.fill(); }
    A.rr(c, x + 8, y + TRAY_H - 16, sw - 16, 7, 3); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill();
    A.rr(c, x + 8, y + TRAY_H - 16, Math.max(3, (sw - 16) * h), 7, 3); c.fillStyle = du === 'sicak' ? '#ff7a2e' : du === 'ilik' ? '#ffcf3a' : '#6ab7ff'; c.fill();
    if (du !== 'sicak') txt(du === 'ilik' ? 'ılık' : 'SOĞUK', x + sw / 2, y + 14, 10, du === 'ilik' ? '#8a6a00' : '#1d5fa8', 'center');
    if (du === 'soguk' && !fx.sogukIpucu) { fx.sogukIpucu = true; fx.msg = 'Soğuyan ürünü seç, Çöpe at'; fx.msgT = 3; }
  }
}

// ---------- MENÜ ----------
function ciz_menu() {
  const c = ctx;
  // tabela
  A.rr(c, 40, 110, 400, 130, 22); c.fillStyle = '#5a3018'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('PİDE', W / 2, 176, 56, '#ffe9b0', 'center'); txtG('SALONU', W / 2, 226, 40, '#e6b34a', 'center');
  txtG('Lahmacun & Pide', W / 2, 284, 22, '#fff', 'center');
  // süs: ürünler
  A.lahmacun(c, 130, 380, 64, 0.8, 0); A.pide(c, 320, 384, 190, 'karisik', 0.8, 0);
  A.yemek(c, 'ayran', 425, 372, 52); A.yemek(c, 'salgam', 40, 372, 52);
  // OYNA
  const devam = save.gun > 1 || Object.keys(save.yildiz).length > 0;
  dugme(90, 450, 300, 76, '#c8392c', '#ffd54a', () => { AU.play('click'); g.gun = Math.min(g.gun, save.enGun); g.startDay(); fx.gunbasiGeri = null; scr = 'gunbasi'; }, 22);
  txtG(devam ? 'DEVAM — Gün ' + g.gun : 'OYNA', W / 2, 500, 32, '#fff', 'center');
  // yolculuk haritası
  dugme(40, 552, 400, 84, '#2e7d8a', '#fff', () => { AU.play('click'); haritaAc(false); }, 20);
  const mc = ctx; mc.save(); mc.strokeStyle = '#ffe9b0'; mc.lineWidth = 3; mc.setLineDash([6, 6]); mc.beginPath(); mc.moveTo(66, 612); mc.quadraticCurveTo(96, 568, 128, 596); mc.stroke(); mc.restore();
  for (const p of [[66, 612], [128, 596]]) { mc.fillStyle = '#ffd54a'; mc.beginPath(); mc.arc(p[0], p[1], 7, 0, 7); mc.fill(); }
  txtG('YOLCULUK HARİTASI', 300, 590, 22, '#fff', 'center');
  txt(A.TEMALAR[sehirNo(save.enGun)].sehir + ' • Gün ' + save.enGun + ' • Yıldız ' + toplamYildiz(), 300, 616, 14, 'rgba(255,255,255,.85)', 'center', 'normal');
  dugme(20, 20, 56, 56, '#8a5a2a', '#ffe9b0', () => { AU.play('click'); scr = 'basarim'; }, 28);
  kupa(48, 48, 15);
  dugme(84, 20, 56, 56, '#8a5a2a', '#ffe9b0', () => { AU.play('click'); scr = 'gorev'; }, 28);
  gorevSimge(112, 50);
  if (g.gorevBekleyen() > 0) { ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.arc(134, 28, 9, 0, 7); ctx.fill(); txt(String(g.gorevBekleyen()), 134, 33, 12, '#fff', 'center'); }
  if (storeVar() && g.reklamsizSunulur()) {
    dugme(150, 26, 190, 44, '#2e7d8a', '#fff', () => PideStore.satinAl('reklamsiz', ok => { if (ok) g.satinAlindi('reklamsiz'); }), 14);
    txt('Reklamsız  ' + PideStore.fiyat('reklamsiz'), 245, 55, 15, '#fff', 'center');
  }
  dugme(344, 24, 52, 48, '#3b6fb0', '#ffe9b0', () => { I18.degistir(); AU.play('click'); }, 14);
  txt(I18.dil().toUpperCase(), 370, 56, 20, '#fff', 'center');
  dugme(404, 20, 56, 56, '#6b5a4a', '#ffe9b0', () => { AU.play('click'); scr = 'yardim'; }, 28);
  txt('?', 432, 59, 32, '#fff', 'center');
  vitrinCiz();
  // alt satır
  const sy = 740;
  dugme(20, sy, 140, 44, save.ses ? '#3d8f4a' : '#8a5555', '#fff', () => { save.ses = !save.ses; AU.setSfx(save.ses); AU.init(); AU.play('click'); g.kaydet(); }, 12);
  txt('Ses: ' + (save.ses ? 'Açık' : 'Kapalı'), 90, sy + 28, 16, '#fff', 'center');
  dugme(170, sy, 140, 44, save.muzik ? '#3d8f4a' : '#8a5555', '#fff', () => { save.muzik = !save.muzik; AU.setMusic(save.muzik); g.kaydet(); }, 12);
  txt('Müzik: ' + (save.muzik ? 'Açık' : 'Kapalı'), 240, sy + 28, 16, '#fff', 'center');
  dugme(320, sy, 140, 44, '#6b5a4a', '#fff', () => { AU.play('click'); scr = 'ayarlar'; }, 12);
  txt('Ayarlar', 390, sy + 28, 16, '#fff', 'center');
}

// ---------- DURAKLAT ----------
function ciz_pause() {
  const c = ctx; hits.length = 0;
  c.fillStyle = 'rgba(0,0,0,.74)'; c.fillRect(0, -OFF, W, H);
  txtG('DURAKLATILDI', W / 2, 140, 34, '#ffe9b0', 'center');
  dugme(110, 168, 260, 62, '#3d8f4a', '#fff', () => { scr = 'oyun'; AU.play('click'); }, 18); txtG('Devam', W / 2, 210, 26, '#fff', 'center');
  dugme(110, 242, 260, 56, '#8a5a2a', '#fff', () => { scr = 'menu'; AU.play('click'); }, 18); txtG('Ana menü', W / 2, 279, 24, '#fff', 'center');
  txt('Menüye çıkarsan bu günün ilerlemesi kaybolur', W / 2, 324, 13, 'rgba(255,255,255,.7)', 'center', 'normal');
  const an = [['Ses', save.ses, () => { save.ses = !save.ses; AU.setSfx(save.ses); AU.init(); AU.play('click'); g.kaydet(); }],
    ['Müzik', save.muzik, () => { save.muzik = !save.muzik; AU.setMusic(save.muzik); g.kaydet(); }],
    ['Titreşim', save.titre !== false, () => { save.titre = !(save.titre !== false); g.kaydet(); if (save.titre) titre(30); }]];
  an.forEach(([ad, acik, fn], i) => { const x = 30 + i * 146; dugme(x, 346, 128, 50, acik ? '#3d8f4a' : '#8a5555', '#fff', fn, 12); txt(ad, x + 64, 367, 15, '#fff', 'center'); txt(acik ? 'Açık' : 'Kapalı', x + 64, 387, 13, 'rgba(255,255,255,.85)', 'center', 'normal'); });
  txt('Yükseltmelerin', 30, 436, 14, '#e6b34a');
  const liste = Object.keys(UPS).filter(k => k !== 'vitrin' || save.enGun >= P.SOGUMA.acilis).map(k => [UPS[k].ad, g.up[k], UPS[k].maks]).concat(Object.keys(P.GUCLER).map(k => [P.GUCLER[k].ad, g.save.guc[k], P.GUCLER[k].maks]));
  liste.forEach(([ad, lv, mk], i) => { const x = 30 + (i % 2) * 220, y = 460 + Math.floor(i / 2) * 30; A.rr(c, x, y - 17, 206, 26, 8); c.fillStyle = 'rgba(255,240,210,.09)'; c.fill(); txt(ad, x + 10, y, 13, '#fff', 'left', 'normal'); txt(lv + '/' + mk, x + 196, y, 13, lv >= mk ? '#ffd54a' : '#9cff9c', 'right'); });
}

// ---------- güç düğmeleri, kupa, bildirim ----------
function gucDugme(k, x) {
  const c = ctx, y = 754, w = 104, h = 42, st = g.save.guc[k], aktif = k === 'usta' && g.ustaKalan > 0;
  dugme(x, y, w, h, aktif ? '#bfe9b0' : st > 0 ? '#fff3d6' : '#b9ab92', aktif ? '#3d9a4a' : '#c9a066', () => g.gucKullan(k), 12);
  if (k === 'ikram') A.icecek(c, x + 20, y + 21, 26, 'cay');
  else { A.rr(c, x + 6, y + 17, 28, 8, 4); c.fillStyle = '#9a6330'; c.fill(); A.rr(c, x + 3, y + 18, 6, 6, 3); c.fillStyle = '#7a4a22'; c.fill(); A.rr(c, x + 31, y + 18, 6, 6, 3); c.fill(); }
  txt(P.GUCLER[k].ad, x + 42, y + 18, 12, '#5a3a1f');
  txt(aktif ? g.ustaKalan + ' hamur' : st + ' adet', x + 42, y + 34, 12, aktif ? '#2a7a35' : '#8a6a3f', 'left', 'normal');
}
function kupa(x, y, s) {
  const c = ctx; c.fillStyle = '#ffd54a'; c.strokeStyle = '#b8860b'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x - s * 0.7, y - s * 0.8); c.lineTo(x + s * 0.7, y - s * 0.8); c.lineTo(x + s * 0.5, y + s * 0.1); c.quadraticCurveTo(x, y + s * 0.6, x - s * 0.5, y + s * 0.1); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(x - s * 0.72, y - s * 0.4, s * 0.3, Math.PI * 0.5, Math.PI * 1.5); c.stroke(); c.beginPath(); c.arc(x + s * 0.72, y - s * 0.4, s * 0.3, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
  c.fillRect(x - s * 0.1, y + s * 0.4, s * 0.2, s * 0.3); c.fillRect(x - s * 0.45, y + s * 0.7, s * 0.9, s * 0.2);
}
function toastCiz() {
  const t = fx.toasts[0]; if (!t) return;
  const c = ctx, a = Math.min(1, t.t * 3), yy = 122 + (1 - Math.min(1, (3.4 - t.t) * 4)) * -30;
  c.save(); c.globalAlpha = a;
  A.rr(c, 50, yy, 380, 46, 14); c.fillStyle = 'rgba(30,15,8,.92)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#ffd54a'; c.stroke();
  kupa(82, yy + 22, 12);
  txt((t.baslik || 'Başarım') + ': ' + t.ad, 108, yy + 20, 14, '#ffe9b0'); txt('+₺' + t.odul + ' ödül', 108, yy + 38, 13, '#9cff9c', 'left', 'normal');
  c.restore();
}

// ---------- BAŞARIMLAR ----------
function ciz_basarim() {
  const c = ctx; hits.length = 0;
  c.fillStyle = 'rgba(25,12,6,.92)'; c.fillRect(0, -OFF, W, H);
  A.rr(c, 14, 30, 452, 750, 22); c.fillStyle = '#3b2314'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('BAŞARIMLAR', W / 2, 82, 32, '#ffe9b0', 'center');
  const sayi = P.BASARIMLAR.filter(b => g.save.basarim[b.id]).length;
  txt(sayi + ' / ' + P.BASARIMLAR.length + ' kazanıldı', W / 2, 106, 14, 'rgba(255,255,255,.7)', 'center', 'normal');
  const PT = Math.min(52, 650 / P.BASARIMLAR.length), RH = PT - 5;
  P.BASARIMLAR.forEach((b, i) => {
    const y = 120 + i * PT, bitti = !!g.save.basarim[b.id], [n, h] = g.basarimIlerleme(b);
    A.rr(c, 24, y, 432, RH, 12); c.fillStyle = bitti ? 'rgba(80,170,80,.25)' : 'rgba(255,240,210,.08)'; c.fill();
    if (bitti) A.tik(c, 50, y + RH / 2, 12); else kupa(50, y + RH / 2, 11);
    txt(b.ad, 76, y + RH * 0.42, 15, bitti ? '#9cff9c' : '#fff'); txt(b.acik, 76, y + RH * 0.82, 11, 'rgba(255,255,255,.65)', 'left', 'normal');
    if (!bitti) { A.rr(c, 300, y + RH * 0.3, 84, 8, 4); c.fillStyle = 'rgba(255,255,255,.15)'; c.fill(); A.rr(c, 300, y + RH * 0.3, Math.max(4, 84 * n / h), 8, 4); c.fillStyle = '#ffcf3a'; c.fill(); txt(Math.floor(n) + '/' + h, 342, y + RH * 0.84, 11, 'rgba(255,255,255,.75)', 'center', 'normal'); }
    txt('₺' + b.odul, 446, y + RH * 0.45, 14, bitti ? 'rgba(255,255,255,.4)' : '#ffe27a', 'right');
  });
  dugme(380, 40, 76, 30, 'rgba(0,0,0,.35)', 'rgba(255,255,255,.4)', () => { scr = 'menu'; AU.play('click'); }, 10);
  txt('Kapat', 418, 61, 14, '#fff', 'center');
}

// ---------- GÜNLÜK ÖDÜL ----------
function ciz_gunluk() {
  const c = ctx; hits.length = 0;
  const o = g.gunlukOdul(bugunFn());
  c.fillStyle = 'rgba(25,12,6,.9)'; c.fillRect(0, -OFF, W, H);
  const rv2 = reklamVar() && g.reklamSerbest();
  A.rr(c, 30, 170, 420, rv2 ? 510 : 440, 22); c.fillStyle = '#3b2314'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('GÜNLÜK ÖDÜL', W / 2, 226, 34, '#ffe9b0', 'center');
  txt(o.seri > 1 ? o.seri + '. gün üst üste! Seriyi bozma.' : 'Her gün gel, ödül büyüsün.', W / 2, 256, 15, 'rgba(255,255,255,.8)', 'center', 'normal');
  for (let d = 1; d <= 7; d++) {
    const x = 62 + (d - 1) * 59, gecmis = d < Math.min(o.seri, 7), bugunMu = d === Math.min(o.seri, 7);
    A.rr(c, x - 24, 284, 52, 66, 12); c.fillStyle = bugunMu ? '#ffcc80' : gecmis ? 'rgba(80,170,80,.45)' : 'rgba(255,240,210,.1)'; c.fill();
    if (bugunMu) { c.lineWidth = 3; c.strokeStyle = '#ffd54a'; c.stroke(); }
    txt(String(d), x + 2, 306, 14, bugunMu ? '#5a3a1f' : '#fff', 'center');
    if (gecmis) A.tik(c, x + 2, 330, 10); else A.altin(c, x + 2, 332, 9);
  }
  A.altin(c, W / 2 - 70, 406, 22); txtG('+₺' + o.miktar, W / 2 - 40, 418, 44, '#ffe27a');
  txt('Kasana eklenir', W / 2, 452, 14, 'rgba(255,255,255,.65)', 'center', 'normal');
  dugme(110, 484, 260, 70, '#c8392c', '#ffd54a', () => { g.gunlukOdulAl(bugunFn()); scr = 'menu'; }, 18);
  txtG('Ödülü al', W / 2, 530, 28, '#fff', 'center');
  if (rv2) {
    dugme(60, 570, 360, 62, '#6a3fa8', '#fff', () => PideAds.odullu('gunluk_2x', ok => { if (ok) { g.gunlukOdulAl(bugunFn(), true); scr = 'menu'; } }), 14);
    txt('Reklam izle: ödül 2 katı', W / 2, 597, 17, '#fff', 'center'); txt('+₺' + o.miktar * 2 + ' kasana eklenir', W / 2, 618, 13, '#ffe27a', 'center', 'normal');
  }
}

function dukkanSatirlari(y0) {
  const c = ctx;
  const satirlar = Object.keys(UPS).filter(k => k !== 'vitrin' || g.save.enGun >= P.SOGUMA.acilis).map(k => ({ tur: 'up', k })).concat(Object.keys(P.GUCLER).map(k => ({ tur: 'guc', k })));
  satirlar.forEach((r, i) => {
    const y = y0 + i * 40, k = r.k, up = r.tur === 'up', u = up ? UPS[k] : P.GUCLER[k];
    const f = up ? g.upFiyat(k) : g.gucFiyat(k), maks = f === null, ok = !maks && g.para >= f;
    A.rr(c, 24, y, 432, 37, 11); c.fillStyle = up ? 'rgba(255,240,210,.1)' : 'rgba(120,200,120,.12)'; c.fill();
    txt(u.ad, 36, y + 16, 14, '#fff'); txt(up && u.ack ? u.ack(g.up[k]) : u.aciklama, 36, y + 30, 10, 'rgba(255,255,255,.65)', 'left', 'normal');
    if (up) for (let p = 0; p < u.maks; p++) { c.fillStyle = p < g.up[k] ? '#ffcf3a' : 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(270 + p * 12, y + 13, 3.6, 0, 7); c.fill(); }
    else txt('Elde: ' + g.save.guc[k] + '/' + u.maks, 270, y + 17, 12, '#9cff9c', 'left', 'normal');
    dugme(344, y + 2, 102, 33, maks ? '#555' : ok ? '#2e9d44' : '#7a4a4a', '#fff', maks ? null : () => { up ? g.upAl(k) : g.gucAl(k); }, 9);
    txt(maks ? 'MAKS' : '₺' + f, 395, y + 24, 15, '#fff', 'center');
  });
}
function dukkanAlinabilir() {
  for (const k of Object.keys(UPS)) { if (k === 'vitrin' && g.save.enGun < P.SOGUMA.acilis) continue; const f = g.upFiyat(k); if (f !== null && g.para >= f) return true; }
  return P.DEKORLAR.some(d => !g.save.dekorlar[d.id] && g.para >= d.fiyat);
}
function ciz_dukkan() {
  const c = ctx; hits.length = 0;
  c.fillStyle = 'rgba(25,12,6,.93)'; c.fillRect(0, -OFF, W, H);
  A.rr(c, 24, 50, 432, 730, 22); c.fillStyle = '#3b2314'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('DÜKKÂNIM', W / 2, 108, 28, '#ffe9b0', 'center');
  dugme(40, 124, 190, 40, '#c8392c', '#ffd54a', null, 12); txt('Yükseltmeler', 135, 150, 16, '#fff', 'center');
  dugme(250, 124, 190, 40, '#6b5a4a', '#fff', () => { AU.play('click'); scr = 'dekor'; }, 12); txt('Dekor', 345, 150, 16, '#fff', 'center');
  A.altin(c, W / 2 - 60, 196, 12); txtG('Kasa  ₺' + Math.round(g.para), W / 2 - 40, 205, 22, '#ffe27a');
  dukkanSatirlari(228);
  dugme(150, 700, 180, 52, 'rgba(255,255,255,.14)', 'rgba(255,255,255,.45)', () => { scr = 'menu'; AU.play('click'); }, 14); txt('Kapat', W / 2, 733, 19, '#fff', 'center');
}

// ---------- GÜN SONU + DÜKKÂN ----------
// Sonraki güne geçiş: doğal mola. Geçiş reklamı (varsa ve kurallara uyuyorsa) burada gösterilir; başka hiçbir yerde değil.
function paketUygun() { return storeVar() && g.baslangicSunulur() && [3, 5, 8, 11].includes(g.gun) && fx.paketGun !== g.gun; }
function ileriGit() {
  AU.play('click');
  PideAds.gecis(g.gun, g.save.reklamsiz, () => {
    const once = g.gun; g.sonrakiGun();
    if (g.gun > once && (g.gun - 1) % GUN_SEHIR === 0 && g.gun === g.save.enGun) haritaAc(true);   // yeni şehre ilk varış: rota animasyonu
    else gunbasiyaGit();
  });
}
function ciz_gunsonu() {
  const c = ctx, s = g.sonuc; hits.length = 0;
  c.fillStyle = 'rgba(25,12,6,.88)'; c.fillRect(0, -OFF, W, H);
  A.rr(c, 14, 20, 452, 764, 22); c.fillStyle = '#3b2314'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG(s.gecti ? 'Gün ' + g.gun + ' tamam!' : 'Hedef tutmadı', W / 2, 70, 32, s.gecti ? '#ffe9b0' : '#ff9a8a', 'center');
  for (let i = 0; i < 3; i++) {
    const k = Math.max(0, Math.min(1, (fx.sonT - i * 0.28) / 0.35)), sc = k < 1 ? 1 + 1.6 * Math.sin(k * Math.PI) * (1 - k) : 1;
    c.save(); c.translate(W / 2 - 58 + i * 58, 112); const z = k > 0 ? sc * (0.4 + 0.6 * k) : 0.0001; c.scale(z, z);
    A.yildiz(c, 0, 0, 24, s.yildiz > i); c.restore();
  }
  txt('Kazanç ₺' + s.kazanc + '   Hedef ₺' + s.hedef, W / 2, 158, 19, '#fff', 'center');
  txt('Servis ' + s.servis + '  •  Giden ' + s.kacan + '  •  Mükemmel ' + s.mukemmel, W / 2, 180, 13, 'rgba(255,255,255,.75)', 'center', 'normal');
  if (!s.gecti) txt('Kazandığın para kasada. Yükseltme al, tekrar dene.', W / 2, 200, 12, '#ffb8a8', 'center', 'normal');
  A.altin(c, W / 2 - 66, 232, 13); txtG('Kasa  ₺' + Math.round(g.para), W / 2 - 46, 241, 24, '#ffe27a');
  txt('DÜKKÂN', 28, 272, 14, '#e6b34a');
  dukkanSatirlari(280);
  const ry = 704, rk = s.reklamAlindi, rv = reklamVar() && g.reklamSerbest();
  if (rv) {
    dugme(24, ry, 210, 66, rk ? '#555' : '#6a3fa8', '#fff', rk ? null : () => PideAds.odullu('gunsonu_2x', ok => { if (ok) g.reklamOdulu(); }), 16);
    txt(rk ? 'Reklam ödülü alındı' : (PideAds.demo ? 'Reklam izle (demo)' : 'Reklam izle'), 129, ry + 28, 15, '#fff', 'center');
    txt(rk ? '' : 'Kazancın 2 katı: +₺' + g.kazanc, 129, ry + 50, 13, '#ffe27a', 'center');
  }
  const sx = rv ? 246 : 24, sw = rv ? 210 : 432;
  dugme(sx, ry, sw, 66, '#c8392c', '#ffd54a', ileriGit, 16);
  txtG(s.gecti ? 'Sonraki gün ▶' : 'Tekrar dene', sx + sw / 2, ry + 41, 22, '#fff', 'center');
  dugme(380, 28, 76, 28, 'rgba(0,0,0,.35)', 'rgba(255,255,255,.4)', () => { scr = 'menu'; AU.play('click'); }, 10);
  txt('Menü', 418, 47, 14, '#fff', 'center');
  dugme(290, 28, 82, 28, 'rgba(230,179,74,.25)', 'rgba(255,213,74,.7)', () => { scr = 'dekor'; AU.play('click'); }, 10);
  txt('Dekor', 331, 47, 14, '#ffd54a', 'center');
}

// ---------- GÜN BAŞI KARTI ----------
const YENI_MEKANIK = {
  8: { baslik: 'YENİ: ÜRÜNLER SOĞUYOR!', renk: '#8cc4ff', zemin: 'rgba(90,160,255,.16)', cizgi: 'rgba(120,180,255,.6)', metin: 'Tepsideki yemek zamanla ılır, sonra soğur. Soğuk ürün bahşiş vermez ve müşteriyi kızdırır. Soğuk ürünü seçip çöpe atabilirsin. "Sıcak tutucu" soğumayı geciktirir.' },
  21: { baslik: 'YENİ: YEMEK ELEŞTİRMENİ!', renk: '#ffd54a', zemin: 'rgba(200,160,40,.16)', cizgi: 'rgba(230,190,70,.6)', metin: 'Altın rozetli eleştirmen iki yemek ister. Hepsini sıcak servis edersen +₺' + P.ELESTIRMEN.bonus + ' kazanırsın. Ilık ya da soğuk servis edersen bahşiş vermez.' }
};
const OLAY_RENK = { normal: '#6b5a4a', kalabalik: '#c8392c', yagmur: '#3f7fd0', mac: '#2e9d44' };
function ciz_gunbasi() {
  const c = ctx; hits.length = 0;
  c.fillStyle = 'rgba(25,12,6,.82)'; c.fillRect(0, -OFF, W, H);
  const px = 30, py = 100, pw = 420, ph = 640;
  A.rr(c, px, py, pw, ph, 22); c.fillStyle = '#3b2314'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('GÜN ' + g.gun, W / 2, py + 62, 44, '#ffe9b0', 'center');
  let y = py + 90;
  const ol = P.OLAYLAR[g.olay];
  if (g.olay !== 'normal') {
    A.rr(c, px + 30, y, pw - 60, 54, 14); c.fillStyle = OLAY_RENK[g.olay]; c.fill();
    txt(ol.ad, W / 2, y + 24, 20, '#fff', 'center'); txt(ol.acik, W / 2, y + 44, 13, 'rgba(255,255,255,.85)', 'center', 'normal'); y += 66;
  }
  if (g.gun > 1 && (g.gun - 1) % 6 === 0) {
    A.rr(c, px + 30, y, pw - 60, 40, 12); c.fillStyle = '#2e7d8a'; c.fill();
    txt('Yeni şehir: ' + A.TEMALAR[sehirNo(g.gun)].sehir + '!', W / 2, y + 27, 20, '#fff', 'center'); y += 52;
  }
  const hd = g.hedef();
  txt('Hedef kazanç', W / 2, y + 22, 16, '#e6b34a', 'center');
  [1, 1.4, 1.9].forEach((m, i) => {
    const cx = px + 78 + i * 132;
    for (let k = 0; k <= i; k++) A.yildiz(c, cx - i * 8 + k * 16, y + 54, 8, true);
    txt('₺' + Math.round(hd * m / 5) * 5, cx, y + 86, 20, '#fff', 'center');
  });
  y += 112;
  // yeni açılanlar
  const yeni = Object.keys(P.ALL).filter(k => P.ALL[k].acilis === g.gun && g.gun > 1);
  if (yeni.length) {
    A.rr(c, px + 30, y, pw - 60, 84, 14); c.fillStyle = 'rgba(255,240,210,.12)'; c.fill();
    txt('YENİ AÇILDI!', W / 2, y + 22, 15, '#7ed957', 'center');
    yeni.forEach((k, i) => {
      const cx = W / 2 + (i - (yeni.length - 1) / 2) * 150;
      A.yemek(c, k, cx - 40, y + 54, 44, 0.8, 0); txt(P.ALL[k].ad, cx - 12, y + 52, 15, '#fff'); txt('₺' + P.ALL[k].fiyat, cx - 12, y + 70, 13, '#ffe27a', 'left', 'normal');
    });
    y += 98;
  }
  const ym = YENI_MEKANIK[g.gun];
  if (ym) {
    A.rr(c, px + 24, y, pw - 48, 118, 14); c.fillStyle = ym.zemin; c.fill(); c.lineWidth = 2; c.strokeStyle = ym.cizgi; c.stroke();
    txt(ym.baslik, W / 2, y + 24, 16, ym.renk, 'center');
    wrap(ym.metin, px + 40, y + 34, pw - 80, 13, 17, 'rgba(255,255,255,.9)');
    y += 132;
  }
  if (g.yardim() > 0) {
    txt('Yardım: müşteriler %' + g.yardim() * 15 + ' daha sabırlı', W / 2, y + 14, 15, '#7ed957', 'center'); y += 30;
  }
  if (g.gun === 1) {
    const adim = ['Müşterinin istediği ürüne dokun', 'Tezgâha dokunarak hamuru aç', 'Fırında pişince "AL!" yazan ürüne dokun', 'Tepsiden ürünü seç, müşteriye dokun'];
    adim.forEach((t, i) => {
      c.fillStyle = '#c8392c'; c.beginPath(); c.arc(px + 44, y + 16 + i * 38, 14, 0, 7); c.fill();
      txt(String(i + 1), px + 44, y + 22 + i * 38, 16, '#fff', 'center'); txt(t, px + 70, y + 22 + i * 38, 16, '#fff', 'left', 'normal');
    });
    txt('Yakma, bekletme, bahşişi kap!', W / 2, y + 176, 15, '#ffe27a', 'center');
  }
  const gt = g.gunBasiGucTuru();
  if (reklamVar() && gt) {
    dugme(px + 40, py + ph - 176, pw - 80, 60, '#2e7d4a', '#9cff9c', () => PideAds.odullu('bedava_guc', ok => { if (ok) g.gunBasiGuc(); }), 14);
    txt('Reklam izle: +1 ' + P.GUCLER[gt].ad, W / 2, py + ph - 148, 17, '#fff', 'center'); txt('bedava güçlendirici', W / 2, py + ph - 128, 12, 'rgba(255,255,255,.8)', 'center', 'normal');
  } else if (g.gunBasiBedava) { A.tik(c, W / 2 - 80, py + ph - 146, 10); txt('Bedava güç eklendi', W / 2 - 60, py + ph - 140, 16, '#9cff9c'); }
  dugme(px + 14, py + 14, 92, 34, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.4)', () => { AU.play('click'); if (fx.gunbasiGeri === 'harita') { fx.gunbasiGeri = null; haritaAc(false); } else scr = 'menu'; }, 10); txt('Geri', px + 60, py + 37, 15, '#fff', 'center');
  dugme(px + 70, py + ph - 100, pw - 140, 72, '#c8392c', '#ffd54a', () => { AU.play('click'); scr = 'oyun'; }, 18);
  txtG('BAŞLA', W / 2, py + ph - 53, 32, '#fff', 'center');
}

// ---------- NASIL OYNANIR ----------
function ciz_yardim() {
  const c = ctx; hits.length = 0;
  c.fillStyle = 'rgba(25,12,6,.9)'; c.fillRect(0, -OFF, W, H);
  A.rr(c, 24, 70, 432, 650, 22); c.fillStyle = '#3b2314'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('NASIL OYNANIR', W / 2, 124, 34, '#ffe9b0', 'center');
  const satir = [
    ['1', 'Müşteri siparişini kafasının altında gösterir. İstediği ürüne dokun.'],
    ['2', 'Hamuru açmak için tezgâha dokun. Açılınca ürün fırına girer.'],
    ['3', 'Çubuk dolunca "AL!" yazar. Hemen al: ilk saniyeler mükemmel, bonus verir. Bekletirsen yanar.'],
    ['4', 'Ürün tepsiye gelir. Tepsideki ürünlere dokunarak seç (birden fazlasını seçebilirsin), sonra onları isteyen müşteriye dokun. Yanlış ürün verirsen müşteri kızıp gider.'],
    ['5', 'İçecekleri doğrudan içecek düğmesinden al.']
  ];
  if (save.enGun >= P.SOGUMA.acilis) satir.push(['6', 'Tepsideki yemek zamanla ılır ve soğur. Soğuk ürün bahşiş vermez, müşteriyi kızdırır. Soğuk ürünü seçip "Çöpe at"a bas.']);
  let y = 160;
  satir.forEach(([n, t]) => {
    c.fillStyle = '#c8392c'; c.beginPath(); c.arc(56, y + 6, 16, 0, 7); c.fill(); txt(n, 56, y + 12, 18, '#fff', 'center');
    const nl = wrap(t, 84, y - 5, 350, 14, 18, '#fff'); y += Math.max(44, nl * 18 + 16);
  });
  txt('Seri servis yaparsan bahşiş artar.', W / 2, y + 6, 16, '#ffe27a', 'center');
  txt('Hedefi geçince yıldız ve para kazanır, dükkânı yükseltirsin.', W / 2, y + 30, 14, 'rgba(255,255,255,.75)', 'center', 'normal');
  dugme(110, 648, 260, 58, '#c8392c', '#ffd54a', () => { AU.play('click'); scr = 'menu'; }, 16); txtG('Tamam', W / 2, 686, 26, '#fff', 'center');
}
function wrap(t, x, y, maxW, size, lh, col) {
  t = T(t);
  ctx.font = 'normal ' + size + 'px ' + FONT; ctx.fillStyle = col;
  const rtl = RTLRE.test(t); ctx.direction = rtl ? 'rtl' : 'ltr'; ctx.textAlign = rtl ? 'right' : 'left'; const xx = rtl ? x + maxW : x;
  let satir = '', yy = y;
  for (const w of t.split(' ')) {
    const dene = satir ? satir + ' ' + w : w;
    if (ctx.measureText(dene).width > maxW && satir) { ctx.fillText(satir, xx, yy + size); satir = w; yy += lh; } else satir = dene;
  }
  if (satir) ctx.fillText(satir, xx, yy + size);
  return Math.round((yy - y) / lh) + 1;
}

// ---------- DEKOR (raf, vitrin, koleksiyon ekranı) ----------
function rafCiz() {   // fırının üstündeki raf: alınan dekorlar görünür
  if (!g.dekorSayisi()) return; const c = ctx;
  c.fillStyle = 'rgba(60,32,14,.85)'; c.fillRect(120, 292, 350, 4);
  P.DEKORLAR.forEach((d, i) => { if (g.save.dekorlar[d.id]) A.dekor(c, d.id, 138 + i * 42, 281, 24); });
}
function vitrinCiz() {   // menüdeki "Dükkânım": yükseltme + dekor girişi
  const c = ctx, n = P.DEKORLAR.length, w = 42, gap = 6, x0 = (W - (n * w + (n - 1) * gap)) / 2;   // 8 kutu panelin içine sığar (8*42+7*6 = 378 < 432)
  const al = dukkanAlinabilir(), p = 0.5 + 0.5 * Math.sin(fx.t * 4);
  A.rr(c, 24, 648, 432, 88, 16); c.fillStyle = 'rgba(90,48,24,.94)'; c.fill(); c.lineWidth = al ? 3 + p * 2 : 3; c.strokeStyle = al ? 'rgba(255,213,74,' + (0.6 + 0.4 * p) + ')' : '#e6b34a'; c.stroke();
  btn(24, 648, 432, 88, () => { AU.play('click'); scr = 'dukkan'; });
  txtG('DÜKKÂNIM', 40, 675, 19, '#ffe9b0'); txt('Yükseltme ve dekor al  ▸', 440, 674, 13, '#ffd54a', 'right', 'normal');
  if (al) { c.fillStyle = '#e53935'; c.beginPath(); c.arc(436, 654, 11, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); txt('!', 436, 660, 15, '#fff', 'center'); }
  P.DEKORLAR.forEach((d, i) => {
    const x = x0 + i * (w + gap), y = 688, var2 = !!g.save.dekorlar[d.id];
    A.rr(c, x, y, w, 42, 10); c.fillStyle = var2 ? 'rgba(255,240,200,.25)' : 'rgba(0,0,0,.22)'; c.fill(); c.lineWidth = 2; c.strokeStyle = var2 ? '#e6b34a' : 'rgba(0,0,0,.25)'; c.stroke();
    if (var2) A.dekor(c, d.id, x + w / 2, y + 21, 30); else { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(x + w / 2, y + 21, 5, 0, 7); c.fill(); }
  });
}
function ciz_dekor() {
  const c = ctx; hits.length = 0;
  c.fillStyle = 'rgba(25,12,6,.93)'; c.fillRect(0, -OFF, W, H);
  A.rr(c, 24, 50, 432, 730, 22); c.fillStyle = '#3b2314'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('DEKOR KOLEKSİYONU', W / 2, 112, 25, '#ffe9b0', 'center');
  txt('Güç vermez; dükkânını güzelleştirir. ' + g.dekorSayisi() + '/' + P.DEKORLAR.length, W / 2, 134, 13, 'rgba(255,255,255,.7)', 'center', 'normal');
  A.altin(c, W / 2 - 56, 156, 11); txtG('Kasa  ₺' + Math.round(g.para), W / 2 - 38, 164, 20, '#ffe27a');
  P.DEKORLAR.forEach((d, i) => {
    const y = 176 + i * 74, var2 = !!g.save.dekorlar[d.id], ok = !var2 && g.para >= d.fiyat;
    A.rr(c, 36, y, 408, 66, 14); c.fillStyle = var2 ? 'rgba(80,170,80,.18)' : 'rgba(255,240,210,.08)'; c.fill();
    A.rr(c, 46, y + 8, 64, 50, 10); c.fillStyle = 'rgba(0,0,0,.25)'; c.fill();
    A.dekor(c, d.id, 78, y + 33, 40);
    txt(d.ad, 124, y + 30, 17, '#fff'); txt(var2 ? 'Rafında' : 'Yalnızca görünüm', 124, y + 50, 12, var2 ? '#9cff9c' : 'rgba(255,255,255,.55)', 'left', 'normal');
    if (var2) { A.tik(c, 398, y + 33, 12); }
    else { dugme(330, y + 12, 104, 42, ok ? '#2e9d44' : '#7a4a4a', '#fff', () => { g.dekorAl(d.id); }, 10); txt('₺' + d.fiyat, 382, y + 40, 16, '#fff', 'center'); }
  });
  dugme(370, 58, 78, 28, 'rgba(0,0,0,.35)', 'rgba(255,255,255,.4)', () => { scr = 'menu'; AU.play('click'); }, 10);
  txt('Kapat', 409, 77, 13, '#fff', 'center');
  dugme(36, 58, 150, 28, '#c8392c', '#ffd54a', () => { AU.play('click'); scr = 'dukkan'; }, 10); txt('Yükseltmeler', 111, 77, 13, '#fff', 'center');
}

// ---------- AYARLAR + YEDEK ----------
function ayarMesaj(t) { fx.ayarMsg = t; fx.ayarMsgT = 3; }
function kodKopyala() {
  const kod = kayitKodu(); if (!kod) { ayarMesaj('Kod üretilemedi'); return; }
  const yedek = () => { try { window.prompt(T('Kodu kopyala:'), kod); } catch (e) {} };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(kod).then(() => ayarMesaj('Kod panoya kopyalandı'), yedek); else yedek();
}
function kodYapistir() {
  let k = null; try { k = window.prompt(T('Kayıt kodunu yapıştır:')); } catch (e) {}
  if (k === null) return; ayarMesaj(kodYukle(k) ? 'Kayıt yüklendi' : 'Geçersiz kod');
}
function ciz_ayarlar() {
  const c = ctx; hits.length = 0;
  c.fillStyle = 'rgba(25,12,6,.93)'; c.fillRect(0, -OFF, W, H);
  A.rr(c, 30, 90, 420, 690, 22); c.fillStyle = '#3b2314'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('AYARLAR', W / 2, 146, 32, '#ffe9b0', 'center');
  const anahtarlar = [['Ses', 'ses', () => { save.ses = !save.ses; AU.setSfx(save.ses); AU.init(); AU.play('click'); g.kaydet(); }],
    ['Müzik', 'muzik', () => { save.muzik = !save.muzik; AU.setMusic(save.muzik); g.kaydet(); }],
    ['Titreşim', 'titre', () => { save.titre = !(save.titre !== false); g.kaydet(); if (save.titre) titre(30); }]];
  anahtarlar.forEach(([ad, k, fn], i) => {
    const acik = k === 'titre' ? save.titre !== false : !!save[k], y = 170 + i * 58;
    dugme(50, y, 380, 50, acik ? '#3d8f4a' : '#8a5555', '#fff', fn, 12);
    txt(ad + ': ' + (acik ? 'Açık' : 'Kapalı'), W / 2, y + 32, 19, '#fff', 'center');
  });
  DILLER.forEach(([kod, ad], i) => {
    const x = 50 + i * 97.3;
    dugme(x, 344, 89, 52, I18.dil() === kod ? '#3d8f4a' : '#3b6fb0', '#fff', () => { I18.ayarla(kod); AU.play('click'); }, 12);
    bayrak(c, kod, x + 27, 349, 35, 23); txt(ad, x + 44.5, 389, 14, '#fff', 'center');
  });
  txt('KAYIT YEDEĞİ', 52, 436, 14, '#e6b34a');
  dugme(50, 448, 184, 52, '#2e7d8a', '#fff', kodKopyala, 12); txt('Kodu kopyala', 142, 481, 16, '#fff', 'center');
  dugme(246, 448, 184, 52, '#2e7d8a', '#fff', kodYapistir, 12); txt('Kodu yükle', 338, 481, 16, '#fff', 'center');
  wrap('Telefon değiştirirsen ya da uygulamayı silmeden önce kodu kopyalayıp bir yere kaydet; yeni cihazda "Kodu yükle" ile ilerlemeni geri al.', 52, 510, 376, 12, 16, 'rgba(255,255,255,.65)');
  if (fx.ayarMsgT > 0) txt(fx.ayarMsg, W / 2, 586, 16, '#9cff9c', 'center');
  const onay = fx.resetOnay > 0;
  dugme(50, 604, 380, 52, onay ? '#c0392b' : '#6b5a4a', '#fff', () => {
    if (fx.resetOnay > 0) { try { localStorage.removeItem(KEY); } catch (e) {} save = P.yeniKayit(); yeniOyun(save); fx.resetOnay = 0; ayarMesaj('Sıfırlandı'); }
    else fx.resetOnay = 3;
  }, 12);
  txt(onay ? 'Emin misin? Tekrar dokun' : 'Tüm ilerlemeyi sıfırla', W / 2, 637, 17, '#fff', 'center');
  dugme(150, 688, 180, 52, 'rgba(255,255,255,.14)', 'rgba(255,255,255,.45)', () => { scr = 'menu'; AU.play('click'); }, 14);
  txt('Kapat', W / 2, 721, 19, '#fff', 'center');
}

// ---------- YOLCULUK HARİTASI ----------
// Tamamen şematik: gerçek ölçek değil. Her şehir 6 gün; 5 şehir = 1 tur (30 gün); sonra tur yeniden başlar.
const SEHIRLER = [
  { ad: 'Bursa', lon: 29.06, lat: 40.18, etiket: 'alt' }, { ad: 'Konya', lon: 32.49, lat: 37.87, etiket: 'alt' },
  { ad: 'Samsun', lon: 36.33, lat: 41.29, etiket: 'ust' }, { ad: 'Gaziantep', lon: 37.38, lat: 37.07, etiket: 'sag' },
  { ad: 'Trabzon', lon: 39.72, lat: 41.0, etiket: 'ust' }
];
const GUN_SEHIR = 6, TUR_GUN = 30;
const OZEL_ACILIS = [{ gun: 3, ad: 'Güçlendiriciler', renk: '#2e9d44' }, { gun: 5, ad: 'Acele müşteriler', renk: '#d83a2e' }, { gun: 8, ad: 'Gurme müşteriler', renk: '#7b3fb8' }, { gun: 8, ad: 'Ürünler soğuyor', renk: '#4a8fe0' }, { gun: 21, ad: 'Yemek eleştirmeni', renk: '#c9a227' }];
function toplamYildiz() { let n = 0; for (const k in save.yildiz) n += save.yildiz[k] | 0; return n; }
function sehirBilgi(tur, i) {
  const d0 = tur * TUR_GUN + i * GUN_SEHIR + 1, d1 = d0 + GUN_SEHIR - 1; let gecilen = 0, yildiz = 0;
  for (let d = d0; d <= d1; d++) { const y = save.yildiz[d] | 0; if (y > 0) { gecilen++; yildiz += y; } }
  return { d0, d1, gecilen, yildiz, acik: d0 <= save.enGun, simdi: save.enGun >= d0 && save.enGun <= d1 };
}
function haritaAc(varis) {
  const tur = Math.floor((save.enGun - 1) / TUR_GUN), sehir = Math.floor(((save.enGun - 1) % TUR_GUN) / GUN_SEHIR);
  fx.harita = { tur, secili: sehir, varis: !!varis, t: 0 }; scr = 'harita';
}
function gunbasiyaGit() { fx.gunbasiGeri = null; if (paketUygun()) { fx.paketGun = g.gun; scr = 'paket'; } else scr = 'gunbasi'; }
function rotaNoktalari(p0, p1, yon, n) {
  const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy) || 1;
  const cx = mx - dy / len * 22 * yon, cy = my + dx / len * 22 * yon, out = [];
  for (let k = 0; k <= n; k++) { const t = k / n; out.push([(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * cx + t * t * p1[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * cy + t * t * p1[1]]); }
  return out;
}
function cizCizgi(pts, bitis, renk, kalin) {
  const c = ctx; c.save(); c.strokeStyle = renk; c.lineWidth = kalin; c.lineCap = 'round'; c.setLineDash([7, 8]);
  c.beginPath(); const son = Math.max(1, Math.round((pts.length - 1) * bitis)); c.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k <= son; k++) c.lineTo(pts[k][0], pts[k][1]); c.stroke(); c.restore();
}
function ciz_harita() {
  const c = ctx; hits.length = 0; const h = fx.harita, turMax = Math.floor((save.enGun - 1) / TUR_GUN);
  c.fillStyle = 'rgba(25,12,6,.93)'; c.fillRect(0, -OFF, W, H);
  A.rr(c, 14, 30, 452, 740, 22); c.fillStyle = '#3b2314'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('YOLCULUK', W / 2, 80, 30, '#ffe9b0', 'center');
  if (h.varis) txt(h.tur > 0 ? 'Yeni tur: ' + (h.tur + 1) : 'Yeni şehre vardın!', W / 2, 104, 15, '#9cff9c', 'center'); else txt('Tur ' + (h.tur + 1) + '  •  Toplam yıldız ' + toplamYildiz(), W / 2, 104, 14, 'rgba(255,255,255,.75)', 'center', 'normal');
  if (h.tur > 0) { dugme(30, 56, 46, 46, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.4)', () => { h.tur--; h.secili = 0; }, 12); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(60, 68); c.lineTo(46, 79); c.lineTo(60, 90); c.fill(); }
  if (h.tur < turMax) { dugme(404, 56, 46, 46, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.4)', () => { h.tur++; h.secili = 0; }, 12); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(420, 68); c.lineTo(434, 79); c.lineTo(420, 90); c.fill(); }
  // harita
  const mx = 30, my = 118, mw = 420, mh = 210, P2 = (lon, lat) => [mx + (lon - 25.4) / 19.8 * mw, my + (43.4 - lat) / 7.7 * mh];
  c.save(); A.rr(c, mx, my, mw, mh, 16); c.clip();
  c.fillStyle = '#7db6d6'; c.fillRect(mx, my, mw, mh);
  if (!fx.hYol) {   // gerçek coğrafi veri (Natural Earth): komşular + Türkiye kıyısı + 81 il sınırı, bir kez Path2D'ye çevrilir
    const yol = hl => { const p = new Path2D(); hl.forEach(h => { for (let i = 0; i < h.length; i += 2) { const q = P2(h[i] / 100, h[i + 1] / 100); if (i) p.lineTo(q[0], q[1]); else p.moveTo(q[0], q[1]); } p.closePath(); }); return p; };
    const V = window.TR_HARITA, komsu = new Path2D(), il = new Path2D();
    V.komsu.forEach(k => komsu.addPath(yol(k))); V.il.forEach(k => il.addPath(yol(k)));
    fx.hYol = { komsu, il, tr: yol(V.tr) };
  }
  const hy = fx.hYol;
  c.fillStyle = '#d6caa0'; c.fill(hy.komsu); c.lineWidth = 1; c.strokeStyle = '#b3a475'; c.stroke(hy.komsu);
  c.fillStyle = '#f4e6b6'; c.fill(hy.tr);
  c.save(); c.clip(hy.tr); c.lineWidth = 0.7; c.strokeStyle = 'rgba(150,115,60,.5)'; c.stroke(hy.il); c.restore();
  c.lineWidth = 1.8; c.strokeStyle = '#9c7a3c'; c.lineJoin = 'round'; c.stroke(hy.tr);
  txt('Karadeniz', mx + 92, my + 22, 12, 'rgba(255,255,255,.7)', 'center', 'normal'); txt('Akdeniz', mx + 110, my + mh - 8, 12, 'rgba(255,255,255,.7)', 'center', 'normal');
  const pts = SEHIRLER.map(s => P2(s.lon, s.lat));
  // rota: önce gri kesikli, üstüne ulaşılan kısım altın
  const seg = []; for (let i = 0; i < 4; i++) seg.push(rotaNoktalari(pts[i], pts[i + 1], i % 2 ? 1 : -1, 28));
  seg.forEach(s => cizCizgi(s, 1, 'rgba(90,70,50,.55)', 4));
  seg.forEach((s, i) => { const b = sehirBilgi(h.tur, i + 1); if (!b.acik) return; const anim = h.varis && h.tur === turMax && i + 1 === h.secili; cizCizgi(s, anim ? Math.min(1, h.t / 1.8) : 1, '#e6a21f', 5); });
  c.restore();
  // şehir düğümleri
  SEHIRLER.forEach((s, i) => {
    const b = sehirBilgi(h.tur, i), [x, y] = pts[i], bitti = b.gecilen === GUN_SEHIR, simdi = b.simdi && h.tur === turMax, varisBekle = h.varis && simdi && h.t < 1.8;
    if (h.secili === i) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 22, 0, 7); c.stroke(); }
    if (simdi && !varisBekle) { const p = 0.5 + 0.5 * Math.sin(fx.t * 5); c.strokeStyle = 'rgba(255,140,40,' + (0.35 + 0.4 * p) + ')'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 18 + p * 5, 0, 7); c.stroke(); }
    c.beginPath(); c.arc(x, y, 15, 0, 7); c.fillStyle = !b.acik || varisBekle ? '#a9a9a9' : bitti ? '#e6b34a' : simdi ? '#ff7a2e' : '#f3c969'; c.fill(); c.lineWidth = 3; c.strokeStyle = !b.acik || varisBekle ? '#707070' : '#8a5a2a'; c.stroke();
    if (!b.acik || varisBekle) { c.fillStyle = '#555'; A.rr(c, x - 6, y - 2, 12, 9, 2); c.fill(); c.strokeStyle = '#555'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - 3, 4, Math.PI, 0); c.stroke(); }
    else if (bitti) A.tik(c, x, y, 8);
    const ust = s.etiket === 'ust', sag = s.etiket === 'sag', ly = ust ? y - 24 : y + 30;
    if (sag) {
      txt(s.ad, x + 20, y + 2, 13, !b.acik ? '#5a5a5a' : '#3b2314', 'left');
      if (b.acik) txt(b.yildiz + '/' + GUN_SEHIR * 3, x + 20, y + 16, 11, '#6a4a20', 'left', 'normal');
    } else {
      txt(s.ad, x, ly, 13, !b.acik ? '#5a5a5a' : '#3b2314', 'center');
      if (b.acik) txt(b.yildiz + '/' + GUN_SEHIR * 3, x, ust ? ly - 14 : ly + 14, 11, '#6a4a20', 'center', 'normal');
    }
    btn(x - 26, y - 26, 52, 52, () => { h.secili = i; AU.play('click'); });
  });
  if (h.varis && h.t >= 1.8 && !h.vardi) { h.vardi = true; AU.play('win'); }
  // seçili şehir
  const b = sehirBilgi(h.tur, h.secili), ad = SEHIRLER[h.secili].ad;
  txtG(ad + '  •  Gün ' + b.d0 + '–' + b.d1, W / 2, 366, 22, '#ffe9b0', 'center');
  txt(b.acik ? b.gecilen + '/' + GUN_SEHIR + ' gün geçildi  •  ' + b.yildiz + '/' + GUN_SEHIR * 3 + ' yıldız' : 'Henüz varmadın: gün ' + b.d0 + '\'a ulaş', W / 2, 388, 14, 'rgba(255,255,255,.75)', 'center', 'normal');
  for (let k = 0; k < GUN_SEHIR; k++) {
    const d = b.d0 + k, x = 28 + k * 72, y = 404, acik = d <= save.enGun, st = save.yildiz[d] | 0, simdiGun = d === save.enGun;
    dugme(x, y, 64, 78, acik ? (simdiGun ? '#ffcc80' : '#fff3d6') : '#8f8472', '#c9a066', acik ? () => { AU.play('click'); g.gunSec(d); fx.harita = null; fx.gunbasiGeri = 'harita'; scr = 'gunbasi'; } : null, 12);
    txt(String(d), x + 32, y + 24, 20, acik ? '#5a3a1f' : '#5f5646', 'center');
    if (acik) for (let s2 = 0; s2 < 3; s2++) A.yildiz(c, x + 14 + s2 * 18, y + 54, 7, st > s2);
    else { c.fillStyle = '#5f5646'; A.rr(c, x + 25, y + 46, 14, 11, 2); c.fill(); c.strokeStyle = '#5f5646'; c.lineWidth = 2; c.beginPath(); c.arc(x + 32, y + 46, 5, Math.PI, 0); c.stroke(); }
  }
  // bu şehirde açılanlar (yalnız ilk tur: içerik açılışları bu günlere bağlı)
  txt('Bu şehirde açılanlar', 30, 512, 14, '#e6b34a');
  const liste = [];
  if (h.tur === 0) {
    for (const k in P.ALL) if (P.ALL[k].acilis >= b.d0 && P.ALL[k].acilis <= b.d1) liste.push({ gun: P.ALL[k].acilis, ad: P.ALL[k].ad + ' (₺' + P.ALL[k].fiyat + ')', k });
    for (const o of OZEL_ACILIS) if (o.gun >= b.d0 && o.gun <= b.d1) liste.push({ gun: o.gun, ad: o.ad, renk: o.renk });
    liste.sort((p, q) => p.gun - q.gun);
  }
  if (!liste.length) txt(h.tur === 0 ? 'Yeni içerik yok; hedefler artmaya devam eder.' : 'Yeni içerik yok; hedefler artar, şehir turu tekrarlanır.', 30, 544, 14, 'rgba(255,255,255,.6)', 'left', 'normal');
  liste.slice(0, 6).forEach((e, i) => {
    const y = 526 + i * 28, acik = e.gun <= save.enGun; c.globalAlpha = acik ? 1 : 0.45;
    if (e.k) A.yemek(c, e.k, 52, y + 10, 24, 0.8, 0); else { c.fillStyle = e.renk; c.beginPath(); c.arc(52, y + 10, 8, 0, 7); c.fill(); }
    txt('Gün ' + e.gun, 76, y + 15, 13, '#ffe27a'); txt(e.ad, 130, y + 15, 14, '#fff', 'left', 'normal'); c.globalAlpha = 1;
  });
  if (h.varis) { dugme(110, 704, 260, 58, '#c8392c', '#ffd54a', () => { fx.harita = null; AU.play('click'); gunbasiyaGit(); }, 16); txtG('Devam ▶', W / 2, 742, 26, '#fff', 'center'); }
  else { dugme(150, 704, 180, 50, 'rgba(255,255,255,.14)', 'rgba(255,255,255,.45)', () => { scr = 'menu'; fx.harita = null; AU.play('click'); }, 14); txt('Kapat', W / 2, 736, 20, '#fff', 'center'); }
}

// ---------- DEMO REKLAM ----------
// Gerçek sürümde buraya Capacitor eklentisinin ödüllü/geçiş reklamı bağlanır (js/ads.js saglayici). Şimdilik sahte ekran.
function reklamKapat() {
  const a = fx.ad; if (!a) return; fx.ad = null; scr = a.geri;
  if (a.tur === 'odullu') a.cb(false); else a.cb();   // erken kapatılan ödüllü reklam ödül vermez
}
function ciz_reklam() {
  const c = ctx; hits.length = 0; const a = fx.ad;
  c.fillStyle = '#101018'; c.fillRect(0, -OFF, W, H);
  txt(a.tur === 'odullu' ? 'DEMO REKLAM' : 'DEMO GEÇİŞ REKLAMI', W / 2, 330, 32, '#fff', 'center');
  txt(a.tur === 'odullu' ? 'Gerçek sürümde burada ödüllü video oynar' : 'Gerçek sürümde burada geçiş reklamı olur', W / 2, 372, 16, 'rgba(255,255,255,.65)', 'center', 'normal');
  txtG(String(Math.max(1, Math.ceil(a.t))), W / 2, 470, 90, '#ffd54a', 'center');
  if (a.gecen > 1) { dugme(404, 24, 52, 52, 'rgba(255,255,255,.15)', 'rgba(255,255,255,.6)', reklamKapat, 26); txt('X', 430, 59, 26, '#fff', 'center'); txt(a.tur === 'odullu' ? 'Kapatırsan ödül yok' : '', W / 2, 520, 14, 'rgba(255,200,200,.8)', 'center', 'normal'); }
}

// ---------- SÜRE UZATMA TEKLİFİ ----------
function ciz_teklif() {
  const c = ctx; hits.length = 0;
  c.fillStyle = 'rgba(25,12,6,.82)'; c.fillRect(0, -OFF, W, H);
  A.rr(c, 30, 220, 420, 360, 22); c.fillStyle = '#3b2314'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('Hedefe ramak kaldı!', W / 2, 276, 30, '#ffe9b0', 'center');
  const hd = g.hedef(), oran = Math.min(1, g.kazanc / hd);
  A.rr(c, 70, 302, 340, 22, 11); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill(); A.rr(c, 70, 302, Math.max(10, 340 * oran), 22, 11); c.fillStyle = '#ff9f43'; c.fill();
  txt('₺' + g.kazanc + ' / ₺' + hd, W / 2, 345, 18, '#fff', 'center');
  txt('Hedefe ₺' + (hd - g.kazanc) + ' kaldı. 20 saniye ek süreyle geçebilirsin.', W / 2, 375, 14, 'rgba(255,255,255,.8)', 'center', 'normal');
  dugme(60, 400, 360, 76, '#2e9d44', '#9cff9c', () => PideAds.odullu('eksure', ok => { if (ok) { g.ekSure(); scr = 'oyun'; } }), 16);
  txtG('Reklam izle: +20 sn', W / 2, 447, 26, '#fff', 'center');
  dugme(130, 496, 220, 50, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.4)', () => { g.teklifReddet(); }, 12);
  txt('Vazgeç', W / 2, 528, 18, '#fff', 'center');
}

// ---------- BAŞLANGIÇ PAKETİ (yalnız mağaza sağlayıcısı varken) ----------
function ciz_paket() {
  const c = ctx; hits.length = 0; const u = P.URUNLER.baslangic;
  c.fillStyle = 'rgba(25,12,6,.88)'; c.fillRect(0, -OFF, W, H);
  A.rr(c, 30, 170, 420, 460, 22); c.fillStyle = '#3b2314'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('BAŞLANGIÇ PAKETİ', W / 2, 226, 30, '#ffe9b0', 'center');
  txt('Dükkânını hızlandır', W / 2, 254, 15, 'rgba(255,255,255,.8)', 'center', 'normal');
  A.rr(c, 60, 280, 360, 70, 14); c.fillStyle = 'rgba(255,240,210,.1)'; c.fill(); A.altin(c, 100, 315, 22); txtG('₺' + u.para, 140, 326, 30, '#ffe27a');
  A.rr(c, 60, 360, 170, 90, 14); c.fillStyle = 'rgba(120,200,120,.14)'; c.fill(); A.icecek(c, 100, 405, 40, 'cay'); txt('3 İkram', 130, 400, 16, '#fff'); txt('+10 sn sabır', 130, 420, 11, 'rgba(255,255,255,.65)', 'left', 'normal');
  A.rr(c, 250, 360, 170, 90, 14); c.fillStyle = 'rgba(120,200,120,.14)'; c.fill(); A.rr(c, 262, 398, 40, 11, 5); c.fillStyle = '#9a6330'; c.fill(); txt('3 Usta eli', 312, 400, 16, '#fff'); txt('hamur otomatik', 312, 420, 11, 'rgba(255,255,255,.65)', 'left', 'normal');
  dugme(70, 478, 340, 70, '#2e9d44', '#9cff9c', () => PideStore.satinAl('baslangic', ok => { if (ok) { g.satinAlindi('baslangic'); scr = 'gunbasi'; } }), 16);
  txtG('Satın al  ' + PideStore.fiyat('baslangic'), W / 2, 522, 24, '#fff', 'center');
  dugme(140, 566, 200, 44, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.4)', () => { scr = 'gunbasi'; }, 12);
  txt('Şimdi değil', W / 2, 595, 16, '#fff', 'center');
}

// ---------- GÜNLÜK GÖREVLER ----------
function ciz_gorev() {
  const c = ctx; hits.length = 0;
  g.bugun = bugunFn(); const liste = g.gorevHazirla(g.bugun);
  c.fillStyle = 'rgba(25,12,6,.92)'; c.fillRect(0, -OFF, W, H);
  A.rr(c, 24, 90, 432, 560, 22); c.fillStyle = '#3b2314'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('GÜNLÜK GÖREVLER', W / 2, 146, 27, '#ffe9b0', 'center');
  txt('Her gün yenilenir. Ödülü kendin alırsın.', W / 2, 172, 14, 'rgba(255,255,255,.7)', 'center', 'normal');
  liste.forEach((gv, i) => {
    const y = 196 + i * 140, tanim = P.GOREVLER.find(x => x.id === gv.id), bitti = gv.n >= gv.hedef, p = Math.min(1, gv.n / gv.hedef);
    A.rr(c, 40, y, 400, 124, 16); c.fillStyle = gv.alindi ? 'rgba(80,170,80,.2)' : 'rgba(255,240,210,.08)'; c.fill();
    wrap(tanim.metin(gv.hedef), 58, y + 10, 360, 17, 21, '#fff');
    A.rr(c, 58, y + 54, 250, 14, 7); c.fillStyle = 'rgba(255,255,255,.15)'; c.fill(); A.rr(c, 58, y + 54, Math.max(7, 250 * p), 14, 7); c.fillStyle = bitti ? '#4cd65a' : '#ffcf3a'; c.fill();
    txt(Math.min(gv.n, gv.hedef) + ' / ' + gv.hedef, 58, y + 90, 13, 'rgba(255,255,255,.8)', 'left', 'normal');
    A.altin(c, 336, y + 60, 11); txt('₺' + Math.round(gv.odul), 354, y + 66, 17, '#ffe27a');
    if (gv.alindi) { A.tik(c, 392, y + 100, 12); txt('Alındı', 360, y + 112, 12, '#9cff9c', 'right', 'normal'); }
    else dugme(300, y + 78, 126, 38, bitti ? '#2e9d44' : '#555', '#fff', bitti ? () => { g.gorevAl(i); } : null, 10), txt(bitti ? 'Ödülü al' : 'Devam ediyor', 363, y + 103, 14, '#fff', 'center');
  });
  dugme(380, 100, 64, 28, 'rgba(0,0,0,.35)', 'rgba(255,255,255,.4)', () => { scr = 'menu'; AU.play('click'); }, 10);
  txt('Kapat', 412, 119, 13, '#fff', 'center');
}
function gorevSimge(x, y) {
  const c = ctx; A.rr(c, x - 13, y - 16, 26, 32, 5); c.fillStyle = '#f4ead0'; c.fill(); c.strokeStyle = '#8a5a2a'; c.lineWidth = 2; c.stroke();
  A.rr(c, x - 6, y - 19, 12, 7, 3); c.fillStyle = '#8a5a2a'; c.fill();
  c.strokeStyle = '#8a5a2a'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x - 6, y - 4 + k * 8); c.lineTo(x + 8, y - 4 + k * 8); c.stroke(); }
}

// ---------- döngü ----------

// ---------- tam ekran süsleri: oyun alanının üstündeki tavan ve altındaki tezgâh önü ----------
function ustSusle(tm) {   // y: 0..OFF (ham tuval koordinatı)
  const c = ctx, h = OFF; if (h < 8) return;
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#24120a'); g.addColorStop(1, tm.ust[0]);
  c.fillStyle = g; c.fillRect(0, 0, W, h);
  // ahşap kirişler
  c.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 0; x < W; x += 96) c.fillRect(x, 0, 6, h);
  c.fillStyle = tm.ust[1]; c.fillRect(0, h - 7, W, 7); c.fillStyle = 'rgba(255,225,160,.25)'; c.fillRect(0, h - 7, W, 2);
  if (h < 46) return;
  // sallanan lambalar
  [74, 240, 406].forEach((x, i) => {
    const L = Math.max(16, Math.min(h * 0.52, 70)), sw = Math.sin(fx.t * 1.3 + i * 2.1) * 0.07;
    c.save(); c.translate(x, 0); c.rotate(sw);
    c.strokeStyle = '#1a0d07'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, L); c.stroke();
    const gl = c.createRadialGradient(0, L + 16, 2, 0, L + 16, 46); gl.addColorStop(0, 'rgba(255,214,120,.55)'); gl.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = gl; c.beginPath(); c.arc(0, L + 16, 46, 0, 7); c.fill();
    c.fillStyle = tm.tente[0]; c.beginPath(); c.moveTo(-6, L); c.lineTo(6, L); c.lineTo(19, L + 20); c.lineTo(-19, L + 20); c.closePath(); c.fill();
    c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(0, L + 21, 6, 0, 7); c.fill();
    c.restore();
  });
  // flama (renkler şehir temasından)
  const by = h - 20, sag = 12, renk = [tm.tente[0], tm.tente[1], '#e6b34a'];
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.5; c.beginPath();
  for (let x = 0; x <= W; x += 8) { const y = by + sag * (1 - Math.pow(2 * x / W - 1, 2)); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  for (let k = 0, x = 14; x < W; x += 30, k++) {
    const y = by + sag * (1 - Math.pow(2 * x / W - 1, 2)), rk = Math.sin(fx.t * 2 + k) * 1.2;
    c.fillStyle = renk[k % 3]; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.lineTo(x + rk, y + 17); c.closePath(); c.fill();
  }
}
function altSusle(tm) {   // y: OFF+800..H
  const c = ctx, y0 = OFF + H0, h = H - y0; if (h < 8) return;
  // tezgâh önü: dikey ahşap tahtalar
  const th = Math.min(h, 74);
  const g = c.createLinearGradient(0, y0, 0, y0 + th); g.addColorStop(0, tm.tezgah[1]); g.addColorStop(1, '#2e180c');
  c.fillStyle = g; c.fillRect(0, y0, W, th);
  c.fillStyle = 'rgba(0,0,0,.22)'; for (let x = 0; x < W; x += 48) c.fillRect(x, y0, 2, th);
  c.fillStyle = 'rgba(255,225,160,.22)'; for (let x = 2; x < W; x += 48) c.fillRect(x, y0, 1, th);
  c.fillStyle = '#e6b34a'; c.fillRect(0, y0, W, 4); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, y0 + 4, W, 3);
  // fayans zemin
  if (h > th) {
    const fy = y0 + th; c.fillStyle = '#3a2216'; c.fillRect(0, fy, W, h - th);
    for (let yy = fy, r = 0; yy < H; yy += 26, r++) for (let x = (r % 2) * 26; x < W; x += 52) { c.fillStyle = tm.tugla; c.globalAlpha = 0.45; c.fillRect(x, yy, 26, 26); c.globalAlpha = 1; }
  }
  if (th >= 52) {
    // pirinç tabela + iki yanda rozet
    const cx = W / 2, cy = y0 + 38;
    A.rr(c, cx - 96, cy - 17, 192, 34, 10); c.fillStyle = '#5a3018'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#e6b34a'; c.stroke();
    txtG('PİDE SALONU', cx, cy + 7, 19, '#ffe9b0', 'center');
    [cx - 132, cx + 132].forEach(x => { c.fillStyle = '#e6b34a'; c.beginPath(); c.arc(x, cy, 11, 0, 7); c.fill(); c.fillStyle = tm.tente[0]; c.beginPath(); c.arc(x, cy, 6, 0, 7); c.fill(); c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(x, cy, 2.2, 0, 7); c.fill(); });
  }
}

// ---------- bayraklar (kodla çizilir) ----------
function star5(c, cx, cy, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.4 : r; if (i) c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); else c.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath(); c.fill(); }
function bayrak(c, kod, x, y, w, h) {
  const cz = (x1, y1, x2, y2, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  c.save(); A.rr(c, x, y, w, h, 5); c.clip();
  if (kod === 'tr') {
    c.fillStyle = '#e30a17'; c.fillRect(x, y, w, h);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + w * 0.38, y + h / 2, h * 0.27, 0, 7); c.fill();
    c.fillStyle = '#e30a17'; c.beginPath(); c.arc(x + w * 0.44, y + h / 2, h * 0.22, 0, 7); c.fill();
    c.fillStyle = '#fff'; star5(c, x + w * 0.61, y + h / 2, h * 0.14);
  } else if (kod === 'en') {
    c.fillStyle = '#012169'; c.fillRect(x, y, w, h);
    cz(x, y, x + w, y + h, h * 0.22, '#fff'); cz(x + w, y, x, y + h, h * 0.22, '#fff');
    cz(x, y, x + w, y + h, h * 0.08, '#c8102e'); cz(x + w, y, x, y + h, h * 0.08, '#c8102e');
    cz(x, y + h / 2, x + w, y + h / 2, h * 0.38, '#fff'); cz(x + w / 2, y, x + w / 2, y + h, h * 0.38, '#fff');
    cz(x, y + h / 2, x + w, y + h / 2, h * 0.22, '#c8102e'); cz(x + w / 2, y, x + w / 2, y + h, h * 0.22, '#c8102e');
  } else if (kod === 'de') {
    c.fillStyle = '#000'; c.fillRect(x, y, w, h / 3); c.fillStyle = '#dd0000'; c.fillRect(x, y + h / 3, w, h / 3); c.fillStyle = '#ffce00'; c.fillRect(x, y + 2 * h / 3, w, h / 3 + 1);
  } else {   // ar: yeşil zemin, beyaz yazı şeridi ve kılıç (Suudi bayrağı sadeleştirilmiş)
    c.fillStyle = '#006c35'; c.fillRect(x, y, w, h);
    c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) c.fillRect(x + w * (0.2 + i * 0.1), y + h * 0.3, w * 0.06, h * 0.12);
    cz(x + w * 0.2, y + h * 0.68, x + w * 0.8, y + h * 0.68, h * 0.07, '#fff'); cz(x + w * 0.68, y + h * 0.6, x + w * 0.68, y + h * 0.76, h * 0.06, '#fff');
  }
  c.restore();
  A.rr(c, x, y, w, h, 5); c.lineWidth = 1.5; c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke();
}
const DILLER = [['tr', 'Türkçe'], ['en', 'English'], ['de', 'Deutsch'], ['ar', 'العربية']];

// ---------- KARŞILAMA SAHNESİ ve DİL SEÇİMİ ----------
function sonrakiEkran() {
  if (!I18.secildi()) { scr = 'dilsec'; return; }
  scr = (!ilkOturum && g.gunlukOdul(bugunFn()).hazir) ? 'gunluk' : 'menu';
}
function karsilamaGec() { if ((fx.karsT || 0) < 0.5) return; AU.init(); AU.play('click'); sonrakiEkran(); }
function ciz_karsilama() {
  const c = ctx, t = fx.karsT || 0; hits.length = 0;
  c.fillStyle = 'rgba(25,12,6,.62)'; c.fillRect(0, -OFF, W, H);
  const k = Math.min(1, t / 0.8), e = 1 - Math.pow(1 - k, 3);
  c.save(); c.translate(W / 2, 500); c.rotate(t * 0.8); c.globalAlpha = Math.min(1, t * 2); A.lahmacun(c, 0, 0, 100, 0.85, 0); c.restore();
  c.globalAlpha = Math.min(1, t * 2); A.yemek(c, 'ayran', 78, 640, 62); A.yemek(c, 'salgam', W - 78, 640, 62); c.globalAlpha = 1;
  c.save(); c.translate(W / 2, 220); const z = 0.55 + 0.45 * e; c.scale(z, z); c.globalAlpha = Math.min(1, t * 2.5);
  A.rr(c, -205, -88, 410, 176, 26); c.fillStyle = '#5a3018'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('PİDE', 0, -6, 66, '#ffe9b0', 'center'); txtG('SALONU', 0, 56, 48, '#e6b34a', 'center');
  c.restore(); c.globalAlpha = 1;
  txtG('Lahmacun & Pide', W / 2, 344, 22, '#fff', 'center');
  const p = 0.55 + 0.45 * Math.sin(fx.t * 4); c.globalAlpha = t > 0.6 ? p : 0;
  txtG('Başlamak için dokun', W / 2, 740, 22, '#ffe9b0', 'center'); c.globalAlpha = 1;
  btn(0, -OFF, W, H, karsilamaGec);
}
function ciz_dilsec() {
  const c = ctx; hits.length = 0;
  c.fillStyle = 'rgba(25,12,6,.86)'; c.fillRect(0, -OFF, W, H);
  A.rr(c, 30, 140, 420, 520, 22); c.fillStyle = '#3b2314'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#e6b34a'; c.stroke();
  txtG('Dil / Language', W / 2, 200, 34, '#ffe9b0', 'center');
  txt('Sprache / اللغة', W / 2, 228, 16, 'rgba(255,255,255,.75)', 'center', 'normal');
  DILLER.forEach(([kod, ad], i) => {
    const y = 252 + i * 98, simdiki = I18.dil() === kod;
    dugme(60, y, 360, 84, simdiki ? '#3d8f4a' : '#4a3426', simdiki ? '#ffd54a' : 'rgba(255,255,255,.35)', () => { I18.ayarla(kod); AU.init(); AU.play('click'); sonrakiEkran(); }, 18);
    bayrak(c, kod, 84, y + 19, 66, 46);
    txtG(ad, 176, y + 54, 30, '#fff', 'left');
  });
}
let son = performance.now();
function dongu(now) {
  const dt = Math.min(0.1, (now - son) / 1000); son = now; fx.t += dt;
  if (scr === 'oyun') g.update(dt);
  if (scr === 'reklam' && fx.ad) { fx.ad.t -= dt; fx.ad.gecen += dt; if (fx.ad.t <= 0) { const a = fx.ad; fx.ad = null; scr = a.geri; AU.play('win'); if (a.tur === 'odullu') a.cb(true); else a.cb(); } }
  if (scr === 'karsilama') { fx.karsT = (fx.karsT || 0) + dt; if (fx.karsT > 3.6) { fx.karsT = 3.6; sonrakiEkran(); } }
  fx.msgT -= dt; fx.comboT -= dt; fx.resetOnay = Math.max(0, fx.resetOnay - dt);
  fx.toasts.forEach(t => t.t -= dt); fx.toasts = fx.toasts.filter(t => t.t > 0);
  fx.coins.forEach(k => k.t += dt); fx.coins = fx.coins.filter(k => k.t < k.dur);
  if (scr === 'gunsonu') fx.sonT += dt;
  if (scr === 'harita' && fx.harita) fx.harita.t += dt;
  fx.ayarMsgT = Math.max(0, (fx.ayarMsgT || 0) - dt);
  fx.balonlar.forEach(b => b.age += dt); fx.balonlar = fx.balonlar.filter(b => b.age < 1.9);
  fx.texts.forEach(t => t.age += dt); fx.texts = fx.texts.filter(t => t.age < 1.1);
  cizTum();
  requestAnimationFrame(dongu);
}
function cizTum() {
  hits = [];
  ctx.setTransform(SC, 0, 0, SC, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const bg = bgFor(g.gun);   // üst/alt boşluk: arka planın kenar satırı uzatılır
  ctx.drawImage(bg, 0, OFF, W, H0);
  if (OFF > 0) { const tm = A.TEMALAR[sehirNo(g.gun)]; ustSusle(tm); altSusle(tm); }
  ctx.translate(0, OFF);
  if (scr === 'karsilama') ciz_karsilama();
  else if (scr === 'dilsec') { ciz_menu(); ciz_dilsec(); }
  else if (scr === 'menu') ciz_menu();
  else if (scr === 'yardim') { ciz_menu(); ciz_yardim(); }
  else if (scr === 'basarim') { ciz_menu(); ciz_basarim(); }
  else if (scr === 'gunluk') { ciz_menu(); ciz_gunluk(); }
  else if (scr === 'gorev') { ciz_menu(); ciz_gorev(); }
  else if (scr === 'harita') { ciz_menu(); ciz_harita(); }
  else if (scr === 'dekor') { ciz_menu(); ciz_dekor(); }
  else if (scr === 'dukkan') { ciz_menu(); ciz_dukkan(); }
  else if (scr === 'ayarlar') { ciz_menu(); ciz_ayarlar(); }
  else {
    ciz_oyun();
    if (scr === 'pause') ciz_pause();
    if (scr === 'gunsonu') ciz_gunsonu();
    if (scr === 'gunbasi') ciz_gunbasi();
    if (scr === 'teklif') ciz_teklif();
    if (scr === 'paket') ciz_paket();
    if (scr === 'reklam') ciz_reklam();
  }
  toastCiz();
}

// ---------- başlat ----------
yeniOyun(save);
const ilkOturum = save.enGun <= 1 && Object.keys(save.yildiz).length === 0;
scr = 'karsilama'; fx.karsT = 0;   // karşılama sahnesi → (ilk açılışta dil seçimi) → ana menü → OYNA → gün kartı
AU.setSfx(save.ses); AU.setMusic(save.muzik);
requestAnimationFrame(dongu);

// test kancaları
window.__pide = {
  game: () => g, scr: () => scr, setScr: s => { scr = s; }, tap: tikla, hits: () => hits.length,
  save: () => save, fx, yeniOyun, cizTum, canvas: cv, kayitKodu, kodYukle, temizle, setBugun: f => { bugunFn = f; if (g) { g.bugun = bugunFn(); g.gorevHazirla(g.bugun); } }
};
})();
