#!/usr/bin/env python3
"""Checks for amc_practice_amc10_number_theory_template:c1-596 (119, choice C) and the variant (sizes 9 and 13)."""
import json
import re
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")


def gaps(a, b):  # positive amounts that can't be made; for coprime sizes every amount from a*b on can be
    top = a * b
    ok = [True] + [False] * (top + a)
    for n in range(1, top + a + 1):
        ok[n] = any(n >= c and ok[n - c] for c in (a, b))
    assert all(ok[top:])
    return [n for n in range(1, top) if not ok[n]]


def pairs(total):
    return [(a, total - a) for a in range(1, (total + 1) // 2) if gcd(a, total - a) == 1]


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-596" and "prompt" in o:
            return o
        o = list(o.values())
    return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None


# the question, by brute force over every pair of sizes
hits = [(a, b, max(gaps(a, b))) for a, b in pairs(24) if len(gaps(a, b)) == 60]
assert hits == [(11, 13, 119)], hits
q = find(json.loads(BANK.read_text()))
choices = [int(re.sub(r"\D", "", c)) for c in q["choices"]]
assert "a + b = 24" in q["prompt"] and "60" in q["prompt"]
assert choices == [59, 107, 119, 120, 143] and choices[q["correct_index"]] == 119 and q["correct_index"] == 2

# solution 1, small case 5 and 7: openers, gaps, pairs
g57 = gaps(5, 7)
assert g57 == [1, 2, 3, 4, 6, 8, 9, 11, 13, 16, 18, 23] and len(g57) == 12
first = {r: min(n for n in range(35) if n % 5 == r and n not in g57) for r in range(5)}
assert first == {0: 0, 2: 7, 4: 14, 1: 21, 3: 28} and 28 - 5 == 23
assert all((n in g57) == (n < first[n % 5]) for n in range(35))
assert all((n in g57) != (23 - n in g57) for n in range(12)) and len(range(24)) == 24
assert 11 == 3 * 7 - 2 * 5 and 12 == 7 + 5 == 23 - 11

# general facts used in both solutions, every coprime pair up to 25
for b in range(3, 26):
    for a in range(2, b):
        if gcd(a, b) == 1:
            g = gaps(a, b)
            last = max(g)
            opens = {k * b % a: k * b for k in range(a)}
            assert len(opens) == a and max(opens.values()) == (a - 1) * b
            assert last == (a - 1) * b - a == a * b - a - b
            assert last + 1 == a * b - a - b + 1 == (a - 1) * (b - 1) == 2 * len(g)
            assert all((n in g) != (last - n in g) for n in range(last + 1))

# finding the coins
assert 60 * 2 == 120 and 24 - 2 == 22 and 22 // 2 == 11
assert [(x, 22 - x) for x in range(1, 12) if x * (22 - x) == 120] == [(10, 12)]
assert 11 * 13 == 143 and 143 - 11 - 13 == 119 == 60 + 60 - 1

# wrong choices
G = gaps(11, 13)
assert 60 - 1 == 59 and 120 == 119 + 1 and 143 == 11 * 13
assert 59 == 2 * 13 + 3 * 11 and 107 == 4 * 13 + 5 * 11
assert all(c not in G for c in (59, 107, 120, 143))

# variant: sum 22, last gap 95
v = [(a, b) for a, b in pairs(22) if a > 1 and max(gaps(a, b)) == 95]
assert v == [(9, 13)], v
assert 95 + 22 == 117 == 9 * 13 and 117 - 9 - 13 == 95
assert [(x, 22 - x) for x in range(1, 12) if x * (22 - x) == 117] == [(9, 13)]

# script and meta
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert max(map(len, n["captions"].values())) <= 95
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert m["title"] == n["title"] and len(m["title"]) <= 60 and "119" not in m["title"]
print("all checks pass:", len(lines), "lines; answer 119 (C); variant 9 and 13")
