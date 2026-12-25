"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from math import gcd, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
units = lambda n: [k for k in range(1, n) if gcd(k, n) == 1]

# --- the question
U = units(35)
P = prod(U)
CHOICES = [1, 6, 24, 29, 34]
assert P % 35 == 1 == CHOICES[0]
assert len(U) == 24 and len(str(P)) == 27, len(str(P))
fives, sevens = [k for k in range(1, 35) if k % 5 == 0], [k for k in range(1, 35) if k % 7 == 0]
assert len(fives) == 6 and len(sevens) == 4 and not set(fives) & set(sevens) and 34 - 6 - 4 == 24

assert str(P) in (HERE / "brief.md").read_text()

# --- solution 1: partners
found = [(2, 18), (3, 12), (4, 9), (8, 22), (11, 16)]
assert [a * b for a, b in found] == [36, 36, 36, 176, 176]
# 71, 106, 141 give no pair of numbers below 35; 36 and 176 give exactly the pairs named (and 6 x 6)
pairs_of = lambda m: [(a, m // a) for a in range(1, 35) if m % a == 0 and a <= m // a < 35]
assert [pairs_of(m) for m in (71, 106, 141)] == [[], [], []]
assert pairs_of(36) == [(2, 18), (3, 12), (4, 9), (6, 6)] and pairs_of(176) == [(8, 22), (11, 16)]
assert [36 + 35 * i for i in range(5)] == [36, 71, 106, 141, 176]
mirror = [(35 - a, 35 - b) for a, b in found]
assert mirror == [(33, 17), (32, 23), (31, 26), (27, 13), (24, 19)]
assert [a * b for a, b in mirror] == [561, 736, 806, 351, 456]
assert all(a * b % 35 == 1 for a, b in found + mirror)
assert 33 * 17 == 35 * 35 - 35 * 18 - 2 * 35 + 2 * 18 == 561 == 16 * 35 + 1
used = {x for p in found + mirror for x in p}
left = sorted(set(U) - used)
assert len(used) == 20 and left == [1, 6, 29, 34] == [k for k in U if k * k % 35 == 1]
assert 6 * 29 == 174 == 140 + 34 and 34 * 34 == 1156 == 33 * 35 + 1 and 29 * 29 == 841 == 24 * 35 + 1

# --- solution 2: the 4 x 6 table
table = [[[k for k in U if k % 5 == r and k % 7 == c] for c in range(1, 7)] for r in range(1, 5)]
assert all(len(cell) == 1 for row in table for cell in row)
table = [[cell[0] for cell in row] for row in table]
assert table == [[1, 16, 31, 11, 26, 6], [22, 2, 17, 32, 12, 27], [8, 23, 3, 18, 33, 13], [29, 9, 24, 4, 19, 34]]
assert 1 * 2 * 3 * 4 == 24 and 24 % 5 == 4 and 4 * 4 % 5 == 1 and 4**6 % 5 == 1 == P % 5
assert prod(range(1, 7)) == 720 == 714 + 6 and 714 == 7 * 102 and 6 * 6 % 7 == 1 and 6**4 % 7 == 1 == P % 7

# --- traps
assert 1 * 29 * 34 == 986 == 28 * 35 + 6                # B
assert 1 * 6 * 34 == 204 == 5 * 35 + 29                 # D
assert 1 * 34 % 35 == 34                                # E
for p in (5, 7, 11, 13, 17, 19, 23, 29, 31, 37):        # "for a prime, only 1 and p - 1 are left"
    assert [k for k in units(p) if k * k % p == 1] == [1, p - 1]

# --- variant
V = units(18)
assert V == [1, 5, 7, 11, 13, 17] and prod(V) % 18 == 17
assert 5 * 11 == 55 == 54 + 1 and 7 * 13 == 91 == 90 + 1 and 54 % 18 == 90 % 18 == 0

# --- script limits
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 60
for l in lines:
    assert len(l.replace("<short pause> ", "")) <= 106, (len(l), l)
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print("ok:", len(lines), "lines,", sum(len(l.split()) for l in lines), "words, title", len(meta["title"]), "chars")
