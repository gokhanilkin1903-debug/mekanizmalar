"""Tek seferlik uzun video (derleme) yükler: derleme/derleme.json'daki 'youtube' bilgileriyle.

Kullanım: python3 yayin/ozel_yukle.py --ad ev --dil tr [--gizlilik planli|public|private]
Video: videolar/derleme_<ad>_<dil>.mp4, kapak: ..._kapak.jpg, bölüm zamanları: derleme/bolumler_<ad>_<dil>.txt
planli: kanalın yayın saatinden 2 saat önce (TR 17:00 İstanbul, EN 17:00 New York) yayınlanır, Shorts ile çakışmaz.
Aynı derleme bir kanala ikinci kez yüklenmez (yayin/durum.json -> 'ozel').
"""
import argparse, datetime, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import yukle as Y

ap = argparse.ArgumentParser()
ap.add_argument("--dil", choices=["tr", "en"], required=True)
ap.add_argument("--kapak-dene", action="store_true", help="yalnızca kapağı eklenememiş derlemelere kapağı yeniden dene")
ap.add_argument("--gizlilik", choices=["planli", "public", "private"], default="planli")
ap.add_argument("--ad", default="otomatik", help="derleme/derleme.json'daki derleme adı (araba, ev, muzik, disli, tarih) ya da 'otomatik': SIRA'daki ilk yüklenmemiş derleme")
a = ap.parse_args()

def kapak_koy(yt, vid, yol):
    """Özel kapak resmini ayarlar; olmazsa YouTube'un verdiği sebebi yazdırır."""
    if not yol.exists():
        print(f"Bilgi: kapak dosyası yok: {yol.name}"); return False
    from googleapiclient.http import MediaFileUpload
    try:
        yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(str(yol), mimetype="image/jpeg")).execute()
        print(f"Kapak resmi ayarlandı: {vid}"); return True
    except Exception as h:  # kapak isteğe bağlı; video zaten kaydedildi
        icerik = getattr(h, "content", b"")
        icerik = icerik.decode("utf-8", "ignore") if isinstance(icerik, bytes) else str(h)
        print(f"Bilgi: kapak resmi ayarlanamadı ({getattr(getattr(h, 'resp', None), 'status', type(h).__name__)}): {icerik[:400]}")
        return False


if a.kapak_dene:
    durum = Y.durum_oku(); yt = None; degisti = False
    for k in durum.get("ozel", {}).get(a.dil, []):
        if k.get("kapak") or k["gizlilik"] == "private":
            continue
        ad = k["ad"].removeprefix("derleme_")
        yt = yt or Y.youtube_istemcisi(a.dil)
        if kapak_koy(yt, k["video_id"], Y.KOK / "videolar" / f"derleme_{ad}_{a.dil}_kapak.jpg"):
            k["kapak"] = True; degisti = True
    if degisti:
        Y.durum_yaz(durum)
    sys.exit(0)

SIRA = ["ev", "muzik", "disli", "tarih"]  # haftalık otomatik yükleme sırası
if a.ad == "otomatik":
    yuklenen = {k["ad"].removeprefix("derleme_") for k in Y.durum_oku().get("ozel", {}).get(a.dil, []) if k["gizlilik"] != "private"}
    kalan = [x for x in SIRA if x not in yuklenen]
    if not kalan:
        print(f"{a.dil.upper()}: sıradaki bütün derlemeler yüklendi."); sys.exit(0)
    a.ad = kalan[0]
bilgi = dict(json.loads((Y.KOK / "derleme" / "derleme.json").read_text(encoding="utf-8"))[a.ad][a.dil]["youtube"])
bolumler = (Y.KOK / "derleme" / f"bolumler_{a.ad}_{a.dil}.txt").read_text(encoding="utf-8").strip()
bilgi["aciklama"] = bilgi["aciklama"].replace("{BOLUMLER}", bolumler)
bilgi["dosya"] = f"videolar/derleme_{a.ad}_{a.dil}.mp4"; bilgi["kapak"] = f"videolar/derleme_{a.ad}_{a.dil}_kapak.jpg"
durum = Y.durum_oku()
kayitlar = durum.setdefault("ozel", {}).setdefault(a.dil, [])
if any(k["ad"] in (a.ad, f"derleme_{a.ad}") and k["gizlilik"] != "private" for k in kayitlar) and a.gizlilik != "private":
    print(f"{a.dil.upper()}: '{a.ad}' zaten yüklenmiş, atlandı."); sys.exit(0)

simdi = datetime.datetime.now(datetime.timezone.utc)
zaman = None
if a.gizlilik == "planli":
    from zoneinfo import ZoneInfo
    bolge, saat, dk = Y.YAYIN_SAATI[a.dil]; tz = ZoneInfo(bolge)
    gun = simdi.astimezone(tz).date()
    while True:
        aday = datetime.datetime(gun.year, gun.month, gun.day, saat - 2, dk, tzinfo=tz)
        if aday - simdi >= Y.EN_AZ_ONCE: zaman = aday.astimezone(datetime.timezone.utc); break
        gun += datetime.timedelta(days=1)

oge = {"baslik": bilgi["baslik"], "aciklama": bilgi["aciklama"], "etiketler": bilgi["etiketler"], "dosya": bilgi["dosya"]}
print(f"{a.dil.upper()} derleme: {oge['baslik']} | {oge['dosya']} | {a.gizlilik}" + (f" | yayın: {zaman.isoformat()}" if zaman else ""))
yt = Y.youtube_istemcisi(a.dil)
yanit = Y.yukle(yt, oge, a.dil, "private" if a.gizlilik == "private" else "public", zaman)
vid = yanit["id"]; sn = yanit.get("snippet", {})
print(f"Yüklendi: https://youtube.com/watch?v={vid} | kanal: {sn.get('channelTitle')} | durum: {yanit.get('status', {}).get('privacyStatus')} | planlanan: {yanit.get('status', {}).get('publishAt')}")
kayitlar.append({"ad": a.ad, "video_id": vid, "gizlilik": a.gizlilik, "tarih": simdi.isoformat(timespec="seconds"),
                 **({"yayin": zaman.isoformat(timespec="seconds")} if zaman else {})})
Y.durum_yaz(durum)
if kapak_koy(yt, vid, Y.KOK / bilgi["kapak"]):
    kayitlar[-1]["kapak"] = True; Y.durum_yaz(durum)
