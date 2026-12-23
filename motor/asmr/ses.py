#!/usr/bin/env python3
"""ASMR ses sentezi: modal (sönümlü sinüs) metal tıkırtıları, kayma, vızıltı,
çan, gümleme vb. + sentetik oda yankısı. Kullanım: ses.py olaylar.json cikti.wav
Olay biçimi: {"t": sn, "type": ad, "g": kazanç, "p": pan(-1..1), "f": frekans çarpanı, "d": süre}"""
import json, sys, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(3)


def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def modal(freqs, amps, taus, dur, noise=0.0, ntau=0.004, jitter=0.0):
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for f, a, ta in zip(freqs, amps, taus):
        f = f * (1 + jitter * rng.standard_normal())
        out += a * np.sin(2 * np.pi * f * t + rng.random() * 6.28) * np.exp(-t / ta)
    if noise:
        out += noise * rng.standard_normal(n) * np.exp(-t / ntau)
    # yumuşak atak (tık sesi kırpılmasın)
    a = min(n, int(0.0008 * SR)); out[:a] *= np.linspace(0, 1, a)
    return out


def bandnoise(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)


def ev_sound(e):
    k, f, d = e["type"], e.get("f", 1.0), e.get("d", 0.3)
    if k == "tick":      # küçük metal pim yuvaya giriyor
        return modal([3100 * f, 5200 * f, 7900 * f], [0.5, 0.3, 0.15], [0.012, 0.008, 0.005], 0.08, noise=0.25, ntau=0.0015, jitter=0.02)
    if k == "clack":     # tekerin kilitlenmesi: daha dolgun metal vuruş
        return modal([820 * f, 1930 * f, 3350 * f, 5100 * f], [0.6, 0.45, 0.3, 0.15], [0.05, 0.03, 0.018, 0.01], 0.3, noise=0.35, ntau=0.002, jitter=0.01)
    if k == "snap":      # parça yerine "çıt" diye oturuyor
        return modal([2400 * f, 4100 * f, 6600 * f, 980 * f], [0.5, 0.35, 0.2, 0.35], [0.02, 0.012, 0.007, 0.05], 0.25, noise=0.5, ntau=0.0018, jitter=0.02)
    if k == "thud":      # ağır parça tabana oturuyor
        return modal([95 * f, 160 * f, 420 * f], [0.9, 0.5, 0.2], [0.12, 0.08, 0.03], 0.6, noise=0.3, ntau=0.006)
    if k == "boom":      # dev topun duvara gömülmesi: derin, kısa kuyruklu gümbürtü
        return modal([48 * f, 74 * f, 118 * f, 240 * f], [1.0, 0.7, 0.45, 0.2], [0.34, 0.24, 0.14, 0.05], 1.4, noise=0.5, ntau=0.02)
    if k == "slide":     # pim yuvada kayıyor: kısa sürtünme
        n = int(d * SR); y = bandnoise(n, 1800, 7000) * np.sin(np.linspace(0, np.pi, n)) ** 2; return y * 0.12
    if k == "whoosh":
        n = int(d * SR); w = np.sin(np.linspace(0, np.pi, n)) ** 3
        lo = bandnoise(n, 200, 1500); hi = bandnoise(n, 1500, 5000)
        return (lo * 0.7 + hi * 0.3 * np.linspace(0, 1, n)) * w * 0.35
    if k == "bell":      # zil: uzun, inharmonik
        b = 880 * f
        return modal([b, b * 2.76, b * 5.4, b * 8.93, b * 0.5], [0.6, 0.35, 0.2, 0.1, 0.15], [2.2, 1.2, 0.6, 0.3, 1.5], 3.5, noise=0.3, ntau=0.002)
    if k == "ding":
        b = 1320 * f
        return modal([b, b * 2.0, b * 3.01], [0.5, 0.2, 0.08], [0.9, 0.5, 0.2], 1.5, noise=0.1, ntau=0.001)
    if k == "pin":       # kilit pimi yayla düşüyor/kalkıyor
        return modal([4300 * f, 6900 * f, 2100 * f], [0.35, 0.2, 0.2], [0.018, 0.01, 0.03], 0.12, noise=0.3, ntau=0.0012, jitter=0.03)
    if k == "turn":      # anahtar dönerken düzenli tıkırtı + sürtünme
        n = int(d * SR); y = bandnoise(n, 900, 4000) * 0.05 * np.sin(np.linspace(0, np.pi, n)) ** 0.5; return y
    if k == "latch":     # kilit açılma "klak"
        return modal([620 * f, 1450 * f, 2900 * f, 180 * f], [0.6, 0.45, 0.25, 0.5], [0.07, 0.04, 0.02, 0.08], 0.45, noise=0.5, ntau=0.003)
    if k == "roll":      # bilye yuvarlanıyor
        n = int(d * SR); t = np.arange(n) / SR
        y = bandnoise(n, 300, 2400) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t) ** 2) * 0.12
        a = min(n // 4, int(0.05 * SR)); y[:a] *= np.linspace(0, 1, a); y[-a:] *= np.linspace(1, 0, a); return y
    if k == "knock":     # tahta vuruşu
        return modal([310 * f, 720 * f, 1180 * f], [0.7, 0.4, 0.2], [0.04, 0.025, 0.012], 0.25, noise=0.4, ntau=0.003)
    if k == "crack":     # betonda çatırtı
        n = int(0.5 * SR); y = np.zeros(n)
        for _ in range(9):
            s = int(rng.random() * 0.35 * SR); m = modal([1500 + 3000 * rng.random(), 400 + 400 * rng.random()], [0.3, 0.3], [0.004, 0.02], 0.08, noise=0.6, ntau=0.002); y[s:s + len(m)] += m[: n - s]
        return y * 0.7
    if k == "pop":       # sayaç / yazı çıkışı için yumuşak "pop"
        n = int(0.12 * SR); t = np.arange(n) / SR; fr = 500 * f * np.exp(-t / 0.03) + 180
        return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.035) * 0.5
    if k == "rise":      # gerilim yükselişi
        n = int(d * SR); t = np.arange(n) / SR; fr = 110 * f * (1 + 1.5 * t / d)
        y = (np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(fr) / SR)) * (t / d) ** 2 * 0.25
        return y
    if k == "chime":     # doğru cevap: iki notalı arpej
        a = modal([1046, 2093], [0.5, 0.15], [0.6, 0.3], 0.9); b = modal([1568, 3136], [0.5, 0.15], [0.8, 0.3], 1.2)
        y = np.zeros(int(1.4 * SR)); y[: len(a)] += a; s = int(0.13 * SR); y[s:s + len(b)] += b[: len(y) - s]; return y * 0.8
    if k == "strain":    # dişliler kilitlenip zorlanıyor: metal gıcırtı
        n = int(d * SR); t = np.arange(n) / SR
        fr = 210 + 25 * np.sin(2 * np.pi * 3.1 * t) + 10 * rng.standard_normal(n).cumsum() / np.sqrt(n)
        y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * 0.3 + np.sin(2 * np.pi * np.cumsum(fr * 2.71) / SR) * 0.15
        y *= np.sin(np.linspace(0, np.pi, n)) ** 0.6 * (0.6 + 0.4 * bandnoise(n, 2, 18))
        return y * 0.5
    if k == "marimba":   # yumuşak tahta tuş notası (f=1 → do5)
        b = 523.25 * f
        return modal([b, b * 3.93, b * 9.2], [0.6, 0.18, 0.05], [0.38, 0.09, 0.03], 1.2, noise=0.05, ntau=0.002)
    if k == "cam":       # ksilofon / metal çubuk notası
        b = 1046.5 * f
        return modal([b, b * 2.76, b * 5.4], [0.6, 0.2, 0.08], [0.8, 0.25, 0.08], 1.8, noise=0.12, ntau=0.0015)
    if k == "puf":       # silindir ateşlemesi: boğuk pat
        n = int(0.4 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * (70 * f * t + 1.3 * (1 - np.exp(-t / 0.02)))) * np.exp(-t / 0.07) * 0.8 + bandnoise(n, 120, 900) * np.exp(-t / 0.05) * 0.5)
    if k == "kesis":     # ince metal yaprakların birbirine sürtünmesi
        n = int(d * SR); w = np.sin(np.linspace(0, np.pi, n)) ** 1.3
        return (bandnoise(n, 2600 * f, 8500 * f) * 0.10 + bandnoise(n, 700 * f, 2200 * f) * 0.06) * w * (0.75 + 0.25 * np.sin(np.linspace(0, 60, n)))
    if k == "domino":    # tahta/taş domino tıkı
        return modal([1250 * f, 2380 * f, 3900 * f, 520 * f], [0.55, 0.35, 0.15, 0.3], [0.014, 0.009, 0.005, 0.025], 0.12, noise=0.35, ntau=0.0015, jitter=0.03)
    if k == "tus":       # mekanik klavye: basış klik + dip vuruşu
        a = modal([3600 * f, 5900 * f, 2200 * f], [0.5, 0.35, 0.25], [0.008, 0.005, 0.012], 0.25, noise=0.5, ntau=0.0012)
        b = modal([420 * f, 910 * f, 1700 * f], [0.7, 0.4, 0.2], [0.03, 0.018, 0.01], 0.2, noise=0.3, ntau=0.002)
        s = int(0.035 * SR); a[s:s + len(b)] += b[: len(a) - s]; return a
    if k == "tusy":      # tuşun geri dönüşü
        return modal([1900 * f, 3400 * f, 700 * f], [0.4, 0.3, 0.3], [0.012, 0.008, 0.02], 0.12, noise=0.3, ntau=0.0015) * 0.6
    if k == "balon":     # balon patlaması
        n = int(0.35 * SR); t = np.arange(n) / SR
        return rng.standard_normal(n) * np.exp(-t / 0.012) * 0.9 + np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.05) * 0.7
    if k == "yay":       # yay titreşimi: boing
        n = int(0.7 * SR); t = np.arange(n) / SR; fr = 190 * f * (1 + 0.25 * np.exp(-t / 0.12) * np.sin(2 * np.pi * 17 * t))
        return (np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.5 * np.sin(6.2 * np.pi * np.cumsum(fr) / SR)) * np.exp(-t / 0.2) * 0.35
    if k == "alev":      # ampul yanışı / elektrik "vınn"
        n = int(0.6 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 100 * t) * 0.3 + np.sin(2 * np.pi * 400 * t) * 0.1) * np.exp(-t / 0.2) + modal([5200, 7900], [0.3, 0.2], [0.03, 0.02], 0.6, noise=0.3, ntau=0.001)
    raise ValueError(k)


def bed(kind, n, e):
    t = np.arange(n) / SR
    if kind == "whir":   # yumuşak mekanik uğultu
        y = bandnoise(n, 60, 380) * 0.05 + 0.025 * np.sin(2 * np.pi * 55 * t) + bandnoise(n, 2000, 6000) * 0.006
        return y
    if kind == "motor":  # hızlı motor: yüksek vızıltı + dişli kavrama
        f0 = e.get("f", 50)
        y = 0.06 * np.sin(2 * np.pi * f0 * t) + 0.03 * np.sin(2 * np.pi * f0 * 2 * t) + 0.02 * np.sin(2 * np.pi * f0 * 7.3 * t)
        return y + bandnoise(n, 400, 3000) * 0.015
    if kind == "ruzgar":  # dönen kanatların hava sesi
        f0 = e.get("f", 6); y = bandnoise(n, 150, 1400) * 0.11 + bandnoise(n, 1400, 5000) * 0.02
        return y * (0.65 + 0.35 * np.sin(2 * np.pi * f0 * t))
    if kind == "room":
        return bandnoise(n, 40, 600) * 0.012
    return np.zeros(n)


def reverb_ir(sec=1.6, pre=0.012, damp=4.5):
    n = int(sec * SR); t = np.arange(n) / SR
    ir = np.zeros((2, n))
    for c in range(2):
        r = rng.standard_normal(n) * np.exp(-t * damp)
        # yüksek frekansları zamanla söndür (basit tek kutuplu alçak geçiren, artan katsayı)
        X = np.fft.rfft(r); f = np.fft.rfftfreq(n, 1 / SR); X *= 1 / (1 + (f / 5000) ** 2); r = np.fft.irfft(X, n)
        s = int(pre * SR) + c * 37; ir[c, s:] = r[: n - s]
    return ir / np.abs(ir).max() * 0.5


def conv(x, h):
    n = len(x) + len(h) - 1; N = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(h, N), N)[:n]


def main():
    spec = json.load(open(sys.argv[1])); out = sys.argv[2]
    dur = spec["dur"]; loop = spec.get("loop", False); tail = 3.0
    n = int((dur + tail) * SR); L = np.zeros(n); R = np.zeros(n)
    for e in spec["ev"]:
        y = ev_sound(e) * e.get("g", 1.0); p = e.get("p", 0.0)
        s = int(e["t"] * SR)
        if s < 0 or s >= n: continue
        m = min(len(y), n - s)
        gl, gr = np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)
        L[s:s + m] += y[:m] * gl * 1.41; R[s:s + m] += y[:m] * gr * 1.41
    for b in spec.get("beds", ([{"kind": spec["bed"]}] if spec.get("bed") else [])):
        a, z = b.get("a", 0), b.get("b", dur); s, m = int(a * SR), int((z - a) * SR)
        y = bed(b["kind"], m, b) * b.get("g", 1.0)
        fi = int(b.get("fi", 0 if loop else 0.3) * SR); fo = int(b.get("fo", 0 if loop else 0.5) * SR)
        if fi: y[:fi] *= np.linspace(0, 1, fi)
        if fo: y[-fo:] *= np.linspace(1, 0, fo)
        L[s:s + m] += y; R[s:s + m] += y * 0.97
    ir = reverb_ir(spec.get("rev", 1.4))
    wet = spec.get("wet", 0.22)
    L2 = L + wet * conv(L, ir[0])[:n]; R2 = R + wet * conv(R, ir[1])[:n]
    if loop:  # kuyruğu başa sar → kusursuz döngü
        m = int(dur * SR); L2[: n - m] += L2[m:]; R2[: n - m] += R2[m:]; L2, R2 = L2[:m], R2[:m]
    else:
        m = int(dur * SR); L2, R2 = L2[:m], R2[:m]
        f = int(0.05 * SR); L2[-f:] *= np.linspace(1, 0, f); R2[-f:] *= np.linspace(1, 0, f)
    st = np.stack([L2, R2], 1); pk = np.abs(st).max(); st = st / pk * 0.89 if pk > 0 else st
    st = np.tanh(st * 1.15) / np.tanh(1.15)
    with wave.open(out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32000).astype("<i2").tobytes())


if __name__ == "__main__":
    main()
