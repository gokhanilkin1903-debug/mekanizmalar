# YouTube'a otomatik yayın: kurulum

Sistem her gün kendiliğinden çalışır:

| Kanal | Saat | Ne yapar |
|---|---|---|
| Türkçe | 19:07 (Türkiye) | Sıradaki Türkçe bölümü yükler |
| İngilizce | 02:07 (Türkiye) ≈ 19:07 (New York) | Sıradaki İngilizce bölümü yükler |

Başlık, açıklama ve etiketler `yayin/plan.json` dosyasından gelir. Yüklenen her video `yayin/durum.json` dosyasına yazılır; sıradaki gün bir sonraki bölüm yüklenir. 31 bölüm bitince sistem durur. GitHub bazen birkaç ile 30 dakika gecikmeyle çalıştırır.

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

**Settings → Secrets and variables → Actions → Variables** bölümünde `YAYIN_DURDUR` adlı bir değişken oluşturup değerini `evet` yapın; sistem hiçbir şey yüklemez. Devam etmek için değişkeni silin.

## Değişiklik yapmak

- **Başlık veya açıklama:** `paylasim/*.md` dosyalarını ya da `yayin/plan_olustur.py` içindeki adları düzenleyip `python3 yayin/plan_olustur.py` çalıştırın.
- **Yayın saati:** `.github/workflows/youtube-yayin.yml` içindeki `cron` satırlarını değiştirin (saatler UTC; Türkiye = UTC+3).
- **Bir bölümü yeniden yüklemek:** `yayin/durum.json` içinden o bölümün satırını silin.
- **Yeni bölümler:** Videoyu `videolar/` klasörüne, metnini `paylasim/` klasörüne ekleyin, adını `plan_olustur.py`'ye yazın ve planı yeniden üretin.
