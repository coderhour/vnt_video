#!/usr/bin/env python3
"""Narration -> per-line TTS WAVs (our own Ming server by default, or Gemini) + timeline.json + script.md + YouTube chapters.

Usage: tts.py <slug> [--check]   (--check transcribes every line back so misreads show up)
Optional narration.json keys: "line_gap" / "scene_tail" (seconds, default 0.35 / 0.8) for tighter shorts;
"caption_digits": true writes English numbers in captions as digits (the voice still reads the words);
"voice": left out = DEFAULT_VOICES for a new video; a video recorded before keeps the voice it has (see pick_voice).
A plain name ("Achird") = a Gemini voice. "ming:<name>" = a voice of the Ming-3.0 TTS server (MING_URL): a copy of the recording studio/public/brand/voice/ming/<name>.wav.
Samples: /site/voices.html. "style" is ignored for Ming (it can act, but not wired up here: see SKILL.md § 4); --check still uses Gemini.
"captions": {"<line text>": "<caption>"} overrides single captions (times "1:59", dice, coordinates, fractions).
Reads   studio/src/videos/<slug>/narration.json
Writes  studio/public/<slug>/audio/<hash>.wav   (cached: unchanged lines are not re-synthesized)
        studio/public/<slug>/timeline.json      (read by the Remotion composition)
        videos/<slug>/script.md                 (shown on the preview site)
Prints  chapter lines for the YouTube description.
"""
import array
import base64
import difflib
import hashlib
import io
import json
import math
import os
import random
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
import uuid
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
MODEL = "gemini-3.8-flash-tts"
DEFAULT_VOICES = {"en": "ming:achird", "zh": "ming:zephyr"}  # Ming copies of our Gemini voices (user's pick, 2026-12-30)
DEFAULT_VOICE = "Achird"  # the Gemini voice ("Friendly") of every English video recorded before that
DEFAULT_STYLE = "warm and encouraging, speaking at a relaxed pace, no laughing"  # "playful" added laughs
CHECK_MODEL = "gemini-3.8-flash"  # name_check.py, and the second listen of a line our ASR flags
ASR_URL = os.environ.get("ASR_URL", "http://192.168.0.81:8101")
ASR_MODEL = "Qwen/Qwen3-ASR-0.6B"  # our own server: the first listen of every line
LINE_GAP = 0.35    # seconds of silence between lines
SCENE_TAIL = 0.8   # seconds after a scene's last line
MING_URL = os.environ.get("MING_TTS_URL", "http://192.168.0.81:8100")
MING_MODEL = "inclusionAI/Ming-3.0-tts-tiny"
MING_RATE = 44100
MING_TAKES = 4     # recordings per line, the steadiest is kept (the server records 4 at a time, about 0.7 s each)
MING_CAP = 19.5    # seconds: the server cuts a clip off at 20, so a clip this long ran on or lost its end
WORKERS = 8        # parallel TTS / transcribe calls (429s back off in post())
# Pronunciation hints, added to the style annotation of every line that uses the word (never spoken).
# Google's TTS has no IPA/SSML field; a style hint got /ˈvæn.ti/ in 4/4 takes vs 2/4 for spelling it "Van-tee".
PRONOUNCE = {"144": "the cardinal number one hundred forty-four (Mandarin: yì bǎi sì shí sì), read as one whole number, never digit by digit",
             "2,025": "the cardinal number two thousand twenty-five (Mandarin: liǎng qiān líng èr shí wǔ), read as one whole number, never digit by digit like a year",
             "Vantee": '/ˈvæn.ti/ (VAN-tee, rhymes with "can tea")',
             "Ali": '/ˈɑː.li/ (AH-lee, as in the boxer Muhammad Ali: first syllable "ah" like "father", never "al" or "oll")', "Cy": '/saɪ/ (rhymes with "sigh": a first name, never the letter C)', "Di": '/ˈdaɪ/ (rhymes with "die" and "sigh": a first name, never the letter D or "Dee")', "Dee": '/diː/ (a first name, said as a word like "Dee", not spelled out as the letter D)', "Bea": '/ˈbiː.ə/ (BEE-uh, as in the name Beatrice without "trice": two syllables, never just the letter B)'}


# The only line an explainer says the name in: recorded once, checked (name_check.py), and reused by every video, because
# fresh takes keep coming out as "Banti", "Vancy" or "Van Johnson". Any other new line with the name (marketing shorts) is
# re-rolled in main() until name_check passes. Re-record: delete the WAV and run make_name_lines.py.
NAME_VOTES = 3  # a new take with the name is kept only when this many name_check runs in a row pass
NAME_LINES = {"Hi, I'm Vantee.": "brand/voice/en-hi-im-vantee.wav", "你好，我是Vantee！": "brand/voice/zh-hi-im-vantee.wav"}


def post(path, body):
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/{path}",
        data=json.dumps(body).encode(),
        headers={"x-goog-api-key": os.environ["GOOGLE_API_KEY"], "Content-Type": "application/json"},
    )
    for attempt in range(6):  # many builders x WORKERS threads share one quota: back off with jitter
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 503) and attempt < 5:
                time.sleep(5 * 2 ** attempt * random.uniform(0.5, 1.5))
                continue
            sys.exit(f"{path} failed ({e.code}): {e.read().decode()[:500]}")


def ming_ref(voice):
    f = ROOT / "studio/public/brand/voice/ming" / f"{voice.removeprefix('ming:')}.wav"
    if not f.exists():
        sys.exit(f"no Ming voice {voice!r}: choose from {sorted(p.stem for p in f.parent.glob('*.wav'))}")
    return f


def ming_parts(text):
    """Line -> texts to speak. A pause tag becomes an ellipsis (Ming reads tags aloud, but pauses about half a second at
    "..."): cutting the line there instead made the short piece drift to another voice. Other tags are dropped, and long
    text is split at sentence ends to stay under the server's 20 s cap."""
    dots = "……" if re.search(r"[\u4e00-\u9fff]", text) else "... "
    text = re.sub(r"<[^>]+>", " ", re.sub(r"\s*<[^>]*pause>\s*", dots, text)).strip()
    out, cur = [], ""
    for s in re.findall(r".+?(?:[.!?](?=\s|$)|[。！？]|$)\s*", text, re.S):
        if cur and sum(3 if c > "\u2e80" else 1 for c in cur + s) > 200:  # a hanzi takes about 3 letters' time
            out.append(cur.strip())
            cur = ""
        cur += s
    return [*out, cur.strip()]


def gaps(frames, rate, least=0.25):
    """How many silences of at least `least` seconds sit inside 16-bit mono speech (not at its ends)."""
    a, st = array.array("h", frames), rate // 100
    loud = [max(map(abs, a[i:i + st])) for i in range(0, len(a), st)]
    on = [i for i, v in enumerate(loud) if v > max(loud) * 0.03]
    return sum(b - c > least * 100 for c, b in zip(on, on[1:]))


def ming_take(part, voice):
    """One recording of one part -> raw 16-bit mono frames at MING_RATE."""
    ref = "data:audio/wav;base64," + base64.b64encode(ming_ref(voice).read_bytes()).decode()
    req = urllib.request.Request(f"{MING_URL}/v1/audio/speech", headers={"Content-Type": "application/json"},
                                 data=json.dumps({"model": MING_MODEL, "input": part, "ref_audio": ref}).encode())
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            data = r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"Ming TTS failed ({e.code}): {e.read().decode()[:500]}")
    except OSError as e:
        sys.exit(f"Ming TTS server not reachable at {MING_URL}: {e}\nStart it, or put a Gemini voice in narration.json (\"voice\": \"Achird\", Chinese \"Zephyr\")")
    with wave.open(io.BytesIO(data)) as w:
        assert (w.getnchannels(), w.getsampwidth(), w.getframerate()) == (1, 2, MING_RATE), w.getparams()
        return w.readframes(w.getnframes())


def synth_ming(text, voice):
    """Every line is its own recording, so the voice and the volume drift from line to line: of MING_TAKES takes keep the
    one that sounds most like the voice's target, then bring the clip to one loudness (steady.py)."""
    import steady  # numpy: only needed to record
    goal = ming_ref(voice).with_suffix(".json")
    if not goal.exists():
        sys.exit(f"no sound target for {voice}: run make_name_lines.py {voice} en|zh")
    target, pcm = json.loads(goal.read_text()), []
    for part in ming_parts(text):
        # In English "..." mid-sentence is often read straight through, so prefer takes where the pauses are there.
        want = len(re.findall(r"(?:[.!?。！？…]+)(?=.*\w)", re.sub(r"(?<=\d)\.(?=\d)", "", part))) if re.search(r"\.\.\.|……", part) else 0
        takes = []  # (pauses missing, distance from the target, frames)
        for _ in range(10):
            take = ming_take(part, voice)
            if len(take) >= MING_CAP * 2 * MING_RATE:
                continue
            missing = max(0, want - gaps(take, MING_RATE)) if want else 0
            takes.append((missing, steady.distance(steady.sound(take, MING_RATE), target), take))
            if sum(m == 0 for m, *_ in takes) >= MING_TAKES:
                break
        if not takes:
            sys.exit(f"Ming TTS keeps running past {MING_CAP} s; shorten: {part!r}")
        missing, _, take = min(takes)
        if missing:
            print(f"WARNING: a pause is missing in {part!r}", file=sys.stderr)
        pcm.append(take)
    out = io.BytesIO()
    with wave.open(out, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(MING_RATE)
        w.writeframes(steady.level(b"".join(pcm), MING_RATE))
    return out.getvalue()


def name_line(text, voice):
    """staticFile path of the shared name clip for this line and voice, or None for an ordinary line."""
    rel = NAME_LINES.get(text)
    if rel and voice.startswith("ming:"):  # recorded per voice, so the name isn't said by someone else
        ming_ref(voice)  # an unknown voice name stops here
        rel = f"brand/voice/ming/{voice.removeprefix('ming:')}/{Path(rel).name}"
        if not (ROOT / "studio/public" / rel).exists():
            sys.exit(f"record the name line first: make_name_lines.py {voice}")
    return rel


def pick_voice(narration, timeline):
    """The voice of a video: its own "voice", else the one it was recorded with (`timeline` = its timeline.json, None if
    never recorded; only Ming ones name a voice), else the default. So a re-run never re-voices a finished video."""
    if v := narration.get("voice"):
        return v
    if timeline:
        return timeline.get("voice", DEFAULT_VOICE)
    return DEFAULT_VOICES[narration.get("lang", "en")]


def synth(text, voice, style):
    if voice.startswith("ming:"):
        return synth_ming(text, voice)
    # Gemini 3.8 TTS (Interactions API): `text` is a verbatim transcript, with inline tags like
    # <short pause>. Delivery goes in the speech_metadata style annotation, never into the text.
    item = {"type": "text", "text": text}
    if style:
        item["annotations"] = [{"type": "speech_metadata", "style": style}]
    resp = post("interactions", {
        "model": MODEL,
        "input": [{"type": "user_input", "content": [item]}],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": voice}]},
    })
    audio = [c for st in resp["steps"] if st["type"] == "model_output"
             for c in st["content"] if c["type"] == "audio"][-1]["data"]
    return base64.b64decode(audio)  # WAV (RIFF, 24 kHz mono 16-bit)


ASK = {
    "en": "Transcribe this audio verbatim. Output only the words spoken.",
    "zh": "Transcribe this audio verbatim in Simplified Chinese characters. Write every number in Chinese characters, "
          "write Latin letters and the name Vantee as spoken in Latin letters, and output only the words spoken.",
}


def transcribe(path, lang="en"):
    """What our ASR server hears. It nearly always gives the same text again, so a second listen needs another model."""
    b = uuid.uuid4().hex
    fields = "".join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n' for k, v in (("model", ASR_MODEL), ("language", lang)))
    head = f'{fields}--{b}\r\nContent-Disposition: form-data; name="file"; filename="line.wav"\r\nContent-Type: audio/wav\r\n\r\n'
    req = urllib.request.Request(f"{ASR_URL}/v1/audio/transcriptions", headers={"Content-Type": f"multipart/form-data; boundary={b}"},
                                 data=head.encode() + path.read_bytes() + f"\r\n--{b}--\r\n".encode())
    for attempt in range(6):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return json.load(r)["text"].strip()
        except urllib.error.HTTPError as e:
            if e.code == 503 and attempt < 5:  # busy with a long recording
                time.sleep(2 ** attempt * random.uniform(0.5, 1.5))
                continue
            sys.exit(f"ASR failed ({e.code}): {e.read().decode()[:500]}")
        except OSError as e:
            sys.exit(f"ASR server not reachable at {ASR_URL}: {e}")


def listen(text, path, lang="en"):
    """-> (differences, what was heard, note). Gemini listens only when our ASR hears a difference: a real audio error
    is heard by both, an ASR slip or sound-alike (halved / had) usually isn't."""
    heard = transcribe(path, lang)
    if not (d := diff(text, heard, lang)):
        return [], heard, ""
    heard2 = transcribe_gemini(path, lang)
    if d2 := diff(text, heard2, lang):
        return d2, f"{heard}\nheard2: {heard2}", ""
    return [], heard, f"(ASR noise, Gemini heard it right: {'; '.join(d)})\n"


def transcribe_gemini(path, lang="en"):
    # Gemini sometimes blocks a clip (no "candidates", promptFeedback.blockReason); retry, then report it as a
    # mismatch instead of crashing the whole --check run.
    for _ in range(3):
        resp = post(f"models/{CHECK_MODEL}:generateContent", {"contents": [{"parts": [
            {"inlineData": {"mimeType": "audio/wav", "data": base64.b64encode(path.read_bytes()).decode()}},
            {"text": ASK[lang]},
        ]}]})
        if resp.get("candidates") and resp["candidates"][0].get("content", {}).get("parts"):
            return resp["candidates"][0]["content"]["parts"][0]["text"].strip()
    return "BLOCKED"


ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


TEENS_N = {w: i for i, w in enumerate("eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(), 11)}


def num_words(n):
    """Whole numbers as words; years like 2025 read as "two thousand twenty five"."""
    if n >= 1000000:
        return num_words(n // 1000000) + " million" + ("" if n % 1000000 == 0 else " " + num_words(n % 1000000))
    if n >= 1000:
        return num_words(n // 1000) + " thousand" + ("" if n % 1000 == 0 else " " + num_words(n % 1000))
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    return ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " " + num_words(n % 100))


MATH_WORDS = [  # what a transcriber writes -> how a script line says it
    (r"(\d)\s*/\s*(\d+)(?:st|nd|rd|th)\b", r"\1/\2"),  # "1/5th" for "one fifth"
    (r"(?<![*×]\s)(?<![*×])\b1\s*/\s*2\b|\b(?:a|one)[\s-]half\b|\bone over two\b", " half "),  # but "1 * 1 / 2" is one times one over two 
    (r"square root of", " root "), (r"√", " root "), (r"²|\s*\^\s*2\b", " squared "), (r"°", " degrees "),
    (r"(?<=[a-z])-(?=[a-z])", " "),
    (r"\b(\d{1,2}):00\b", r"\1 o'clock"), (r"(\d)\s+half\b", r"\1 and half"),  # "5 1/2" (1/2 is already "half") = "five and a half"
     # "1:00" for "one o'clock"  # four-fifths = four fifths
    (r"\b(\d+)-(\d+)-(\d+)\b", r"\1 \2 \3"),  # "3-4-5 triangle" is not a subtraction
    (r"(?<![\w)².])[-−](?=[a-z\d])", " negative "),  # "-1" for "negative one"
    (r"−|(?<=[\d)²])\s*-\s*(?=[\d√(])|\s-\s", " minus "), (r"(?<=[\d)])\s*/\s*(?=\d)|(?<=squared)\s*/\s*(?=\d)", " over "),
    (r"(\d)\s*x\s*(\d)", r"\1 by \2"), (r"[×*]", " times "), (r"\+", " plus "), (r"=", " equals "),
    (r"'s\b", " is "), (r"'re\b", " are "), (r"'ll\b", " will "), (r"'m\b", " am "),  # here's = here is
    (r"\bkm\s*/\s*h\b", " kilometers per hour "), (r"\bm\s*/\s*s\b", " meters per second "), (r"(?<=\d)\s*m\b", " meters "), (r"(?<=\d)\s*j\b", " joules "),
    (r"%", " percent "), (r"\bequal to\b", " equals "), (r"(?<!\d)\s*/\s*(?=[a-z])", " divided "), (r"(?<=\d)\s*cm\b", " centimeters "), (r"\bcm\b", " centimeters "), (r"\bml\b|\bmilliliter\b", " milliliters "), (r"\b1\s*l\b", " 1 liter "), (r"(?<=\d)\s*l\b", " liters "), (r"\bft\b", " feet "), (r"neighbour", "neighbor"),
    (r"\ba (third|quarter|fourth|fifth)", r"one \1"),  # "two thirds" vs "2/3"
    (r"\b(one|two|three|four|five|six|seven|eight|nine|ten) (?:thirds?)\b", r"\1 over three"),
    (r"\b(one|two|three|four|five|six|seven|eight|nine|ten) (?:quarters?|fourths?)\b", r"\1 over four"),
    (r"\b(one|two|three|four|five|six|seven|eight|nine|ten) (?:fifths?)\b", r"\1 over five"),
    *[(rf"\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen) (?:{o}s)\b", rf"\1 over {n}")
      for o, n in [("sixth", "six"), ("seventh", "seven"), ("eighth", "eight"), ("ninth", "nine"), ("tenth", "ten"), ("eleventh", "eleven"),
                   ("twelfth", "twelve"), ("thirteenth", "thirteen"), ("fifteenth", "fifteen"), ("sixteenth", "sixteen"), ("seventeenth", "seventeen")]],
    # ponytail: plural only ("four tenths"); "one tenth" stays, since "tenth" alone is usually an ordinal
    (r"(?<=\d)\s*km\b|\bkm\b|\bkilometer\b", " kilometers "), (r"\banne\b", "ann"), (r"\banna\b", "ana"), (r"\bquinn\b", "quin"), (r"\bleaders?\b", "liters"), (r"\bjoe\b", "jo"), (r"\bbeau\b", "bo"), (r"\ballie\b|\bally\b|\bollie\b|\boli\b", "ali"), (r"\bbia\b|\bbeah\b|\bbee\b", "bea"), (r"\$\s*0?\.(\d\d)\b", r"\1 cents"), (r"\$\s*1\b(?![.,]\d)", "1 dollar"), (r"\$\s*(\d+)", r"\1 dollars"),  # sound-alike spellings
    (r"\bdivided(?: by)?\b", " over "),  # "5 and 1/2", "11/2" for "divided by"
]
ORD = {"one": "first", "two": "second", "three": "third", "five": "fifth", "eight": "eighth", "nine": "ninth", "twelve": "twelfth"}


SAME = {"route": "root", "routes": "roots", "sine": "sign", "sines": "signs", "too": "two", "loaners": "loners", "rae": "ray"}  # same sound, other spelling


def ordinal(n):
    """10 -> "tenth", 21 -> "twenty first" (how a transcriber's "10th" is said)."""
    *head, last = num_words(n).split()
    return " ".join([*head, ORD.get(last) or (last[:-1] + "ieth" if last.endswith("y") else last + "th")])


def plural(w):
    return w[:-1] + "ies" if w.endswith("y") else w + ("es" if w.endswith("x") else "s")


def words(text):
    """Normalized word list for comparing script vs heard: digits -> words, math symbols -> their spoken words."""
    t = re.sub(r"<[^>]+>", " ", text.lower())
    for pat, rep in MATH_WORDS:
        t = re.sub(pat, rep, t)
    t = re.sub(r"(?<=\d),(?=\d{3}\b)", "", t)  # 2,025 -> 2025
    t = re.sub(r"(?<=\d)\.(\d+)", lambda m: " point " + " ".join(m.group(1)), t)  # 1.5 -> 1 point 5, 0.25 -> point 2 5
    t = re.sub(r"(\d+)(?:st|nd|rd|th)\b", lambda m: " " + ordinal(int(m.group(1))) + " ", t)
    t = re.sub(r"(\d+)'?s\b", lambda m: " " + plural(num_words(int(m.group(1)))) + " ", t)  # 3s -> threes, 80s -> eighties
    t = re.sub(r"\b0+(?=\d)", lambda m: " zero " * len(m.group()), t)  # "01" is said "zero one"
    t = re.sub(r"\d+", lambda m: " " + num_words(int(m.group())) + " ", t)
    t = re.sub(r"\b(eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen) hundred\b",  # "fourteen hundred" = "one thousand four hundred"
               lambda m: "one thousand " + num_words(TEENS_N[m.group(1)] - 10) + " hundred", t)
    t = re.sub(rf"\b(eighteen|nineteen) +(?:oh +(?=(?:{'|'.join(ONES[1:10])})\b)|(?=(?:{'|'.join(TENS[2:])})\b))",  # years: "nineteen oh four" = 1904
               lambda m: "one thousand " + num_words(TEENS_N[m.group(1)] - 10) + " hundred ", t)
    t = re.sub(r"\b(?:one|a) hundred\b", "hundred", t)  # "our hundred" vs "100"
    t = re.sub(r"\bone\s+over\s+two\b", lambda m: m.group() if re.search(r"times\s*$", t[:m.start()]) else " half ", t)  # not "one times one over two"  # "1 over 2" only becomes words here
    out, run = [], False  # spelled letters "P A B" vs "PAB": join runs of single letters
    for w in re.findall(r"[a-z']+", t):
        if len(w) == 1 and run:
            out[-1] += w
        else:
            out.append(w)
        run = len(w) == 1 or (run and len(w) == 1)
    out = [SAME.get(w, w) for w in out]
    return ["bea" if w == "b" else "equals" if w == "is" else "disc" if w == "disk" else "minus" if w == "negative" else w for w in out]  # "B" is how a transcriber spells the name Bea (same map on both sides)  # "2 + 3 = 5" said "is"  # "minus one" is often transcribed "-1" (negative)


ZH_DIGITS = "零一二三四五六七八九"


def zh_num(n):
    """1234 -> 一千二百三十四, 15 -> 十五, 105 -> 一百零五 (how a Mandarin speaker reads a digit string)."""
    if n < 10:
        return ZH_DIGITS[n]
    if n < 20:
        return "十" + (ZH_DIGITS[n % 10] if n % 10 else "")
    if n >= 10 ** 8:
        return "".join(ZH_DIGITS[int(c)] for c in str(n))  # ponytail: no 亿 grouping, add when a video needs it
    if n >= 10000:  # 39996 -> 三万九千九百九十六, 40004 -> 四万零四
        hi, lo = divmod(n, 10000)
        return zh_num(hi) + "万" + ("零" if 0 < lo < 1000 else "") + (zh_num(lo) if lo else "")
    out, zero = "", False
    for unit, v in (("千", 1000), ("百", 100), ("十", 10), ("", 1)):
        d = n // v % 10
        if d:
            out += ("零" if zero and out else "") + ZH_DIGITS[d] + unit
            zero = False
        elif out:
            zero = True
    return out


# Homophones the transcriber can't tell apart by ear (the voice said them right; builders kept rewording around them).
ZH_SAME = str.maketrans({"份": "分", "她": "他", "它": "他", "地": "的", "得": "的", "您": "你", "做": "作", "部": "步", "队": "对", "涨": "长", "π": "派", "型": "形", "级": "集", "在": "再", "削": "消"})


def words_zh(text):
    """Chinese line -> one token per character (Latin words stay whole); digits -> Chinese numerals, 两 = 二, ZH_SAME homophones merged."""
    t = re.sub(r"<[^>]+>", " ", text.lower())
    t = re.sub(r"(\d+(?:\.\d+)?)\s*[%％]", r"百分之\1", t)  # 5% = 百分之五
    t = re.sub(r"(\d+)\s*/\s*(\d+)", lambda m: zh_num(int(m.group(2))) + "分之" + zh_num(int(m.group(1))), t)  # 3/4 = 四分之三
    t = re.sub(r"(\d+)\.(\d+)", lambda m: zh_num(int(m.group(1))) + "点" + "".join(ZH_DIGITS[int(c)] for c in m.group(2)), t)
    t = re.sub(r"\d+", lambda m: zh_num(int(m.group())), t).replace("两", "二").translate(ZH_SAME)
    return re.findall(r"[a-z]+|[\u4e00-\u9fff]", t)


def diff(script, heard, lang="en"):
    """Differences between what the line says and what the TTS said ([] = clean). Vantee's spelling is ignored, but it must still start with a V sound ("Fancy" is flagged)."""
    w = words_zh if lang == "zh" else words
    a, b = w(script), w(heard)
    out = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(a=a, b=b, autojunk=False).get_opcodes():
        if op == "equal" or "".join(a[i1:i2]) == "".join(b[j1:j2]) or (op == "replace" and a[i1:i2] == ["vantee"] and j2 - j1 <= 3 and b[j1].startswith("v")):
            continue
        out.append(f"{' '.join(a[i1:i2]) or '-'} -> {' '.join(b[j1:j2]) or '-'}")
    return out


def wav_seconds(path):
    with wave.open(str(path)) as w:
        return w.getnframes() / w.getframerate()


def line_style(text, style):
    """The style annotation for one line: the delivery style plus a hint for each name it says."""
    hints = [f'Pronounce the name "{w}" as {ipa}.' for w, ipa in PRONOUNCE.items() if re.search(rf"(?<![A-Za-z]){w}(?![A-Za-z])", text)]  # not \b: hanzi count as word characters
    return ". ".join([style, *hints]) if hints else style


_UNITS = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split()
_NUM = r"(?:" + "|".join(_UNITS[::-1] + _TENS + ["hundred", "thousand"]) + r")"


def digits(text):
    """English number words -> digits for captions ("two thousand twenty-five" -> 2025, "k squared" -> k²).
    Adjacent numbers stay separate ("zero one" -> "0 1", "twenty twenty-five" -> "20 25"). A lone "one"/"zero"
    stays a word ("each one") unless it sits in a list of numbers ("3, 9, 7, one" -> "3, 9, 7, 1")."""
    def num(m):
        words = re.split(r"[\s-]+", m.group().lower())
        if len(words) == 1 and words[0] in ("one", "zero"):
            return m.group()
        groups, total, cur, last = [], 0, 0, None
        for w in words:
            if w == "hundred":
                cur, kind = (cur or 1) * 100, "hundred"
            elif w == "thousand":
                total, cur, kind = total + (cur or 1) * 1000, 0, "thousand"
            else:
                v = _UNITS.index(w) if w in _UNITS else 20 + 10 * _TENS.index(w)
                kind = "tens" if w in _TENS else "unit" if v < 10 else "teen"
                if last in ("unit", "teen") or (last == "tens" and kind != "unit"):
                    groups.append(total + cur)
                    total = cur = 0
                cur += v
            last = kind
        return " ".join(map(str, groups + [total + cur]))
    t = re.sub(rf"\b{_NUM}(?:[\s-]+{_NUM})*\b(?!-[a-z])", num, text, flags=re.I)  # not "thirty-seconds"
    t = re.sub(r"(?<=\d, )\b(?:one|zero)\b|\b(?:one|zero)\b(?=,? \d)", lambda m: "1" if m.group().lower() == "one" else "0", t, flags=re.I)
    t = re.sub(r"\b(\d+) ([a-z])\b(?! [a-z])", r"\1\2", t)  # "45 k" -> "45k"
    return re.sub(r"\b(\w+) squared\b", r"\1²", t)


def caption(text, use_digits=False):
    """Line text without inline TTS tags like <short pause>; `use_digits` writes English numbers as digits."""
    t = re.sub(r"\s*<[^>]+>\s*", " ", text).strip()
    t = digits(t) if use_digits else t
    return re.sub(r"(?<=[\u3000-\u9fff\uff00-\uffef]) | (?=[\u3000-\u9fff\uff00-\uffef])", "", t)  # no gap where a tag sat in Chinese


def build_timeline(scenes, audio, fps, gap=LINE_GAP, tail=SCENE_TAIL, use_digits=False, captions=None):
    """audio: line text -> (staticFile path, seconds). Line `from` is relative to its scene."""
    t, out = 0.0, []
    for s in scenes:
        start, lines = t, []
        sf = round(start * fps)
        for text in s.get("lines", []):
            file, secs = audio[text]
            lines.append({"text": text, "caption": (captions or {}).get(text) or caption(text, use_digits), "file": file, "from": round(t * fps) - sf, "frames": math.ceil(secs * fps)})
            t += secs + gap
        if lines:
            t += tail - gap
        t += s.get("hold", 0)
        out.append({"id": s["id"], "kind": s.get("kind", "scene"), "chapter": s.get("chapter"),
                    "from": sf, "frames": round(t * fps) - sf, "lines": lines, **({"data": s["data"]} if "data" in s else {})})
    return {"fps": fps, "durationInFrames": round(t * fps), "scenes": out}


def chapters(tl):
    """YouTube rules: first chapter at 0:00, at least 3 chapters, each at least 10 s."""
    marks = [(s["from"] / tl["fps"], s["chapter"]) for s in tl["scenes"] if s.get("chapter")]
    warnings = []
    if not marks or marks[0][0] != 0:
        warnings.append("first scene must have a chapter (YouTube needs one at 0:00)")
    if len(marks) < 3:
        warnings.append("YouTube needs at least 3 chapters")
    ends = [m[0] for m in marks[1:]] + [tl["durationInFrames"] / tl["fps"]]
    for (sec, title), end in zip(marks, ends):
        if end - sec < 10:
            warnings.append(f"chapter '{title}' is shorter than 10 s")
    return [f"{int(sec // 60)}:{int(sec % 60):02d} {title}" for sec, title in marks], warnings


def script_md(title, scenes):
    out = [f"# {title}", ""]
    for s in scenes:
        if s.get("chapter"):
            out += [f"## {s['chapter']}", ""]
        out += [line for text in s.get("lines", []) for line in (caption(text), "")]
        if s.get("kind") == "pause":
            out += [f"*(Pause and try it: {s.get('hold', 0)} s countdown)*", ""]
    return "\n".join(out)


def main():
    slug = sys.argv[1]
    n = json.loads((ROOT / "studio/src/videos" / slug / "narration.json").read_text())
    fps, style = n.get("fps", 30), n.get("style", DEFAULT_STYLE)
    lang = n.get("lang", "en")  # "zh": Simplified Chinese narration, checked character by character
    pub = ROOT / "studio/public" / slug
    old = pub / "timeline.json"
    voice = pick_voice(n, json.loads(old.read_text()) if old.exists() else None)
    (pub / "audio").mkdir(parents=True, exist_ok=True)

    def make(text):
        if rel := name_line(text, voice):
            return rel, wav_seconds(ROOT / "studio/public" / rel)
        st = line_style(text, style)
        engine = f"{MING_MODEL}|steady|{hashlib.sha1(ming_ref(voice).read_bytes()).hexdigest()}" if voice.startswith("ming:") else f"{MODEL}|{voice}|{st}"
        name = hashlib.sha1(f"{engine}|{text}".encode()).hexdigest()[:16] + ".wav"
        f = pub / "audio" / name
        if not f.exists():
            print("tts:", text[:70], file=sys.stderr)
            data = synth(text, voice, st)
            if lang == "en" and "Vantee" in text:  # fresh takes drift to Banti/Vancy: re-roll until name_check passes
                # ponytail: one pass is not enough: the check model is noisy and passed takes the user heard as wrong
                # (2026-12-01). A take is kept only if NAME_VOTES checks in a row pass; the first miss re-rolls it.
                tmp = f.with_suffix(".take.wav")
                for take in range(1, 13):
                    tmp.write_bytes(data)
                    for vote in range(NAME_VOTES):
                        ok, got = name_check.check(tmp)
                        if not ok:
                            break
                    if ok and (miss := listen(text, tmp)[0]):  # the name can pass while running into the next word ("Vantee finds" heard as "identifies")
                        ok, got = False, miss
                    print(f"  name take {take}: {'ok' if ok else 'BAD'} ({vote + ok}/{NAME_VOTES}) {got}", file=sys.stderr)
                    if ok:
                        break
                    data = synth(text, voice, st)
                else:
                    tmp.unlink()
                    sys.exit(f"no take of {text!r} says VAN-tee; reword or retry, or use the Gemini voice (\"voice\": \"Achird\")")
                tmp.unlink()
            f.write_bytes(data)  # only a finished (and name-checked) take lands under its cache name
        tempo = n.get("tempo", 1)  # >1 = faster speech (ffmpeg atempo, pitch kept), e.g. 1.2 to fit a short in 40 s
        if tempo != 1:
            fast = f.with_name(f"{f.stem}-x{tempo}.wav")
            if not fast.exists():
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(f), "-filter:a", f"atempo={tempo}", str(fast)], check=True)
            f, name = fast, fast.name
        return f"{slug}/audio/{name}", wav_seconds(f)

    texts = list(dict.fromkeys(t for s in n["scenes"] for t in s.get("lines", [])))
    if lang == "en" and any("Vantee" in t and t not in NAME_LINES for t in texts):
        import name_check  # imported once here, not inside the worker threads
    with ThreadPoolExecutor(WORKERS) as pool:
        audio = dict(zip(texts, pool.map(make, texts)))

    tl = build_timeline(n["scenes"], audio, fps, n.get("line_gap", LINE_GAP), n.get("scene_tail", SCENE_TAIL), n.get("caption_digits", False), n.get("captions"))
    if voice.startswith("ming:"):
        tl["voice"] = voice  # export_vnt.py re-voices a few lines for the app in the same voice
    (pub / "timeline.json").write_text(json.dumps(tl, indent=1))
    out = ROOT / "videos" / slug
    out.mkdir(parents=True, exist_ok=True)
    (out / "script.md").write_text(script_md(n.get("title", slug), n["scenes"]))

    lines, warnings = chapters(tl)
    print(f"duration {tl['durationInFrames'] / fps:.1f} s\n")
    print("\n".join(lines))
    for w in warnings:
        print("WARNING:", w, file=sys.stderr)

    if "--check" in sys.argv:  # what the kid will actually hear, for comparing with the script
        # Clips that passed before are skipped: key = hash of line text + WAV bytes, so a re-take or reword is checked again.
        passed_file = pub / "checked.json"
        passed = set(json.loads(passed_file.read_text())) if passed_file.exists() else set()

        def key(text, file):
            return hashlib.sha1(f"{lang}|{text}|".encode() + (ROOT / "studio/public" / file).read_bytes()).hexdigest()

        def check(item):
            text, (file, _) = item
            d, heard, note = listen(text, ROOT / "studio/public" / file, lang)
            return note + f"script: {text}\nheard:  {heard}" + "".join(f"\nMISMATCH: {x}" for x in d) + "\n", d

        todo = [(t, a) for t, a in audio.items() if key(t, a[0]) not in passed]
        print(f"\n--- check: script / heard ({len(audio) - len(todo)} of {len(audio)} lines passed before, skipped) ---")
        bad = 0
        with ThreadPoolExecutor(WORKERS) as pool:
            for (text, (file, _)), (report, d) in zip(todo, pool.map(check, todo)):
                print(report, flush=True)
                bad += bool(d)
                if not d:  # saved per line, so a timed-out or crashed run keeps what passed
                    passed.add(key(text, file))
                    passed_file.write_text(json.dumps(sorted(passed)))
        print(f"{bad} line(s) with MISMATCH" if bad else "voice check: all lines match")
        sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
