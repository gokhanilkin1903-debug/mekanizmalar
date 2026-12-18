"""46 sn'lik bir SFX dosyasını motor/eps/kisa.js'teki zaman eşlemesiyle kısa sürüme sıkıştırır.
Kullanım: python3 sfx_sikistir.py giris46.wav cikti.wav"""
import re, subprocess, sys
from pathlib import Path
src = (Path(__file__).resolve().parent.parent / "motor/eps/kisa.js").read_text()
W = [[float(a), float(b)] for a, b in re.findall(r"\[([\d.]+), ([\d.]+)\]", src.split("WARP =")[1].split(";")[0])]
f, labs = [], ""
for i in range(len(W) - 1):
    (o0, s0), (o1, s1) = W[i], W[i + 1]; r = ((s1 - s0) / (o1 - o0)) ** 0.5
    f.append(f"[0]atrim={s0}:{s1},asetpts=PTS-STARTPTS,atempo={r:.5f},atempo={r:.5f}[a{i}]"); labs += f"[a{i}]"
out = W[-1][0]
f.append(f"{labs}concat=n={len(W)-1}:v=0:a=1,apad=whole_dur={out},atrim=0:{out}[o]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", sys.argv[1], "-filter_complex", ";".join(f), "-map", "[o]", "-ar", "44100", sys.argv[2]], check=True)
