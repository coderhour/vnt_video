"""Keeps a Ming voice steady from line to line: how a take sounds (tone + pitch), how far it is from the voice's target, and one
loudness for every clip. Target = brand/voice/ming/<name>.json, recorded by make_name_lines.py ming:<name> en|zh."""
import io
import re
import subprocess
import sys
import wave

import numpy as np

LUFS = -19.5  # the average loudness of our Gemini-voice clips
BANDS = [100, 200, 300, 450, 700, 1000, 1500, 2200, 3200, 4500, 6300, 7900]


def sound(frames, rate):
    """16-bit mono speech -> (dB per band relative to the whole, median pitch in Hz)."""
    x = np.frombuffer(frames, np.int16) / 32768
    n, hop = int(rate * 0.064), rate // 50
    fr = np.lib.stride_tricks.sliding_window_view(np.pad(x, (0, max(0, n - len(x)))), n)[::hop]
    e = (fr ** 2).mean(1)
    fr = fr[e > e.max() * 0.01]
    p = (np.abs(np.fft.rfft(fr * np.hanning(n))) ** 2).mean(0)
    hz = np.fft.rfftfreq(n, 1 / rate)
    tone = [10 * np.log10(p[(hz >= a) & (hz < b)].sum() / p.sum() + 1e-12) for a, b in zip(BANDS, BANDS[1:])]
    ac = np.fft.irfft(np.abs(np.fft.rfft(fr - fr.mean(1, keepdims=True), 2 * n)) ** 2)
    lo, hi = rate // 400, rate // 60
    k = lo + ac[:, lo:hi].argmax(1)
    voiced = ac[np.arange(len(k)), k] > 0.5 * ac[:, 0]
    return [float(t) for t in tone], float(np.median(rate / k[voiced])) if voiced.any() else None


def distance(got, target):
    """0 = sounds like the target. About 1 per 2.4 dB of tone and 1 per 1.9 semitones, the usual spread of each between takes."""
    (tone, hz), (tone0, hz0) = got, target
    return float(np.sqrt(np.mean((np.array(tone) - tone0) ** 2)) / 2.4 + (abs(12 * np.log2(hz / hz0)) / 1.9 if hz else 2))


def level(frames, rate):
    """The same speech at LUFS, with only its peaks limited."""
    raw = ["-f", "s16le", "-ar", str(rate), "-ac", "1"]
    log = subprocess.run(["ffmpeg", "-nostats", *raw, "-i", "-", "-af", "ebur128", "-f", "null", "-"], input=frames, capture_output=True, check=True).stderr.decode()
    now = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1])
    if now < -60:  # under 0.4 s of sound can't be measured
        print("WARNING: clip too short to level its volume", file=sys.stderr)
        return frames
    return subprocess.run(["ffmpeg", "-loglevel", "error", *raw, "-i", "-", "-af", f"volume={LUFS - now:.2f}dB,alimiter=limit=0.84:level=false:latency=true", *raw, "-"],
                          input=frames, capture_output=True, check=True).stdout


if __name__ == "__main__":  # self-check
    t = np.arange(44100) / 44100
    noise = np.random.default_rng(1).normal(0, 0.05, 44100)  # speech has something in every band
    def tone(hz, amp): return (amp * 32767 * (noise + sum(np.sin(2 * np.pi * hz * k * t) / k for k in range(1, 9))) / 2.2).astype(np.int16).tobytes()
    a, b, quiet = (sound(tone(*x), 44100) for x in ((160, 0.5), (220, 0.5), (160, 0.05)))
    assert abs(a[1] - 160) < 3 and abs(b[1] - 220) < 4, (a[1], b[1])
    assert distance(a, a) == 0 and distance(quiet, a) < 0.1 < 1 < distance(b, a)  # volume doesn't count, pitch does
    x, y = (np.frombuffer(level(tone(160, v), 44100), np.int16) for v in (0.5, 0.05))
    assert len(x) == len(y) == 44100 and abs(20 * np.log10(np.abs(x).max() / np.abs(y).max())) < 0.5
    print("steady ok")
