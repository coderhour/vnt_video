"""Checks every number in 2026-12-25-ann-bo-type-report (amc_practice_amc10_algebra_template:c7-013)."""
import json
from fractions import Fraction as F
from math import isqrt
from pathlib import Path


def gap(words, a, b):
    """(equal-halves time) - (finish-together time)."""
    return F(words, 2 * min(a, b)) - F(words, a + b)


def speeds(words, a, late):
    """All positive speeds b != a, solved exactly per case (rational b would show up too)."""
    out = set()
    team = F(words, 2 * a) - late  # b > a
    if team > 0 and words / team - a > a:
        out.add(words / team - a)
    # b < a: (words/2)(a+b) - late*b*(a+b) = words*b
    p, q, r = late, late * a + words - words // 2, -(words // 2) * a
    disc = q * q - 4 * p * r
    root = isqrt(disc)
    assert root * root == disc
    out |= {x for x in (F(-q + root, 2 * p), F(-q - root, 2 * p)) if 0 < x < a}
    assert all(gap(words, a, b) == late for b in out)
    return sorted(out)


# Question: exact solve, then brute force over a fine grid of speeds
assert speeds(840, 35, 5) == [21, 85] and 21 + 85 == 106
assert [F(n, 20) for n in range(1, 20 * 900) if n != 700 and gap(840, 35, F(n, 20)) == 5] == [21, 85]
assert [21, 64, 85, 100, 106].index(106) == 4

# Solution 1
assert 840 / 2 == 420 and 420 / 35 == 12 and 12 - 5 == 7 and 840 / 7 == 120 and 120 - 35 == 85 > 35
for b in range(-200, 200):  # each on-screen row says the same thing
    if b in (0, -35):
        continue
    ok = F(420, b) - 5 == F(840, 35 + b)
    assert ok == (F(84, b) - 1 == F(168, 35 + b)) == (84 * (35 + b) - b * (35 + b) == 168 * b)
    assert ok == (2940 + 49 * b - b * b == 168 * b) == (b * b + 119 * b - 2940 == 0) == (b in (21, -140))
assert 140 * 21 == 2940 and 140 - 21 == 119
assert 420 / 21 == 20 and 35 + 21 == 56 and 840 / 56 == 15 and 20 - 15 == 5

# Solution 2: the slower one hands over 5 minutes of words
assert 5 * 35 == 175 and 420 - 175 == 7 * 35 and 420 + 175 == 595 == 7 * 85
assert [k for k in range(1, 100) if 7 * k * (17 + k) == 420] == [3] and 3 * 20 == 60 == 420 / 7
assert 35 * 3 == 105 == 5 * 21 and 12 + 3 == 15 and 17 + 3 == 20 and 7 * 3 == 21

# Traps
assert 85 - 21 == 64 and 85 + 15 == 100

# Variant: 240 jars, Green 20 a minute, 4 minutes later
assert speeds(240, 20, 4) == [10, 100] and 10 + 100 == 110
assert 120 / 20 == 6 and 6 - 4 == 2 and 240 / 2 == 120 and 120 - 20 == 100
assert [k for k in range(1, 100) if 5 * k * (10 + k) == 120] == [2] and 2 * 12 == 24 and 5 * 2 == 10
assert 120 / 10 == 12 and 240 / 30 == 8 and 12 - 8 == 4

# Script and meta contract
here = Path(__file__).resolve()
n = json.loads((here.parent / "narration.json").read_text())
meta = json.loads((here.parents[4] / "videos" / here.parent.name / "meta.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(s["hold"] == 5 for s in n["scenes"] if s.get("kind") == "pause")
assert meta["title"] == n["title"] and len(meta["title"]) <= 60 and "0:00 The question" in meta["description"]
assert "106" not in meta["title"] + meta["description"] + meta["pinned_comment"]
print("all checks pass;", len(lines), "lines")
