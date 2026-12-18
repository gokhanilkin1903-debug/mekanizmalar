"""Bölüm ses efektlerini olay listesinden sentezler.

Kullanım: python3 sfx.py olaylar.json cikti.wav
Olay türleri: tick (kısa metal tık), clunk (tok mekanik vuruş), thump (patlama), whoosh (hava akışı, 'len' sn), hum (motor uğultusu, 'len' sn), note (müzik kutusu notası, 'f' Hz)
"""
import json, math, random, struct, sys, wave

SR = 44100
spec = json.load(open(sys.argv[1]))
N = int(spec["dur"] * SR)
buf = [0.0] * N
rng = random.Random(5)
TAU = 2 * math.pi


def add(n0, samples):
    for j, v in enumerate(samples):
        if 0 <= n0 + j < N:
            buf[n0 + j] += v


def tick(a):
    return [a * math.sin(TAU * 2600 * (j / SR)) * math.exp(-(j / SR) * 150) for j in range(int(0.05 * SR))]


def clunk(a):
    out, lp = [], 0.0
    for j in range(int(0.25 * SR)):
        t = j / SR
        lp += 0.15 * (rng.uniform(-1, 1) - lp)
        out.append(a * (0.7 * math.sin(TAU * 180 * t) * math.exp(-t * 30) + 0.8 * lp * math.exp(-t * 40)))
    return out


def thump(a):
    out, lp = [], 0.0
    for j in range(int(0.45 * SR)):
        t = j / SR
        lp += 0.08 * (rng.uniform(-1, 1) - lp)
        out.append(a * (0.75 * math.sin(TAU * (48 + 30 * math.exp(-t * 18)) * t) * math.exp(-t * 9) + 1.4 * lp * math.exp(-t * 22)))
    return out


def whoosh(a, length):
    out, lp, n = [], 0.0, int(length * SR)
    for j in range(n):
        lp += 0.05 * (rng.uniform(-1, 1) - lp)
        env = math.sin(math.pi * j / n) ** 2
        out.append(a * 2.2 * lp * env)
    return out


def hum(a, length, f=90):
    n = int(length * SR)
    return [a * (0.5 * math.sin(TAU * f * j / SR) + 0.25 * math.sin(TAU * 2 * f * j / SR)) * min(1, j / (0.3 * SR), (n - j) / (0.3 * SR)) for j in range(n)]


def note(a, f):
    return [a * (math.sin(TAU * f * j / SR) + 0.35 * math.sin(TAU * 2.76 * f * j / SR) * math.exp(-(j / SR) * 6)) * math.exp(-(j / SR) * 2.2) * min(1, j / 40) for j in range(int(1.6 * SR))]


for e in spec["events"]:
    n0, a = int(e["t"] * SR), e.get("a", 0.6)
    k = e["type"]
    if k == "tick": add(n0, tick(a))
    elif k == "clunk": add(n0, clunk(a))
    elif k == "thump": add(n0, thump(a))
    elif k == "whoosh": add(n0, whoosh(a, e.get("len", 1.0)))
    elif k == "note": add(n0, note(a, e.get("f", 880)))
    elif k == "hum": add(n0, hum(a, e.get("len", 1.0), e.get("f", 90)))

peak = max([abs(v) for v in buf] + [1e-9])
g = 0.8 / max(peak, 0.8)
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<hh", int(v * g * 32767), int(v * g * 32767)) for v in buf))
print(len(spec["events"]), "olay ->", sys.argv[2])
