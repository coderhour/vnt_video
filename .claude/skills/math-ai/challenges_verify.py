#!/usr/bin/env python3
"""Check every challenges.json entry of The Math Inside AI: the marked letter is the ONLY choice equal to the answer
computed here from scratch (one v_<slug minus the date, - -> _> per episode). Run: python3 challenges_verify.py"""
import json
from pathlib import Path

DATA = json.loads((Path(__file__).parent / "challenges.json").read_text())


def v_ai_pixels():
    w, h, channels = 10, 10, 3  # RGB: three numbers per pixel
    return w * h * channels


def v_ai_word_map():
    big, small, tall = (3, 9), (3, 1), (6, 8)
    move = (small[0] - big[0], small[1] - big[1])  # (0, -8): zero across, eight down
    x, y = tall[0] + move[0], tall[1] + move[1]
    return f"({x}, {y})"  # "(6, 0)": must equal exactly one choice string


def v_ai_closeness():
    p, q = (1, 2, 1), (3, 8, 10)  # three numbers per song, all on the 0-10 scales
    assert all(0 <= x <= 10 for x in p + q)
    s = sum((b - a) ** 2 for a, b in zip(p, q))
    return next(k for k in range(s + 1) if k * k == s)


def v_ai_neuron():
    weights, inputs = (2, 5, -3), (5, 1, 2)  # same order
    return sum(w * x for w, x in zip(weights, inputs))  # 10 + 5 - 6 = 9


def v_ai_best_line():
    data = [(1, 4), (2, 5), (3, 10)]  # (day, height cm); rule: triple the day
    return sum(abs(3 * d - h) for d, h in data)  # error = how far off, never negative


CHECKS = {k: v for k, v in globals().items() if k.startswith("v_")}

if __name__ == "__main__":
    bad = 0
    for slug, c in DATA.items():
        fn = CHECKS.get("v_" + slug[11:].replace("-", "_"))
        if not fn:
            print(f"MISSING check for {slug}"); bad += 1; continue
        want = fn()
        if isinstance(want, str):  # e.g. a coordinate "(6, 0)": must equal exactly one choice
            hits = [i for i, x in enumerate(c["choices"]) if x.replace(" ", "") == want.replace(" ", "")]
        else:
            vals = [float(x.replace(",", "")) for x in c["choices"]]
            hits = [i for i, x in enumerate(vals) if abs(x - want) < 1e-9]
        if len(c["choices"]) != 5 or hits != ["ABCDE".index(c["answer"])] or len(c["explain"]) != len(c["steps"]):
            print(f"BAD {slug}: computed {want}, choices {c['choices']}, marked {c['answer']}"); bad += 1
    print(f"{len(DATA)} entries, {bad} problem(s)")
    raise SystemExit(1 if bad else 0)
