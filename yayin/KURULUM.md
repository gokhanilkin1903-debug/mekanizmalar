# YouTube'a otomatik yayın: kurulum

Sistem her gün kendiliğinden çalışır:

| Kanal | Yayın saati |
|---|---|
| Türkçe | Her gün 19:00 (Türkiye) |
| İngilizce | Her gün 19:00 (New York) ≈ 03:00 (Türkiye) |

GitHub, işi günde dört kez çalıştırır. Her çalışmada sıradaki videolar **özel** olarak yüklenir ve YouTube'a "şu saatte herkese aç" denir; en fazla 2 günlük video önceden planlı bekler. Böylece GitHub saatlerce gecikse bile videolar tam yayın saatinde çıkar. Planlı videoları YouTube Studio'da **İçerik** sekmesinde "Planlandı" olarak görürsünüz.

Başlık, açıklama ve etiketler `yayin/plan.json` dosyasından gelir. Yüklenen her video `yayin/durum.json` dosyasına yazılır (`yayin` alanı yayın saatini gösterir). Bütün bölümler bitince sistem durur.

Kurulum tek seferliktir ve yaklaşık 20 dakika sürer.

## 1. Google Cloud projesi

1. <https://console.cloud.google.com> adresine YouTube kanallarının bağlı olduğu Google hesabıyla girin.
2. Üstteki proje seçiciden **Yeni proje** oluşturun (ör. `mekanizmalar`).
3. **API'ler ve Hizmetler → Kitaplık** bölümünde **YouTube Data API v3**'ü bulup **Etkinleştir**'e basın.

## 2. İzin ekranı (OAuth)

1. **API'ler ve Hizmetler → OAuth izin ekranı** (yeni arayüzde **Google Auth Platform**) bölümüne gidin.
2. Kullanıcı türü: **Harici (External)**. Uygulama adı ve destek e-postası girin, kaydedin.
3. **Hedef kitle (Audience)** bölümünde uygulamayı **Üretime al (Publish app)**.
   - Bu adım önemlidir: "Test" modunda kalırsa izinler **7 günde bir** sona erer ve sistem durur.
   - Uygulama doğrulanmamış olduğu için izin verirken "Google bu uygulamayı doğrulamadı" uyarısı çıkar. Uygulama sizin olduğu için **Gelişmiş → (uygulama adı) sayfasına git** diyerek devam edebilirsiniz.

## 3. OAuth istemcisi

1. **API'ler ve Hizmetler → Kimlik bilgileri → Kimlik bilgisi oluştur → OAuth istemci kimliği**.
2. Uygulama türü: **Web uygulaması**.
3. **Yetkilendirilmiş yönlendirme URI'leri** bölümüne şunu ekleyin:
   `https://developers.google.com/oauthplayground`
4. Oluşturun. **İstemci kimliği (Client ID)** ve **İstemci gizli anahtarı (Client secret)** değerlerini bir kenara not edin.

## 4. Her kanal için izin anahtarı (refresh token)

Bu adımı **iki kez** yapın: bir kez Türkçe kanal, bir kez İngilizce kanal için.

1. <https://developers.google.com/oauthplayground> adresini açın.
2. Sağ üstteki **dişli simgesine** basın, **Use your own OAuth credentials** kutusunu işaretleyin, Client ID ve Client secret'ı yapıştırın.
3. Soldaki kutuya (Step 1) şu kapsamı yazın ve **Authorize APIs**'e basın:
   `https://www.googleapis.com/auth/youtube.upload`
4. Google hesabınızı seçin. Hesapta birden fazla kanal varsa **ilgili kanalı** seçin (ilk seferde Türkçe, ikincide İngilizce kanal). İzin verin.
5. **Step 2**'de **Exchange authorization code for tokens**'a basın.
6. Çıkan **Refresh token** değerini kopyalayın.
7. İkinci kanal için sayfayı yenileyip 2–6. adımları tekrarlayın.

## 5. Anahtarları GitHub'a ekleyin

Depoda **Settings → Secrets and variables → Actions → New repository secret** ile şu dört gizli değeri ekleyin:

| Ad | Değer |
|---|---|
| `YT_CLIENT_ID` | 3. adımdaki Client ID |
| `YT_CLIENT_SECRET` | 3. adımdaki Client secret |
| `YT_REFRESH_TOKEN_TR` | Türkçe kanalın refresh token'ı |
| `YT_REFRESH_TOKEN_EN` | İngilizce kanalın refresh token'ı |

Bu değerleri sohbete, koda ya da herhangi bir dosyaya yazmayın; yalnızca bu ekrana girin.

## 6. Deneme yüklemesi

1. Depoda **Actions → YouTube yayını → Run workflow**'a basın.
2. `dil: tr`, `gizlilik: private` seçip çalıştırın.
3. Birkaç dakika sonra YouTube Studio'da Türkçe kanalınızda 1. bölümü **özel** olarak görmelisiniz.
4. Aynısını `dil: en` için yapın.

Deneme yüklemeleri sırayı ilerletmez; `durum.json`'da ayrı tutulur. Deneme videolarını Studio'dan silebilirsiniz. Asıl yayın planlanan saatte herkese açık olarak başlar.

## Videolar özel kalıyorsa

Google, denetimden geçmemiş API projeleriyle yüklenen videoları **"özel" moda kilitleyebiliyor**. İlk herkese açık yüklemeden sonra işlem kaydında `UYARI: Video herkese açık istendi ama...` satırı çıkarsa ya da video Studio'da "kilitli" görünürse iki yol var:

1. **Denetim başvurusu (ücretsiz):** <https://support.google.com/youtube/contact/yt_api_form> formundan "YouTube API Services – Audit and Quota Extension" başvurusu yapın. Onay birkaç hafta sürebilir. Bu sürede yayını durdurun (aşağıya bakın).
2. **YouTube Studio'dan planlama:** Videoları Studio'dan topluca yükleyip her birine yayın tarihi verin. Yaklaşık 1 saatlik elle iş, ama hiç risk yok.

## Yayını durdurmak / devam ettirmek

**Settings → Secrets and variables → Actions → Variables** bölümünde `YAYIN_DURDUR` adlı bir değişken oluşturun:

- `evet` → hiçbir kanala yükleme yapılmaz.
- `tr` → yalnızca Türkçe kanal durur, İngilizce devam eder (`en` için tersi).

Devam etmek için değişkeni silin.

## Video yanlış kanala gidiyorsa

Önce işlem kaydındaki `Yüklendiği kanal:` satırına bakın; kanal doğruysa sorun yükleme değil, tarayıcıda hangi kanala geçtiğinizdir.

YouTube hangi kanala yükleneceğine **refresh token'a** bakarak karar verir. Token alınırken kanal seçim ekranında yanlış kanal seçildiyse (ya da ekran hiç çıkmadıysa) videolar o kanala gider.

1. **Kanal kimliklerini bulun.** Her kanala YouTube'da geçip <https://www.youtube.com/account_advanced> sayfasını açın. "Kanal kimliği" (`UC...` ile başlar) değerini not edin. İki kanalda **aynı** kimlik çıkıyorsa ikinci kanal aslında ayrı bir kanal değildir; önce YouTube'da ayrı bir kanal (marka hesabı) oluşturun.
2. **Kimlikleri GitHub'a ekleyin** (bunlar gizli değil): **Settings → Secrets and variables → Actions → Variables** bölümünde `YT_KANAL_TR` ve `YT_KANAL_EN` değişkenlerini oluşturun. Bundan sonra video yanlış kanala düşerse iş kırmızı (hata) olur, sıra ilerlemez.
3. **Eski izni kaldırın.** <https://myaccount.google.com/permissions> sayfasında kendi uygulamanızı bulup **erişimi kaldırın**. Bu, bir sonraki izinde kanal seçim ekranının yeniden çıkmasını sağlar.
4. **Türkçe kanal için yeni token alın** (4. adım). Hesabınızı seçtikten sonra çıkan listede **Türkçe kanalı** seçin. Liste çıkmazsa Türkçe kanal başka bir Google hesabındadır: o hesapla giriş yapın.
5. GitHub'da `YT_REFRESH_TOKEN_TR` değerini yenisiyle **güncelleyin**. 3. adımda erişimi kaldırdığınız için İngilizce token da geçersiz olmuş olabilir; aynı şekilde İngilizce kanalı seçerek `YT_REFRESH_TOKEN_EN`'i de yenileyin.
6. **Deneme yapın:** Actions → YouTube yayını → Run workflow, `dil: tr`, `gizlilik: private`. İşlem kaydında `Yüklendiği kanal:` satırında Türkçe kanalın adı görünmeli.

## Değişiklik yapmak

- **Başlık veya açıklama:** `paylasim/*.md` dosyalarını ya da `yayin/plan_olustur.py` içindeki adları düzenleyip `python3 yayin/plan_olustur.py` çalıştırın.
- **Yayın saati:** `.github/workflows/youtube-yayin.yml` içindeki `cron` satırlarını değiştirin (saatler UTC; Türkiye = UTC+3).
- **Bir bölümü yeniden yüklemek:** `yayin/durum.json` içinden o bölümün satırını silin.
- **Yeni bölümler:** Videoyu `videolar/` klasörüne, metnini `paylasim/` klasörüne ekleyin, adını `plan_olustur.py`'ye yazın ve planı yeniden üretin.

## Yorum ve oynatma listeleri (isteğe bağlı)

Sistem, yayına çıkan her videonun altına bir soru yorumu yazabilir ("Sıradaki mekanizma ne olsun? 👇") ve videoları konu listelerine ekleyebilir: Dişliler, Motorlar ve Araba, Hareket Mekanizmaları, Gündelik Nesnelerin İçi. Bunun için yükleme iznine ek bir izin gerekir. İzin yoksa sistem bu adımı atlar, yüklemeler etkilenmez.

Açmak için **4. adımı** her iki kanal için yeniden yapın, yalnızca Step 1'deki kutuya tek kapsam yerine şu iki satırı birlikte yazın (aralarında boşluk olacak şekilde):

```
https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.force-ssl
```

Çıkan yeni refresh token'ları GitHub'daki `YT_REFRESH_TOKEN_TR` ve `YT_REFRESH_TOKEN_EN` değerlerinin yerine yazın. Hesabı seçerken doğru kanalı seçtiğinizden emin olun.

Notlar:
- YouTube, yorumların API ile **sabitlenmesine** izin vermez. Sabitlemek isterseniz Studio'da yorumun yanındaki üç noktadan **Sabitle**'yi seçin.
- Aynı izin, daha önce yüklenmiş videoların hashtag'lerini de otomatik olarak 3'e indirir (`yayin/hashtag.py`, çalışma başına 2 video). Yeni yüklenenler zaten 3 hashtag ile çıkar.
- Her çalışmada en fazla 4 yorum ve 4 liste ekleme yapılır; eski videolar birkaç çalışmada tamamlanır.

## Uzun derlemeler

Her **pazar** sıradaki derleme iki kanala yüklenir ve kanal saatiyle 17:00'da yayınlanır (sıra: ev, müzik, dişli, tarih; `yayin/ozel_yukle.py` içindeki `SIRA`). Pazar günkü bu çalışmada Shorts yüklenmez; günün diğer çalışmaları Shorts'u yükler.

Elle yüklemek için: **Actions → YouTube yayını → Run workflow**, `derleme` alanından derlemeyi seçin. Yeni derleme eklemek için `derleme/derleme.json`'a ekleyip `derleme/derleme.sh <ad> tr` ve `... en` çalıştırın.

## ASMR serisi

`yayin/asmr_plan.json` içindeki 36 kısa video (6 deneme + 10 sonsuz döngü, 10 montaj, 10 zincirleme reaksiyon)
21 Aralık 2026'dan 25 Ocak 2027'ye kadar her gün bir tane, kanalın yerel saatiyle
**13:00**'te yayınlanır; normal bölümler 19:00'da devam eder. Yükleme `yayin/asmr_yukle.py` ile, normal
yüklemenin hemen ardından yapılır ve `yayin/durum.json` → `asmr` altına kaydedilir. Durdurmak için aynı
`YAYIN_DURDUR` değişkeni kullanılır. Sırayı ya da başlangıç gününü değiştirmek için plan dosyasını düzenleyin.
