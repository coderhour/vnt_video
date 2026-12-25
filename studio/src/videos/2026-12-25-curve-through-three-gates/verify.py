"""Checks every number in the script. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name
BANK, QID = "amc_practice_amc10_algebra_template", "c2-015"


def find(o):
    if isinstance(o, dict):
        if o.get("id") == QID and "prompt" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if r := find(v):
                return r


bank = Path("/home/brad/code/vnt/priv/quiz_banks") / f"{BANK}.json"
if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(7\)" and q["correct_index"] == 2


def coeffs(p, q, r):  # heights at -1, 0, 1 -> a, b, c
    return (p + r) / 2 - q, (r - p) / 2, q


def f(abc, x):
    a, b, c = abc
    return a * x * x + b * x + c


# Every triple of heights on a fine grid (corners included; f(2) is linear in them, so corners decide).
grid = [F(k, 10) for k in range(-10, 11)]
best2 = best3 = besta = bestb = bestc = F(-99)
win2, win3 = [], []
for p, q, r in product(grid, repeat=3):
    k = coeffs(p, q, r)
    a, b, c = k
    assert (f(k, -1), f(k, 0), f(k, 1)) == (p, q, r)
    # Solution 1 rows
    assert r - q == a + b and p + r == 2 * a + 2 * c and p + r - 2 * q == 2 * a
    v2, v3 = f(k, 2), f(k, 3)
    assert v2 == 2 * (r - q) + (p + r - 2 * q) + q == 3 * r - 3 * q + p
    # Solution 2 rows
    assert (q - p, r - q, v2 - r) == (b - a, b + a, b + 3 * a)
    growth = (r - q) - (q - p)
    assert growth == 2 * a <= 4 and r - q <= 2 and q - p >= -2
    assert v2 == r + (r - q) + growth
    # Variant rows
    assert v3 == 9 * a + 3 * b + c == 3 * (r - q) + 3 * (p + r - 2 * q) + q == 6 * r - 8 * q + 3 * p
    if v2 >= best2:
        win2 = (win2 if v2 == best2 else []) + [(p, q, r)]
        best2 = v2
    if v3 >= best3:
        win3 = (win3 if v3 == best3 else []) + [(p, q, r)]
        best3 = v3
    besta, bestb, bestc = max(besta, a), max(bestb, b), max(bestc, c)
    if a == 2:
        assert c == q == -1  # so a = 2 and c = 1 never happen together
assert best2 == 7 and win2 == [(1, -1, 1)]
assert best3 == 17 and win3 == [(1, -1, 1)]
assert coeffs(F(1), F(-1), F(1)) == (2, 0, -1)
assert [f((2, 0, -1), x) for x in (-1, 0, 1, 2, 3)] == [1, -1, 1, 7, 17]

# Traps
assert 2 * 2 - 1 == 3  # A: line y = 2x - 1 through (0,-1), (1,1)
assert [f((1, 1, -1), x) for x in (-1, 0, 1, 2)] == [-1, -1, 1, 5]  # B
assert f((2, 0, 1), 2) == 9 and f((2, 0, 1), 1) == 3  # D
assert (besta, bestb, bestc) == (2, 1, 1) and 4 * 2 + 2 * 1 + 1 == 11  # E

# The neutral curve of the intro, question and Thumb: legal, and not a choice at x = 2
N = (F(1), F(1, 5), F(-2, 5))
assert [f(N, x) for x in (-1, 0, 1, 2)] == [F(2, 5), F(-2, 5), F(4, 5), 4]

# Script files
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert set(nar["captions"]) <= set(lines)
assert all(len(nar["captions"].get(l, l)) <= 100 for l in lines), [l for l in lines if len(nar["captions"].get(l, l)) > 100]
assert [l for l in lines if "Vantee" in l] == ["Hi, I'm Vantee."]
assert all(s["hold"] == 5 for s in nar["scenes"] if s.get("kind") == "pause")
root = HERE.parents[3]
meta = json.loads((root / "videos" / SLUG / "meta.json").read_text())
assert meta["title"] == nar["title"] and len(meta["title"]) <= 60
assert meta["question_id"] == f"{BANK}:{QID}" and "\n0:00 The question\n" in meta["description"]
print("ok:", best2, best3, len(lines), "lines, title", len(meta["title"]))
