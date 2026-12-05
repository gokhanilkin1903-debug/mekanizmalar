"""Bölüm 33 ve sonrası (46 sn format) seslendirme metinleri. Her satır kendi sahnesine hizalı.
Kullanım: python3 scripts5.py 33   -> ep33_tr.json, ep33_en.json"""
import json, sys
from scripts4 import SLOTS
T = {
 "33": {
  "tr": ["Anahtar bir kilidi nasıl açar?",
         "Sabit bir gövde, dönebilen bir göbek, alt ve üst pimler ve yaylar.",
         "Anahtar yokken üst pimler kesme çizgisini kilitler.",
         "Bir: yanlış anahtar. Pimler farklı yüksekliklerde kalır.",
         "İki: doğru anahtar. Her pim tam kesme çizgisine oturur.",
         "Üç: çizgi açıldı. Göbek, alt pimlerle birlikte döner.",
         "Dört: kam, kilit dilini içeri çeker ve kapı açılır.",
         "Beş pim ve on derinlik: yüz bin farklı anahtar demek.",
         "Kapılardan asma kilitlere, yüz yılı aşkın bir buluş.",
         "Yeni mekanizmalar için takip et!"],
  "en": ["How does a key actually open a lock?",
         "A fixed housing, a turning plug, key pins, driver pins and springs.",
         "With no key, the driver pins block the shear line.",
         "One: the wrong key. The pins stop at the wrong heights.",
         "Two: the right key. Every pin meets the shear line.",
         "Three: the line is clear, and the plug turns.",
         "Four: the cam pulls the bolt in, and the door opens.",
         "Five pins and ten depths make a hundred thousand keys.",
         "From front doors to padlocks, an idea over a century old.",
         "Follow for more mechanisms!"]},
}
if __name__ == "__main__":
    for ep in sys.argv[1:] or T:
        for L, lines in T[ep].items():
            assert len(lines) == len(SLOTS)
            json.dump([[a, b, t] for (a, b), t in zip(SLOTS, lines)], open(f"ep{ep}_{L}.json", "w"), ensure_ascii=False)
            print(ep, L, sum(map(len, lines)), "karakter")
