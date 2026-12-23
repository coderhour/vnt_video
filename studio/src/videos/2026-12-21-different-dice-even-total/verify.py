"""Verify amc_practice_amc8_counting_template:c1-952 (three dice, all different, even sum)."""
from fractions import Fraction as F
from itertools import product, combinations
import json, os

rolls = list(product(range(1, 7), repeat=3))
assert len(rolls) == 216 == 6 * 6 * 6

diff = [r for r in rolls if len(set(r)) == 3]
good = [r for r in diff if sum(r) % 2 == 0]
assert len(diff) == 120 == 6 * 5 * 4
assert len(good) == 60

choices = [F(1, 6), F(1, 4), F(5, 18), F(1, 3), F(5, 9)]
ans = F(len(good), 216)
assert ans == F(60, 216) == F(5, 18)
assert choices.index(ans) == 2  # correct_index 2, Choice C
assert 60 // 12 == 5 and 216 // 12 == 18

# Solution 1: sets
sets = {frozenset(r) for r in good}
assert len(sets) == 10
odd, even = [1, 3, 5], [2, 4, 6]
assert all(sum(1 for x in s if x % 2) in (0, 2) for s in sets)
all_even = [s for s in sets if all(x % 2 == 0 for x in s)]
assert all_even == [frozenset({2, 4, 6})]
two_odd = [s for s in sets if sum(1 for x in s if x % 2) == 2]
assert len(list(combinations(odd, 2))) == 3 and len(even) == 3
assert len(two_odd) == 9 == 3 * 3
assert frozenset({1, 2, 3}) in sets and frozenset({3, 5, 6}) in sets  # examples spoken
assert 3 * 2 * 1 == 6
for s in sets:
    assert sum(1 for r in good if set(r) == s) == 6
assert 1 + 9 == 10 and 10 * 6 == 60
# parity rule as spoken: even total <=> zero or two odd numbers (three dice)
for r in rolls:
    k = sum(x % 2 for x in r)
    assert (sum(r) % 2 == 0) == (k in (0, 2))

# Solution 2: flip every die (opposite faces add to 7)
assert {(1, 6), (2, 5), (3, 4)} == {(x, 7 - x) for x in (1, 2, 3)}
flip = lambda r: tuple(7 - x for x in r)
for r in diff:
    f = flip(r)
    assert len(set(f)) == 3
    assert sum(f) == 21 - sum(r)
    assert sum(f) % 2 != sum(r) % 2
    for x, y in zip(r, f):
        assert x % 2 != y % 2
    assert flip(f) == r
odd_diff = [r for r in diff if sum(r) % 2 == 1]
assert sorted(flip(r) for r in good) == sorted(odd_diff)
assert len(odd_diff) == len(good) == 120 // 2
# the half is NOT pattern by pattern independence: all-even pattern has 6/27 good, odd-odd-even 18/27
eee = [r for r in rolls if all(x % 2 == 0 for x in r)]
assert len(eee) == 27 and sum(1 for r in eee if len(set(r)) == 3) == 6
ooe = [r for r in rolls if [x % 2 for x in r] == [1, 1, 0]]
assert len(ooe) == 27 and sum(1 for r in ooe if len(set(r)) == 3) == 18

# Traps
assert choices[4] == F(120, 216)            # E: all different, sum not checked (bank note)
assert choices[1] == F(54, 216) == F(9 * 6, 216)  # B: forgot the {2,4,6} set
assert choices[0] == F(36, 216) and 36 // 6 == 6   # A: 36 rolls = 6 sets
assert choices[3] == F(72, 216) and 72 // 6 == 12  # D: 72 rolls = 12 sets
assert 54 > 36  # two-odd sets alone already beat A

# Variant: all different, sum a multiple of 3
vgood = [r for r in diff if sum(r) % 3 == 0]
assert len(vgood) == 48
vsets = {frozenset(r) for r in vgood}
assert len(vsets) == 8 == 2 * 2 * 2
groups = {0: [3, 6], 1: [1, 4], 2: [2, 5]}
for k, g in groups.items():
    assert all(x % 3 == k for x in g) and len(g) == 2
for s in vsets:
    assert sorted(x % 3 for x in s) == [0, 1, 2]
assert 8 * 6 == 48
# 'two from one group and one from another always leaves a remainder'
for a in range(3):
    for b in range(3):
        if a != b:
            assert (2 * a + b) % 3 != 0
assert (0 + 1 + 2) % 3 == 0
vans = F(48, 216)
assert vans == F(2, 9) and 48 // 24 == 2 and 216 // 24 == 9
assert vans not in choices and vans != ans

# Captions <= 95 chars
here = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(here, "narration.json")
if os.path.exists(p):
    import re
    n = json.load(open(p))
    lines = [l for sc in n["scenes"] for l in sc["lines"]]
    for l in lines:
        cap = re.sub(r"<[^>]+>", "", l).strip()
        assert len(cap) <= 95, (len(cap), cap)
    assert "-" not in lines[-1], lines[-1]  # sign-off: no hyphen
    print("lines:", len(lines))
print("OK: answer 5/18 (C), variant 2/9")
