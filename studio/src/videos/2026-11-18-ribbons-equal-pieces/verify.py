"""Verify 2026-11-18-ribbons-equal-pieces (amc_practice_amc8_number_theory_template:c1-324).

Two ribbons total 180 cm. Both are cut into pieces of the same whole-number length, as long as possible,
nothing left over, 12 pieces in all. They differ by less than 100 cm. How much longer is the longer one?
Choices 30, 60, 90, 120, 150; correct_index 0 (= 30).
"Same length, as long as possible, nothing left over" = the piece is the greatest common factor of the two lengths.
"""
from math import gcd

CHOICES = [30, 60, 90, 120, 150]
CORRECT_INDEX = 0


def brute(total, pieces, limit):
    """All (short, long) ribbon pairs: lengths add to total, longest common piece gives `pieces` pieces, gap < limit."""
    out = []
    for a in range(1, total // 2 + 1):
        b = total - a
        g = gcd(a, b)
        if total // g == pieces and b - a < limit:
            out.append((a, b, g))
    return out


# ---- main question: brute force ----
sols = brute(180, 12, 100)
gaps = {b - a for a, b, _ in sols}
print("main brute force:", sols, "gaps", gaps)
assert gaps == {30} and CHOICES[CORRECT_INDEX] == 30
assert sols == [(75, 105, 15)]

# ---- Solution 1: list the splits ----
piece = 180 // 12
assert piece == 15 and piece * 12 == 180
splits = [(x, 12 - x) for x in range(1, 7)]
assert splits == [(1, 11), (2, 10), (3, 9), (4, 8), (5, 7), (6, 6)]
shared = {s: gcd(*s) for s in splits}
print("shared factor per split:", shared)
assert shared == {(1, 11): 1, (2, 10): 2, (3, 9): 3, (4, 8): 4, (5, 7): 1, (6, 6): 6}
# rule: counts share a factor k > 1  <=>  pieces of 15k fit both ribbons (so 15 is not as long as possible)
for x, y in splits:
    longest = gcd(15 * x, 15 * y)
    assert (gcd(x, y) > 1) == (longest > 15)
# 2 and 10: ribbons 30 and 150 both cut into 30s
assert (2 * 15, 10 * 15) == (30, 150) and 30 % 30 == 0 and 150 % 30 == 0
coprime = [s for s in splits if gcd(*s) == 1]
assert coprime == [(1, 11), (5, 7)]
# 1 and 11: 15 and 165, gap 150, not < 100
assert (1 * 15, 11 * 15) == (15, 165) and 165 - 15 == 150 and not 150 < 100
# 5 and 7: 75 and 105, sum 180, gap 30
assert (5 * 15, 7 * 15) == (75, 105) and 75 + 105 == 180 and 105 - 75 == 30

# ---- Solution 2: odd pairs only ----
# sum 12 even -> same parity; both even share 2 -> both odd
for x, y in splits:
    if x % 2 == 0 and y % 2 == 0:
        assert gcd(x, y) >= 2
odd = [s for s in splits if s[0] % 2 == 1]
assert odd == [(1, 11), (3, 9), (5, 7)]
assert gcd(3, 9) == 3
assert 11 - 1 == 10 and 10 * 15 == 150
assert 7 - 5 == 2 and 2 * 15 == 30
# gap between ribbons = 15 x gap between counts
for x, y in splits:
    assert 15 * y - 15 * x == 15 * (y - x)

# ---- traps: what you'd get from each split, ignoring the longest-piece check ----
traps = {}
for x, y in [(1, 11), (2, 10), (3, 9), (4, 8)]:
    a, b = 15 * x, 15 * y
    g = gcd(a, b)
    traps[b - a] = dict(counts=(x, y), lengths=(a, b), longest=g, pieces=(a // g, b // g, a // g + b // g))
for gap, t in traps.items():
    print("trap", gap, t)
assert set(traps) == {150, 120, 90, 60} == set(CHOICES) - {30}
# E 150: 1 and 11 -> 15 and 165; pieces really are 15 cm, 12 pieces; fails only the limit
assert traps[150] == dict(counts=(1, 11), lengths=(15, 165), longest=15, pieces=(1, 11, 12)) and not 150 < 100
# D 120: 2 and 10 -> 30 and 150; longest piece 30 cm, 1 + 5 = 6 pieces; (also 120 >= 100)
assert traps[120] == dict(counts=(2, 10), lengths=(30, 150), longest=30, pieces=(1, 5, 6)) and not 120 < 100
# C 90: 3 and 9 -> 45 and 135; passes the limit, but longest 45 cm, 1 + 3 = 4 pieces
assert traps[90] == dict(counts=(3, 9), lengths=(45, 135), longest=45, pieces=(1, 3, 4)) and 90 < 100
# B 60: 4 and 8 -> 60 and 120; passes the limit, but longest 60 cm, 1 + 2 = 3 pieces
assert traps[60] == dict(counts=(4, 8), lengths=(60, 120), longest=60, pieces=(1, 2, 3)) and 60 < 100

# ---- variant: 168 cm, 14 pieces, gap < 60 ----
vs = brute(168, 14, 60)
print("variant brute force:", vs)
assert vs == [(60, 108, 12)]
assert 168 // 14 == 12 and 12 * 14 == 168
vodd = [(x, 14 - x) for x in range(1, 8) if x % 2 == 1]
assert vodd == [(1, 13), (3, 11), (5, 9), (7, 7)]
assert gcd(7, 7) == 7  # odd pair that still shares a factor
assert [gcd(*p) for p in vodd[:3]] == [1, 1, 1]
assert [y - x for x, y in vodd[:3]] == [12, 8, 4]
assert [12 * d for d in (12, 8, 4)] == [144, 96, 48]
assert [g for g in (144, 96, 48) if g < 60] == [48]
assert (5 * 12, 9 * 12) == (60, 108) and 108 - 60 == 48
# without the "both odd" shortcut, every split of 14 checked
allv = [(x, 14 - x) for x in range(1, 8)]
assert [p for p in allv if gcd(*p) == 1] == [(1, 13), (3, 11), (5, 9)]

print("all checks passed: answer 30 (Choice A); variant 48")
