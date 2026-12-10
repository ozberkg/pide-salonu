/* Pide Salonu - dil desteği (Türkçe / English / Deutsch / العربية).
   Kaynak metinler Türkçe kalır; İngilizce, çizim anında (txt/wrap) bu sözlükten alınır.
   Yeni bir metin eklenince buraya İngilizcesini de ekle. Eksikleri görmek için: PideI18n.eksik() */
(function (G) {
'use strict';
const KEY = 'pide_dil';
let dil = 'tr';
const eksikSet = new Set();
const LANGS = ['tr', 'en', 'de', 'ar'];
const DICT = {}, PATX = { de: [], ar: [] };   // de/ar sözlükleri js/i18n_de_ar.js içinde

function algila() {
  try { const s = localStorage.getItem(KEY); if (LANGS.indexOf(s) >= 0) return s; } catch (e) {}
  const n = ((typeof navigator !== 'undefined' && (navigator.language || (navigator.languages && navigator.languages[0]))) || 'tr').toLowerCase();
  for (const l of ['tr', 'de', 'ar']) if (n.indexOf(l) === 0) return l;
  return 'en';
}
dil = algila();

// ---- sabit metinler ----
const EN = {
  // oyun ekranı
  'FIRIN': 'OVEN', 'TEPSİ': 'TRAY', 'AL!': 'TAKE!', 'ÇÖP': 'TRASH', 'boş': 'empty', 'ılık': 'warm', 'SOĞUK • at': 'COLD • toss',
  'Seri yaparsan bahşiş artar': 'Serve in a row for bigger tips',
  'Yukarıdan bir ürün seç': 'Pick an item above',
  'Müşteri kızdı!': 'Customer angry!', 'Mükemmel!': 'Perfect!', 'Soğuk! Müşteri kızdı': 'Cold! Customer angry',
  'Ilık: bahşiş yarım': 'Warm: half tip', 'Eleştirmen memnun değil': 'Critic is not pleased',
  'Başarım': 'Achievement', 'Görev tamam': 'Quest done',
  '+20 saniye!': '+20 seconds!', 'İkram: +10 sn sabır': 'Treat: +10 s patience', 'Usta eli: 3 hamur': 'Pro hand: 3 doughs',
  'Önce açtığın hamuru bitir': 'Finish the dough you started', 'Fırın dolu!': 'Oven is full!', 'Yanmış! Çöpe': 'Burnt! Trashed',
  'Tepsi dolu': 'Tray is full', 'Daha pişmedi': 'Not baked yet', 'Uygun ürün yok': 'No matching item',
  'Dükkândan alabilirsin': 'Buy some in the shop', 'Müşteri yok': 'No customers',
  'Soğuyan ürüne dokun: çöpe atılır': 'Tap a cooled item to toss it',
  'Yeşil çerçeveli müşteriye dokun: ürünü servis et': 'Tap the green-framed customer to serve',
  'Fırında yeşil "AL!" yazan ürüne dokun': 'Tap the item marked green "TAKE!" in the oven',
  'Tezgâha dokunarak hamuru aç': 'Tap the counter to roll the dough',
  'Pişiyor... çubuk dolunca al, yanmasın': 'Baking... take it when the bar fills',
  'Müşterinin istediği ürüne dokunarak başla': 'Start by tapping what the customer wants',
  'ACELE': 'HURRY', 'GURME': 'GOURMET', 'ELEŞTİRMEN': 'CRITIC',
  // menü
  'PİDE': 'PIDE', 'OYNA': 'PLAY', 'YOLCULUK HARİTASI': 'JOURNEY MAP', 'Ayarlar': 'Settings',
  'DURAKLATILDI': 'PAUSED', 'Devam': 'Resume', 'Ana menü': 'Main menu', 'Menü': 'Menu',
  'Menüye çıkarsan bu günün ilerlemesi kaybolur': 'If you quit to the menu, today\'s progress is lost',
  'Kapat': 'Close', 'Tamam': 'OK', 'Vazgeç': 'Cancel',
  // başarımlar
  'BAŞARIMLAR': 'ACHIEVEMENTS',
  'İlk servis': 'First serve', 'Bir müşteriyi tam servis et': 'Fully serve one customer',
  'Çırak': 'Apprentice', 'Kalfa': 'Journeyman', 'Usta': 'Master',
  'Seri servis': 'Serving streak', 'Kıvamında': 'Just right', 'Yıldız avcısı': 'Star hunter',
  'Kimse küsmedi': 'Nobody left upset', 'Gün 5+: hiç müşteri kaçırmadan bitir': 'Day 5+: finish without losing a customer',
  'Konya yolcusu': 'Konya traveler', 'Karadeniz\'e ulaştın': 'You reached the Black Sea',
  'Hatırı sayılır esnaf': 'Respected tradesman', 'Lezzet bilirkişisi': 'Taste expert',
  'Dükkân sahibi': 'Shop owner', 'Tüm dekor parçalarını al': 'Buy every decoration',
  'Tam donanım': 'Fully equipped', 'Tüm dükkân yükseltmelerini en üste çıkar': 'Max out every shop upgrade',
  // günlük ödül / görev
  'GÜNLÜK ÖDÜL': 'DAILY REWARD', 'Her gün gel, ödül büyüsün.': 'Come back daily to grow the reward.',
  'Kasana eklenir': 'Added to your cash', 'Ödülü al': 'Claim reward', 'Reklam izle: ödül 2 katı': 'Watch ad: double reward',
  'GÜNLÜK GÖREVLER': 'DAILY QUESTS', 'Her gün yenilenir. Ödülü kendin alırsın.': 'Renews daily. You claim the reward yourself.',
  'Alındı': 'Claimed', 'Devam ediyor': 'In progress',
  // gün sonu / dükkân
  'Hedef tutmadı': 'Goal missed', 'Kazandığın para kasada. Yükseltme al, tekrar dene.': 'Your earnings are in the till. Buy upgrades and retry.',
  'DÜKKÂN': 'SHOP', 'MAKS': 'MAX', 'Sonraki gün ▶': 'Next day ▶', 'Tekrar dene': 'Try again',
  'Reklam ödülü alındı': 'Ad reward claimed', 'Reklam izle (demo)': 'Watch ad (demo)', 'Reklam izle': 'Watch ad',
  // gün başı
  'YENİ: ÜRÜNLER SOĞUYOR!': 'NEW: FOOD GETS COLD!',
  'Tepsideki yemek zamanla ılır, sonra soğur. Soğuk ürün bahşiş vermez ve müşteriyi kızdırır. Soğuğa dokunarak atabilirsin. "Sıcak tutucu" soğumayı geciktirir.':
    'Food on the tray gets warm, then cold over time. Cold food earns no tip and angers the customer. Tap cold food to toss it. The "Warmer" slows cooling.',
  'YENİ: YEMEK ELEŞTİRMENİ!': 'NEW: FOOD CRITIC!',
  'Hedef kazanç': 'Earnings goal', 'YENİ AÇILDI!': 'JUST UNLOCKED!',
  'Müşterinin istediği ürüne dokun': 'Tap what the customer wants', 'Yeşil çerçeveli müşteriye dokun: servis et': 'Tap the green-framed customer to serve',
  'Fırında pişince "AL!" yazan ürüne dokun': 'When baked, tap the item marked "TAKE!"',
  'Yakma, bekletme, bahşişi kap!': 'Don\'t burn it, don\'t keep them waiting, grab the tip!',
  'bedava güçlendirici': 'free booster', 'Bedava güç eklendi': 'Free booster added', 'BAŞLA': 'START',
  // nasıl oynanır
  'NASIL OYNANIR': 'HOW TO PLAY',
  'Müşteri siparişini kafasının altında gösterir. İstediği ürüne dokun.': 'The customer shows the order below their head. Tap the item they want.',
  'Hamuru açmak için tezgâha dokun. Açılınca ürün fırına girer.': 'Tap the counter to roll the dough. Once rolled, it goes into the oven.',
  'Çubuk dolunca "AL!" yazar. Hemen al: ilk saniyeler mükemmel, bonus verir. Bekletirsen yanar.': 'When the bar fills it says "TAKE!". Take it right away: the first seconds are perfect and give a bonus. Wait too long and it burns.',
  'Ürün tepsiye gelir. Yeşil çerçeveli müşteriye dokunarak servis et.': 'The item lands on the tray. Tap the green-framed customer to serve.',
  'İçecekleri doğrudan içecek düğmesinden al.': 'Take drinks straight from the drink button.',
  'Tepsideki yemek zamanla ılır ve soğur. Soğuk ürün bahşiş vermez, müşteriyi kızdırır. Soğuğa dokunarak at.': 'Food on the tray cools down over time. Cold food earns no tip and angers the customer. Tap cold food to toss it.',
  'Seri servis yaparsan bahşiş artar.': 'Serve in a row for bigger tips.',
  'Hedefi geçince yıldız ve para kazanır, dükkânı yükseltirsin.': 'Beat the goal to earn stars and cash, then upgrade your shop.',
  // dekor
  'DEKOR KOLEKSİYONU': 'DECOR COLLECTION', 'Rafında': 'On your shelf', 'Yalnızca görünüm': 'Looks only',
  'Çaydanlık': 'Teapot', 'Çiçeklik': 'Flower pot', 'Şehir tablosu': 'City painting', 'Asma fener': 'Hanging lantern',
  'El dokuma kilim': 'Handwoven kilim', 'Duvar saati': 'Wall clock', 'Bakır tepsi': 'Copper tray', 'Altın tabela': 'Golden sign',
  // ayarlar
  'AYARLAR': 'SETTINGS', 'Ses': 'Sound', 'Müzik': 'Music', 'Titreşim': 'Vibration', 'Açık': 'On', 'Kapalı': 'Off',
  'KAYIT YEDEĞİ': 'SAVE BACKUP', 'Kodu kopyala': 'Copy code', 'Kodu yükle': 'Load code',
  'Telefon değiştirirsen ya da uygulamayı silmeden önce kodu kopyalayıp bir yere kaydet; yeni cihazda "Kodu yükle" ile ilerlemeni geri al.':
    'Before changing phones or deleting the app, copy the code and save it somewhere; on the new device use "Load code" to restore your progress.',
  'Kod üretilemedi': 'Could not create code', 'Kod panoya kopyalandı': 'Code copied to clipboard', 'Kayıt yüklendi': 'Save loaded',
  'Geçersiz kod': 'Invalid code', 'Sıfırlandı': 'Reset done', 'Emin misin? Tekrar dokun': 'Sure? Tap again', 'Tüm ilerlemeyi sıfırla': 'Reset all progress',
  'Kodu kopyala:': 'Copy the code:', 'Kayıt kodunu yapıştır:': 'Paste your save code:',
  // harita
  'YOLCULUK': 'JOURNEY', 'Yeni şehre vardın!': 'You reached a new city!', 'Karadeniz': 'Black Sea', 'Akdeniz': 'Mediterranean',
  'Bu şehirde açılanlar': 'Unlocked in this city', 'Devam ▶': 'Continue ▶',
  'Yeni içerik yok; hedefler artmaya devam eder.': 'No new content; goals keep rising.',
  'Yeni içerik yok; hedefler artar, şehir turu tekrarlanır.': 'No new content; goals rise and the city tour repeats.',
  'Güçlendiriciler': 'Boosters', 'Acele müşteriler': 'Hurried customers', 'Gurme müşteriler': 'Gourmet customers',
  'Ürünler soğuyor': 'Food gets cold', 'Yemek eleştirmeni': 'Food critic',
  // reklam / paket / teklif
  'DEMO REKLAM': 'DEMO AD', 'DEMO GEÇİŞ REKLAMI': 'DEMO INTERSTITIAL AD',
  'Gerçek sürümde burada ödüllü video oynar': 'In the real version a rewarded video plays here',
  'Gerçek sürümde burada geçiş reklamı olur': 'In the real version an interstitial ad shows here',
  'Kapatırsan ödül yok': 'Close it and you get no reward',
  'Hedefe ramak kaldı!': 'So close to the goal!', 'Reklam izle: +20 sn': 'Watch ad: +20 s',
  'BAŞLANGIÇ PAKETİ': 'STARTER PACK', 'Dükkânını hızlandır': 'Speed up your shop', '3 İkram': '3 Treats', '+10 sn sabır': '+10 s patience',
  '3 Usta eli': '3 Pro hand', 'hamur otomatik': 'dough rolls itself', 'Şimdi değil': 'Not now',
  'Geçiş reklamları kapanır. Ödüllü reklamlar isteğe bağlı kalır.': 'Interstitial ads are removed. Rewarded ads stay optional.',
  // oyun verisi
  'Kaşarlı Pide': 'Cheese Pide', 'Kaşarlı': 'Cheese', 'Kıymalı Pide': 'Minced Meat Pide', 'Kıymalı': 'Minced',
  'Karışık Pide': 'Mixed Pide', 'Karışık': 'Mixed', 'Kuşbaşılı Pide': 'Diced Meat Pide', 'Kuşbaşılı': 'Diced', 'Çay': 'Tea',
  'Sakin gün': 'Quiet day', 'Öğle kalabalığı': 'Lunch rush', 'Müşteriler çok daha sık geliyor': 'Customers arrive much more often',
  'Yağmurlu gün': 'Rainy day', 'Az müşteri var ama sabırlılar': 'Fewer customers, but patient ones', 'Maç akşamı': 'Match night', 'Herkes içecek istiyor': 'Everyone wants a drink',
  'Fırın gözü': 'Oven slot', 'Aynı anda daha fazla ürün pişir': 'Bake more items at once',
  'Odun ateşi': 'Wood fire', 'Pişme süresi -%10': 'Baking time -10%',
  'İkram çayı': 'Complimentary tea', 'Müşteri sabrı +5 sn': 'Customer patience +5 s',
  'Usta merdane': 'Master rolling pin', 'Hamur açmada 1 dokunuş az': '1 fewer tap to roll dough',
  'Geniş tepsi': 'Wide tray', 'Tepsiye +1 ürün sığar': 'Tray fits +1 item',
  'Servis eğitimi': 'Service training', 'Bahşiş +%10': 'Tips +10%',
  'Sıcak tutucu': 'Warmer', 'Ürünler %35 daha geç soğur': 'Food cools 35% slower',
  'Fırın çırağı': 'Oven apprentice', 'Pişen ürünü yanmadan tepsiye alır': 'Moves baked items to the tray before they burn',
  'İkram': 'Treat', 'Tüm müşterilere +10 sn sabır': '+10 s patience for all customers',
  'Usta eli': 'Pro hand', 'Sıradaki 3 hamur dokunmadan açılır': 'Next 3 doughs roll themselves',
  'Reklamsız': 'No ads', 'Başlangıç paketi': 'Starter pack'
};
// çevirisi aynı kalan özel adlar (eksik raporuna girmesin)
const AYNI = ['Türkçe', 'English', 'Deutsch', 'العربية', 'Lahmacun', 'Ayran', 'Şalgam', 'Etli Ekmek', 'SALONU', 'Lahmacun & Pide', 'Bursa', 'Konya', 'Samsun', 'Gaziantep', 'Trabzon',
  'BURSA', 'KONYA', 'SAMSUN', 'GAZIANTEP', 'TRABZON', 'Dil: Türkçe  ▸  English', 'Language: English  ▸  Türkçe', 'DEMO', 'Pide Salonu'];

const N = '(\\d+)';
// ---- değişken içerikli metinler: [regex, üretici] ----
const PAT = [
  [/^GÜN (\d+)$/, m => 'DAY ' + m[1]],
  [/^Gün (\d+)$/, m => 'Day ' + m[1]],
  [/^Gün (\d+)'de açılır$/, m => 'Opens on day ' + m[1]],
  [/^Gün (\d+) tamam!$/, m => 'Day ' + m[1] + ' complete!'],
  [/^DEVAM — Gün (\d+)$/, m => 'CONTINUE — Day ' + m[1]],
  [/^Hedef ₺(\d+)$/, m => 'Goal ₺' + m[1]],
  [/^Bugün ₺(\d+)$/, m => 'Today ₺' + m[1]],
  [/^KOMBO x(\d+) • bahşiş \+%(\d+)$/, m => 'COMBO x' + m[1] + ' • tip +' + m[2] + '%'],
  [/^Eleştirmen memnun! \+₺(\d+)$/, m => 'Critic is pleased! +₺' + m[1]],
  [/^(.+) hazır — fırın boşalınca girer$/, (m, T) => T(m[1]) + ' ready — goes in when the oven frees up'],
  [/^(.+): dokunarak aç  (\d+)\/(\d+)$/, (m, T) => T(m[1]) + ': tap to roll  ' + m[2] + '/' + m[3]],
  [/^(.+): (Açık|Kapalı)$/, (m, T) => T(m[1]) + ': ' + T(m[2])],
  [/^(.+) • Gün (\d+) • Yıldız (\d+)$/, (m, T) => T(m[1]) + ' • Day ' + m[2] + ' • Stars ' + m[3]],
  [/^Reklamsız  (.*)$/, m => 'No ads  ' + m[1]],
  [/^Satın al  (.*)$/, m => 'Buy  ' + m[1]],
  [/^(\d+) \/ (\d+) kazanıldı$/, m => m[1] + ' / ' + m[2] + ' earned'],
  [/^(\d+)\. gün üst üste! Seriyi bozma\.$/, m => 'Day ' + m[1] + ' in a row! Keep the streak going.'],
  [/^\+₺(\d+) kasana eklenir$/, m => '+₺' + m[1] + ' added to your cash'],
  [/^\+₺(\d+) ödül$/, m => '+₺' + m[1] + ' reward'],
  [/^Kazanç ₺(\d+)   Hedef ₺(\d+)$/, m => 'Earned ₺' + m[1] + '   Goal ₺' + m[2]],
  [/^Servis (\d+)  •  Giden (\d+)  •  Mükemmel (\d+)$/, m => 'Served ' + m[1] + '  •  Left ' + m[2] + '  •  Perfect ' + m[3]],
  [/^Kasa  ₺(\d+)$/, m => 'Cash  ₺' + m[1]],
  [/^Elde: (\d+)\/(\d+)$/, m => 'Owned: ' + m[1] + '/' + m[2]],
  [/^Kazancın 2 katı: \+₺(\d+)$/, m => 'Double earnings: +₺' + m[1]],
  [/^Altın rozetli eleştirmen iki yemek ister\. Hepsini sıcak servis edersen \+₺(\d+) kazanırsın\. Ilık ya da soğuk servis edersen bahşiş vermez\.$/,
    m => 'The critic with the gold badge orders two dishes. Serve them all hot and you earn +₺' + m[1] + '. Serve warm or cold and there is no tip.'],
  [/^Yardım: müşteriler %(\d+) daha sabırlı$/, m => 'Help: customers are ' + m[1] + '% more patient'],
  [/^Reklam izle: \+1 (.+)$/, (m, T) => 'Watch ad: +1 ' + T(m[1])],
  [/^Yeni şehir: (.+)!$/, m => 'New city: ' + m[1] + '!'],
  [/^(\d+) müşteri servis et$/, m => 'Serve ' + m[1] + ' customers'],
  [/^(\d+) ürünü mükemmel kıvamda al$/, m => 'Take ' + m[1] + ' items at perfect doneness'],
  [/^Üst üste (\d+) müşteri servis et$/, m => 'Serve ' + m[1] + ' customers in a row'],
  [/^(\d+) içecek servis et$/, m => 'Serve ' + m[1] + ' drinks'],
  [/^Tek günde ₺(\d+) kazan$/, m => 'Earn ₺' + m[1] + ' in a single day'],
  [/^Bir günü (\d+) yıldızla bitir$/, m => 'Finish a day with ' + m[1] + ' stars'],
  [/^(\d+) müşteriyi aksatmadan servis et$/, m => 'Serve ' + m[1] + ' customers without a miss'],
  [/^(\d+) günü 3 yıldızla bitir$/, m => 'Finish ' + m[1] + ' days with 3 stars'],
  [/^Gün (\d+)'(?:e|ye|a|ya) ulaş$/, m => 'Reach day ' + m[1]],
  [/^Toplam ₺(\d+) kazan$/, m => 'Earn ₺' + m[1] + ' in total'],
  [/^(\d+) yemek eleştirmenini memnun et$/, m => 'Please ' + m[1] + ' food critics'],
  [/^Başarım: (.+)$/, (m, T) => 'Achievement: ' + T(m[1])],
  [/^Görev tamam: (.+)$/, (m, T) => 'Quest done: ' + T(m[1])],
  [/^Dükkânım  (\d+)\/(\d+)$/, m => 'My shop  ' + m[1] + '/' + m[2]],
  [/^Güç vermez; dükkânını güzelleştirir\. (\d+)\/(\d+)$/, m => 'No power-ups; just makes your shop prettier. ' + m[1] + '/' + m[2]],
  [/^(\d+) hamur$/, m => m[1] + ' dough'],
  [/^(\d+) adet$/, m => m[1] + ' left'],
  [/^Tur (\d+)  •  Toplam yıldız (\d+)$/, m => 'Tour ' + m[1] + '  •  Total stars ' + m[2]],
  [/^(.+)  •  Gün (\d+)–(\d+)$/, m => m[1] + '  •  Days ' + m[2] + '–' + m[3]],
  [/^(\d+)\/(\d+) gün geçildi  •  (\d+)\/(\d+) yıldız$/, m => m[1] + '/' + m[2] + ' days cleared  •  ' + m[3] + '/' + m[4] + ' stars'],
  [/^Henüz varmadın: gün (\d+)'(?:e|ye|a|ya) ulaş$/, m => 'Not there yet: reach day ' + m[1]],
  [/^Hedefe ₺(\d+) kaldı\. 20 saniye ek süreyle geçebilirsin\.$/, m => '₺' + m[1] + ' to the goal. You can make it with 20 extra seconds.'],
  [/^(.+) \((₺\d+)\)$/, (m, T) => T(m[1]) + ' (' + m[2] + ')']
];

function cevir(s) {
  if (dil === 'tr' || typeof s !== 'string' || !s) return s;
  const D = DICT[dil] || EN;
  if (Object.prototype.hasOwnProperty.call(D, s)) return D[s];
  if (dil === 'en') { for (let i = 0; i < PAT.length; i++) { const m = PAT[i][0].exec(s); if (m) return PAT[i][1](m, cevir); } }
  else { const X = PATX[dil] || []; for (let i = 0; i < X.length; i++) { const m = X[i][0].exec(s); if (m) return X[i][1].replace(/([$@])(\d)/g, (z, k, n) => k === '$' ? m[n] : cevir(m[n])); } }
  if (/[A-Za-zÇĞİÖŞÜçğıöşü]{3,}/.test(s) && AYNI.indexOf(s) < 0) eksikSet.add(s);
  return s;
}
// Çok satırlı yazı: bilinen paragrafı bütün çevirir; yoksa olduğu gibi bırakır.
G.PideI18n = {
  T: cevir,
  dil: () => dil,
  diller: LANGS,
  secildi() { try { return !!localStorage.getItem(KEY); } catch (e) { return true; } },
  ayarla(d) { if (LANGS.indexOf(d) < 0) return; dil = d; try { localStorage.setItem(KEY, d); } catch (e) {} if (typeof document !== 'undefined') document.documentElement.lang = d; },
  degistir() { this.ayarla(LANGS[(LANGS.indexOf(dil) + 1) % LANGS.length]); },
  rtl: () => dil === 'ar',
  eksik: () => Array.from(eksikSet),
  eksikSifirla: () => eksikSet.clear(),
  EN, PAT, DICT, PATX, AYNI
};
DICT.en = EN; DICT.de = {}; DICT.ar = {};
if (typeof document !== 'undefined') document.documentElement.lang = dil;
})(typeof window !== 'undefined' ? window : globalThis);
