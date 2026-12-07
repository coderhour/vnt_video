#!/usr/bin/env python3
"""Check every challenges.json entry of The Math Inside AI: the marked letter is the ONLY choice equal to the answer
computed here from scratch (one v_<slug minus the date, - -> _> per episode). Run: python3 challenges_verify.py"""
import json
from pathlib import Path

DATA = json.loads((Path(__file__).parent / "challenges.json").read_text())


def v_ai_pixels():
    w, h, channels = 10, 10, 3  # RGB: three numbers per pixel
    return w * h * channels


CHECKS = {k: v for k, v in globals().items() if k.startswith("v_")}

if __name__ == "__main__":
    bad = 0
    for slug, c in DATA.items():
        fn = CHECKS.get("v_" + slug[11:].replace("-", "_"))
        if not fn:
            print(f"MISSING check for {slug}"); bad += 1; continue
        want = fn()
        vals = [float(x.replace(",", "")) for x in c["choices"]]
        hits = [i for i, x in enumerate(vals) if abs(x - want) < 1e-9]
        if len(c["choices"]) != 5 or hits != ["ABCDE".index(c["answer"])] or len(c["explain"]) != len(c["steps"]):
            print(f"BAD {slug}: computed {want}, choices {c['choices']}, marked {c['answer']}"); bad += 1
    print(f"{len(DATA)} entries, {bad} problem(s)")
    raise SystemExit(1 if bad else 0)
