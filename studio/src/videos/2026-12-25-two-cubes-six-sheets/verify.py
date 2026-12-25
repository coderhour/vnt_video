"""Checks for 2026-12-25-two-cubes-six-sheets (amc_practice_amc10_mock_test_template:c3-030). Run from anywhere."""
import json, itertools
from pathlib import Path

HERE = Path(__file__).resolve().parent


def solutions(k, n):
    """All positive (x, y) with x^3 - y^3 = k*x*y + n, complete because the gap d obeys
    (3d - k)*xy = n - d^3: one side is <= 0 and the other > 0 once d is past both bounds."""
    out = []
    for d in range(1, max(k, n) + 2):
        a, b = 3 * d - k, n - d**3
        if a == 0:
            assert b != 0
            continue
        if b % a == 0 and b // a > 0:
            p = b // a
            out += [(y + d, y) for y in range(1, p + 1) if y * (y + d) == p]
    return out


# --- the question ---
brute = [(x, y) for x in range(1, 400) for y in range(1, x) if x**3 - y**3 == 6 * x * y + 136]
assert brute == [(6, 2)] == solutions(6, 136)
choices, correct = [16, 20, 32, 40, 64], 3
assert choices[correct] == 6**2 + 2**2 == 4**2 + 2 * 12 == 40
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c3-030" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == correct and [int(c.strip("\\()")) for c in q["choices"]] == choices

# --- solution 1: smallest cube ---
assert 5**3 == 125 < 136 < 6**3 == 216 and 216 - 136 == 80
assert [y**3 + 36 * y for y in (1, 2)] == [37, 80] and 8 + 72 == 80
assert 216 == 8 + 72 + 136

# --- solution 2: the gap ---
for x, y in itertools.product(range(1, 40), repeat=2):
    d = x - y
    assert x**3 - y**3 == d**3 + 3 * d * x * y
    assert x * x + y * y == d * d + 2 * x * y
    assert (x**3 - y**3 == 6 * x * y + 136) == ((3 * d - 6) * x * y == 136 - d**3)
    assert (x**3 - y**3 - 6 * x * y - 8) == (d - 2) * (d * d + 2 * d + 4 + 3 * x * y)
# the split of the big cube: small cube, d-cube and three x*y*d boxes, no gaps or overlaps
for x, y in ((6, 2), (7, 2), (5, 3)):
    d = x - y
    lo, hi, al = (0, d), (d, x), (0, x)
    parts = {"small": (hi, hi, hi), "gap": (lo, lo, lo), "A": (lo, al, hi), "B": (hi, lo, al), "C": (al, hi, lo)}
    for cell in itertools.product(range(x), repeat=3):
        assert sum(all(l <= c < h for c, (l, h) in zip(cell, p)) for p in parts.values()) == 1
    for n in "ABC":
        s = sorted(h - l for l, h in parts[n])
        assert s == sorted((x, y, d))
assert [(3 * d - 6, 136 - d**3) for d in (1, 2, 3, 4, 5, 6)] == [(-3, 135), (0, 128), (3, 109), (6, 72), (9, 11), (12, -80)]
assert 109 % 3 and 11 % 9 and 72 // 6 == 12

# --- solution 3: 128 ---
assert 136 - 8 == 128 == 2**7
rows = [(f, f + 2, 128 // f, (f + 2) ** 2 + 2 * (f + 2) + 4) for f in (1, 2, 4)]
assert rows == [(1, 3, 128, 19), (2, 4, 64, 28), (4, 6, 32, 52)]
assert 128 - 19 == 109 and (64 - 28) // 3 == 12
for f in (4, 8, 16, 32, 64, 128):
    d = f + 2
    assert d * d + 2 * d + 4 > 128 // f

# --- wrong choices ---
assert (6 - 2) ** 2 == 16 and 4**2 + 2**2 == 20 and 6**2 - 2**2 == 32 and (6 + 2) ** 2 == 64 == 40 + 2 * 12

# --- variant ---
assert solutions(9, 209) == [(7, 2)] == [(x, y) for x in range(1, 400) for y in range(1, x) if x**3 - y**3 == 9 * x * y + 209]
assert [(3 * d - 9, 209 - d**3) for d in range(1, 7)] == [(-6, 208), (-3, 201), (0, 182), (3, 145), (6, 84), (9, -7)]
assert 145 % 3 and 84 // 6 == 14 == 7 * 2 and 25 + 28 == 53 == 49 + 4
assert 343 - 8 == 335 == 9 * 14 + 209

# --- script and packaging limits ---
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n.get("captions", {})) <= set(lines)
assert all(s.get("hold") == 5 for s in n["scenes"] if s.get("kind") == "pause")
m = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["title"] == n["title"] and ("CHAPTERS" in m["description"] or "0:00 The question" in m["description"])
print("all checks pass;", len(lines), "lines")
