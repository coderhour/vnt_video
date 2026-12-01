"""Check how "Vantee" is pronounced in every line that says it: name_check.py <slug> [<slug> ...]
tts.py --check normalizes the name's spelling away, so it can't hear VON-tee, Banti or Vancy. This asks the check model
three questions (first vowel /æ/, first consonant /v/, second syllable starts with /t/), each twice; a line passes only if
all six answers are right. The check model is a little noisy: a single miss on a re-run of the same WAV is noise, a repeat is not.
Normal videos say the name only in the shared tts.NAME_LINES clip, checked once when recorded (make_name_lines.py), so it is skipped here.
Fix a failing line by deleting its WAV and re-running tts.py <slug> --check (it regenerates just that line)."""
import json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import tts  # noqa: E402

ASKS = [  # (question, the answer a correct "VAN-tee" gives)
    ('Listen to how the speaker says the name "Vantee". Reply with exactly one word: VAN if the first vowel is as in '
     '"van" or "cat", VON if as in "father" or "on", VEN if as in "ten", else OTHER.', "VAN"),
    ('The speaker says a name that should be "Vantee". Listen only to the FIRST consonant of that name. Reply with exactly '
     'one word: V if it is a clear /v/ (lips on teeth, as in "van"), B if it sounds like /b/ (as in "ban"), else OTHER.', "V"),
    ('The speaker says a name that should be "Vantee" (VAN-tee). Listen only to the consonant that starts its SECOND '
     'syllable. Reply with exactly one word: T if it is /t/ (as in "tea"), S if /s/ (as in "see"), else OTHER.', "T"),
]
ROOT = Path(__file__).resolve().parents[4]


def ask(wav, q):
    resp = tts.post(f"models/{tts.CHECK_MODEL}:generateContent", {"contents": [{"parts": [
        {"inlineData": {"mimeType": "audio/wav", "data": tts.base64.b64encode(wav.read_bytes()).decode()}},
        {"text": q}]}]})
    return resp["candidates"][0]["content"]["parts"][0]["text"].strip().upper()


def check(wav):
    """-> (ok, answers): all three questions asked twice."""
    got = [[ask(wav, q) for _ in range(2)] for q, _ in ASKS]
    return all(a.startswith(want) for g, (_, want) in zip(got, ASKS) for a in g), got


if __name__ == "__main__":
    bad = checked = 0
    for slug in sys.argv[1:]:
        tl = json.loads((ROOT / "studio/public" / slug / "timeline.json").read_text())
        for s in tl["scenes"]:
            for i, l in enumerate(s["lines"]):
                if "Vantee" in l["text"] and l["file"] not in tts.NAME_LINES.values():  # the shared clip was checked when recorded
                    wav = ROOT / "studio/public" / l["file"]
                    ok, got = check(wav)
                    bad += not ok
                    checked += 1
                    print(f"{'ok ' if ok else 'BAD'} {slug} {s['id']}[{i}] {got} {wav.name}")
    print(f"name check: {checked} line(s) checked, {bad} BAD" + ("" if checked else " (only the shared, pre-checked name clip says Vantee)"))
    sys.exit(1 if bad else 0)
