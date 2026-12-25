"""Checks for amc_practice_amc10_algebra_template:c6-080 (7 pairs, choice C) and the variant (16)."""
import json
from fractions import Fraction as F
from math import isqrt, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")


def inside(b, c, lo, hi):
    """Two different real roots strictly inside (lo, hi); exact: compares sqrt(D) with integers."""
    D = b * b - 4 * c
    # (b - sqrt D)/2 > lo  and  (b + sqrt D)/2 < hi
    return D > 0 and b - 2 * lo > 0 and D < (b - 2 * lo) ** 2 and 2 * hi - b > 0 and D < (2 * hi - b) ** 2


def pairs(lo, hi, top):
    return [(b, c) for b in range(1, top + 1) for c in range(1, top + 1) if inside(b, c, lo, hi)]


def ends(b, lo, hi):
    """Solution 1: c is strictly between m^2 - room^2 and m^2."""
    m = F(b, 2)
    room = min(m - lo, hi - m)
    return m * m - room * room, m * m


def by_slide(lo, hi):
    return [(b, c) for b in range(2 * lo + 1, 2 * hi) for c in range(1, 200)
            if ends(b, lo, hi)[0] < c < ends(b, lo, hi)[1]]


def roots(b, c):
    d = sqrt(b * b - 4 * c)
    return round((b - d) / 2, 2), round((b + d) / 2, 2)


ans = pairs(1, 5, 20)
assert ans == [(5, 5), (5, 6), (6, 6), (6, 7), (6, 8), (7, 11), (7, 12)] == by_slide(1, 5)
# float cross-check of the exact test, straight from the quadratic formula
assert ans == [(b, c) for b in range(1, 21) for c in range(1, 21) if b * b > 4 * c
               and (b - sqrt(b * b - 4 * c)) / 2 > 1 + 1e-9 and (b + sqrt(b * b - 4 * c)) / 2 < 5 - 1e-9]
if BANK.exists():
    q = next(q for q in json.loads(BANK.read_text())["questions"] if q["id"] == "c6-080")
    assert q["choices"] == [f"\\({n}\\)" for n in (5, 6, 7, 9, 10)] and q["correct_index"] == 2

# Solution 1 ranges
assert {b: ends(b, 1, 5) for b in range(3, 10)} == {
    3: (2, F(9, 4)), 4: (3, 4), 5: (4, F(25, 4)), 6: (5, 9), 7: (10, F(49, 4)), 8: (15, 16), 9: (20, F(81, 4))}
# guess pay-off: 3 whole-number pairs, 4 messy ones
whole = [(b, c) for b, c in ans if isqrt(b * b - 4 * c) ** 2 == b * b - 4 * c]
assert whole == [(5, 6), (6, 8), (7, 12)] and len(ans) - len(whole) == 4
assert [roots(*p) for p in ans] == [(1.38, 3.62), (2, 3), (1.27, 4.73), (1.59, 4.41), (2, 4), (2.38, 4.62), (3, 4)]

# Solution 2: the two lines, the curve and the middle rule
sol2 = [(b, c) for b in range(3, 10) for c in range(1, 21) if c > b - 1 and c > 5 * b - 25 and b * b - 4 * c > 0]
assert sol2 == ans
# whole dots exactly on the edge of the region (drawn as open rings)
edge = [(b, c) for b in range(2, 11) for c in range(1, 27)
        if c >= b - 1 and c >= 5 * b - 25 and b * b >= 4 * c and (b, c) not in ans]
assert edge == [(2, 1), (3, 2), (4, 3), (4, 4), (5, 4), (6, 5), (6, 9), (7, 10), (8, 15), (8, 16), (9, 20), (10, 25)]

# traps: E adds equal roots, D adds both ends of b = 6, A forgets b = 7, B misses (5, 5)
equal = [(b, c) for b in range(3, 10) for c in range(1, 21) if b * b == 4 * c]
assert equal == [(4, 4), (6, 9), (8, 16)] and len(ans) + len(equal) == 10
assert len(ans) + len({5, 9}) == 9 and roots(6, 5) == (1, 5) and roots(6, 9) == (3, 3)
assert len([p for p in ans if p[0] != 7]) == 5 and len(ans) - 1 == 6

# variant: fences 1 and 6, positive integers
var = pairs(1, 6, 60)
assert var == by_slide(1, 6) and len(var) == 16
assert [sum(b == k for b, _ in var) for k in range(3, 12)] == [0, 0, 2, 3, 6, 3, 2, 0, 0]
assert [ends(b, 1, 6) for b in range(3, 12)] == [
    (2, F(9, 4)), (3, 4), (4, F(25, 4)), (5, 9), (6, F(49, 4)), (12, 16), (18, F(81, 4)), (24, 25), (30, F(121, 4))]

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok", len(ans), len(var), len(lines), "lines")
