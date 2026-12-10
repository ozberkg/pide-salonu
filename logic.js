/* Pide Salonu - oyun mantığı (DOM'a bağımlı değil; bot testi için tarayıcı dışında da koşar) */
(function (G) {
'use strict';

const FOODS = {
  lahmacun:  { ad: 'Lahmacun',        kisa: 'Lahmacun',  fiyat: 40,  pisme: 6,  tap: 3, acilis: 1,  agirlik: 3 },
  kasarli:   { ad: 'Kaşarlı Pide',    kisa: 'Kaşarlı',   fiyat: 70,  pisme: 9,  tap: 4, acilis: 2,  agirlik: 3 },
  kiymali:   { ad: 'Kıymalı Pide',    kisa: 'Kıymalı',   fiyat: 90,  pisme: 10, tap: 4, acilis: 4,  agirlik: 2.5 },
  karisik:   { ad: 'Karışık Pide',    kisa: 'Karışık',   fiyat: 125, pisme: 12, tap: 5, acilis: 7,  agirlik: 2 },
  kusbasili: { ad: 'Kuşbaşılı Pide',  kisa: 'Kuşbaşılı', fiyat: 150, pisme: 13, tap: 5, acilis: 10, agirlik: 1.5 },
  etliekmek: { ad: 'Etli Ekmek',      kisa: 'Etli Ekmek',fiyat: 190, pisme: 15, tap: 6, acilis: 15, agirlik: 1 }
};
const DRINKS = {
  ayran:  { ad: 'Ayran',  fiyat: 15, cd: 1.2, acilis: 1 },
  salgam: { ad: 'Şalgam', fiyat: 20, cd: 1.2, acilis: 5 },
  cay:    { ad: 'Çay',    fiyat: 10, cd: 0.7, acilis: 9 }
};
const ALL = Object.assign({}, FOODS, DRINKS);
const YANMA = 4;          // pişmeden sonra yanmaya kadar saniye
const MUKEMMEL = 1.5;     // hazır olduktan sonra "mükemmel" penceresi
const GUN_SURE = 90;
const SLOT = 3;

// Gün olayları: gün başında kart olarak gösterilir. "hedef" çarpanı bot kalibrasyonundan gelir.
const OLAYLAR = {
  normal:   { ad: 'Sakin gün',        acik: '',                                        spawn: 1,    sabir: 1,    icecek: 0.28, hedef: 1 },
  kalabalik:{ ad: 'Öğle kalabalığı',  acik: 'Müşteriler çok daha sık geliyor',         spawn: 0.72, sabir: 1,    icecek: 0.28, hedef: 1 },
  yagmur:   { ad: 'Yağmurlu gün',     acik: 'Az müşteri var ama sabırlılar',           spawn: 1.35, sabir: 1.25, icecek: 0.28, hedef: 1 },
  mac:      { ad: 'Maç akşamı',       acik: 'Herkes içecek istiyor',                   spawn: 1,    sabir: 1,    icecek: 0.55, hedef: 1 }
};
// Soğuma (gün 8'den itibaren): tepsideki yemekler zamanla soğur. Soğuk servis bahşişi öldürür, müşteriyi kızdırır.
const SOGUMA = { acilis: 8, sure: 28, tutucu: 0.35, sicak: 0.6, ilik: 0.3 };
function gunOlayi(g) {
  if (g < 4) return 'normal';
  if (g % 5 === 0) return 'kalabalik';
  if (g >= 6 && g % 4 === 2) return 'yagmur';
  if (g >= 7 && g % 6 === 1) return 'mac';
  return 'normal';
}

// Yükseltmeler (kalıcı)
const UPS = {
  firin:  { ad: 'Fırın gözü',        aciklama: 'Aynı anda daha fazla ürün pişir', maks: 3, fiyat: n => [500, 900, 1500][n] },
  hiz:    { ad: 'Odun ateşi',        aciklama: 'Pişme süresi -%10',               maks: 5, fiyat: n => 300 + n * 200 },
  sabir:  { ad: 'İkram çayı',        aciklama: 'Müşteri sabrı +5 sn',             maks: 8, fiyat: n => n < 5 ? 250 + n * 160 : [1800, 2600, 3600][n - 5] },
  merdane:{ ad: 'Usta merdane',      aciklama: 'Hamur açmada 1 dokunuş az',       maks: 3, fiyat: n => [450, 1000, 2200][n] },
  tepsi:  { ad: 'Geniş tepsi',       aciklama: 'Tepsiye +1 ürün sığar',           maks: 3, fiyat: n => [350, 800, 1800][n] },
  dekor:  { ad: 'Servis eğitimi',    aciklama: 'Bahşiş +%10',                     maks: 7, fiyat: n => n < 4 ? 300 + n * 250 : [2200, 3200, 4500][n - 4] },
  vitrin: { ad: 'Sıcak tutucu',      aciklama: 'Ürünler %35 daha geç soğur',      maks: 5, fiyat: n => [400, 700, 1100, 1900, 3000][n] },
  cirak:  { ad: 'Fırın çırağı',      aciklama: 'Pişen ürünü yanmadan tepsiye alır', ack: n => 'Hazır olunca ' + String(CIRAK_GECIKME[Math.min(n, CIRAK_GECIKME.length - 1)]).replace('.', ',') + ' sn bekler, sonra tepsiye alır', maks: 4, fiyat: n => [900, 1600, 2600, 4200][n] }
};
// Çırak: ürün pişince bu kadar sn alınmazsa tepsiye alır (mükemmel pencerenin (1.5 sn) dışında: usta oyuncu yine daha çok kazanır)
const CIRAK_GECIKME = [3.2, 2.6, 2.0, 1.6];
// Dekor koleksiyonu: güç vermeyen kozmetik para harcaması (geç oyun para sink'i; araştırma: ANALIZ_VE_YOL_HARITASI.md)
const DEKORLAR = [
  { id: 'caydanlik', ad: 'Çaydanlık',        fiyat: 2000 },
  { id: 'cicek',     ad: 'Çiçeklik',         fiyat: 3500 },
  { id: 'tablo',     ad: 'Şehir tablosu',    fiyat: 5000 },
  { id: 'fener',     ad: 'Asma fener',       fiyat: 7000 },
  { id: 'kilim',     ad: 'El dokuma kilim',  fiyat: 9500 },
  { id: 'saat',      ad: 'Duvar saati',      fiyat: 12000 },
  { id: 'bakir',     ad: 'Bakır tepsi',      fiyat: 16000 },
  { id: 'tabela',    ad: 'Altın tabela',     fiyat: 22000 }
];
// Gün 21'den itibaren yemek eleştirmeni müşteri: hepsi sıcak servis edilirse bonus
const ELESTIRMEN = { acilis: 21, olasilik: 0.1, bonus: 150 };

// Güçlendiriciler: dükkândan alınır, gün içinde kullanılır
const GUCLER = {
  ikram: { ad: 'İkram',     aciklama: 'Tüm müşterilere +10 sn sabır',          fiyat: 140, maks: 5 },
  usta:  { ad: 'Usta eli',  aciklama: 'Sıradaki 3 hamur dokunmadan açılır',    fiyat: 120, maks: 5 }
};

// Günlük görevler: her gün tarihe göre 3 görev seçilir; zorluk en yüksek gün ilerlemesine göre kademelenir.
// Araştırma notu: günlük görevler D7 alışkanlığını besleyen standart tutma özelliğidir (bkz. STRATEJI_NOTLARI.md).
const GOREVLER = [
  { id: 'servis',  metin: n => n + ' müşteri servis et',               hedefler: [8, 14, 22],   mod: 'topla' },
  { id: 'muk',     metin: n => n + ' ürünü mükemmel kıvamda al',        hedefler: [3, 6, 10],    mod: 'topla' },
  { id: 'kombo',   metin: n => 'Üst üste ' + n + ' müşteri servis et',  hedefler: [4, 6, 9],     mod: 'maks' },
  { id: 'icecek',  metin: n => n + ' içecek servis et',                 hedefler: [6, 10, 16],   mod: 'topla' },
  { id: 'kazanc',  metin: n => 'Tek günde ₺' + n + ' kazan',            hedefler: [250, 450, 750], mod: 'maks' },
  { id: 'yildiz',  metin: n => 'Bir günü ' + n + ' yıldızla bitir',     hedefler: [1, 2, 3],     mod: 'maks' }
];
const GOREV_ODUL = [60, 80, 110];
// Mağaza ürünleri (gerçek ödeme sağlayıcısı bağlanana kadar arayüzde gizli)
const URUNLER = {
  reklamsiz: { ad: 'Reklamsız', aciklama: 'Geçiş reklamları kapanır. Ödüllü reklamlar isteğe bağlı kalır.' },
  baslangic: { ad: 'Başlangıç paketi', aciklama: '₺1500 + 3 İkram + 3 Usta eli', para: 1500, guc: 3 }
};

// Başarımlar: ilerleme save.stat üzerinden; ödül para olarak verilir
const BASARIMLAR = [
  { id: 'ilk',      ad: 'İlk servis',       acik: 'Bir müşteriyi tam servis et',        odul: 50,   hedef: s => [s.stat.servis, 1] },
  { id: 'cirak',    ad: 'Çırak',            acik: '50 müşteri servis et',               odul: 100,  hedef: s => [s.stat.servis, 50] },
  { id: 'kalfa',    ad: 'Kalfa',            acik: '250 müşteri servis et',              odul: 250,  hedef: s => [s.stat.servis, 250] },
  { id: 'usta',     ad: 'Usta',             acik: '1000 müşteri servis et',             odul: 600,  hedef: s => [s.stat.servis, 1000] },
  { id: 'kombo',    ad: 'Seri servis',      acik: '10 müşteriyi aksatmadan servis et', odul: 200, hedef: s => [s.stat.kombo, 10] },
  { id: 'mukemmel', ad: 'Kıvamında',        acik: '25 ürünü mükemmel kıvamda al',       odul: 150,  hedef: s => [s.stat.mukemmel, 25] },
  { id: 'yildiz',   ad: 'Yıldız avcısı',    acik: '10 günü 3 yıldızla bitir',           odul: 300,  hedef: s => [s.stat.ucyildiz, 10] },
  { id: 'temiz',    ad: 'Kimse küsmedi',    acik: 'Gün 5+: hiç müşteri kaçırmadan bitir', odul: 150, hedef: s => [s.stat.temiz, 1] },
  { id: 'konya',    ad: 'Konya yolcusu',    acik: 'Gün 7\'ye ulaş',                     odul: 200,  hedef: (s) => [s.enGun, 7] },
  { id: 'trabzon',  ad: 'Karadeniz\'e ulaştın', acik: 'Gün 25\'e ulaş',               odul: 500,  hedef: (s) => [s.enGun, 25] },
  { id: 'zengin',   ad: 'Hatırı sayılır esnaf', acik: 'Toplam ₺5000 kazan',            odul: 300,  hedef: s => [s.stat.kazanc, 5000] },
  { id: 'elestirmen', ad: 'Lezzet bilirkişisi', acik: '5 yemek eleştirmenini memnun et',   odul: 400,  hedef: s => [s.stat.elestirmen, 5] },
  { id: 'dekorcu',  ad: 'Dükkân sahibi',    acik: 'Tüm dekor parçalarını al',            odul: 2000, hedef: s => [Object.keys(s.dekorlar || {}).length, DEKORLAR.length] },
  { id: 'tam',      ad: 'Tam donanım',      acik: 'Tüm dükkân yükseltmelerini en üste çıkar', odul: 1000, hedef: s => { let n = 0, m = 0; for (const k in UPS) { n += s.up[k] || 0; m += UPS[k].maks; } return [n, m]; } }
];

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Bot kalibrasyonu (js/bot.js): yavaş oyuncu (1.6 sn/eylem) 1 yıldızı geçer, orta oyuncu (1.1 sn) 2 yıldız, hızlı 3 yıldız hedefler.
function hedef(gun) { return Math.round((130 + 40 * Math.min(gun, 24) + 10 * Math.max(0, gun - 24)) * 1.45 / 5) * 5; }

function yeniKayit() {
  return { gun: 1, para: 0, up: { firin: 0, hiz: 0, sabir: 0, merdane: 0, tepsi: 0, dekor: 0, vitrin: 0, cirak: 0 },
           yildiz: {}, basarisiz: {}, ses: true, muzik: false, enGun: 1,
           stat: { servis: 0, mukemmel: 0, kazanc: 0, kombo: 0, yanan: 0, ucyildiz: 0, temiz: 0, elestirmen: 0 },
           basarim: {}, guc: { ikram: 0, usta: 0 }, sonOdul: '', seri: 0,
           reklam: { odullu: 0 }, gorev: { tarih: '', liste: [] }, reklamsiz: false, baslangic: false, dekorlar: {}, titre: true };
}

class Game {
  constructor(save, rng) {
    this.save = save || yeniKayit();
    if (!this.save.basarisiz) this.save.basarisiz = {};
    const v = yeniKayit();   // eski kayıtları yeni alanlarla tamamla
    this.save.stat = Object.assign({}, v.stat, this.save.stat);
    this.save.basarim = this.save.basarim || {};
    this.save.guc = Object.assign({}, v.guc, this.save.guc);
    if (typeof this.save.sonOdul !== 'string') this.save.sonOdul = '';
    if (!(this.save.seri >= 0)) this.save.seri = 0;
    this.save.reklam = Object.assign({}, v.reklam, this.save.reklam);
    if (!this.save.gorev || !Array.isArray(this.save.gorev.liste)) this.save.gorev = { tarih: '', liste: [] };
    this.save.reklamsiz = !!this.save.reklamsiz; this.save.baslangic = !!this.save.baslangic;
    this.save.dekorlar = this.save.dekorlar && typeof this.save.dekorlar === 'object' ? this.save.dekorlar : {};
    this.bugun = '';   // görevler için yerel tarih (main.js verir); boşsa görev takibi kapalı
    this.rng = rng || Math.random;
    this.listeners = [];
    this.gun = this.save.gun;
    this.para = this.save.para;
    this.up = Object.assign({}, yeniKayit().up, this.save.up);
    this.sonuc = null;
    this.nextId = 1;
    this.elleServis = true;   // true: tepsiden ürün seç, müşteriye dokun (yanlış ürün müşteriyi kızdırır). false: eski otomatik servis (yalnız testler)
    this.secili = [];
    this.startDay();
  }
  on(fn) { this.listeners.push(fn); }
  emit(name, data) { for (const f of this.listeners) f(name, data || {}); }

  // ---- hesaplar ----
  firinSayisi() { return 3 + this.up.firin; }
  tepsiKap() { return 4 + this.up.tepsi; }
  piste(t) { return FOODS[t].pisme * (1 - 0.10 * this.up.hiz); }
  dokunus(t) { return Math.max(1, FOODS[t].tap - this.up.merdane); }
  acik(k) { return ALL[k].acilis <= this.gun; }
  acikYemekler() { return Object.keys(FOODS).filter(k => this.acik(k)); }
  acikIcecekler() { return Object.keys(DRINKS).filter(k => this.acik(k)); }
  // ---- soğuma ----
  soguyor() { return this.gun >= SOGUMA.acilis; }
  soguSure() { return SOGUMA.sure * (1 + SOGUMA.tutucu * this.up.vitrin); }
  isi(it) { return it.isi === undefined ? 1 : it.isi; }
  isiDurum(it) { const h = this.isi(it); return h >= SOGUMA.sicak ? 'sicak' : h >= SOGUMA.ilik ? 'ilik' : 'soguk'; }
  yardim() { return Math.min(3, this.save.basarisiz[this.gun] || 0); } // üst üste kaçırılan günde sabır bonusu
  hedef() { const b = G.Pide && G.Pide.hedefTablo ? G.Pide.hedefTablo(this.gun) : hedef(this.gun); return Math.round(b * OLAYLAR[this.olay].hedef / 5) * 5; }

  startDay() {
    this.faz = 'oyun';
    this.olay = gunOlayi(this.gun);
    this.sure = GUN_SURE;
    this.musteri = [null, null, null];
    this.ghosts = [];
    this.firin = new Array(this.firinSayisi()).fill(null);
    this.prep = null;
    this.tepsi = [];
    this.secili = [];
    this.kapanis = 0;
    this.cd = { ayran: 0, salgam: 0, cay: 0 };
    this.spawn = 1.2;
    this.combo = 0;
    this.kazanc = 0;
    this.kacan = 0;
    this.servisSayi = 0;
    this.mukemmelSayi = 0;
    this.ustaKalan = 0;
    this.ekSureHak = true;
    this.gunBasiBedava = false;
    this.sonuc = null;
    this.t = 0;
    this.emit('gun', { gun: this.gun });
  }

  // ---- müşteri üretimi ----
  agirlikliYemek(liste) {
    let top = 0; for (const k of liste) top += FOODS[k].agirlik;
    let x = this.rng() * top;
    for (const k of liste) { x -= FOODS[k].agirlik; if (x <= 0) return k; }
    return liste[liste.length - 1];
  }
  siparisUret() {
    const r = this.rng;
    const maks = Math.min(4, 1 + Math.floor(this.gun / 4));
    let n = 1 + Math.floor(r() * maks);
    const yem = this.acikYemekler(), ic = this.acikIcecekler();
    const out = [];
    for (let i = 0; i < n; i++) {
      const icecek = r() < OLAYLAR[this.olay].icecek;
      out.push({ t: icecek ? ic[Math.floor(r() * ic.length)] : this.agirlikliYemek(yem), ok: false });
    }
    return out;
  }
  gorunum() {
    const r = this.rng, p = a => a[Math.floor(r() * a.length)];
    return {
      ten: p(['#f1c9a0', '#e0a97c', '#c68b5c', '#a86f45']),
      sac: p(['#2b1d14', '#4a2f1d', '#7a4a25', '#999', '#1a1a1a']),
      sacTip: p(['kisa', 'kisa', 'dalgali', 'kel', 'sapka']),
      gomlek: p(['#3f8fd2', '#d24f4f', '#4fa86b', '#d2a63f', '#8a5fc8', '#e07a3c', '#3a3a3a']),
      biyik: r() < 0.38, gozluk: r() < 0.22,
      basortu: r() < 0.2 ? p(['#c0392b', '#2c7a7b', '#8e44ad', '#e6a23c']) : null,
    };
  }
  musteriEkle() {
    const i = this.musteri.findIndex(m => !m);
    if (i < 0) return;
    const r = this.rng;
    let tur = 'normal';
    if (this.gun >= 5 && r() < 0.2) tur = 'acele';
    else if (this.gun >= 8 && r() < 0.15) tur = 'gurme';
    else if (this.gun >= ELESTIRMEN.acilis && r() < ELESTIRMEN.olasilik) tur = 'elestirmen';
    let sip = this.siparisUret();
    if (tur === 'gurme' && sip.length < 4) {
      sip.push({ t: this.agirlikliYemek(this.acikYemekler()), ok: false });
    }
    if (tur === 'elestirmen') sip = [{ t: this.agirlikliYemek(this.acikYemekler()), ok: false }, { t: this.agirlikliYemek(this.acikYemekler()), ok: false }];
    let sabir = 30 + this.up.sabir * 5 - Math.min(8, this.gun * 0.3);
    sabir += (sip.length - 1) * 4;
    sabir *= OLAYLAR[this.olay].sabir;
    sabir *= 1 + 0.15 * this.yardim();
    if (tur === 'acele') sabir *= 0.7;
    if (tur === 'gurme') sabir *= 1.1;
    const look = this.gorunum(); if (tur === 'elestirmen') { look.gozluk = true; look.gomlek = '#26262e'; look.basortu = null; }
    this.musteri[i] = { id: this.nextId++, tur, look, sip, sabir, max: sabir, yas: 0 };
    this.emit('arrive', { i, tur });
  }

  // ---- oyuncu eylemleri ----
  tapFood(k) {
    if (this.faz !== 'oyun' || !FOODS[k] || !this.acik(k)) return;
    if (this.prep && this.prep.tik > 0) { this.emit('msg', 'Önce açtığın hamuru bitir'); return; }
    this.prep = { t: k, tik: 0, need: this.dokunus(k), hazir: false };
    this.emit('pick', { k });
    if (this.ustaKalan > 0) { // Usta eli: hamur dokunmadan açılır
      this.ustaKalan--; this.prep.tik = this.prep.need; this.prep.hazir = true; this.prep.usta = true;
      this.emit('roll', { tik: this.prep.tik, need: this.prep.need });
      this.yerlestir();
    }
  }
  tapRoll() {
    if (this.faz !== 'oyun' || !this.prep || this.prep.hazir) return;
    this.prep.tik++;
    this.emit('roll', { tik: this.prep.tik, need: this.prep.need });
    if (this.prep.tik >= this.prep.need) { this.prep.hazir = true; this.yerlestir(); }
  }
  yerlestir() {
    if (!this.prep || !this.prep.hazir) return;
    const j = this.firin.findIndex(f => !f);
    if (j < 0) { if (!this.prep.uyari) { this.prep.uyari = true; this.emit('msg', 'Fırın dolu!'); this.emit('nofit'); } return; }
    this.firin[j] = { t: this.prep.t, sure: 0, hazirOldu: false };
    this.emit('place', { j, k: this.prep.t });
    this.prep = null;
  }
  tapOven(i) {
    if (this.faz !== 'oyun') return;
    const f = this.firin[i]; if (!f) return;
    const pis = this.piste(f.t);
    if (f.sure >= pis + YANMA) { this.firin[i] = null; this.save.stat.yanan++; this.emit('trash', { i }); this.emit('msg', 'Yanmış! Çöpe'); this.combo = 0; return; }
    if (f.sure >= pis) {
      if (this.tepsi.length >= this.tepsiKap()) { this.emit('msg', 'Tepsi dolu'); this.emit('nofit'); return; }
      const muk = f.sure - pis <= MUKEMMEL;
      this.tepsi.push({ t: f.t, muk, isi: 1 });
      this.firin[i] = null;
      this.emit('take', { i, k: f.t, muk });
      if (this.prep && this.prep.hazir) this.yerlestir();
    } else if (f.sure < 0.8) { this.emit('msg', 'Daha pişmedi'); this.emit('nofit'); }   // yanlışlıkla çift dokunuşa tolerans
    else { this.firin[i] = null; this.combo = 0; this.save.stat.cig = (this.save.stat.cig || 0) + 1; this.emit('cig', { i, k: f.t }); this.emit('msg', 'Çiğ çıkardın! Ürün boşa gitti'); if (this.prep && this.prep.hazir) this.yerlestir(); }
  }
  // Soğumuş ürünü çöpe at (tepsi yeri açılır). Sıcak/ılık ürüne dokunmak bir şey yapmaz.
  seciliListe() { this.secili = (this.secili || []).filter(x => this.tepsi.indexOf(x) >= 0); return this.secili; }
  seciliIndex() { const l = this.seciliListe(); return l.length ? this.tepsi.indexOf(l[0]) : -1; }
  seciliMi(it) { return this.seciliListe().indexOf(it) >= 0; }
  tapTepsi(i) {
    if (this.faz !== 'oyun') return;
    const it = this.tepsi[i]; if (!it) return;
    if (this.elleServis) { const l = this.seciliListe(), k = l.indexOf(it); if (k >= 0) l.splice(k, 1); else l.push(it); this.emit('sec', { i, acik: k < 0 }); return; }
    if (!FOODS[it.t] || this.isiDurum(it) !== 'soguk') return;
    this.tepsi.splice(i, 1); this.emit('cop', { i });
  }
  // Seçili tepsi ürününü çöpe at (soğuyan ya da yanlış hazırlanan ürün için)
  copAt() {
    if (this.faz !== 'oyun') return;
    const l = this.seciliListe().slice(); if (!l.length) return;
    for (const it of l) { const k = this.tepsi.indexOf(it); if (k >= 0) { this.tepsi.splice(k, 1); this.emit('cop', { i: k }); } }
    this.secili = [];
  }
  tapDrink(k) {
    if (this.faz !== 'oyun' || !DRINKS[k] || !this.acik(k)) return;
    if (this.cd[k] > 0) return;
    if (this.tepsi.length >= this.tepsiKap()) { this.emit('msg', 'Tepsi dolu'); this.emit('nofit'); return; }
    this.tepsi.push({ t: k, muk: false, isi: 1 });
    this.cd[k] = DRINKS[k].cd;
    this.emit('pour', { k });
  }
  tapCustomer(i) {
    if (this.faz !== 'oyun') return;
    const m = this.musteri[i]; if (!m) return;
    if (!this.elleServis) { this._servis(i); return; }
    const sel = this.seciliListe().slice();
    if (!sel.length) { this.emit('msg', 'Önce tepsiden bir ürün seç'); this.emit('nofit'); return; }
    // seçili ürünleri sipariş satırlarıyla eşle (her satıra bir ürün)
    const kalan = m.sip.filter(s => !s.ok).map(s => s.t), dogru = [], yanlis = [];
    for (const it of sel) { const k = kalan.indexOf(it.t); if (k >= 0) { kalan.splice(k, 1); dogru.push(it); } else yanlis.push(it); }
    this.secili = [];
    if (yanlis.length) { this.kizdir(i, yanlis, 'yanlis'); return; }
    const soguk = dogru.filter(it => FOODS[it.t] && this.soguyor() && this.isiDurum(it) === 'soguk');
    if (soguk.length) { this.kizdir(i, soguk, 'soguk'); return; }
    this._servis(i, new Set(dogru));
  }
  // Yanlış ya da soğuk ürün: ürün boşa gider, müşteri kızıp kalkar
  kizdir(i, urunler, neden) {
    const m = this.musteri[i];
    for (const it of urunler) { const k = this.tepsi.indexOf(it); if (k >= 0) this.tepsi.splice(k, 1); }
    this.musteri[i] = null; this.kacan++; this.combo = 0;
    this.ghosts.push({ i, look: m.look, mood: 'kizgin', t: 0.8, maks: 0.8 });
    this.emit('yanlis', { i, neden, tur: m.tur });
  }
  _servis(i, sadece) {   // sadece: yalnız bu ürün nesnelerini ver (elle servis)
    if (this.faz !== 'oyun') return;
    const m = this.musteri[i]; if (!m) return;
    let verdi = 0, kz = 0, mukSay = 0;
    let icSay = 0, sogukSay = 0, ilikSay = 0, gurmeIyi = 0, gurmeKotu = 0;
    for (const s of m.sip) {
      if (s.ok) continue;
      let k = -1, enSicak = -1;   // eldeki en sıcak uygun ürün kullanılır
      this.tepsi.forEach((x, ix) => { if (sadece && !sadece.has(x)) return; if (x.t === s.t && this.isi(x) > enSicak) { enSicak = this.isi(x); k = ix; } });
      if (k < 0) continue;
      const it = this.tepsi.splice(k, 1)[0];
      s.ok = true; verdi++; if (DRINKS[s.t]) icSay++;
      const du = FOODS[s.t] ? this.isiDurum(it) : 'sicak';
      if (m.tur === 'elestirmen' && du !== 'sicak') m.bozuk = true;
      const oran = Math.max(0, m.sabir / m.max);
      const carpan = 1 + Math.min(this.combo, 10) * 0.1;
      let bahsis = ALL[s.t].fiyat * 0.5 * oran * carpan * (1 + this.up.dekor * 0.1);
      if (m.tur === 'acele') bahsis *= 1.5;
      let fiyat = ALL[s.t].fiyat;
      if (du === 'ilik') { bahsis *= 0.5; ilikSay++; }
      else if (du === 'soguk') { bahsis = 0; fiyat = Math.round(fiyat * 0.8); sogukSay++; }
      if (m.tur === 'gurme' && FOODS[s.t] && du !== 'soguk') { if (it.muk && du === 'sicak') { bahsis *= 1.5; gurmeIyi++; } else { bahsis = 0; gurmeKotu++; } }
      const muk = it.muk && du === 'sicak' ? Math.round(ALL[s.t].fiyat * 0.15) : 0;
      if (it.muk && du === 'sicak') { mukSay++; this.mukemmelSayi++; }
      kz += fiyat + Math.round(bahsis) + muk;
    }
    if (!verdi) { this.emit('msg', 'Uygun ürün yok'); this.emit('nofit'); return; }
    kz = Math.round(kz);
    if (sogukSay) { this.combo = 0; m.sabir = Math.max(1, m.sabir - 0.35 * m.max); this.emit('soguk', { i, n: sogukSay }); }
    else if (ilikSay) this.emit('ilik', { i });
    if (gurmeKotu) this.emit('gurme', { i, iyi: false }); else if (gurmeIyi) this.emit('gurme', { i, iyi: true });
    this.para += kz; this.kazanc += kz; this.save.stat.kazanc += kz; this.save.stat.mukemmel += mukSay;
    this.emit('coin', { i, kz, muk: mukSay });
    if (icSay) this.gorevIlerle('icecek', icSay);
    if (mukSay) this.gorevIlerle('muk', mukSay);
    if (m.sip.every(s => s.ok)) {
      this.musteri[i] = null;
      if (m.tur === 'elestirmen') {
        if (!m.bozuk) { const b = ELESTIRMEN.bonus; this.para += b; this.kazanc += b; this.save.stat.kazanc += b; this.save.stat.elestirmen++; this.emit('elestirmen', { i, iyi: true, b }); }
        else { this.combo = 0; this.emit('elestirmen', { i, iyi: false, b: 0 }); }
      }
      this.combo++; this.servisSayi++; this.save.stat.servis++;
      if (this.combo > this.save.stat.kombo) this.save.stat.kombo = this.combo;
      this.gorevIlerle('servis', 1); this.gorevIlerle('kombo', this.combo);
      this.ghosts.push({ i, look: m.look, mood: 'mutlu', t: 0.7, maks: 0.7 });
      this.emit('serve', { i, combo: this.combo });
    } else {
      this.emit('partial', { i });
    }
    this.basarimKontrol();
  }

  // ---- zaman ----
  update(dt) {
    if (this.faz !== 'oyun') return;
    this.t += dt;
    this.sure -= dt;
    for (const k in this.cd) if (this.cd[k] > 0) this.cd[k] -= dt;
    // müşteri üretimi (son 6 sn yeni müşteri yok; son 20 sn "yoğun saat")
    this.spawn -= dt;
    if (this.spawn <= 0 && this.sure > 6) {
      this.musteriEkle();
      const taban = Math.max(2.8, 6.2 - this.gun * 0.12);
      const yogun = this.sure < 20 ? 0.7 : 1;
      this.spawn = (taban + this.rng() * 2) * yogun * OLAYLAR[this.olay].spawn;
    }
    for (let i = 0; i < SLOT; i++) {
      const m = this.musteri[i]; if (!m) continue;
      m.yas += dt; m.sabir -= dt;
      if (m.sabir <= 0) {
        this.musteri[i] = null; this.kacan++; this.combo = 0;
        this.ghosts.push({ i, look: m.look, mood: 'kizgin', t: 0.8, maks: 0.8 });
        this.emit('leave', { i });
      }
    }
    for (let j = 0; j < this.firin.length; j++) {
      const f = this.firin[j]; if (!f) continue;
      f.sure += dt;
      const pis = this.piste(f.t);
      if (this.up.cirak > 0 && f.sure >= pis + CIRAK_GECIKME[this.up.cirak - 1] && f.sure < pis + YANMA && this.tepsi.length < this.tepsiKap()) {
        this.tepsi.push({ t: f.t, muk: false, isi: 1 }); this.firin[j] = null; this.emit('cirak', { j, k: f.t }); continue;
      }
      if (!f.hazirOldu && f.sure >= pis) { f.hazirOldu = true; this.emit('ready', { j }); }
      if (!f.yandi && f.sure >= pis + YANMA) { f.yandi = true; this.emit('burn', { j }); }
    }
    if (this.soguyor()) { const d = dt / this.soguSure(); for (const it of this.tepsi) if (FOODS[it.t]) it.isi = Math.max(0, this.isi(it) - d); }
    if (this.prep && this.prep.hazir) this.yerlestir();
    for (const g of this.ghosts) g.t -= dt;
    this.ghosts = this.ghosts.filter(g => g.t > 0);
    if (this.sure <= 0) {
      // süre dolunca yeni müşteri gelmez; içerideki müşteriler servis edilince (ya da sabırları bitince) gün biter
      if (this.musteri.some(mm => mm) && this.kapanis < 45) { this.sure = 0; this.kapanis += dt; return; }
      const oran = this.kazanc / this.hedef();
      // hedefe yakınsa (ve bugün hakkı varsa) reklamla süre uzatma teklifi: oyun 'teklif' fazında bekler
      if (this.ekSureHak && this.reklamSerbest() && oran >= 0.6 && oran < 1) { this.faz = 'teklif'; this.emit('teklif', { oran }); }
      else this.bitir();
    }
  }
  // İlk iki günde hiç reklam teklifi yok (ilk oturumda reklam, 1. gün tutmayı bozar)
  reklamSerbest() { return this.save.enGun >= 3; }
  // Teklif kabul edildi (ödüllü reklam izlendi): +20 sn
  ekSure() {
    if (this.faz !== 'teklif') return false;
    this.ekSureHak = false; this.sure = 20; this.kapanis = 0; this.faz = 'oyun';
    this.save.reklam.odullu++; this.emit('eksure'); this.kaydet();
    return true;
  }
  teklifReddet() { if (this.faz !== 'teklif') return; this.ekSureHak = false; this.bitir(); }
  // Gün başı bedava güç (ödüllü reklam karşılığı); gün başına bir kez
  gunBasiGucTuru() { // belirsiz "sürpriz" yerine ne alınacağı önceden bellidir: stoğu az olan
    if (this.gunBasiBedava || !this.reklamSerbest()) return null;
    const a = this.save.guc.ikram, u = this.save.guc.usta;
    if (a >= GUCLER.ikram.maks && u >= GUCLER.usta.maks) return null;
    return (a <= u && a < GUCLER.ikram.maks) || u >= GUCLER.usta.maks ? 'ikram' : 'usta';
  }
  gunBasiGuc() {
    const k = this.gunBasiGucTuru(); if (!k) return null;
    this.gunBasiBedava = true; this.save.guc[k]++; this.save.reklam.odullu++;
    this.emit('guc_hediye', { k }); this.kaydet();
    return k;
  }

  bitir() {
    this.faz = 'gunsonu';
    const h = this.hedef(), oran = this.kazanc / h;
    const yildiz = oran >= 1.9 ? 3 : oran >= 1.4 ? 2 : oran >= 1 ? 1 : 0;
    this.sonuc = { kazanc: this.kazanc, hedef: h, yildiz, gecti: yildiz >= 1, kacan: this.kacan,
                   servis: this.servisSayi, mukemmel: this.mukemmelSayi, reklamAlindi: false };
    if (!this.sonuc.gecti) this.save.basarisiz[this.gun] = (this.save.basarisiz[this.gun] || 0) + 1;
    else delete this.save.basarisiz[this.gun];
    if (this.sonuc.gecti) {
      const eski = this.save.yildiz[this.gun] || 0;
      if (yildiz > eski) this.save.yildiz[this.gun] = yildiz;
    }
    this.gorevIlerle('kazanc', this.kazanc); this.gorevIlerle('yildiz', yildiz);
    if (yildiz === 3) this.save.stat.ucyildiz++;
    if (this.sonuc.gecti && this.gun >= 5 && this.kacan === 0) this.save.stat.temiz++;
    this.basarimKontrol();
    this.emit('dayend', this.sonuc);
    this.kaydet();
  }
  // Ödüllü reklam (demo): gün kazancını bir kez daha ekler. Gerçek sürümde SDK çağrısı olacak.
  reklamOdulu() {
    if (!this.sonuc || this.sonuc.reklamAlindi) return;
    this.sonuc.reklamAlindi = true; this.save.reklam.odullu++;
    this.para += this.kazanc;
    this.emit('coin', { i: -1, kz: this.kazanc, muk: 0 });
    this.kaydet();
  }

  // ---- başarımlar ----
  basarimKontrol() {
    const s = Object.assign({}, this.save, { up: this.up });
    const yeni = [];
    for (const b of BASARIMLAR) {
      if (this.save.basarim[b.id]) continue;
      const [n, h] = b.hedef(s);
      if (n >= h) { this.save.basarim[b.id] = true; this.para += b.odul; yeni.push(b); this.emit('basarim', { b }); }
    }
    return yeni;
  }
  basarimIlerleme(b) { const s = Object.assign({}, this.save, { up: this.up }); const [n, h] = b.hedef(s); return [Math.min(n, h), h]; }

  // ---- günlük görevler ----
  gorevHazirla(bugun) {
    if (this.save.gorev.tarih === bugun && this.save.gorev.liste.length) return this.save.gorev.liste;
    let h = 2166136261; for (const ch of bugun) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const r = mulberry32(h >>> 0), seviye = Math.min(2, Math.floor((this.save.enGun - 1) / 6));
    const havuz = GOREVLER.slice(), liste = [];
    for (let i = 0; i < 3; i++) {
      const g = havuz.splice(Math.floor(r() * havuz.length), 1)[0];
      liste.push({ id: g.id, hedef: g.hedefler[seviye], odul: GOREV_ODUL[i] * (1 + seviye * 0.5), n: 0, alindi: false });
    }
    this.save.gorev = { tarih: bugun, liste };
    return liste;
  }
  gorevIlerle(id, n) {
    if (!this.bugun) return;
    const liste = this.gorevHazirla(this.bugun), tanim = GOREVLER.find(x => x.id === id);
    for (const g of liste) {
      if (g.id !== id) continue;
      const onceki = g.n;
      g.n = tanim.mod === 'maks' ? Math.max(g.n, n) : g.n + n;
      if (onceki < g.hedef && g.n >= g.hedef) this.emit('gorev', { id, metin: tanim.metin(g.hedef), odul: Math.round(g.odul) });
    }
  }
  gorevAl(i) {
    const g = this.save.gorev.liste[i];
    if (!g || g.alindi || g.n < g.hedef) return 0;
    g.alindi = true; const o = Math.round(g.odul); this.para += o; this.emit('odul', { miktar: o }); this.kaydet();
    return o;
  }
  gorevBekleyen() { return this.save.gorev.liste.filter(g => !g.alindi && g.n >= g.hedef).length; }

  // ---- dekor koleksiyonu ----
  dekorAl(id) {
    const d = DEKORLAR.find(x => x.id === id);
    if (!d || this.save.dekorlar[id] || this.para < d.fiyat) return false;
    this.para -= d.fiyat; this.save.dekorlar[id] = true; this.emit('buy', { k: id });
    this.basarimKontrol(); this.kaydet(); return true;
  }
  dekorSayisi() { return Object.keys(this.save.dekorlar).filter(k => this.save.dekorlar[k]).length; }

  // ---- mağaza (ödeme sağlayıcısı main.js/IAP tarafından çağırır) ----
  satinAlindi(urun) {
    if (urun === 'reklamsiz') { this.save.reklamsiz = true; }
    else if (urun === 'baslangic') {
      if (this.save.baslangic) return false;
      this.save.baslangic = true; this.para += URUNLER.baslangic.para;
      for (const k in GUCLER) this.save.guc[k] = Math.min(GUCLER[k].maks, this.save.guc[k] + URUNLER.baslangic.guc);
    } else return false;
    this.emit('buy', { k: urun }); this.kaydet(); return true;
  }
  baslangicSunulur() { return !this.save.baslangic && this.save.enGun >= 3 && this.save.enGun <= 14; } // erken sunmak dönüşümü düşürür
  reklamsizSunulur() { return !this.save.reklamsiz && this.save.enGun >= 4; }

  // ---- günlük ödül ----  (bugun: 'YYYY-MM-DD' yerel tarih)
  gunlukOdul(bugun) {
    if (this.save.sonOdul === bugun) return { hazir: false, seri: this.save.seri, miktar: 0 };
    const dun = new Date(bugun + 'T12:00:00Z'); dun.setUTCDate(dun.getUTCDate() - 1);
    const dunStr = dun.toISOString().slice(0, 10);
    const seri = this.save.sonOdul === dunStr ? this.save.seri + 1 : 1;
    return { hazir: true, seri, miktar: 100 + 50 * Math.min(seri - 1, 6) };
  }
  gunlukOdulAl(bugun, ikiKat) {
    const o = this.gunlukOdul(bugun); if (!o.hazir) return 0;
    if (ikiKat) { o.miktar *= 2; this.save.reklam.odullu++; }
    this.para += o.miktar; this.save.sonOdul = bugun; this.save.seri = o.seri;
    this.emit('odul', o); this.kaydet();
    return o.miktar;
  }

  // ---- güçlendiriciler ----
  gucFiyat(k) { return this.save.guc[k] >= GUCLER[k].maks ? null : GUCLER[k].fiyat; }
  gucAl(k) {
    const f = this.gucFiyat(k); if (f === null || this.para < f) return false;
    this.para -= f; this.save.guc[k]++; this.emit('buy', { k }); this.kaydet(); return true;
  }
  gucKullan(k) {
    if (this.faz !== 'oyun' || !GUCLER[k]) return false;
    if (this.save.guc[k] <= 0) { this.emit('msg', 'Dükkândan alabilirsin'); this.emit('nofit'); return false; }
    if (k === 'ikram') {
      if (!this.musteri.some(m => m)) { this.emit('msg', 'Müşteri yok'); this.emit('nofit'); return false; }
      for (const m of this.musteri) if (m) m.sabir = Math.min(m.max, m.sabir + 10);
    } else { this.ustaKalan += 3; }
    this.save.guc[k]--; this.emit('guc', { k }); this.kaydet();
    return true;
  }

  // ---- gün sonu dükkân ----
  upFiyat(k) { const n = this.up[k]; return n >= UPS[k].maks ? null : UPS[k].fiyat(n); }
  upAl(k) {
    const f = this.upFiyat(k);
    if (f === null || this.para < f) return false;
    this.para -= f; this.up[k]++;
    this.emit('buy', { k });
    this.basarimKontrol();
    this.kaydet();
    return true;
  }
  sonrakiGun() {
    if (this.faz !== 'gunsonu') return;
    if (this.sonuc && this.sonuc.gecti) {
      this.gun++;
      if (this.gun > this.save.enGun) this.save.enGun = this.gun;
    }
    this.basarimKontrol();
    this.kaydet();
    this.startDay();
  }
  gunSec(g) { // eski bir güne geri dön (yıldız toplamak için)
    if (g < 1 || g > this.save.enGun) return;
    this.gun = g; this.kaydet(); this.startDay();
  }
  kaydet() {
    this.save.gun = this.gun; this.save.para = this.para; this.save.up = Object.assign({}, this.up);
    this.emit('save', this.save);
  }
}

G.Pide = { Game, FOODS, DRINKS, ALL, UPS, OLAYLAR, SOGUMA, DEKORLAR, ELESTIRMEN, CIRAK_GECIKME, GUCLER, BASARIMLAR, GOREVLER, URUNLER, gunOlayi, YANMA, MUKEMMEL, GUN_SURE, SLOT, hedef, yeniKayit, mulberry32 };
})(typeof window !== 'undefined' ? window : globalThis);
