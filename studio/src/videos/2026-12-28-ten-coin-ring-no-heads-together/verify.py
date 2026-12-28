"""Verify 2026-12-28-ten-coin-ring-no-heads-together (amc_practice_amc10_counting_template:c2-004).
Ten fair coins around a circle, all flipped. P(no two neighboring coins are both heads)?
Coins are numbered 1..10 clockwise; index i in a string = coin i+1.
"""
import json
from fractions import Fraction as F
from itertools import product
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [F(89, 1024), F(123, 1024), F(9, 64), F(199, 1024), F(233, 1024)]
CORRECT_INDEX = 1


def row(n):
    return ["".join(p) for p in product("HT", repeat=n) if "HH" not in "".join(p)]


def circle(n):
    return [s for s in row(n) if not (s[0] == "H" == s[-1])]


R = {n: len(row(n)) for n in range(1, 12)}
good = circle(10)

# answer, by brute force over all patterns
assert 2 ** 10 == 1024
assert len(good) == 123
assert F(len(good), 1024) == CHOICES[CORRECT_INDEX]
assert gcd(123, 1024) == 1 and 123 % 2 == 1

# Solution 1: split on coin 1
t1 = [s for s in good if s[0] == "T"]
h1 = [s for s in good if s[0] == "H"]
assert sorted(s[1:] for s in t1) == sorted(row(9))            # coins 2..10, row of nine
assert all(s[1] == "T" == s[9] for s in h1)                   # coins 2 and 10 tails
assert sorted(s[2:9] for s in h1) == sorted(row(7))           # coins 3..9, row of seven
assert sorted(row(2)) == sorted(["TT", "TH", "HT"])
assert [R[n] for n in range(1, 12)] == [2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233]
for n in range(3, 12):
    r = row(n)
    assert sorted(s[:-1] for s in r if s[-1] == "T") == sorted(row(n - 1))
    assert all(s.endswith("TH") for s in r if s[-1] == "H")
    assert sorted(s[:-2] for s in r if s[-1] == "H") == sorted(row(n - 2))
assert (len(t1), len(h1)) == (89, 34) and 89 + 34 == 123

# Solution 2: straight row of ten, minus the rows whose ends clash
clash = [s for s in row(10) if s[0] == "H" == s[-1]]
assert R[10] == 55 + 89 == 144
assert all(s[1] == "T" == s[8] for s in clash)                # coins 2 and 9 tails
assert sorted(s[2:8] for s in clash) == sorted(row(6))        # coins 3..8, row of six
assert len(clash) == 21 and 144 - 21 == 123

# Traps
assert CHOICES[0] == F(len(t1), 1024)                         # A: only coin 1 tails
assert CHOICES[2] == F(R[10], 1024) == F(144, 1024)           # C: straight row of ten
assert CHOICES[3] == F(R[10] + R[8], 1024) and 144 + 55 == 199  # D: both rows one coin too long
assert CHOICES[4] == F(R[11], 1024) and 89 + 144 == 233       # E: straight row of eleven

# Variant: eight coins (parent's variant was seven sections, 29)
v = circle(8)
assert 2 ** 8 == 256 and len(v) == 47 and gcd(47, 256) == 1
assert sum(s[0] == "T" for s in v) == R[7] == 34
assert sum(s[0] == "H" for s in v) == R[5] == 13 and 34 + 13 == 47
assert sorted(s[2:7] for s in v if s[0] == "H") == sorted(row(5))
clash8 = [s for s in row(8) if s[0] == "H" == s[-1]]
assert sorted(s[2:6] for s in clash8) == sorted(row(4))
assert R[8] == 55 and len(clash8) == R[4] == 8 and 55 - 8 == 47
assert F(47, 256) not in CHOICES

# Patterns drawn in brief.md
assert "HTTHHTHTTT" not in good                               # intro landing: coins 4 and 5 clash
assert "HTHTTTHTTH" in clash

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58
assert set(n.get("captions", {})) <= set(lines)

print("verify: all checks pass. answer 123/1024 (choice B), variant 47/256,", len(lines), "lines")
