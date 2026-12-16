"""paylasim/*.md dosyalarından YouTube yayın planını (yayin/plan.json) üretir.

Kullanım:  python3 yayin/plan_olustur.py
Başlıkları değiştirmek için aşağıdaki ADLAR tablosunu düzenleyip betiği yeniden çalıştırın.
"""
import json
import re
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent

# Bölüm numarası -> (Türkçe ad, İngilizce başlıkta kullanılacak ifade)
ADLAR = {
    "01": ("Çift taraflı taç dişli", "a double-sided crown gear"),
    "02": ("Planet dişli sistemi", "a planetary gear set"),
    "03": ("Krank-biyel mekanizması", "a slider-crank"),
    "04": ("Cenevre mekanizması", "a Geneva drive"),
    "05": ("İskoç boyunduruğu", "a Scotch yoke"),
    "06": ("Sonsuz vida", "a worm drive"),
    "07": ("Kremayer ve pinyon", "a rack and pinion"),
    "08": ("Kam ve izleyici", "a cam and follower"),
    "09": ("Kardan mafsalı", "a universal joint"),
    "10": ("Cırcır mekanizması", "a ratchet and pawl"),
    "11": ("Dört çubuk mekanizması", "a four-bar linkage"),
    "12": ("Diferansiyel", "a differential"),
    "13": ("Zincir ve dişli", "a chain and sprocket"),
    "14": ("Wankel motor", "a Wankel rotary engine"),
    "15": ("Vidalı mil", "a lead screw"),
    "16": ("Dişli dizisi", "a compound gear train"),
    "17": ("Hızlı geri dönüş mekanizması", "a quick-return mechanism"),
    "18": ("Tusi çifti", "the Tusi couple"),
    "19": ("Oldham kavraması", "an Oldham coupling"),
    "20": ("Pantograf", "a pantograph"),
    "21": ("Eğik plakalı pompa", "a swashplate pump"),
    "22": ("Stirling motoru", "a Stirling engine"),
    "23": ("Çapa eşapmanı", "an anchor escapement"),
    "24": ("CVT şanzıman", "a CVT"),
    "25": ("Peaucellier–Lipkin bağlantısı", "the Peaucellier–Lipkin linkage"),
    "26": ("Sikloid redüktör", "a cycloidal drive"),
    "27": ("Harmonik redüktör", "a harmonic drive"),
    "28": ("Jansen bacağı", "the Jansen linkage"),
    "29": ("Diz mafsalı (pres)", "a toggle press"),
    "30": ("Ackermann direksiyon", "Ackermann steering"),
    "31": ("Rulman", "a ball bearing"),
    "32": ("4 zamanlı motor", "a four-stroke engine"),
    "33": ("Silindir kilit", "a pin tumbler lock"),
    "34": ("Disk fren", "a disc brake"),
    "35": ("Dişli pompa", "a gear pump"),
    "36": ("Turbo şarj", "a turbocharger"),
    "37": ("Debriyaj", "a clutch"),
    "38": ("Buhar makinesi", "a steam engine"),
    "39": ("Watt regülatörü", "a centrifugal governor"),
    "40": ("Hidrolik kriko", "a hydraulic jack"),
    "41": ("Palanga", "a block and tackle"),
    "42": ("Fermuar", "a zipper"),
    "43": ("Tıklamalı kalem", "a click pen"),
    "44": ("Rezervuar", "a toilet cistern"),
    "45": ("Kapı mandalı", "a door latch"),
    "46": ("Şemsiye", "an umbrella"),
    "47": ("Makas kriko", "a scissor jack"),
    "48": ("Vantilatör salınımı", "an oscillating fan"),
    "49": ("Mekanik sayaç", "a mechanical counter"),
    "50": ("Asansör güvenlik freni", "an elevator safety brake"),
    "51": ("Konserve açacağı", "a can opener"),
    "52": ("Manuel şanzıman", "a manual gearbox"),
    "53": ("Daktilo", "a typewriter"),
    "54": ("Kanatlı tirbuşon", "a winged corkscrew"),
    "55": ("Müzik kutusu", "a music box"),
    "56": ("Zımba", "a stapler"),
    "57": ("Arka aktarıcı", "a bike derailleur"),
    "58": ("El tulumbası", "a hand water pump"),
    "59": ("Şifreli kilit", "a combination lock"),
    "60": ("Metronom", "a metronome"),
    "61": ("Şerit metre", "a tape measure"),
    "62": ("Arşimet vidası", "an Archimedes screw"),
    "63": ("Silecek mekanizması", "windshield wipers"),
    "64": ("Piyano mekanizması", "a piano action"),
    "65": ("Bisiklet zili", "a bicycle bell"),
    "66": ("Çek-bırak araba", "a pull-back toy car"),
    "67": ("Mekanik baskül", "a mechanical scale"),
}

ORTAK = {
    "tr": "💬 Sıradaki mekanizma ne olsun? Yorumlara yaz!\n🔔 Her gün 19:00'da yeni bir mekanizma için abone ol.\n\n🇬🇧 English: youtube.com/@SecretofMechanisms\n\n#mekanizma #mühendislik #makine #nasılçalışır #bilim #eğitim #3danimasyon #shorts",
    "en": "💬 Which mechanism should be next? Tell us in the comments!\n🔔 Subscribe for a new mechanism every day.\n\n🇹🇷 Türkçe: youtube.com/@mekanizmalarinsirri\n\n#mechanism #engineering #mechanical #howitworks #science #education #3danimation #shorts",
}
ETIKETLER = {
    "tr": ["mekanizma", "mühendislik", "makine", "nasıl çalışır", "bilim", "eğitim", "3d animasyon", "makine mühendisliği"],
    "en": ["mechanism", "engineering", "mechanical engineering", "how it works", "science", "education", "3d animation"],
}

# Kısa sürüm denemesi: bu bölümler 46 yerine ~33 sn ve sonda abone kartıyla yayınlanır.
# Karşılaştırma: 32-35 (kısa) ile 36-39 (46 sn) izlenme süresi ve abone dönüşümü.
KISA_DENEME = {"32", "33", "34", "35"}

# Oynatma listeleri (yayin/yukle.py videoları otomatik ekler, izin varsa).
LISTE = {}
for _l, _nolar in {
    "disli": "01 02 06 07 09 13 16 19 26 27 31",
    "araba": "12 14 21 22 24 30 32 34 35 36 37 38 52 63",
    "hareket": "03 04 05 08 10 11 15 17 18 20 23 25 28 29 39",
    "gundelik": "33 40 41 42 43 44 45 46 47 48 49 50 51 53 54 55 56 57 58 59 60 61 62 64 65 66 67",
}.items():
    for _n in _nolar.split():
        LISTE[_n] = _l


def metinleri_oku():
    """paylasim/*.md içindeki '## NN · Ad' başlıklarının altındaki TR/EN satırlarını okur."""
    metin = {}
    for md in sorted((KOK / "paylasim").glob("*.md")):
        bolum = None
        for satir in md.read_text(encoding="utf-8").splitlines():
            m = re.match(r"^## (\d{2}) ·", satir)
            if m:
                bolum = m.group(1)
                metin.setdefault(bolum, {})
                continue
            m = re.match(r"^- \*\*(TR|EN):\*\* (.+)$", satir)
            if m and bolum:
                metin[bolum][m.group(1).lower()] = m.group(2).strip()
    return metin


def main():
    metin = metinleri_oku()
    plan = {"tr": [], "en": []}
    for no, (ad_tr, ad_en) in ADLAR.items():
        for dil, ad in (("tr", ad_tr), ("en", ad_en)):
            dosya = f"videolar/mekanizma_{no}_{dil}.mp4"
            if no in KISA_DENEME:  # ~33 sn'lik kısa sürüm + abone kartı denemesi
                dosya = f"videolar/mekanizma_{no}_kisa_{dil}.mp4"
            if not (KOK / dosya).exists():
                raise SystemExit(f"Video bulunamadı: {dosya}")
            aciklama = metin.get(no, {}).get(dil)
            if not aciklama:
                raise SystemExit(f"Paylaşım metni eksik: bölüm {no} ({dil})")
            baslik = f"{ad} nasıl çalışır? | Mekanizma #{no}" if dil == "tr" else f"How {ad} works | Mechanism #{no}"
            plan[dil].append({
                "bolum": no,
                "dosya": dosya,
                "baslik": baslik[:100],
                "aciklama": f"{aciklama}\n\n{ORTAK[dil]}",
                "etiketler": ETIKETLER[dil],
                "liste": LISTE[no],
            })
    hedef = KOK / "yayin" / "plan.json"
    hedef.write_text(json.dumps(plan, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{hedef.relative_to(KOK)}: {len(plan['tr'])} TR + {len(plan['en'])} EN video")


if __name__ == "__main__":
    main()
