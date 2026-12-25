"""Checks every number in narration.json for 2026-12-25-digit-sum-cut-in-half."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def S(n):
    return sum(map(int, str(n)))


def nines(n):
    s = str(n)
    return len(s) - len(s.rstrip("9"))


four = range(1000, 10000)

# Main answer, by brute force, split by trailing nines
hits = [n for n in four if S(n) == 2 * S(n + 1)]
one = [n for n in hits if nines(n) == 1]
two = [n for n in hits if nines(n) == 2]
assert len(hits) == 30 and len(one) == 28 and two == [8899, 9799]
assert {S(n) for n in one} == {16} and {S(n) for n in two} == {34}
assert all(S(n + 1) == 8 for n in one) and all(S(n + 1) == 17 for n in two)

# Intro / asked / examples
assert (S(299), S(300)) == (20, 3)
assert (S(2346), S(2347)) == (15, 16)
assert (S(2349), S(2350)) == (18, 10)
assert (S(2399), S(2400)) == (23, 6)
assert (S(2999), S(3000)) == (29, 3)
assert (S(9999), S(10000)) == (36, 1)
assert (S(7999), S(8000)) == (34, 8)
assert (S(8899), S(8900)) == (34, 17) and (S(9799), S(9800)) == (34, 17)
assert (S(1069), S(1070)) == (16, 8)
# k trailing nines (and a digit in front of them): the sum changes by 1 - 9k
for n in range(1, 9999):
    assert S(n + 1) - S(n) == 1 - 9 * nines(n) or n in (9, 99, 999)
    if n in (9, 99, 999):  # carry makes a new leading 1: same rule
        assert S(n + 1) - S(n) == 1 - 9 * nines(n)
assert [9 * k - 1 for k in (1, 2, 3)] == [8, 17, 26]
assert [2 * (9 * k - 1) for k in (1, 2, 3)] == [16, 34, 52] and 52 > 36

# Solution 1, case one: rows by first digit
assert [sum(n // 1000 == a for n in one) for a in range(1, 10)] == [7, 6, 5, 4, 3, 2, 1, 0, 0]
assert [n for n in one if n // 1000 == 1] == [1069, 1159, 1249, 1339, 1429, 1519, 1609]
assert [n for n in one if n // 1000 == 2] == [2059, 2149, 2239, 2329, 2419, 2509]
assert [(a, b) for a in range(10) for b in range(10) if a + b == 16] == [(7, 9), (8, 8), (9, 7)]

# Solution 2: from m = n + 1, by the zeros at its end
ms = [n + 1 for n in hits]
m1 = [m for m in ms if m % 100]
assert all(m % 10 == 0 for m in ms) and len(m1) == 28 == 8 * 7 // 2
assert m1 == [m for m in four if m % 10 == 0 and m // 10 % 10 and S(m) == 8]
assert [m for m in ms if m % 100 == 0] == [8900, 9800]
# sample picture: 1 + 1 fixed dots, then **|***|* -> digits 3, 3, 2 -> m = 3320, n = 3319
assert S(3320) == 8 and S(3319) == 16 and 3319 in one

# Choices
Q = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json"))


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-699":
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r:
                return r


q = find(Q)
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [2, 26, 28, 30, 32] and choices[q["correct_index"]] == len(hits)
assert len(two) == 2                     # A: only case two
assert len(one) - len(two) == 26         # B: subtract instead of add
assert len(one) == 28                    # C: case one only (bank note)
assert len(hits + [7999, 9999]) == 32    # E: lets in two impostors
assert 7999 not in hits and 9999 not in hits

# Variant: three times
var = [n for n in four if S(n) == 3 * S(n + 1)]
assert var == [1029, 1119, 1209, 2019, 2109, 3009]
assert {S(n) for n in var} == {12} and {S(n + 1) for n in var} == {4}
assert 17 % 2 == 1 and 26 // 2 == 13 and 26 + 13 == 39 > 36
assert 36 != 3 * 1

# Script limits and packaging
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert set(nar.get("captions", {})) <= set(lines), set(nar["captions"]) - set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == nar["title"]
assert "\n0:00 The question\n" in meta["description"]
print("ok:", len(hits), "variant", len(var), "| lines", len(lines))
