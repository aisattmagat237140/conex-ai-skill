"""Audio measurements for the CONEX product reel. Run with: python -I measure_audio.py <cmd> ...
  align  <timeline.wav> <source.wav> <start_s> <end_s>   where does source[start:end] sit in timeline? (frames @30)
  beats  <music.wav>                                     tempo, first-beat offset, loudness per second
  diff   <edited.wav> <reference.wav>                    what was added on top of the reference mix, and when
All inputs: mono 16-bit WAV (ffmpeg -i in -ac 1 -ar 16000 out.wav)."""
import sys, wave
import numpy as np


def load(p):
    w = wave.open(p)
    return np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768, w.getframerate()


def xcorr_lag(long, short):
    n = 1 << int(np.ceil(np.log2(len(long) + len(short))))
    c = np.fft.irfft(np.fft.rfft(long, n) * np.conj(np.fft.rfft(short, n)), n)[: len(long) - len(short)]
    cs = np.concatenate([[0], np.cumsum(long**2)])
    e = np.sqrt((cs[len(short) : len(short) + len(c)] - cs[: len(c)]) * (short**2).sum()) + 1e-9
    s = c / e
    return int(s.argmax()), float(s.max())


cmd = sys.argv[1]
if cmd == "align":
    t, sr = load(sys.argv[2])
    s, _ = load(sys.argv[3])
    a, b = float(sys.argv[4]), float(sys.argv[5])
    i, score = xcorr_lag(t, s[int(a * sr) : int(b * sr)])
    print(f"source {a}-{b}s sits at {i / sr:.3f}s in the timeline; shift {(i / sr - a) * 30:+.1f} frames; score {score:.2f} (trust > 0.7)")
elif cmd == "beats":
    x, sr = load(sys.argv[2])
    hop = sr // 100
    n = len(x) // hop
    low = np.array([np.abs(np.fft.rfft(x[i * hop : i * hop + 1024] * np.hanning(1024)))[:8].sum() if i * hop + 1024 < len(x) else 0 for i in range(n)])
    o = np.maximum(0, np.diff(low, prepend=low[0]))
    per = 30 + int(np.argmax([(o[:-l] * o[l:]).sum() for l in range(30, 80)]))
    phase = max(range(per), key=lambda p: o[p::per].sum())
    print(f"{6000 / per:.1f} BPM; a beat every {per * 0.3:.1f} frames; first beat at {phase / 100:.2f}s ({phase * 0.3:.1f} frames)")
    e = [int(20 * np.log10(np.sqrt((x[i * sr : (i + 1) * sr] ** 2).mean()) + 1e-9)) for i in range(len(x) // sr)]
    print("dB per second:", e)
elif cmd == "diff":
    a, sr = load(sys.argv[2])
    m, _ = load(sys.argv[3])
    lag, _ = xcorr_lag(np.concatenate([np.zeros(sr * 2), a]), m[sr * 2 : sr * 10])
    lag -= sr * 4
    n = min(len(a) - max(lag, 0), len(m) - max(-lag, 0))
    A, M = a[max(lag, 0) :][:n], m[max(-lag, 0) :][:n]
    r = A - (A @ M) / (M @ M) * M
    h = sr // 10
    d = 20 * np.log10(np.array([np.sqrt((r[i : i + h] ** 2).mean()) for i in range(0, n - h, h)]) + 1e-9)
    thr = np.median(d) + 9
    print(f"edited leads reference by {lag / sr * 30:+.1f} frames; added sounds (start s, length s, peak dB):")
    i = 0
    while i < len(d):
        if d[i] > thr:
            j = i
            while j < len(d) and d[j] > thr - 3:
                j += 1
            print(f"  {i / 10:5.1f}  {(j - i) / 10:3.1f}  {d[i:j].max():.0f}")
            i = j
        else:
            i += 1
