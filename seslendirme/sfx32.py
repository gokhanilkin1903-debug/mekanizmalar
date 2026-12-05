"""Bölüm 32 için ses efektleri: her ateşlemede patlama, supap kapanışlarında tık.

Krank açısı motor/eps/ep32.js ile aynı formülle hesaplanır, böylece sesler görüntüyle tam eşleşir.
Kullanım: python3 sfx32.py cikti.wav
"""
import math
import random
import struct
import sys
import wave

DUR, SR = 46.0, 44100
WF, WS = 7.0, math.pi / 4.5
TAU = 2 * math.pi


def ss(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def omega(t):
    return WF + (WS - WF) * ss((t - 10.8) / 3.8) + (WF - WS) * ss((t - 33.0) / 2.0)


# integrate crank angle exactly like the episode (dt = 1/600), then shift so theta(15) = 4*pi*N
DT = 1 / 600
th = [0.0]
for i in range(1, int((DUR + 1) / DT) + 2):
    th.append(th[-1] + omega((i - 0.5) * DT) * DT)
raw15 = th[int(15.0 / DT)]
shift = math.ceil(raw15 / (2 * TAU)) * 2 * TAU - raw15
theta = [v + shift for v in th]


def crossings(phase_rad):
    """Times where theta passes 4*pi*N + phase_rad."""
    out = []
    for i in range(1, len(theta)):
        a, b = theta[i - 1] - phase_rad, theta[i] - phase_rad
        if math.floor(a / (2 * TAU)) != math.floor(b / (2 * TAU)) and i * DT < DUR - 0.3:
            out.append(i * DT)
    return out


N = int(DUR * SR)
buf = [0.0] * N
rng = random.Random(3)


def thump(t0, amp):
    n0, L = int(t0 * SR), int(0.45 * SR)
    lp = 0.0
    for j in range(L):
        if n0 + j >= N:
            break
        t = j / SR
        lp += 0.08 * (rng.uniform(-1, 1) - lp)          # low-passed noise
        s = 0.75 * math.sin(TAU * (48 + 30 * math.exp(-t * 18)) * t) * math.exp(-t * 9) + 1.4 * lp * math.exp(-t * 22)
        buf[n0 + j] += amp * s


def tick(t0, amp):
    n0, L = int(t0 * SR), int(0.05 * SR)
    for j in range(L):
        if n0 + j >= N:
            break
        t = j / SR
        buf[n0 + j] += amp * math.sin(TAU * 2400 * t) * math.exp(-t * 140)


for t in crossings(2 * math.pi):        # ignition at TDC between compression and power
    thump(t, 0.9)
for t in crossings(math.pi) + crossings(0.0):  # intake closes at 180 deg, exhaust at 720 deg
    tick(t, 0.25)

peak = max(abs(v) for v in buf) or 1.0
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<hh", int(v / peak * 0.8 * 32767), int(v / peak * 0.8 * 32767)) for v in buf))
print("ateşleme:", ["%.2f" % t for t in crossings(2 * math.pi)])
