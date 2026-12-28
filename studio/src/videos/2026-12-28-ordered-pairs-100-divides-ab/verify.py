"""Checks for 2026-12-28-ordered-pairs-100-divides-ab (amc_practice_amc10_number_theory_template:c4-059).
Ordered pairs 1 <= a, b <= 100 with 100 | ab: 520 (D). Variant: 1..20 with 20 | ab: 72."""
import json
import re
from collections import Counter
from math import gcd
from pathlib import Path

R = range(1, 101)
good = [(a, b) for a in R for b in R if a * b % 100 == 0]
assert len(good) == 520 and len(R) ** 2 == 10_000
assert [217, 265, 400, 520, 640].index(len(good)) == 3  # D

# asked
assert (20, 5) in good and (5, 20) in good and (10, 10) in good
assert 10 * 15 == 150 and (10, 15) not in good

# solution 1: partners = gcd
partners = Counter(a for a, _ in good)
assert [b for b in R if 30 * b % 100 == 0] == list(range(10, 101, 10)) and gcd(30, 100) == 10
for a in R:
    g = gcd(a, 100)
    assert [b for b in R if a * b % 100 == 0] == list(range(100 // g, 101, 100 // g)) and partners[a] == g
# table[fives][twos] = (how many numbers, partners each)
def cap(n, p):
    return 2 if n % p**2 == 0 else 1 if n % p == 0 else 0
box = {}
for n in R:
    box.setdefault((cap(n, 5), cap(n, 2)), []).append(n)
table = [[(len(box[f, t]), partners[box[f, t][0]]) for t in range(3)] for f in range(3)]
assert all(len({partners[n] for n in v}) == 1 for v in box.values())
assert table == [[(40, 1), (20, 2), (20, 4)], [(8, 5), (4, 10), (4, 20)], [(2, 25), (1, 50), (1, 100)]]
assert [[c * p for c, p in r] for r in table] == [[40, 40, 80], [40, 40, 80], [50, 50, 100]]
assert [sum(c * p for c, p in r) for r in table] == [160, 160, 200] and 160 + 160 + 200 == 520
assert box[1, 0] == [5, 15, 35, 45, 55, 65, 85, 95]
assert box[1, 1] == [10, 30, 70, 90] and box[1, 2] == [20, 40, 60, 80]
assert box[2, 0] == [25, 75] and box[2, 1] == [50] and box[2, 2] == [100]

# where the top-row counts come from: all numbers of that kind, minus those with a 5
kinds = [[n for n in R if cap(n, 2) == t] for t in range(3)]
assert [(len(k), sum(n % 5 == 0 for n in k)) for k in kinds] == [(50, 10), (25, 5), (25, 5)]

# solution 2: follow the fives
X = range(1, 21)
case1 = [(a, b) for a, b in good if a % 5 == b % 5 == 0]
odd, once = [x for x in X if x % 2], [x for x in X if x % 4 == 2]
assert len(X) ** 2 == 400 and len(odd) == 10 and once == [2, 6, 10, 14, 18]
fails = [(x, y) for x in X for y in X if x * y % 4]
assert len([f for f in fails if f[0] % 2 and f[1] % 2]) == 100
assert len([f for f in fails if (f[0] * f[1]) % 2 == 0]) == 2 * 10 * 5 == 100
assert len(case1) == 400 - 100 - 100 == 200
first = Counter(a for a, b in good if a % 5 == 0 and b % 5)
assert first == {25: 20, 50: 40, 75: 20, 100: 80} and sum(first.values()) == 160
assert sum(1 for a, b in good if a % 5 and b % 5 == 0) == 160 and not [1 for a, b in good if a % 5 and b % 5]
assert sum(len(box[0, t]) for t in range(3)) == 80 and len(good) - len(case1) == 320

# traps
assert sum({gcd(a, 100) for a in R}) == 1 + 2 + 4 + 5 + 10 + 20 + 25 + 50 + 100 == 217  # A
assert sum(a == b for a, b in good) == 10
assert sum(a <= b for a, b in good) == 10 + 510 // 2 == 265  # B
assert sum(a % 5 == b % 5 == 0 for a in R for b in R) == 400 and (5, 5) not in good  # C
assert 320 + 320 == 640  # E

# variant
V = range(1, 21)
assert sum(a * b % 20 == 0 for a in V for b in V) == 72
g = {k: [n for n in V if gcd(n, 20) == k] for k in (1, 2, 4, 5, 10, 20)}
assert g == {1: [1, 3, 7, 9, 11, 13, 17, 19], 2: [2, 6, 14, 18], 4: [4, 8, 12, 16], 5: [5, 15], 10: [10], 20: [20]}
assert 8 * 1 + 4 * 2 + 4 * 4 == 32 and 2 * 5 + 10 + 20 == 40 and 32 + 40 == 72

# script shape
scenes = json.loads(Path(__file__).with_name("narration.json").read_text())["scenes"]
lines = [re.sub(r"<.*?> ?", "", x) for s in scenes for x in s["lines"]]
assert len(lines) <= 58, len(lines)
assert max(map(len, lines)) <= 96, [x for x in lines if len(x) > 96]
print(f"all checks pass: 520 (D), variant 72, {len(lines)} lines")
