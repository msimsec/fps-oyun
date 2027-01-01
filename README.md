# 3D Tactical FPS (v1.7)

Tarayıcıda çalışan, Three.js ile yazılmış birinci şahıs nişancı oyunu. Kurulum veya derleme gerektirmez.

**Oyna:** https://msimsec.github.io/fps-oyun/

## Oyuncu girişi

Oyun açılınca **"Kim oynuyor?"** ekranı gelir. Herkes adını ve 4-8 karakterlik basit bir parola yazıp kayıt olur (harf, rakam, ne istersen; zorunlu kural yok). Sonraki girişlerde oyuncuya tıklayınca parola sorulur; ad değiştirme, parola değiştirme (🔑) ve silme için de parola gerekir. Silmeden önce ayrıca "silinsin mi?" diye sorulur; onaylanmadan hiçbir oyuncu silinmez. Parolası olmayan eski oyuncular, oyun açılır açılmaz parola belirlemeden oynayamaz. Her oyuncunun altını, silahları, skinleri, yükseltmeleri, rekorları ve ayarları ayrı tutulur. Menüdeki **Oyuncu değiştir** ile geçiş yapılır. Kayıtlar yalnızca o tarayıcıda saklanır (en fazla 20 oyuncu). Parolanın kendisi değil, yalnızca özeti saklanır; unutulan parola geri getirilemez. Bu, aynı bilgisayarı kullananlar için basit bir kilittir, gerçek bir hesap güvenliği değildir.

## Bölümler

Ana menüdeki **BÖLÜM SEÇ** kısmından oynanacak harita seçilir (seçim oyuncuya özel kaydedilir):

- **Depo:** Tuğla duvarlı kapalı alan, kasalar ve siperler.
- **Çöl:** Kum taşı evlerden oluşan bir kasaba. Ortada kuyulu ve gölgelikli tezgâhlı bir pazar meydanı, kuzey-güney ana cadde, iki yanda dar sokaklar, altından geçilen kemerler, palmiyeler ve basamaklarla çatısına çıkılan bir gözetleme evi var.
- **Kar Üssü:** Karlı bir dağdaki askerî üs. Kuzeyde komuta binası, iki yanda kışlalar, ortada açık avlu ve renkli konteyner yığınları, batıda yakıt tankları, doğuda basamaklarla çıkılan gözetleme kulesi; sürekli kar yağar.
- **Gece Limanı:** Gece, karanlık bir konteyner limanı. Ay ışığı ve sokak lambaları dışında karanlıktır; oyuncunun **feneri (F)** baktığı yönü aydınlatır, düşmanların yüzleri karanlıkta hafifçe parlar. Doğuda üst üste konteyner sıraları (basamak kasalarıyla bir konteynerin üstüne çıkılır), batıda içine girilen çatılı açık depo, kuzeyde rıhtım, sarı vinç ve demirli gemi.
- **Kule Arenası:** Gün batımında çok katlı arena. Ortada 4 birim yüksek kule (kuzeyden basamaklarla, güneyden ve doğudan turuncu **zıplatma rampalarıyla** çıkılır; tepede Büyük Can), dört köşede basamaklarla çıkılan balkonlar, iki tek yönlü **ışınlayıcı** (batı zemini → kuzeydoğu balkonu, güneybatı balkonu → zemin), sütunlar ve alçak siperler. Rampaları ve ışınlayıcıları yalnızca oyuncu kullanır.
- **Space:** Uzay boşluğunda yüzen 6 platform. Platformlar arası yürünemez; turuncu **zıplatma rampaları** oyuncuyu karşı platforma fırlatır. Platformdan düşen 35 can kaybeder ve başlangıç platformuna döner. Düşmanlar platformlarından ayrılmaz, uzaktan ateş eder. Yüksek nişancı kulesine kuzey platformundaki rampayla çıkılır.

## Tablet ve telefon (dokunmatik kontroller)

Dokunmatik ekranlı cihazlarda kontroller kendiliğinden açılır (Ayarlar → Dokunmatik Kontroller: Otomatik / Açık / Kapalı). Yatay oynanır; cihaz dik tutulursa oyun duraklar.

| Dokunuş | İşlev |
|---|---|
| Sol yarıya parmak koy ve kaydır | Sanal çubukla yürü (itme miktarı kadar hız; sonuna kadar ileri: koş) |
| Sağ yarıda kaydır | Nişan al |
| 🔥 (basılı tut) | Ateş; basarken kaydırınca nişan da döner |
| ⤒ ⬇ ↻ 💣 ⇄ | Zıpla · Çömel (aç/kapa) · Şarjör · Bomba · Sıradaki silah |
| 🔭 / 🔦 | Dürbün (Keskin Nişancı) / Fener (Gece Limanı) |
| ⏸ | Duraklat (başka uygulamaya geçince de kendiliğinden duraklar) |

Göstergeler dokunmatikte ekranın üstüne alınır. Akıcılık için çözünürlük ve gölge kalitesi biraz düşürülür.

## Uygulama olarak yükleme ve internetsiz oynama

Chrome ya da Edge'de ana menüde **UYGULAMA OLARAK YÜKLE 📲** butonu çıkar (adres çubuğundaki yükle simgesi de olur). Yüklenen oyun masaüstünden kendi penceresinde, tam ekran açılır. Oyun bir kez açıldıktan sonra dosyaları bilgisayarda saklanır (servis çalışanı, `sw.js`); internet yokken de açılır. Yeni sürüm internet varken kendiliğinden gelir. Kayıtlar tarayıcıda durduğu için yüklü oyun ile tarayıcıdaki oyun aynı oyuncuları görür.

## Oyun modları

- **Dalga modu:** Düşmanlar dalgalar halinde gelir. Her dalga bir öncekinden kalabalık ve güçlüdür. Dalga temizlenince bonus altın ve skor verilir, kısa bir moladan sonra sıradaki dalga başlar.
- **Yarım kalan el (DEVAM ET):** Dalga modundaki el birkaç saniyede bir, ana menüye dönünce ve tarayıcı kapanırken kaydedilir. Ana menüde yeşil **DEVAM ET ▶** butonu eli kaldığı yerden sürdürür (bölüm, zorluk, dalga, can, kalkan, skor, cephane, bomba, konum, sahadaki düşmanlar, yerdeki eşyalar, harita eşyalarının sayaçları, aktif güç ve madalyalar). Yarım kalan el varken OYUNA BAŞLA önce sorar; el bitince kayıt silinir. Düello kaydedilmez.
- **1v1 Düello:** Sağa sola kayan ve sürekli ateş eden mor bota karşı teke tek. Botun canı ekranın üstündeki çubukta görünür.

Düşmanların kafasında kendi renginde kızgın bir yüz (çatık kaşlar, dişli ağız) vardır. Dalga modunda 4 düşman tipi vardır: **Er** (kırmızı), **Koşucu** (turuncu, hızlı ama zayıf, 2. dalgadan itibaren), **Nişancı** (mavi, uzakta durup isabetli ateş eder, 3. dalgadan itibaren) ve **Zırhlı** (gri, iri, çok dayanıklı, 2.5 kat ödül, 4. dalgadan itibaren).

Zıplama yeteneği olan düşmanlar, basamakla çıkılan yüksek yerlere (kule, balkon, çatı, konteyner) basamakların dibine yürüyüp zıplayarak tırmanır; yüksekte kamp yapmak güvenli değildir.

Dalgalar ilerledikçe düşmanlar yetenek kazanır: **2. dalga** zıplama (alçak kasa ve siperlerin üstüne çıkar, kasaya çıkan oyuncunun yanına zıplar), **3. dalga** rampa kullanma (Space'te oyuncunun platformuna en kısa rampa yoluyla gelir), **4. dalga** vurulunca yana kaçma, **5. dalga** keskin nişan (daha isabetli ve sık ateş). Ayrıca **3. dalgadan** itibaren düşmanlar arada bir çömelerek ateş eder (Koşucu hariç; düello botu da çömelir). Yeni yetenek dalga başında duyurulur.

**Can yenilenmesi (dalga modu):** Bir süre hasar almazsan can kendiliğinden dolar; can göstergesi yeşil parlar ve kısa bir ses çalar. Kolay: 3 sn sonra saniyede 14, Orta: 4 sn sonra saniyede 10, Zor: 5 sn sonra saniyede 7 can. Düelloda can kendiliğinden yenilenmez (haritadaki can, kalkan ve cephane eşyaları düelloda da alınabilir; güç kutusu çıkmaz). Can kiti yoktur; eski kayıtlardaki kitler 50'şer altın olarak iade edilir.

**Harita eşyaları:** Her bölümde sabit noktalarda dönen eşyalar durur ve alındıktan sonra aynı yerde yeniden çıkar: ➕ Can +25 (25 sn), 💚 Büyük Can +50 (45 sn; canı sınırın 50 üstüne çıkarır, fazlası saniyede 2 erir), 🛡️ Kalkan +25 (30 sn), 📦 Cephane kutusu (30 sn; her silaha bir şarjör yedek).

**Güç kutusu (dalga modu):** Elin başından 40 sn sonra belirir, alındıktan 75 sn sonra yenisi çıkar; 20 saniye sürer. 🔥 **Öfke** 3 kat hasar · 💨 **Rüzgâr** %35 hızlı koşu ve ateş · 👤 **Gölge** düşman mermileri 3 kat sapar · ✚ **Şifa** saniyede 15 can.

**Madalyalar ve sesli anons:** 🏅 Harika! (3 sn içinde üç düşman), Keskin Göz! (yalnızca Keskin Nişancı tüfeğiyle kafadan öldürme), Rezil Oldu! (testereyle öldürme), Kusursuz! (dalgayı hasarsız bitirme). Ekranda yazı ve tarayıcının Türkçe sesiyle anons (Ayarlar'dan kapatılabilir); oyun sonunda sayılır.

**Roket zıplaması:** Kendi roketin/bomban yakınında patlarsa seni iter; ayağının dibine roket atınca ~3 birim yükseğe fırlarsın (canın yine azalır). Duvarların ve tavanın dışına çıkılamaz.

**Bomba (B):** Her ele 2 bombayla başlanır (en fazla 4). Atılan bomba sekerek yuvarlanır, 1.8 sn sonra patlar; 6 birim içindeki düşmanlara uzaklıkla azalan hasar verir, duvarın arkasındakiler korunur. Çok yakındaysan sana da yarı hasar verir. Her dalga sonunda +1 bomba.

**Yerden toplananlar:** Ölen düşman %35 ihtimalle bir eşya düşürür. Her eşyanın üstünde ne olduğunu yazan renkli bir etiket ve altında parlayan bir halka vardır. **Cephane silaha özeldir** (kutunun üstünde o silahın küçük modeli yatar): 🏹 OK +5 (Yaylı Tüfek), 🔴 SAÇMA +6 (Av Tüfeği), 🎯 MERMİ +5 (Keskin Nişancı), 🔫 MERMİ +şarjör (Taramalı Tabanca), 🚀 ROKET +2 (Roketatar), 🔷 ŞARJ +3 (Işın Tüfeği), ⚡ ENERJİ +40 (Yıldırım); yalnızca sahip olduğun silahlarınki düşer, elindeki silahın yedeği azsa onunki daha sık düşer. Diğerleri: **🛡️ KALKAN +25**, **🪙 ALTIN**, **💣 BOMBA +1**. Üstünden geçince alınır; ne alındığı sağ üstte yazar. Kasanın ya da duvarın dibine düşen eşya en yakın boş yere kayar. Bomba çantası (4/4) ya da kalkan doluyken o eşya alınmaz; etiketi soluklaşır ve üstüne gelince nedeni yazar. 20 sn sonra (son saniyelerde yanıp sönerek) kaybolur.

**Geri bildirim:** Vurulunca nişangâhın çevresinde atışın geldiği yönü gösteren kırmızı bir yay çıkar. Ölen düşman geriye doğru yığılıp yere gömülür; kafadan vurulursa kafası parçalanır.

Her iki modun zorluğu **Ayarlar** ekranından ayrı ayrı seçilir (Kolay / Orta / Zor).

**Yardım:** Ayarlar ekranındaki **YARDIM ❓** butonu, oyunun nasıl oynandığını 17 konu başlığında (Başlarken, Oyuncu ve Parola, Kontroller, Dokunmatik, Oyun Modları, Can ve Kalkan, Silahlar, Bomba, Düşmanlar, Harita Eşyaları ve Güçler, Yerden Toplananlar, Bölümler, Skor ve Altın, Mağaza, Rekorlar ve Başarımlar, Ayarlar, İpuçları) satır satır anlatır. Metindeki sayılar oyunun ayarlarından okunur, oyun değişince yardım da güncel kalır.

## Kontroller

| Tuş | İşlev |
|---|---|
| W A S D / ok tuşları | Hareket |
| Shift | Koş (ileri giderken) |
| Space | Zıpla (1 birimlik kasalara çıkılabilir) |
| C / Ctrl | Çömel (basılı tut): alçalırsın, yarı hız, daha isabetli. Ctrl+W tarayıcıda sekmeyi kapattığı için çömelip yürürken C önerilir |
| Fare | Nişan |
| Sol tık | Ateş (Taramalı Tabanca, Yıldırım ve testere basılı tutunca sürekli) |
| Sağ tık | Dürbün (keskin nişancı) |
| R | Şarjör değiştir |
| B | Bomba at (G de çalışır) |
| F | Fener aç / kapat (yalnızca Gece Limanı) |
| 1-9 / fare tekerleği | Silah değiştir |
| ESC | Duraklat |

Ayarlar'dan **görüş açısı (FOV)**, **nişangâh şekli ve rengi**, fare/dokunmatik hassasiyeti, ses ve sesli anons değiştirilebilir. Düşmanı vurunca gelen "tık" sesi hasara göre incelir ya da kalınlaşır.

## Silahlar

| # | Silah | Özellik | Nasıl açılır |
|---|---|---|---|
| 1 | Testereli Eldiven | Yakın dövüş (1.2x, saniyede ~8 kesik); basılı tutunca dönen testere önündeki düşmanı keser, **mermi harcamaz** | Başlangıçta açık |
| 2 | Tabanca | Yarı otomatik, 1x hasar, 12'lik şarjör, **sınırsız yedek mermi**, iki elle tutulur | Başlangıçta açık |
| 3 | Yaylı Tüfek | Ok atar; tek atış, 3.2x hasar, tam isabetli, ok uzakta hafifçe düşer, 5'lik şarjör | Başlangıçta açık |
| 4 | Av Tüfeği | Pompalı, 8 saçma (her biri 0.6x), yakında çok güçlü, menzili kısa, 6'lık şarjör | Mağaza, 250 altın |
| 5 | Keskin Nişancı | 7x hasar, dürbün, 5'lik şarjör | Mağaza, 400 altın |
| 6 | Taramalı Tabanca | Tamamı siyah AR tipi; çok hızlı otomatik ateş, 0.45x hasar, 40'lık şarjör (mağazadan 70'e büyür) | Mağaza, 300 altın |
| 7 | Roketatar | Roket namludan alev ve duman izi bırakarak uçar, çarptığı yerde patlar (ateş topu, duman, ekran sarsıntısı). En öldürücü silah: doğrudan isabet (10x) ya da ayağının dibine düşerse öldürür, uzaklaştıkça hasar azalır (yarıçapın yarısında canın ~%65'i); çok yakındaysan sana da vurur; 4'lük şarjör | Mağaza, 600 altın |
| 8 | Işın Tüfeği | Anında isabet eden ışın; yolundaki bütün düşmanları deler, havada camgöbeği sarmal iz bırakır. 8x hasar, yavaş (1.5 sn), 5'lik şarjör | Mağaza, 700 altın |
| 9 | Yıldırım | Basılı tuttukça önündeki düşmana sürekli elektrik akımı (zikzaklı şimşek); 14 birim menzil, tam isabet, vuruş başına 0.3x (saniyede 20 vuruş), 100 enerji | Mağaza, 650 altın |

Silahları birinci şahıs görünümde eldivenli eller tutar. Denge gerçeğe yakındır (atış başına öldürücülük): Roketatar > Işın Tüfeği > Keskin Nişancı > Av Tüfeği (yakında) > Yaylı Tüfek > Tabanca > Taramalı Tabanca > Yıldırım; Taramalı ve Yıldırım hızıyla, testere yalnızca dipte etkilidir. Otomatik silahların atış hızı ekranın kare hızından bağımsızdır.

Kafa vuruşu her silahta 2 kat hasar verir. Mağazadaki "Silah Hasarı" yükseltmesi tüm silahlara işler.

**Mermi bitince:** Bir silahın şarjörü de yedeği de tamamen biterse oyun kendiliğinden bir alt sıradaki mermisi olan silaha geçer (en geç Tabanca'ya, onun yedeği sınırsız). Mermisi bitmiş silah, yerden cephanesi toplanana kadar seçilemez; fare tekerleği ve dokunmatikteki ⇄ butonu onu atlar.

## Rekorlar ve başarımlar

**Rekorlar** her bölüm için ayrı tutulur; en iyi skorun ve en hızlı düellonun kırıldığı tarih ve saat de yazar; rekor ekranının üstündeki sekmelerden bölüm seçilir. (Bölüm ayrımından önceki rekorlar Depo'ya aktarılır.)

**Başarımlar** ana menüdeki **BAŞARIMLAR 🎖️** ekranındadır. Her biri bir kez açılır ve altın verir:

| Başarım | Koşul | Ödül |
|---|---|---|
| İlk Kan | İlk düşmanını vur | 25 |
| Kafa Avcısı | Tek elde 10 kafa vuruşu yap | 150 |
| Hayatta Kalan | 5. dalgaya ulaş | 150 |
| Dalga Ustası | 10. dalgaya ulaş | 400 |
| Demir Yürek | Zor seviyede 5. dalgaya ulaş | 300 |
| Dokunulmaz | Bir dalgayı hiç hasar almadan bitir | 200 |
| Bombacı | Tek patlamayla (bomba ya da roket) 3 düşman öldür | 200 |
| Toplayıcı | Tek elde yerden 10 eşya topla | 150 |
| Düellocu | Bir düello kazan | 150 |
| Şampiyon | Zor seviyede düello kazan | 400 |
| Şimşek | Düelloyu 30 saniyeden kısa sürede kazan | 250 |
| Tek Kişilik Ordu | Toplam 250 düşman vur | 300 |
| Gezgin | Her bölümde 3. dalgaya ulaş | 300 |

## Kalıcı yükseltmeler ve skinler

| Yükseltme | Seviye başına | En fazla |
|---|---|---|
| Can Sınırı | +20 maksimum can | 5 seviye (200 can) |
| Hareket Hızı | +%6 hız | 5 seviye (+%30) |
| Hızlı Şarjör | -%10 şarjör değiştirme süresi | 5 seviye (-%50) |

Fiyat her seviyede artar. Skinler (Standart, Kraliyet, Gölge, Kor, Buz, Zehir, Altın) mağazanın altındaki kartlardan satın alınır ve kuşanılır.

## Dosya yapısı

```
index.html        Sayfa iskeleti: HUD, menüler, mağaza, ayarlar, rekorlar, başarımlar
three.min.js      Three.js r128 (yerel kopya)
manifest.webmanifest  Uygulama olarak kurulma bilgileri (ad, ikon, tam ekran)
sw.js             Servis çalışanı: dosyaları önbelleğe alır, internetsiz açılış
icons/            Uygulama ikonları
css/style.css     Tüm stiller
js/
  profiles.js     Oyuncu girişi (profiller); kayıt anahtarlarını profile göre ayırır
  config.js       Ayarlar, silahlar, skinler, yükseltmeler, düşman tipleri, zorluk seviyeleri
  save.js         Kayıt (localStorage + sağlama toplamı, eski sürümden taşıma)
  state.js        Oyuncu ve oyun durumu, paylaşılan geometri/materyaller
  utils.js        Çarpışma, zemin yüksekliği, ekran geçişleri, küçük yardımcılar
  audio.js        Web Audio ile üretilen ses efektleri
  feedback.js     Hasar sayıları, öldürme akışı, duyurular, düello can çubuğu, hasar yönü
  world.js        Sahne, ışıklar, Depo duvarları/kasaları, silah modelleri, başlangıç (init)
  maps.js         Bölümler: Depo, Space, Çöl, Kar Üssü, Gece Limanı (fener); zıplatma rampaları, boşluğa düşme
  input.js        Klavye/fare, pointer lock
  touch.js        Dokunmatik kontroller (sanal çubuk, bakış, butonlar)
  game.js         El başlatma/bitirme, hasar alma
  weapons.js      Atış, şarjör, silah değiştirme, dürbün
  enemies.js      Düşman ve düello botu, yol bulma, ölüm efekti
  items.js        Bomba ve yerden toplanan eşyalar
  beams.js        Işın silahları (Işın Tüfeği, Yıldırım): anında isabet, ışın ve şimşek izleri
  arena.js        Harita eşyaları, güç kutusu, madalyalar ve sesli anons, roket zıplaması
  waves.js        Dalga sistemi
  records.js      Rekorlar (bölüm ve zorluk başına)
  achievements.js Başarımlar
  resume.js       Yarım kalan eli kaydetme ve DEVAM ET
  update.js       Oyun döngüsü, hareket/zıplama, HUD
  shop.js         Mağaza
  settings.js     Ayarlar ekranı
  help.js         Yardım ekranı (konu konu oyun rehberi)
  sync.js         Aynı oyuncu birden çok sekmede açıkken kayıtları eşitleme
  main.js         Başlatma
```

Dosyalar klasik `<script>` etiketleriyle sırayla yüklenir (ES modülü değil). Bu sayede derleme adımı gerekmez ve HTML'deki `onclick` çağrıları doğrudan çalışır. Sıra önemlidir: bir dosya, kendinden önce yüklenen dosyalardaki tanımları kullanabilir.

## Yerelde çalıştırma

`index.html` dosyasını tarayıcıda açmak yeterlidir. İstenirse küçük bir sunucuyla da çalıştırılabilir:

```
python3 -m http.server 8000
# http://localhost:8000
```

## Notlar (sonraya bırakılanlar)

- **Arena modu (herkes herkese karşı, botlar ölünce yeniden doğar, öldürme sınırı/süre):** Şimdilik yapılmadı; dalga ve düello odaklı oyun mantığımıza ters. Oyun tamamen Quake 3 tarzı bir arena oyununa dönüşürse yeniden düşünülecek.
- Online skor tablosu (sunucu ve hile koruması gerektirir), Valorant tarzı el başı kredi ekonomisi ve hazır karakter modelleri (GLB) de sonraya bırakıldı.

## Güvenlik

- **Yalnızca kendi dosyaları:** Oyun dışarıdan hiçbir script, yazı tipi ya da veri yüklemez; Three.js yerel kopyadır (resmî 0.128.0 sürümüyle aynı dosya, bilinen açığı yok). Sayfadaki İçerik Güvenliği Politikası (CSP) dış script ve bağlantıları, `eval`'i, eklentileri ve form gönderimini engeller.
- **Kullanıcı yazıları HTML olarak işlenmez:** Oyuncu adları gibi kullanıcının yazdıkları ekrana düz metin olarak yazılır.
- **Bozuk ya da elle değiştirilmiş kayıtlar oyunu çökertmez:** Tarayıcıdaki kayıtlardan okunan her değer denetlenir, sınırlanır; tanımsız adlar (`__proto__` gibi) yok sayılır.
- **İnternetsiz açılış (servis çalışanı):** Yalnızca oyunun kendi sayfasını ve dosyalarını saklar; başka bir sayfa açılması saklanan oyunun yerine geçmez.
- **Parola:** Aynı bilgisayarı paylaşanlar için basit bir kilittir. Kayıtlar tarayıcıda durduğu için tarayıcıya erişen biri kayıtları değiştirebilir. Bu parolayı başka bir yerde (e-posta, banka) kullanma.

## Kayıtlar

Altın, yükseltmeler, silahlar, skinler, ayarlar, rekorlar ve başarımlar tarayıcının `localStorage` alanında, oyuncu başına ayrı anahtarlarla (`fps_save_v2::<profil>` gibi) saklanır. Başka bir tarayıcıya veya cihaza taşınmaz. Altın ve satın alınanlar anında kaydedilir; tarayıcı ya da sekme oyunun ortasında kapatılsa bile o elin skoru ve dalgası rekorlara yazılır. Aynı oyuncu iki sekmede açıksa kayıtlar sekmeler arasında eşitlenir: bir sekmede alınan silah ya da kırılan rekor öbür sekme kapanırken silinmez, başarım ödülü iki kez verilmez. v1.1'den kalan kayıt ilk açılışta "Oyuncu 1" profiline taşınır.
