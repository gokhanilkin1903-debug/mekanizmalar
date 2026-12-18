"""Derleme videosunun YouTube bölüm zamanlarını hesaplar (ilk bölüm girişi de kapsar, 0:00).
Kullanım: python3 bolumler.py <derleme> <dil>  -> bolumler_<derleme>_<dil>.txt"""
import json, subprocess, sys
from pathlib import Path
AD, L = sys.argv[1], sys.argv[2]; K = Path(__file__).resolve().parent
d = json.loads((K / "derleme.json").read_text())[AD][L]
p = json.loads((K / f"giris_{AD}_{L}" / "plan.json").read_text())[0]
t = max(4.0, round(p["start"] + p["final"] + 0.6, 2)); satir = []
for i, b in enumerate(d["bolumler"]):
    bas = 0 if i == 0 else t
    satir.append(f"{int(bas // 60)}:{int(bas % 60):02d} {b.get('bolum_adi', b['ad'])}")
    t += float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(K.parent / "videolar" / f"mekanizma_{b['no']}_{L}.mp4")]))
(K / f"bolumler_{AD}_{L}.txt").write_text("\n".join(satir) + "\n")
print("\n".join(satir))
