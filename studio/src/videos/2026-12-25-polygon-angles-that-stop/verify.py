"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent


def stops(x):
    """Long division: does the remainder reach 0 (True) or repeat (False)?"""
    r, seen = x.numerator % x.denominator, set()
    while r and r not in seen:
        seen.add(r)
        r = r * 10 % x.denominator
    return r == 0


angle = lambda n: F(180 * (n - 2), n)
good = [n for n in range(3, 101) if stops(angle(n))]
# bank choices of c1-906
choices, correct_index = [19, 22, 28, 29, 30], 3
assert len(good) == choices[correct_index] == 29

# intro and examples
assert not stops(angle(7)) and F("176.25") == angle(96) and F("157.5") == angle(16)
assert F(360, 16) == F(45, 2) and F(360, 27) == F(40, 3) and F(360, 7).denominator == 7
assert 900 * 10**6 // 7 == 128571428 and 360 * 10**6 // 7 == 51428571
assert all(angle(n) == 180 - F(360, n) and stops(angle(n)) == stops(F(360, n)) for n in range(3, 1000))
assert 360 == 2**3 * 3**2 * 5

# solution 1
friendly = [n for n in range(1, 101) if stops(F(1, n))]
assert friendly == [1, 2, 4, 5, 8, 10, 16, 20, 25, 32, 40, 50, 64, 80, 100]
g0 = [n for n in friendly if n >= 3]
g1 = [3 * f for f in friendly if f <= 33]
g2 = [9 * f for f in friendly if f <= 11]
assert (len(g0), len(g1), len(g2)) == (13, 10, 6) and sorted(g0 + g1 + g2) == good
assert g1 == [3, 6, 12, 15, 24, 30, 48, 60, 75, 96] and g2 == [9, 18, 36, 45, 72, 90]

# solution 2
odd = [n for n in range(1, 101, 2) if stops(F(360, n))]
assert odd == [1, 3, 5, 9, 15, 25, 45, 75]
chains = []
for s in odd:
    c = [s]
    while c[-1] * 2 <= 100:
        c.append(c[-1] * 2)
    chains.append(c)
assert chains[0] == [1, 2, 4, 8, 16, 32, 64] and [len(c) for c in chains] == [7, 6, 5, 4, 3, 3, 2, 1]
assert sum(map(len, chains)) == 31 and sorted(sum(chains, [])) == [1, 2] + good
assert all(stops(F(360, n)) == stops(F(360, 2 * n)) for n in range(1, 500))

# traps
assert sum(n >= 4 for n in good) == choices[2] and len(good) + 1 == choices[4] and angle(3) == 60
whole = [n for n in range(3, 10001) if angle(n).denominator == 1]
assert len([n for n in whole if n <= 100]) == choices[0] and len(whole) == choices[1]
assert [n for n in whole if n > 100] == [120, 180, 360]
decimals = [n for n in good if n not in whole]
assert decimals == [16, 25, 32, 48, 50, 64, 75, 80, 96, 100]

# variant
v = [n for n in range(1, 21) if stops(F(84, n))]
assert 84 == 2 * 2 * 3 * 7 and len(v) == 14
assert v == sorted([1, 2, 4, 5, 8, 10, 16, 20] + [3, 6, 12, 15] + [7, 14])

# script limits
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
print("good n:", good, "\ndecimal angles:", {n: float(angle(n)) for n in decimals})
print("OK,", len(lines), "lines")
