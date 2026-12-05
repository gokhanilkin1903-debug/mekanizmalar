"""Bölüm 32 (4 zamanlı motor, 46 sn) seslendirme metinleri: her satır kendi sahnesine hizalı."""
import json
SLOTS = [(0.3, 4.3), (4.7, 10.8), (11.1, 14.9), (15.1, 19.4), (19.6, 23.9), (24.1, 28.4), (28.6, 32.9), (33.3, 38.0), (38.4, 42.4), (42.7, 46.0)]
T = {"32": {
 "tr": ["Arabanın motoru tek çevrimde tam olarak ne yapar?",
        "Piston, krank, iki supap, kam milleri ve buji; hepsi milimetrik zamanlamayla çalışır.",
        "Bir çevrim dört zamandır; krank mili iki tur döner.",
        "Bir, emme: piston iner, emme supabı açılır, karışım dolar.",
        "İki, sıkıştırma: supaplar kapanır, karışım onda birine sıkışır.",
        "Üç, ateşleme: buji çakar ve patlama pistonu aşağı iter.",
        "Dört, egzoz: egzoz supabı açılır, yanmış gaz dışarı atılır.",
        "Kam mili krankın yarı hızında döner; her supap iki turda bir açılır.",
        "Otomobillerden jeneratörlere, dünyanın en yaygın motoru.",
        "Yeni mekanizmalar için takip et!"],
 "en": ["What does a car engine actually do in one cycle?",
        "A piston, a crankshaft, two valves, camshafts and a spark plug, all in precise timing.",
        "One cycle has four strokes, and the crankshaft turns twice.",
        "One, intake: the piston drops and the mixture flows in.",
        "Two, compression: the valves close and the mixture is squeezed to a tenth.",
        "Three, power: the spark fires and the blast drives the piston down.",
        "Four, exhaust: the exhaust valve opens and the burnt gas is pushed out.",
        "The camshafts turn at half speed, so each valve opens once every two turns.",
        "From cars to generators, it's the world's most common engine.",
        "Follow for more mechanisms!"]}}
if __name__ == "__main__":
    for ep, langs in T.items():
        for L, lines in langs.items():
            assert len(lines) == len(SLOTS)
            json.dump([[a, b, t] for (a, b), t in zip(SLOTS, lines)], open(f"ep{ep}_{L}.json", "w"), ensure_ascii=False)
            print(ep, L, sum(map(len, lines)), "karakter")
