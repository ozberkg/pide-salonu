/* Pide Salonu - sonradan eklenen metinlerin çevirileri (EN / DE / AR). Anahtar = Türkçe kaynak metin.
   Yeni metin eklerken buraya üç dili birden ekle. */
(function (G) {
'use strict';
const I = G.PideI18n;
function ekle(dil, nesne) { Object.keys(nesne).forEach(k => { I.DICT[dil][k] = nesne[k]; }); }
I.AYNI.push('Dil / Language', 'Sprache / اللغة');

ekle('en', {
  'Önce tepsiden bir ürün seç': 'Pick an item from the tray first', 'Yanlış ürün!': 'Wrong item!',
  'Tepsideki ürüne dokun, sonra müşteriye': 'Tap a tray item, then a customer',
  'Soğuyan ürünü seç, Çöpe at': 'Select the cooled item, then Toss', 'Çöpe at': 'Toss', 'SOĞUK': 'COLD',
  'Tepsiden ürünü seç, müşteriye dokun': 'Pick the tray item, tap the customer',
  'Ürün tepsiye gelir. Tepsideki ürünlere dokunarak seç (birden fazlasını seçebilirsin), sonra onları isteyen müşteriye dokun. Yanlış ürün verirsen müşteri kızıp gider.':
    'The item lands on the tray. Tap items to select them (you can pick several), then tap the customer who ordered them. Give the wrong item and the customer storms off.',
  'Tepsideki yemek zamanla ılır ve soğur. Soğuk ürün bahşiş vermez, müşteriyi kızdırır. Soğuk ürünü seçip "Çöpe at"a bas.':
    'Food on the tray cools down over time. Cold food earns no tip and angers the customer. Select cold food and press "Toss".',
  'Tepsideki yemek zamanla ılır, sonra soğur. Soğuk ürün bahşiş vermez ve müşteriyi kızdırır. Soğuk ürünü seçip çöpe atabilirsin. "Sıcak tutucu" soğumayı geciktirir.':
    'Food on the tray gets warm, then cold over time. Cold food earns no tip and angers the customer. Select cold food to toss it. The "Warmer" slows cooling.',
  'Yemek soğuk!': 'Food is cold!', 'Eleştirmen: Yemek soğuk!': 'Critic: The food is cold!', 'Eleştirmen: Bu sipariş değil!': 'Critic: That is not my order!',
  'Gurme bayıldı!': 'The gourmet loved it!', 'Fazla pişmiş!': 'Overcooked!', 'Çiğ çıkardın! Ürün boşa gitti': 'Pulled out raw! Item wasted',
  'Son siparişler': 'Last orders', 'DÜKKÂNIM': 'MY SHOP', 'Yükseltme ve dekor al  ▸': 'Buy upgrades and decor  ▸', 'Yükseltmeler': 'Upgrades', 'Dekor': 'Decor', 'Geri': 'Back', 'Yükseltmelerin': 'Your upgrades',
  'Başlamak için dokun': 'Tap to start', 'PİDE SALONU': 'PIDE SALONU'
});
ekle('de', {
  'Önce tepsiden bir ürün seç': 'Wähle zuerst ein Gericht vom Tablett', 'Yanlış ürün!': 'Falsches Gericht!',
  'Tepsideki ürüne dokun, sonra müşteriye': 'Tippe ein Gericht an, dann den Kunden',
  'Soğuyan ürünü seç, Çöpe at': 'Kaltes Essen wählen, dann „Weg“', 'Çöpe at': 'Wegwerfen', 'SOĞUK': 'KALT',
  'Tepsiden ürünü seç, müşteriye dokun': 'Gericht wählen, Kunden antippen',
  'Ürün tepsiye gelir. Tepsideki ürünlere dokunarak seç (birden fazlasını seçebilirsin), sonra onları isteyen müşteriye dokun. Yanlış ürün verirsen müşteri kızıp gider.':
    'Das Gericht landet auf dem Tablett. Tippe Gerichte an (auch mehrere), dann den Kunden, der sie bestellt hat. Falsches Gericht: Der Kunde geht wütend.',
  'Tepsideki yemek zamanla ılır ve soğur. Soğuk ürün bahşiş vermez, müşteriyi kızdırır. Soğuk ürünü seçip "Çöpe at"a bas.':
    'Essen auf dem Tablett kühlt mit der Zeit ab. Kaltes Essen bringt kein Trinkgeld und ärgert den Kunden. Wähle es aus und tippe auf „Wegwerfen“.',
  'Tepsideki yemek zamanla ılır, sonra soğur. Soğuk ürün bahşiş vermez ve müşteriyi kızdırır. Soğuk ürünü seçip çöpe atabilirsin. "Sıcak tutucu" soğumayı geciktirir.':
    'Essen auf dem Tablett wird mit der Zeit lauwarm, dann kalt. Kaltes Essen bringt kein Trinkgeld und ärgert den Kunden. Wähle es aus, um es wegzuwerfen. Der „Wärmer“ verzögert das Abkühlen.',
  'Yemek soğuk!': 'Essen ist kalt!', 'Eleştirmen: Yemek soğuk!': 'Kritiker: Essen ist kalt!', 'Eleştirmen: Bu sipariş değil!': 'Kritiker: Das habe ich nicht bestellt!',
  'Gurme bayıldı!': 'Der Gourmet ist begeistert!', 'Fazla pişmiş!': 'Zu lange gebacken!', 'Çiğ çıkardın! Ürün boşa gitti': 'Roh herausgeholt! Gericht verloren',
  'Son siparişler': 'Letzte Bestellungen', 'DÜKKÂNIM': 'MEIN LADEN', 'Yükseltme ve dekor al  ▸': 'Upgrades und Deko kaufen  ▸', 'Yükseltmeler': 'Upgrades', 'Dekor': 'Deko', 'Geri': 'Zurück', 'Yükseltmelerin': 'Deine Upgrades',
  'Başlamak için dokun': 'Zum Starten tippen', 'PİDE SALONU': 'PIDE SALONU'
});
ekle('ar', {
  'Önce tepsiden bir ürün seç': 'اختر طبقًا من الصينية أولًا', 'Yanlış ürün!': 'طبق خاطئ!',
  'Tepsideki ürüne dokun, sonra müşteriye': 'المس طبقًا في الصينية ثم الزبون',
  'Soğuyan ürünü seç, Çöpe at': 'اختر الطبق البارد ثم "ارمِ"', 'Çöpe at': 'ارمِ', 'SOĞUK': 'بارد',
  'Tepsiden ürünü seç, müşteriye dokun': 'اختر الطبق ثم المس الزبون',
  'Ürün tepsiye gelir. Tepsideki ürünlere dokunarak seç (birden fazlasını seçebilirsin), sonra onları isteyen müşteriye dokun. Yanlış ürün verirsen müşteri kızıp gider.':
    'يصل الطبق إلى الصينية. المس الأطباق لاختيارها (يمكنك اختيار أكثر من طبق) ثم المس الزبون الذي طلبها. إن أعطيت طبقًا خاطئًا يغضب الزبون ويغادر.',
  'Tepsideki yemek zamanla ılır ve soğur. Soğuk ürün bahşiş vermez, müşteriyi kızdırır. Soğuk ürünü seçip "Çöpe at"a bas.':
    'الطعام على الصينية يبرد مع الوقت. الطعام البارد لا يجلب بقشيشًا ويغضب الزبون. اخترْه ثم اضغط "ارمِ".',
  'Tepsideki yemek zamanla ılır, sonra soğur. Soğuk ürün bahşiş vermez ve müşteriyi kızdırır. Soğuk ürünü seçip çöpe atabilirsin. "Sıcak tutucu" soğumayı geciktirir.':
    'الطعام على الصينية يفتر مع الوقت ثم يبرد. الطعام البارد لا يجلب بقشيشًا ويغضب الزبون. اختر الطبق البارد لرميه. "المدفّئ" يؤخر التبريد.',
  'Yemek soğuk!': 'الطعام بارد!', 'Eleştirmen: Yemek soğuk!': 'الناقد: الطعام بارد!', 'Eleştirmen: Bu sipariş değil!': 'الناقد: هذا ليس طلبي!',
  'Gurme bayıldı!': 'الذواقة أُعجب بالطبق!', 'Fazla pişmiş!': 'مفرط النضج!', 'Çiğ çıkardın! Ürün boşa gitti': 'أخرجته نيئًا! ضاع الطبق',
  'Son siparişler': 'الطلبات الأخيرة', 'DÜKKÂNIM': 'متجري', 'Yükseltme ve dekor al  ▸': 'اشترِ تحسينات وديكور  ▸', 'Yükseltmeler': 'التحسينات', 'Dekor': 'الديكور', 'Geri': 'رجوع', 'Yükseltmelerin': 'تحسيناتك',
  'Başlamak için dokun': 'المس للبدء', 'PİDE SALONU': 'صالون بيدة'
});
// değişkenli metinler
I.PAT.push([/^Yeni tur: ([0-9]+)$/, m => 'New tour: ' + m[1]], [/^Hazır olunca ([0-9,]+) sn bekler, sonra tepsiye alır$/, m => 'Takes it to the tray after ' + m[1] + ' s']);
I.PATX.de.push([/^Yeni tur: ([0-9]+)$/, 'Neue Runde: $1'], [/^Hazır olunca ([0-9,]+) sn bekler, sonra tepsiye alır$/, 'Nimmt es nach $1 s aufs Tablett']);
I.PATX.ar.push([/^Yeni tur: ([0-9]+)$/, 'جولة جديدة: $1'], [/^Hazır olunca ([0-9,]+) sn bekler, sonra tepsiye alır$/, 'ينقله إلى الصينية بعد $1 ث']);
})(typeof window !== 'undefined' ? window : globalThis);
