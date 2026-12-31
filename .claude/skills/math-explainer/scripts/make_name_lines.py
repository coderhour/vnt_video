"""Record the shared "Hi, I'm Vantee." clips (tts.NAME_LINES) that every video reuses: make_name_lines.py [ming:<name> en|zh]
Only missing clips are made; each take must pass name_check (vowel, onset, 2nd syllable) and, for "Hi", has_h (an audible /h/) or it is re-rolled.
Delete a clip to re-record it. Listen to the result once before relying on it."""
import math
import struct
import sys
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import tts  # noqa: E402
import name_check  # noqa: E402

VOICE = {"en": (tts.DEFAULT_VOICE, tts.DEFAULT_STYLE),
         "zh": ("Zephyr", "warm and encouraging, speaking standard Mainland China Mandarin (Putonghua) with a neutral "
                "Beijing-standard broadcast accent, like a mainland primary school teacher, not a Taiwanese accent, "
                "at a relaxed pace, no laughing")}


def has_h(wav):
    """An audible /h/ breath before "Hi": at least 5 of the 10 ms frames in the 100 ms before voicing are above -50 dB.
    ponytail: fixed thresholds tuned on 6 Gemini takes (a hard "Ai" onset scored 0-1 of 10, a clear /h/ 9-10)."""
    with wave.open(str(wav)) as w:
        sr, d = w.getframerate(), struct.unpack(f"<{w.getnframes()}h", w.readframes(w.getnframes()))
    st = sr // 100
    db = [20 * math.log10((math.sqrt(sum(x * x for x in d[i:i + st]) / st) or 1) / 32768) for i in range(0, len(d) - st, st)]
    on = next(i for i, v in enumerate(db) if v > -30)  # voicing starts
    return sum(v > -50 for v in db[max(0, on - 10):on]) >= 5


lines = [(t, r, *VOICE[r.split("/")[-1][:2]]) for t, r in tts.NAME_LINES.items()]
if len(sys.argv) == 3:  # one Ming voice, one language
    v, lang = sys.argv[1:]
    lines = [(t, f"brand/voice/ming/{v.removeprefix('ming:')}/{r.split('/')[-1]}", v, "") for t, r in tts.NAME_LINES.items() if r.split("/")[-1].startswith(lang)]
for text, rel, voice, style in lines:
    f = tts.ROOT / "studio/public" / rel
    if f.exists():
        print("exists:", rel)
        continue
    f.parent.mkdir(parents=True, exist_ok=True)
    tmp = f.with_suffix(".take.wav")  # a clip gets its real name only after it passes, so a killed run leaves no bad one
    for take in range(1, 9):
        tmp.write_bytes(tts.synth(text, voice, tts.line_style(text, style)))
        ok, got = name_check.check(tmp)
        if text.startswith("Hi"):  # the check model hears an /h/ even when there is none, so measure it
            got.append(f"h={has_h(tmp)}")
            ok = ok and has_h(tmp)
        print(f"{rel} take {take}: {'ok' if ok else 'BAD'} {got}")
        if ok:
            tmp.rename(f)
            break
    else:
        tmp.unlink()
        sys.exit(f"no passing take for {text!r}")
