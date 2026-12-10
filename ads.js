/* Pide Salonu - reklam entegrasyon noktası ve reklam kuralları.
   Oyun reklam gösterme kararını burada verir; gerçek SDK (AdMob/AppLovin) yalnızca `saglayici` işlevini doldurur.

   saglayici(tur, yer, cb):
     tur 'odullu' : reklam bitince cb(true) (ödül ver), kapatılır/yüklenemezse cb(false)
     tur 'gecis'  : reklam kapanınca cb()
   yer: 'gunsonu_2x' | 'eksure' | 'gunluk_2x' | 'bedava_guc' | 'gunsonu'
   saglayici yoksa reklam gösterilmez ve ödül verilmez (cb(false)).

   Kurallar (araştırma: STRATEJI_NOTLARI.md):
   - Ödüllü reklam her zaman isteğe bağlıdır ve ödül düğmede açıkça yazar.
   - Geçiş reklamı yalnızca gün sonu -> sonraki gün geçişinde (doğal mola) gösterilir; oyun başı ve oyun ortası YOK.
   - Aralık, oturum sınırı ve ilk reklam gecikmesi uygulanır; reklamsız satın alanda hiç gösterilmez.
   - Google Play: kapatılamayan (15 sn sonrası) geçiş reklamı yasak; saglayici bunu sağlamalıdır. */
(function (G) {
'use strict';
const cfg = {
  odulluAktif: true,
  gecisAktif: false,          // varsayılan KAPALI: sabah karar ver (bkz. STRATEJI_NOTLARI.md)
  gecisHerGun: 3,             // her 3 günde bir gün sonu
  gecisMinGun: 4,             // 4. günden önce asla
  minAralikMs: 90 * 1000,     // iki geçiş reklamı arası en az 90 sn
  ilkReklamGecikmeMs: 3 * 60 * 1000, // oturumun ilk 3 dakikasında geçiş reklamı yok
  oturumUst: 3                // oturum başına en çok 3 geçiş reklamı
};
const PideAds = {
  cfg, saglayici: null, say: { odullu: 0, gecis: 0 },
  oturumBasi: Date.now(), sonGecis: 0,
  odullu(yer, cb) {
    if (!cfg.odulluAktif || !this.saglayici) { cb(false); return; }
    this.say.odullu++;
    this.saglayici('odullu', yer, ok => cb(!!ok));
  },
  gecisGerekli(gun, reklamsiz, simdi) {
    if (!cfg.gecisAktif || reklamsiz) return false;
    if (gun < cfg.gecisMinGun || gun % cfg.gecisHerGun !== 0) return false;
    simdi = simdi === undefined ? Date.now() : simdi;
    if (simdi - this.oturumBasi < cfg.ilkReklamGecikmeMs) return false;
    if (this.say.gecis >= cfg.oturumUst) return false;
    if (this.sonGecis && simdi - this.sonGecis < cfg.minAralikMs) return false;
    return true;
  },
  gecis(gun, reklamsiz, cb) {
    if (!this.saglayici || !this.gecisGerekli(gun, reklamsiz)) { cb(); return; }
    this.say.gecis++; this.sonGecis = Date.now();
    this.saglayici('gecis', 'gunsonu', () => cb());
  }
};
G.PideAds = PideAds;
})(typeof window !== 'undefined' ? window : globalThis);
