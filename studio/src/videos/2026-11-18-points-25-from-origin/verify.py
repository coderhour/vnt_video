"""Verify 2026-11-18-points-25-from-origin (amc_practice_amc8_geometry_template:c1-445)."""
import json, math
from pathlib import Path

BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json")
CHOICES = [4, 8, 12, 16, 20]


def points(r):
    return [(x, y) for x in range(-r, r + 1) for y in range(-r, r + 1) if x * x + y * y == r * r]


def is_sq(n):
    return n >= 0 and math.isqrt(n) ** 2 == n


# --- brute force answer
P = points(25)
assert len(P) == 20
try:
    q = next(q for q in json.loads(BANK.read_text())["questions"] if q["id"] == "c1-445")
    assert q["correct_index"] == CHOICES.index(20), q["correct_index"]
    print("bank correct_index matches:", q["correct_index"])
except (FileNotFoundError, KeyError, StopIteration, TypeError):
    print("bank not readable here; correct_index expected 4 (E = 20)")

# --- hook: (7, 24) is exactly 25 away
assert 7 ** 2 + 24 ** 2 == 25 ** 2 == 625

# --- solution 1: bigger number b is 18..25
assert 17 ** 2 == 289 and 2 * 289 == 578 < 625
assert 18 ** 2 * 2 >= 625  # 18 is the first possible bigger number
leftovers = {b: 625 - b * b for b in range(18, 26)}
assert leftovers == {18: 301, 19: 264, 20: 225, 21: 184, 22: 141, 23: 96, 24: 49, 25: 0}
pairs = [(b, math.isqrt(v)) for b, v in leftovers.items() if is_sq(v)]
assert pairs == [(20, 15), (24, 7), (25, 0)], pairs
# every unsigned pair (big >= small >= 0) comes from this list
assert sorted({(max(abs(x), abs(y)), min(abs(x), abs(y))) for x, y in P}) == sorted(pairs)


def family(a, b):
    return {(sx * u, sy * v) for (u, v) in [(a, b), (b, a)] for sx in (1, -1) for sy in (1, -1)}


f724, f1520, f250 = family(7, 24), family(15, 20), family(25, 0)
assert len({(sx * 7, sy * 24) for sx in (1, -1) for sy in (1, -1)}) == 4  # before the swap
assert len(f724) == 8 and len(f1520) == 8 and len(f250) == 4
assert f250 == {(25, 0), (-25, 0), (0, 25), (0, -25)}
assert f724 | f1520 | f250 == set(P) and 8 + 8 + 4 == 20
assert 2 * 2 * 2 == 8

# --- solution 2: quarter turn (x, y) -> (-y, x); quarter = x > 0, y >= 0
rot = lambda p: (-p[1], p[0])
assert rot((7, 24)) == (-24, 7)
S = set(P)
assert all(rot(p) in S for p in P)
quarter = sorted([p for p in P if p[0] > 0 and p[1] >= 0], key=lambda p: math.atan2(p[1], p[0]))
assert quarter == [(25, 0), (24, 7), (20, 15), (15, 20), (7, 24)], quarter
assert (0, 25) not in quarter
# the four rotated quarters tile the point set with no overlap
qs = [set(quarter)]
for _ in range(3):
    qs.append({rot(p) for p in qs[-1]})
assert set().union(*qs) == S and sum(map(len, qs)) == 20 == 4 * 5

# --- traps
axes = {p for p in P if 0 in p}
assert len(axes) == 4                        # A: axes only
assert len(f724) == 8                         # B: only the 7, 24 pair
assert len(axes) + len(f724) == 12            # C: axes + one other pair
assert len(f724) + len(f1520) == 16 == 8 + 8  # D: left out the axes

# --- variant: radius 13
assert 13 ** 2 == 169 and 9 ** 2 == 81 and 2 * 81 == 162 < 169
lv = {b: 169 - b * b for b in range(10, 14)}
assert lv == {10: 69, 11: 48, 12: 25, 13: 0}
assert [b for b, v in lv.items() if is_sq(v)] == [12, 13]
assert len(points(13)) == 12 == 8 + 4
assert len(family(5, 12)) == 8

# --- recap rule: different nonzero a, b -> 8 points; a pair with a zero -> 4
for a in range(1, 30):
    assert len(family(a, 0)) == 4
    for b in range(1, 30):
        if a != b:
            assert len(family(a, b)) == 8

print("all checks pass: answer 20 (E); variant (radius 13) answer 12")
