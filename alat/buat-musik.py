# =====================================================================
# alat/buat-musik.py — PEMBUAT MUSIK LATAR tiap template
# Semua lagu disusun sendiri di file ini (bukan rekaman / lagu orang lain),
# jadi bebas hak cipta dan boleh dipakai untuk undangan pelanggan.
#
# Butuh: Python + numpy + scipy + ffmpeg (paket imageio-ffmpeg juga bisa).
# Jalankan:  python alat/buat-musik.py            (semua)
#            python alat/buat-musik.py jawa,bali  (sebagian)
# Hasil: web/assets/musik/<template>.mp3
#
# Cara menulis nada: "5/2 3 -" = nada ke-5 selama 2 ketuk, nada ke-3 selama
# 1 ketuk, lalu diam 1 ketuk. Angka di atas jumlah nada tangga nada = oktaf
# berikutnya; 0 dan minus = oktaf di bawahnya.
# =====================================================================
import os, subprocess, sys
from multiprocessing import Pool
import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

SR = 44100
KELUAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'assets', 'musik')
BITRATE = '96k'

MAYOR = [0, 200, 400, 500, 700, 900, 1100]
CERAH = [0, 205, 400, 703, 905]        # pentatonis cerah: do re mi sol la


# ---------- Alat musik: (frekuensi, lama, keras, rng) -> gelombang ----------

def saring(x, f, jenis='low', orde=2):
    return sosfilt(butter(orde, f, jenis, fs=SR, output='sos'), x)

def ujung(x, awal=0.003, akhir=0.05):
    a, b = max(1, int(awal * SR)), max(1, int(akhir * SR))
    x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b)
    return x

def petik(f, lama, v, rng, dengung=3.0, terang=3500, redam=0.35, badan=None):
    """Senar dipetik (Karplus-Strong)."""
    n = int(lama * SR); periode = SR / f - 1
    N = int(periode); s = periode - N
    k = int(SR / f)
    x = np.zeros(n); x[:k] = rng.uniform(-1, 1, k)
    x[:k] -= x[:k].mean()
    x = saring(x, min(terang * (0.6 + 0.6 * v), 15000), orde=1)
    d = max(1, int(k * 0.18)); y = x.copy(); y[d:] -= 0.7 * x[:-d]     # tempat memetik
    g = 10 ** (-3 / (f * dengung))
    tap = np.convolve([redam / 2, 1 - redam, redam / 2], [1 - s, s]) * g
    a = np.zeros(N + 4); a[0] = 1; a[N:N + 4] -= tap
    y = lfilter([1], a, y)
    if badan: y = y + badan[1] * sosfilt(butter(1, [badan[0] * 0.8, badan[0] * 1.25], 'band', fs=SR, output='sos'), y)
    return ujung(y / (np.abs(y).max() + 1e-9) * v, 0.001, 0.12)

def gitar(f, l, v, r):   return petik(f, max(l, 2.4), v, r, 3.2, 3000, 0.45, (190, 0.8))
def ukulele(f, l, v, r): return petik(f, max(l, 1.2), v, r, 1.3, 3800, 0.45, (380, 0.9))
def harpa(f, l, v, r):   return petik(f, max(l, 3.2), v, r, 4.2, 2400, 0.4)
def kacapi(f, l, v, r):  return petik(f, max(l, 2.4), v, r, 2.8, 6500, 0.22, (300, 0.5))
def oud(f, l, v, r):     return petik(f, max(l, 1.6), v, r, 1.8, 2600, 0.5, (160, 0.9))
def hasapi(f, l, v, r):  return petik(f, max(l, 1.6), v, r, 1.7, 4500, 0.35, (260, 0.7))
def koto(f, l, v, r):    return petik(f, max(l, 2.8), v, r, 3.2, 7000, 0.2, (240, 0.4))
def pizz(f, l, v, r):    return petik(f, max(l, .7), v, r, .7, 2600, .5, (260, .7))
def bas(f, l, v, r):     return 1.35 * saring(petik(f, max(l, 1.2), v, r, 1.8, 900, 0.6), 900)

def parsial(f, lama, daftar):
    """Jumlah nada murni: (kelipatan, keras, lama dengung T60)."""
    n = int(lama * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k, a, d in daftar:
        if f * k < SR * 0.45: y += a * np.sin(2 * np.pi * f * k * t) * np.exp(-6.9 * t / d)
    return y

def piano(f, l, v, r):
    d = np.clip(9 * (130 / f) ** 0.55, 1.5, 12); p = []
    for i in range(1, 13):
        k = i * np.sqrt(1 + 0.0004 * i * i); a = (0.55 + 0.25 * v) ** (i - 1) / i ** 0.35
        a *= abs(np.sin(np.pi * i / 8)) + 0.12
        p += [(k, a, d / (1 + 0.28 * i)), (k * 1.0007, a * 0.6, d * 1.5 / (1 + 0.28 * i))]
    n = max(0.9, min(l + 0.9, d)); y = parsial(f, n, p)
    m = int(0.02 * SR); y[:m] += saring(r.normal(0, 1, m), 1800) * 0.25 * np.linspace(1, 0, m)
    return ujung(y / np.abs(y).max() * v, 0.004, min(0.7, n / 2))

def kotakmusik(f, l, v, r): return ujung(parsial(f, 2.6, [(1, 1, 2.4), (2.0, .18, 1.2), (3.01, .22, .7), (6.2, .1, .25)]) * v * .7, 0.002, .3)
def saron(f, l, v, r):  # bilah perunggu; pasangan sumbang tipis = ombak
    return ujung(parsial(f, 3.2, [(1, 1, 3), (1.004, .6, 3), (2.76, .3, .9), (5.4, .16, .3), (8.9, .06, .12)]) * v * .55, 0.002, .4)
def gender(f, l, v, r):
    return ujung(parsial(f, 4, [(1, 1, 4), (1.006, .7, 4), (2.0, .08, 1.5), (2.76, .1, .5)]) * v * .55, 0.006, .5)
def bonang(f, l, v, r):
    return ujung(parsial(f, 1.8, [(1, 1, 1.5), (1.52, .22, .5), (2.05, .3, .8), (3.1, .16, .35), (4.3, .08, .2)]) * v * .6, 0.002, .3)
def talempong(f, l, v, r):
    return ujung(parsial(f, 1.4, [(1, 1, 1.2), (1.003, .4, 1.2), (2.02, .45, .6), (2.97, .25, .35), (4.4, .12, .18)]) * v * .55, 0.001, .3)
def rindik(f, l, v, r):  # bambu
    y = parsial(f, .9, [(1, 1, .75), (2.9, .22, .14), (5.6, .1, .05)]); m = int(.012 * SR)
    y[:m] += saring(r.normal(0, 1, m), 2500) * .3 * np.linspace(1, 0, m); return ujung(y * v * .7, 0.001, .1)
def marimba(f, l, v, r): return ujung(parsial(f, 1.6, [(1, 1, 1.3), (3.93, .22, .25), (9.2, .06, .06)]) * v * .7, 0.002, .2)
def gong(f, l, v, r):
    return ujung(parsial(f, 7, [(1, 1, 7), (1.012, .7, 7), (1.49, .3, 3), (2.0, .45, 4), (2.42, .15, 2), (3.0, .12, 1.5)]) * v * .6, 0.03, 1)

def tiup(f, lama, v, rng, napas=0.05, getar=5.0, dalam=0.006, warna=(1, .28, .16, .05), awal=0.09, geser=0.0):
    n = int((lama + 0.12) * SR); t = np.arange(n) / SR
    vib = dalam * np.clip((t - 0.25) / 0.5, 0, 1) * np.sin(2 * np.pi * getar * t + rng.uniform(0, 6))
    masuk = -geser * np.exp(-t / 0.05)
    ph = 2 * np.pi * np.cumsum(f * (1 + vib + masuk)) / SR
    y = sum(a * np.sin((i + 1) * ph) for i, a in enumerate(warna) if f * (i + 1) < 15000)
    y *= 1 + 12 * vib
    y += napas * sosfilt(butter(1, [f * .9, min(f * 3, 16000)], 'band', fs=SR, output='sos'), rng.normal(0, 1, n))
    return ujung(y * v * .5, min(awal, lama / 3), 0.14)

def suling(f, l, v, r):     return .66 * tiup(f, l, v, r, .06, 5.5, .007, (1, .26, .14, .05), .035, .02)
def flute(f, l, v, r):      return .75 * tiup(f, l, v, r, .04, 5.0, .005, (1, .3, .18, .06), .04)

def dawai(f, lama, v, rng):
    """Alunan biola (string pad)."""
    n = int((lama + 0.9) * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for det in (-.0035, -.0012, .0015, .0038):
        ph = 2 * np.pi * f * (1 + det) * t + rng.uniform(0, 6.28)
        y += sum(np.sin(i * ph) / i ** 1.25 for i in range(1, 12) if f * i < 9000)
    return ujung(saring(y, 2200, orde=1) * v * .16, min(.7, lama / 2), .9)

def biola(f, l, v, r):      # biola bermain melodi: tarikan pendek dan cerah
    n = int((l + .12) * SR); t = np.arange(n) / SR; y = np.zeros(n)
    vib = .004 * np.clip((t - .15) / .3, 0, 1) * np.sin(2 * np.pi * 5.6 * t)
    for det in (-.002, .0005, .0025):
        ph = 2 * np.pi * np.cumsum(f * (1 + det + vib)) / SR + r.uniform(0, 6.28)
        y += sum(np.sin(i * ph) / i ** 1.1 for i in range(1, 14) if f * i < 11000)
    return ujung(saring(y, 4200, orde=1) * v * .22, .035, .12)

def kendang(f, l, v, r):
    t = np.arange(int(.45 * SR)) / SR
    y = np.sin(2 * np.pi * (f * t + 14 * (1 - np.exp(-t * 28)) / 6)) * np.exp(-t * 11); m = int(.01 * SR)
    y[:m] += saring(r.normal(0, 1, m), 2200) * .4; return ujung(y * v * 1.15, .001, .05)
def sapu(f, l, v, r):   # sapuan sikat drum
    n = int(.22 * SR); return ujung(saring(r.normal(0, 1, n), 3500, 'high') * np.exp(-np.arange(n) / SR * 16) * v * .55, .012, .03)
def kocok(f, l, v, r):
    n = int(.09 * SR); return ujung(saring(r.normal(0, 1, n), 5500, 'high') * v * .42, .025, .05)


def tepuk(f, l, v, r):   # tepuk tangan: beberapa telapak hampir bersamaan
    n = int(.2 * SR); y = np.zeros(n)
    for i in (0, .009, .019, .027):
        k = int((i + r.uniform(0, .003)) * SR); m = n - k; y[k:] += r.normal(0, 1, m) * np.exp(-np.arange(m) / SR * (32 if i > .02 else 160))
    return ujung(sosfilt(butter(1, [900, 3200], 'band', fs=SR, output='sos'), y) * v * 1.7, .001, .05)
def tamborin(f, l, v, r):
    n = int(.16 * SR); t = np.arange(n) / SR
    y = saring(r.normal(0, 1, n), 7000, 'high') * .5 + sum(np.sin(2 * np.pi * q * t) for q in (5210, 6830, 8370)) * .12
    return ujung(y * np.exp(-t * 26) * v * .95, .003, .04)


# ---------- Penyusun ----------

class Lagu:
    def __init__(s, nama, tonik, nada, bpm, ketuk, ruang=.24, ayun=0):
        s.f0 = 440 * 2 ** ((tonik - 69) / 12); s.nada, s.spb, s.ketuk = nada, 60 / bpm, ketuk
        s.ruang, s.ayun, s.t = ruang, ayun, 0.0      # t = posisi (dalam ketuk)
        s.rng = np.random.default_rng(sum(map(ord, nama))); s.acara = []; s.nama = nama

    def hz(s, d, oktaf=0):
        naik = {'#': 100, 'b': -100}.get(str(d)[-1], 0)
        d = int(str(d).rstrip('#b')) - 1
        q, m = divmod(d, len(s.nada))
        return s.f0 * 2 ** (oktaf + q + (s.nada[m] + naik) / 1200)

    def main(s, alat, d, ketuk, lama, keras, pan=0, oktaf=0, hz=None):
        k = s.t + ketuk
        if s.ayun and abs(k % 1 - .5) < .01: k += s.ayun
        t = max(0, k * s.spb + s.rng.normal(0, .006))
        s.acara.append((alat, hz or s.hz(d, oktaf), t, lama * s.spb, keras * s.rng.uniform(.9, 1.06), pan))

    def melodi(s, teks, alat, keras=.6, pan=.1, oktaf=0, bar=None, legato=1.0):
        k = 0
        for x in teks.replace('|', ' ').split():
            d, _, l = x.partition('/'); l = eval_lama(l)
            if d != '-': s.main(alat, d, k, l * legato, keras * (1.08 if k % s.ketuk == 0 else 1), pan, oktaf)
            k += l
        if bar and abs(k - bar * s.ketuk) > .01: raise ValueError(f'{s.nama}: melodi {k} ketuk, seharusnya {bar * s.ketuk}')

    def maju(s, bar): s.t += bar * s.ketuk

    def campur(s, ekor=3.2):
        akhir = max(t for _, _, t, *_ in s.acara) + ekor
        n = int((akhir + .1) * SR); L = np.zeros(n + 9 * SR); R = np.zeros(n + 9 * SR); simpan = {}
        for alat, f, t, l, v, pan in s.acara:
            y = alat(f, l, min(v, 1), s.rng); i = int(t * SR); a = (pan + 1) * np.pi / 4
            L[i:i + len(y)] += y * np.cos(a); R[i:i + len(y)] += y * np.sin(a)
        m = int(2.4 * SR); amp = np.exp(-np.arange(m) / SR * 3.1); out = []
        for x in (L, R):       # gema ruangan
            ir = saring(s.rng.normal(0, 1, m), 4200, orde=1) * amp; ir[:int(.012 * SR)] = 0
            ir /= np.sqrt((ir ** 2).sum())
            out.append((x + s.ruang * fftconvolve(saring(x, 180, 'high', 1), ir)[:len(x)])[:n])
        y = saring(np.array(out), 32, 'high')
        y /= np.sqrt((y ** 2).mean()) + 1e-9; y *= 10 ** (-19 / 20)     # semua lagu sama keras
        y = np.tanh(y * 1.05) / 1.05; p = np.abs(y).max()
        if p > .89: y *= .89 / p
        b = int(2.6 * SR); y[:, -b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2     # menghilang pelan
        return y

def eval_lama(l): return float(l) if l else 1.0

def akor(d, tujuh=False): return [d, d + 2, d + 4] + ([d + 6] if tujuh else [])

def iringan(s, akors, pola, alat, keras=.4, pan=-.2, oktaf=-1, bass=None, pad=None, padkeras=.35, baskeras=.5, tujuh=False):
    """pola: daftar (ketuk, urutan nada akor, lama). Nada akor 0,1,2 lalu 3 = oktaf dari 0."""
    J = len(s.nada)
    for b, c in enumerate(akors):
        o = b * s.ketuk; ns = akor(c, tujuh)
        # akor dijaga di wilayah yang sama supaya tidak melompat-lompat
        ns = [x - J if c > 5 else x for x in ns]
        for k, i, l in pola: s.main(alat, ns[i % len(ns)] + J * (i // len(ns)), o + k, l, keras * (1.12 if k == 0 else 1), pan + .08 * i, oktaf)
        if bass: s.main(bass, ns[0], o, s.ketuk * .95, baskeras, 0, oktaf - 1)
        if pad:
            for i in ns[:3]: s.main(pad, i, o, s.ketuk, padkeras, .25 - .2 * (i % 3), oktaf)

# ---------- Irama: (ketuk, alat, frekuensi, keras) per bar ----------
# Musik pernikahan harus RIANG (permintaan pemilik 31 Des 2026: versi pertama terdengar
# sedih). Pegangan: tempo 100+ ketuk/menit, nada mayor, ada irama, gema pendek,
# melodi melompat naik, tanpa alunan biola panjang sebagai melodi.
POP   = [(0, kendang, 62, .5), (2, kendang, 62, .45), (2.5, kendang, 62, .25), (1, tepuk, 1, .4), (3, tepuk, 1, .45)] + [(k / 2, kocok, 1, .3 if k % 2 else .18) for k in range(8)]
FOLK  = [(0, kendang, 70, .5), (1.5, kendang, 70, .3), (2, kendang, 70, .45), (1, tepuk, 1, .42), (3, tepuk, 1, .46), (3.5, tepuk, 1, .2)] + [(k + .5, tamborin, 1, .3) for k in range(4)]
VALS  = [(0, kendang, 66, .45), (1, tamborin, 1, .24), (2, tamborin, 1, .28)]
ENAM  = [(0, kendang, 70, .48), (3, tepuk, 1, .4), (5, kendang, 95, .22)] + [(k, kocok, 1, .3 if k in (0, 3) else .16) for k in range(6)]
REBANA = [(0, kendang, 88, .5), (1.5, kendang, 210, .26), (2, kendang, 88, .34), (2.5, kendang, 210, .26), (3, kendang, 210, .34), (3.5, kendang, 210, .2)] + [(k, tamborin, 1, .2) for k in (1, 3)]
KENDANG = [(0, kendang, 80, .46), (.75, kendang, 190, .2), (1, kendang, 150, .28), (1.5, kendang, 190, .22), (2, kendang, 80, .4), (2.5, kendang, 150, .24), (3, kendang, 190, .3), (3.25, kendang, 190, .18), (3.5, kendang, 150, .26)]
TASA  = [(0, kendang, 78, .5), (.5, kendang, 230, .2), (1, kendang, 230, .28), (1.5, kendang, 78, .32), (2, kendang, 230, .26), (2.5, kendang, 78, .34), (3, kendang, 230, .32), (3.5, kendang, 230, .22)] + [(1, tepuk, 1, .26), (3, tepuk, 1, .3)]
TAIKO = [(0, kendang, 58, .6), (1.5, kendang, 58, .3), (2, kendang, 58, .46), (3, kendang, 110, .3), (3.5, kendang, 110, .26)] + [(k + .5, kocok, 1, .26) for k in range(4)]

def irama(s, pola, bar):
    for b in range(bar):
        for k, a, f, v in pola: s.main(a, 1, b * s.ketuk + k, .2, v, .25 if a in (kocok, tamborin) else -.05, hz=f)

# Kerangka: pembuka (iringan + irama), lalu bagian A dan B bergantian, penutup
def bangun(s, A, B, mA, mB, pola, alat, utama, kedua, gendang, kilau=None, pad=None, buka=2, urut='ABABA', oa=-1, okt=(0, 0), k=.36, km=.6, okilau=1):
    arg = dict(pola=pola, alat=alat, keras=k, oktaf=oa, bass=bas, padkeras=.2)
    iringan(s, A[:buka], **arg); irama(s, gendang, buka); s.maju(buka)
    for n, x in enumerate(urut):
        C, m = (A, mA) if x == 'A' else (B, mB)
        iringan(s, C, pad=pad if n else None, **arg); irama(s, gendang, len(C))
        s.melodi(m, utama if x == 'A' else kedua, km, .12, okt[x == 'B'], bar=len(C), legato=.92)
        if kilau and n: s.melodi(m, kilau, km * .32, -.35, okt[x == 'B'] + okilau)      # kilau: melodi digandakan
        s.maju(len(C))
    akhir(s, alat, oa, k)

def akhir(s, alat, oa, k):      # penutup pendek dan mantap: dug, jreng
    J = len(s.nada); ns = [1, 3, 5, 1 + J, 3 + J] if J == 7 else [1, 3, 4, 1 + J, 3 + J]
    for i, d in enumerate(ns): s.main(alat, d, i * .06, 2.5, k * 1.1, -.2 + .1 * i, oa)
    s.main(bas, 1, 0, 2.5, .55, 0, -2 if s.f0 > 200 else -1); s.main(kendang, 1, 0, 1, .5, 0, hz=66)


# ---------- Lagu tiap template ----------

LOMPAT = [(0, 0, .5), (.5, 2, .5), (1, 1, .5), (1.5, 2, .5), (2, 3, .5), (2.5, 2, .5), (3, 1, .5), (3.5, 2, .5)]
PETIKAN = [(0, 0, 1.5), (.5, 2, 1), (1, 3, 1), (1.5, 1, 1), (2, 0, 1.5), (2.5, 2, 1), (3, 4, 1), (3.5, 2, .5)]
KOCOKAN = [(0, 0, 1), (0, 1, .5), (0, 2, .5), (1, 1, .5), (1, 2, .5), (1, 3, .5), (1.5, 3, .5), (2.5, 1, .5), (2.5, 2, .5), (3, 1, .5), (3, 2, .5), (3, 3, .5), (3.5, 3, .5)]

def klasik():    # biola & piano, seperti musik masuk pelaminan yang cerah
    s = Lagu('klasik', 62, MAYOR, 116, 4, .17)
    bangun(s, [1, 4, 5, 1, 6, 4, 5, 1], [4, 1, 5, 1, 4, 1, 2, 5],
        '3/.5 4/.5 5 5/.5 6/.5 5 | 6/.5 7/.5 8 6/2 | 5/.5 6/.5 7 9 7 | 8/3 5 | 8/.5 7/.5 6 8 6 | 6/.5 5/.5 4 6 8 | 7/.5 8/.5 9 7 5 | 8/4',
        '10/1.5 9/.5 8 6 | 8/1.5 7/.5 5/2 | 7/.5 8/.5 9 7 5 | 8/.5 9/.5 10 8/2 | 10/.5 11/.5 10/.5 9/.5 8 6 | 5/.5 6/.5 8 10 8 | 9/.5 8/.5 6 4 6 | 7/2 9/2',
        LOMPAT, pizz, biola, piano, POP, kotakmusik, dawai, okilau=0)
    return s
def rustic():    # folk tepuk tangan
    s = Lagu('rustic', 67, MAYOR, 118, 4, .14)
    bangun(s, [1, 5, 4, 1, 1, 5, 4, 5], [4, 1, 4, 5, 4, 1, 5, 1],
        '3/.5 5 5/.5 6/.5 5/.5 3 | 2/.5 5 5/.5 2/2 | 4/.5 6 6/.5 8/.5 6/.5 4 | 5/3 5 | 8/.5 8 7/.5 8/.5 7/.5 5 | 7/.5 5 2/.5 5/2 | 6/.5 6 5/.5 4 6 | 5/4',
        '6 8/.5 8/1.5 6 | 5 8/.5 8/1.5 5 | 6/.5 6/.5 8 6 4 | 5/.5 7/.5 9/3 | 10/.5 9/.5 8 8/.5 6/.5 8 | 5/.5 6/.5 8/2 5 | 7/.5 7/.5 9 7 5 | 8/4',
        PETIKAN, gitar, flute, gitar, FOLK, kotakmusik, okilau=0, k=.42)
    return s
def islami():    # walimah: oud, suling, rebana
    s = Lagu('islami', 62, MAYOR, 110, 4, .17)
    bangun(s, [1, 4, 1, 5, 1, 4, 5, 1], [6, 4, 1, 5, 4, 1, 5, 1],
        '1/.5 3/.5 5 5/.5 6/.5 5 | 6/1.5 5/.5 4 6 | 5/.5 4/.5 3 5 3 | 2/3 5 | 8/.5 7/.5 8 5 3 | 4/.5 5/.5 6 8 6 | 5/.5 6/.5 7 9 7 | 8/4',
        '8/1.5 9/.5 10 8 | 8/.5 6/.5 4 6/2 | 5/.5 6/.5 8 5 3 | 5/2 7/2 | 6/.5 8/.5 6 4 6 | 5/.5 8/.5 5 3/2 | 2/.5 4/.5 5 7 9 | 8/4',
        PETIKAN, harpa, oud, suling, REBANA, None, dawai)
    return s
def modern():    # pop piano dengan tepuk tangan
    s = Lagu('modern', 60, MAYOR, 114, 4, .18)
    bangun(s, [1, 5, 6, 4, 1, 5, 6, 4], [4, 5, 1, 6, 4, 5, 1, 1],
        '5/.5 5/.5 8 7/.5 8/1.5 | 7/.5 5/.5 2 5/2 | 3/.5 3/.5 8 7/.5 6/1.5 | 6/.5 5/.5 4 6/2 | 5/.5 5/.5 10 9/.5 8/1.5 | 9/.5 7/.5 5 7/2 | 8/.5 8/.5 6 5/.5 3/1.5 | 4/.5 6/.5 8 6/2',
        '8 10/.5 9/1.5 8 | 9 7/.5 5/1.5 7 | 8/.5 9/.5 10 8 5 | 6/.5 8/.5 6/3 | 8 10/.5 11/1.5 10 | 9 7/.5 9/1.5 11 | 10/1.5 9/.5 8/2 | 8/4',
        LOMPAT, piano, piano, piano, POP, kotakmusik, dawai, okilau=0, k=.3)
    return s
def taman():     # vals taman yang lincah
    s = Lagu('taman', 65, MAYOR, 156, 3, .18)
    bangun(s, [1, 4, 1, 5, 6, 4, 2, 5], [4, 1, 5, 1, 4, 1, 5, 1],
        '3 5 8 | 8/2 6 | 5 8 10 | 9/3 | 10 9 8 | 8/2 6 | 4 6 8 | 7 9 7', '8 6 8 | 10/2 8 | 7 9 11 | 10/3 | 11 10 8 | 10 8 5 | 7 9 7 | 8/3',
        [(0, 0, 1), (1, 1, .8), (1, 2, .8), (1.5, 3, .5), (2, 1, .8), (2, 2, .8)], harpa, flute, kotakmusik, VALS, kotakmusik, dawai, buka=4, urut='ABABABA', okt=(0, 0), okilau=0)
    return s
def minang():    # talempong & tasa, arak-arakan
    s = Lagu('minang', 62, MAYOR, 126, 4, .15)
    bangun(s, [1, 1, 4, 1, 5, 4, 5, 1], [4, 1, 5, 1, 4, 1, 5, 1],
        '3/.5 4/.5 5 5/.5 4/.5 3 | 5/.5 6/.5 5/2 3 | 4/.5 5/.5 6 4/.5 6/.5 8 | 5/.5 6/.5 5/3 | 7/.5 6/.5 5 7/.5 5/.5 2 | 4/.5 5/.5 6/2 4 | 5/.5 4/.5 2/.5 4/.5 5 7 | 8/4',
        '6/.5 8/.5 6 4/2 | 5/.5 8/.5 5/3 | 7/.5 5/.5 7 9 7 | 8/.5 7/.5 5/3 | 6/.5 6/.5 8 6 4 | 5/.5 5/.5 8 5/2 | 4/.5 5/.5 7 5/.5 7/.5 9 | 8/4',
        LOMPAT, talempong, suling, talempong, TASA, None, None, oa=0, okt=(1, 1), k=.3, km=.52)
    return s
def pantai():    # ukulele & marimba
    s = Lagu('pantai', 60, MAYOR, 118, 4, .14)
    bangun(s, [1, 6, 4, 5, 1, 6, 4, 5], [4, 5, 1, 6, 4, 5, 1, 1],
        '5 5/.5 6/.5 5 3 | 8/1.5 6/.5 5/2 | 4 4/.5 5/.5 6 8 | 7/.5 6/.5 5/3 | 5 5/.5 6/.5 8 5 | 10/1.5 9/.5 8/2 | 6/.5 6/.5 8 6 4 | 5/2 7/2',
        '8/1.5 6/.5 8/2 | 9/1.5 7/.5 9/2 | 10/.5 9/.5 8 5 8 | 6/4 | 8/.5 8/.5 6 4 6 | 7/.5 7/.5 9/2 7 | 8/.5 5/.5 3/.5 5/.5 8 10 | 8/4',
        KOCOKAN, ukulele, marimba, flute, POP, kotakmusik, None, oa=0, okilau=0, k=.3)
    return s
def batak():     # 6/8, bernyanyi bersama
    s = Lagu('batak', 64, MAYOR, 212, 6, .15)
    bangun(s, [1, 4, 1, 5, 1, 4, 5, 1], [4, 1, 5, 1, 4, 1, 5, 1],
        '5/2 5 6/2 5 | 6/3 8/3 | 5/2 3 5/2 8 | 7/6 | 8/2 8 9/2 8 | 6/3 8/3 | 7/2 6 5/2 7 | 8/6',
        '8/3 6/2 8 | 10/6 | 9/2 8 7/2 5 | 8/6 | 6/2 6 8/2 6 | 5/3 8/3 | 7/2 8 9/2 7 | 8/6',
        [(0, 0, 2), (1, 1, 1), (2, 2, 1), (3, 3, 2), (4, 2, 1), (5, 1, 1)], gitar, hasapi, suling, ENAM, None, None, urut='ABABABA', okt=(0, 0), k=.38, km=.64)
    return s
def langit():    # kotak musik berkelip, riang
    s = Lagu('langit', 64, MAYOR, 112, 4, .22)
    bangun(s, [1, 5, 6, 4, 1, 5, 6, 4], [4, 1, 5, 6, 4, 1, 5, 1],
        '3/.5 5/.5 8 10/1.5 9/.5 | 9/.5 7/.5 5 7/2 | 8/.5 8/.5 10 8/1.5 6/.5 | 6/.5 8/.5 11 10 8 | 10/1.5 9/.5 8 5 | 7/.5 8/.5 9 7/2 | 8 6/.5 8/1.5 10 | 9/.5 8/.5 6 8/2',
        '11/1.5 10/.5 8 6 | 10/1.5 8/.5 5/2 | 9/.5 9/.5 11 9 7 | 8/.5 10/.5 8/3 | 11/.5 10/.5 8 11/2 | 10/.5 8/.5 5 8/2 | 7/.5 8/.5 9 11 9 | 8/4',
        PETIKAN, piano, kotakmusik, biola, POP, kotakmusik, dawai, okilau=0, k=.3)
    return s
def deco():      # swing 1920-an untuk berdansa
    s = Lagu('deco', 65, MAYOR, 160, 4, .13, .16)
    def isi(ak):
        for b, c in enumerate(ak):
            o = b * 4; nx = ak[(b + 1) % len(ak)]; r = c - 7 if c > 4 else c; m = nx - 7 if nx > 4 else nx
            for k, d in enumerate([r, r + 2, r + 4, m + 1 if m < r + 4 else m - 1]): s.main(bas, d, o + k, .9, .58, 0, -2)     # bas berjalan
            for d in (r + 2, r + 4, r + 5 if c in (1, 4) else r + 6):       # Charleston: ketuk 1 dan 2½
                s.main(piano, d, o, .5, .3, -.3, -1); s.main(piano, d, o + 1.5, .4, .3, -.3, -1)
            for k in range(4): s.main(sapu, 1, o + k, .2, .6 if k % 2 else .35, .35)
            for k in (1.5, 3.5): s.main(sapu, 1, o + k, .2, .28, .35)
            s.main(kendang, 1, o, .2, .34, 0, hz=62); s.main(tepuk, 1, o + 3, .2, .22, .2)
    A, B = [1, 6, 2, 5, 1, 6, 2, 5], [4, 4, 1, 6, 2, 5, 1, 1]
    mA = '-/.5 5/.5 6/.5 8/.5 10/2 | 8/1.5 6/.5 3/2 | -/.5 4/.5 6/.5 8/.5 9/2 | 7/.5 9 7/.5 5/2 | -/.5 5/.5 6/.5 8/.5 10 10 | 8/.5 10 8/.5 6/2 | 9/.5 8/.5 6/.5 8/.5 9 11 | 9/4'
    mB = '8/1.5 8/.5 10/2 | 8/.5 6/1.5 8/2 | 10/.5 8 5/.5 8/2 | 8/.5 6/.5 3/3 | 6/.5 8 6/.5 9 8 | 7/.5 9/.5 7/.5 9/.5 11/2 | 10/.5 9/.5 8/3 | -/4'
    isi(A[:2]); s.maju(2)
    for n, (C, m) in enumerate(((A, mA), (B, mB), (A, mA), (B, mB), (A, mA))):
        isi(C); s.melodi(m, piano if n % 2 == 0 else suling, .6, .15, 0, bar=8, legato=.85)
        if n > 1: s.melodi(m, kotakmusik, .18, -.3, 0)
        s.maju(8)
    akhir(s, piano, -1, .36)
    return s

# ---------- Nusantara & Jepang: pentatonis cerah (1 2 3 4 5 = do re mi sol la) ----------

def gamelan(nama, tonik, bpm, A, B, mA, mB, gendang, saronan, fgong, pad=False):
    s = Lagu(nama, tonik, CERAH, bpm, 4, .18)
    def baris(bal, penuh):
        for b, x in enumerate(bal):
            d = [int(q) for q in x.split()]
            for i, n in enumerate(d):
                k = b * 4 + i; nx = d[(i + 1) % 4]
                s.main(saronan, n, k, 1, .4, .15, 0); s.main(gender, n, k, 1.2, .26, -.1, -1)
                for j, m in enumerate([n, nx + 2, n + 2, nx]):       # cengkok: isian cepat di sela
                    if penuh or j % 2 == 0: s.main(bonang, m, k + j * .25, .4, .26 if j else .32, -.35, 0)
            s.main(gong, 1, b * 4 + 3, 2, .26, -.1, hz=fgong * (3 if b % 2 == 0 else 2))
            if pad: [s.main(dawai, n, b * 4, 4, .2, p, -1) for n, p in ((1, -.2), (4, .2))]
        s.main(gong, 1, 0, 6, .5, 0, hz=fgong); irama(s, gendang, len(bal))
    baris(A[2:], False); s.maju(2)
    for n in range(4 if bpm < 112 else 5):
        for bal, m in ((A, mA), (B, mB)):
            baris(bal, True); s.melodi(m, suling, .5, 0, 1, bar=4, legato=.9); s.maju(4)
    s.main(gong, 1, 0, 6, .6, 0, hz=fgong); akhir(s, saronan, 0, .34)
    return s

def jawa():      # lancaran riang
    return gamelan('jawa', 60, 112, ['1 3 4 3', '4 5 6 4', '5 4 3 2', '4 3 2 1'], ['6 5 6 4', '6 7 8 6', '5 6 5 4', '3 4 2 1'],
        '4/.5 4/.5 5 4 3 | 4/.5 5/.5 6/2 4 | 5/.5 6/.5 5 4 3 | 2/.5 3/.5 1/3', '8/1.5 7/.5 6 8 | 7/.5 6/.5 4/2 6 | 5/.5 6/.5 7 6 4 | 3/.5 4/.5 2/.5 3/.5 1/2', KENDANG, gender, 65.4)
def keraton():   # gending penyambut pengantin: megah dan gembira
    return gamelan('keraton', 58, 104, ['4 3 4 5', '6 5 4 3', '4 5 6 5', '4 2 3 1'], ['6 7 8 7', '6 5 6 4', '5 4 5 6', '4 3 2 1'],
        '6/1.5 5/.5 4 6 | 8/1.5 7/.5 6/2 | 7/.5 8/.5 7 6 5 | 4/.5 5/.5 6/3', '8/.5 9/.5 8 7 6 | 6/.5 7/.5 6/2 4 | 5/.5 6/.5 7 8 7 | 6/4', KENDANG, saron, 58.3, True)

def bali():      # rindik bambu bersahutan
    s = Lagu('bali', 57, CERAH, 122, 4, .16)
    A, B = ['1 3', '4 3', '2 4', '1 3'], ['6 4', '5 3', '4 2', '3 1']
    def isi(bal, penuh):
        for b, x in enumerate(bal):
            for h, d in enumerate(int(q) for q in x.split()):
                k = b * 4 + h * 2
                for j, m in enumerate([d, d + 2, d + 3, d + 2, d + 5, d + 3, d + 2, d + 3]):   # kotekan: dua tangan bersahutan
                    s.main(rindik, m, k + j * .25, .3, .36 if j % 2 == 0 else .26, -.4 if j % 2 == 0 else .4, 0)
                s.main(rindik, d, k, 1, .42, 0, -1); s.main(rindik, d, k + 1, 1, .3, 0, -1)
                if penuh: s.main(saron, d, k, 1, .16, .1, 1)
        s.main(gong, 1, 0, 6, .45, 0, hz=55); irama(s, KENDANG, len(bal))
    isi(A[:2], False); s.maju(2)
    for bal, m in ((A, '4/.5 5/.5 6 4 3 | 4/.5 3/.5 4/2 6 | 7/.5 6/.5 7 6 4 | 3/.5 4/.5 6/3'), (B, '8/1.5 7/.5 6 4 | 5/.5 6/.5 8/2 6 | 7/.5 6/.5 4 2 4 | 3/.5 2/.5 1/3')) * 5:
        isi(bal, True); s.melodi(m, suling, .5, .05, 1, bar=4, legato=.9); s.maju(4)
    akhir(s, rindik, 0, .42)
    return s
def megamendung():   # kacapi suling dengan kendang rampak
    s = Lagu('megamendung', 62, CERAH, 108, 4, .17)
    def isi(bar, penuh):
        for b, d in enumerate(bar):
            for j, m in enumerate([d, d + 5, d + 2, d + 5, d + 3, d + 5, d + 2, d + 5]): s.main(kacapi, m, b * 4 + j * .5, .8, .38 if j % 4 == 0 else .28, -.35 + .06 * j, 0)
            if penuh:
                for k, m in ((.75, d + 7), (1.75, d + 8), (2.75, d + 7), (3.75, d + 8)): s.main(kacapi, m, b * 4 + k, .4, .2, .4, 0)
            for k in (0, 1.5, 2.5): s.main(bas, d, b * 4 + k, 1, .5, 0, -1)
        s.main(gong, 1, 0, 6, .3, 0, hz=73.4); irama(s, KENDANG, len(bar))
    A, B = [1, 1, 2, 1], [4, 1, 2, 1]; isi(A[:2], False); s.maju(2)
    for bar, m in ((A, '-/.5 4/.5 5/.5 6 5/.5 4 | 6/.5 7/.5 8/2 6 | 7/.5 8/.5 7/.5 6/.5 4 5 | 6/.5 4/.5 6/3'), (B, '9/1.5 8/.5 7 9 | 8/.5 7/.5 6/2 4 | 5/.5 7/.5 6/.5 5/.5 4 2 | 3/.5 2/.5 1/3')) * 4:
        isi(bar, True); s.melodi(m, suling, .52, .1, 1, bar=4, legato=.9); s.maju(4)
    akhir(s, kacapi, 0, .42)
    return s
def sakura():    # koto, suling & taiko: festival musim semi
    s = Lagu('sakura', 62, CERAH, 116, 4, .17)
    def isi(bar, penuh):
        for b, d in enumerate(bar):
            for k, m, v in [(0, d, .44), (.5, d + 3, .3), (1, d + 5, .34), (1.5, d + 3, .28), (2, d + 2, .36), (2.5, d + 5, .3), (3, d + 3, .32), (3.5, d + 5, .28)]: s.main(koto, m, b * 4 + k, 1, v, -.3 + .1 * k, 0)
            if penuh and b % 2: [s.main(koto, d + 5 + j, b * 4 + 3.25 + j * .12, 1, .2, .3, 0) for j in range(5)]   # sapuan naik
            for k in (0, 2): s.main(bas, d, b * 4 + k, 1.6, .48, 0, -1)
        irama(s, TAIKO, len(bar))
    A, B = [1, 4, 2, 1], [1, 4, 2, 1]; isi(A[:2], False); s.maju(2)
    for bar, m in ((A, '-/.5 4/.5 4 5 6 | 8/.5 7/.5 6/2 4 | 5/.5 6/.5 7 5/.5 4/.5 2 | 3/.5 4/.5 6/3'), (B, '8 8/.5 9/.5 8 6 | 7/.5 6/.5 4/3 | 5/.5 4/.5 5 7 6/.5 5/.5 | 4/.5 3/.5 1/3')) * 4:
        isi(bar, True); s.melodi(m, suling, .5, .1, 1, bar=4, legato=.9); s.maju(4)
    akhir(s, koto, 0, .46)
    return s

LAGU = {f.__name__: f for f in (klasik, rustic, islami, jawa, modern, taman, keraton, minang, pantai, bali, megamendung, batak, langit, deco, sakura)}


# ---------- Simpan jadi MP3 ----------

def ffmpeg():
    try:
        import imageio_ffmpeg; return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError: return 'ffmpeg'

def buat(nama):
    y = LAGU[nama]().campur()
    file = os.path.join(KELUAR, nama + '.mp3')
    pcm = (y.T * 32767).astype('<i2').tobytes()
    subprocess.run([ffmpeg(), '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-',
        '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', BITRATE, file], input=pcm, check=True)
    db = 20 * np.log10(np.sqrt((y ** 2).mean()))
    return f'{nama:12} {y.shape[1] / SR:5.1f} dtk  {os.path.getsize(file) // 1024:5} KB  rata-rata {db:.1f} dB  puncak {np.abs(y).max():.2f}'

if __name__ == '__main__':
    pilih = sys.argv[1].split(',') if len(sys.argv) > 1 else list(LAGU)
    os.makedirs(KELUAR, exist_ok=True)
    with Pool(max(2, (os.cpu_count() or 4) - 2)) as p:
        for baris in p.imap(buat, pilih): print(baris, flush=True)
