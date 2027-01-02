"""The Odd Show: videos/<slug>/script.md -> studio/public/<slug>/audio/*.wav + timeline.json. Run from anywhere: python3 voice.py
Several Ming voices with emotions in one video, which tts.py can't do. Cached per line: only new or changed lines are recorded.
Each take is checked with our ASR; a line that never passes is printed and recorded again on the next run."""
import hashlib
import io
import json
import re
import subprocess
import sys
import urllib.request
import uuid
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
SLUG, ROOT = HERE.name, HERE.parents[3]
sys.path.insert(0, str(ROOT / ".claude/skills/math-explainer/scripts"))
import steady  # noqa: E402
import tts  # noqa: E402

PUB, R, FPS, LEAD = ROOT / "studio/public" / SLUG, tts.MING_RATE, 30, 15
VOICE = {"ANNOUNCER": "theo", "VANTEE": "achird", "TWO": "ivy", "ZERO": "sam-deep", "NINE": "max", "FORTYTHREE": "june"}
EMOTION = dict(happy="高兴", sad="悲伤", angry="愤怒", surprised="惊讶", fear="恐惧")
FX_LEAD = dict(ding=10, ring=36)  # frames between a sound and its line
ASR = "http://192.168.0.81:8101/v1"


def ref(voice):
    """The sample Ming copies. Zero = sam four semitones lower."""
    if voice != "sam-deep":
        return tts.ming_ref("ming:" + voice)
    f = PUB / "sam-deep.wav"
    if not f.exists():
        k = 2 ** (-4 / 12)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(tts.ming_ref("ming:sam")), "-af",
                        f"aresample=44100,asetrate={int(44100 * k)},aresample=44100,atempo={1 / k:.5f}", "-ac", "1", str(f)], check=True)
    return f


def take(text, control, voice):
    import base64
    body = {"model": tts.MING_MODEL, "input": text + control, "ref_audio": "data:audio/wav;base64," + base64.b64encode(ref(voice).read_bytes()).decode()}
    q = urllib.request.Request(f"{tts.MING_URL}/v1/audio/speech", json.dumps(body).encode(), {"Content-Type": "application/json"})
    with wave.open(io.BytesIO(urllib.request.urlopen(q, timeout=180).read())) as w:
        return w.readframes(w.getnframes())


def control(emotion=None, speed=None):
    """Ming's own control block (the server drops the `instructions` field; see math-explainer SKILL.md section 4)."""
    item = {"序号": 1, "说话人": "speaker_1", "方言": None, "风格": None, "语速": speed, "基频": None, "音量": None, "情感": emotion,
            "BGM": {n: None for n in ("Genre", "Mood", "Instrument", "Theme", "ENV", "SNR")}, "IP": None}
    return "<role>ASSISTANT</role>" + json.dumps({"audio_sequence": [item]}, ensure_ascii=False) + "<|role_end|>"


def wav(pcm):
    b = io.BytesIO()
    with wave.open(b, "wb") as w:
        w.setparams((1, 2, R, 0, "NONE", ""))
        w.writeframes(pcm)
    return b.getvalue()


def heard(pcm):
    b = uuid.uuid4().hex
    body = (f'--{b}\r\nContent-Disposition: form-data; name="model"\r\n\r\nQwen/Qwen3-ASR-0.6B\r\n--{b}\r\nContent-Disposition: form-data; '
            f'name="file"; filename="a.wav"\r\nContent-Type: audio/wav\r\n\r\n').encode() + wav(pcm) + f"\r\n--{b}--\r\n".encode()
    q = urllib.request.Request(ASR + "/audio/transcriptions", body, {"Content-Type": f"multipart/form-data; boundary={b}"})
    return json.load(urllib.request.urlopen(q, timeout=90))["text"]


def same(text, got):
    flat = lambda s: re.sub(r"[^a-z0-9]", "", re.sub(r"(?i)\bvan ?(t|ty|ti|tie|tea|tee)\b", "vantee", s).lower().replace("two", "to").replace("too", "to"))
    return flat(text) == flat(got)


def trim(pcm):
    x, n = np.frombuffer(pcm, np.int16), R // 100
    k = len(x) // n
    on = np.flatnonzero(np.abs(x[:k * n].reshape(k, n)).max(1) > np.abs(x).max() * .02)
    return x[max(0, on[0] - 3) * n:(on[-1] + 9) * n].tobytes()


def wpm(text, pcm):
    return 60 * len(text.replace("-", " ").split()) / (len(trim(pcm)) / 2 / R)


def record(who, text, emotion):
    v, pcm = VOICE[who], b""
    with wave.open(str(ref(v))) as w:
        goal = steady.sound(w.readframes(w.getnframes()), w.getframerate())
    c = control(EMOTION[emotion]) if emotion else control(speed="慢速") if who == "ZERO" else ""  # Zero rushes unless told to be slow
    for part in tts.ming_parts(text):
        takes = [take(part, c, v) for _ in range(5 if who == "ZERO" or "Vantee" in part else 2)]
        takes.sort(key=lambda p: steady.distance(steady.sound(p, R), goal) + (max(0, wpm(part, p) - 195) / 10 if who == "ZERO" else 0))
        pcm += next((p for p in takes if same(part, heard(p))), None) or next((p for p in (take(part, c, v) for _ in range(5)) if same(part, heard(p))), takes[0])
    k = max(.86, min(1, 200 / wpm(text, pcm)))
    if who == "ZERO" and k < .98 and len(text.split()) > 2:
        raw = ["-f", "s16le", "-ar", str(R), "-ac", "1"]
        pcm = subprocess.run(["ffmpeg", "-loglevel", "error", *raw, "-i", "-", "-af", f"atempo={k:.3f}", *raw, "-"], input=pcm, capture_output=True, check=True).stdout
    return trim(steady.level(pcm, R))


def name(who, text, emotion):
    return hashlib.sha1(f"{VOICE[who]}|{text}|{emotion}".encode()).hexdigest()[:16] + ".wav"


def clip(line):
    f = PUB / "audio" / name(line["who"], line["text"], line["emotion"])
    if not f.exists():
        pcm = record(line["who"], line["text"], line["emotion"])
        if not same(line["text"], heard(pcm)):
            print("CHECK:", line["who"], line["text"], "| heard:", heard(pcm))
            f = f.with_suffix(".unsure.wav")
        f.write_bytes(wav(pcm))
    with wave.open(str(f)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)
    n = R // FPS
    env = [np.sqrt((x[i:i + n] ** 2).mean()) for i in range(0, len(x), n)]
    top = np.percentile(env, 95)
    return f, "".join(str(min(9, int(9 * e / top))) for e in env)  # mouth opening per frame, 0-9


def parse(md):
    scenes = []
    for s in md.splitlines():
        if s.startswith("## "):
            scenes.append({"id": re.sub(r"\W+", "-", s[3:].lower()).strip("-"), "kind": "scene", "chapter": s[3:], "lines": []})
        elif m := re.match(r"\*\*(\w+)(?: \((\w+)\))?:\*\* (?:\[(\w+)\] )?(.+?)(?: *\*\(([\d.]+)\)\*)?$", s):
            scenes[-1]["lines"].append({"who": m[1], "emotion": m[2], "fx": m[3], "text": m[4], "gap": float(m[5] or .15)})
        elif s.startswith("**"):
            sys.exit(f"can't read this line: {s}")
    return scenes


CAPTION = {"forty-five": "45", "Forty-five": "45", "four thirty": "4:30", "forty-three": "43", "Forty-three": "43", "thirty-one": "31", "twenty-nine": "29",
           "fourteen": "14", "Fourteen": "14", "three times three": "3\u00a0×\u00a03", "seven times seven": "7\u00a0×\u00a07", "Two, three, and five don't": "2, 3, and 5 don't"}


def caption(text):  # big numbers as digits; small ones stay words, since many are characters
    return re.sub("|".join(CAPTION), lambda m: CAPTION[m[0]], text)


def main():
    primes = [n for n in range(2, 60) if all(n % d for d in range(2, n))]  # the maths of the script
    assert [(a, b) for a in primes for b in primes if a < b and a + b == 45] == [(2, 43)] and sum(p < 45 for p in primes) == 14
    threes = [(a, b, c) for a in primes for b in primes for c in primes if a < b < c and a + b + c == 31]
    assert threes and not any(2 in t for t in threes)
    (PUB / "audio").mkdir(parents=True, exist_ok=True)
    scenes = parse((ROOT / "videos" / SLUG / "script.md").read_text())
    lines = [l for s in scenes for l in s["lines"]]
    ref("sam-deep")  # before the threads
    with ThreadPoolExecutor(4) as ex:
        clips = list(ex.map(clip, lines))
    at = LEAD
    for s in scenes:
        s["from"] = 0 if s is scenes[0] else at
        for l in s["lines"]:
            f, mouth = clips[lines.index(l)]
            at += FX_LEAD.get(l["fx"], 0)
            l.update(caption=caption(l["text"]), file=f"{SLUG}/audio/{f.name}", mouth=mouth, frames=len(mouth), **{"from": at - s["from"]})
            at += len(mouth) + round(l.pop("gap") * FPS)
        s["frames"] = at - s["from"]
    scenes[-1]["frames"] += 120  # end card
    (PUB / "timeline.json").write_text(json.dumps({"fps": FPS, "durationInFrames": at + 120, "scenes": scenes}, indent=1, ensure_ascii=False))
    print(len(lines), "lines", round((at + 120) / FPS), "s")
    for l in lines:
        if l["caption"] != l["text"]:
            print("  ", l["caption"])


if __name__ == "__main__":
    main()
