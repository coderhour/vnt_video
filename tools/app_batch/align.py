"""align.py <wav>... (run with studio/out/app_batch/venv/bin/python, see README.md) -> JSON {wav: [[word, start_s, end_s], ...]} via faster-whisper word timestamps."""
import json, sys, wave
import numpy as np
from faster_whisper import WhisperModel

m = WhisperModel('base.en', device='cpu', compute_type='int8', cpu_threads=2)
out = {}
for f in sys.argv[1:]:
    w = wave.open(f); sr, ch = w.getframerate(), w.getnchannels()
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    if ch > 1: a = a.reshape(-1, ch).mean(1)
    idx = np.round(np.arange(0, len(a), sr / 16000)).astype(int); a = a[idx[idx < len(a)]]
    segs, _ = m.transcribe(a, word_timestamps=True, language='en', beam_size=1)
    out[f] = [[x.word.strip(), x.start, x.end] for s in segs for x in s.words]
print(json.dumps(out))
