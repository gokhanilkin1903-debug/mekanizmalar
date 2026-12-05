"""Sıradaki videoyu YouTube'a yükler ve yayin/durum.json dosyasına kaydeder.

Kullanım:
  python3 yayin/yukle.py --dil tr                  # sıradaki Türkçe videoyu herkese açık yükle
  python3 yayin/yukle.py --dil en --gizlilik private
  python3 yayin/yukle.py --dil tr --deneme         # hiçbir şey yüklemeden ne yükleneceğini göster

Gerekli ortam değişkenleri (GitHub'da "Secrets" olarak saklanır):
  YT_CLIENT_ID, YT_CLIENT_SECRET     Google Cloud OAuth istemcisi
  YT_REFRESH_TOKEN_TR                Türkçe kanalın izni
  YT_REFRESH_TOKEN_EN                İngilizce kanalın izni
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
        scopes=["https://www.googleapis.com/auth/youtube.upload"],
    )
    return build("youtube", "v3", credentials=kimlik, cache_discovery=False)


def yukle(yt, oge, dil, gizlilik):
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
    medya = MediaFileUpload(str(KOK / oge["dosya"]), mimetype="video/mp4", resumable=True, chunksize=8 * 1024 * 1024)
    istek = yt.videos().insert(part="snippet,status", body=govde, media_body=medya)
    yanit = None
    while yanit is None:
        ilerleme, yanit = istek.next_chunk()
        if ilerleme:
            print(f"  yükleniyor: %{int(ilerleme.progress() * 100)}")
    return yanit


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dil", choices=["tr", "en"], required=True)
    ap.add_argument("--gizlilik", choices=["public", "private", "unlisted"], default="public")
    ap.add_argument("--deneme", action="store_true", help="yüklemeden sadece sıradaki videoyu göster")
    a = ap.parse_args()

    if os.environ.get("YAYIN_DURDUR", "").strip().lower() in {"evet", "yes", "true", "1"}:
        print("Yayın durduruldu (YAYIN_DURDUR). Hiçbir şey yüklenmedi.")
        return

    plan = json.loads(PLAN.read_text(encoding="utf-8"))
    durum = durum_oku()
    oge = siradaki(plan, durum, a.dil)
    if oge is None:
        print(f"{a.dil.upper()}: bütün bölümler yüklendi, yüklenecek video kalmadı.")
        return

    print(f"{a.dil.upper()} sıradaki: bölüm {oge['bolum']} | {oge['baslik']} | {oge['dosya']} | gizlilik: {a.gizlilik}")
    if a.deneme:
        return

    yt = youtube_istemcisi(a.dil)
    yanit = yukle(yt, oge, a.dil, a.gizlilik)
    vid = yanit["id"]
    sonuc = yanit.get("status", {}).get("privacyStatus", "?")
    print(f"Yüklendi: https://youtube.com/shorts/{vid} (durum: {sonuc})")
    if a.gizlilik == "public" and sonuc != "public":
        print("UYARI: Video herkese açık istendi ama YouTube onu '" + sonuc + "' olarak kaydetti. "
              "Doğrulanmamış API projelerinin videoları özel moda kilitlenebiliyor; yayin/KURULUM.md'deki 'Videolar özel kalıyorsa' bölümüne bakın.")

    # Yalnızca herkese açık yüklemeler sırayı ilerletir; denemeler ayrı tutulur.
    anahtar = a.dil if a.gizlilik == "public" else f"{a.dil}_deneme"
    durum.setdefault(anahtar, []).append({
        "bolum": oge["bolum"],
        "video_id": vid,
        "gizlilik": sonuc,
        "tarih": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
    })
    durum_yaz(durum)


if __name__ == "__main__":
    main()
