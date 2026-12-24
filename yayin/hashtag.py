"""Hashtag kuralı: her videoda en fazla 3 hashtag, açıklamanın en sonunda (başlıkta hashtag yok).

Kitaplık:  hashtag.sade(aciklama, dil, tur)  tur: bolum | asmr | derleme
Komut:     python3 yayin/hashtag.py --dil tr   -> YouTube'a daha önce yüklenmiş videoların açıklamasını düzeltir.
           Yükleme izni buna yetmez; youtube.force-ssl kapsamı yoksa sessizce atlar (bkz. KURULUM.md).
"""
import re

EN_COK = 3
ANA = {
    "bolum": {"tr": ["#mekanizma", "#shorts"], "en": ["#mechanism", "#shorts"]},
    "asmr": {"tr": ["#asmr", "#mekanizma", "#shorts"], "en": ["#asmr", "#satisfying", "#shorts"]},
    "derleme": {"tr": ["#mekanizma", "#mühendislik", "#nasılçalışır"], "en": ["#mechanism", "#engineering", "#howitworks"]},
}
GENEL = {"tr": "#mühendislik", "en": "#engineering"}
DESEN = re.compile(r"#(?=\w*[^\W\d])\w+")  # en az bir harf: '#16' gibi bölüm numaraları hashtag sayılmaz


def sade(aciklama, dil, tur):
    """Metindeki bütün hashtag'leri çıkarır, sona en fazla 3 tane koyar. Bölümlerde ilk sıraya videoya özel olan gelir."""
    etiket = list(ANA[tur][dil])
    if tur == "bolum":
        ilk = aciklama.split("\n\n")[0]
        ozel = [h for h in DESEN.findall(ilk) if h.lower() not in etiket and h.lower() != GENEL[dil]]
        etiket.insert(0, ozel[0] if ozel else GENEL[dil])
    govde = DESEN.sub("", aciklama)
    govde = re.sub(r"[ \t]+\n", "\n", re.sub(r"[ \t]{2,}", " ", govde)).strip()
    return f"{re.sub(chr(10) + '{3,}', chr(10) * 2, govde)}\n\n{' '.join(etiket[:EN_COK])}"


def main():
    import argparse
    import sys
    from pathlib import Path
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import yukle as Y
    from googleapiclient.errors import HttpError

    ap = argparse.ArgumentParser()
    ap.add_argument("--dil", choices=["tr", "en"], required=True)
    ap.add_argument("--sinir", type=int, default=2, help="bir çalışmada en fazla kaç video (günlük API kotası)")
    a = ap.parse_args()
    durum = Y.durum_oku()
    kayitlar = ([(k, "bolum") for k in durum.get(a.dil, [])] + [(k, "asmr") for k in durum.get("asmr", {}).get(a.dil, [])]
                + [(k, "derleme") for k in durum.get("ozel", {}).get(a.dil, [])])
    bekleyen = [(k, tur) for k, tur in kayitlar if not k.get("hashtag")]
    if not bekleyen:
        return
    yt = Y.youtube_istemcisi(a.dil)
    try:
        for k, tur in bekleyen[:a.sinir]:
            y = yt.videos().list(part="snippet", id=k["video_id"]).execute().get("items", [])
            if y:  # silinmiş video olabilir
                s = y[0]["snippet"]
                if len(DESEN.findall(s["description"])) > EN_COK:
                    # update, gönderilmeyen alanları siler: eldeki alanların hepsi geri yazılır
                    yeni = {x: s[x] for x in ("title", "tags", "categoryId", "defaultLanguage", "defaultAudioLanguage") if x in s}
                    yeni["description"] = sade(s["description"], a.dil, tur)
                    yt.videos().update(part="snippet", body={"id": k["video_id"], "snippet": yeni}).execute()
                    print(f"  hashtag sadeleştirildi: {k['video_id']}")
            k["hashtag"] = True
            Y.durum_yaz(durum)
    except HttpError as h:
        if Y.izin_yok(h):
            print("Bilgi: yüklenmiş videoların hashtag'lerini düzeltmek için ek izin yok; atlandı (yayin/KURULUM.md).")
        else:
            print(f"UYARI: hashtag düzeltmesi yapılamadı: {h}")


if __name__ == "__main__":
    main()
