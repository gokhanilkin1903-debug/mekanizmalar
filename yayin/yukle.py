"""Sıradaki videoyu YouTube'a yükler ve yayin/durum.json dosyasına kaydeder.

Kullanım:
  python3 yayin/yukle.py --dil tr                  # sıradaki Türkçe videoyu bir sonraki 19:00'a planla
  python3 yayin/yukle.py --dil tr --gizlilik public # hemen herkese açık yükle
  python3 yayin/yukle.py --dil en --gizlilik private
  python3 yayin/yukle.py --dil tr --deneme         # hiçbir şey yüklemeden ne yükleneceğini göster

Gerekli ortam değişkenleri (GitHub'da "Secrets" olarak saklanır):
  YT_CLIENT_ID, YT_CLIENT_SECRET     Google Cloud OAuth istemcisi
  YT_REFRESH_TOKEN_TR                Türkçe kanalın izni
  YT_REFRESH_TOKEN_EN                İngilizce kanalın izni

İsteğe bağlı (GitHub'da "Variables" olarak, gizli değil):
  YT_KANAL_TR, YT_KANAL_EN           Kanalın kimliği (UC... ile başlar). Tanımlıysa, video
                                     başka bir kanala düşerse iş hata verir ve sıra ilerlemez.
  YAYIN_DURDUR                       "evet" = hepsini durdur; "tr" ya da "en" = yalnızca o kanalı durdur
"""
import argparse
import datetime
import json
import os
import sys
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
PLAN = KOK / "yayin" / "plan.json"
DURUM = KOK / "yayin" / "durum.json"
KATEGORI_EGITIM = "27"

# Her kanalın yayın saati (yerel saat). Video önceden özel yüklenir, YouTube bu saatte yayınlar.
YAYIN_SAATI = {"tr": ("Europe/Istanbul", 19, 0), "en": ("America/New_York", 19, 0)}
EN_AZ_ONCE = datetime.timedelta(minutes=45)  # yayın saatine bundan az kaldıysa ertesi güne planla
# Yorum ve oynatma listesi için ek izin (youtube.force-ssl) gerekir; yoksa bu adım atlanır.
YORUM = {
    "tr": "Sıradaki mekanizma ne olsun? 👇 En çok istenenleri yeni videolarda canlandırıyoruz!",
    "en": "Which mechanism should we animate next? 👇 The most requested ones make it into upcoming videos!",
}
LISTE_ADI = {
    "tr": {"disli": "Dişliler", "araba": "Motorlar ve Araba", "hareket": "Hareket Mekanizmaları", "gundelik": "Gündelik Nesnelerin İçi"},
    "en": {"disli": "Gears", "araba": "Engines & Cars", "hareket": "Motion Mechanisms", "gundelik": "Inside Everyday Objects"},
}
ETKILESIM_SINIRI = 4  # bir çalışmada en fazla bu kadar yorum ve liste ekleme (API kotası)
TAMPON_GUN = 2  # en fazla bu kadar video önceden planlı bekler (YouTube günlük kotası: ~6 yükleme)


def sonraki_yayin(dil, kayitlar, simdi):
    """Bir sonraki boş yayın saatini UTC olarak döndürür; yeterince video zaten planlıysa None.

    GitHub'ın zamanlayıcısı işleri saatlerce geciktirebildiği için birkaç günlük video önceden planlanır.
    """
    from zoneinfo import ZoneInfo
    bolge, saat, dakika = YAYIN_SAATI[dil]
    tz = ZoneInfo(bolge)
    zamanlar = [datetime.datetime.fromisoformat(k.get("yayin") or k["tarih"]) for k in kayitlar]
    if sum(z > simdi for z in zamanlar) >= TAMPON_GUN:
        return None
    son = max(zamanlar, default=None)
    yerel = simdi.astimezone(tz)
    gun = yerel.date()
    if son is not None:
        gun = max(gun, son.astimezone(tz).date() + datetime.timedelta(days=1))
    while True:
        aday = datetime.datetime(gun.year, gun.month, gun.day, saat, dakika, tzinfo=tz)
        if aday - simdi >= EN_AZ_ONCE:
            return aday.astimezone(datetime.timezone.utc)
        gun += datetime.timedelta(days=1)


def durum_oku():
    if DURUM.exists():
        return json.loads(DURUM.read_text(encoding="utf-8"))
    return {"tr": [], "en": []}


def durum_yaz(durum):
    DURUM.write_text(json.dumps(durum, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def siradaki(plan, durum, dil):
    yuklenen = {k["bolum"] for k in durum.get(dil, [])}
    for oge in plan[dil]:
        if oge["bolum"] not in yuklenen:
            return oge
    return None


def youtube_istemcisi(dil):
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build

    eksik = [a for a in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", f"YT_REFRESH_TOKEN_{dil.upper()}") if not os.environ.get(a)]
    if eksik:
        print(f"Atlandı: şu gizli değerler tanımlı değil: {', '.join(eksik)}")
        sys.exit(0)
    kimlik = Credentials(
        token=None,
        refresh_token=os.environ[f"YT_REFRESH_TOKEN_{dil.upper()}"],
        token_uri="https://oauth2.googleapis.com/token",
        client_id=os.environ["YT_CLIENT_ID"],
        client_secret=os.environ["YT_CLIENT_SECRET"],
    )
    return build("youtube", "v3", credentials=kimlik, cache_discovery=False)


def yukle(yt, oge, dil, gizlilik, yayin_zamani=None):
    from googleapiclient.http import MediaFileUpload

    govde = {
        "snippet": {
            "title": oge["baslik"],
            "description": oge["aciklama"],
            "tags": oge["etiketler"],
            "categoryId": KATEGORI_EGITIM,
            "defaultLanguage": dil,
            "defaultAudioLanguage": dil,
        },
        "status": {"privacyStatus": gizlilik, "selfDeclaredMadeForKids": False},
    }
    if yayin_zamani is not None:
        govde["status"]["privacyStatus"] = "private"
        govde["status"]["publishAt"] = yayin_zamani.strftime("%Y-%m-%dT%H:%M:%SZ")
    medya = MediaFileUpload(str(KOK / oge["dosya"]), mimetype="video/mp4", resumable=True, chunksize=8 * 1024 * 1024)
    istek = yt.videos().insert(part="snippet,status", body=govde, media_body=medya)
    yanit = None
    while yanit is None:
        ilerleme, yanit = istek.next_chunk()
        if ilerleme:
            print(f"  yükleniyor: %{int(ilerleme.progress() * 100)}")
    return yanit


def izin_yok(hata):
    return getattr(getattr(hata, "resp", None), "status", None) == 403 and (
        "insufficient" in str(hata).lower() or "scope" in str(hata).lower() or "forbidden" in str(hata).lower())


def etkilesim(yt, dil, durum, plan, simdi):
    """Yayına çıkmış videolara soru yorumu yazar, videoları konu listelerine ekler. İzin yoksa sessizce atlar."""
    from googleapiclient.errors import HttpError
    listeler = durum.setdefault("listeler", {}).setdefault(dil, {})
    plan_liste = {o["bolum"]: o.get("liste") for o in plan[dil]}
    yorum_kaldi = liste_kaldi = ETKILESIM_SINIRI
    degisti = False
    try:
        for k in durum.get(dil, []):
            yayinda = datetime.datetime.fromisoformat(k.get("yayin") or k["tarih"]) <= simdi
            if yayinda and not k.get("yorum") and yorum_kaldi > 0:
                yt.commentThreads().insert(part="snippet", body={"snippet": {"videoId": k["video_id"],
                    "topLevelComment": {"snippet": {"textOriginal": YORUM[dil]}}}}).execute()
                k["yorum"] = True; yorum_kaldi -= 1; degisti = True
                print(f"  yorum yazıldı: bölüm {k['bolum']}")
            ad = plan_liste.get(k["bolum"])
            if ad and not k.get("liste") and liste_kaldi > 0:
                if ad not in listeler:
                    y = yt.playlists().insert(part="snippet,status", body={
                        "snippet": {"title": LISTE_ADI[dil][ad], "defaultLanguage": dil},
                        "status": {"privacyStatus": "public"}}).execute()
                    listeler[ad] = y["id"]; print(f"  liste açıldı: {LISTE_ADI[dil][ad]}")
                yt.playlistItems().insert(part="snippet", body={"snippet": {"playlistId": listeler[ad],
                    "resourceId": {"kind": "youtube#video", "videoId": k["video_id"]}}}).execute()
                k["liste"] = True; liste_kaldi -= 1; degisti = True
                print(f"  listeye eklendi: bölüm {k['bolum']} -> {LISTE_ADI[dil][ad]}")
    except HttpError as h:
        if izin_yok(h):
            print("Bilgi: yorum ve oynatma listesi için ek izin yok; bu adım atlandı. "
                  "Açmak için yayin/KURULUM.md'deki 'Yorum ve oynatma listeleri' bölümüne bakın.")
        else:
            print(f"UYARI: yorum/liste adımı başarısız oldu: {h}")
    return degisti


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dil", choices=["tr", "en"], required=True)
    ap.add_argument("--gizlilik", choices=["planli", "public", "private", "unlisted"], default="planli",
                    help="planli: özel yükle, kanalın yayın saatinde YouTube herkese açsın")
    ap.add_argument("--deneme", action="store_true", help="yüklemeden sadece sıradaki videoyu göster")
    a = ap.parse_args()

    durdur = os.environ.get("YAYIN_DURDUR", "").strip().lower()
    if durdur in {"evet", "yes", "true", "1"} or a.dil in {p.strip() for p in durdur.replace(";", ",").split(",")}:
        print(f"Yayın durduruldu (YAYIN_DURDUR={durdur}). {a.dil.upper()} için hiçbir şey yüklenmedi.")
        return

    plan = json.loads(PLAN.read_text(encoding="utf-8"))
    durum = durum_oku()
    oge = siradaki(plan, durum, a.dil)
    if oge is None:
        print(f"{a.dil.upper()}: bütün bölümler yüklendi, yüklenecek video kalmadı.")
        simdi = datetime.datetime.now(datetime.timezone.utc)
        if not a.deneme and etkilesim(youtube_istemcisi(a.dil), a.dil, durum, plan, simdi):
            durum_yaz(durum)
        return

    simdi = datetime.datetime.now(datetime.timezone.utc)
    yayin_zamani = None
    if a.gizlilik == "planli":
        yayin_zamani = sonraki_yayin(a.dil, durum.get(a.dil, []), simdi)
        if yayin_zamani is None:
            print(f"{a.dil.upper()}: önümüzdeki {TAMPON_GUN} günün videoları zaten planlı, yeni yükleme yapılmadı.")
            if not a.deneme and etkilesim(youtube_istemcisi(a.dil), a.dil, durum, plan, simdi):
                durum_yaz(durum)
            return

    zaman = f" | yayın: {yayin_zamani.isoformat()}" if yayin_zamani else ""
    print(f"{a.dil.upper()} sıradaki: bölüm {oge['bolum']} | {oge['baslik']} | {oge['dosya']} | gizlilik: {a.gizlilik}{zaman}")
    if a.deneme:
        return

    yt = youtube_istemcisi(a.dil)
    yanit = yukle(yt, oge, a.dil, a.gizlilik, yayin_zamani)
    vid = yanit["id"]
    sonuc = yanit.get("status", {}).get("privacyStatus", "?")
    kanal_id = yanit.get("snippet", {}).get("channelId", "?")
    kanal_adi = yanit.get("snippet", {}).get("channelTitle", "?")
    print(f"Yüklendi: https://youtube.com/shorts/{vid} (durum: {sonuc})")
    print(f"Yüklendiği kanal: {kanal_adi} ({kanal_id})")
    planlanan = yanit.get("status", {}).get("publishAt")
    if yayin_zamani is not None:
        print(f"Planlanan yayın: {planlanan or 'YOK'}")
        if not planlanan:
            print("UYARI: YouTube yayın zamanını kaydetmedi; video özel kalabilir. Studio'dan kontrol edin.")
    if a.gizlilik == "public" and sonuc != "public":
        print("UYARI: Video herkese açık istendi ama YouTube onu '" + sonuc + "' olarak kaydetti. "
              "Doğrulanmamış API projelerinin videoları özel moda kilitlenebiliyor; yayin/KURULUM.md'deki 'Videolar özel kalıyorsa' bölümüne bakın.")

    # Yalnızca herkese açık ya da planlı yüklemeler sırayı ilerletir; denemeler ayrı tutulur.
    anahtar = a.dil if a.gizlilik in ("public", "planli") else f"{a.dil}_deneme"
    beklenen = os.environ.get(f"YT_KANAL_{a.dil.upper()}", "").strip()
    yanlis = bool(beklenen) and kanal_id != beklenen
    if yanlis:
        anahtar = f"{a.dil}_yanlis_kanal"
    durum.setdefault(anahtar, []).append({
        "bolum": oge["bolum"],
        "video_id": vid,
        "gizlilik": sonuc,
        "kanal": f"{kanal_adi} ({kanal_id})",
        "tarih": simdi.isoformat(timespec="seconds"),
        **({"yayin": yayin_zamani.isoformat(timespec="seconds")} if yayin_zamani else {}),
    })
    if not yanlis and anahtar == a.dil:
        etkilesim(yt, a.dil, durum, plan, simdi)
    durum_yaz(durum)
    if yanlis:
        print(f"HATA: Video beklenen kanala ({beklenen}) değil, '{kanal_adi}' ({kanal_id}) kanalına yüklendi. "
              f"YT_REFRESH_TOKEN_{a.dil.upper()} yanlış kanala bağlı; yayin/KURULUM.md'deki 'Video yanlış kanala gidiyorsa' bölümüne bakın. "
              "Sıra ilerletilmedi; videoyu o kanaldan silin.")
        sys.exit(1)


if __name__ == "__main__":
    main()
