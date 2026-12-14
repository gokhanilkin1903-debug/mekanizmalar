"""Kısa sürüm (~33 sn) deneme bölümleri: 32k-35k. motor/eps/kisa.js'teki zaman eşlemesine hizalı.
Kullanım: python3 scripts6.py 33k   -> ep33k_tr.json, ep33k_en.json"""
import json, sys
SLOTS = [(0.3, 3.9), (4.2, 8.5), (8.7, 10.5), (10.7, 14.0), (14.2, 17.5), (17.7, 21.0), (21.2, 24.4), (24.7, 27.9), (28.1, 30.2), (30.4, 33.4)]
CTA = {"tr": "Abone ol, her gün yeni bir mekanizma!", "en": "Subscribe for a new mechanism every day!"}
T = {
 "32k": {
  "tr": ["Arabanın motoru tek çevrimde ne yapar?", "Piston, krank, supaplar, kam mili ve buji.", "Dört zaman, iki tur.",
         "Emme: piston iner, karışım dolar.", "Sıkıştırma: karışım onda birine sıkışır.", "Ateşleme: buji çakar, piston itilir.",
         "Egzoz: yanmış gaz dışarı atılır.", "Kam mili krankın yarı hızında döner.", "Dünyanın en yaygın motoru."],
  "en": ["What does a car engine do in one cycle?", "Piston, crankshaft, valves, camshafts, spark plug.", "Four strokes, two turns.",
         "Intake: the piston drops, mixture flows in.", "Compression: squeezed to a tenth.", "Power: the spark fires, the piston is driven.",
         "Exhaust: the burnt gas is pushed out.", "The camshaft turns at half crank speed.", "The world's most common engine."]},
 "33k": {
  "tr": ["Anahtar bir kilidi nasıl açar?", "Gövde, göbek, alt ve üst pimler, yaylar.", "Pimler çizgiyi kilitler.",
         "Yanlış anahtar: pimler yanlış yükseklikte.", "Doğru anahtar: her pim çizgiye oturur.", "Çizgi açıldı, göbek dönebilir.",
         "Kam, kilit dilini çeker, kapı açılır.", "Beş pim, on derinlik: yüz bin anahtar.", "Kapılardan asma kilitlere."],
  "en": ["How does a key open a lock?", "Housing, plug, key pins, driver pins, springs.", "Pins block the line.",
         "Wrong key: the pins stop at the wrong heights.", "Right key: every pin meets the shear line.", "The line is clear, the plug turns.",
         "The cam pulls the bolt, the door opens.", "Five pins, ten depths: a hundred thousand keys.", "From front doors to padlocks."]},
 "34k": {
  "tr": ["Hızla giden bir araba nasıl durur?", "Pedal, ana merkez, hidrolik hat, kaliper, disk.", "Kuvveti sıvı taşır.",
         "Pedala basarsın, piston sıvıyı iter.", "Sıvı sıkışmaz, basınç kalipere ulaşır.", "Kaliper balataları diske bastırır.",
         "Sürtünme, hareketi ısıya çevirir.", "Pedal ve hidrolik kuvveti otuz kat büyütür.", "Arabalardan trenlere."],
  "en": ["How does a speeding car stop?", "Pedal, master cylinder, line, caliper, pads, disc.", "Fluid carries the force.",
         "You press, the master piston pushes fluid.", "Fluid can't compress, so the pressure arrives.", "The caliper presses the pads onto the disc.",
         "Friction turns motion into heat.", "Lever and hydraulics multiply force thirty times.", "From cars to trains."]},
 "35k": {
  "tr": ["Motor yağı iki dişliyle nasıl pompalanır?", "Tahrik dişlisi, tahrikli dişli, gövde ve ağızlar.", "Yağ kenardan gider.",
         "Dişler ayrılır, boşluk yağı emer.", "Yağ, diş boşluklarında taşınır.", "Dişler kavraşır, yağı dışarı iter.",
         "Ortası kapalı, yağ geri dönemez.", "Turda yirmi mililitre, dakikada otuz litre.", "Motorlardan iş makinelerine."],
  "en": ["How do two gears pump engine oil?", "Drive gear, driven gear, housing, inlet, outlet.", "Oil goes around.",
         "Teeth separate, the gap sucks oil in.", "Oil rides in the tooth gaps.", "Teeth mesh and push the oil out.",
         "The middle is sealed, no way back.", "Twenty milliliters a turn, thirty liters a minute.", "From engines to excavators."]},
}
if __name__ == "__main__":
    ep = sys.argv[1]
    for L, lines in T[ep].items():
        lines = lines + [CTA[L]]
        assert len(lines) == len(SLOTS)
        json.dump([[a, b, t] for (a, b), t in zip(SLOTS, lines)], open(f"ep{ep}_{L}.json", "w"), ensure_ascii=False)
        print(ep, L, sum(map(len, lines)), "karakter")
