"""ASMR deneme serisini yükler: yayin/asmr_plan.json'daki sırayla, her gün bir video.

Yayın saati: kanalın yerel saatiyle 13:00 (TR İstanbul, EN New York); normal bölümler 19:00'da kalır.
Video, yayın gününden en fazla TAMPON_GUN gün önce özel yüklenip YouTube'un zamanlayıcısına bırakılır.
Her çalışmada kanal başına en fazla bir ASMR videosu yüklenir (günlük API kotası).
Kayıt: yayin/durum.json -> "asmr" -> dil.

Kullanım: python3 yayin/asmr_yukle.py --dil tr [--deneme]
"""
import argparse, datetime, json, os, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import yukle as Y

PLAN = Y.KOK / "yayin" / "asmr_plan.json"


def takvim(plan, dil):
    """[(öğe, yayın zamanı UTC), ...]"""
    from zoneinfo import ZoneInfo
    tz = ZoneInfo(Y.YAYIN_SAATI[dil][0])
    g0 = datetime.date.fromisoformat(plan["baslangic"])
    out = []
    for i, o in enumerate(plan["sira"]):
        g = g0 + datetime.timedelta(days=i)
        out.append((o, datetime.datetime(g.year, g.month, g.day, plan["saat"], 0, tzinfo=tz).astimezone(datetime.timezone.utc)))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dil", choices=["tr", "en"], required=True)
    ap.add_argument("--deneme", action="store_true", help="yüklemeden ne yükleneceğini göster")
    a = ap.parse_args()

    durdur = os.environ.get("YAYIN_DURDUR", "").strip().lower()
    if durdur in {"evet", "yes", "true", "1"} or a.dil in {p.strip() for p in durdur.replace(";", ",").split(",")}:
        print(f"ASMR: yayın durduruldu (YAYIN_DURDUR={durdur})."); return

    plan = json.loads(PLAN.read_text(encoding="utf-8"))
    durum = Y.durum_oku()
    kayit = durum.setdefault("asmr", {}).setdefault(a.dil, [])
    yuklenen = {k["ad"] for k in kayit}
    simdi = datetime.datetime.now(datetime.timezone.utc)
    sec = None
    for o, z in takvim(plan, a.dil):
        if o["ad"] in yuklenen:
            continue
        if z - simdi < Y.EN_AZ_ONCE:
            print(f"ASMR {a.dil.upper()}: '{o['ad']}' için yayın saati ({z.isoformat()}) geçti; atlandı.")
            continue
        if z - simdi <= datetime.timedelta(days=Y.TAMPON_GUN):
            sec = (o, z)
        break
    if sec is None:
        print(f"ASMR {a.dil.upper()}: şimdilik yüklenecek video yok."); return
    o, z = sec
    m = o[a.dil]
    oge = {"baslik": m["baslik"], "aciklama": f"{m['aciklama']}\n\n{plan['ek'][a.dil]}",
           "etiketler": plan["etiketler"][a.dil], "dosya": o["dosya"][a.dil]}
    print(f"ASMR {a.dil.upper()}: {o['ad']} ({o['tur']}) | {oge['baslik']} | yayın: {z.isoformat()}")
    if a.deneme:
        return
    yt = Y.youtube_istemcisi(a.dil)
    try:
        yanit = Y.yukle(yt, oge, a.dil, "private", z)
    except Exception as h:  # kota dolduysa bir sonraki çalışmada tekrar denenir
        print(f"UYARI: ASMR yüklemesi yapılamadı, sonraki çalışmada tekrar denenecek: {str(h)[:300]}"); return
    vid = yanit["id"]; sn = yanit.get("snippet", {})
    kanal_id = sn.get("channelId", "?")
    beklenen = os.environ.get(f"YT_KANAL_{a.dil.upper()}", "").strip()
    print(f"Yüklendi: https://youtube.com/shorts/{vid} | kanal: {sn.get('channelTitle')} ({kanal_id}) | planlanan: {yanit.get('status', {}).get('publishAt')}")
    if beklenen and kanal_id != beklenen:
        durum.setdefault("asmr", {}).setdefault(f"{a.dil}_yanlis_kanal", []).append({"ad": o["ad"], "video_id": vid})
        Y.durum_yaz(durum)
        print("HATA: video yanlış kanala yüklendi; sıra ilerletilmedi."); sys.exit(1)
    kayit.append({"ad": o["ad"], "tur": o["tur"], "video_id": vid, "tarih": simdi.isoformat(timespec="seconds"),
                  "yayin": z.isoformat(timespec="seconds")})
    Y.durum_yaz(durum)


if __name__ == "__main__":
    main()
