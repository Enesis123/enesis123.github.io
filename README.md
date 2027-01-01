# Oyun Pasajı

Bütün oyunların ana sayfası: https://enesis123.github.io/

- Tek kişilik oyunlar bu repoda: `kupistan/`, `gecit/`, `yildiz-sapani/`, `kivilcim/`
- Tozu Dumana (3D araba yarışı, 1-8 kişi): `tozu-dumana/`
- Arkadaşlarla oynanan diğerleri kendi repolarında: `isim-sehir`, `tek-kart`

Yeni oyun eklemek için `index.html` içindeki `OYUNLAR` listesine bir satır ekle, resmini `img/` içine koy.

## Tozu Dumana

Oda kodu ile 1-8 kişilik 3D yarış. Bağlantı PeerJS (MIT) ile kurulur, odayı kuranın sayfası açık kalmalı. Çizim three.js (MIT), yazı tipleri Bungee ve Lexend (OFL).

- Kod `tozu-dumana/kaynak/` içinde. Değişiklikten sonra orada `npm i three esbuild`, sonra `sh derle.sh`.
- Pistler `pistler.js`, araç değerleri `fizik.js`, eşya ihtimalleri `esya.js`.
- Araç, sürücü ve dekorlar `kaynak/blender/` içindeki betiklerle Blender'da üretildi. Çıkan `.glb` dosyaları `gltf-transform optimize` ile (meshopt) sıkıştırılıp `model/` içine kondu.
- Müzikler `kaynak/muzik/bestele.py` ile bestelenip FluidR3 GM (MIT) çalgılarıyla kaydedildi. Kendi parçanı koymak için `muzik/` içindeki mp3'ü değiştir, `ses.js` içindeki `SURE` değerini döngü süresine göre düzelt.
